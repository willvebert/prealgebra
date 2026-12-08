Apps Script v2 Upgrade: 2-Way Sync & Weekly Mentor Note (

06c-apps-script-v2-sync-upgrade.md

)

Role:

 Optional v2 backend + client sync upgrade built strictly on top of 

04-sync-and-deployment-spec.md

 and 

05-ui-ux-and-build-handoff.md

.




Modules Included (Pick Either or Both):

Module C1 — True 2-Way Phone ↔ PC Sync:

 Silently pulls each sister's latest 

PA2-...

 Sync Code from Google Sheets on launch/resume and runs a monotonic 

merge

, removing manual QR/Sync Code copying between the Windows PC and smartphones.

Module C2 — Monday Morning "Note from You" Banner:

 Reads one dedicated cell per sister in Google Sheets so you can type a 1–2 sentence note after your weekly video call and have it greet her calmly at the top of 

Today's Session

.

Files Touched:

Google Sheet:

 Add 1 small tab (

Mentor Notes

) — zero edits to 

This Week (Dad)

, 

Skill Mastery

, 

Pinned Queue

, 

Mentor Recovery

, or 

RawLog

.

Google Apps Script:

 Drop-in v2 replacement for 

Code.gs

 (redeployed in-place so your existing 

/exec

 URL does 

not

 change).

GitHub Pages Repo:

 

sync.js

, 

index.html

, 

drill.html

 (optional compact note pill + pull hook), 

styles.css

, and 

service-worker.js

 (

CACHE_NAME

 bump).


--------------------------------------------------------------------------------


Global Compatibility & Privacy Guardrails

Zero Schema Breakage:

 Never alter 

Engine.SKILL_ORDER

 (51 skills), the 35-byte 

PA2-...

 Sync Code binary format, or 

RawLog

 columns 

A1:L1

. All new 

localStorage

 fields are optional keys inside 

pa_meta_v1.profiles[profileId]

 with safe defaults.

Same 

/exec

 URL (Zero Device Re-Enrollment):

 When upgrading 

Code.gs

 in Apps Script, update your 

existing deployment

 (

Deploy → Manage deployments → Edit → New version

). Both the Windows PC and smartphones already store your 

webhookUrl

 and 

familyToken

 in 

pa_meta_v1

 and will begin using v2 automatically after the next PWA update.

Privacy Upgrade Tradeoff (Fail-Closed Token Guard):

In v1 (

04

), 

Code.gs

 was strictly write-only (

doGet

 returned only 

{"status":"ok"}

).

In v2, 

doGet(e)

 returns 

only

 two lightweight fields for a single requested sister: her latest opaque 

PA2-...

 Sync Code (35 packed mastery bytes) and her active 1–2 sentence weekly note. It 

never

 exposes 

RawLog

, pinned problems, misconception logs, or Dad's summary tab.

Mandatory 

FAMILY_TOKEN

 Enforcement:

 If 

FAMILY_TOKEN

 is missing in Script Properties or does not match 

e.parameter.token

, 

doGet?action=pull

 

fails closed

 with 

{"ok":false,"error":"unauthorized"}

. Unauthenticated visits to 

/exec

 still return only 

{"status":"ok","v":2}

.

Pure-Static & Offline Fallback:

 If 

webhookUrl

 or 

familyToken

 is empty, if the device is offline, or if the 

GET

 request times out (>6s), the suite runs 100% silently from 

localStorage

 with zero blocking modals or console errors.

Design & Hygiene Standards:

 Follow 

styles.css

 CSS tokens (

--tint-indigo

, 

--accent-indigo

, 

--text-primary

, 

--text-muted

, 

--border-subtle

), 18×18 inline stroke SVG icons (

stroke-width="1.75"

), Light Mode default + Dark Mode parity, 

.no-print

 on banners, and zero classroom jargon (

no "Remediation", "Teacher Mode", "Triage", or "Period"

).


--------------------------------------------------------------------------------


Section 1: Google Sheet Setup (Zero Disruption to Dad's View)

Keep 

This Week (Dad)

 as Tab 1 so Dad's phone bookmark opens identically. Add one small tab named 

Mentor Notes

 placed right after 

Mentor Recovery

 (just before 

RawLog

).

Note:

 If you only want 

Module C1 (2-Way Sync)

 and do not want weekly notes yet, you can skip creating the 

Mentor Notes

 tab entirely — 

Code.gs

 v2 handles a missing 

Mentor Notes

 tab gracefully by returning 

note: null

.

Tab Layout: 

Mentor Notes

 (

A1:D3

)

Row

Col A (

Sister

)

Col B (

Weekly Note

)

Col C (

Note ID (Optional)

)

Col D (

Active

)

1

Sister

Weekly Note

Note ID (Optional)

Active

2

Maddie

 

(match app profile name)

Awesome work clearing fractions — aim to finish U4.S4 by Thursday!

(leave blank or e.g. 

2026-W50

)

TRUE

 

(Insert → Checkbox)

3

Aislynn

 

(match app profile name)

Great job catching negative distribution! Pin anything tricky in U4.S2.

(leave blank or e.g. 

2026-W50

)

TRUE

 

(Insert → Checkbox)

How Editing Works on Sunday Night

Post a new note:

 Type 1–2 encouraging sentences into Column B and make sure the Column D checkbox is checked (

TRUE

). Leave Column C blank — 

Code.gs

 automatically hashes the text into a short 

noteId

 so changing the sentence automatically makes the banner appear again even if she dismissed last week's note.

Re-show the same note:

 Type any new label in Column C (e.g., 

2026-W51

) to force a fresh 

noteId

.

Hide a note:

 Uncheck Column D (

FALSE

) or clear Column B.

Name matching:

 Column A matching is case-insensitive and whitespace-trimmed (

"maddie"

 matches 

"Maddie"

), matching the profile name saved in 

pa_meta_v1.profiles[profileId].name

.


--------------------------------------------------------------------------------


Section 2: Ready-to-Paste 

Code.gs

 (v2 — 2-Way Sync + Mentor Notes)

Replace the contents of 

Code.gs

 inside 

Extensions → Apps Script

 with the complete script below. It preserves 100% of v1 

doPost(e)

 behavior and adds the token-guarded 

doGet(e)

 pull endpoint plus 60-second 

CacheService

 caching (automatically invalidated whenever a sister logs a new row).

// Code.gs (v2) — Telemetry Webhook + Token-Guarded 2-Way Sync & Weekly Mentor Note
// Required Script Property: Project Settings -> Script Properties -> Add "FAMILY_TOKEN"
// IMPORTANT: When updating, use Deploy -> Manage deployments -> Edit -> New version
// so your existing /exec URL stays identical on all enrolled devices.

const RAW_LOG_SHEET = "RawLog";
const NOTES_SHEET = "Mentor Notes";
const PULL_CACHE_TTL_SEC = 60; // Short read cache to keep loads fast & protect Sheets quotas

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || "").trim().toLowerCase();

    // Default health check (matches v1 behavior, leaks zero data)
    if (!action) {
      return jsonResponse({ status: "ok", v: 2 });
    }

    if (action !== "pull") {
      return jsonResponse({ ok: false, error: "unknown_action" });
    }

    // Fail closed: doGet pull REQUIRES FAMILY_TOKEN to be configured and matched
    const expectedToken = PropertiesService.getScriptProperties().getProperty("FAMILY_TOKEN");
    const providedToken = String(params.token || "");
    if (!expectedToken || !timingSafeEqual(providedToken, expectedToken)) {
      return jsonResponse({ ok: false, error: "unauthorized" });
    }

    const sisterRaw = String(params.sister || "").trim().slice(0, 32);
    if (!sisterRaw) {
      return jsonResponse({ ok: false, error: "missing_sister" });
    }

    const sisterKey = normalizeName(sisterRaw);
    const cache = CacheService.getScriptCache();
    const cacheKey = "v2_state_" + sisterKey;
    const cached = cache.get(cacheKey);
    if (cached && params.nocache !== "1") {
      return ContentService
        .createTextOutput(cached)
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const latest = readLatestSyncCode(ss, sisterKey);
    const note = readActiveMentorNote(ss, sisterKey);

    const payload = {
      ok: true,
      v: 2,
      sister: sisterRaw,
      latestSyncCode: latest.code,
      latestSyncAt: latest.timestamp,
      latestDevice: latest.device,
      note: note,
      serverTime: new Date().toISOString()
    };

    const json = JSON.stringify(payload);
    cache.put(cacheKey, json, PULL_CACHE_TTL_SEC);

    return ContentService
      .createTextOutput(json)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "empty_body" });
    }

    const data = JSON.parse(e.postData.contents);
    const expectedToken = PropertiesService.getScriptProperties().getProperty("FAMILY_TOKEN");
    if (expectedToken && !timingSafeEqual(String(data.token || ""), expectedToken)) {
      return jsonResponse({ ok: false, error: "unauthorized" });
    }

    // Deduplicate retries using 6-hour script cache
    const cache = CacheService.getScriptCache();
    const eventId = String(data.eventId || "").slice(0, 64);
    if (eventId && cache.get("ev_" + eventId)) {
      return jsonResponse({ ok: true, duplicate: true });
    }

    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(RAW_LOG_SHEET);
    if (!sheet) throw new Error("Missing sheet: " + RAW_LOG_SHEET);

    const now = new Date();
    const localDate = sanitizeText(
      data.date || Utilities.formatDate(now, ss.getSpreadsheetTimeZone(), "yyyy-MM-dd"),
      16
    );
    const sisterName = sanitizeText(data.sister || "Unknown", 32);
    const syncCode = sanitizeText(data.latestSyncCode || "", 120);

    const row = [
      now,                                             // A: Timestamp
      localDate,                                       // B: Date (YYYY-MM-DD)
      sanitizeText(eventId, 64),                       // C: EventId
      sisterName,                                      // D: Sister
      sanitizeText(data.device || "Desktop", 16),      // E: Device
      sanitizeText(data.eventType || "Practice", 20),  // F: EventType
      sanitizeText(data.subSkill || "", 16),           // G: SubSkill
      Number(data.reps) || 0,                          // H: Reps
      data.accuracy === "" || data.accuracy == null ? "" : Number(data.accuracy), // I: Accuracy (0..1)
      sanitizeText(data.topMisconception || "", 80),   // J: TopMisconception
      sanitizeUrl(data.reviewLink || ""),              // K: ReviewLink
      syncCode                                         // L: LatestSyncCode
    ];

    sheet.appendRow(row);
    if (eventId) cache.put("ev_" + eventId, "1", 21600);

    // Immediately invalidate this sister's pull cache so her other device sees the fresh Sync Code
    if (sisterName) {
      cache.remove("v2_state_" + normalizeName(sisterName));
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// Scans RawLog bottom-up in a single batch read for the newest valid PA2-... Sync Code
function readLatestSyncCode(ss, sisterKey) {
  const sheet = ss.getSheetByName(RAW_LOG_SHEET);
  if (!sheet) return { code: "", timestamp: "", device: "" };

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { code: "", timestamp: "", device: "" };

  // Read A:L once (fast in Apps Script) and walk backwards to stop on first match
  const values = sheet.getRange(2, 1, lastRow - 1, 12).getValues();
  for (let i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    const rowSister = normalizeName(row[3]); // Col D
    if (rowSister !== sisterKey) continue;

    const code = stripLeadingApostrophe(row[11]).trim(); // Col L
    if (!code || !code.startsWith("PA2-")) continue;

    const ts = row[0] instanceof Date ? row[0].toISOString() : String(row[0] || "");
    const device = stripLeadingApostrophe(row[4]).trim(); // Col E
    return { code: code, timestamp: ts, device: device };
  }
  return { code: "", timestamp: "", device: "" };
}

// Reads the active Monday Morning Note from the optional "Mentor Notes" tab
function readActiveMentorNote(ss, sisterKey) {
  const sheet = ss.getSheetByName(NOTES_SHEET);
  if (!sheet) return null;

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const values = sheet.getRange(2, 1, Math.min(lastRow - 1, 20), 4).getValues();
  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    if (normalizeName(row[0]) !== sisterKey) continue;

    const activeCell = row[3];
    const isActive = activeCell === true || String(activeCell).trim().toLowerCase() === "true" || activeCell === "";
    if (!isActive) return null;

    const text = stripLeadingApostrophe(row[1]).trim().slice(0, 280);
    if (!text) return null;

    const explicitId = stripLeadingApostrophe(row[2]).trim().slice(0, 40);
    const id = explicitId || ("n_" + shortHash(text));
    return { id: id, text: text };
  }
  return null;
}

function normalizeName(val) {
  return stripLeadingApostrophe(val).trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function stripLeadingApostrophe(val) {
  const s = String(val == null ? "" : val);
  return s.startsWith("'") ? s.slice(1) : s;
}

function shortHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// Prevents Google Sheets from evaluating math expressions like "-6x - 12" or "=5" as formulas
function sanitizeText(val, maxLen) {
  const s = String(val == null ? "" : val).trim().slice(0, maxLen);
  if (/^[=+\-@]/.test(s)) return "'" + s;
  return s;
}

function sanitizeUrl(val) {
  const s = String(val == null ? "" : val).trim().slice(0, 300);
  return /^https:\/\/[a-zA-Z0-9.-]+\.github\.io\//.test(s) ? s : "";
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


javascript

Deploying 

Code.gs

 v2 Without Breaking Existing Devices

Open your 

Prealgebra Check-In Tracker

 Google Sheet → 

Extensions → Apps Script

.

Confirm 

FAMILY_TOKEN

 is set under 

Project Settings (gear icon) → Script Properties

 (required for 

doGet

 pulls).

Replace 

Code.gs

 with the v2 code above and press 

Save (

Ctrl+S

)

.

Click 

Deploy → Manage deployments

 (do 

not

 click 

New deployment

, which creates a brand-new URL).

Click the 

Edit (pencil)

 icon on your active Web App deployment → change 

Version

 to 

New version

 → add description 

v2 2-way sync + mentor notes

 → click 

Deploy

.

Quick browser smoke test:

Open 

<your-exec-url>

 → must show 

{"status":"ok","v":2}

.

Open 

<your-exec-url>?action=pull&sister=Maddie&token=WRONG

 → must show 

{"ok":false,"error":"unauthorized"}

.

Open 

<your-exec-url>?action=pull&sister=Maddie&token=<YOUR_FAMILY_TOKEN>

 → must return 

{"ok":true,"v":2,...}

 with her latest 

PA2-...

 code and active note.


--------------------------------------------------------------------------------


Section 3: Client-Side Upgrade Specification (

sync.js

, 

index.html

, 

drill.html

, 

styles.css

)

Optional State Extension in 

pa_meta_v1

 (Backward-Compatible)

Add optional per-profile metadata inside 

pa_meta_v1.profiles[profileId]

 (existing v1 profiles missing these keys default cleanly on read):

{
  "name": "Maddie",
  "currentUnit": 3,
  "weeklyGoal": "Finish Unit 3 Practice Check",
  "syncV2": {
    "lastPullAt": 1796751000000,
    "lastPulledCode": "PA2-...",
    "mentorNote": {
      "id": "n_8k2f9a",
      "text": "Awesome work clearing fractions — aim to finish U4.S4 by Thursday!",
      "dismissedId": ""
    }
  }
}


json


--------------------------------------------------------------------------------


Module C1 — Automatic Silent 2-Way Sync (

sync.js

)

1. Public API Addition (

window.Sync

)

Add 

Sync.pullRemoteState(options = {})

 to 

sync.js

:

options

: 

{ profileId?: string, force?: boolean, nocache?: boolean }

Returns 

{ ok, updated, noteChanged, skipped, reason?, remoteDevice? }

.

2. CORS-Safe Simple 

GET

 Request (Critical Apps Script Rule)

Apps Script rejects 

OPTIONS

 preflight requests and uses a 302 redirect to 

script.googleusercontent.com

. Also avoid reserved Apps Script query parameter names (

c

, 

sid

). Use a clean simple 

GET

 with 

no custom headers

 and an 

AbortController

 timeout:

async function pullRemoteState(options = {}) {
  const meta = Sync.getMeta();
  const profileId = options.profileId || meta.activeProfile;
  const profMeta = meta.profiles && meta.profiles[profileId];

  // Silent no-op when pure-static, offline, unconfigured, or uninitialized default slot
  if (!meta.webhookUrl || !meta.familyToken || !navigator.onLine || !profMeta) {
    return { ok: false, skipped: true, reason: "offline_or_unconfigured" };
  }

  // Throttle background pulls to at most once every 5 minutes unless forced
  const sv2 = profMeta.syncV2 || {};
  const now = Date.now();
  if (!options.force && sv2.lastPullAt && (now - sv2.lastPullAt) < 5 * 60 * 1000) {
    return { ok: true, skipped: true, reason: "throttled" };
  }

  // IMPORTANT: Always flush outbound queue first so local offline reps post before pulling
  if (typeof Sync.flushQueue === "function") {
    try { await Sync.flushQueue(); } catch (_) { /* continue safely */ }
  }

  const params = new URLSearchParams({
    action: "pull",
    token: meta.familyToken,
    sister: profMeta.name
  });
  if (options.nocache) params.set("nocache", "1");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(`${meta.webhookUrl}?${params.toString()}`, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal
    });
    if (!res.ok) return { ok: false, reason: "http_" + res.status };

    const data = await res.json();
    if (!data || !data.ok) return { ok: false, reason: (data && data.error) || "bad_payload" };

    return applyRemotePayload(profileId, data);
  } catch (err) {
    return { ok: false, reason: err.name === "AbortError" ? "timeout" : "network_error" };
  } finally {
    clearTimeout(timer);
  }
}


javascript

3. Safe Monotonic Merge & Anti-Loop Rules (

applyRemotePayload

)

Sync Code Merge (Module C1):

Compare 

data.latestSyncCode

 against 

Sync.exportCode(profileId)

 and 

sv2.lastPulledCode

.

If 

data.latestSyncCode

 is non-empty and differs from the local code:

Snapshot pre-merge totals (

masteredCount

, 

totalReps

, 

sumLeitnerBox

).

Run 

Sync.importCode(data.latestSyncCode, "merge", profileId)

 (reuses the exact CRC-16 verified v1 codec — takes 

max(status)

, 

max(leitnerBox)

, 

max(reps)

 per skill without touching local lessons, pins, or Unit 0 heatmaps).

Recompute 

meta.profiles[profileId].currentUnit

 as the first unit containing an unmastered skill (so completing Unit 3 on the Windows PC automatically unlocks Unit 4 on the phone drill app).

Anti-Loop Guarantee:

 

applyRemotePayload

 must 

never

 call 

Sync.enqueue(...)

 after merging.

If post-merge totals increased (

updated === true

), dispatch a custom DOM event 

window.dispatchEvent(new CustomEvent("pa:remote-sync", { detail: { profileId, updated, noteChanged, remoteDevice: data.latestDevice } }))

 so 

index.html

 or 

drill.html

 re-renders progress cards and shows a calm toast (e.g., 

"Synced new progress from Phone"

 or 

"Synced new progress from Desktop"

).

Self-Healing Wipe Recovery:

If a sister opens the app on a cleared browser (or after iOS 7-day Safari storage eviction), selects her slot, and enters her matching name, 

pullRemoteState({ force: true })

 runs immediately after name confirmation. If her local 

totalReps === 0

 and a remote 

PA2-...

 code exists, 

merge

 seamlessly restores all 51 skill statuses and sets 

onboardingDone = true

 if she already passed Unit 0.

Mentor Note Update (Module C2):

If 

data.note && data.note.text

: store 

{ id: data.note.id, text: data.note.text, dismissedId: prevDismissedId }

.

If 

data.note === null

: clear 

mentorNote.text

 and 

mentorNote.id

 (preserving 

dismissedId

) so an unchecked/cleared note disappears cleanly from the screen.

Pull Triggers (

index.html

 & 

drill.html

):

On page init (after local UI renders immediately — never block first paint).

On profile switch (

"Who's studying today?"

 → sister chosen).

On 

document.addEventListener("visibilitychange", ...)

 when 

document.visibilityState === "visible"

 (respects the 5-minute throttle).

On 

window.addEventListener("online", ...)

 (after outbound queue flushes).

Optional 

"Sync Now"

 icon button in the app header / Mentor View (

pullRemoteState({ force: true, nocache: true })

, disabled for 10s after click).


--------------------------------------------------------------------------------


Module C2 — Monday Morning "Note from You" Banner (

index.html

, 

drill.html

, 

styles.css

)

1. Desktop Placement (

index.html

)

Mount 

<aside id="mentor-note-banner" class="mentor-note-banner no-print" hidden>

 directly above the 

Today's Session

 4-step checklist card on the home dashboard.

Visibility Rule:

 Show only when 

mentorNote.text

 is non-empty 

and

 

mentorNote.id !== mentorNote.dismissedId

 

and

 no Form A/B/C assessment is currently active.

Structure:

Left 18×18 inline stroke SVG message icon (

stroke="currentColor"

, 

stroke-width="1.75"

, colored 

--accent-indigo

).

Eyebrow label: 

Note from your weekly check-in

 (uppercase 

0.72rem

, letter-spacing 

0.04em

, 

--accent-indigo

).

Body paragraph: rendered strictly via 

element.textContent = mentorNote.text

 (never 

innerHTML

, zero XSS risk, and dollar signs like 

"$20"

 never collide with KaTeX).

Dismiss button: calm secondary button 

Got it

 (sets 

mentorNote.dismissedId = mentorNote.id

 in 

pa_meta_v1

 and hides the banner with 

prefers-reduced-motion

 support).

2. Mobile Placement (

drill.html

 — Optional Compact Pill)

If enabled on 

drill.html

, render a compact single-card version at the top of the drill home screen (hidden while an active drill or timed sprint is running) with the same 

Got it

 dismiss button.

3. Styling Tokens (

styles.css

)

.mentor-note-banner {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  margin-bottom: 1rem;
  background: var(--tint-indigo);
  border: 1px solid var(--border-subtle);
  border-left: 4px solid var(--accent-indigo);
  border-radius: 10px;
  color: var(--text-primary);
}

.mentor-note-banner__icon {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  color: var(--accent-indigo);
}

.mentor-note-banner__body {
  flex: 1 1 auto;
  min-width: 0;
}

.mentor-note-banner__label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent-indigo);
  margin: 0 0 0.2rem;
}

.mentor-note-banner__text {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--text-primary);
}

.mentor-note-banner__dismiss {
  flex: 0 0 auto;
  align-self: center;
  padding: 0.35rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.mentor-note-banner__dismiss:focus-visible {
  outline: 2px solid var(--accent-indigo);
  outline-offset: 2px;
}

@media print {
  .mentor-note-banner { display: none !important; }
}


css


--------------------------------------------------------------------------------


Section 4: Service Worker & Offline Hygiene (

service-worker.js

)

Keep Apps Script Network-Only:

 Confirm 

service-worker.js

 bypasses cache for any cross-origin request (

url.origin !== self.location.origin

), ensuring 

GET <your-exec-url>?action=pull...

 and its 

script.googleusercontent.com

 redirect are never cached by the Service Worker.

Bump 

CACHE_NAME

:

 Increment 

CACHE_NAME

 in 

service-worker.js

 (e.g., 

pa-suite-v2.0.0

) after modifying 

sync.js

, 

index.html

, 

drill.html

, and 

styles.css

 so installed PWAs surface the 

"Update available — Tap to reload"

 banner automatically.


--------------------------------------------------------------------------------


Section 5: QA Verification Checklist

Run these 7 checks after deploying 

Code.gs

 v2 and pushing the client update to GitHub Pages:

Fail-Closed Auth Check:

 Request 

<exec-url>?action=pull&sister=Maddie

 (no token) and 

&token=wrong

 → both return 

{"ok":false,"error":"unauthorized"}

. Request 

<exec-url>

 (no action) → returns 

{"status":"ok","v":2}

.

Phone → PC Silent Sync:

 Complete 1 drill mastery upgrade on a phone (

drill.html

) while online → verify new 

RawLog

 row appears → open/refresh 

index.html

 on Windows PC → verify the skill upgrades automatically, shows 

"Synced new progress from Phone"

, and does 

not

 post a duplicate echo row back to 

RawLog

.

PC → Phone Unit Unlock:

 Master the final skill of a unit on 

index.html

 → open 

drill.html

 on phone → confirm the next unit unlocks automatically after the background pull.

Offline & Reconnect Order:

 Turn on Airplane Mode on the phone, complete 5 drill reps, turn Wi-Fi back on → confirm outbound queue flushes 

first

 and local progress is never rolled back by a stale remote code.

Monday Note Lifecycle:

 Type a test note in 

Mentor Notes

 with 

Active = TRUE

 → reload 

index.html

 → verify the Indigo banner appears cleanly in Light Mode and Dark Mode and disappears in Print Preview (

Ctrl+P

). Click 

Got it

 → reload → confirm it stays hidden. Edit the text in 

Mentor Notes

 → wait 60s (or click 

Sync Now

) → confirm the updated note re-appears automatically.

Note Removal:

 Uncheck 

Active

 (

FALSE

) in 

Mentor Notes

 → click 

Sync Now

 → confirm banner clears automatically.

Pure-Static Zero-Error Fallback:

 Open 

index.html

 in a fresh Incognito window (no 

webhookUrl

 stored) → verify zero network calls to 

script.google.com

 and zero console errors.


--------------------------------------------------------------------------------


Section 6: Copy-Paste Antigravity Upgrade Prompt

Use this prompt to implement 

Module C1

, 

Module C2

, or 

both (

C1, C2

)

 cleanly without touching 

engine.js

 or core curricula:

Implement Module(s) [C1, C2] from `docs/06c-apps-script-v2-sync-upgrade.md`.

STRICT GUARDRAILS:
- Read `docs/04-sync-and-deployment-spec.md` and `docs/06c-apps-script-v2-sync-upgrade.md` first.
- Do NOT alter `Engine.SKILL_ORDER`, the 35-byte `PA2-...` Sync Code binary codec, `RawLog` A1:L1 column order, or any existing passing `test-engine.js` / `test-lessons.js` invariants.
- Keep `Sync.pullRemoteState()` strictly non-blocking, CORS-safe (simple GET with `redirect: "follow"`, no custom headers, 6s AbortController timeout), and flush `pa_sync_queue_v1` BEFORE pulling. Never enqueue an outbound POST in response to an inbound pull (no sync loops).
- Render the Monday Morning Note text via `textContent` only (never `innerHTML`), hide it during assessments and `@media print`, and use existing `styles.css` CSS custom properties with Light/Dark mode parity and 18x18 stroke SVG icons.
- Verify `service-worker.js` leaves cross-origin `script.google.com` / `script.googleusercontent.com` requests network-only and bump `CACHE_NAME`.
- Do NOT commit any real Apps Script URL or `FAMILY_TOKEN` into the repository.

Start with a brief implementation plan listing the exact files you will modify, then execute and verify against Section 5 QA checks.


text