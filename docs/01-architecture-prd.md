Project Specification: Homeschool Prealgebra Self-Study Suite (01-architecture-prd.md)
1. Project Overview & Learner Context
Target Learners: Two homeschooled high school sisters completing a 9-week (~40–45 hour) rigorous Prealgebra-to-Algebra I readiness track independently at home.
Mentoring & Oversight Model:
Self-Guided Daily Study (6 days/week): Sisters study independently on a shared Windows PC (main lessons, SVG labs, word problems, practice checks) and personal smartphones (5-minute couch/car fluency drills) with minimal day-to-day adult help.
Remote Mentor (Older Sibling): Lives remotely; conducts one virtual video check-in per week using a private Google Sheet + clickable problem deep-links.
At-Home Oversight (Dad): Monitors daily consistency at home via a View-Only "This Week at a Glance" summary tab in the shared Google Sheet, and optionally prints PIN-unlocked unit assessments at home.
Core Pedagogical Philosophy: Eliminate elementary-style busywork and childish gamification; target the exact mechanical bottlenecks that stall students in Algebra I (sign errors, fraction phobia, negative distribution, inverse-operation procedures, and translating English into algebra).
De-Institutionalized Tone & Microcopy: Maintain a clean, mature Desmos / Illustrative Mathematics aesthetic. Strip classroom terms ("Period," "Remediation," "Triage Diagnostic," "Teacher Mode," "Class Readiness") and replace them with custom self-study language ("Skill Check," "Guided Practice," "Weekly Check-In," "Mentor View," "Practice Check").
2. Unified Static Architecture (Modular GitHub Pages PWA)
Drop single-file Base64 bundling (file:///) in favor of a clean, modular static repository hosted on GitHub Pages (https://<username>.github.io/prealgebra/). Both the desktop curriculum and mobile drill app live in the same repository, share a single deterministic engine.js core and local offline KaTeX font assets, and install as an offline-first Progressive Web App (PWA) via service-worker.js.
Repository Structure
index.html — Main Desktop Study Desk (Windows Chrome/Edge): profile selector, Today's Session guided path, Units 0–9 lessons, interactive SVG labs, unlimited practice, full word problems, printable assessments, and Mentor View.
drill.html — Mobile Fluency PWA (iOS Safari / Android Chrome): 5-minute drill sprints, custom math keypad, Leitner spaced repetition, and 1–2 sentence word-problem interpretation tap-tiles.
engine.js — Shared deterministic PRNG, Units 0–9 problem generators, canonical math-equivalence answer parser, misconception tagger, and worked-solution step engine.
widgets.js — Shared reusable lesson components and all 10 inline SVG interactive math labs (U0–U9).
sync.js — Client-side profile namespacing, compact checksum-verified Sync Code / QR codec, offline log queue, and write-only Google Apps Script webhook transport.
assets/katex/ — Local minified KaTeX JS, CSS, and .woff2 fonts (zero external runtime CDNs).
manifest.json & service-worker.js — Caches all HTML, JS, CSS, and KaTeX assets locally on first load so both devices run 100% offline.
Unit Mastery Check-In Gate (80%)
Standard core functionality inherited by every course built on this platform.
Quiz: Engine.generateUnitQuiz(unitIndex, attemptNumber) deterministically builds 2 auto-gradable practice-mode problems per sub-skill (Mulberry32 seeded from UNIT_QUIZ:U<n>:ATTEMPT:<k>; no Math.random; the two problems per skill never share a promptLatex). Only grade().status === "correct" counts; "needs_simplify" is a miss with a "Right value — needed simplifying" note.
Gate: A unit quiz is passed at 80% or higher (monotonic: once passed it never reverts, except by Mentor reset). profile.unitQuizzes["U<n>"] = { passed, bestScore, attempts, lastAttemptAt, weakSkills, mentorOverride } with safe defaults for older profiles. Sync.getGateState(profile) returns gateFrontier (lowest unpassed unit, or 10 if all passed), highestProgressUnit, catchUpRequired, unlockedUnits, lockedUnits, isUnitUnlocked(u), isSkillUnlocked(skillId). Units above gateFrontier are locked on desktop and phone; units 0..gateFrontier stay open for review and practice.
Mid-course migration: Existing progress is never erased. Learners with progress beyond an unpassed quiz see a calm catch-up banner and re-unlock units in order by passing each short quiz.
Sync: Results enqueue one UnitQuiz event (subSkill U<n>-QUIZ, reps = item count, accuracy = percent, topMisconception = weak skills). The PA2 binary sync code and RawLog columns are unchanged; an optional passedQuizzes array in the doGet payload merges passes monotonically, and currentUnit is always capped by gateFrontier. Full .json backup preserves unitQuizzes.
Assessment hygiene: During a quiz, hints, scratchpad, guess-check, counterexamples, the reference drawer, the mentor-note banner, the sync pill and the stopping nudge are hidden or deferred. Live KaTeX preview, the flag/skip navigator and per-item calculator access remain. In-progress state (unitIndex, attempt, seed, answers, flagged, startedAt) persists under the "unitQuiz" scope in pa_draft_<profileId>_v1; attempt only advances on submission.
Results: Below 80% shows weak skills grouped worst-first with watch-outs, Review Lesson / Practice Skill actions, a fresh-question Retake and per-item pins. At 80% or higher it unlocks the next unit. Mentor View (PIN) shows a Unit Check-In Gates table with Mark Passed / Reset overrides. Cumulative Check-Ins, Forms B/C, Final Exam and the Unit 0 placement flow are not gated.
3. Homeschool Self-Study UX & Self-Rescue Scaffolding
A. Multi-Sister Profiles (Shared Windows PC)
Zero-Password Profile Switcher on Launch: Opens with a clean "Who's studying today?" selector (Sister A / Sister B, customizable names) routing each learner to isolated localStorage namespaces (pa_sisterA_..., pa_sisterB_...) so mastery bars, Unit 0 multiplication heatmaps, spaced-repetition queues, and pinned questions never collide.
Unified Phone Install QR: The desktop home screen includes a "Scan to Install Phone Drills" QR code pointing directly to drill.html so both sisters install the offline PWA once.
B. Daily Momentum ("Today's Session" & Weekly Milestone Bar)
Guided Daily Path (~35–45 min): Instead of dropping learners onto an overwhelming 10-unit directory, index.html opens to a calm 4-step daily checklist (with full unit menu still accessible in a sidebar):
5-Min Warm-Up: 5 mixed spiral review problems from previously mastered skills.
Today's Concept (10–15 min): One sub-skill lesson paired with its SVG manipulative and 2 inline concept checks.
Mastery Reps (15 min): Reach the sub-skill target (5 consecutive correct or 85% rolling accuracy).
Optional Phone Sprint (5 min): Quick prompt to run a mobile fluency set later in the day.
Weekly Milestone Tracker: Visual progress bar showing the current week's target (e.g., "Week 2 Goal: Finish Unit 2 & take the Form A Practice Check before Sunday's check-in").
C. Self-Rescue Scaffolding (Preventing the "Tuesday Stall")
3-Tier Progressive Hint Ladder: Replaces a single Show Steps dump on practice problems with progressive nudges: Hint 1 (First Move) → Hint 2 (Halfway Checkpoint) → Full Solution. Viewing the Full Solution marks that item as Guided (not Mastered) and automatically queues a fresh twin problem of the same sub-skill so mastery is still earned independently.
1-Click Prerequisite Refresher Link: If a sister misses 3 consecutive problems on a sub-skill, display a gentle, non-intrusive 1-click "Need a quick refresher?" link that opens the linked prerequisite mini-card (e.g., negative distribution or signed arithmetic) in a dismissible drawer—avoiding complex automatic branching state machines while preventing wheel-spinning.
"Save for Check-In" Pin (?review=SKILL:SEED): Every worked example, SVG lab, inline check, and practice item includes a lightweight pin button. Pinning saves { skill, seed, userAns, timestamp } locally and logs a clickable deep-link (...github.io/prealgebra/?review=U3.S3:84729) to the remote Google Sheet. Opening that URL on any device deterministically reconstructs the exact problem and her mistake for screen-shared walkthroughs during the weekly video call.
4. Assessments & Mentor View
Printable Assessment Suite (@media print)
Form A = Self-Paced "Practice Check" (Unlocked): Form A of every unit test (Units 0–9) stays unlocked during the week so sisters can test themselves independently before the weekly call.
Forms B & C + All Answer Keys = Mentor PIN-Locked: Locked behind a client-side Mentor PIN so the remote sibling can open the live GitHub Pages URL, print/PDF a fresh Form B or C, and email/text it to Dad (or Dad enters the PIN to print directly at home).
Assessment Inventory:
Unit Tests (Units 0–9): 3 seeded parallel forms (A, B, C) per unit (16 items for Unit 0 Skill Check; 20 items per unit for Units 1–9).
Cumulative Check-Ins (After Units 3, 6, 9): 2 seeded parallel forms (A, B), 18 items each, with skill-tagged Answer Keys ([U3.S3]).
Cumulative Final Exam (Units 1–9): 2 seeded parallel forms (A, B), 30 items, organized into 5 Algebra I Readiness Domains (Domains A–E).
Print Styling: Strips UI chrome and .no-print controls, prints clean Name / Date / Score headers (no "Period"), formats crisp 2-column grids, prevents page splits inside equations, and embeds inline SVG [-8, 8] coordinate grids directly beside Unit 8 and Final Exam graphing items.
Mentor Check-In Dashboard (PIN-Protected)
60-Second Pulse Summary: Active days, sub-skills mastered, Unit 0 heatmap bottlenecks, and specific misconception tags (e.g., "dropped negative on second term").
Pinned Questions Queue: Lists all flagged problems with 1-click reconstruction.
Backup & Restore: One-click .json export/import plus Sync Code / QR import & restore box.
5. Remote Monitoring & Self-Healing Backup (Hidden-URL Write-Only Google Sheet)
Because the mentor lives remotely and Dad monitors progress at home, both index.html (desktop) and drill.html (phone) support lightweight, privacy-safe one-way logging to a private Google Sheet via Google Apps Script:
Zero Public Endpoint Exposure (One-Time Setup Link): The Google Apps Script webhook URL is never hardcoded into the public GitHub repository. Instead, the mentor texts a one-time configuration link (...github.io/prealgebra/?sync=<base64_webhook_url>) to Dad and each sister once; opening it silently stores the endpoint in that device's localStorage and cleans the query string via history.replaceState.
Offline-First Queuing & CORS-Safe POST: All telemetry writes first to a local queue in localStorage. Whenever a device has Wi-Fi, it flushes queued entries to the Apps Script endpoint using Content-Type: text/plain (avoiding CORS preflight blocks). If no webhook is configured, the suite runs 100% pure static with zero errors.
Unified Telemetry Payload (Desktop & Mobile): Each logged event appends a single write-only row to the private Google Sheet: Timestamp | Sister | Device (Desktop/Phone) | EventType (Lesson/Practice/Drill/Pin/Test) | SubSkill | Reps | Accuracy | TopMisconception | ReviewLink | LatestSyncCode.
Self-Healing Backup Against localStorage Eviction: Because iOS Safari can evict inactive PWA storage (~7 days) and browser history clears wipe Windows localStorage, every Sheet log automatically includes the sister's latest compact Sync Code. If a device wipes, pasting that Sync Code from the Sheet back into the app restores her entire profile in seconds.
Dad's "This Week at a Glance" Tab: The private Google Sheet includes a formula-driven summary tab shared with Dad as View-Only, showing each sister's active days this week, current unit/milestone status, and any stuck skills at a glance.
Write-Only Privacy Guarantee: The Apps Script only appends rows and never returns sheet contents to the browser. The Sheet stays locked to the mentor's Google account (and View-Only for Dad).
6. Mobile Drill PWA (drill.html) Specifications
Drills Only (No Long Lessons): High-repetition fluency reps + 1–2 sentence Word Problem Interpretation 4-tile drills (setup/translation only; no full solving).
Custom Math Keypad: Suppresses native mobile keyboards; provides 0–9, -, /, ., x, ^, <, >, ≤, ≥, √, and Submit. Includes a contextual π key strictly inside Unit 9 drills, and uses 4-tile multiple choice for Unit 4 literal equations (U4.S5) and all interpretation drills.
Adaptive Mastery Engine: Leitner spaced-repetition queue requiring 85–90% rolling accuracy / 5–8 consecutive correct answers to master a sub-skill and unlock 60-second timed fluency sprints.
Outbound Sync: Auto-pushes session summaries + latest Sync Code to the hidden Google Sheet webhook when online, while retaining manual Sync Code / QR Code export and on-screen timestamped Mastery Card as an offline fallback.
7. Hard Pedagogical & Technical Constraints
Curriculum Scope: Unit 0 (Fluency Skill Check) + Units 1–8 (Core/Bridge) + Unit 9 (Formula Geometry & Data). Exclude polynomials/FOIL.
Near-Zero Calculator Policy: Calculators are strictly disabled for Units 0–8. All generated numbers yield clean mental arithmetic, reduced improper fractions, or exact simplified radicals. Unit 9 unlocks a built-in 4-function + √ calculator only on items flagged allowCalculator: true in the desktop lessons/assessments.
Default Math Typography: Local offline KaTeX (LaTeX Computer Modern) must render synchronously across all lessons, SVG widgets, mobile drills, and printed assessments.