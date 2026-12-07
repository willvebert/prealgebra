Sync, Remote Monitoring & Deployment Specification (04-sync-and-deployment-spec.md)
Target Deliverables: sync.js, manifest-desktop.json, manifest-drill.json, service-worker.js, Google Apps Script (Code.gs), and Google Sheet Workbook (Prealgebra Check-In Tracker). Architecture: Modular static PWA hosted on GitHub Pages (https://<username>.github.io/prealgebra/) with zero backend servers, zero hardcoded endpoints in the public repo, offline-first caching, and optional hidden-URL write-only Google Sheet telemetry for a remote mentor and at-home parent.
--------------------------------------------------------------------------------
1. Client-Side Storage & Multi-Profile Schema (sync.js)
Because both sisters share one Windows PC while using individual smartphones for drills, sync.js strictly separates device-wide settings from per-sister study state in localStorage.
A. Device-Wide Keys
pa_meta_v1:
```json
{
  "version": 1,
  "activeProfile": "sisterA",
  "profiles": {
    "sisterA": { "name": "Sister A", "currentUnit": 0, "weeklyGoal": "Finish Unit 0 Skill Check & Unit 1" },
    "sisterB": { "name": "Sister B", "currentUnit": 0, "weeklyGoal": "Finish Unit 0 Skill Check & Unit 1" }
  },
  "webhookUrl": "",
  "familyToken": "",
  "mentorPinHash": "<sha256-hex-of-default-pin>"
}
```
pa_sync_queue_v1: FIFO array (max 200 entries) of unsent telemetry events queued while offline. Each entry carries a unique eventId (crypto.randomUUID() or timestamp+random fallback) for idempotent retry.
B. Per-Sister Profile Key (pa_profile_<sisterA|sisterB>_v1)
```json
{
  "version": 1,
  "profileId": "sisterA",
  "onboardingDone": false,
  "updatedAt": "2026-12-07T16:30:00.000Z",
  "activeDays": ["2026-12-07"],
  "dailySession": {
    "date": "2026-12-07",
    "warmupDone": false,
    "conceptDone": false,
    "masteryRepsDone": false,
    "phoneSprintPrompted": false
  },
  "skills": {
    "U3.S3": {
      "status": "practicing",
      "reps": 14,
      "correct": 11,
      "streak": 3,
      "rollingWindow": [true, true, false, true, true],
      "bestSprint": 0,
      "leitnerBox": 2,
      "nextDue": 1796747400000,
      "errors": { "partial_distribution": 2, "pre_distributive_add": 1 }
    }
  },
  "u0Heatmap": {},
  "pins": [
    {
      "id": "pin_1796661000",
      "skill": "U3.S3",
      "seed": 84729,
      "mode": "practice",
      "variant": "",
      "userAns": "-6x - 12",
      "context": "Practice Mode",
      "createdAt": "2026-12-07T16:30:00.000Z",
      "resolved": false
    }
  ],
  "tests": {
    "U1-A": { "score": 18, "total": 20, "date": "2026-12-07" }
  }
}
```
Canonical 51-Skill Registry (SKILL_ORDER): sync.js and engine.js must share the exact ordered 51-element array:
U0.S1–U0.S4 (4), U1.S1–U1.S5 (5), U2.S1–U2.S5 (5), U3.S1–U3.S5 (5), U4.S1–U4.S6 (6), U5.S1–U5.S5 (5), U6.S1–U6.S5 (5), U7.S1–U7.S5 (5), U8.S1–U8.S6 (6), U9.S1–U9.S5 (5).
--------------------------------------------------------------------------------
2. Compact Checksum-Verified Sync Code & Self-Healing Backup (PA2-...)
The Sync Code serves two roles: (1) manual/QR phone-to-desktop transfer when offline, and (2) automatic off-device backup logged in every Google Sheet row so an iOS 7-day localStorage eviction or cleared Windows browser cache can be restored in 5 seconds.
Binary Packing Format (35 Bytes → 56 Crockford Base32 Chars)
Header (7 bytes):
Byte 0: Format version (0x02)
Byte 1: Profile slot (0 = sisterA, 1 = sisterB)
Bytes 2–3: uint16 days since 2026-01-01 (timestamp)
Byte 4: uint8 total active days (capped at 255)
Bytes 5–6: uint16 total lifetime reps (capped at 65,535)
Skill Mastery Vector (26 bytes — 51 skills × 4 bits, padded with 4 zero bits):
For each skill in SKILL_ORDER:
Upper 2 bits (status): 0 = unstarted, 1 = practicing, 2 = guided, 3 = mastered
Lower 2 bits (leitnerBox): 0 = Box 1, 1 = Box 2, 2 = Box 3, 3 = Box 4
Checksum (2 bytes):
Bytes 33–34: CRC-16/CCITT computed over bytes 0–32 salted with ASCII "PA2-HOMESCHOOL" to reject typos or casual tampering.
String Encoding:
Encode the 35-byte Uint8Array into Crockford Base32 (0123456789ABCDEFGHJKMNPQRSTVWXYZ — omits ambiguous I, L, O, U), prefixed with PA2- and grouped in 4-character blocks for readability (or rendered cleanly as a Version 4 QR code via vendored vendor/qr-svg.min.js).
Import Modes (Sync.importCode(code, mode))
merge (Phone → Desktop Weekly Merge): Verifies CRC-16, upgrades each skill to max(localStatus, incomingStatus) and max(localBox, incomingBox), and takes max(totalReps). Never erases desktop lesson history or pins.
restore (Self-Healing Wipe Recovery): Used on a blank/wiped browser; rebuilds all 51 sub-skill mastery badges, Leitner boxes, and active-day totals directly from the latest LatestSyncCode cell in the Google Sheet.
Full Desktop Backup (.json): Mentor View also retains 1-click .json export/import to preserve granular Unit 0 latency heatmaps and full local pin history.
--------------------------------------------------------------------------------
3. Hidden-URL Write-Only Google Sheet Sync
A. Zero Public Repo Exposure (Dual ?sync= One-Time Setup Links)
Rule: Never commit any Google Apps Script URL or family token into the public GitHub repository.
Dual Tailored Setup Links (Zero Double-Scanning):
Windows PC Link: <site-base-url>/index.html?sync=<base64url_webhook_url>&token=<family_token>
Phone Drill Link: <site-base-url>/drill.html?sync=<base64url_webhook_url>&token=<family_token>
Client Capture (Sync.initFromQuery() on both index.html and drill.html):
Checks URLSearchParams(window.location.search) on load.
If sync is present, decodes Base64url and validates it with new URL(decoded):
```js
const u = new URL(decoded);
const isValid =
  u.protocol === "https:" &&
  u.hostname === "script.google.com" &&
  u.pathname.startsWith("/macros/s/") &&
  u.pathname.endsWith("/exec");
```
Saves webhookUrl and familyToken into pa_meta_v1 in localStorage.
Immediately strips the query string with window.history.replaceState({}, document.title, window.location.pathname) so the endpoint is never left in the address bar or bookmarks.
Shows a subtle confirmation toast ("Weekly check-in sync connected"). On drill.html, if the phone has not yet been installed to the home screen, immediately show a brief dismissible Add to Home Screen / Install App callout right below the profile picker.
Mentor Setup Helper & Smart Desktop QR:
Inside Mentor View (index.html), the "Generate Device Setup Links & QRs" utility takes the mentor's Apps Script /exec URL and FAMILY_TOKEN locally and outputs both tailored links + offline QR SVGs (index.html?sync=... for PC and drill.html?sync=... for phones).
Once the Windows PC is enrolled, the desktop home screen's "Install Phone Drills" QR automatically embeds the PC's stored webhookUrl + familyToken into the drill.html?sync=...&token=... QR (falling back to plain drill.html in pure-static mode) so sisters scan once on their phone to both connect sync and install the drill PWA.
B. Offline Queue & CORS-Safe Transport (sync.js)
Trigger Points (Lightweight — No Per-Keystroke Spam): Enqueue one summary row when any of these occur:
Lesson / Concept Completed (EventType: "Lesson")
Practice Mastery Block Finished (every 5 reps or when a sub-skill hits Mastered; EventType: "Practice")
Mobile Drill Sprint / Set Finished (EventType: "Drill")
Problem Pinned for Check-In (EventType: "Pin", includes clickable ?review= link)
Practice Check (Form A) or Test Scored (EventType: "Test")
CORS-Safe POST Request: Google Apps Script Web Apps reject CORS OPTIONS preflights triggered by application/json. sync.js must send a CORS simple request:
```js
const res = await fetch(meta.webhookUrl, {
  method: "POST",
  redirect: "follow",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify(payload)
});
```
Flush Cadence: Automatically flushes pa_sync_queue_v1 on app launch, on window.addEventListener("online", ...), and immediately after enqueuing if navigator.onLine === true. Items are removed from the queue only when res.ok returns {"ok": true} (or dropped after 10 failed attempts / 30 days to prevent unbounded queue growth).
Pure Static Fallback: If meta.webhookUrl is empty, Sync.enqueue() is a silent no-op and the entire suite runs 100% locally with zero network requests.
C. Mode-Preserving Deep-Link Review Mode (?review=SKILL:SEED)
When a sister clicks Pin for Check-In on any worked example, SVG lab, Error Debugger, inline check, practice problem, or mobile drill, sync.js builds: <site-base-url>/?review=U3.S3:84729&m=<practice|drill>&v=<variant>&ans=${encodeURIComponent(userAns)} (omitting empty v / ans).
Opening this link from the Google Sheet on the mentor's computer triggers index.html to mount a clean Check-In Review Overlay (no PIN required, does not alter local profile state):
Deterministically regenerates the exact problem via Engine.generate("U3.S3", { seed: 84729, mode: m || "practice", variant: v || undefined }).
Displays the KaTeX prompt (or 4-tile mobile choices / Error Debugger lines) alongside "Saved Attempt" (-6x - 12, if provided).
Offers toggles for Reveal Step-by-Step Solution and Generate Fresh Twin Problem for live walkthroughs during the weekly video call.
--------------------------------------------------------------------------------
4. Google Apps Script Write-Only Webhook (Code.gs)
Deploy as a Web App inside the private Google Sheet (Extensions → Apps Script → Deploy → New deployment → Web app):
Execute as: Me (the remote mentor)
Who has access: Anyone (required so static browsers without Google logins can POST)
Write-Only Privacy Guarantee: doGet() never reads or returns sheet data; doPost() only validates the token and appends rows.
```javascript
// Code.gs — Write-Only Telemetry Webhook for Prealgebra Homeschool Suite
// Set FAMILY_TOKEN in Apps Script: Project Settings -> Script Properties -> Add "FAMILY_TOKEN"
// (Leave unset only during initial smoke testing.)

const SHEET_NAME = "RawLog";

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "empty_body" });
    }

    const data = JSON.parse(e.postData.contents);
    const expectedToken = PropertiesService.getScriptProperties().getProperty("FAMILY_TOKEN");
    if (expectedToken && data.token !== expectedToken) {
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
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error("Missing sheet: " + SHEET_NAME);

    const now = new Date();
    const localDate = sanitizeText(data.date || Utilities.formatDate(now, ss.getSpreadsheetTimeZone(), "yyyy-MM-dd"), 16);

    const row = [
      now,                                             // A: Timestamp
      localDate,                                       // B: Date (YYYY-MM-DD)
      sanitizeText(eventId, 64),                       // C: EventId
      sanitizeText(data.sister || "Unknown", 32),      // D: Sister
      sanitizeText(data.device || "Desktop", 16),      // E: Device
      sanitizeText(data.eventType || "Practice", 20),  // F: EventType
      sanitizeText(data.subSkill || "", 16),           // G: SubSkill
      Number(data.reps) || 0,                          // H: Reps
      data.accuracy === "" || data.accuracy == null ? "" : Number(data.accuracy), // I: Accuracy (0..1)
      sanitizeText(data.topMisconception || "", 80),   // J: TopMisconception
      sanitizeUrl(data.reviewLink || ""),              // K: ReviewLink
      sanitizeText(data.latestSyncCode || "", 120)     // L: LatestSyncCode
    ];

    sheet.appendRow(row);
    if (eventId) cache.put("ev_" + eventId, "1", 21600);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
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
```
--------------------------------------------------------------------------------
5. Google Sheet Workbook Blueprint (4 Tabs)
Create one private Google Sheet owned by the remote mentor and share it with Dad as Viewer (View-Only). Keep This Week (Dad) as the first tab so it opens immediately on Dad's phone.
Tab 4: RawLog (Append-Only Data Tab — Hide or Protect)
Row 1 Headers (A1:L1): Timestamp | Date | EventId | Sister | Device | EventType | SubSkill | Reps | Accuracy | TopMisconception | ReviewLink | LatestSyncCode (Format Column A as Date Time, Column B as Plain Text YYYY-MM-DD, Column I as Percent 0%.)
Tab 1: This Week (Dad) (Parent View-Only Dashboard)
Put sister names in A3 (Sister A or real name matching app profile) and A4 (Sister B).
| Col | Header (Row 2) | Formula for Row 3 (Copy Down to Row 4) |
| --- | --- | --- |
| A | Sister | (Profile name, e.g., Sister A) |
| B | Active Days (7d) | =IFERROR(COUNTUNIQUE(FILTER(RawLog!$B$2:$B, RawLog!$D$2:$D=A3, RawLog!$B$2:$B>=TEXT(TODAY()-6,"yyyy-mm-dd"))), 0) |
| C | Status | =IF(B3>=4, "On Track", IF(B3>=2, "Check In", "Needs Nudge")) |
| D | Last Active | =IFERROR(TEXT(MAXIFS(RawLog!$A$2:$A, RawLog!$D$2:$D, A3), "ddd m/d h:mm am/pm"), "No activity yet") |
| E | Desktop Logs (7d) | =COUNTIFS(RawLog!$D$2:$D, A3, RawLog!$E$2:$E, "Desktop", RawLog!$B$2:$B, ">="&TEXT(TODAY()-6,"yyyy-mm-dd")) |
| F | Phone Drills (7d) | =COUNTIFS(RawLog!$D$2:$D, A3, RawLog!$E$2:$E, "Phone", RawLog!$B$2:$B, ">="&TEXT(TODAY()-6,"yyyy-mm-dd")) |
| G | Current Skill | =IFERROR(INDEX(SORT(FILTER(RawLog!$G$2:$G, RawLog!$D$2:$D=A3, RawLog!$G$2:$G<>""), FILTER(RawLog!$A$2:$A, RawLog!$D$2:$D=A3, RawLog!$G$2:$G<>""), FALSE), 1), "—") |
| H | 7-Day Accuracy | =IFERROR(AVERAGEIFS(RawLog!$I$2:$I, RawLog!$D$2:$D, A3, RawLog!$B$2:$B, ">="&TEXT(TODAY()-6,"yyyy-mm-dd"), RawLog!$I$2:$I, ">0"), "") |
| I | Pinned Questions (7d) | =COUNTIFS(RawLog!$D$2:$D, A3, RawLog!$F$2:$F, "Pin", RawLog!$B$2:$B, ">="&TEXT(TODAY()-6,"yyyy-mm-dd")) |
(Add conditional formatting on Column C: Teal for "On Track", Amber for "Check In", Rose for "Needs Nudge". Because ISO YYYY-MM-DD strings sort lexicographically, comparing RawLog!$B$2:$B >= TEXT(TODAY()-6,"yyyy-mm-dd") avoids #VALUE! errors on empty rows.)
Tab 2: Pinned Queue (Mentor Weekly Video-Call Agenda)
Headers in A1:E1: Timestamp | Sister | SubSkill | Context / Mistake | Click to Open Problem Cell A2 formula (auto-populates latest 30 pinned questions with clickable GitHub Pages review links):
```excel
=IFERROR(QUERY(RawLog!A2:L, "SELECT A, D, G, J, K WHERE F = 'Pin' ORDER BY A DESC LIMIT 30", 0), "No pinned questions yet")
```
Tab 3: Mentor Recovery (Self-Healing Sync Codes & Top Misconceptions)
Latest Sync Code per Sister (B3 for Sister A in A3, copy to B4):
```excel
=IFERROR(INDEX(SORT(FILTER(RawLog!$L$2:$L, RawLog!$D$2:$D=A3, RawLog!$L$2:$L<>""), FILTER(RawLog!$A$2:$A, RawLog!$D$2:$D=A3, RawLog!$L$2:$L<>""), FALSE), 1), "No backup yet")
```
Top Misconceptions Table (A8):
```excel
=IFERROR(QUERY(RawLog!A2:L, "SELECT D, G, J, COUNT(J) WHERE J <> '' GROUP BY D, G, J ORDER BY COUNT(J) DESC LIMIT 20 LABEL COUNT(J) 'Occurrences'", 0), "No misconception tags logged yet")
```
--------------------------------------------------------------------------------
6. Mentor PIN & Assessment Security Mechanics
Scope: Locks Forms B & C, all Printable Answer Keys, the Mentor Check-In Dashboard, and the Sync Setup Link Generator. Leaves Form A unlocked as an interactive self-paced Practice Check.
Honor-System Friction Gate: Because GitHub Pages requires a public repo, client-side PIN checking prevents accidental peeking rather than adversarial reverse-engineering.
Auto-Lock Hygiene: Successful PIN entry stores pa_mentor_unlocked = "1" in sessionStorage (never localStorage), so closing the browser tab automatically re-locks Mentor View—ensuring sisters cannot accidentally see Answer Keys after Dad prints a test on the shared Windows PC.
PIN Comparison: Hash user entry with crypto.subtle.digest("SHA-256", ...) (with a simple fallback hash if tested over non-HTTPS localhost) and compare against mentorPinHash.
--------------------------------------------------------------------------------
7. GitHub Pages PWA & Offline Caching (manifest-*.json & service-worker.js)
A. Relative-Path Subpath Rule (Critical for GitHub Pages)
GitHub Pages project repositories serve from <username>.github.io/<repo-name>/ (not domain root /). Every link, script, manifest start_url, icon path, and service worker precache path must use relative ./ paths (e.g., ./engine.js, ./assets/katex/katex.min.js)—never leading / paths.
B. Dual Manifests (One Repo, Tailored Launch Targets)
index.html links <link rel="manifest" href="./manifest-desktop.json"> (start_url: "./index.html", name: "Prealgebra Study Desk").
drill.html links <link rel="manifest" href="./manifest-drill.json"> (start_url: "./drill.html", name: "Prealgebra Drills", display: "standalone", theme_color: "#0f766e").
Both pages register ./service-worker.js with { scope: "./" }, so opening either page caches the entire offline suite.
C. service-worker.js Caching Rules
Cache Version: const CACHE_NAME = "pa-suite-v1.0.0"; (bump on every Antigravity push).
Precache List: ./, ./index.html, ./drill.html, ./styles.css, ./engine.js, ./lessons-data.js, ./widgets.js, ./sync.js, ./vendor/qr-svg.min.js, ./manifest-desktop.json, ./manifest-drill.json, ./assets/katex/katex.min.css, ./assets/katex/katex.min.js, and all required ./assets/katex/fonts/*.woff2 files.
Fetch Strategy:
Bypass Network-Only: If url.origin !== self.location.origin (specifically script.google.com or script.googleusercontent.com), return fetch(event.request) directly without touching the cache.
Query-String Stripping on Navigation: Match index.html / drill.html using caches.match(event.request, { ignoreSearch: true }) so ?review=U3.S3:84729 and ?sync=... links still work cleanly when cached.
Cache-First with Clean Activate & Update Prompt: Serve precached assets instantly offline; delete old pa-suite-* caches during activate; handle message { type: "SKIP_WAITING" } to support the calm "Update available — Tap to reload" banner.
--------------------------------------------------------------------------------
8. End-to-End Setup & Verification Checklist
Deploy GitHub Pages Repo: Build modular files in Antigravity, push to public GitHub repo (prealgebra), and enable Settings → Pages → main / / (root).
Create Private Google Sheet & Deploy Code.gs: Create the 4 tabs (This Week (Dad), Pinned Queue, Mentor Recovery, RawLog), paste Code.gs, add FAMILY_TOKEN in Script Properties, deploy Web App (Execute as: Me, Access: Anyone), and copy the /exec URL.
Share with Dad: Share the Google Sheet with Dad's Google account as Viewer (View-Only) and have him bookmark the This Week (Dad) tab on his phone.
One-Time Windows PC Enrollment: Open Mentor View on your computer, generate the desktop index.html?sync=...&token=... setup link, and send it once to the Windows PC (verify the query string disappears immediately after opening).
Single-Scan Phone Enrollment & PWA Install: Either text the generated drill.html?sync=...&token=... link to each sister's phone, or have each sister scan the enrolled desktop's "Install Phone Drills" QR code once—automatically connecting sync, prompting her to pick her profile name, and displaying Add to Home Screen (iOS Safari) / Install App (Android Chrome).
Verify 5 Critical Paths:
Offline Drill + Reconnect Flush: Turn on Airplane Mode, finish 1 drill set + pin 1 problem, reconnect Wi-Fi, verify 2 rows appear in RawLog with zero CORS errors and no #NAME? formula errors on negative answers like -6x - 12.
Remote Review Link: Click the logged ?review=... URL from Pinned Queue in an Incognito window and confirm the exact problem (including &m=drill / &v=error_debug) + attempted answer render identically.
Self-Healing Restore: Clear localStorage in an Incognito window, paste the LatestSyncCode from Mentor Recovery into Restore mode, and confirm all 51 skill statuses return accurately.
PIN Auto-Lock: Unlock Mentor View, close tab, reopen index.html, confirm Forms B/C and Answer Keys are locked again.
Offline Navigation with Query Params: Confirm service-worker.js serves index.html and drill.html cleanly with { ignoreSearch: true } even when offline.