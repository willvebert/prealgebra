/**
 * sync.js — Multi-Profile Local Storage, PA2-... Sync Code Codec,
 * Dual ?sync= / ?review= Handlers, PIN Auto-Lock & Offline Google Sheet Queue
 */
(function (global) {
  "use strict";

  const META_KEY = "pa_meta_v1";
  const QUEUE_KEY = "pa_sync_queue_v1";
  const THEME_KEY = "pa_theme_v1";
  const PIN_SESSION_KEY = "pa_mentor_unlocked";
  const DEFAULT_PIN = "6377";
  const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const STATUS_TO_INT = { unstarted: 0, practicing: 1, guided: 2, mastered: 3 };
  const INT_TO_STATUS = ["unstarted", "practicing", "guided", "mastered"];

  // Fallback in-memory storage for Node.js unit testing
  const memStore = new Map();
  const memSession = new Map();

  function getLS() {
    if (typeof localStorage !== "undefined") return localStorage;
    return {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k)
    };
  }

  function getSS() {
    if (typeof sessionStorage !== "undefined") return sessionStorage;
    return {
      getItem: (k) => (memSession.has(k) ? memSession.get(k) : null),
      setItem: (k, v) => memSession.set(k, String(v)),
      removeItem: (k) => memSession.delete(k)
    };
  }

  function getSkillOrder() {
    if (global.Engine && Array.isArray(global.Engine.SKILL_ORDER)) {
      return global.Engine.SKILL_ORDER;
    }
    throw new Error("sync.js requires Engine.SKILL_ORDER to be loaded first.");
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function genEventId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "ev_" + Date.now().toString(36) + "_" + Math.floor((Date.now() % 999983) * 17).toString(36);
  }

  // Deterministic synchronous fallback hash + async WebCrypto SHA-256
  function syncPinHash(pin) {
    const s = "PA-PIN-V1:" + String(pin);
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return "fb_" + (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  async function hashPin(pin) {
    if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const data = new TextEncoder().encode("PA-PIN-V1:" + String(pin));
        const buf = await crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch (_) {
        return syncPinHash(pin);
      }
    }
    return syncPinHash(pin);
  }

  // =========================================================================
  // 1. META & PROFILE STORAGE
  // =========================================================================

  function defaultMeta() {
    return {
      version: 1,
      activeProfile: "sisterA",
      profiles: {
        sisterA: { name: "Learner 1", currentUnit: 0, weeklyGoal: "Finish Unit 0 Skill Check & Unit 1" },
        sisterB: { name: "Learner 2", currentUnit: 0, weeklyGoal: "Finish Unit 0 Skill Check & Unit 1" }
      },
      checkinDay: "Sunday",
      webhookUrl: "",
      familyToken: "",
      mentorPinHash: syncPinHash(DEFAULT_PIN)
    };
  }

  function defaultProfile(profileId) {
    return {
      version: 1,
      profileId,
      onboardingDone: false,
      updatedAt: new Date().toISOString(),
      activeDays: [],
      dailySession: {
        date: todayIso(),
        warmupDone: false,
        conceptDone: false,
        masteryRepsDone: false,
        phoneSprintPrompted: false
      },
      skills: {},
      u0Heatmap: {},
      pins: [],
      tests: {}
    };
  }

  function getMeta() {
    const raw = getLS().getItem(META_KEY);
    if (!raw) {
      const m = defaultMeta();
      saveMeta(m);
      return m;
    }
    try {
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultMeta(), parsed);
      if (merged.mentorPinHash === syncPinHash("2026")) {
        merged.mentorPinHash = syncPinHash(DEFAULT_PIN);
        saveMeta(merged);
      }
      return merged;
    } catch (_) {
      const m = defaultMeta();
      saveMeta(m);
      return m;
    }
  }

  function saveMeta(meta) {
    getLS().setItem(META_KEY, JSON.stringify(meta));
    return meta;
  }

  function profileKey(profileId) {
    return `pa_profile_${profileId}_v1`;
  }

  function draftKey(profileId) {
    return `pa_draft_${profileId}_v1`;
  }

  function getProfile(profileId) {
    const id = profileId || getMeta().activeProfile;
    const raw = getLS().getItem(profileKey(id));
    let prof;
    if (!raw) {
      prof = defaultProfile(id);
      saveProfile(prof);
      return prof;
    }
    try {
      prof = Object.assign(defaultProfile(id), JSON.parse(raw));
    } catch (_) {
      prof = defaultProfile(id);
    }
    // Reset dailySession checklist when date rolls over
    const today = todayIso();
    if (!prof.dailySession || prof.dailySession.date !== today) {
      prof.dailySession = {
        date: today,
        warmupDone: false,
        conceptDone: false,
        masteryRepsDone: false,
        phoneSprintPrompted: false
      };
      saveProfile(prof);
    }
    return prof;
  }

  function saveProfile(prof) {
    prof.updatedAt = new Date().toISOString();
    getLS().setItem(profileKey(prof.profileId), JSON.stringify(prof));
    return prof;
  }

  function setActiveProfile(profileId) {
    if (profileId !== "sisterA" && profileId !== "sisterB") return getMeta();
    const meta = getMeta();
    meta.activeProfile = profileId;
    return saveMeta(meta);
  }

  function switchProfile() {
    const meta = getMeta();
    const next = meta.activeProfile === "sisterA" ? "sisterB" : "sisterA";
    return setActiveProfile(next);
  }

  function updateProfileNames(nameA, nameB) {
    const meta = getMeta();
    if (nameA && String(nameA).trim()) meta.profiles.sisterA.name = String(nameA).trim().slice(0, 24);
    if (nameB && String(nameB).trim()) meta.profiles.sisterB.name = String(nameB).trim().slice(0, 24);
    return saveMeta(meta);
  }

  function completeOnboarding(profileId) {
    const prof = getProfile(profileId);
    prof.onboardingDone = true;
    markActiveToday(prof);
    return saveProfile(prof);
  }

  function needsOnboarding() {
    const prof = getProfile();
    return !prof.onboardingDone;
  }

  function markActiveToday(prof) {
    const today = todayIso();
    if (!prof.activeDays.includes(today)) {
      prof.activeDays.push(today);
      prof.activeDays.sort();
    }
  }

  function getRollingActiveDays(prof) {
    const p = prof || getProfile();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);
    const y = cutoff.getFullYear();
    const m = String(cutoff.getMonth() + 1).padStart(2, "0");
    const d = String(cutoff.getDate()).padStart(2, "0");
    const cutoffIso = `${y}-${m}-${d}`;
    return p.activeDays.filter((dt) => dt >= cutoffIso).length;
  }

  // Mid-session draft auto-save (05 Section 4)
  function saveDraft(scope, data, profileId) {
    const id = profileId || getMeta().activeProfile;
    let all = {};
    try {
      all = JSON.parse(getLS().getItem(draftKey(id)) || "{}");
    } catch (_) {
      all = {};
    }
    all[scope] = { savedAt: Date.now(), data };
    getLS().setItem(draftKey(id), JSON.stringify(all));
  }

  function loadDraft(scope, profileId) {
    const id = profileId || getMeta().activeProfile;
    try {
      const all = JSON.parse(getLS().getItem(draftKey(id)) || "{}");
      return all[scope] ? all[scope].data : null;
    } catch (_) {
      return null;
    }
  }

  function clearDraft(scope, profileId) {
    const id = profileId || getMeta().activeProfile;
    try {
      const all = JSON.parse(getLS().getItem(draftKey(id)) || "{}");
      delete all[scope];
      getLS().setItem(draftKey(id), JSON.stringify(all));
    } catch (_) {
      // ignore
    }
  }

  // =========================================================================
  // 2. THEME PERSISTENCE (Light Default Always — 05 Section 5A)
  // =========================================================================

  function getTheme() {
    const t = getLS().getItem(THEME_KEY);
    return t === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    const norm = theme === "dark" ? "dark" : "light";
    getLS().setItem(THEME_KEY, norm);
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.dataset.theme = norm;
    }
    return norm;
  }

  function toggleTheme() {
    return setTheme(getTheme() === "dark" ? "light" : "dark");
  }

  // =========================================================================
  // 3. COMPACT CHECKSUM-VERIFIED PA2-... SYNC CODE (35 Bytes -> 56 Base32)
  // =========================================================================

  function crc16CcittSalted(bytes33) {
    const salt = "PA2-HOMESCHOOL";
    let crc = 0xffff;
    const feed = (b) => {
      crc ^= (b & 0xff) << 8;
      for (let i = 0; i < 8; i++) {
        crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    };
    for (let i = 0; i < salt.length; i++) feed(salt.charCodeAt(i));
    for (let i = 0; i < bytes33.length; i++) feed(bytes33[i]);
    return crc;
  }

  function encodeCrockford(bytes) {
    let bits = 0;
    let value = 0;
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += CROCKFORD[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      out += CROCKFORD[(value << (5 - bits)) & 31];
    }
    return out;
  }

  function decodeCrockford(str) {
    const clean = String(str)
      .toUpperCase()
      .replace(/^PA2-/, "")
      .replace(/[^0-9A-Z]/g, "")
      .replace(/O/g, "0")
      .replace(/[IL]/g, "1");
    let bits = 0;
    let value = 0;
    const out = [];
    for (let i = 0; i < clean.length; i++) {
      const idx = CROCKFORD.indexOf(clean[i]);
      if (idx === -1) throw new Error("Invalid character in Sync Code: " + clean[i]);
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }
    return new Uint8Array(out);
  }

  function exportCode(profileId) {
    const prof = getProfile(profileId);
    const skillOrder = getSkillOrder();
    const buf = new Uint8Array(35);

    // Header (7 bytes)
    buf[0] = 0x02;
    buf[1] = prof.profileId === "sisterB" ? 1 : 0;
    const epoch = Date.UTC(2026, 0, 1);
    const days = Math.max(0, Math.min(65535, Math.floor((Date.now() - epoch) / 86400000)));
    buf[2] = (days >>> 8) & 0xff;
    buf[3] = days & 0xff;
    buf[4] = Math.min(255, (prof.activeDays || []).length);

    let totalReps = 0;
    for (const sk of skillOrder) {
      const st = prof.skills[sk];
      if (st && st.reps) totalReps += st.reps;
    }
    totalReps = Math.min(65535, totalReps);
    buf[5] = (totalReps >>> 8) & 0xff;
    buf[6] = totalReps & 0xff;

    // Skill Mastery Vector (26 bytes: 51 skills × 4 bits + 4 zero pad bits)
    for (let i = 0; i < skillOrder.length; i++) {
      const st = prof.skills[skillOrder[i]];
      const statusBits = st ? STATUS_TO_INT[st.status] || 0 : 0;
      const boxBits = st ? Math.max(0, Math.min(3, (st.leitnerBox || 1) - 1)) : 0;
      const nibble = ((statusBits & 3) << 2) | (boxBits & 3);
      const byteIdx = 7 + (i >>> 1);
      if (i % 2 === 0) buf[byteIdx] |= nibble << 4;
      else buf[byteIdx] |= nibble;
    }

    // CRC-16/CCITT (2 bytes)
    const crc = crc16CcittSalted(buf.subarray(0, 33));
    buf[33] = (crc >>> 8) & 0xff;
    buf[34] = crc & 0xff;

    const b32 = encodeCrockford(buf);
    const grouped = b32.match(/.{1,4}/g).join("-");
    return "PA2-" + grouped;
  }

  function decodeCode(code) {
    const bytes = decodeCrockford(code);
    if (bytes.length !== 35) throw new Error("Invalid Sync Code length.");
    if (bytes[0] !== 0x02) throw new Error("Unsupported Sync Code version.");
    const expectedCrc = crc16CcittSalted(bytes.subarray(0, 33));
    const actualCrc = (bytes[33] << 8) | bytes[34];
    if (expectedCrc !== actualCrc) throw new Error("Sync Code checksum failed—check for typos.");

    const skillOrder = getSkillOrder();
    const profileId = bytes[1] === 1 ? "sisterB" : "sisterA";
    const daysSinceEpoch = (bytes[2] << 8) | bytes[3];
    const activeDayCount = bytes[4];
    const totalReps = (bytes[5] << 8) | bytes[6];
    const skills = {};
    for (let i = 0; i < skillOrder.length; i++) {
      const byteVal = bytes[7 + (i >>> 1)];
      const nibble = i % 2 === 0 ? (byteVal >>> 4) & 0x0f : byteVal & 0x0f;
      const statusInt = (nibble >>> 2) & 3;
      const box = (nibble & 3) + 1;
      if (statusInt > 0 || box > 1) {
        skills[skillOrder[i]] = { status: INT_TO_STATUS[statusInt], leitnerBox: box };
      }
    }
    return { profileId, daysSinceEpoch, activeDayCount, totalReps, skills };
  }

  function importCode(code, mode = "merge", targetProfileId) {
    const decoded = decodeCode(code);
    const pid = targetProfileId || decoded.profileId;
    const prof = mode === "restore" ? defaultProfile(pid) : getProfile(pid);
    prof.onboardingDone = true;

    const skillOrder = getSkillOrder();
    for (const sk of skillOrder) {
      const inc = decoded.skills[sk];
      if (!inc) continue;
      const cur = prof.skills[sk] || {
        status: "unstarted",
        reps: 0,
        correct: 0,
        streak: 0,
        rollingWindow: [],
        bestSprint: 0,
        leitnerBox: 1,
        nextDue: 0,
        errors: {}
      };
      if (mode === "restore") {
        cur.status = inc.status;
        cur.leitnerBox = inc.leitnerBox;
      } else {
        const bestStatus = Math.max(STATUS_TO_INT[cur.status] || 0, STATUS_TO_INT[inc.status] || 0);
        cur.status = INT_TO_STATUS[bestStatus];
        cur.leitnerBox = Math.max(cur.leitnerBox || 1, inc.leitnerBox || 1);
      }
      prof.skills[sk] = cur;
    }

    if (mode === "restore" && decoded.activeDayCount > 0 && prof.activeDays.length === 0) {
      // Seed synthetic recent active days count to preserve consistency bar
      for (let i = 0; i < Math.min(decoded.activeDayCount, 30); i++) {
        const dt = new Date();
        dt.setDate(dt.getDate() - i);
        prof.activeDays.push(dt.toISOString().slice(0, 10));
      }
      prof.activeDays.sort();
    }

    saveProfile(prof);
    return { profileId: pid, mode, restoredSkills: Object.keys(decoded.skills).length };
  }

  // =========================================================================
  // 4. PROGRESS RECORDING, PINS & TELEMETRY QUEUE
  // =========================================================================

  function ensureSkillState(prof, skillId) {
    if (!prof.skills[skillId]) {
      prof.skills[skillId] = {
        status: "unstarted",
        reps: 0,
        correct: 0,
        streak: 0,
        rollingWindow: [],
        bestSprint: 0,
        leitnerBox: 1,
        nextDue: 0,
        errors: {}
      };
    }
    return prof.skills[skillId];
  }

  function recordPracticeResult(skillId, isCorrect, misconceptionTag, guided = false) {
    const prof = getProfile();
    markActiveToday(prof);
    const st = ensureSkillState(prof, skillId);
    st.reps += 1;
    if (isCorrect && !guided) {
      st.correct += 1;
      st.streak += 1;
      st.rollingWindow.push(true);
      st.leitnerBox = Math.min(4, (st.leitnerBox || 1) + 1);
    } else if (guided) {
      st.streak = 0;
      if (st.status === "unstarted") st.status = "guided";
    } else {
      st.streak = 0;
      st.rollingWindow.push(false);
      st.leitnerBox = 1;
      if (misconceptionTag) {
        st.errors[misconceptionTag] = (st.errors[misconceptionTag] || 0) + 1;
      }
    }
    if (st.rollingWindow.length > 8) st.rollingWindow = st.rollingWindow.slice(-8);

    const acc = st.rollingWindow.length ? st.rollingWindow.filter(Boolean).length / st.rollingWindow.length : 0;
    const hitMastered = st.streak >= 5 || (st.rollingWindow.length >= 6 && acc >= 0.85);
    if (hitMastered) {
      st.status = "mastered";
    } else if (st.status === "unstarted") {
      st.status = guided ? "guided" : "practicing";
    }

    saveProfile(prof);

    if (st.reps % 5 === 0 || hitMastered) {
      enqueue({
        eventType: "Practice",
        subSkill: skillId,
        reps: 5,
        accuracy: Number(acc.toFixed(2)),
        topMisconception: misconceptionTag || ""
      });
    }
    return st;
  }

  function recordLatency(a, b, ms) {
    const prof = getProfile();
    const key = `${a}x${b}`;
    prof.u0Heatmap[key] = Math.round(ms);
    markActiveToday(prof);
    saveProfile(prof);
  }

  function recordTestScore(testKey, score, total) {
    const prof = getProfile();
    markActiveToday(prof);
    prof.tests[testKey] = { score, total, date: todayIso() };
    saveProfile(prof);
    enqueue({
      eventType: "Test",
      subSkill: testKey,
      reps: total,
      accuracy: total > 0 ? Number((score / total).toFixed(2)) : 0,
      topMisconception: ""
    });
  }

  function getBaseUrl() {
    if (typeof window === "undefined" || !window.location) return "https://example.github.io/prealgebra/";
    const href = window.location.href.split("?")[0].split("#")[0];
    return href.replace(/\/(index|drill)\.html$/i, "/").replace(/\/?$/, "/");
  }

  // Mode-preserving ?review= URL builder (05 Section 2D)
  function buildReviewUrl({ skill, seed, mode, variant, userAns }) {
    const params = new URLSearchParams();
    params.set("review", `${skill}:${seed}`);
    if (mode && mode !== "practice") params.set("m", mode);
    else params.set("m", mode || "practice");
    if (variant && variant !== "standard") params.set("v", variant);
    if (userAns !== undefined && userAns !== null && String(userAns).trim() !== "") {
      params.set("ans", String(userAns).trim());
    }
    return `${getBaseUrl()}?${params.toString()}`;
  }

  function parseReviewQuery(searchStr) {
    const s = searchStr !== undefined ? searchStr : typeof window !== "undefined" ? window.location.search : "";
    const params = new URLSearchParams(s);
    const rev = params.get("review");
    if (!rev || !rev.includes(":")) return null;
    const [skill, seedRaw] = rev.split(":");
    const seed = Number(seedRaw);
    if (!skill || !Number.isFinite(seed)) return null;
    return {
      skill,
      seed,
      mode: params.get("m") || "practice",
      variant: params.get("v") || undefined,
      userAns: params.get("ans") || ""
    };
  }

  function addPin({ skill, seed, mode = "practice", variant = "", userAns = "", context = "Practice Mode" }) {
    const prof = getProfile();
    markActiveToday(prof);
    const pin = {
      id: "pin_" + Date.now().toString(36),
      skill,
      seed,
      mode,
      variant,
      userAns: String(userAns || ""),
      context,
      createdAt: new Date().toISOString(),
      resolved: false
    };
    prof.pins.unshift(pin);
    if (prof.pins.length > 100) prof.pins = prof.pins.slice(0, 100);
    saveProfile(prof);

    const reviewLink = buildReviewUrl({ skill, seed, mode, variant, userAns });
    enqueue({
      eventType: "Pin",
      subSkill: skill,
      reps: 1,
      accuracy: "",
      topMisconception: context,
      reviewLink
    });
    return { pin, reviewLink };
  }

  // Dual ?sync= Setup Links & Smart Desktop Phone-Install QR (04 Section 3A)
  function base64UrlEncode(str) {
    const b64 = typeof btoa === "function" ? btoa(unescape(encodeURIComponent(str))) : Buffer.from(str, "utf8").toString("base64");
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function base64UrlDecode(b64u) {
    const pad = b64u.length % 4 === 0 ? "" : "=".repeat(4 - (b64u.length % 4));
    const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/") + pad;
    return typeof atob === "function" ? decodeURIComponent(escape(atob(b64))) : Buffer.from(b64, "base64").toString("utf8");
  }

  function isValidWebhookUrl(urlStr) {
    try {
      const u = new URL(urlStr);
      return (
        u.protocol === "https:" &&
        u.hostname === "script.google.com" &&
        u.pathname.startsWith("/macros/s/") &&
        u.pathname.endsWith("/exec")
      );
    } catch (_) {
      return false;
    }
  }

  function buildSetupLinks(webhookUrl, token) {
    if (!isValidWebhookUrl(webhookUrl)) {
      throw new Error("Webhook URL must be an https://script.google.com/macros/s/.../exec endpoint.");
    }
    const encoded = base64UrlEncode(webhookUrl.trim());
    const tok = encodeURIComponent(String(token || "").trim());
    const qs = `?sync=${encoded}${tok ? `&token=${tok}` : ""}`;
    const base = getBaseUrl();
    return {
      desktopUrl: `${base}index.html${qs}`,
      phoneUrl: `${base}drill.html${qs}`
    };
  }

  function getPhoneInstallUrl() {
    const meta = getMeta();
    const base = getBaseUrl();
    if (meta.webhookUrl && isValidWebhookUrl(meta.webhookUrl)) {
      const encoded = base64UrlEncode(meta.webhookUrl);
      const tok = encodeURIComponent(meta.familyToken || "");
      return `${base}drill.html?sync=${encoded}${tok ? `&token=${tok}` : ""}`;
    }
    return `${base}drill.html`;
  }

  function initFromQuery() {
    if (typeof window === "undefined" || !window.location) return { syncConnected: false, review: null };
    const params = new URLSearchParams(window.location.search);
    let syncConnected = false;

    const syncParam = params.get("sync");
    if (syncParam) {
      try {
        const decoded = base64UrlDecode(syncParam);
        if (isValidWebhookUrl(decoded)) {
          const meta = getMeta();
          meta.webhookUrl = decoded;
          meta.familyToken = params.get("token") || "";
          saveMeta(meta);
          syncConnected = true;
        }
      } catch (_) {
        // ignore invalid sync param
      }
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    const review = parseReviewQuery(window.location.search);
    return { syncConnected, review };
  }

  // Offline Queue & CORS-Safe POST
  function getQueue() {
    try {
      return JSON.parse(getLS().getItem(QUEUE_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveQueue(q) {
    getLS().setItem(QUEUE_KEY, JSON.stringify(q.slice(-200)));
  }

  function enqueue(partial) {
    const meta = getMeta();
    if (!meta.webhookUrl) return false; // Silent pure-static no-op
    const prof = getProfile();
    const sisterName = meta.profiles[prof.profileId]?.name || prof.profileId;
    const payload = {
      eventId: genEventId(),
      token: meta.familyToken || "",
      date: todayIso(),
      sister: sisterName,
      device: partial.device || "Desktop",
      eventType: partial.eventType || "Practice",
      subSkill: partial.subSkill || "",
      reps: partial.reps || 0,
      accuracy: partial.accuracy !== undefined ? partial.accuracy : "",
      topMisconception: partial.topMisconception || "",
      reviewLink: partial.reviewLink || "",
      latestSyncCode: exportCode(prof.profileId),
      attempts: 0,
      createdAt: Date.now()
    };
    const q = getQueue();
    q.push(payload);
    saveQueue(q);
    if (typeof navigator !== "undefined" && navigator.onLine) {
      flushQueue();
    }
    return true;
  }

  async function flushQueue() {
    const meta = getMeta();
    if (!meta.webhookUrl || typeof fetch !== "function") return 0;
    const q = getQueue();
    if (!q.length) return 0;

    const remaining = [];
    let sent = 0;
    const maxAgeMs = 30 * 86400000;

    for (const item of q) {
      if (item.attempts >= 10 || Date.now() - (item.createdAt || Date.now()) > maxAgeMs) continue;
      try {
        const res = await fetch(meta.webhookUrl, {
          method: "POST",
          redirect: "follow",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(item)
        });
        const json = await res.json().catch(() => ({ ok: false }));
        if (res.ok && json && json.ok) {
          sent++;
        } else {
          item.attempts = (item.attempts || 0) + 1;
          remaining.push(item);
        }
      } catch (_) {
        item.attempts = (item.attempts || 0) + 1;
        remaining.push(item);
      }
    }
    saveQueue(remaining);
    return sent;
  }

  // =========================================================================
  // 5. MENTOR PIN AUTO-LOCK (sessionStorage Only — 04 Section 6)
  // =========================================================================

  function isMentorUnlocked() {
    return getSS().getItem(PIN_SESSION_KEY) === "1";
  }

  async function unlockMentor(pin) {
    const meta = getMeta();
    const stored = meta.mentorPinHash;
    const candidateSync = syncPinHash(pin);
    const candidateSha = await hashPin(pin);
    if (stored === candidateSync || stored === candidateSha) {
      getSS().setItem(PIN_SESSION_KEY, "1");
      return true;
    }
    return false;
  }

  function lockMentor() {
    getSS().removeItem(PIN_SESSION_KEY);
  }

  async function setMentorPin(newPin) {
    const cleaned = String(newPin || "").trim();
    if (cleaned.length < 4) throw new Error("PIN must be at least 4 characters.");
    const meta = getMeta();
    meta.mentorPinHash = await hashPin(cleaned);
    saveMeta(meta);
    return true;
  }

  // Full .json Desktop Backup
  function exportJsonBackup() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        meta: getMeta(),
        sisterA: getProfile("sisterA"),
        sisterB: getProfile("sisterB")
      },
      null,
      2
    );
  }

  function importJsonBackup(jsonStr) {
    const data = JSON.parse(jsonStr);
    if (!data || !data.meta || !data.sisterA || !data.sisterB) {
      throw new Error("Invalid Prealgebra backup JSON.");
    }
    saveMeta(data.meta);
    saveProfile(data.sisterA);
    saveProfile(data.sisterB);
    return true;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      flushQueue();
    });
  }

  const Sync = {
    DEFAULT_PIN,
    getMeta,
    saveMeta,
    getProfile,
    saveProfile,
    setActiveProfile,
    switchProfile,
    updateProfileNames,
    completeOnboarding,
    needsOnboarding,
    getRollingActiveDays,
    saveDraft,
    loadDraft,
    clearDraft,
    getTheme,
    setTheme,
    toggleTheme,
    exportCode,
    decodeCode,
    importCode,
    recordPracticeResult,
    recordLatency,
    recordTestScore,
    addPin,
    buildReviewUrl,
    parseReviewQuery,
    buildSetupLinks,
    getPhoneInstallUrl,
    initFromQuery,
    enqueue,
    flushQueue,
    isMentorUnlocked,
    unlockMentor,
    lockMentor,
    setMentorPin,
    exportJsonBackup,
    importJsonBackup
  };

  if (typeof global !== "undefined") global.Sync = Sync;
  if (typeof module !== "undefined" && module.exports) module.exports = Sync;
})(typeof window !== "undefined" ? window : globalThis);
