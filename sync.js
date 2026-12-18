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
      activeProfile: "",
      profiles: {},
      checkinDay: "Sunday",
      webhookUrl: "",
      familyToken: "",
      mentorPinHash: syncPinHash(DEFAULT_PIN),
      nudgeMinutes: 35,
      scratchpadOpen: {},
      lastFlushAt: 0
    };
  }

  function defaultUnitQuizEntry() {
    return { passed: false, bestScore: null, attempts: 0, lastAttemptAt: null, weakSkills: [], mentorOverride: false };
  }

  function defaultUnitQuizzes() {
    const out = {};
    for (let u = 0; u <= 9; u++) out["U" + u] = defaultUnitQuizEntry();
    return out;
  }

  function normalizeUnitQuizzes(raw) {
    const out = defaultUnitQuizzes();
    if (!raw || typeof raw !== "object") return out;
    for (let u = 0; u <= 9; u++) {
      const r = raw["U" + u];
      if (!r || typeof r !== "object") continue;
      out["U" + u] = {
        passed: r.passed === true,
        bestScore: typeof r.bestScore === "number" ? r.bestScore : null,
        attempts: Number.isFinite(r.attempts) ? Math.max(0, Math.floor(r.attempts)) : 0,
        lastAttemptAt: r.lastAttemptAt || null,
        weakSkills: Array.isArray(r.weakSkills) ? r.weakSkills.filter((x) => typeof x === "string") : [],
        mentorOverride: r.mentorOverride === true
      };
    }
    return out;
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
        arithDone: false,
        phoneSprintPrompted: false
      },
      skills: {},
      u0Heatmap: {},
      pins: [],
      tests: {},
      unitQuizzes: defaultUnitQuizzes()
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
      if (!merged.profiles || typeof merged.profiles !== "object" || Array.isArray(merged.profiles)) {
        merged.profiles = {};
      }
      const ids = Object.keys(merged.profiles).filter((k) => Boolean(merged.profiles[k]));
      if (ids.length > 0 && (!merged.activeProfile || !merged.profiles[merged.activeProfile])) {
        merged.activeProfile = ids[0];
      } else if (ids.length === 0) {
        merged.activeProfile = "";
      }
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

  function getProfileIds(metaObj) {
    const meta = metaObj || getMeta();
    if (!meta.profiles || typeof meta.profiles !== "object") return [];
    return Object.keys(meta.profiles).filter((k) => Boolean(meta.profiles[k]));
  }

  function hasProfiles() {
    return getProfileIds().length > 0;
  }

  function saveMeta(meta) {
    getLS().setItem(META_KEY, JSON.stringify(meta));
    return meta;
  }

  const ALLOWED_NUDGE_MINUTES = [0, 30, 35, 40];

  function getNudgeMinutes() {
    const val = getMeta().nudgeMinutes;
    return ALLOWED_NUDGE_MINUTES.includes(val) ? val : 35;
  }

  function setNudgeMinutes(mins) {
    const num = Number(mins);
    const val = ALLOWED_NUDGE_MINUTES.includes(num) ? num : 35;
    const meta = getMeta();
    meta.nudgeMinutes = val;
    saveMeta(meta);
    return val;
  }

  function getScratchpadOpen(profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const val = meta.scratchpadOpen;
    if (typeof val === "boolean") return val;
    if (val && typeof val === "object") return Boolean(val[pid]);
    return false;
  }

  function setScratchpadOpen(isOpen, profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const next = typeof meta.scratchpadOpen === "object" && meta.scratchpadOpen !== null
      ? Object.assign({ sisterA: false, sisterB: false }, meta.scratchpadOpen)
      : { sisterA: Boolean(meta.scratchpadOpen), sisterB: Boolean(meta.scratchpadOpen) };
    next[pid] = Boolean(isOpen);
    meta.scratchpadOpen = next;
    saveMeta(meta);
    return next[pid];
  }

  function profileKey(profileId) {
    return `pa_profile_${profileId}_v1`;
  }

  function draftKey(profileId) {
    return `pa_draft_${profileId}_v1`;
  }

  function getProfile(profileId) {
    const meta = getMeta();
    const ids = getProfileIds(meta);
    const id = profileId || meta.activeProfile || ids[0] || "";
    if (!id) {
      return defaultProfile("sisterA");
    }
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
    prof.unitQuizzes = normalizeUnitQuizzes(prof.unitQuizzes);
    // Reset dailySession checklist when date rolls over
    const today = todayIso();
    if (!prof.dailySession || prof.dailySession.date !== today) {
      prof.dailySession = {
        date: today,
        warmupDone: false,
        conceptDone: false,
        masteryRepsDone: false,
        arithDone: false,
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
    const meta = getMeta();
    if (!meta.profiles || !meta.profiles[profileId]) return meta;
    meta.activeProfile = profileId;
    saveMeta(meta);
    emitSyncStatus();
    return meta;
  }

  function switchProfile() {
    const meta = getMeta();
    const ids = getProfileIds(meta);
    if (ids.length < 2) return meta;
    const idx = ids.indexOf(meta.activeProfile);
    const next = ids[(idx + 1) % ids.length];
    return setActiveProfile(next);
  }

  function isDefaultProfileName(name) {
    const trimmed = String(name || "").trim();
    return !trimmed || trimmed === "Learner 1" || trimmed === "Learner 2" || trimmed === "Sister A" || trimmed === "Sister B";
  }

  function createProfile(name, preferredId) {
    const trimmed = String(name || "").trim().slice(0, 24);
    if (!trimmed || isDefaultProfileName(trimmed)) {
      throw new Error("Please enter your first name.");
    }
    const meta = getMeta();
    if (!meta.profiles || typeof meta.profiles !== "object") meta.profiles = {};
    let pid = "";
    if (preferredId && !meta.profiles[preferredId]) {
      pid = preferredId;
    } else if (!meta.profiles.sisterA) {
      pid = "sisterA";
    } else if (!meta.profiles.sisterB) {
      pid = "sisterB";
    } else {
      let n = Object.keys(meta.profiles).length + 1;
      while (meta.profiles[`learner_${n}`]) n += 1;
      pid = `learner_${n}`;
    }
    meta.profiles[pid] = {
      name: trimmed,
      currentUnit: 0,
      weeklyGoal: "Finish Unit 0 Skill Check & Unit 1"
    };
    meta.activeProfile = pid;
    if (!meta.scratchpadOpen || typeof meta.scratchpadOpen !== "object") {
      meta.scratchpadOpen = {};
    }
    meta.scratchpadOpen[pid] = false;
    saveMeta(meta);
    const prof = getProfile(pid);
    return { profileId: pid, meta, profile: prof };
  }

  function ensureLearnerProfile(name) {
    const trimmed = String(name || "").trim().slice(0, 24);
    if (!trimmed) return null;
    const meta = getMeta();
    if (!meta.profiles || typeof meta.profiles !== "object") meta.profiles = {};
    const ids = getProfileIds(meta);
    const matchId = ids.find((id) => String(meta.profiles[id].name || "").trim().toLowerCase() === trimmed.toLowerCase());
    if (matchId) {
      meta.profiles[matchId].name = trimmed;
      meta.activeProfile = matchId;
      saveMeta(meta);
      return matchId;
    }
    if (ids.length === 1 && isDefaultProfileName(meta.profiles[ids[0]].name)) {
      meta.profiles[ids[0]].name = trimmed;
      meta.activeProfile = ids[0];
      saveMeta(meta);
      return ids[0];
    }
    const created = createProfile(trimmed);
    return created.profileId;
  }

  function updateProfileName(profileId, name) {
    const meta = getMeta();
    const trimmed = String(name || "").trim().slice(0, 24);
    if (trimmed && meta.profiles && meta.profiles[profileId]) {
      meta.profiles[profileId].name = trimmed;
      return saveMeta(meta);
    }
    return meta;
  }

  function updateProfileNames(nameA, nameB) {
    const meta = getMeta();
    if (nameA && String(nameA).trim() && meta.profiles.sisterA) meta.profiles.sisterA.name = String(nameA).trim().slice(0, 24);
    if (nameB && String(nameB).trim() && meta.profiles.sisterB) meta.profiles.sisterB.name = String(nameB).trim().slice(0, 24);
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
        guessedCorrect: 0,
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
        guessedCorrect: 0,
        streak: 0,
        rollingWindow: [],
        bestSprint: 0,
        leitnerBox: 1,
        nextDue: 0,
        errors: {}
      };
    }
    if (typeof prof.skills[skillId].guessedCorrect !== "number") {
      prof.skills[skillId].guessedCorrect = 0;
    }
    if (typeof prof.skills[skillId].unloggedReps !== "number") {
      prof.skills[skillId].unloggedReps = 0;
    }
    if (typeof prof.skills[skillId].lastMisconception !== "string") {
      prof.skills[skillId].lastMisconception = "";
    }
    return prof.skills[skillId];
  }

  function recordPracticeResult(skillId, isCorrect, misconceptionTag, guided = false, options = {}) {
    const prof = getProfile();
    markActiveToday(prof);
    const st = ensureSkillState(prof, skillId);
    const isGuessing = Boolean(options && options.guessing);
    const skipPartial = Boolean(options && options.skipPartial);
    const device = (options && options.device) || "Desktop";
    st.reps += 1;
    if (!skipPartial) {
      st.unloggedReps = (st.unloggedReps || 0) + 1;
      if (misconceptionTag) {
        st.lastMisconception = misconceptionTag;
      }
    }

    if (isCorrect && !guided && isGuessing) {
      st.guessedCorrect = (st.guessedCorrect || 0) + 1;
      if (st.status === "unstarted") {
        st.status = "practicing";
      }
      const acc = st.rollingWindow.length ? st.rollingWindow.filter(Boolean).length / st.rollingWindow.length : 0;
      if (st.reps % 5 === 0) {
        const repsToLog = !skipPartial && st.unloggedReps > 0 ? st.unloggedReps : 5;
        const topMisc = !skipPartial ? (st.lastMisconception || "") : "";
        if (!skipPartial) {
          st.unloggedReps = 0;
          st.lastMisconception = "";
        }
        saveProfile(prof);
        enqueue({
          device,
          eventType: "Practice",
          subSkill: skillId,
          reps: repsToLog,
          accuracy: Number(acc.toFixed(2)),
          topMisconception: topMisc
        });
      } else {
        saveProfile(prof);
      }
      return st;
    }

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

    if (st.reps % 5 === 0 || hitMastered) {
      const repsToLog = !skipPartial && st.unloggedReps > 0 ? st.unloggedReps : 5;
      const topMisc = misconceptionTag || (!skipPartial ? st.lastMisconception : "") || "";
      if (!skipPartial) {
        st.unloggedReps = 0;
        st.lastMisconception = "";
      }
      saveProfile(prof);
      enqueue({
        device,
        eventType: "Practice",
        subSkill: skillId,
        reps: repsToLog,
        accuracy: Number(acc.toFixed(2)),
        topMisconception: topMisc
      });
    } else {
      saveProfile(prof);
    }
    return st;
  }

  function flushPartialPractice(skillId, options = {}) {
    const prof = getProfile(options && options.profileId);
    if (!prof || !prof.skills) return 0;
    const targetIds = skillId ? [skillId] : Object.keys(prof.skills);
    const pending = [];
    let totalFlushed = 0;

    for (const sk of targetIds) {
      const st = prof.skills[sk];
      if (!st || typeof st.unloggedReps !== "number" || st.unloggedReps <= 0) continue;
      const reps = st.unloggedReps;
      const acc = Array.isArray(st.rollingWindow) && st.rollingWindow.length
        ? st.rollingWindow.filter(Boolean).length / st.rollingWindow.length
        : (st.reps > 0 ? (st.correct || 0) / st.reps : 0);
      const topMisconception = st.lastMisconception || "";
      st.unloggedReps = 0;
      st.lastMisconception = "";
      totalFlushed += reps;
      pending.push({
        device: (options && options.device) || "Desktop",
        eventType: "Practice",
        subSkill: sk,
        reps,
        accuracy: Number(acc.toFixed(2)),
        topMisconception
      });
    }

    if (pending.length > 0) {
      saveProfile(prof);
      const enqueueOpts = { deferFlush: Boolean(options && options.deferFlush) };
      for (const payload of pending) {
        enqueue(payload, enqueueOpts);
      }
    }
    return totalFlushed;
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

  // =========================================================================
  // 2B. MODULE B13: FINAL ALGEBRA I PORTFOLIO RECORD & 02b PLACEMENT RUBRIC
  // =========================================================================

  const FINAL_DOMAINS = [
    { id: "A", name: "Number Sense & Rational Fluency", units: "Units 1–2", max: 6, core: true },
    { id: "B", name: "Algebraic Structure", units: "Unit 3", max: 4, core: true },
    { id: "C", name: "Equations, Inequalities & Proportions", units: "Units 4–6", max: 9, core: true },
    { id: "D", name: "Exponents, Radicals & Linear Models", units: "Units 7–8", max: 7, core: true },
    { id: "E", name: "Formula Geometry & Data", units: "Unit 9", max: 4, core: false }
  ];

  function normalizeDomainScores(domainsInput) {
    const src = domainsInput && typeof domainsInput === "object" ? domainsInput : {};
    const out = {};
    FINAL_DOMAINS.forEach((d) => {
      const raw = Number(src[d.id]);
      const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(d.max, Math.round(raw))) : 0;
      out[d.id] = clamped;
    });
    return out;
  }

  function computeFinalPlacement(domainsInput) {
    const scores = normalizeDomainScores(domainsInput);
    let totalCorrect = 0;
    const domainResults = FINAL_DOMAINS.map((d) => {
      const score = scores[d.id];
      totalCorrect += score;
      const pct = d.max > 0 ? score / d.max : 0;
      const pctRounded = Math.round(pct * 100);
      let status = "Review";
      if (pct >= 0.80) status = "Strong";
      else if (pct >= 0.75) status = "Proficient";
      return {
        id: d.id,
        name: d.name,
        units: d.units,
        max: d.max,
        core: d.core,
        score,
        pct,
        pctRounded,
        status
      };
    });

    const overallPct = totalCorrect / 30;
    const overallPctRounded = Math.round(overallPct * 100);
    const flaggedCore = domainResults.filter((d) => d.core && d.pct < 0.75);
    const flaggedAll = domainResults.filter((d) => d.pct < 0.75);

    let tier = "review";
    let label = "Targeted Review & Retake";
    let flaggedUnits = [];
    let prescription = "";

    if (overallPct >= 0.80 && flaggedCore.length === 0) {
      tier = "ready";
      label = "Algebra I Ready";
      flaggedUnits = [];
      prescription =
        "Ready to begin Algebra I. Overall score meets the 80% benchmark (24/30+) and all Core Domains (A–D) are 75% or higher.";
    } else if ((overallPct >= 0.70 && overallPct < 0.80) || (overallPct >= 0.80 && flaggedCore.length > 0)) {
      tier = "conditional";
      label = "Conditional Ready (Targeted Drill Prescription)";
      const targetDomains = flaggedCore.length > 0
        ? flaggedCore
        : flaggedAll.length > 0
          ? flaggedAll
          : domainResults.filter((d) => d.pct < 0.80);
      flaggedUnits = targetDomains.map((d) => d.units);
      const unitSummary = targetDomains.map((d) => `${d.units} (Domain ${d.id}: ${d.name})`).join(", ");
      prescription = flaggedUnits.length > 0
        ? `Complete a 1-week targeted mobile drill sprint on ${unitSummary} before starting Algebra I.`
        : "Complete a 1-week targeted mobile drill sprint on remaining review items before starting Algebra I.";
    } else {
      tier = "review";
      label = "Targeted Review & Retake";
      const targetDomains = flaggedAll.length > 0 ? flaggedAll : domainResults.filter((d) => d.pct < 0.80);
      flaggedUnits = targetDomains.map((d) => d.units);
      const unitSummary = targetDomains.map((d) => `${d.units} (Domain ${d.id})`).join(", ");
      prescription = flaggedUnits.length > 0
        ? `Review ${unitSummary} and administer parallel Form B before advancing to Algebra I.`
        : "Review core domains and administer parallel Form B before advancing to Algebra I.";
    }

    return {
      totalCorrect,
      totalMax: 30,
      overallPct,
      overallPctRounded,
      domains: domainResults,
      tier,
      label,
      flaggedUnits,
      prescription
    };
  }

  function getPortfolioRecord(profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const prof = getProfile(pid);
    const tests = prof.tests || {};
    const saved = tests["FINAL-PORTFOLIO"];
    const fallbackName = (meta.profiles && meta.profiles[pid] && meta.profiles[pid].name) || "Learner";

    if (saved && typeof saved === "object") {
      return {
        form: saved.form === "B" ? "B" : "A",
        date: saved.date || todayIso(),
        studentFullName: typeof saved.studentFullName === "string" && saved.studentFullName.trim() ? saved.studentFullName : fallbackName,
        domains: normalizeDomainScores(saved.domains),
        mentorNote: typeof saved.mentorNote === "string" ? saved.mentorNote : "",
        hasSavedRecord: true
      };
    }

    const existingB = tests["FINAL-B"];
    const existingA = tests["FINAL-A"];
    const preferred = existingB || existingA;
    const inferredForm = existingB ? "B" : "A";
    return {
      form: inferredForm,
      date: (preferred && preferred.date) || todayIso(),
      studentFullName: fallbackName,
      domains: normalizeDomainScores(preferred && preferred.domains),
      mentorNote: "",
      hasSavedRecord: false
    };
  }

  function savePortfolioRecord(profileId, record) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const prof = getProfile(pid);
    if (!prof.tests || typeof prof.tests !== "object") prof.tests = {};

    const src = record && typeof record === "object" ? record : {};
    const form = src.form === "B" ? "B" : "A";
    const date = typeof src.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(src.date.trim())
      ? src.date.trim()
      : todayIso();
    const fallbackName = (meta.profiles && meta.profiles[pid] && meta.profiles[pid].name) || "Learner";
    const studentFullName = typeof src.studentFullName === "string" && src.studentFullName.trim()
      ? src.studentFullName.trim()
      : fallbackName;
    const mentorNote = typeof src.mentorNote === "string" ? src.mentorNote.trim() : "";
    const domains = normalizeDomainScores(src.domains);
    const placement = computeFinalPlacement(domains);

    const savedEntry = {
      form,
      date,
      studentFullName,
      domains,
      mentorNote,
      score: placement.totalCorrect,
      total: 30,
      updatedAt: new Date().toISOString()
    };

    prof.tests["FINAL-PORTFOLIO"] = savedEntry;
    prof.tests[`FINAL-${form}`] = {
      score: placement.totalCorrect,
      total: 30,
      date,
      domains
    };
    saveProfile(prof);

    return { record: savedEntry, placement };
  }

  function getBaseUrl() {
    if (typeof window === "undefined" || !window.location) return "https://example.github.io/prealgebra/";
    const href = window.location.href.split("?")[0].split("#")[0];
    return href.replace(/\/(index|drill)\.html$/i, "/").replace(/\/?$/, "/");
  }

  // Mode-preserving ?review= URL builder (05 Section 2D + B2 optional note)
  function buildReviewUrl({ skill, seed, mode, variant, userAns, note }) {
    const params = new URLSearchParams();
    params.set("review", `${skill}:${seed}`);
    if (mode && mode !== "practice") params.set("m", mode);
    else params.set("m", mode || "practice");
    if (variant && variant !== "standard") params.set("v", variant);
    if (userAns !== undefined && userAns !== null && String(userAns).trim() !== "") {
      params.set("ans", String(userAns).trim());
    }
    const baseUrl = `${getBaseUrl()}?${params.toString()}`;
    const cleanNote = String(note || "").trim();
    if (!cleanNote) return baseUrl;
    const candidate = `${baseUrl}&note=${encodeURIComponent(cleanNote.slice(0, 80))}`;
    return candidate.length <= 290 ? candidate : baseUrl;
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
      userAns: params.get("ans") || "",
      note: String(params.get("note") || "").trim().slice(0, 120)
    };
  }

  function formatPinMisconception(context, note) {
    const ctx = String(context || "Practice Mode").trim();
    const cleanNote = String(note || "").trim();
    if (!cleanNote) return ctx.slice(0, 80);
    return `${ctx}: ${cleanNote}`.slice(0, 80);
  }

  function addPin({ skill, seed, mode = "practice", variant = "", userAns = "", context = "Practice Mode", note = "", device = "Desktop" }) {
    const prof = getProfile();
    markActiveToday(prof);
    const cleanNote = String(note || "").trim().slice(0, 120);
    const eventId = genEventId();
    const pin = {
      id: "pin_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1000).toString(36),
      skill,
      seed,
      mode,
      variant,
      userAns: String(userAns || ""),
      context,
      note: cleanNote,
      _eventId: eventId,
      createdAt: new Date().toISOString(),
      resolved: false
    };
    prof.pins.unshift(pin);
    if (prof.pins.length > 100) prof.pins = prof.pins.slice(0, 100);
    saveProfile(prof);

    const reviewLink = buildReviewUrl({ skill, seed, mode, variant, userAns, note: cleanNote });
    enqueue({
      device,
      eventId,
      eventType: "Pin",
      subSkill: skill,
      reps: 1,
      accuracy: "",
      topMisconception: formatPinMisconception(context, cleanNote),
      reviewLink
    });
    return { pin, reviewLink };
  }

  function updatePinNote(pinId, note) {
    const prof = getProfile();
    const pin = prof.pins.find((p) => p && p.id === pinId);
    if (!pin) return null;
    const cleanNote = String(note || "").trim().slice(0, 120);
    pin.note = cleanNote;
    saveProfile(prof);

    const reviewLink = buildReviewUrl({
      skill: pin.skill,
      seed: pin.seed,
      mode: pin.mode,
      variant: pin.variant,
      userAns: pin.userAns,
      note: cleanNote
    });
    const topMisconception = formatPinMisconception(pin.context, cleanNote);

    const meta = getMeta();
    if (meta.webhookUrl) {
      const q = getQueue();
      const idx = q.findIndex((item) => item && item.eventType === "Pin" && (
        (pin._eventId && item.eventId === pin._eventId) ||
        (item.subSkill === pin.skill && String(item.reviewLink || "").includes(`review=${encodeURIComponent(pin.skill + ":" + pin.seed)}`))
      ));
      if (idx >= 0) {
        q[idx].topMisconception = topMisconception;
        q[idx].reviewLink = reviewLink;
        saveQueue(q);
        if (typeof navigator !== "undefined" && navigator.onLine) {
          flushQueue();
        }
      } else {
        enqueue({
          eventType: "Pin",
          subSkill: pin.skill,
          reps: 1,
          accuracy: "",
          topMisconception,
          reviewLink
        });
      }
    }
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

  function buildSetupLinks(webhookUrl, token, learnerName) {
    if (!isValidWebhookUrl(webhookUrl)) {
      throw new Error("Webhook URL must be an https://script.google.com/macros/s/.../exec endpoint.");
    }
    const encoded = base64UrlEncode(webhookUrl.trim());
    const tok = encodeURIComponent(String(token || "").trim());
    const lrn = encodeURIComponent(String(learnerName || "").trim().slice(0, 24));
    const qs = `?sync=${encoded}${tok ? `&token=${tok}` : ""}${lrn ? `&learner=${lrn}` : ""}`;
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
      const pid = meta.activeProfile;
      const activeName = pid && meta.profiles && meta.profiles[pid] ? String(meta.profiles[pid].name || "").trim() : "";
      const lrn = activeName && !isDefaultProfileName(activeName) ? encodeURIComponent(activeName) : "";
      return `${base}drill.html?sync=${encoded}${tok ? `&token=${tok}` : ""}${lrn ? `&learner=${lrn}` : ""}`;
    }
    return `${base}drill.html`;
  }

  function initFromQuery() {
    if (typeof window === "undefined" || !window.location) return { syncConnected: false, learnerId: null, review: null };
    const params = new URLSearchParams(window.location.search);
    let syncConnected = false;
    let learnerId = null;

    const syncParam = params.get("sync");
    const learnerParam = params.get("learner");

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
    }

    if (learnerParam && learnerParam.trim()) {
      try {
        learnerId = ensureLearnerProfile(learnerParam);
      } catch (_) {
        // ignore invalid learner param
      }
    }

    if ((syncParam || learnerParam) && window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (syncConnected) emitSyncStatus();
    const review = parseReviewQuery(window.location.search);
    return { syncConnected, learnerId, review };
  }

  // Offline Queue & CORS-Safe POST
  const SYNC_TIMEOUT_MS = 20000;
  const MAX_RETRY_AGE_MS = 30 * 86400000;
  const MAX_BACKOFF_MS = 15 * 60 * 1000;
  const beforeUnloadCallbacks = [];
  let flushInFlight = null;
  let pendingFlushAfterFlight = false;

  function getQueue() {
    try {
      const parsed = JSON.parse(getLS().getItem(QUEUE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveQueue(q) {
    getLS().setItem(QUEUE_KEY, JSON.stringify(q.slice(-200)));
  }

  function computeBackoffMs(attempts) {
    const exp = Math.max(0, Math.min((Number(attempts) || 1) - 1, 10));
    return Math.min(MAX_BACKOFF_MS, 30000 * Math.pow(2, exp));
  }

  function registerBeforeUnloadFlush(fn) {
    if (typeof fn === "function" && !beforeUnloadCallbacks.includes(fn)) {
      beforeUnloadCallbacks.push(fn);
    }
  }

  function runBeforeUnloadCallbacks() {
    for (const fn of beforeUnloadCallbacks) {
      try {
        fn();
      } catch (_) {
        // never block unload flush
      }
    }
  }

  function enqueue(partial, options = {}) {
    const meta = getMeta();
    if (!meta.webhookUrl) return false; // Silent pure-static no-op
    const prof = getProfile();
    const sisterName = meta.profiles[prof.profileId]?.name || prof.profileId;
    const payload = {
      eventId: partial.eventId || genEventId(),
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
      createdAt: Date.now(),
      nextRetryAt: 0
    };
    const q = getQueue();
    q.push(payload);
    saveQueue(q);
    emitSyncStatus();
    const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    if (!(options && options.deferFlush) && typeof navigator !== "undefined" && navigator.onLine !== false) {
      flushQueue({ fromEnqueue: true, keepalive: isHidden });
    }
    return true;
  }

  async function sendQueueItem(webhookUrl, item, useKeepalive) {
    const body = JSON.stringify(item);
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS) : null;
    try {
      const fetchOpts = {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body
      };
      if (useKeepalive) fetchOpts.keepalive = true;
      if (controller) fetchOpts.signal = controller.signal;
      const res = await fetch(webhookUrl, fetchOpts);
      const json = await res.json().catch(() => ({ ok: false }));
      return Boolean(res.ok && json && json.ok);
    } catch (_) {
      return false;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  async function flushQueue(options = {}) {
    const meta = getMeta();
    if (!meta.webhookUrl || typeof fetch !== "function") return 0;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return 0;

    if (flushInFlight) {
      if (options && options.fromEnqueue) pendingFlushAfterFlight = true;
      return flushInFlight;
    }

    const initialQueue = getQueue();
    if (!initialQueue.length) return 0;

    const force = Boolean(options && options.force);
    const useKeepalive = Boolean(options && options.keepalive);

    const task = (async () => {
      const now = Date.now();
      const sentIds = new Set();
      const expiredIds = new Set();
      const failedUpdates = new Map();
      const readyItems = [];

      for (const item of initialQueue) {
        if (!item || typeof item !== "object") continue;
        const ageMs = now - (item.createdAt || now);
        if (ageMs > MAX_RETRY_AGE_MS) {
          if (item.eventId) expiredIds.add(item.eventId);
          continue;
        }
        if (!force && item.nextRetryAt && now < item.nextRetryAt) {
          continue;
        }
        readyItems.push(item);
      }

      if (!readyItems.length && expiredIds.size === 0) {
        return 0;
      }

      if (useKeepalive) {
        let byteBudget = 52 * 1024;
        const batch = [];
        for (const item of readyItems) {
          const sz = JSON.stringify(item).length;
          if (batch.length > 0 && byteBudget - sz < 0) break;
          byteBudget -= sz;
          batch.push(item);
        }
        await Promise.all(
          batch.map(async (item) => {
            const ok = await sendQueueItem(meta.webhookUrl, item, true);
            if (ok) {
              if (item.eventId) sentIds.add(item.eventId);
            } else {
              const attempts = (item.attempts || 0) + 1;
              if (item.eventId) {
                failedUpdates.set(item.eventId, {
                  attempts,
                  nextRetryAt: Date.now() + computeBackoffMs(attempts)
                });
              }
            }
          })
        );
      } else {
        for (const item of readyItems) {
          const ok = await sendQueueItem(meta.webhookUrl, item, false);
          if (ok) {
            if (item.eventId) sentIds.add(item.eventId);
          } else {
            const attempts = (item.attempts || 0) + 1;
            if (item.eventId) {
              failedUpdates.set(item.eventId, {
                attempts,
                nextRetryAt: Date.now() + computeBackoffMs(attempts)
              });
            }
          }
        }
      }

      const latestQueue = getQueue();
      const nextQueue = [];
      for (const item of latestQueue) {
        if (!item || typeof item !== "object") continue;
        if (item.eventId && (sentIds.has(item.eventId) || expiredIds.has(item.eventId))) {
          continue;
        }
        if (!item.eventId && Date.now() - (item.createdAt || Date.now()) > MAX_RETRY_AGE_MS) {
          continue;
        }
        if (item.eventId && failedUpdates.has(item.eventId)) {
          const upd = failedUpdates.get(item.eventId);
          item.attempts = upd.attempts;
          item.nextRetryAt = upd.nextRetryAt;
        }
        nextQueue.push(item);
      }
      saveQueue(nextQueue);

      if (sentIds.size > 0) {
        const latestMeta = getMeta();
        latestMeta.lastFlushAt = Date.now();
        saveMeta(latestMeta);
      }

      return sentIds.size;
    })().finally(() => {
      flushInFlight = null;
      emitSyncStatus();
      if (pendingFlushAfterFlight && !useKeepalive) {
        pendingFlushAfterFlight = false;
        flushQueue();
      } else {
        pendingFlushAfterFlight = false;
      }
    });

    flushInFlight = task;
    emitSyncStatus();
    return task;
  }

  // =========================================================================
  // 4B. APPS SCRIPT V2: 2-WAY SILENT PULL & WEEKLY MENTOR NOTE (Modules C1 & C2)
  // =========================================================================

  const PULL_THROTTLE_MS = 2 * 60 * 1000;
  const PULL_TIMEOUT_MS = SYNC_TIMEOUT_MS;
  const pullInFlight = new Map();

  function getSyncStatus(profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const profMeta = meta.profiles && meta.profiles[pid];
    const sv2 = normalizeSyncV2(profMeta && profMeta.syncV2);
    const pendingCount = meta.webhookUrl ? getQueue().length : 0;
    const lastSyncAt = Math.max(Number(sv2.lastPullAt) || 0, Number(meta.lastFlushAt) || 0);
    return {
      configured: Boolean(meta.webhookUrl),
      hasToken: Boolean(meta.familyToken),
      pendingCount,
      lastSyncAt,
      syncing: Boolean(flushInFlight || pullInFlight.size > 0)
    };
  }

  function emitSyncStatus() {
    if (
      typeof window !== "undefined" &&
      typeof window.dispatchEvent === "function" &&
      typeof CustomEvent === "function"
    ) {
      window.dispatchEvent(new CustomEvent("pa:sync-status", { detail: getSyncStatus() }));
    }
  }

  function defaultSyncV2() {
    return {
      lastPullAt: 0,
      lastPulledCode: "",
      mentorNote: { id: "", text: "", dismissedId: "" }
    };
  }

  function normalizeSyncV2(raw) {
    const base = defaultSyncV2();
    const src = raw && typeof raw === "object" ? raw : {};
    const noteSrc = src.mentorNote && typeof src.mentorNote === "object" ? src.mentorNote : {};
    return {
      lastPullAt: Number.isFinite(Number(src.lastPullAt)) ? Number(src.lastPullAt) : 0,
      lastPulledCode: typeof src.lastPulledCode === "string" ? src.lastPulledCode : "",
      mentorNote: {
        id: typeof noteSrc.id === "string" ? noteSrc.id : "",
        text: typeof noteSrc.text === "string" ? noteSrc.text : "",
        dismissedId: typeof noteSrc.dismissedId === "string" ? noteSrc.dismissedId : ""
      }
    };
  }

  function getSyncV2(profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    const profMeta = meta.profiles && meta.profiles[pid];
    return normalizeSyncV2(profMeta && profMeta.syncV2);
  }

  function getMentorNote(profileId) {
    const sv2 = getSyncV2(profileId);
    const note = sv2.mentorNote;
    return {
      id: note.id,
      text: note.text,
      dismissedId: note.dismissedId,
      visible: Boolean(note.text && note.id && note.id !== note.dismissedId)
    };
  }

  function dismissMentorNote(profileId) {
    const meta = getMeta();
    const pid = profileId || meta.activeProfile || "sisterA";
    if (!meta.profiles || !meta.profiles[pid]) return getMentorNote(pid);
    const sv2 = normalizeSyncV2(meta.profiles[pid].syncV2);
    if (sv2.mentorNote.id) {
      sv2.mentorNote.dismissedId = sv2.mentorNote.id;
    }
    meta.profiles[pid].syncV2 = sv2;
    saveMeta(meta);
    return getMentorNote(pid);
  }

  function shortNoteHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  // =========================================================================
  // UNIT MASTERY CHECK-IN GATE (80%)
  // =========================================================================
  const UNIT_QUIZ_PASS_PCT = 80;

  function unitOfSkill(skillId) {
    const skillDef = global.Engine && global.Engine.SKILLS && global.Engine.SKILLS[skillId];
    if (skillDef && Number.isInteger(skillDef.unit)) return skillDef.unit;
    const match = /^U(\d+)\./.exec(String(skillId || ""));
    return match ? Number(match[1]) : -1;
  }

  function getGateState(profile) {
    const p = profile || getProfile();
    const uq = normalizeUnitQuizzes(p.unitQuizzes);
    let gateFrontier = 10;
    for (let u = 0; u <= 9; u++) {
      if (uq["U" + u].passed !== true) {
        gateFrontier = u;
        break;
      }
    }
    let highestProgressUnit = -1;
    Object.keys(p.skills || {}).forEach((id) => {
      const st = p.skills[id];
      if (!st) return;
      const hasProgress = (st.reps || 0) > 0 || (st.status && st.status !== "not_started" && st.status !== "unstarted");
      if (!hasProgress) return;
      const u = unitOfSkill(id);
      if (u >= 0 && u <= 9 && u > highestProgressUnit) highestProgressUnit = u;
    });
    const unlockedUnits = [];
    for (let u = 0; u <= Math.min(gateFrontier, 9); u++) unlockedUnits.push(u);
    const lockedUnits = [];
    for (let u = gateFrontier + 1; u <= 9; u++) lockedUnits.push(u);
    const isUnitUnlocked = (u) => Number.isInteger(u) && u >= 0 && u <= Math.min(gateFrontier, 9);
    return {
      gateFrontier,
      highestProgressUnit,
      catchUpRequired: highestProgressUnit > gateFrontier,
      unlockedUnits,
      lockedUnits,
      isUnitUnlocked,
      isSkillUnlocked: (skillId) => isUnitUnlocked(unitOfSkill(skillId))
    };
  }

  function recordUnitQuizResult(profileId, unitIndex, result) {
    const u = Number(unitIndex);
    if (!Number.isInteger(u) || u < 0 || u > 9) return null;
    const r = result || {};
    const prof = getProfile(profileId);
    const key = "U" + u;
    const entry = prof.unitQuizzes[key];
    const total = Number.isFinite(r.total) ? r.total : 0;
    const scorePct = Number.isFinite(r.scorePct) ? r.scorePct : 0;
    const weakSkills = Array.isArray(r.weakSkills) ? r.weakSkills.filter((x) => typeof x === "string") : [];
    entry.attempts += 1;
    entry.bestScore = entry.bestScore === null ? scorePct : Math.max(entry.bestScore, scorePct);
    entry.lastAttemptAt = Date.now();
    entry.weakSkills = weakSkills;
    if (scorePct >= UNIT_QUIZ_PASS_PCT) entry.passed = true;
    saveProfile(prof);
    enqueue({
      eventType: "UnitQuiz",
      subSkill: "U" + u + "-QUIZ",
      reps: total,
      accuracy: scorePct,
      topMisconception: weakSkills.join(",")
    });
    return { passed: entry.passed, entry, gate: getGateState(prof) };
  }

  function setUnitQuizOverride(profileId, unitIndex, passedBool) {
    const u = Number(unitIndex);
    if (!Number.isInteger(u) || u < 0 || u > 9) return null;
    const prof = getProfile(profileId);
    const entry = prof.unitQuizzes["U" + u];
    entry.passed = Boolean(passedBool);
    entry.mentorOverride = Boolean(passedBool);
    saveProfile(prof);
    const meta = getMeta();
    if (meta.profiles && meta.profiles[prof.profileId]) {
      meta.profiles[prof.profileId].currentUnit = computeCurrentUnit(prof);
      saveMeta(meta);
    }
    return getGateState(prof);
  }

  function computeCurrentUnit(prof) {
    const p = prof || getProfile();
    const skillOrder = getSkillOrder();
    const cap = Math.min(getGateState(p).gateFrontier, 9);
    const firstUnmastered = skillOrder.find((id) => !p.skills || !p.skills[id] || p.skills[id].status !== "mastered");
    if (!firstUnmastered) return cap;
    const skillDef = global.Engine && global.Engine.SKILLS && global.Engine.SKILLS[firstUnmastered];
    let unit = 0;
    if (skillDef && Number.isInteger(skillDef.unit)) unit = skillDef.unit;
    else {
      const match = /^U(\d+)\./.exec(firstUnmastered);
      unit = match ? Number(match[1]) : 0;
    }
    return Math.min(unit, cap);
  }

  function snapshotProfileTotals(prof) {
    const skillOrder = getSkillOrder();
    let masteredCount = 0;
    let totalReps = 0;
    let sumLeitnerBox = 0;
    let statusScore = 0;
    for (const id of skillOrder) {
      const st = prof && prof.skills ? prof.skills[id] : null;
      if (!st) {
        sumLeitnerBox += 1;
        continue;
      }
      if (st.status === "mastered") masteredCount += 1;
      totalReps += Number(st.reps) || 0;
      sumLeitnerBox += Number(st.leitnerBox) || 1;
      statusScore += STATUS_TO_INT[st.status] || 0;
    }
    return { masteredCount, totalReps, sumLeitnerBox, statusScore };
  }

  function applyRemotePayload(profileId, data) {
    const meta = getMeta();
    const profMeta = meta.profiles && meta.profiles[profileId];
    if (!profMeta) {
      return { ok: false, updated: false, noteChanged: false, skipped: false, reason: "missing_profile" };
    }

    const sv2 = normalizeSyncV2(profMeta.syncV2);
    let prof = getProfile(profileId);
    const pre = snapshotProfileTotals(prof);
    const prevOnboardingDone = Boolean(prof.onboardingDone);

    let updated = false;
    const remoteCode = typeof data.latestSyncCode === "string" ? data.latestSyncCode.trim() : "";
    const localCode = exportCode(profileId);

    if (remoteCode && remoteCode.startsWith("PA2-") && remoteCode !== localCode) {
      try {
        importCode(remoteCode, "merge", profileId);
        prof = getProfile(profileId);
        const skillOrder = getSkillOrder();
        const u0Skills = skillOrder.filter((id) => id.startsWith("U0."));
        const u0Passed = u0Skills.length > 0 && u0Skills.every((id) => prof.skills[id] && prof.skills[id].status === "mastered");
        const hasBeyondU0 = skillOrder.some(
          (id) => !id.startsWith("U0.") && prof.skills[id] && prof.skills[id].status && prof.skills[id].status !== "unstarted"
        );
        if (pre.totalReps === 0) {
          prof.onboardingDone = prevOnboardingDone || u0Passed || hasBeyondU0;
          saveProfile(prof);
        }
        profMeta.currentUnit = computeCurrentUnit(prof);
        const post = snapshotProfileTotals(prof);
        updated =
          post.masteredCount > pre.masteredCount ||
          post.totalReps > pre.totalReps ||
          post.sumLeitnerBox > pre.sumLeitnerBox ||
          post.statusScore > pre.statusScore;
      } catch (_) {
        // Ignore malformed remote sync code without disrupting local state
      }
    }

    if (Array.isArray(data.passedQuizzes)) {
      let quizChanged = false;
      prof = getProfile(profileId);
      data.passedQuizzes.forEach((q) => {
        const m = /^U([0-9])$/.exec(String(q || "").trim());
        if (m && prof.unitQuizzes["U" + m[1]].passed !== true) {
          prof.unitQuizzes["U" + m[1]].passed = true;
          quizChanged = true;
        }
      });
      if (quizChanged) {
        saveProfile(prof);
        updated = true;
      }
    }
    profMeta.currentUnit = computeCurrentUnit(getProfile(profileId));

    const prevNote = sv2.mentorNote;
    let nextNote = Object.assign({}, prevNote);
    let noteChanged = false;

    if (data.note && typeof data.note === "object" && typeof data.note.text === "string" && data.note.text.trim()) {
      const cleanText = data.note.text.trim().slice(0, 280);
      const cleanId =
        (typeof data.note.id === "string" && data.note.id.trim().slice(0, 64)) ||
        ("n_" + shortNoteHash(cleanText));
      nextNote = {
        id: cleanId,
        text: cleanText,
        dismissedId: prevNote.dismissedId || ""
      };
      noteChanged = nextNote.id !== prevNote.id || nextNote.text !== prevNote.text;
    } else if (data.note === null) {
      nextNote = {
        id: "",
        text: "",
        dismissedId: prevNote.dismissedId || ""
      };
      noteChanged = Boolean(prevNote.id || prevNote.text);
    }

    profMeta.syncV2 = {
      lastPullAt: Date.now(),
      lastPulledCode: remoteCode || sv2.lastPulledCode || "",
      mentorNote: nextNote
    };
    saveMeta(meta);

    const remoteDevice = typeof data.latestDevice === "string" ? data.latestDevice.trim() : "";
    if (
      (updated || noteChanged) &&
      typeof window !== "undefined" &&
      typeof window.dispatchEvent === "function" &&
      typeof CustomEvent === "function"
    ) {
      window.dispatchEvent(
        new CustomEvent("pa:remote-sync", {
          detail: { profileId, updated, noteChanged, remoteDevice }
        })
      );
    }

    return { ok: true, updated, noteChanged, skipped: false, remoteDevice };
  }

  async function pullRemoteState(options = {}) {
    const meta = getMeta();
    const profileId = (options && options.profileId) || meta.activeProfile;
    const profMeta = meta.profiles && meta.profiles[profileId];
    const isOnline = typeof navigator === "undefined" ? true : navigator.onLine !== false;

    if (
      !meta.webhookUrl ||
      !meta.familyToken ||
      !isOnline ||
      !profMeta ||
      !String(profMeta.name || "").trim() ||
      typeof fetch !== "function"
    ) {
      return { ok: false, updated: false, noteChanged: false, skipped: true, reason: "offline_or_unconfigured" };
    }

    const sv2 = normalizeSyncV2(profMeta.syncV2);
    if (!(options && options.force) && sv2.lastPullAt && Date.now() - sv2.lastPullAt < PULL_THROTTLE_MS) {
      return { ok: true, updated: false, noteChanged: false, skipped: true, reason: "throttled" };
    }

    if (pullInFlight.has(profileId)) {
      return pullInFlight.get(profileId);
    }

    const task = (async () => {
      // Always flush outbound queue first so local offline reps post before pulling
      try {
        await flushQueue();
      } catch (_) {
        // continue safely
      }

      const params = new URLSearchParams({
        action: "pull",
        token: meta.familyToken,
        sister: String(profMeta.name).trim()
      });
      if (options && options.nocache) params.set("nocache", "1");

      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), PULL_TIMEOUT_MS) : null;

      try {
        const fetchOpts = {
          method: "GET",
          redirect: "follow",
          cache: "no-store"
        };
        if (controller) fetchOpts.signal = controller.signal;

        const res = await fetch(`${meta.webhookUrl}?${params.toString()}`, fetchOpts);
        if (!res.ok) {
          return { ok: false, updated: false, noteChanged: false, skipped: false, reason: "http_" + res.status };
        }
        const data = await res.json();
        if (!data || !data.ok) {
          return {
            ok: false,
            updated: false,
            noteChanged: false,
            skipped: false,
            reason: (data && data.error) || "bad_payload"
          };
        }
        return applyRemotePayload(profileId, data);
      } catch (err) {
        return {
          ok: false,
          updated: false,
          noteChanged: false,
          skipped: false,
          reason: err && err.name === "AbortError" ? "timeout" : "network_error"
        };
      } finally {
        if (timer !== null) clearTimeout(timer);
      }
    })().finally(() => {
      pullInFlight.delete(profileId);
      emitSyncStatus();
    });

    pullInFlight.set(profileId, task);
    emitSyncStatus();
    return task;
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
    const meta = getMeta();
    const ids = getProfileIds(meta);
    const profiles = {};
    ids.forEach((pid) => {
      profiles[pid] = getProfile(pid);
    });
    const out = {
      exportedAt: new Date().toISOString(),
      meta,
      profiles
    };
    if (profiles.sisterA) out.sisterA = profiles.sisterA;
    if (profiles.sisterB) out.sisterB = profiles.sisterB;
    return JSON.stringify(out, null, 2);
  }

  function importJsonBackup(jsonStr) {
    const data = JSON.parse(jsonStr);
    if (!data || !data.meta) {
      throw new Error("Invalid Prealgebra backup JSON.");
    }
    saveMeta(data.meta);
    if (data.profiles && typeof data.profiles === "object") {
      Object.values(data.profiles).forEach((p) => {
        if (p && p.profileId) saveProfile(p);
      });
    } else {
      if (data.sisterA) saveProfile(data.sisterA);
      if (data.sisterB) saveProfile(data.sisterB);
    }
    return true;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      flushQueue({ force: true }).then(() => pullRemoteState()).catch(() => {});
    });

    const handlePageHideOrHidden = () => {
      runBeforeUnloadCallbacks();
      const meta = getMeta();
      if (!meta.webhookUrl) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      if (getQueue().length === 0) return;
      flushQueue({ keepalive: true, force: true }).catch(() => {});
    };

    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          handlePageHideOrHidden();
        }
      });
    }

    window.addEventListener("pagehide", handlePageHideOrHidden);

    setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      const meta = getMeta();
      if (!meta.webhookUrl) return;
      if (getQueue().length === 0) return;
      flushQueue().catch(() => {});
    }, 60000);
  }

  const Sync = {
    DEFAULT_PIN,
    getMeta,
    saveMeta,
    getProfileIds,
    hasProfiles,
    getNudgeMinutes,
    setNudgeMinutes,
    getScratchpadOpen,
    setScratchpadOpen,
    getProfile,
    saveProfile,
    setActiveProfile,
    switchProfile,
    isDefaultProfileName,
    createProfile,
    ensureLearnerProfile,
    updateProfileName,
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
    flushPartialPractice,
    recordLatency,
    recordTestScore,
    FINAL_DOMAINS,
    computeFinalPlacement,
    getPortfolioRecord,
    savePortfolioRecord,
    addPin,
    updatePinNote,
    buildReviewUrl,
    parseReviewQuery,
    buildSetupLinks,
    getPhoneInstallUrl,
    initFromQuery,
    enqueue,
    flushQueue,
    registerBeforeUnloadFlush,
    getSyncStatus,
    getSyncV2,
    getMentorNote,
    dismissMentorNote,
    computeCurrentUnit,
    getGateState,
    recordUnitQuizResult,
    setUnitQuizOverride,
    pullRemoteState,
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
