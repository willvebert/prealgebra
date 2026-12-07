UI/UX Polish, Cross-Spec Patches & Antigravity Build Handoff (05-ui-ux-and-build-handoff.md)
Role: Authoritative build-handoff addendum and tie-breaker reconciling 01-architecture-prd.md, 02a, 02b, 02c, 03-math-engine-and-generators.md, and 04-sync-and-deployment-spec.md before starting development in Google Antigravity.
--------------------------------------------------------------------------------
1. Authoritative Spec Precedence & Conflict Resolution
When building the repository, follow these locked overrides whenever earlier drafts conflict:
Modular GitHub Pages PWA Only: Ignore Antigravity & GitHub Pages Setup Guide Part 3 (which references the obsolete single-file prealgebra-curriculum.html and classroom "Teacher Mode"). Build the modular static repository hosted on GitHub Pages (./ relative paths everywhere).
Dual Manifests (Overrides 01): Use 04's dual-manifest setup (./manifest-desktop.json linked by index.html; ./manifest-drill.json linked by drill.html), both sharing a single ./service-worker.js with { scope: "./" }.
Canonical 51-Skill Registry (SKILL_ORDER): Locked to 03 and 04 (U0: 4, U1–U3: 5 each, U4: 6, U5–U7: 5 each, U8: 6, U9: 5 = 51 total). Use the newer 02b copy with U8.S1–S6, U9.S1–S5, and 5 Readiness Domains (A–E).
Unit 9 Calculator Policy: Printable Unit 9 tests (Forms A/B/C) allow the built-in basic calculator only on Item 15 (decimal Pythagorean word problem, allowCalculator: true), and Cumulative Final Exams (Forms A/B) allow it only on Items 29–30. All other items across Units 0–9 remain strictly no-calculator exact values (reduced improper fractions, simplified radicals, exact multiples of $\pi$).
Final Repository File Map:
index.html — Desktop Study Desk & Print Assessment Suite
drill.html — Mobile Fluency PWA
styles.css — Shared design tokens (light default + dark mode), typography/icon/motion standards, responsive layouts, safe-area rules, and @media print sheet
engine.js — Shared deterministic math core, 51 generators, equivalence grader, and 38 seeded assessments
lessons-data.js — Decoupled instructional prose, worked-example JSON payloads, contrast cards, and refresher mini-cards for all 51 sub-skills (kept out of index.html UI logic so prose is easy to edit)
widgets.js — 5 reusable lesson components + all 10 unit inline SVG labs (U0–U9)
sync.js — Multi-profile localStorage state, PA2-... Sync Code codec, offline queue, ?sync= / ?review= handlers, and write-only Google Sheet transport
vendor/qr-svg.min.js — Tiny zero-dependency offline QR SVG encoder (~3–15 KB; no external CDNs)
assets/katex/ — Local minified KaTeX JS, CSS, and .woff2 fonts
manifest-desktop.json, manifest-drill.json, service-worker.js
test-engine.js — Automated pre-build fuzz & invariant verification script (not linked in HTML; run via Node or dev console)
--------------------------------------------------------------------------------
2. Technical Patches to 03-math-engine-and-generators.md (engine.js)
A. Restored Constraints (Rows Truncated by Unescaped Markdown Pipes in 03)
Apply these exact specifications for the 6 rows whose table cells were clipped by raw | characters in 03:
SciNumber (Section 3): Internal { mantissa: Fraction, exp: integer }. Normalizes to $1 \le |\text{mantissa}| < 10$ with exact rational mantissa; exposes isNormalized(), normalize(), mul(), div(), toFraction(), and toLatex() (formats a \times 10^{k}).
U1.S1: Signed magnitude, $|a|$, $-|a|$, $-(-a)$, and ordering signed integers on $[-25, 25]$. Bug-exposing rule: pair $|-a|$ vs $-|a|$ vs $-(-a)$ to distinguish absolute value from negation. Misconception tags: abs_always_neg, abs_as_opposite. Refresher: —.
U1.S5: 3–4 op GEMS with negatives, nested brackets, $|\dots|$, and fraction bars. Bug-exposing rule: every intermediate and final division yields an exact integer; forbid left-to-right coincidences. Misconception tags: left_to_right_gems, frac_bar_grouping_miss, neg_paren_eval_err. Refresher: U1.S2, U1.S4.
U8.S2: Slope from 2 points & lattice graphs; include zero ($y_1 = y_2$) and undefined ($x_1 = x_2$) slopes. Bug-exposing rule: Mandatory: forbid $|\Delta x| === |\Delta y|$ (i.e., reject $m = \pm 1$) on 2-point formula items so flipping $\frac{\Delta x}{\Delta y}$ always produces the wrong slope; include negative coordinates to trigger double negatives in $y_2 - y_1$. Misconception tags: slope_inverted_run_over_rise, slope_mismatched_order, zero_undefined_slope_swap. Refresher: U1.S2, U1.S3, U2.S1.
U8.S3: $x$- and $y$-intercepts & value tables from $Ax + By = C$. Bug-exposing rule: choose $A$ and $B$ dividing $C$ so both intercepts are exact integers in $[-8, 8]$. Misconception tags: intercept_coord_swap, intercept_sign_err. Refresher: U4.S1, U8.S1.
U8.S6: Interpret $m$ (rate + sign/direction) and $b$ (starting value) in real-world linear models ($V = 500 - 15t$). Bug-exposing rule: mobile choice4 separates rate-per-unit, starting value, $x$-intercept (time to zero), and value at $t = |m|$. Misconception tags: slope_intercept_role_swap, ignored_negative_rate. Refresher: U8.S4, U8.S5.
B. window.Engine.MathTypes & Missing Engine.grade() Parser Types
Complete MathTypes Export: Export { Fraction, Radical, PiTerm, LinearExpr, Monomial, SciNumber, parseExpression }. Ensure Monomial stores { coeff: Fraction, vars: Map<string, int> } supporting signed integer exponents and a hasNegativeExponent() helper for U7.S2.
Add 5 Missing Grader Types to Engine.grade() (Section 5C):
prime_factorization (U0.S3): Parse into factor-exponent list (do NOT collapse to a single integer). Verify product equals target integer; if any base is composite (e.g., 2^2 * 6 or 8 * 9) or exponents are uncombined (2*2*2*3*3), return needs_simplify (or incorrect with composite_leaf_unsplit) rather than correct. Accept any prime factor order (2^3 * 3^2 === 3^2 * 2^3).
pi_term (U9.S2, U9.S3): Parse a*pi, aπ, (a/b)pi, a*pi/b into PiTerm(Fraction). Check exact rational coefficient equality and reduced fraction status. If the learner enters a decimal within $\pm 0.5\%$ of ans * Math.PI (e.g., 78.5 for 25π), return status: "needs_simplify" with "Leave your answer exact in terms of π."
undefined_or_numeric (U1.S3, U8.S2): Normalize case-insensitive aliases (undefined, undef, dne, no slope → UNDEFINED) before numeric evaluation.
int_bound (U7.S3): For consecutive-integer bounding of $\sqrt{n}$, accept 7 and 8, 7, 8, 7-8, or 7 < sqrt(54) < 8 (order-independent 8 and 7 also accepted), validating the exact pair { low, high }.
multi_select (U0.S2): Compare sorted set of selected divisor badges {2, 3, 5, 9, 10} against canonical divisor set.
C. Safe normalizeInput() Tokenization & Literal Variable Casing
Keyword-First Tokenization: Tokenize reserved keywords (sqrt, pi, and, or, undefined, undef, dne, no solution, all real numbers, infinite, infinitely many) before inserting implicit multiplication so sqrt is never split into s*q*r*t and pi is never split into p*i. Only split adjacent characters belonging to problem.answer.variables.
Case-Insensitive Literal Matching (U4.S5): Match variable identifiers case-insensitively on literal equation problems (e.g., accepting y = (c - ax)/b as equivalent to y = (C - Ax)/B) since no curriculum formula uses the same letter in both cases simultaneously.
D. Mode-Preserving Deep-Link Review URLs (?review=)
Extend sync.js pin URLs to include optional mode and variant parameters: ?review=U3.S5:84729&m=drill&ans=<encoded> (and &v=error_debug when pinned from an Error Debugger).
index.html's Check-In Review Overlay passes { seed, mode: m || "practice", variant: v || undefined } into Engine.generate(), guaranteeing 100% identical reconstruction whether the sister pinned a desktop practice problem, an Error Debugger card, or a mobile choice4 tap-tile drill.
--------------------------------------------------------------------------------
3. Math Input, Dynamic Keypad & Live KaTeX Preview
A. Dynamic 4-Button Context Row (Mobile drill.html & Desktop Input Helper)
Keep the core mobile math keypad compact (0–9, -, /, ., ⌫, Clear, Submit) and mount a dynamic 4-button context row directly above it driven by Engine.SKILLS[skillId].contextKeys:
| Sub-Skills | Dynamic Context Keys Shown |
| --- | --- |
| U0.S3 | · (times dot), ^, 2, 3 |
| U1.S3, U8.S2 | Undefined, −, /, 0 |
| U3.S2–U3.S4 | x, y, ^, ( ) |
| U4.S3 | No Solution, All Real, x, = |
| U4.S5 (desktop helper) | ( ), /, =, active formula vars |
| U5.S1–U5.S4 | <, ≤, >, ≥ (+ and / or toggle on U5.S4) |
| U7.S1–U7.S2 | x, y, ^, ( ) |
| U7.S4, U9.S4 | √, ^, /, − |
| U7.S5 | ×10^, ., −, ^ |
| U8.S1, U8.S3 | (, ,, ), − |
| U8.S4–U8.S5 | y, =, x, / |
| U9.S2–U9.S3 | π, /, ^, − |
B. Live KaTeX Preview Echo Strip
Directly above the answer input on both desktop (index.html) and mobile (drill.html), render a compact live KaTeX preview of the sister's current input as she types (converting raw strings like -3/4x + 5/2, (-3)^2, 6sqrt(2), 2.5*10^-4, x <= -4 into rendered LaTeX).
If the input is mid-edit and temporarily unparseable (e.g., trailing ^ or unclosed (), hold a subtle plain-text echo without flashing error colors so typing stays calm.
C. Mobile Keypad Ergonomics (drill.html)
Suppress native iOS/Android soft keyboards using a custom display field (role="textbox", aria-live="polite") or inputmode="none" + readonly on mobile touch viewports.
Apply padding-bottom: calc(12px + env(safe-area-inset-bottom)); to the fixed bottom keypad container so keys never collide with the iOS home indicator bar.
Enforce minimum 44×44px tap targets and touch-action: manipulation; across all keypad buttons and choice4 tap-tiles to eliminate double-tap zoom lag during 60-second sprints.
--------------------------------------------------------------------------------
4. Independent Homeschool Workflow Enhancements
Interactive Auto-Graded Form A ("Practice Check"):
Form A of every Unit Test (U0–U9) opens by default as an interactive, on-screen Practice Check (with a secondary "Print Blank Copy" button).
Uses Engine.generateAssessment("U3", "A") + Engine.grade() on submit to show an immediate skill-by-skill score breakdown (highlighting which sub-skills need review before the weekly call), saves the score in profile.tests["U3-A"], and logs EventType: "Test" to Google Sheets.
Forms B, C, Cumulative Check-Ins (CI1–CI3), Cumulative Finals, and all Printable Answer Keys remain Mentor PIN-locked and print-ready.
Adaptive Rolling Weekly Tracker (Replaces Hardcoded Calendar Weeks):
Track each sister independently against her own active unit + a rolling 5-session/week consistency bar (customizable target check-in day in Mentor View), so sick days, trips, or different sibling paces never trigger discouraging "behind schedule" warnings.
First-Launch Onboarding & Mid-Session Auto-Save:
Onboarding: On first launch (when pa_meta_v1 has default names and zero reps), show a brief 1-screen welcome allowing each sister to enter her real first name (mapped to internal sisterA/sisterB keys) and jump straight into the Unit 0 Skill Check.
In-Progress Persistence: Save active problem queues and in-progress answers (especially during 20-item Form A Practice Checks and 4-Box Word Problems) into localStorage (pa_draft_<profileId>_v1) after every answer so closing a tab or stepping away never loses work.
Optional Untimed Sprints & Scoped Reference Drawer:
Add a "Hide Timer" toggle on drill.html 60-second sprints for calm, low-pressure fluency practice (marks completion without logging a timed high score).
Add a read-only desktop "Reference Card" slide-out drawer (Geometry formulas, FDP benchmarks, Exponent laws, Inequality keywords) that is automatically hidden/disabled whenever Form A Practice Check or any Test view is active.
--------------------------------------------------------------------------------
5. Visual Design System (styles.css), Theme Toggle, Print Rules & Offline Plumbing
A. Color Tokens, Default Light Mode & Optional Dark Mode (styles.css)
Default to Light Mode Always: First launch renders in Light Mode (data-theme="light"). Do not auto-enable dark mode from prefers-color-scheme: dark; dark mode activates only when toggled explicitly.
Theme Toggle & Persistence: Include a subtle sun/moon icon button (aria-label="Toggle dark mode", aria-pressed) in the top bar of both index.html and drill.html. Persist selection in localStorage under pa_theme_v1 ("light" | "dark", defaulting to "light"), and apply document.documentElement.dataset.theme via a tiny synchronous <script> in <head> before stylesheet paint to prevent any light/dark flicker.
SVG Tokenization Contract: All 10 inline SVG labs in widgets.js and inline visual prompts (svgData) must style fills, strokes, gridlines, and text with these CSS custom properties (never hardcoded hex colors) so switching themes updates every widget automatically with WCAG AA contrast.
```css
:root,
[data-theme="light"] {
  --bg-canvas: #fafaf9;       /* Warm low-glare off-white for 45-min sessions */
  --bg-card: #ffffff;
  --bg-subtle: #f5f5f4;
  --border-subtle: #e7e5e4;
  --text-primary: #1c1917;
  --text-muted: #57534e;
  /* Colorblind-safe semantic palette locked to 02c */
  --accent-teal: #0f766e;     /* Positive / Correct / Primary CTA */
  --tint-teal: #ccfbf1;
  --accent-crimson: #be123c;  /* Negative / Illegal Step / Bottleneck */
  --tint-crimson: #ffe4e6;
  --accent-indigo: #4338ca;   /* Active Focus / Variable / Algebraic Match */
  --tint-indigo: #e0e7ff;
  --accent-amber: #b45309;    /* Soft Prompt / Hint / Hesitant */
  --tint-amber: #fef3c7;
  /* SVG structural strokes */
  --svg-axis: #1c1917;
  --svg-grid: #d6d3d1;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --radius-card: 12px;
  --radius-btn: 8px;
}

[data-theme="dark"] {
  --bg-canvas: #141413;       /* Warm low-glare charcoal (avoids harsh #000 halation) */
  --bg-card: #1e1e1c;
  --bg-subtle: #292826;
  --border-subtle: #3a3835;
  --text-primary: #f5f5f4;
  --text-muted: #a8a29e;
  /* Brightened colorblind-safe semantic accents + deep tints for dark surfaces */
  --accent-teal: #2dd4bf;
  --tint-teal: #134e4a;
  --accent-crimson: #fb7185;
  --tint-crimson: #4c0519;
  --accent-indigo: #818cf8;
  --tint-indigo: #1e1b4b;
  --accent-amber: #fbbf24;
  --tint-amber: #451a03;
  /* SVG structural strokes */
  --svg-axis: #e7e5e4;
  --svg-grid: #44403c;
}
```
Breakpoints: Desktop Study Desk optimizes for ≥ 1024px (persistent unit sidebar + main workspace) and degrades cleanly down to 768px (collapsible drawer); drill.html optimizes for 360px–480px portrait viewports with 100dvh layout.
B. UI Polish Standards (Profile Cue, Typography, Icons & Motion)
At-a-Glance Sibling Differentiation (Shared Windows PC): Display a persistent active-profile pill in the top bar of index.html (and compact header of drill.html) pairing the sister's first name with a distinct semantic badge tint (sisterA → --accent-teal / --tint-teal; sisterB → --accent-indigo / --tint-indigo) plus a 1-click "Switch" button so neither sister accidentally logs work under the other's profile.
Typography Scale & Reading Measure:
Prose body copy: 16px (1rem), line-height: 1.6; cap lesson text columns at max-width: 68ch so explanations stay scannable on wide monitors.
KaTeX sizing: inline equations at 1.05em; display equations, practice prompts, and mobile drill prompts at 1.2em–1.35em for crisp fractions and exponents.
Tabular numerals (font-variant-numeric: tabular-nums;) on sprint timers, accuracy counters, and Unit 0 latency heatmap readouts so live numbers never jitter horizontally.
Uniform Minimal Iconography: All UI chrome icons (Pin, Hint, Undo, Reset, Dark Mode toggle, Reference Drawer, Calculator, Print, Switch Profile) must use a single inline SVG stroke style: viewBox="0 0 24 24", width="18", height="18", fill="none", stroke="currentColor", stroke-width="1.75", stroke-linecap="round", stroke-linejoin="round". Do not mix raw system emojis into interactive chrome buttons.
Motion Restraint & Focus Visibility:
Keep standard UI hover/panel transitions crisp (150ms–200ms ease). Reserve 350ms–400ms transitions strictly for pedagogical SVG animations (Unit 1 $180^\circ$ vector flip, Unit 2/6 cancellation strikethroughs, Unit 5 mirror reflection).
Enforce @media (prefers-reduced-motion: reduce) globally to collapse transition and animation durations (0.01ms) while preserving instant visual state updates.
Enforce a high-contrast keyboard focus ring (:focus-visible { outline: 2px solid var(--accent-indigo); outline-offset: 2px; }) on all buttons, keypad tiles, and SVG interactive nodes.
C. Home-Printer Ink & Workspace Hygiene (@media print)
Force Light-Mode Print Tokens: @media print must explicitly override [data-theme="dark"] and force --bg-canvas: #ffffff, --bg-card: #ffffff, --text-primary: #000000, --svg-axis: #000000, and --svg-grid: #444444 so printing while dark mode is enabled never wastes black ink or fades text.
Strip all UI chrome and .no-print elements (including the dark mode toggle, profile switcher, and interactive controls).
Render all printable Unit 8 [-8, 8] SVG coordinate grids and Unit 9 geometry diagrams with pure black (#000000) high-contrast axes and #444444 gridlines (avoid light grays that fade on home inkjets).
Reserve explicit vertical show-your-work whitespace (min-height: 1.4in for multi-step equations/inequalities; min-height: 2.0in for word problems) and enforce break-inside: avoid on every .print-item.
D. Offline QR & PWA Cache-Update UX
Offline QR Encoding (No Camera Scanning Required): Bundle vendor/qr-svg.min.js in the repo and service-worker.js precache list to render offline QR SVGs for: (1) Install Phone Drills (drill.html), (2) Mentor ?sync= Setup Links, and (3) PA2-... Sync Codes. Do not build desktop webcam QR scanning (inconsistent Windows Chrome/Edge BarcodeDetector support); use Copy/Paste Sync Code + Google Sheet Mentor Recovery auto-backup instead.
Service Worker Update Prompt: Listen for registration.onupdatefound on both index.html and drill.html. When a new CACHE_NAME installs, display a calm top/bottom banner: "Update available — Tap to reload" (posts { type: "SKIP_WAITING" } to the waiting worker and reloads). Show the active CACHE_NAME version subtly in Mentor View so the mentor can verify both devices updated.
--------------------------------------------------------------------------------
6. Phased Antigravity Vertical-Slice Build Plan
Do not generate all 10 units, 51 generators, 10 SVG labs, and 38 exams in a single prompt. Execute in 4 strict vertical slices, verifying each phase gate before proceeding:
Phase 1: Math Core & Automated Fuzz Gate (engine.js + test-engine.js)
Deliverables: Complete engine.js (Mulberry32 PRNG, all 6 exact MathTypes, normalizeInput, all grader types including Section 2B patches, all 51 sub-skill generators with bug-exposing rules, generateTwin, generateAssessment for all 38 forms, getRefresher) + test-engine.js.
Gate Test: Run node test-engine.js across 200 seeds × 51 skills (10,200 problems) + all 38 assessments. Require 100% pass on all 6 invariants in 03 Section 9 plus explicit unit tests for prime_factorization, pi_term, undefined_or_numeric, int_bound, keyword-safe normalizeInput, and case-insensitive U4.S5 grading.
Phase 2: End-to-End Vertical Slice — Units 0 & 1
Deliverables: styles.css (full light-default + dark-mode tokens, sibling profile badge, typography/icon/motion standards, print override), local assets/katex/, vendor/qr-svg.min.js, sync.js (full PA2 codec, offline queue, ?sync=, ?review=, PIN auto-lock), lessons-data.js (Units 0–1), widgets.js (all 5 reusable components + U0 Heatmap/Factor Tree + U1 Vector Number Line using CSS variables), and index.html (onboarding, profile switcher pill, light/dark toggle, Today's Session, live KaTeX input preview, interactive Form A Practice Check, Reference Drawer, Mentor View, Check-In Review Overlay).
Gate Test: Smoke-test onboarding, light-mode default on clean storage, dark-mode toggle persistence + U0/U1 SVG contrast, 3-tier hints + twin replacement, interactive Form A auto-grading, print preview for Form B + Key triggered while dark mode is active (confirming pure white paper + black ink), PIN auto-lock on tab close, and ?review=U1.S4:12345&ans=-9 reconstruction.
Phase 3: Curriculum Expansion & Print Suite (Batched)
Batch 3A (Units 2–4): Add U2–U4 entries to lessons-data.js and CSS-variable-styled SVG labs to widgets.js + Cumulative Check-In 1 print layout.
Batch 3B (Units 5–6): Add U5–U6 entries to lessons-data.js and CSS-variable-styled SVG labs to widgets.js + Cumulative Check-In 2 print layout.
Batch 3C (Units 7–9 + Final): Add U7–U9 entries to lessons-data.js, CSS-variable-styled SVG labs to widgets.js, Unit 9 desktop-only allowCalculator mini-calculator, embedded printable [-8, 8] SVG grids, Cumulative Check-In 3, and 30-item Cumulative Final Exam (Domains A–E rubric).
Gate Test: Verify every SVG lab preset (30 presets total across U0–U9) in both light and dark modes, keyboard traversal, and @media print preview on Unit 8 and Final Exam.
Phase 4: Mobile Drill PWA, Offline Caching & Deployment QA
Deliverables: drill.html (profile selector pill, light/dark toggle defaulting to light, Leitner spaced-repetition queue, dynamic 4-button context keypad + live KaTeX preview, choice4 drills, 60-sec sprints with "Hide Timer" toggle, Pin for Check-In with &m=drill, offline Sync Code/QR export), manifest-desktop.json, manifest-drill.json, and service-worker.js (precache list including lessons-data.js and vendor/qr-svg.min.js, { ignoreSearch: true }, update banner).
Gate Test: Run all 5 end-to-end checks from 04 Section 8 (offline drill + reconnect flush to Google Sheets, ?review= mobile & desktop pins, PA2 wipe recovery, PIN auto-lock, and Airplane Mode navigation with query parameters), plus iOS Safari safe-area inspection and light/dark keypad contrast check.