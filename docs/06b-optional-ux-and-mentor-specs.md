Optional UX Polish, Learning Upgrades & Mentor Tools (

06b-optional-ux-and-mentor-specs.md

)

Role:

 Modular, cherry-pickable v2 feature specification pack built strictly on top of the locked 

01

–

05

 core architecture (

index.html

, 

drill.html

, 

styles.css

, 

engine.js

, 

widgets.js

, 

sync.js

, 

lessons-data.js

, 

service-worker.js

).

 

How to Use This File:

 Do 

not

 drop this entire file into a single Antigravity prompt. Keep 

01

–

05

 as your core build, and cherry-pick 1–3 modules at a time using the prompt template in Section 4.


--------------------------------------------------------------------------------


Global Compatibility & Non-Breaking Guardrails

Every module in this document obeys five strict constraints so it can be added—or skipped—in any order without breaking existing progress or Google Sheet sync:

Zero Schema Breakage:

 Never alter the 51-skill 

Engine.SKILL_ORDER

 array, the 35-byte 

PA2-...

 binary Sync Code layout, or the 

RawLog

 (

A1:L1

) Google Sheet columns defined in 

04-sync-and-deployment-spec.md

. Any new 

localStorage

 properties are optional with safe defaults on read.

Design Token & Theme Parity:

 Every new UI element must use existing CSS custom properties from 

styles.css

 (

--bg-canvas

, 

--bg-card

, 

--bg-subtle

, 

--border-subtle

, 

--text-primary

, 

--text-muted

, 

--accent-teal

, 

--tint-teal

, 

--accent-crimson

, 

--tint-crimson

, 

--accent-indigo

, 

--tint-indigo

, 

--accent-amber

, 

--tint-amber

). Default remains Light Mode; Dark Mode and 

@media print

 pure black-on-white overrides must pass.

Uniform Iconography & Accessibility:

 All new UI chrome icons use the locked 

18×18

 inline SVG stroke style (

viewBox="0 0 24 24"

, 

stroke="currentColor"

, 

stroke-width="1.75"

), 

:focus-visible

 outlines, and 

@media (prefers-reduced-motion: reduce)

.

Zero Classroom Jargon:

 Never use "Remediation", "Teacher Mode", "Triage", "Period", or "Class Readiness" in student-facing strings.

PWA Cache Bump:

 Whenever any module is deployed to GitHub Pages, bump 

CACHE_NAME

 in 

service-worker.js

 so installed desktop/mobile PWAs surface the 

"Update available — Tap to reload"

 banner.


--------------------------------------------------------------------------------


Quick-Pick Module Index

ID

Module Name

Group

Effort

Files Touched

Soft Dependencies

B1

Zero-Stats Launch Screen

Polish Win

Tiny

index.html

, 

drill.html

, 

styles.css

None

B2

Optional 1-Line Pin Note

Polish Win

Low

index.html

, 

drill.html

, 

sync.js

, 

styles.css

None

B3

Numeric Counterexamples in Practice

Polish Win

Low–Med

engine.js

, 

index.html

, 

styles.css

, 

test-engine.js

None

B4

Form A "Mark & Skip" Navigator

Polish Win

Low

index.html

, 

styles.css

None

B5

Gentle 35-Min Stopping Nudge

Polish Win

Tiny

index.html

, 

sync.js

, 

styles.css

None

B6

Confidence-Builder Q1 Warm-Up

Polish Win

Tiny

index.html

None

B7

Live Step-by-Step Line Checker

Learning Upgrade

Medium

engine.js

, 

index.html

, 

styles.css

, 

test-engine.js

Optional B3

B8

"Check (Guessing)" Button + Rotation

Learning Upgrade

Low–Med

index.html

, 

drill.html

, 

sync.js

, 

styles.css

None

B9

"My Top 2 Watch-Outs" Pre-Test Card

Learning Upgrade

Low–Med

index.html

, 

lessons-data.js

, 

styles.css

None

B10

Screen-Share "Call Pen" Overlay

Mentor & Print

Low–Med

index.html

, 

styles.css

None

B11

Auto-Generated 15-Min Check-In Agenda

Mentor & Print

Medium

index.html

, 

sync.js

, 

styles.css

Enhances B2, B10

B12

Printable 1-Page Wall Roadmap (U0–U9)

Mentor & Print

Low–Med

index.html

, 

styles.css

None

B13

Final Algebra I Portfolio Sheet

Mentor & Print

Low–Med

index.html

, 

sync.js

, 

styles.css

None


--------------------------------------------------------------------------------


Section 1: Six Small Polish Wins

Module B1: Zero-Stats Launch Screen (Anti-Comparison Guardrail)

Goal:

 Eliminate passive sibling comparison on the shared Windows PC by stripping all progress metrics from the 

"Who's studying today?"

 profile picker.

Files Touched:

 

index.html

, 

drill.html

, 

styles.css

State Keys:

 Reads 

pa_meta_v1.profiles.{sisterA|sisterB}.name

 only. Does 

not

 read 

pa_profile_*

 during picker render.

UI & Behavior Specification:

Render each sister's launch card with 

only

:

A circular monogram avatar (

sisterA

 → 

--accent-teal

 / 

--tint-teal

; 

sisterB

 → 

--accent-indigo

 / 

--tint-indigo

, displaying the first letter of her name).

Her first name (

1.25rem

, 

font-weight: 600

).

A neutral action cue: 

"Start Session →"

 (or 

"Set Up Profile →"

 if uninitialized).

Strictly Forbidden on the Picker:

 Unit numbers (

"Currently on Unit 4"

), mastery percentages, progress bars, active-day counts, streaks, or last-studied timestamps.

Keep the persistent active-profile pill in the top bar once a sister is inside her session, with its 1-click 

"Switch"

 button returning to this zero-stats picker.

CSS Rules (

styles.css

):

.profile-picker-card

 uses clean 

border: 1.5px solid var(--border-subtle)

, generous 

min-height: 140px

, hover border matching her semantic accent (

--accent-teal

 or 

--accent-indigo

), and 

:focus-visible

 ring.

QA Verification:

Populate 

sisterA

 with 30 mastered skills and 

sisterB

 with 2 mastered skills.

Open the 

"Who's studying today?"

 screen in Light and Dark Mode; confirm zero numbers, bars, or dates appear on either card.


--------------------------------------------------------------------------------


Module B2: Optional 1-Line "What Tripped Me Up?" Note on Pins

Goal:

 Capture a sister's exact question in her own words the moment she clicks 

Pin for Check-In

, improving both self-reflection and Sunday video-call prep without adding mandatory friction.

Files Touched:

 

index.html

, 

drill.html

, 

sync.js

, 

styles.css

State & URL Schema Extension (Backwards-Compatible):

In 

pa_profile_<id>_v1.pins[]

, add optional 

note: ""

 (string, trimmed, max 

120

 chars). Existing pins without 

note

 default cleanly to 

""

.

In 

sync.js

 pin telemetry (

EventType: "Pin"

):

Review URL budget check:

 

Code.gs

 

sanitizeUrl()

 truncates 

ReviewLink

 at 300 characters. Append 

&note=${encodeURIComponent(note.slice(0, 80))}

 only when 

note

 is non-empty 

and

 the resulting URL stays 

<= 290

 characters.

Google Sheet visibility:

 Format 

topMisconception

 (Column 

J

, max 80 chars in 

Code.gs

) as 

note ? 

${context}: ${note}

 : context

 (truncated cleanly to 80 chars) so the note shows up immediately in the 

Pinned Queue

 tab's 

"Context / Mistake"

 column with zero changes to 

Code.gs

 or sheet formulas.

UI & Behavior Specification:

Clicking 

Pin for Check-In

 immediately saves the pin (so closing the popover never loses the pin), then opens a compact inline popover right beneath the Pin button:

Label: 

"What tripped you up? (Optional)"

Single-line 

<input type="text" maxlength="120" placeholder="e.g., Why did the minus turn into a plus?">

Two compact buttons: 

Save Note

 (

Enter

) and 

Skip

 (

Esc

 or click outside — keeps pin saved with empty note).

Quick-tap suggestion chips (optional 1-click fills for mobile 

drill.html

 to minimize typing): 

"Sign rule"

, 

"First step"

, 

"Fraction step"

, 

"Word phrasing"

.

Display Locations:

Mentor View → Pinned Queue:

 Display 

pin.note

 in an italicized callout line beneath the skill badge.

Check-In Review Overlay (

?review=...

):

 Read 

params.get("note")

 (or local pin lookup) and display a subtle 

"Note from sister:"

 callout above the problem prompt.

QA Verification:

Pin a problem and hit 

Skip

 → confirm pin saves and logs normally with empty note.

Pin a problem with 

"Why did (-2)(-4) become +8?"

, verify 

ReviewLink

 stays 

<= 290

 chars, confirm 

sanitizeText

 in 

Code.gs

 does not break on leading 

-

 or 

=

, and open the 

?review=

 link in an Incognito tab to verify the note renders.


--------------------------------------------------------------------------------


Module B3: Numeric Counterexamples on Wrong Practice Answers

Goal:

 Turn an algebraic red X in desktop Practice Mode into an immediate 

"oh, I see why"

 proof by plugging in a clean test number and comparing the original expression/equation against the student's wrong answer.

Files Touched:

 

engine.js

, 

index.html

, 

styles.css

, 

test-engine.js

Scope:

 Desktop Practice Mode (

index.html

, 

mode === "practice"

) on 

answer.type

 in 

["expression", "equation", "literal"]

 (Units 3, 4, 7, 8). Disabled during Form A Practice Checks and Tests.

New Public Helper in 

engine.js

:

// Added to window.Engine
buildCounterexample(problem, rawInput) {
  // Returns null if not applicable, syntax invalid, or no clean witness found.
  // Otherwise returns:
  // {
  //   substitutionLatex: "x = 2",
  //   expectedLatex: "1",
  //   userLatex: "6",
  //   plainText: "Try plugging in x = 2: the original gives 1, but your answer gives 6."
  // }
}


javascript

Deterministic Witness Selection Algorithm:

Parse 

rawInput

 via existing 

normalizeInput()

 + AST parser. If parsing fails or the student's answer is 

needs_simplify

 or 

correct

, return 

null

.

Candidate test values (evaluated in strict order for human readability): 

[2, 3, -2, 4, 5, -3]

 (skip 

0

 and 

1

 because 

x^2 = x

, 

2x = x + x

, and 

ax = 0

 hide common algebraic bugs!).

For 

expression

 (U3.S2, U3.S3, U3.S4, U7.S1, U7.S2):

For each variable in 

problem.answer.variables

, assign distinct small candidates from 

[2, 3, -2, 4]

 (e.g., 

x = 2, y = 3

).

Evaluate both 

problem.answer.canonical

 and 

rawInput

 using exact 

Fraction

 arithmetic (reject any assignment causing division by zero or fraction denominators 

> 12

 when a cleaner integer witness exists).

Return the first assignment where 

expectedFrac.equals(userFrac) === false

.

For 

equation

 (U4.S1–U4.S4 single-variable numeric root):

If 

rawInput

 parses to a numeric/fractional candidate 

u

 (e.g., 

x = -3

), substitute 

u

 into both sides of the original equation 

LHS = RHS

 (parsed from 

problem.steps[0].latex

 or explicit 

problem.equationSides

) and return:

 

"Test your answer 

x = -3

: Left side 

= 17

, Right side 

= 5

 (not equal)."

Skip for 

NO_SOLUTION

 / 

INFINITE

 answers.

For 

literal

 (U4.S5, U8.S5):

Reuse the 5 deterministic prime-rational test tuples from 

Engine.grade()

 (starting with small integers 

A = 2, B = 3, C = 12, x = 3

) and display the first mismatch between canonical RHS and student RHS.

UI Placement (

index.html

 & 

styles.css

):

Render directly inside the Practice feedback card beneath the misconception feedback line inside a compact 

.counterexample-strip

 (

background: var(--bg-subtle)

, 

border-left: 3px solid var(--accent-amber)

, rendered with synchronous 

katex.render()

).

QA Verification (

test-engine.js

 + Browser):

Unit-test 

Engine.buildCounterexample()

 against at least 15 classic misconceptions (

3x + 5

 vs 

8x

, 

5 - 2(3x - 4)

 vs 

9x - 12

, 

-3(2x - 5)

 vs 

-6x - 15

, 

(x^2)^3

 vs 

x^5

, wrong root on 

2x - 7 = 9

). Confirm zero 

NaN

, zero divide-by-zero crashes, and 

expectedLatex !== userLatex

 100% of the time.


--------------------------------------------------------------------------------


Module B4: "Mark & Skip" Navigator on Form A Practice Checks

Goal:

 Teach realistic high-school test pacing on interactive Form A Practice Checks so one hard problem on #4 never stalls the whole check.

Files Touched:

 

index.html

, 

styles.css

State Key Extension (

pa_draft_<profileId>_v1

):

Add 

flagged: []

 (array of 0-based item indices) alongside the existing Form A in-progress 

answers

 object. Cleared automatically when Form A is submitted or reset.

UI & Behavior Specification:

Top Navigator Strip (

.check-nav-strip

, 

.no-print

):

Compact horizontal row (wrapping cleanly to 2 rows of 10 on narrow screens) of numbered pills 

1

 through 

N

 (

16

 for Unit 0, 

20

 for Units 1–9).

Visual states (never color alone):

Current item:

 

2px solid var(--accent-indigo)

 ring + bold number.

Answered:

 

--tint-teal

 fill + 

--accent-teal

 text + subtle check dot.

Flagged for Review:

 

--tint-amber

 fill + tiny corner bookmark/flag SVG indicator (overrides fill if both answered and flagged, while preserving a small checkmark so she knows an answer is stored).

Unanswered:

 

--bg-card

 + 

--border-subtle

.

Per-Item Controls:

Add a subtle toggle button beside the item header: 

Flag for Review

 (toggles 

flagged

, 

aria-pressed="true|false"

).

Add 

Skip for Now →

 next to 

Next →

 to jump forward to the next unanswered item (wrapping around to flagged items once the end is reached).

Pre-Submit Safety Review:

Clicking 

Finish & Score Check

 when 

unanswered.length > 0 || flagged.length > 0

 opens a calm confirmation modal:

 

"You have 2 flagged questions (#4, #13) and 1 blank (#18). Want to jump back before scoring?"

Each listed item number is a clickable jump button; secondary CTA is 

Score Anyway

.

QA Verification:

Open Unit 3 Form A, answer #1–#3, flag & skip #4, reload the browser tab, and confirm #4 remains flagged and #1–#3 answers persist.

Click 

Finish & Score Check

 and confirm clicking 

#4

 in the confirmation modal jumps straight to item 4.

Confirm 

.check-nav-strip

 does not appear when clicking 

"Print Blank Copy"

.


--------------------------------------------------------------------------------


Module B5: Gentle "Good Stopping Point" Nudge (35-Min Session Timer)

Goal:

 Prevent solo study burnout and wheel-spinning past ~35 minutes without creating ticking-clock anxiety.

Files Touched:

 

index.html

, 

sync.js

, 

styles.css

State Keys:

pa_meta_v1.nudgeMinutes

: 

35

 (default; Mentor View setting allows 

30 | 35 | 40 | 0

 where 

0

 = Off).

sessionStorage

 key 

pa_nudge_shown_<profileId>_<YYYY-MM-DD>

: 

"1"

 once dismissed so the banner shows at most once per sister per day.

Active-Time Counting Rules:

Track active seconds in memory (

activeSeconds

) using a 15-second heartbeat interval (

setInterval(..., 15000)

).

Pause automatically

 whenever 

document.hidden === true

 OR idle (no pointer/keyboard event for 

> 3

 minutes). Switching profiles resets the active-session counter for the newly selected sister.

Zero Visible Countdown:

 Do 

not

 show a ticking clock anywhere in the UI.

Defer During Assessments:

 If the sister is actively inside a Form A Practice Check when the threshold hits, wait until she lands on the Form A score summary screen before displaying the banner.

UI & Copy:

Calm dismissible bar at the top of the workspace (

.session-nudge-banner

, 

--tint-teal

 background, 

--accent-teal

 left border, 

.no-print

):

"Solid 35-minute session — finish this problem and call it a day."

Buttons: 

Wrapping Up

 (returns to Today's Session summary and dismisses) and 

Keep Going

 (dismisses quietly for the rest of today).

QA Verification:

Temporarily set 

nudgeMinutes = 1

 (or trigger via DevTools test hook 

window.__testTriggerNudge()

), verify banner does not fire during active Form A, fires cleanly after submission, and stays dismissed after clicking 

Keep Going

.


--------------------------------------------------------------------------------


Module B6: Confidence-Builder Q1 in the Daily Warm-Up

Goal:

 Start every solo session with an effortless win to lower math anxiety before hitting spiral review or new content.

Files Touched:

 

index.html

 (Warm-Up queue builder)

Selection Logic (

buildDailyWarmupQueue(profile)

):

Slot 1 (Confidence Builder — Guaranteed Win):

Filter 

Engine.SKILL_ORDER

 for skills where 

profile.skills[s].status === "mastered"

 AND (

rollingAccuracy >= 0.90

 OR 

leitnerBox >= 3

).

If one or more qualify, deterministically pick one using today's date + profileId seed (

Engine.createRng(profileId + ":" + todayISO + ":q1")

) — preferring skills from the 

most recently mastered unit

 so it feels relevant rather than babyish.

Early-Week Fallback (0 mastered skills yet):

 Pick from skills with 

correct >= 2

 and accuracy 

>= 0.75

; if Day 1 with zero history, generate a clean 

U0.S1

 or 

U1.S1

 entry-tier item.

Generate Q1 with 

{ seed, mode: "practice", variant: "tier1_clean" }

 (if supported by the skill, else default practice seed).

Slots 2–5 (Targeted Spiral Review):

Fill normally from due Leitner skills, recent error-tagged skills, and current-unit prerequisites, ensuring Slot 2–5 do not repeat Slot 1's exact 

promptLatex

.

Zero Stigmatizing Labels:

 Never label Q1 as 

"Easy Question"

 or 

"Confidence Builder"

 in the UI — just show normal 

Warm-Up 1 of 5

.

QA Verification:

Test with a brand-new profile (0 reps), a mid-course profile (Unit 1–2 mastered, Unit 3 practicing), and a late-course profile; confirm Q1 always generates validly with zero duplicates in Q2–Q5.


--------------------------------------------------------------------------------


Section 2: Three High-Leverage Learning Upgrades

Module B7: Live "Step-by-Step Line Checker" (Powered by 

engine.js

)

Goal:

 Catch sign drops and illegal algebra moves on the exact intermediate line where they happen—delivering live-tutor feedback offline with zero backend or AI.

Files Touched:

 

engine.js

, 

index.html

, 

styles.css

, 

test-engine.js

Availability Scope:

Desktop Practice Mode (

index.html

) only, on 

Units 3, 4, 5, and 7

 where 

problem.answer.type

 is in 

["expression", "equation", "inequality", "compound_inequality"]

 (excluding 

U3.S5

 translation, 

U4.S6

 word-scaffold setup, 

U5.S5

 translation, and 

U7.S3

/

U7.S5

).

Strictly hidden/disabled

 on Form A Practice Checks and all Tests.

Collapsed by default behind a calm toggle button beside the answer box: 

"Show Step-by-Step Scratchpad"

 (remembers open/closed preference per sister in 

pa_meta_v1.scratchpadOpen

).

New Public Method in 

engine.js

:

// Added to window.Engine
checkIntermediateStep(problem, currentLineRaw, prevLineRaw) {
  // Returns:
  // {
  //   status: "valid" | "unchanged" | "final" | "changed" | "invalid",
  //   latex: "<rendered KaTeX of currentLineRaw>",
  //   message: "<short plain-English status>",
  //   counterexample: null | { substitutionLatex, expectedLatex, userLatex, plainText }
  // }
}


javascript

Exact Mathematical Equivalence Rules by Problem Type:

expression

 (U3.S2, U3.S3, U3.S4, U7.S1, U7.S2):

Parse 

currentLineRaw

 into canonical algebraic form (

LinearExpr

 or multivariate 

Monomial

 / polynomial AST).

First run 

Engine.grade(problem, currentLineRaw)

: if 

status === "correct"

, return 

{ status: "final", message: "That's fully simplified — ready to submit!" }

.

Otherwise check raw algebraic equivalence against 

problem.answer.canonical

 (ignoring simplification requirements such as uncombined like terms or unfactored form).

If equivalent to canonical AND syntactically identical to 

prevLineRaw

 after whitespace normalization → 

"unchanged"

.

If equivalent to canonical → 

"valid"

 (

"Still equivalent — keep going"

).

If NOT equivalent → 

"changed"

 (

"Wait — something changed on this line"

) + optional 

Engine.buildCounterexample()

 witness if Module B3 is installed.

equation

 (U4.S1–U4.S4):

Require an 

=

 sign in intermediate lines (if bare value entered and 

Engine.grade()

 is 

"correct"

, return 

"final"

).

Parse 

currentLineRaw

 as 

LHS = RHS

, then form 

diff(x) = LHS - RHS

 as a 

LinearExpr

 in the problem's variable.

Unique-solution equations

 (true root 

r \in \mathbb{Q}

): 

currentLine

 is equivalent iff 

diff

 has non-zero variable coefficient 

a \neq 0

 AND 

diff.substitute(r).equals(0)

. (This cleanly accepts 

5x - 3 = 2x + 9

 → 

3x - 3 = 9

 → 

3x = 12

 → 

x = 4

 AND accepts fraction-clearing steps like 

4x - 24 = 3x + 6

!)

Identity equations (

INFINITE

):

 

currentLine

 is equivalent iff 

diff

 simplifies identically to 

0

 (

0 = 0

, 

3x + 5 = 3x + 5

, 

5 = 5

).

Contradiction equations (

NO_SOLUTION

):

 

currentLine

 is equivalent iff 

diff

 has zero variable coefficient AND non-zero constant (

3 = -5

, 

0 = 8

).

Literal equations (

U4.S5

, 

U8.S4

 rearrange):

 Verify 

LHS - RHS

 evaluates to 

0

 on the same 5 deterministic prime-rational tuples where the original equation holds (solving for the target variable on each tuple).

inequality

 (U5.S2, U5.S3):

Parse 

LHS <op> RHS

 (

<, <=, >, >=

). Solve 

currentLine

 into canonical 

{ var, op, boundary: Fraction }

 using exact 

LinearExpr

 isolation (flipping 

op

 when dividing by negative).

Equivalent iff 

{ var, op, boundary }

 matches 

problem.answer

 identically (catches forgotten sign flips the instant a student divides by 

-4

 without flipping 

<=

 to 

>=

!).

Compound inequalities (

U5.S4

): verify canonical 

{ low, high }

 (AND) or sorted clause pair (OR) matches 

problem.answer

.

UI & UX Details (

index.html

 & 

styles.css

):

Line 0 displays the locked original problem (

problem.promptLatex

) in muted reference styling.

Below Line 0, an active input row with live KaTeX preview renders on typing; pressing 

Enter

 evaluates the line via 

Engine.checkIntermediateStep()

:

Teal dot (

--accent-teal

) + checkmark:

 Equivalent step — locks the line as a clean KaTeX row and spawns the next input line automatically.

Amber dot (

--accent-amber

) + warning badge:

 

"Wait — something changed on this line"

 — keeps the line editable right in place so she can fix the sign immediately (never deletes her typing; never penalizes streak or Leitner box).

Teal Final Pill:

 

"Looks done!"

 + 1-click 

"Copy to Final Answer & Submit"

 button.

Cap scratchpad at 10 lines max; include a tiny 

Clear Scratchpad

 button and a 

Pin This Step

 link that copies the broken line into 

userAns

 if she wants to ask about it on Sunday.

QA Verification (

test-engine.js

 + Browser):

Fuzz-test 200 multi-step problems across U3, U4, U5, U7 by feeding every intermediate step in 

problem.steps[]

 into 

Engine.checkIntermediateStep()

 — assert 

100%

 return 

"valid"

 or 

"final"

.

Inject 10 deliberate sign-flip / constant-drop bugs (including dividing an inequality by 

-3

 without flipping 

<

 to 

>

) — assert 

100%

 return 

"changed"

.


--------------------------------------------------------------------------------


Module B8: "Check (Guessing)" Button + Extra-Rep Rotation Rule

Goal:

 Distinguish genuine fluency from lucky guesses so mastery bars reflect real confidence without punishing honesty.

Files Touched:

 

index.html

, 

drill.html

, 

sync.js

, 

styles.css

State Schema Extension (Backwards-Compatible):

Inside 

pa_profile_<id>_v1.skills[skillId]

, add optional 

guessedCorrect: 0

 (number). Zero change to 

PA2-...

 binary encoding.

UI & Behavior Specification:

Place a quiet secondary button immediately beside the primary 

Check

 button in Practice Mode (

index.html

) and non-sprint Drills (

drill.html

, hidden during 60-sec timed sprints):

Primary CTA: 

Check

 (

Enter

)

Secondary Ghost Button: 

Check (Guessing)

 (

Shift+Enter

, muted border, calm tooltip: 

"Use this if you aren't sure — we'll explain why it works either way."

)

Outcome Matrix:

Result

Primary 

Check

Secondary 

Check (Guessing)

correct

Normal streak 

+1

, rolling window 

push(true)

, Leitner box advances, normal mastery check.

Celebrate gently

 (Teal-tinted banner: 

"Nice instinct — you got it right!"

). Immediately auto-expand a 1-line 

"Here's why that worked:"

 confirmation (last step annotation or 

hints[1]

). Increment 

reps

 & 

guessedCorrect

, 

do NOT increment 

streak

 or advance 

leitnerBox

, and schedule 

1 fresh twin rep

 (

Engine.generateTwin(problem)

) into the local session queue 2–3 problems later.

needs_simplify

Normal soft prompt.

Normal soft prompt (keeps guessing flag cleared for retry).

incorrect

Standard diagnostic feedback + streak reset.

Supportive framing (

"Good call flagging that — here's the first move:"

) + automatically reveals 

problem.hints[0]

 without requiring a separate click. Still records misconception tag normally.

QA Verification:

Answer a 

U4.S2

 problem correctly using 

Check (Guessing)

 at streak 

4

; confirm streak remains 

4

, confirmation explanation appears immediately, and a fresh twin of 

U4.S2

 appears within the next 3 problems.

Verify 

Check (Guessing)

 is hidden during 60-second timed sprints and Form A Practice Checks.


--------------------------------------------------------------------------------


Module B9: Student-Facing "My Top 2 Watch-Outs" Pre-Test Card

Goal:

 Put a sister's own misconception data in her hands right before a Form A Practice Check so she actively guards against her top two habits.

Files Touched:

 

index.html

, 

lessons-data.js

 (or small 

WATCHOUT_COPY

 dictionary inside 

lessons-data.js

), 

styles.css

Data Source:

 Aggregates 

profile.skills[s].errors

 across all sub-skills belonging to the target 

unit

 (e.g., 

U3.S1

–

U3.S5

), sorts tags descending by count, and picks the top 2 tags with 

count >= 1

.

Fallback (0 or 1 logged error in the unit):

 Fill remaining slot(s) from that unit's 2 default "Unit Boss Watch-Outs" so the card is always helpful even on a first run.

Plain-English Watch-Out Translation Dictionary (Canonical 

03

 Tags):

 

Add 

window.LessonsData.WATCHOUT_LABELS

 mapping machine tags to calm, concrete 1-sentence student reminders (include a clean fallback 

tag.replace(/_/g, " ")

 for any unmapped tag):

Unit 0:

fact_cluster_miss

: 

"Slow down on 6s, 7s, 8s, 9s, and 12s — double-check by splitting into a friendlier fact."

fake_prime

: 

"Check digit sums for 3 and test 7 on sneaky numbers like 51, 57, 87, and 91 before calling a number prime."

composite_leaf_unsplit

: 

"Keep branching factor trees until every leaf is prime — don't stop at 4, 6, 8, or 9."

gcf_lcm_inversion

: 

"GCF is smaller (fits inside both numbers); LCM is larger (both numbers count up into it)."

Unit 1:

double_neg_add_trap

: 

"Two negatives added together stay negative (

-7 - 4 = -11

); only multiplying/dividing two negatives turns positive."

sub_neg_sign_miss

: 

"Subtracting a negative flips to addition: 

a - (-b) = a + b

."

neg_base_paren_trap

: 

"Check parentheses on exponents: 

(-3)^2 = 9

, but 

-3^2 = -9

."

zero_div_swap

: 

"Zero on top equals 

0

; zero on the bottom is Undefined."

left_to_right_gems

: 

"Finish Grouping and Multiplication/Division before adding or subtracting from left to right."

Unit 2:

add_denominators_across

: 

"Never add denominators — get a common denominator first, then combine only the numerators."

lcd_numerator_unscaled

: 

"When you scale a denominator to the LCD, multiply the top by that exact same factor."

forgot_reciprocal

: 

"To divide fractions, flip the second fraction (Keep–Change–Flip) before multiplying."

cross_cancel_on_div

: 

"Flip the second fraction first — never cross-cancel while a division sign is still there."

unreduced_fraction

: 

"Always check if numerator and denominator share a common factor before submitting."

Unit 3:

bare_neg_substitution

: 

"Wrap negative values in parentheses every time you plug them in, especially before squaring."

forced_closure

: 

"Stop when terms don't match: 

3x + 5

 cannot combine into 

8x

."

pre_distributive_add

: 

"Watch the STOP wall: multiply into parentheses before adding or subtracting a number sitting in front."

partial_distribution_sign

: 

"Keep the minus sign glued to the outside multiplier and multiply it into every term inside."

partial_distribution_dropped

: 

"Multiply the outside number into the second term inside parentheses, not just the first."

subtraction_reversal

: 

"'7 less than 

n

' flips the order to 

n - 7

, not 

7 - n

."

Unit 4:

same_side_sign_flip

: 

"Combine like terms on the same side as-is; only use opposite operations when crossing the equals sign."

forgot_scale_constant

: 

"When clearing fractions by multiplying by the LCD, multiply standalone whole numbers too."

zero_solution_as_none

: 

"

3x = 0

 has the real answer 

x = 0

 — it is NOT 'No Solution'."

literal_partial_divide

: 

"When dividing both sides of a formula by 

B

, divide every term on the other side by 

B

."

inverted_final_division

: 

"In 

ax = b

, divide both sides by the coefficient 

a

 attached to 

x

, not the other way around."

Unit 5:

arrow_tip_shading

: 

"If the variable is on the right (

-4 \ge x

), rewrite it variable-first (

x \le -4

) before shading."

forgot_sign_flip

: 

"Flip the inequality symbol whenever you multiply or divide both sides by a negative number."

phantom_sign_flip

: 

"Only flip when dividing/multiplying by a negative — a negative answer alone does NOT flip the sign."

compound_half_flip

: 

"In a 3-part compound inequality, apply every step to all three parts and flip both signs if dividing by a negative."

at_most_gt_swap

: 

"'At most' means 

\le

 (ceiling); 'at least' means 

\ge

 (floor)."

Unit 6:

unprotected_binomial_cross

: 

"Wrap binomials like 

(x + 3)

 in parentheses before cross-multiplying a proportion."

upside_down_conversion

: 

"Set conversion fractions so the old unit sits opposite itself (top vs. bottom) and cancels cleanly."

wrong_percent_denom

: 

"Percent change always divides by the ORIGINAL (starting) amount, not the new amount."

reverse_percent_addback

: 

"Don't add 20% back onto a sale price — set up 

0.80p = \text{sale}

 and divide by 

0.80

."

Unit 7:

mul_exponents_on_product

: 

"Same base multiplied → ADD exponents (

x^3 \cdot x^4 = x^7

); power to a power → MULTIPLY (

(x^3)^4 = x^{12}

)."

dropped_coeff_power

: 

"Raise the front number to the outside power too: 

(3x^2)^2 = 9x^4

, not 

3x^4

."

neg_exp_as_neg_number

: 

"A negative exponent flips to a fraction (

2^{-3} = \frac{1}{8}

); it does NOT make the answer negative."

zero_exp_as_zero

: 

"Anything non-zero to the 0 power equals 

1

, not 

0

 (and watch 

5x^0 = 5

 vs. 

(5x)^0 = 1

)."

incomplete_square_extract

: 

"Check the number left inside 

\sqrt{\phantom{x}}

 — if 4, 9, 16, or 25 still divides it, keep pulling squares out."

renorm_exp_wrong_direction

: 

"In scientific notation, shrinking the front number by 10 makes the exponent go UP by 1 (and vice versa)."

Unit 8:

slope_inverted_run_over_rise

: 

"Slope is Rise over Run (

\frac{y_2 - y_1}{x_2 - x_1}

) — keep 

y

-values on top."

slope_mismatched_order

: 

"Subtract coordinates in the same direction top and bottom, and watch double negatives."

horiz_vert_swap

: 

"

y = c

 is horizontal (slope 

0

); 

x = c

 is vertical (undefined slope)."

unit_step_table_assumption

: 

"Check how much 

x

 jumps in a table — don't assume 

\Delta x = 1

 before finding slope."

slope_intercept_swap

: 

"In 

y = mx + b

, 

m

 is the rate per unit and 

b

 is the starting value at 

x = 0

."

Unit 9:

stopped_at_x_not_angle

: 

"Re-read whether the question asks for 

x

 or for the actual angle measure."

diameter_used_as_radius

: 

"Check if a circle gives diameter 

d

 — cut it in half (

r = d \div 2

) before using 

\pi r^2

."

pyth_always_add_hypotenuse

: 

"Find the side across from the 

90^\circ

 corner first — if you already have 

c

, subtract (

c^2 - a^2

)."

pyth_forgot_sqrt

: 

"Don't stop at 

c^2

 — take the square root at the end to find the side length."

unsorted_median

: 

"Always sort the data list from smallest to largest before picking the median."

UI & Lifecycle:

Displays as a clean modal/interstitial card right before Form A begins:

Heading: 

"Quick Heads-Up Before You Start"

Subhead: 

"Based on your recent Unit {N} practice, watch out for these 2 habits:"

Two tinted 

.watchout-item

 rows (

--tint-amber

 border-left) rendered with 

renderRichText()

 (currency-safe KaTeX).

Single primary button: 

"Got It — Start Practice Check"

 (unmounts the card completely so it cannot act as an open-book reference during Form A).

QA Verification:

Log 3 

pre_distributive_add

 errors and 2 

partial_distribution_sign

 errors in Unit 3, launch Unit 3 Form A, confirm those exact 2 plain-English reminders render with clean KaTeX and vanish once Form A begins.

Launch Unit 6 Form A with 0 logged errors, confirm fallback Unit 6 Boss Watch-Outs render cleanly.


--------------------------------------------------------------------------------


Section 3: Four Mentor & Print Tools

Module B10: Screen-Share "Call Pen" (

<canvas>

 Overlay on 

?review=...

)

Goal:

 Let the remote mentor circle negative signs, draw distribution arcs, and cross out factors directly over a reconstructed pinned problem during weekly screen-share calls without switching to a separate whiteboard app.

Files Touched:

 

index.html

, 

styles.css

State Keys:

 None (ephemeral in-memory stroke stack; auto-clears on overlay close or Twin Problem load).

Technical Specification:

Mount 

<canvas class="call-pen-canvas">

 inside the 

.review-overlay-card

 container (

position: absolute; inset: 0; z-index: 20;

).

Pointer Passthrough Toggle:

When Call Pen is 

OFF

 (default on overlay open): 

pointer-events: none

 so all underlying buttons (

Reveal Step-by-Step

, 

Generate Twin

, 

Close

) work normally.

When Call Pen is 

ON

: 

pointer-events: auto; cursor: crosshair; touch-action: none;

 captures Pointer Events (

pointerdown

, 

pointermove

, 

pointerup

, 

pointercancel

) so both mouse and stylus/touchpad draw smoothly.

High-DPI Crispness:

 Size canvas backing store via 

ResizeObserver

 on 

.review-overlay-card

: 

canvas.width = rect.width * dpr

, 

canvas.height = rect.height * dpr

, 

ctx.scale(dpr, dpr)

. Replay stroke array on resize so drawings never stretch or vanish when toggling 

Reveal Step-by-Step

.

Compact Floating Pen Bar (

.call-pen-toolbar

, 

z-index: 30

, 

.no-print

):

Toggle: 

Call Pen

 (active Indigo state)

3 semantic ink swatches (resolved from live 

getComputedStyle(document.documentElement)

 so ink stays crisp in both Light and Dark Mode):

Crimson (

--accent-crimson

) — circle traps/negatives

Indigo (

--accent-indigo

) — distribution arcs / variables

Teal (

--accent-teal

) — checkmarks / simplifications

Eraser

 (

globalCompositeOperation = "destination-out"

, 

lineWidth = 18

)

Undo

 (pops last stroke object and redraws; bound to 

Ctrl+Z

 while overlay is open)

Clear

 (empties stroke stack)

QA Verification:

Open 

?review=U3.S3:84729&ans=-6x-12

, turn Call Pen ON, draw distribution arcs in Crimson and Indigo, click 

Reveal Step-by-Step

 (turn Pen OFF first), verify strokes stay sharp and aligned, test 

Undo

 and 

Clear

, then click 

Generate Twin

 and confirm canvas resets cleanly.


--------------------------------------------------------------------------------


Module B11: Auto-Generated 15-Minute Check-In Agenda

Goal:

 Turn raw profile telemetry into a calm, repeatable 15-minute video-call script inside PIN-locked Mentor View—always opening with two specific wins.

Files Touched:

 

index.html

, 

sync.js

, 

styles.css

Location:

 Inside PIN-locked 

Mentor View

 (

index.html

), switchable per sister (

sisterA

 / 

sisterB

), with 

Copy Text Agenda

 (clipboard) and 

Print Call Sheet

 buttons.

Deterministic 4-Part Agenda Generator (

buildCheckInAgenda(profile, meta)

):

1. Open With 2 Concrete Wins (2 min):

Auto-picks the top 2 verifiable highlights from the last 7 days (falling back cleanly to lifetime highlights):

Newly mastered sub-skill(s) (e.g., 

"Mastered U3.S3 (Distributing Negatives)"

)

Active study consistency (e.g., 

"Showed up 4 days this week"

)

Highest recent Form A Practice Check score (e.g., 

"Scored 18/20 on Unit 2 Practice Check"

)

Longest current streak or total reps milestone (e.g., 

"Completed 45 practice reps this week"

)

2. Top Habit to Spot-Check (3 min):

Pulls the #1 misconception tag across active/recent units (

errors

 map), displays its count and plain-English description (reusing Module B9's dictionary if installed), and includes a 1-click 

"Launch Live Example"

 button that opens a fresh seeded problem for that exact skill inside the Check-In Review Overlay (with Call Pen ready if Module B10 is installed).

3. Pinned Questions Walkthrough (7 min):

Lists all unresolved items from 

profile.pins[]

 (oldest or newest first toggle) showing:

Skill badge (

U3.S3

), saved attempt (

-6x - 12

), optional 1-line sister note (Module B2), 

Open in Review

 button, and 

Mark Resolved

 checkbox (

pin.resolved = true

 saved to 

pa_profile_<id>_v1

).

If 0 unresolved pins: displays 

"No pinned questions this week — use this time for a 2-problem live check on her active skill."

4. Next Week's Target (3 min):

Recommends the next 2–3 unmastered sub-skills in 

Engine.SKILL_ORDER

 (or flags an upcoming Form A Practice Check / Cumulative Check-In if all skills in the current unit are mastered).

Editable 1-line 

weeklyGoal

 input bound directly to 

pa_meta_v1.profiles[profileId].weeklyGoal

.

Print / Copy Hygiene:

Copy Text Agenda

 outputs clean plain-text Markdown bullets ready to paste into notes or text to Dad.

Print Call Sheet

 prints on 1 Portrait page in pure 

#000000

 on 

#ffffff

, stripping buttons via 

.no-print

.

QA Verification:

Unlock Mentor View, verify all 4 sections render accurately for both a brand-new profile (graceful fallbacks) and a heavily populated profile with pins and errors.

Mark a pin resolved and reload; confirm it no longer appears in the unresolved walkthrough list.


--------------------------------------------------------------------------------


Module B12: Printable 1-Page Wall Roadmap (Units 0–9 Visual Map)

Goal:

 Give each sister a tangible 1-page physical finish-line map to print on Day 1, tape beside the Windows PC, and highlight with a marker as units wrap.

Files Touched:

 

index.html

, 

styles.css

Access Points:

 

"Print Wall Roadmap"

 button inside the desktop sidebar footer (unlocked for students) and inside Mentor View.

Print Options Dialog (Tiny 2-Choice Toggle Before 

window.print()

):

Blank Map (Day 1 Print):

 Prints all boxes empty for hand-highlighting.

With Current Progress:

 Pre-checks mastered sub-skills and completed unit checks from 

pa_profile_<activeId>_v1

.

Exact 1-Page Layout (

@page { size: letter landscape; margin: 0.45in; }

):

Uses a dedicated 

.print-roadmap-sheet

 container rendered only during roadmap print (hidden on screen; hides main app UI during print via 

body.printing-roadmap

).

Header Strip:

 

[Sister Name]'s Prealgebra Roadmap

 | 

Start Date: ________

 | 

Target Finish: ________

Stepping-Stone Grid (3 Clean Rows Connected by Inline SVG Arrows):

Row 1 (Foundations):

Unit 0: Fluency Skill Check

 (

U0.S1

–

U0.S4

)

Unit 1: Signed Numbers & GEMS

 (

U1.S1

–

U1.S5

)

Unit 2: Rational Numbers

 (

U2.S1

–

U2.S5

)

Unit 3: Algebraic Expressions

 (

U3.S1

–

U3.S5

)

Milestone Badge:

 

★ Check-In 1 (Units 1–3)

Row 2 (Core Algebra Bridge):

Unit 4: Linear Equations

 (

U4.S1

–

U4.S6

)

Unit 5: Linear Inequalities

 (

U5.S1

–

U5.S5

)

Unit 6: Ratios, Proportions & %

 (

U6.S1

–

U6.S5

)

Milestone Badge:

 

★ Check-In 2 (Units 4–6)

Row 3 (Functions, Geometry & Finish):

Unit 7: Exponents, Roots & Sci. Notation

 (

U7.S1

–

U7.S5

)

Unit 8: Coordinate Plane & Linear Models

 (

U8.S1

–

U8.S6

)

Unit 9: Formula Geometry & Data

 (

U9.S1

–

U9.S5

)

Milestone Badge:

 

★ Check-In 3 (Units 7–9)

 → 

🏆 Algebra I Readiness Final

Inside Each Unit Card:

Crisp 

#000000

 

1.5px

 border, unit title, compact list of its 4–6 short sub-skill checkboxes (

☐ S1 …

), plus bottom checkboxes: 

☐ Practice Check (A)

 and 

☐ Unit Test (B/C)

.

Print Ink Rules:

Strictly 

#000000

 ink on 

#ffffff

 background (even if triggered while Dark Mode is active), zero heavy solid fills (saves home inkjet toner), 

break-inside: avoid

, guaranteed fit onto 

1 single Letter Landscape page

 at 100% Chrome/Edge print scale.

QA Verification:

Trigger 

Print Wall Roadmap

 in Chrome/Edge Print Preview while Dark Mode is enabled; verify exactly 

1 page

, landscape orientation, zero clipped cards, pure black-on-white ink, and both Blank / Progress modes work cleanly.


--------------------------------------------------------------------------------


Module B13: Final Algebra I Portfolio Sheet (Homeschool Readiness Record)

Goal:

 Generate an official-looking, 1-page printable Algebra I Readiness Record summarizing the 5 Readiness Domains (A–E), Unit 0–9 completion, and placement rubric for Dad's homeschool portfolio.

Files Touched:

 

index.html

, 

sync.js

, 

styles.css

Access Point:

 Inside PIN-locked 

Mentor View

 (

index.html

) under 

"Algebra I Portfolio Record"

.

Score Input & Persistence (

pa_profile_<id>_v1.tests

):

Reads existing 

profile.tests["FINAL-A"]

 / 

profile.tests["FINAL-B"]

 if already saved, and provides a compact Mentor Score Entry form for proctored paper exams (since Forms A & B of the Final are typically printed on paper):

Form taken (

Form A

 | 

Form B

), Completion Date, and 5 numeric domain score inputs locked strictly to 

02b-curriculum-blueprint-units-5-9-and-exams.md

:

Domain A — Number Sense & Rational Fluency (Units 1–2):

 

___ / 6

Domain B — Algebraic Structure (Unit 3):

 

___ / 4

Domain C — Equations, Inequalities & Proportions (Units 4–6):

 

___ / 9

Domain D — Exponents, Radicals & Linear Models (Units 7–8):

 

___ / 7

Domain E — Formula Geometry & Data (Unit 9):

 

___ / 4

Optional 2–3 sentence 

Mentor Summary Note

 (saved in 

profile.tests["FINAL-PORTFOLIO"].mentorNote

).

Automatic Placement Rubric Computation (Locked to 

02b

):

Compute 

overallPct = totalCorrect / 30

 and each domain's percentage (

pctA

, 

pctB

, 

pctC

, 

pctD

, 

pctE

).

Algebra I Ready:

 

overallPct >= 0.80

 (

>= 24/30

) 

AND

 

pctA >= 0.75 && pctB >= 0.75 && pctC >= 0.75 && pctD >= 0.75

.

Conditional Ready (Targeted Drill Prescription):

 (

overallPct >= 0.70 && overallPct < 0.80

) 

OR

 (

overallPct >= 0.80

 with any single Core Domain A–D 

< 0.75

). Auto-lists the specific flagged unit(s) for a 1-week targeted mobile sprint.

Targeted Review & Retake:

 

overallPct < 0.70

 (

< 21/30

). Recommends reviewing flagged domains and administering parallel Form B.

Exact 1-Page Print Layout (

@page { size: letter portrait; margin: 0.6in; }

):

Dedicated 

.print-portfolio-sheet

 container (

body.printing-portfolio

):

Formal Header:

 

High School Prealgebra — Algebra I Readiness Record

, Student Full Name (editable right before print), Completion Date, Active Study Days, Total Practice Reps.

Overall Result & Placement Box:

 Clean bordered summary showing Overall Score (

XX / 30 — XX%

), Placement Status, and any targeted pre-Algebra I drill note.

5-Domain Readiness Table:

 Exact Domains A–E with Units Covered, Score, Percent, and Status (

Strong >= 80%

, 

Proficient 75–79%

, 

Review < 75%

).

Unit Completion Summary (Units 0–9):

 Compact 2-column × 5-row table listing each unit, skills mastered (

e.g., 5/5

), and recorded Unit Test score (if entered).

Mentor Notes & Sign-Off Footer:

 Printed mentor narrative + clean horizontal signature/date lines for 

Mentor

 and 

Parent / Homeschool Administrator

.

QA Verification:

Test all 3 rubric boundary cases: 

(24/30 with all Core A–D >= 75%)

 → 

Algebra I Ready

; 

(25/30 with Domain B = 2/4 = 50%)

 → 

Conditional Ready

 flagging Unit 3; 

(20/30)

 → 

Targeted Review & Retake

.

Print-preview from Dark Mode in Chrome/Edge; confirm pure 

#000000

 ink on 

#ffffff

 paper fitting cleanly onto 

1 single Letter Portrait page

.


--------------------------------------------------------------------------------


Section 4: Copy-Paste Antigravity Cherry-Pick Prompt

Whenever you want to add 1–3 modules from this pack to your live repository, copy this prompt and replace 

[MODULE_IDS]

 with the exact IDs (for example, 

B1, B2, B4

 or 

B10, B11

):

Implement ONLY Module(s) [MODULE_IDS] from `docs/06b-optional-ux-and-mentor-specs.md`.

STRICT GUARDRAILS:
- Read the Global Compatibility Guardrails and the exact module section(s) for [MODULE_IDS] in `docs/06b-optional-ux-and-mentor-specs.md`.
- Do NOT implement any other modules from `06b`, and do NOT alter `Engine.SKILL_ORDER`, the 35-byte `PA2-...` Sync Code bit format, `RawLog` A1:L1 column order, or existing passing `test-engine.js` / `test-lessons.js` invariants.
- Keep all styling on existing CSS variables in `styles.css` (Light Mode default, Dark Mode contrast, pure black-on-white `@media print`, uniform 18x18 stroke SVG icons, zero classroom jargon).
- Bump `CACHE_NAME` in `service-worker.js` when finished so installed PWAs detect the update.
- Run the exact QA Verification checks listed under [MODULE_IDS] (plus `node test-engine.js` if `engine.js` was touched) before stopping.

Start with a brief implementation plan listing the exact files you will modify.


text