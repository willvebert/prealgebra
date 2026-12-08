# Interactive Elements & Guided Micro-Lab Specification (`02c-interactive-widgets-spec.md`)

**Target Deliverable:** Modular GitHub Pages Desktop Study Desk (`index.html` + `widgets.js` + `lessons-data.js` + `engine.js` + `styles.css`, cached offline via `service-worker.js`)  
**Design Standard:** Mature, calm high-school self-study (Desmos / Illustrative Mathematics clarity — tactile, mathematically honest, zero childish gamification, zero teacher jargon, written for a struggling math student working independently without a tutor beside her).  
**Technical Budget:** Pure vanilla ES6 JavaScript + inline SVG + local offline KaTeX (`assets/katex/`). Zero external libraries (no D3, Chart.js, GSAP, React, or Canvas frameworks). Target footprint: **3–6 KB per micro-lab (~80 KB total unminified)** so initial PWA caching stays fast on Windows PCs and mobile devices.

---

## 1. Core UX & Pedagogical Principles (Apply Globally)

1. **One Concept per Micro-Lab (No Nested Tabs or Cockpit Overload):**
   - Never cram 2–3 unrelated tabs, 4 preset pills, toggles, and multi-panel dashboards into one widget shell.
   - Split multi-concept units into focused, single-purpose **Guided Micro-Labs** (`U0.M1`, `U0.M2`, etc.) embedded directly inside the exact sub-skill lesson they teach.
2. **Plain-English Goal + Numbered Mission Box (Above Every Visual):**
   - Every micro-lab opens with a **1-sentence plain-English goal** (e.g., *"See why subtracting a negative moves you right"*) and a compact **Try This (Step 1 of 3)** mission bar directly above the SVG stage.
   - A soft indigo pulse (`data-next-action="true"`) subtly highlights the exact button, tile, or stepper to click next so a hesitant student never freezes staring at the screen.
3. **Explicit "What Just Happened?" Takeaway Strip:**
   - Every time an animation finishes or a step locks in, display a clear 1-sentence plain-English takeaway right next to the KaTeX math (e.g., *"Flipping $-4$ turned subtraction into moving 4 steps right: $3 - (-4) = 7$"*).
   - Never leave a student to guess what rule they were supposed to notice.
4. **"Try Your Own Numbers" Stays Tucked Away Until Needed:**
   - Every micro-lab opens on **Mission 1** (never a blank canvas). Secondary missions (1–2 more targeted traps) sit cleanly as `"Next Example →"` once the current mission finishes.
   - Free Explore (**"Try Your Own Numbers"**) lives inside a collapsed footer toggle so it never clutters first-time learning.
5. **Click-First Controls (Optional Dragging, Never Mandatory):**
   - Laptop trackpads frustrate struggling learners. Every interaction must work with simple **clicks/taps** (`+` / `-` nudge buttons, tap-to-pair tiles, clickable move chips). Pointer dragging is supported as a bonus where natural (like moving points on a grid), never required.
6. **Guardrailed "Honest Math":**
   - Legal-but-unhelpful moves (like multiplying an equation by `2` instead of `6`, or adding `3` instead of subtracting `3`) execute honestly so students see cause and effect, with a clear **Undo** button.
   - **Anti-Spiral Guardrail:** If a student makes **2 consecutive moves** that make an equation or expression longer/messier, gently display: *"That move was legal, but $x$ is still buried — click **Undo** or **Show a Hint**."*
   - Mathematically illegal moves (canceling across `+`, combining unlike terms, dividing by `0`) never execute; they bounce gently and show a 1-line **numeric counterexample** (e.g., *"Test $x=2$: $3(2)+5=11$, not $8(2)=16$"*).
7. **Zero Teacher Jargon in Student-Facing Labels:**
   - Internal code IDs and docs may reference curriculum concepts, but visible UI titles, buttons, and prompts must use plain everyday English (e.g., *"Shrink Before Multiplying"* instead of *"Pre-Cancellation Sandbox"*; *"Matching Fraction Slices"* instead of *"Partition Grid LCD Aligner"*; *"Mean vs. Median Seesaw"* instead of *"Outlier Balance Fulcrum"*).
8. **Homeschool Self-Rescue Hooks ("Pin for Check-In" & Refresher Drawer):**
   - Every lesson component and micro-lab header includes a subtle **Pin for Check-In** button (`data-pin-skill`, `data-pin-seed`, `data-pin-variant`). Clicking saves `{ skill, seed, userAns, mode, variant, context }` to the active sister's `localStorage` profile, triggers a confirmation toast (*"Saved for this week's check-in"*), and queues a `?review=SKILL:SEED&m=...&v=...` deep-link for the write-only Google Sheet sync.
   - Any component backed by `engine.js` (`inline-check`, `word-scaffold`, Practice Mode) implements the **3-Tier Progressive Hint Ladder** (*Hint 1: First Move* → *Hint 2: Halfway Checkpoint* → *Full Solution* with automatic twin-problem replacement) and surfaces a 1-click **"Need a quick refresher?"** link after 3 consecutive misses.
9. **Synchronous Offline KaTeX, Light/Dark CSS Tokens & Print Hygiene:**
   - All dynamic math readouts render via `renderMath(el, latex, displayMode = false)` calling synchronous `katex.render()`. Never leave raw `$...$` strings in the DOM.
   - All inline SVGs style strokes, fills, text, and backgrounds exclusively with **CSS custom properties** from `styles.css` (`--svg-bg`, `--svg-axis`, `--svg-grid`, `--svg-text`, `--accent-teal`, `--accent-crimson`, `--accent-indigo`, `--accent-amber`) so both the **light-mode default** and **warm-charcoal dark mode** keep high contrast.
   - Pair every semantic color with a shape or text label (never color alone):
     - Valid / Match / Prime / Positive: Teal (`--accent-teal`) + checkmark/circle badge
     - Negative / Flip / Trap / Illegal: Crimson (`--accent-crimson`) + minus/warning badge
     - Active Step / Variable / Highlight: Indigo (`--accent-indigo`) + soft pulse ring
     - Keep Going / Caution / Constant Wall: Amber (`--accent-amber`) + outline badge
   - Interactive controls, mission bars, and pin buttons carry `.no-print`. `@media print` forces pure `#ffffff` paper and `#000000` ink even if dark mode is active, wrapping static worked examples and diagrams in `break-inside: avoid`.
   - Full Windows keyboard parity: `Tab`, `Arrow` keys (discrete step increments), `Enter`/`Space`, and `Ctrl+Z` (Undo).

---

## 2. Shared Component Architecture & Lifecycle Interface

All five reusable lesson components and all **20 Guided Micro-Labs** implement a uniform mounting contract in `widgets.js` so `index.html` and `lessons-data.js` lazy-initialize each lab directly inside the sub-skill section where it is needed:

```js
// Standard Widget Contract (widgets.js)
window.Widgets = {
  // Micro-labs register as "U0.M1", "U0.M2", ..., "U9.M3"
  // Reusable components register as "worked-example", "error-debugger",
  // "word-scaffold", "inline-check", "contrast-card"
  register(id, factoryFn) { /* ... */ },
  mount(id, containerEl, options = {}) {
    // options: { profileId, skillId, onPin(payload), initialMission: 0 }
    // returns { loadMission(index), toggleExplore(open), reset(), undo(), destroy() }
  }
};
```

### Standard Guided Micro-Lab Shell (`<section class="widget-shell micro-lab">`)
Every micro-lab renders inside the exact same predictable 5-part frame so students learn the layout once in Unit 0 and feel at home through Unit 9:

1. **Header Bar:** Plain-English lab title (e.g., *Box Multiplier*), sub-skill badge (`U3.S3`), **Pin for Check-In** icon, **Undo**, and **Reset**.
2. **Goal + Mission Box (`.lab-mission-box`):**
   - 1-sentence **Goal** in warm, plain English.
   - Numbered step instruction (**Step 1 of 3:** *"Click the glowing box to multiply..."*) with progress dots (`● ○ ○`).
3. **Interactive Visual Stage:** Responsive inline `<svg viewBox="0 0 680 300">` paired with click-first action controls directly beneath or beside it.
4. **Live Math + "What Just Happened?" Takeaway Strip (`aria-live="polite"`):**
   - Crisp KaTeX equation readout + 1-sentence plain-English explanation of the move just made.
5. **Calm Footer Bar (`.no-print`):**
   - **"Next Example →"** button (cycles through 2–3 curated missions once ready) and a collapsed **"Try Your Own Numbers"** toggle button for optional free exploration.

---

## 3. Five Reusable Lesson Components (Used Across Units 0–9)

### Component A: "Predict-Before-Reveal" Worked Example (`<div data-component="worked-example">`)
- **Purpose:** Stops passive "Next Step" clicking by pausing before high-trap transitions with a low-stress 2-option prediction. Includes a **Pin for Check-In** icon (`variant: "worked_example"`).
- **Plain-English Prompt Framing:** Always open with *"Before revealing the next line, what should happen first?"*
- **Data Schema:**
```json
{
  "id": "u3-ex2",
  "skill": "U3.S3",
  "promptLatex": "5 - 2(x - 4)",
  "steps": [
    {
      "decision": {
        "question": "Before we reveal Step 1, what must happen first?",
        "options": [
          {
            "label": "Subtract 5 − 2 first",
            "correct": false,
            "feedback": "Not allowed: the 2 is multiplied by (x − 4). Check with x = 6: 5 − 2(2) = 1, not 3(2) = 6."
          },
          {
            "label": "Multiply −2 into both terms inside (x − 4)",
            "correct": true,
            "feedback": "Right — multiplication comes before subtraction, and the minus sign stays glued to the 2."
          }
        ]
      },
      "latex": "5 - 2x + 8",
      "annotation": "Multiply −2 by x (gives −2x) and −2 by −4 (gives +8)."
    },
    {
      "latex": "-2x + 13",
      "annotation": "Combine the plain numbers: 5 + 8 = 13."
    }
  ]
}
```
- **Interaction:** Lines reveal one at a time. When a step has a `decision`, **Next Step** stays locked until the student picks the valid choice; wrong clicks stay open and show the numeric counterexample calmly.

### Component B: "Find the Mistake" Debugger (`<div data-component="error-debugger">`)
- **Purpose:** Implements WWC error analysis using each unit's Misconception Matrix so students catch common traps in someone else's work before making them in their own. Includes a **Pin for Check-In** icon (`variant: "error_debug"`).
- **3-Step Guided Flow:**
  1. **Step 1 — Click the Broken Line:** Shows a 4-line worked solution in KaTeX (`role="radio"` per line) with plain instruction: *"One line below has a math mistake. Click the first line where it went wrong."*
  2. **Step 2 — Pick Why It Broke:** Shows 3 plain-English diagnosis buttons (e.g., *"Forgot to multiply the plain number by 6"* vs. *"Mixed up a minus sign"* vs. *"That line is actually fine"*).
  3. **Step 3 — Prove It with a Number:** Student clicks **"Test with a Number"** (e.g., plug in $x = 2$) to see Original Line $= 11$ vs. Broken Line $= 16$ (**Mismatch!**) side-by-side, followed by the clean fixed step.

### Component C: 4-Step Word-Problem Helper (`<div data-component="word-scaffold">`) — *Desktop Only*
- **Purpose:** Keeps reading and setup separate from solving so students don't feel overwhelmed by a paragraph of text. Includes a **Pin for Check-In** icon (`variant: "word_problem"`).
- **Structure:** Four numbered accordion panels (Steps 3 and 4 unlock once Step 2 passes `engine.js` equivalence checking):
  - **Step 1 — Name What You're Looking For:** Choose or label the variable and its unit (e.g., `m = number of months`).
  - **Step 2 — Write the Math Sentence:** Enter the expression, equation, or inequality (validated structurally via `engine.js` so `45 + 12m = 20 + 17m` and `12m + 45 = 17m + 20` both pass). Includes a 1-click **"Highlight Clue Words"** button that color-codes starting fees, rates, and limit words right in the story.
  - **Step 3 — Solve It:** Free-response box with live KaTeX preview and the **3-Tier Hint Ladder** (*Hint 1: First Move* → *Hint 2: Halfway Check* → *Full Solution*).
  - **Step 4 — Does Your Answer Make Sense?:** Attach the unit label and click a 1-tap check (e.g., *"Plug $m = 5$ back in: does $45 + 12(5) = 20 + 17(5)$?"*).

### Component D: "Try One Yourself" Quick Check (`<div data-component="inline-check">`)
- **Purpose:** Gives 2–3 immediate confidence-building reps directly under a Guided Micro-Lab before moving on.
- **Behavior:** Calls `Engine.generate(skillId, { seed: Date.now() })`. Renders a compact card with Problem (KaTeX) → Answer Input with live KaTeX preview (and Unit-9-only optional `π` / `√` quick-insert buttons) → **Check**, **Hint (1 → 2 → Solution)**, **Pin for Check-In**, and **Try Another** buttons. Enforces exact canonical grading, soft *"Reduce further / Pull out a bigger square"* prompts, twin-problem replacement after viewing Full Solution, and the 3-miss **"Need a quick refresher?"** link.

### Component E: "Numbers vs. Letters" Side-by-Side Card (`<div data-component="contrast-card">`)
- **Purpose:** Stops "letter freeze" in Units 3, 4, 6, and 7 by showing that algebra follows the exact same steps as plain numbers. Includes a **Pin for Check-In** icon (`variant: "contrast_card"`).
- **Behavior:** One **Next Step / Back** button advances both columns together, highlighting the exact same move in indigo across both sides (e.g., Left: solving $2x + 3y = 12$ for $y$; Right: solving $Ax + By = C$ for $y$).

---

## 4. Unit-by-Unit Guided Micro-Labs (Units 0–9 — 20 Single-Task Labs)

Every multi-tab widget from the original design is split into standalone, single-concept micro-labs placed inside the exact sub-skill lesson where the concept is taught.

### Unit 0: Number Fluency (`U0.M1`, `U0.M2`)

#### `U0.M1` — My Slow Facts Grid *(Embedded in `U0.S1`)*
- **Student Goal:** *"Spot the handful of multiplication facts that slow you down so you only practice what you actually need."*
- **Visual Stage:** Clean inline SVG 12×12 grid pulling response-time data from the active sister's Unit 0 Skill Check (or an optional 15-second quick warm-up).
  - `< 2.0s` = Teal (Fast & Automatic), `2.0s–4.0s` = Amber (A Little Slow), `> 4.0s` or missed = Crimson (Focus Here).
- **On-Screen Mission Steps:**
  1. *"Click any red or yellow square on your grid."*
  2. *"Notice its mirror twin lights up too (like $7 \times 8$ and $8 \times 7$) — learning one fixes both."*
- **What Just Happened? Takeaway:** Displays a 1-line mental breakup trick (e.g., *"$7 \times 8$ is just $7 \times 4$ doubled: $28 + 28 = 56$"*) plus a 1-click **"Practice My Slow Facts"** link.

#### `U0.M2` — Factor Tree Builder *(Embedded in `U0.S2` / `U0.S3`)*
- **Student Goal:** *"Break a number all the way down until only prime numbers are left."*
- **Visual Stage:** Interactive SVG factor tree starting from a single composite root.
- **Click-First Simplification:** Clicking any glowing Amber composite node opens two child boxes **plus** a row of small **Quick-Try Divisors** buttons (`÷ 2`, `÷ 3`, `÷ 5`, `÷ 7`) right underneath so a struggling student never stares helplessly at sneaky composites like `91` ($7 \times 13$). Clicking a valid divisor auto-fills the factor pair; typing a pair manually also works.
- **On-Screen Mission Steps:**
  1. *"Click the glowing yellow number to split it into two factors (or tap a Quick-Try divisor)."*
  2. *"Keep splitting every yellow circle until all bottom circles turn green (prime)."*
  3. *"Click **Write with Exponents** to group matching primes together."*
- **Curated Missions:** (1) `72` (multi-branch exponents $2^3 \cdot 3^2$), (2) `108` (prevents stopping at composite `9` or `12`), (3) `91` (sneaky composite $7 \times 13$). Collapsed footer toggle: *"Try Your Own Number (12–144)"*.

---

### Unit 1: Signed Numbers (`U1.M1`, `U1.M2`)

#### `U1.M1` — Distance from Zero Ruler *(Embedded in `U1.S1`)*
- **Student Goal:** *"See why absolute value is always positive — it just measures distance from zero."*
- **Visual Stage:** Simple horizontal SVG number line `[-12, 12]` with a bold `0` anchor and a bracket measuring steps from `0` to the chosen point.
- **Controls:** Simple `-` / `+` nudge buttons and a **"Flip to Opposite Sign"** button (jumps $-6 \leftrightarrow +6$ while keeping the distance bracket `6` unchanged).
- **On-Screen Mission Steps:**
  1. *"Count how many steps $-6$ is from $0$."*
  2. *"Click **Flip Sign** to jump to $+6$ and see that the distance stays $6$."*

#### `U1.M2` — Number Line Mover *(Embedded in `U1.S2`)*
- **Student Goal:** *"Watch which way the arrow moves when you add or subtract negative numbers."*
- **Visual Stage:** Horizontal SVG number line `[-20, 20]` with bold `0` anchor and two clean arrows above the axis. (No cluttered extra overlays.)
- **Click-First Controls:** Three big, clearly labeled pill selectors (**Start**, **Action `+` / `−`**, **Second Number**) and one primary button: **Watch It Move** (which relabels to **Flip & Slide** whenever subtraction is active).
- **Animation & Takeaway:**
  - Step 1 draws Arrow 1 from `0` to `a` (Teal right if positive, Crimson left if negative).
  - On `+`, Arrow 2 slides tail-to-tip from `a` to `a + b`.
  - On `−`, a smooth 450ms animation rotates Arrow 2 $180^\circ$ (flipping color Teal $\leftrightarrow$ Crimson) before sliding tail-to-tip, printing the rewrite right below: *$3 - (-4)$ flips into $3 + 4 = 7$*.
- **On-Screen Mission Steps (Mission 1: `3 - (-4)`):**
  1. *"Look where the first arrow lands ($3$)."*
  2. *"Click **Flip & Slide** to see what subtracting $-4$ does to the arrow's direction."*
  3. *"Read the rewrite strip below to see why subtracting a negative moves you right."*
- **Curated Missions:** (1) `3 - (-4)` (subtracting a negative), (2) `-6 - 4` (moving further left — fixes *"two negatives make a positive"*), (3) `-8 + 3` (opposite directions partially cancel). Collapsed toggle: *"Try Your Own Numbers"*.

---

### Unit 2: Rational Numbers (`U2.M1`, `U2.M2`)

#### `U2.M1` — Matching Fraction Slices *(Embedded in `U2.S2`)*
- **Student Goal:** *"Cut both fraction bars into the same-sized slices so you can add them."*
- **Visual Stage:** Two stacked unit-width SVG fraction bars for $\frac{a}{b}$ and $\frac{c}{d}$ (denominators in `{2, 3, 4, 5, 6, 8, 9, 10, 12}`, $\text{LCD} \le 36$).
- **Click-First Simplification:** Replace the confusing raw `k` slider with a single pulsing **Split Slices (`+`)** button (and `−` back button) that steps cleanly through multiples of the larger denominator (`4 → 8 → 12`), snapping and glowing Teal the moment vertical cut lines line up cleanly on **both** bars.
- **On-Screen Mission Steps (Mission 1: $\frac{2}{3} + \frac{1}{4}$):**
  1. *"Notice the slices don't line up yet — thirds and fourths are different sizes."*
  2. *"Click **Split Slices** until the vertical lines match on **both** bars."*
  3. *"Now read the matching fractions in twelfths and add the top numbers."*
- **Curated Missions:** (1) $\frac{2}{3} + \frac{1}{4}$ (LCD = 12), (2) $\frac{5}{6} - \frac{1}{4}$ (LCD = 12, smaller than $6 \times 4 = 24$), (3) $\frac{3}{8} + \frac{1}{6}$ (LCD = 24). Collapsed toggle: *"Try Your Own Fractions"*.

#### `U2.M2` — Shrink Before Multiplying *(Embedded in `U2.S3`)*
- **Student Goal:** *"Shrink top and bottom numbers before multiplying so the math stays small and easy."*
- **Visual Stage:** Displays a signed fraction problem as large, clickable numerator and denominator tiles.
- **Click-First Controls & Auto-Nudge:** Student clicks one top number and one bottom number. If they share a factor $> 1$, both tiles cross out cleanly, display a `÷ GCF` badge (e.g., `÷ 7`), and swap in the smaller numbers. If the student pauses for 6 seconds without clicking, a gentle hint link offers *"Highlight a pair you can shrink"*.
- **Illegal-Move Guard:** Mission 3 switches the sign to **`+`** ($\frac{2}{3} + \frac{3}{5}$). Clicking the two `3`s shakes gently and displays: *"Stop — you can only shrink across **multiplication** (`×`), never across **`+`** or **`−`**. Check: $\frac{2}{3} + \frac{3}{5} = \frac{19}{15}$, not $\frac{2}{5}$."*
- **On-Screen Mission Steps:**
  1. *"Click one top number and one bottom number that share a common factor."*
  2. *"Repeat if another top/bottom pair can still shrink."*
  3. *"Click **Multiply Straight Across** to see the final reduced answer."*
- **Curated Missions:** (1) $\frac{4}{9} \cdot \frac{3}{8}$ (gentle warm-up), (2) $-\frac{14}{15} \cdot \frac{25}{21}$ (double shrinking with negative sign), (3) $\frac{2}{3} + \frac{3}{5}$ (illegal `+` trap check).

---

### Unit 3: Algebraic Expressions (`U3.M1`, `U3.M2`)

#### `U3.M1` — Group Matching Terms *(Embedded in `U3.S2`)*
- **Student Goal:** *"Keep each minus sign glued to its term, then combine only matching terms."*
- **Visual Stage:** Renders an algebraic expression as clean clickable tiles where the sign is physically locked inside each tile (`[+3x²]`, `[-5x]`, `[+2x²]`, `[+x]`, `[-7]`).
- **Click-First Simplification:** Use **click-to-pair** (click one tile to select it, then click a second tile to combine them; dragging still works optionally).
  - Clicking two matching terms (e.g., `[-5x]` and `[+x]`) animates them merging into `[-4x]` and explains: *"$-5x + 1x = -4x$ (a plain $x$ has a hidden $1$ in front)."*
  - Clicking two unlike terms (e.g., `[+3x²]` and `[-5x]`, or `[3x]` and `[+5]`) bounces them apart calmly with a live test strip: *"Can't combine — different variable parts! Test $x = 2$: $3(2) + 5 = 11$, not $8(2) = 16$."*
- **On-Screen Mission Steps:**
  1. *"Notice every `+` or `−` sign is glued to the term right behind it."*
  2. *"Click two tiles that have the exact same variable and exponent to combine them."*
  3. *"Keep going until no matching pairs are left."*
- **Curated Missions:** (1) `3x + 5 - x + 2` (plain `$x$` + unlike-term test), (2) `3x² - 5x + 2x² + x - 7` (sign-locked multi-degree grouping), (3) `4a - 7b - 6a + 2b` (two-variable grouping).

#### `U3.M2` — Box Multiplier *(Embedded in `U3.S3`)*
- **Student Goal:** *"Multiply the outside number into every term inside the parentheses — and watch minus signs carefully."*
- **Visual Stage:** Interactive split area-model box with the outside multiplier on the left (e.g., `-2`) and the inside terms across the top (`3x` and `-4`).
- **Automatic "STOP Wall" (No Extra Toggle Needed):** On expressions like $5 - 2(3x - 4)$, the lab automatically draws a bold Amber **STOP — Add Last** divider wall separating `5` on the left from the `-2(3x - 4)` multiplication box on the right, preventing the `5 - 2` trap visually without any confusing toggle switch.
- **On-Screen Mission Steps:**
  1. *"Click the first glowing box to multiply the outside number by the first inside term."*
  2. *"Click the second box — watch the sign badge `(−)(−) = +`."*
  3. *"Click **Combine Outside Terms** to bring down the number behind the STOP wall and finish."*
- **Curated Missions:** (1) `-3(2x - 4)` (negative times negative), (2) `-(4x - 7)` (hidden `-1` outside parentheses), (3) `5 - 2(3x - 4)` (STOP wall preceding-constant trap). Collapsed toggle: *"Try Your Own Expression"*.

---

### Unit 4: Linear Equations (`U4.M1`, `U4.M2`)

#### `U4.M1` — Balance Scale *(Embedded in `U4.S1`)*
- **Student Goal:** *"Keep both sides of the scale level while getting one $x$ by itself."*
- **Visual Stage:** Clean SVG balance beam holding labeled `x` blocks and `+1` unit weights on the left and right pans, paired directly with the matching KaTeX equation underneath.
- **Click-First Controls:** Simple action buttons below each side (**Remove `1` from Both Sides**, **Split Both Sides into Equal Groups**), plus an optional **"Try Only One Side"** demo button that visibly tips the beam crooked and warns *"Unbalanced! Whatever you do to one side, do to the other."*
- **On-Screen Mission Steps (Mission 1: `2x + 3 = 11`):**
  1. *"Click **Take 3 away from both sides** to clear the loose unit weights."*
  2. *"Click **Split both sides by 2** to see what a single $x$ weighs."*
- **Curated Missions:** (1) `2x + 3 = 11`, (2) `3x + 2 = x + 10` (remove `x` from both sides).

#### `U4.M2` — Step-by-Step Equation Lab *(Embedded in `U4.S2`, `U4.S4`, `U4.S5`)*
- **Student Goal:** *"Get the target letter alone on one side using one clean move at a time."*
- **Visual Stage:** Crisp KaTeX equation centered on a vertical dashed `=` mirror line, appending each new step cleanly below the last.
- **Click-First Guided Chips (Fixing Blank-Input Freeze):**
  - Instead of confronting a struggling student with a blank text box on load, Guided Mode displays **3–4 clickable Move Chips** tailored to the current line — mixing optimal moves with 1–2 legal-but-unhelpful moves (e.g., on $\frac{2}{3}x - 4 = \frac{1}{2}x + 1$: **`Multiply every term by 2`**, **`Multiply every term by 3`**, **`Multiply every term by 6`**).
  - Clicking **`× 2`** runs honestly ($\frac{4}{3}x - 8 = x + 2$) and prints: *"Half cleared! $\frac{4}{3}$ is still a fraction. Click **Undo** and pick a number both 3 and 2 divide into."*
  - Clicking **`× 6`** flashes Amber brackets around **all four terms** — pulsing the plain integers `-4` and `+1` — animates into $4x - 24 = 3x + 6$, and prints: *"Every term — even plain whole numbers — got multiplied by 6."*
  - **Anti-Spiral Guardrail:** After 2 legal moves that lengthen the equation, show: *"That move was legal, but $x$ is still buried — click **Undo** or **Show a Hint**."*
  - **Custom Move Unlock:** After completing a guided mission (or via the collapsed *"Type My Own Move"* toggle), students can enter any custom operation (`Add`, `Subtract`, `Multiply All`, `Divide All`).
- **On-Screen Mission Steps:**
  1. *"Goal: get $x$ (or $y$) completely alone on one side."*
  2. *"Pick a move chip to apply to **both** sides. Watch every term update."*
  3. *"If the equation gets messier, click **Undo** and try a different move."*
- **Curated Missions:** (1) `5x - 3 = 2x + 9` (variables on both sides), (2) `(2/3)x - 4 = (1/2)x + 1` (clearing fractions with whole-number bracket highlight), (3) `Ax + By = C` solve for `y` (paired side-by-side with `2x + 3y = 12` so letter steps match number steps).

---

### Unit 5: Linear Inequalities (`U5.M1`, `U5.M2`)

#### `U5.M1` — Why the Sign Flips *(Embedded in `U5.S2`)*
- **Student Goal:** *"See exactly when an inequality sign flips — and when it stays put."*
- **Visual Stage:** Clean SVG number line `[-12, 12]` with a vertical dashed mirror line at `0`.
- **Two-Click Direct Contrast (Fixes Phantom-Flip Confusion):**
  - **Mission 1 (`2 < 5`):** Single pulsing button **Multiply Both Sides by −1**. Triggers a 500ms mirror reflection across `0` showing `2` and `5` trade left/right order (`-2` is now *right* of `-5`), flipping `<` to `>` mid-animation. Takeaway: *"Multiplying by a negative mirrors the number line across zero, so bigger and smaller trade places."*
  - **Mission 2 (Side-by-Side Comparison):** Displays two buttons right next to each other:
    - **Case A: `3x < -12` → Click `Divide by +3`** (No reflection across zero; arrow stays `<` → `x < -4`. Takeaway: *"The −12 on the right is negative, NOT the +3 you divided by — no flip!"*)
    - **Case B: `-3x < 12` → Click `Divide by -3`** (Mirror reflection flashes; `<` flips to `>` → `x > -4`. Takeaway: *"You divided by a negative (−3), so the sign flips!"*)
- **On-Screen Mission Steps:**
  1. *"Click **Multiply by −1** and watch $2$ and $5$ trade sides across zero."*
  2. *"Next, compare dividing by $+3$ vs. dividing by $-3$ to see why only dividing by a negative flips the sign."*

#### `U5.M2` — Overlap vs. Either (AND / OR) *(Embedded in `U5.S4`)*
- **Student Goal:** *"See the difference between **AND** (must satisfy both) and **OR** (either one counts)."*
- **Visual Stage:** Three stacked SVG number lines: **Rule A** (top), **Rule B** (middle), and **Combined Answer** (bottom).
- **Click-First Controls:** Two big toggle buttons (**AND — Overlap Only** vs. **OR — Either Track**), plus clickable endpoint circles to toggle Open `○` (`<`, `>`) vs. Closed `●` (`≤`, `≥`) with live KaTeX sync.
- **On-Screen Mission Steps:**
  1. *"Look at the top two number lines (`x > -2` and `x ≤ 5`)."*
  2. *"Click **AND (Overlap)** — only the zone shaded on **both** lines drops into the answer."*
  3. *"Click an endpoint circle to see how `○` (not included) vs. `●` (included) changes the inequality sign."*
- **Curated Missions:** (1) `-2 < x ≤ 5` (asymmetric open/closed AND), (2) `x < -3 OR x ≥ 2` (disjoint OR).

---

### Unit 6: Ratios, Proportions & Percents (`U6.M1`, `U6.M2`)

#### `U6.M1` — Percent Bar (Why Reverse % Tricks You) *(Embedded in `U6.S5`)*
- **Student Goal:** *"See why finding an original price before a discount is NOT the same as adding the percent back."*
- **Visual Stage:** Clean single-focus SVG percent bar split into clear 25% (or 10%) dollar chunks (`$20 | $20 | $20 | [? ]`).
- **Two-Button Side-by-Side Test (Replaces Confusing Dual-Track Handle):**
  - Opens on: *"A jacket is **$60** after **25% off**. What was the original price?"*
  - Two big clickable comparison buttons right below the bar:
    - **Try the Common Trap: Add 25% of $60** → Computes `+$15 = $75`, then immediately checks *"Wait — what is 25% off $75?"* → `$56.25 ≠ $60` (Crimson mismatch badge!).
    - **Use Equal Chunks (75% → 100%)** → Splits `$60` into **3 equal 25% chunks (`$20` each)**, adds the missing 4th chunk (`+$20`), and checks *"25% off $80 = $60 ✓"* (Teal match!).
- **On-Screen Mission Steps:**
  1. *"Click **Try the Common Trap** first to see why adding 25% of $60 gives the wrong answer."*
  2. *"Now click **Use Equal Chunks** to see why $60 is three 25% pieces of $20 — making the full 100% equal $80."*
- **Curated Missions:** (1) `$60` after `25% off` (reverse percent), (2) `$100` with `20% off`, then `10% tax` (shows why $1.10(0.80p) = 0.88p$, NOT $0.90p$).

#### `U6.M2` — Unit Canceler *(Embedded in `U6.S3`)*
- **Student Goal:** *"Flip conversion cards until unwanted units sit diagonally (one on top, one on bottom) so they cross out."*
- **Visual Stage:** Displays a starting rate (e.g., $\frac{60\text{ mi}}{1\text{ hr}}$) followed by 1–2 clean conversion fraction cards (`[5280 ft / 1 mi]`, `[1 hr / 3600 sec]`).
- **Click-First Clarity:** Every conversion card has an explicit **Flip Fraction ↕** button right below it (never hiding the flip action).
- **Illegal-Match Guard:** Clicking **Cancel Units** strikes matching diagonal units in Teal and computes the result. If matching units sit on the same level (both on top), they highlight Crimson with plain explanation: *"Oops — both `mi` are on top! That makes $\text{mi}^2$ instead of canceling. Click **Flip Fraction ↕** to move one to the bottom."*
- **On-Screen Mission Steps:**
  1. *"Goal: cross out `mi` and `hr` so only **`ft/sec`** is left."*
  2. *"Click **Flip Fraction ↕** on any card until matching unit labels sit diagonally."*
  3. *"Click **Cancel Units** to cross them out and multiply."*
- **Curated Missions:** (1) `5 ft → inches` (1-step warm-up), (2) `60 mi/hr → ft/sec` (2-step conversion).

---

### Unit 7: Exponents & Square Roots (`U7.M1`, `U7.M2`, `U7.M3`)

#### `U7.M1` — Stretch It Out (Exponents) *(Embedded in `U7.S1`)*
- **Student Goal:** *"Stretch an exponent expression into plain multiplication so you can see why the shortcut rules work."*
- **Visual Stage:** Clean horizontal SVG chip row showing the compact expression (e.g., `(3x⁴)²` or `2³ · 2⁴` or `(x⁵)/(x²)`).
- **Click-First Controls:** One pulsing **Stretch Out** button unpacks every factor into color-coded chips (Indigo for front numbers, Teal for variables), visually proving `3 · 3 = 9` (fixing `(3x⁴)² = 3x⁸`) and keeping base `2` as `2` (fixing `2³ · 2⁴ = 4⁷`). On fractions, clicking matching top/bottom `x` chips crosses them out in pairs. Then click **Pack Back Up** to collapse to the simplified exponent form.
- **On-Screen Mission Steps:**
  1. *"Click **Stretch Out** to write out every factor being multiplied."*
  2. *"Notice how many times the front number `3` appears — it gets multiplied too!"*
  3. *"Click **Pack Back Up** to see the simplified answer ($9x^8$)."*
- **Curated Missions:** (1) `(3x⁴)²` (dropped-coefficient trap), (2) `2³ · 2⁴` (multiply-bases trap), (3) `x⁵ / x²` (tap-to-cancel quotient).

#### `U7.M2` — Divide-Down Pattern (`x⁰` and `x⁻ⁿ`) *(Embedded in `U7.S2`)*
- **Student Goal:** *"Follow a simple divide-by-2 pattern to see why $2^0 = 1$ and why negative exponents make fractions, NOT negative numbers."*
- **Visual Stage:** Vertical SVG step-down ladder starting at $2^3 = 8$ down to $2^{-3} = \frac{1}{8}$ (with a simple base switcher `2`, `3`, `10` tucked in the footer).
- **Click-First Controls:** One pulsing **Divide by 2 (Step Down)** button reveals one rung at a time (`8 → 4 → 2 → 1 → 1/2 → 1/4 → 1/8`).
- **On-Screen Mission Steps:**
  1. *"Click **Divide by 2** three times to reach $2^0$ — notice $2 \div 2 = 1$, not $0$."*
  2. *"Keep clicking past $2^0$ to see $2^{-1} = \frac{1}{2}$ and $2^{-3} = \frac{1}{8}$ (positive fractions, never negative!)."*

#### `U7.M3` — Square Root Splitter *(Embedded in `U7.S4`)*
- **Student Goal:** *"Find the largest perfect square hiding inside a square root so you simplify it all the way."*
- **Visual Stage:** Shows the radicand (e.g., $\sqrt{72}$) above a clean clickable row of **Test a Perfect Square** buttons: `4`, `9`, `16`, `25`, `36`, `49`, `64`.
- **Click-First Simplification (Replaces Slider):**
  - Clicking a non-factor (like `16`) gently dims it (*"72 ÷ 16 doesn't divide evenly"*).
  - Clicking a smaller square factor (like `4` → $\sqrt{4}\cdot\sqrt{18} = 2\sqrt{18}$) executes honestly and prompts in Amber: *"Good start, but `18` still has another perfect square (`9`) hiding inside it! Try a bigger square or split `18` again."*
  - Clicking `36` splits cleanly into $\sqrt{36}\cdot\sqrt{2} = 6\sqrt{2}$ in Teal.
- **On-Screen Mission Steps:**
  1. *"Click perfect squares below to test which ones divide evenly into $72$."*
  2. *"Find the **largest** perfect square that fits so nothing square is left inside."*
- **Curated Missions:** (1) $\sqrt{72}$ (double-square trap), (2) $\sqrt{48}$ (`4` vs `16`), (3) $\sqrt{75}$ (`25 · 3`).

---

### Unit 8: Coordinate Plane & Linear Lines (`U8.M1`, `U8.M2`)

#### `U8.M1` — Rise & Run Triangle *(Embedded in `U8.S2` / `U8.S4`)*
- **Student Goal:** *"See how moving up/down (**Rise**) and left/right (**Run**) builds the slope of a line."*
- **Visual Stage (De-Cluttered):** Crisp inline SVG `[-8, 8]` coordinate grid showing ONLY the two lattice points (`P₁` Indigo, `P₂` Amber), the dashed right-angled Rise/Run triangle, and one clean side card showing $m = \frac{\text{Rise } (\Delta y)}{\text{Run } (\Delta x)}$ and $y = mx + b$. (No crowded table jammed into this panel.)
- **Click-First Controls:** Compact **Nudge `P₂`** arrow pad (`↑`, `↓`, `←`, `→`) beside the grid so students never fight a trackpad to hit lattice coordinates; dragging points directly on the grid also works.
- **On-Screen Mission Steps:**
  1. *"Use the arrow buttons (or drag the orange dot) to move `P₂`."*
  2. *"Watch **Rise (up/down)** stay on top of the fraction and **Run (left/right)** stay on the bottom."*
  3. *"Try flattening the line completely (`Rise = 0 → Slope = 0`) vs. making it straight up-and-down (`Run = 0 → Undefined`)."*
- **Curated Missions:** (1) `(-2, -1)` to `(2, 5)` (double-negative subtraction shown with parentheses + reduction $\frac{6}{4} = \frac{3}{2}$), (2) Zero slope `(-3, 4) → (5, 4)` vs. Undefined slope `(4, -3) → (4, 5)`, (3) **"Plot It Yourself" Check** (click `(0, b)` then step rise/run to match $y = -\frac{2}{3}x + 4$).

#### `U8.M2` — Table-to-Graph Linker *(Embedded in `U8.S5`)*
- **Student Goal:** *"See why you must divide the $y$-jump by the $x$-jump when a table skips numbers."*
- **Visual Stage:** Clean side-by-side layout: a 4-row `(x, y)` table on the left with highlighted jump arrows ($\Delta x$ and $\Delta y$), linked to the exact same graphed line on the right.
- **Click-First Controls:** Three big table-step buttons: **Jump by `1` ($\Delta x = 1$)**, **Jump by `2` ($\Delta x = 2$)**, **Jump by `3` ($\Delta x = 3$)**.
- **On-Screen Mission Steps:**
  1. *"Look at the table when $x$ goes up by `1` — each $y$-jump matches the slope ($m = 3$)."*
  2. *"Now click **Jump by `2`**. Notice $y$ jumps by `6`, NOT `3` — because $x$ jumped by `2`! Divide $\frac{6}{2} = 3$ to get the real slope."*

---

### Unit 9: Formula Geometry & Data (`U9.M1`, `U9.M2`, `U9.M3`)

#### `U9.M1` — Hypotenuse Finder (`a² + b² = c²`) *(Embedded in `U9.S4`)*
- **Student Goal:** *"Always lock the side across from the $90^\circ$ corner into slot $c$ before plugging numbers in."*
- **Visual Stage:** Clean SVG right triangle with scaling side squares (`a²`, `b²`, `c²`) and a bold $90^\circ$ square corner marker.
- **Required Step 1 (Prevents Hypotenuse-Slot Trap):** Before showing the formula slots filled in, all three sides pulse gently and ask: *"Step 1: Click the longest side directly across from the $90^\circ$ corner to lock it into slot $c$."* Clicking a leg shows a calm pointer from the $90^\circ$ box toward the opposite side (*"Follow the arrow straight across from the $90^\circ$ box!"*).
- **On-Screen Mission Steps (Mission 1: `5 - ? - 13` Missing Leg):**
  1. *"Click the side across from the $90^\circ$ corner (`13`) to lock it into slot $c$."*
  2. *"Notice `13` is already in $c$, so to find the missing leg you **subtract**: $13^2 - 5^2 = 144$."*
  3. *"Click **Take Square Root** to find the missing leg (`12`)."*
- **Curated Missions:** (1) `5 - ? - 13` (missing-leg subtraction trap), (2) `3 - 4 - ?` (find hypotenuse with visual area squares $9 + 16 = 25$), (3) `2 - 6 - ?` (exact simplified radical $\sqrt{40} = 2\sqrt{10}$, plus optional badged **Decimal Estimate** readout demonstrating the Unit 9 calculator rule).

#### `U9.M2` — Radius vs. Diameter Check *(Embedded in `U9.S2` / `U9.S3`)*
- **Student Goal:** *"Spot when a problem gives you the full width (**diameter**) and cut it in half before using $r$."*
- **Visual Stage:** Crisp SVG circle (Mission 1) or cylinder (Mission 2) paired directly with $A = \pi r^2$, $C = 2\pi r$, or $V = \pi r^2 h$.
- **Click-First Interaction:** Opens with the full diameter labeled `d = 10` across the circle. Clicking **Cut Diameter in Half (`÷ 2`)** animates the segment splitting into two equal radius halves (`r = 5`), lights up the `r` slot in the KaTeX formula, and computes the exact answer in terms of $\pi$ ($25\pi$).
- **On-Screen Mission Steps:**
  1. *"Look at the line across the circle — it goes all the way across, so `10` is the **diameter ($d$)**, not the radius ($r$)."*
  2. *"Click **Cut Diameter in Half** to find $r = 5$."*
  3. *"Watch $5$ drop into the $r$ slot of $A = \pi r^2$ to give $25\pi$ (exact, no calculator needed)."*

#### `U9.M3` — Mean vs. Median Seesaw *(Embedded in `U9.S5`)*
- **Student Goal:** *"See why you must sort numbers before finding the median — and why one extreme score pulls the mean."*
- **Visual Stage:** Horizontal SVG number line (`0` to `100`) balancing on a triangle marker labeled **Mean (Average)**, with 5–7 integer score dots and an Indigo flag labeled **Median (Middle)**.
- **Required Step 1 (Prevents Unsorted-Median Error):** Opens with an unsorted score list `[82, 76, 85, 77, 80]`. The **Median** flag stays hidden until the student clicks **Step 1: Sort Smallest to Largest**, which smoothly slides the chips into `[76, 77, 80, 82, 85]` and drops the Indigo flag onto `80`.
- **Click-First Controls:** Simple **`-5` / `+5` Nudge Outlier** buttons (plus optional dragging) on the highest dot so she can slide `85 → 20` or `85 → 100` and watch the **Mean** triangle chase the outlier while the **Median** flag doesn't budge.
- **On-Screen Mission Steps:**
  1. *"Click **Sort Smallest to Largest** first to reveal the true middle number (**Median**)."*
  2. *"Click **Pull Score Down (`-10`)** a few times to turn one score into an outlier."*
  3. *"Notice the **Mean** drops sharply while the **Median** stays right where it was."*
- **Curated Missions:** (1) Unsorted `[82, 76, 85, 77, 80]` (sort-first + outlier pull), (2) Target score `[76, 82, 85, 77, ?]` (nudge the 5th test score until the Mean hits `80`).

---

## 5. Verification & QA Checklist for Antigravity

Before publishing to GitHub Pages, verify every interactive component and micro-lab against these eight checks:

1. **Zero Console Errors & Offline PWA Isolation:** Load the live GitHub Pages site once in Windows Chrome/Edge and mobile Safari/Chrome, wait for `service-worker.js` activation, switch DevTools to **Offline** mode, and reload. Confirm all 20 micro-labs, 5 shared components, local KaTeX fonts, and `widgets.js` render cleanly with zero network requests.
2. **Solo-Learner Clarity Audit:** Verify every one of the 20 micro-labs opens on **Mission 1** (never a blank canvas), displays a plain-English 1-sentence **Goal** + numbered **Step 1 of N** box above the visual, pulses the first actionable control, displays a plain-English **"What Just Happened?"** takeaway after each step, keeps **"Try Your Own Numbers"** collapsed by default, and contains zero teacher jargon in visible UI copy.
3. **Click-First & Keyboard-Only Smoke Test:** Complete Mission 1 of at least one micro-lab per unit using **clicks only (zero dragging)** and again using **keyboard only** (`Tab`, `Arrow` keys, `Enter`, `Space`, `Ctrl+Z`).
4. **Light/Dark Token Contrast Check:** Toggle dark mode on and inspect all 20 inline SVG micro-labs to confirm every axis, label, chip, and highlight inherits `styles.css` CSS variables cleanly with high readability.
5. **Guardrailed Honest-Math & Counterexample Check:** Verify illegal-move numeric counterexamples trigger in `U2.M2` (cross-cancel over `+`), `U3.M1` (combining unlike terms), and `U6.M2` (same-level unit cancel); verify `U4.M2` executes legal-but-unhelpful move chips honestly and surfaces the calm *"Undo or Show a Hint"* nudge after 2 lengthening moves.
6. **Self-Rescue & Remote Deep-Link Check:** Verify **Pin for Check-In** works across all 5 components and 20 micro-labs, saves under the active sister's `localStorage` namespace, generates mode/variant-preserving `?review=SKILL:SEED&m=...&v=...` URLs that reconstruct identically on a fresh session, serves a twin problem after viewing Full Solution, and surfaces **"Need a quick refresher?"** after 3 consecutive misses.
7. **Print Preview Audit (Including Print-from-Dark-Mode):** Trigger `Ctrl+P` while dark mode is active inside a lesson module and on Unit 8 / Final tests; confirm `.no-print` strips mission bars, controls, and pin icons, forcing pure `#ffffff` paper and `#000000` ink with crisp embedded `[-8, 8]` SVG coordinate grids.
8. **Calculator Lock Enforcement:** Confirm no calculator UI mounts anywhere in Units 0–8, and that the Unit 9 4-function + `√` calculator appears *only* on items carrying `allowCalculator: true`.