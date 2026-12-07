Interactive Elements & SVG Widget Specification (02c-interactive-widgets-spec.md)
Target Deliverable: Modular GitHub Pages Desktop Study Desk (index.html + widgets.js + engine.js, cached offline via service-worker.js) Design Standard: Mature high-school self-study (Desmos / Illustrative Mathematics aesthetic — tactile, mathematically honest, zero childish gamification or cartoon metaphors, warm non-classroom microcopy). Technical Budget: Pure vanilla ES6 JavaScript + inline SVG + local offline KaTeX (assets/katex/). Zero external libraries (no D3, Chart.js, GSAP, React, or Canvas frameworks). Target footprint: 4–8 KB per unit widget (~75 KB total unminified) to keep initial PWA caching fast and snappy on both Windows PCs and mobile devices.
--------------------------------------------------------------------------------
1. Core UX & Engineering Principles (Apply Globally)
"Honest Math" Over Rigid Error Locking: Exploratory labs (especially Unit 4's Equation Stepper and Unit 2's LCD Aligner) must execute legal but unhelpful moves honestly (e.g., adding 5 when subtracting 5 was optimal) and offer an Undo button. Reserve red/amber blocks strictly for mathematically illegal operations (e.g., canceling across +, dividing only one term, or dividing by 0), and pair every block with a 1-line numerical counterexample.
Preset + Sandbox Architecture: Every unit SVG lab opens on Preset 1 (never a blank canvas) with a top pill bar offering 3 Curated Challenge Presets mapped directly to that unit's Misconception Matrix plus a Free Explore mode.
Homeschool Self-Rescue Hooks ("Save for Check-In" Pin & Refresher Drawer):
Every lesson component and SVG widget shell includes a subtle Pin for Check-In button (data-pin-skill, data-pin-seed). Clicking it saves { skill, seed, userAns, context } to the active sister's profile, triggers a confirmation toast ("Saved for this week's check-in"), and queues a clickable review link (?review=SKILL:SEED) for the hidden write-only Google Sheet sync.
Any component backed by engine.js (inline-check, Practice Mode) implements the 3-Tier Progressive Hint Ladder (Hint 1: First Move → Hint 2: Halfway Checkpoint → Full Solution with automatic twin-problem replacement) and surfaces a 1-click "Need a quick refresher?" link after 3 consecutive misses to open the mapped prerequisite mini-card.
Synchronous Offline KaTeX Contract: All dynamic math readouts inside widgets and shared components must render via a shared helper renderMath(el, latex, displayMode = false) calling synchronous katex.render(). Never leave raw $...$ strings in the DOM.
Windows Keyboard + Trackpad Parity: Every interactive drag handle, slider, step card, and node must support both pointer events (pointerdown/pointermove/pointerup with setPointerCapture) and keyboard control (Tab, Arrow keys for discrete increments/snapping, Enter/Space for toggles, Ctrl+Z or Undo button).
Clean @media print Contract: Interactive control bars, sliders, sandboxes, and pin buttons carry .no-print so printing lessons or worksheets never outputs broken UI chrome. Static summary diagrams or worked examples remain visible and wrapped in break-inside: avoid.
Color Palette & Accessibility: Use high-contrast, colorblind-safe semantic colors paired with shapes/labels (never color alone):
Positive / Valid / Target: Teal (#0f766e / #ccfbf1)
Negative / Trap / Flip: Crimson (#be123c / #ffe4e6)
Highlight / Active Operation / Variable: Indigo (#4338ca / #e0e7ff)
Caution / Needs Further Reduction: Amber (#b45309 / #fef3c7)
--------------------------------------------------------------------------------
2. Shared Component Architecture & Lifecycle Interface
All five reusable instructional components and all ten unit SVG labs implement a uniform mounting contract in widgets.js so index.html lazy-initializes widgets only when a learner opens a unit lesson or Today's Session card:
```js
// Standard Widget Contract (widgets.js)
window.Widgets = {
  // Every unit widget registers as U0..U9
  register(id, factoryFn) { /* ... */ },
  mount(id, containerEl, options = {}) {
    // options: { profileId, onPin(payload), initialPreset }
    // returns { loadPreset(index), reset(), undo(), destroy() }
  }
};
```
Each widget renders inside a standard <section class="widget-shell"> wrapper containing:
Header bar: Widget title, sub-skill tag (e.g., [U3.S3]), Preset selector pills (Preset 1, Preset 2, Preset 3, Free Explore), Pin for Check-In icon button, and Undo / Reset buttons.
Stage: Responsive inline <svg viewBox="0 0 720 340"> paired with a live KaTeX symbolic readout panel.
Feedback / Prompt Strip: A 1-line guided prompt (aria-live="polite") that updates based on learner action.
--------------------------------------------------------------------------------
3. Five Reusable Lesson Components (Used Across All Units 0–9)
Component A: "Predict-Before-Reveal" Worked Example (<div data-component="worked-example">)
Purpose: Eliminates passive "Next Step" button-spamming by forcing micro-decisions at high-trap algebraic transitions. Includes a Pin for Check-In icon in the card header so a sister can flag an example she still wants explained during the weekly call.
Data Schema:
```json
{
  "id": "u3-ex2",
  "skill": "U3.S3",
  "promptLatex": "5 - 2(x - 4)",
  "steps": [
    {
      "decision": {
        "question": "Which operation must happen first?",
        "options": [
          { "label": "Subtract 5 - 2 first", "correct": false, "feedback": "Illegal: 2 is multiplied by (x - 4). Check at x = 6: 5 - 2(2) = 1, not 3(2) = 6." },
          { "label": "Distribute -2 across (x - 4)", "correct": true, "feedback": "Multiplication comes before subtraction, and the minus sign belongs to the 2." }
        ]
      },
      "latex": "5 - 2x + 8",
      "annotation": "Distribute -2 to both x and -4"
    },
    {
      "latex": "-2x + 13",
      "annotation": "Combine constant like terms (5 + 8)"
    }
  ]
}
```
Interaction: Lines reveal sequentially. When a step includes a decision object, the Next Step button locks until the learner chooses the valid option. Wrong selections never auto-advance; they reveal the inline counterexample.
Component B: "Spot the Illegal Step" Debugger (<div data-component="error-debugger">)
Purpose: Implements WWC Error Analysis research directly inside every unit lesson using each unit's Misconception Matrix. Includes a Pin for Check-In icon.
Mechanic (3-Stage Flow):
Select the Broken Line: Displays a 4-line worked solution in KaTeX. Each line is a focusable button (role="radio"). Learner clicks the first line where the math becomes invalid.
Diagnose the Bug: Once the broken line is identified, 3 concise diagnosis pills appear (e.g., "Forgot to scale the integer constant by the LCD" vs. "Sign error on subtraction" vs. "Valid step").
"Test with a Number" Proof Button: Substitutes a bug-exposing test value (e.g., $x = 2$) into the original line and the selected broken line, rendering both numeric outputs side-by-side (Original = 11 vs. Line 2 = 16 -> Mismatch!) before showing the corrected step.
Component C: 4-Box Word-Problem Scaffolder (<div data-component="word-scaffold">) — Desktop Only
Purpose: Separates English-to-math modeling from algebraic execution and sanity-checking. Includes a Pin for Check-In icon.
Structure: Four sequential accordion panels; Panels 3 and 4 remain locked until Panel 2 passes canonical equivalence validation via engine.js:
Box 1 — Define the Unknown: Learner selects or labels the variable and its unit (e.g., m = number of months).
Box 2 — Build the Model: Learner enters the expression, equation, or inequality (validated structurally via engine.js canonical parser so 45 + 12m = 20 + 17m and 12m + 45 = 17m + 20 both pass). Includes a 1-click "Highlight Clue Phrases" toggle that color-codes fixed fees, rates, and boundary words in the prompt text.
Box 3 — Solve Step-by-Step: Free-response numeric/symbolic answer box backed by the 3-Tier Progressive Hint Ladder (Hint 1: First move → Hint 2: Halfway checkpoint → Full Solution).
Box 4 — Reasonableness & Unit Check: Learner attaches the final unit label and answers a 1-click sanity check (e.g., "Is $m = 5$ realistic for this situation?" or "Check: does $45 + 12(5) = 20 + 17(5)$?").
Component D: "Generate Another" Inline Concept Check (<div data-component="inline-check">)
Purpose: Gives learners 2–3 immediate live reps right after interacting with a lesson concept or SVG lab before jumping to Mastery Reps.
Behavior: Calls Engine.generate(skillId, { seed: Date.now() }) directly. Renders a compact card with: Problem (KaTeX) → Answer Input (with Unit-9-only optional π / √ quick-insert buttons) → Check, Hint (1 → 2 → Solution), Pin for Check-In, and New Variation buttons. Uses the exact same canonical answer checker, twin-problem replacement on Full Solution view, 3-miss 1-click "Need a quick refresher?" link, and "Reduce further / Extract largest square" soft-prompt rules as Practice Mode.
Component E: Side-by-Side Numeric vs. Algebraic Contrast Cards (<div data-component="contrast-card">)
Purpose: Prevents "variable freeze" in Units 3, 4, 6, and 7 by stepping through a concrete numeric problem and its matching algebraic twin in lockstep. Includes a Pin for Check-In icon.
Behavior: A single Step Forward / Step Back controller advances both columns simultaneously, highlighting the identical inverse operation or structural rule in indigo across both columns (e.g., left: $2x + 3y = 12$ solved for $y$; right: $Ax + By = C$ solved for $y$).
--------------------------------------------------------------------------------
4. Unit-by-Unit Interactive SVG Labs (Units 0–9)
Unit 0 (U0): 12×12 Latency Heatmap & Clickable Prime Factor Tree
Sub-Skills Targeted: U0.S1, U0.S2, U0.S3, U0.S4
Tab 1 — Personal 12×12 Multiplication Latency Heatmap:
Inline SVG 12×12 grid. Pulls per-fact latency data from the active sister's Unit 0 Skill Check (or a built-in 15-second mini-calibration).
Color bands: < 2.0s = Teal (Automatic), 2.0s–4.0s = Amber (Hesitant), > 4.0s or missed = Crimson (Bottleneck).
Clicking any Crimson/Amber cell highlights its commutative twin (e.g., $7 \times 8$ and $8 \times 7$) and displays a 1-line mental decomposition cue (e.g., $7 \times 8 = (7 \times 4) \times 2 = 56$).
Tab 2 — Interactive Prime Factor Tree:
Renders a root node (composite integer $12\text{--}144$). Clicking any unsplit composite node opens two child input boxes connected by SVG branches.
Entering a valid factor pair (a * b = node, neither equal to 1) locks the branches. Prime leaves turn Teal with a circle badge; composite leaves pulse Amber with tooltip "Composite — keep splitting!" (directly preventing stopping at 6, 9, or 15).
Once all leaves are prime, a "Collapse to Exponents" button sorts and renders the canonical prime factorization in KaTeX (e.g., $72 = 2^3 \cdot 3^2$).
Curated Presets: (1) 72 (multi-branch exponents), (2) 91 (sneaky composite trap $7 \times 13$), (3) 108 (composite-leaf trap $9 \times 12$).
Unit 1 (U1): Directed Vector Number Line
Sub-Skills Targeted: U1.S1, U1.S2
Visual Stage: Horizontal SVG number line spanning [-20, 20] with integer ticks, bold 0 anchor, and animated vector arrows above the axis.
Controls: Sliders / numeric inputs for a (-12 to 12) and b (-12 to 12), plus an operator toggle (+ / -) and a "Step Rewrite" toggle that shows $a - b \equiv a + (-b)$ in KaTeX.
Interaction Mechanics:
Vector 1 draws from 0 to a (Teal right if $a > 0$, Crimson left if $a < 0$).
On +, Vector 2 slides tail-to-tip from a to a + b.
On -, an explicit 400ms SVG transform animation rotates Vector 2 $180^\circ$ around its tail (reversing color Teal $\leftrightarrow$ Crimson) before sliding tail-to-tip—visually proving why $3 - (-4)$ moves right to $7$ and why $-6 - 4$ moves further left to $-10$.
Optional "Absolute Value Distance" overlay brackets the scalar distance $|a - b|$ between two plotted points.
Curated Presets: (1) -6 - 4 (double-negative addition trap), (2) 3 - (-4) (subtracting a negative), (3) -8 + 3 (opposite-sign cancellation).
Unit 2 (U2): Fraction-Bar LCD Aligner & Pre-Cancellation Sandbox
Sub-Skills Targeted: U2.S1, U2.S2, U2.S3
Tab 1 — Dynamic Fraction-Bar LCD Aligner:
Two stacked unit-width SVG bars representing $\frac{a}{b}$ and $\frac{c}{d}$ (denominators in {2, 3, 4, 5, 6, 8, 9, 10, 12} with $\text{LCD} \le 36$).
A "Partition Grid" slider lets the learner divide both bars into $k$ equal sub-intervals. Vertical grid lines snap and glow Teal only when $k$ is a common multiple of both $b$ and $d$, highlighting the smallest match as the LCD and updating the equivalent fractions in KaTeX live.
Tab 2 — Pre-Cancellation Sandbox:
Displays a signed fraction product (e.g., $-\frac{14}{15} \cdot \frac{25}{21}$) as clickable numerator and denominator chips.
Learner clicks one numerator and one denominator. If $\gcd(n, d) > 1$, both chips animate a diagonal strikethrough, display the divided-out GCF badge ($\div 7$), and replace the values with reduced quotients.
Trap Guard: Includes a preset switching the operator to + ($\frac{2}{3} + \frac{3}{5}$). Attempting to cross-cancel across + triggers a gentle shake animation and counterexample (2/3 + 3/5 = 19/15 ≠ 2/5).
Curated Presets: (1) 2/3 + 1/4 (LCD discovery), (2) -14/15 · 25/21 (double pre-cancellation), (3) 2/3 + 3/5 (illegal cross-cancel trap).
Unit 3 (U3): Sign-Locked Term Sorter & Area-Model Distributor
Sub-Skills Targeted: U3.S2, U3.S3, U3.S4
Tab 1 — Sign-Locked Term-Grouping Sandbox:
Renders an algebraic expression as draggable SVG/HTML tiles where each tile physically fuses the leading sign to the term ([+3x²], [-5x], [+2x²], [-7], [+x]). Moving a tile moves its sign automatically.
Dragging two like terms on top of each other merges them into a single simplified tile (e.g., [-5x] + [+x] → [-4x]).
Dropping unlike terms together (e.g., [3x] onto [+5]) bounces them apart with a live numeric test strip (At x = 2: 3(2) + 5 = 11, but 8(2) = 16).
Tab 2 — Area-Model Distributor:
Interactive split rectangle with outer multiplier on the left (e.g., -3) and inner terms along the top (2x and -4).
Clicking each sub-rectangle reveals its partial product (-6x and +12) with explicit sign-product badges (-)(-) = +.
Includes a "Preceding Constant" toggle (5 - 3(2x - 4)) that visually walls off the 5 outside the multiplication rectangle to neutralize the pre-distributive addition trap (5 - 3 first).
Curated Presets: (1) 3x² - 5x + 2x² + x - 7 (sign-locked grouping), (2) -3(2x - 4) (negative sign distribution), (3) 5 - 2(3x - 4) (pre-distributive addition trap).
Unit 4 (U4): Balance Hanger & Honest Equation Stepper
Sub-Skills Targeted: U4.S1, U4.S2, U4.S3, U4.S4, U4.S5
Tab 1 — SVG Balance Hanger (1- & 2-Step Intuition):
Displays a balanced SVG beam with labeled variable weights (x) and unit weights (+1 / -1). Removing or dividing weights on one side tilts the beam; matching the operation on the opposite side restores level balance.
Tab 2 — Honest Operation Chooser (Multi-Step, Fraction-Clearing & Literal Equations):
Displays the current equation in KaTeX with a vertical dashed equality line through =.
Learner selects an operation from a 4-button bar (Add, Subtract, Multiply All Terms, Divide All Terms) and enters a value or algebraic term (e.g., 2x, 6, B).
Honest Math Behavior: The solver applies the chosen operation to every term on both sides and appends the new line to the derivation history. If a learner adds 3 instead of subtracting 3, it executes honestly (2x + 6 = 16) so they observe the equation getting messier and click Undo.
Fraction-Clearing Highlight: When clicking Multiply All Terms on an equation like $\frac{2}{3}x - 4 = \frac{1}{2}x + 1$, an animated bracket flashes around every term—specifically pulsing the standalone -4 and +1—so learners see all terms scale by the LCD.
Literal Mode: Supports symbolic operations (Subtract Ax, Divide by B) on $Ax + By = C$ and $A = \frac{1}{2}bh$, paired with an optional side-by-side numeric twin toggle.
Curated Presets: (1) 5x - 3 = 2x + 9 (variables on both sides), (2) (2/3)x - 4 = (1/2)x + 1 (clearing fractions with integer constants), (3) Ax + By = C solve for y (literal equation bridge to Unit 8).
Unit 5 (U5): Mirror-Flip Inequality Number Line & Compound Dual-Ray
Sub-Skills Targeted: U5.S1, U5.S2, U5.S4
Tab 1 — Mirror-Flip Reflection Proof:
SVG number line ([-12, 12]) showing either two plotted numbers (e.g., 2 < 5) or a solved inequality ray (e.g., -2x < 6).
Clicking "Multiply/Divide Both Sides by -1" triggers a 500ms horizontal mirror animation reflecting all points and shaded regions across the vertical mirror line at 0. The KaTeX comparison symbol physically flips (< → >) at the moment the left/right order swaps.
Includes a "Compare: Divide by Positive (+3)" button on 3x < -12 showing no reflection occurs across 0, neutralizing the phantom sign-flip misconception.
Interactive Flip Variable to Left toggle turns 5 ≥ x into x ≤ 5 while keeping the shaded ray invariant.
Tab 2 — Stacked Compound AND / OR Visualizer:
Renders Ray A on track 1, Ray B on track 2, and a resultant Track 3 directly beneath them.
Toggling AND (Intersection) highlights only the vertical overlap zone; toggling OR (Union) highlights all regions covered by either ray. Clicking endpoints toggles open (○) vs. closed (●) circles with live KaTeX sync.
Curated Presets: (1) 2 < 5 reflect by -1 (sign-flip proof), (2) 3x < -12 vs -3x < 12 (phantom-flip contrast), (3) -5 < 2x - 1 ≤ 9 (asymmetric compound AND).
Unit 6 (U6): Percent-Stretch Double Number Line & Unit-Cancellation Dominoes
Sub-Skills Targeted: U6.S3, U6.S4, U6.S5
Tab 1 — Interactive Double Number Line & Percent Bar:
Two aligned SVG tracks: bottom track fixed at 0%–150% (with 10% benchmark ticks); top track scaled to a dollar/quantity base ($100, $80, $120).
Dragging the percent handle dynamically shades the retained multiplier bar (0.80p for a 20% discount; 1.25p for a 25% markup) and updates both the mental decomposition readout (10% + 10%) and multiplier equation in KaTeX.
"Reverse-Percent Inspector" Toggle: Locks the discounted price (e.g., $60 at 75%) and splits the bar into equal 25% chunks ($20 each) so learners visually see why restoring 100% adds $20 (yielding $80), whereas wrongly adding 25% of $60 only adds $15 (yielding $75).
Tab 2 — Unit-Cancellation Dominoes:
Displays a starting quantity (e.g., 60 mi / 1 hr) followed by 1 or 2 interactive conversion-factor tiles ([5280 ft / 1 mi], [1 hr / 3600 sec]).
Clicking a tile flips its numerator and denominator. Clicking "Cancel Units" strikes matching diagonal unit labels in Teal and computes the reduced product; if matching units sit on the same level (both numerators), they flash Crimson with readout mi · mi = mi² (does not cancel!).
Curated Presets: (1) $60 after 25% off (reverse-percent trap), (2) 20% off then 10% tax (sequential multipliers 1.10(0.80p)), (3) 60 mi/hr → ft/sec (2-step unit dominoes).
Unit 7 (U7): Exponent Expander, Division Ladder & Radical Extractor
Sub-Skills Targeted: U7.S1, U7.S2, U7.S4
Tab 1 — Expanded-Form Exponent Expander:
Displays a compact expression (e.g., (3x⁴)² or (2x⁵)/(2x²) or 2³ · 2⁴).
Clicking "Expand" animates the expression unpacking into individual factor chips (3 · x · x · x · x · 3 · x · x · x · x), color-coding numeric coefficients separately from variable factors so learners immediately see 3 · 3 = 9 (fixing (3x⁴)² = 3x⁸) and see that the base 2 stays 2 (fixing 2³ · 2⁴ = 4⁷).
On quotients, clicking matching top/bottom chips cancels them in pairs. Clicking "Collapse" re-packs remaining chips into exponent form.
Tab 2 — Zero & Negative Exponent Division Ladder:
Interactive step-down table from $b^3$ down to $b^{-3}$ (selectable base $b \in \{2, 3, 5, 10\}$). Clicking "Divide by $b$" steps down one rung at a time (8 → 4 → 2 → 1 → 1/2 → 1/4 → 1/8), visually proving $b^0 = 1$ and $b^{-n} = \frac{1}{b^n} > 0$ (neutralizing $2^{-3} = -8$).
Tab 3 — Radical Perfect-Square Extractor:
Input radicand (e.g., 72, 48, 75). Interactive slider/chips test factor pairs k² · m; extracting a non-maximal square (√4 · √18 = 2√18) prompts Amber "Keep going — 18 still contains 9!" until fully simplified (6√2).
Curated Presets: (1) (3x⁴)² (dropped-coefficient trap), (2) 2³ → 2⁻³ ladder (negative exponent proof), (3) √72 (double-square extraction trap).
Unit 8 (U8): Live Coordinate Plane & Slope-Triangle Explorer
Sub-Skills Targeted: U8.S1, U8.S2, U8.S3, U8.S4, U8.S5
Visual Stage: Crisp inline SVG [-8, 8] × [-8, 8] coordinate plane with subtle gridlines, bold labeled axes, and two draggable lattice-snapping control points (P₁ in Indigo, P₂ in Amber).
Synchronized Multi-Representation Panel (Right of Grid):
Rise/Run Triangle Overlay: Dashed vertical leg ($\Delta y$, Teal/Crimson) and horizontal leg ($\Delta x$, Indigo) resize dynamically between P₁ and P₂.
Live Slope Formula: Renders $m = \frac{y_2 - y_1}{x_2 - x_1}$ with explicit parentheses around negative substitutions (e.g., $\frac{5 - (-1)}{2 - (-2)} = \frac{6}{4} = \frac{3}{2}$). Handles horizontal (0 / Δx = 0) and vertical (Δy / 0 = Undefined) cleanly with an explicit warning badge.
Live Equation & Intercepts: Displays $y = mx + b$ (or $x = c$ for vertical lines), plus highlighted (x-int, 0) and (0, y-int) badges.
Linked Non-Unit-Step Table: Displays 4 (x, y) rows with a selectable step toggle (Δx = 1 vs. Δx = 2 vs. Δx = 3) so learners watch $\frac{\Delta y}{\Delta x}$ remain constant even when the table skips $x$-values.
Second Mode — "Plot the Line" Check: Gives a target equation (e.g., $y = -\frac{2}{3}x + 4$ or $2x - 3y = 6$); learner clicks or drags P₁ onto the $y$-intercept and P₂ using rise/run, then clicks Check Line.
Curated Presets: (1) (-2, -1) to (2, 5) (double-negative slope + fraction reduction), (2) (-3, 4) to (5, 4) vs (4, -3) to (4, 5) (zero vs. undefined contrast), (3) Non-unit table Δx = 2 exploration.
Unit 9 (U9): Formula-Slot Geometry & Outlier Balance Beam
Sub-Skills Targeted: U9.S2, U9.S3, U9.S4, U9.S5
Tab 1 — Formula-Slot Geometry & Pythagorean Proof:
Mode A (Right-Triangle & Area-Square Proof): Draggable integer legs a and b (or preset Pythagorean triples 3-4-5, 5-12-13, 8-15-17, plus non-triple √40 = 2√10). Squares attached to all three sides scale visually to verify $a^2 + b^2 = c^2$. An animated arrow always points from the $90^\circ$ square marker directly to the hypotenuse c, highlighting its slot in the KaTeX formula so learners stop plugging c into a or b. Includes a "Missing Leg Mode" toggle that locks c and asks learners to subtract c² - a².
Mode B (Circle & Cylinder Slot Highlighter): Hovering or clicking any labeled dimension (r, d, h) on the SVG diagram highlights the exact matching substitution slot in $A = \pi r^2$, $C = 2\pi r$, or $V = \pi r^2 h$. Includes a Given Diameter (d) toggle that visibly splits the diameter segment into two r halves before substituting, keeping exact answers in terms of $\pi$ (with an optional badged Decimal Estimate readout demonstrating the Unit 9 calculator rule).
Tab 2 — Dynamic Mean/Median Outlier Balance Beam:
Horizontal SVG number line (0 to 100) resting on a movable triangular fulcrum representing the Mean, with 5–7 draggable integer data dots and a pinned Indigo flag marking the Median.
Dragging a single extreme dot far to the left or right causes the beam to tilt and slide the Mean fulcrum sharply toward the outlier while the Median flag remains anchored.
Displays the raw unsorted dot array alongside a "Sort Data" toggle to reinforce that the median requires sorting first.
Curated Presets: (1) 5-?-13 missing-leg triangle (hypotenuse-slot trap), (2) Circle with d = 10 (diameter-for-radius trap), (3) Test scores [76, 82, 85, 77, ?] (missing-value mean & outlier pull).
--------------------------------------------------------------------------------
5. Verification & QA Checklist for Antigravity
Before publishing to GitHub Pages, verify every interactive element against these seven checks:
Zero Console Errors & Offline PWA Isolation: Load the site once on localhost / GitHub Pages in Windows Chrome/Edge and mobile Safari/Chrome, wait for service-worker.js activation, switch DevTools to Offline mode, and reload. Confirm all 10 SVG labs, local KaTeX fonts, and widgets.js render cleanly with zero network requests.
Modular Asset & Cache Audit: Confirm widgets.js (~75 KB unminified) and local KaTeX assets are listed in service-worker.js's precache manifest and stay lightweight for instant mobile PWA install.
Self-Rescue & Remote Deep-Link Check: Verify the Pin for Check-In button works across all 5 components and 10 labs, saves under the active sister's localStorage namespace, generates a valid ?review=SKILL:SEED URL that reconstructs the exact problem on a fresh browser session, and confirms the 3-tier hint ladder serves a twin problem after viewing Full Solution while the 1-click "Need a quick refresher?" link appears after 3 consecutive misses.
Keyboard-Only Smoke Test: Tab through at least one widget per unit using only Tab, Arrow keys, Enter, and Space; verify every slider/point/tile is operable without a mouse.
Honest-Math & Counterexample Check: Verify illegal-move guards trigger numeric counterexamples in U2 (cross-cancel over +), U3 (combining unlike terms), U4 (fraction clearing), and U5 (phantom sign flip).
Print Preview Audit: Trigger Ctrl+P while inside an active lesson module and on Unit 8 / Final tests; confirm .no-print cleanly hides interactive controls and pin icons, leaving crisp lesson notes, static worked examples, and embedded [-8, 8] SVG coordinate grids.
Calculator Lock Enforcement: Confirm no calculator UI widget mounts anywhere in Units 0–8, and that the Unit 9 4-function + √ calculator appears only on items carrying allowCalculator: true.