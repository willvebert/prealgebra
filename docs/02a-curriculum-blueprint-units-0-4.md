Curriculum & Misconception Blueprint — Part 1 (Units 0–4)
Pedagogical Grounding & Locked Decisions
Synthesized OER & Research Frameworks: OpenStax Prealgebra 2e (CC-BY 4.0), Illustrative Mathematics Grades 6–8 (CC-BY), Common Core State Standards (Grades 6–8 & Algebra I Readiness), What Works Clearinghouse (WWC) Intervention Guide (worked examples paired with "Spot the Illegal Step" error analysis), and the Charles A. Dana Center (Intensification vs. Remediation).
Calculator Policy (Units 0–4): Strictly disabled. All generated values must produce clean mental arithmetic or reduced improper fractions.
Unit Test Pacing: 16 items for Unit 0 Triage; 20 items per unit test (Units 1–4, ~35–45 min no-calculator class period), 3 seeded parallel forms (Form A, B, C) with matching keys.
Mobile Input Decision (U4.S5): Literal equation drills on mobile use 4-tile multiple choice (with realistic algebraic-error distractors) to avoid phone-keypad friction; desktop HTML retains full free-response literal solving.
--------------------------------------------------------------------------------
Unit 0: Fluency Triage (Week 1, Days 1–2 — Diagnostic Gatekeeper)
Remediation Bottleneck: Finger-counting and missing factor pairs stall fraction reduction (Unit 2), GCF factoring (Unit 3), and quadratic factoring in Algebra I.
Cut: Multi-digit long division, place-value rounding, elementary whole-number word problems. Scoring ≥ 85% on the 3–5 min diagnostic skips directly to Unit 1.
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U0.S1 | Multiplication & division fact automaticity (OpenStax 1.4–1.5) | Factors 2–12; 70% weighted toward high-error cluster {6, 7, 8, 9, 12} | 60-sec timed sprint + missed-fact Leitner queue |
| U0.S2 | Divisibility rules (2, 3, 5, 9, 10) & factor pairs (OpenStax 2.4) | Integers 18–120; include "sneaky composites" (51, 57, 87, 91) vs. true primes (53, 59, 67) | Tap-all-divisors tiles & factor-pair completion |
| U0.S3 | Prime factorization (OpenStax 2.5 / 6.NS.B.4) | Composites 12–144 built strictly from primes {2, 3, 5, 7, 11} | Keypad exponent entry (e.g., 72 = 2^3 · 3^2) |
| U0.S4 | GCF & LCM of two numbers (OpenStax 2.5 / 6.NS.B.4) | Pairs in [6, 72]; framed as "What divides both?" (GCF) vs. "What do both divide into?" (LCM) | Timed GCF/LCM sprint |
Misconception & Error-Analysis Rules
GCF vs. LCM Inversion: Always include the LCM as a distractor on GCF questions (and vice versa).
Incomplete Factor Trees: Flag composite leaves (e.g., leaving 6, 9, or 15 unsplit).
Fake Primes: Reinforce digit-sum test for divisibility by 3 (e.g., 51 = 3·17, 87 = 3·29).
Widget, Word Problems & Assessment
Desktop SVG Widget: Interactive 12×12 Multiplication Latency Heatmap + clickable Prime Factor Tree.
Word Problems: None (pure triage).
Printable Triage Diagnostic (Forms A, B, C — 16 items): 4 items per sub-skill (~10 min).
--------------------------------------------------------------------------------
Unit 1: Signed Numbers & Order of Operations (Week 1, Days 3–5 — Core)
Remediation Bottleneck: Overgeneralizing "two negatives make a positive" to addition/subtraction, sign-exponent ambiguity (-3^2 vs (-3)^2), and missing fraction bars as implied grouping symbols.
Cut: Elementary metaphors (frogs/balloons). Use directed vectors on a number line and net-change / account-balance models.
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U1.S1 | Directed magnitude & absolute value (OpenStax 3.1 / 6.NS.C.7) | Evaluate | a |
| U1.S2 | Integer addition & subtraction (OpenStax 3.2–3.3 / 7.NS.A.1) | Operands in [-25, 25]; include a - (-b) and multi-term strings (-7 - 4 + 12 - (-3)) | Rapid-fire sprint + rewrite step |
| U1.S3 | Integer multiplication & division (OpenStax 3.4 / 7.NS.A.2) | Products ∈ [-144, 144]; exact integer quotients only; include zero-division checks (0 ÷ -7 = 0 vs -7 ÷ 0 = Undefined) | Keypad sprint + Undefined tile |
| U1.S4 | Sign-exponent traps (OpenStax 3.4 / 8.EE.A.1) | Contrast -a^n, (-a)^n, and -(-a)^n for a ∈ {1..6}, n ∈ {2, 3, 4} | Paired contrast drill |
| U1.S5 | GEMS / Order of operations with negatives (OpenStax 2.1, 3.4) | 3–4 operations; nested grouping, absolute value bars, and fraction bars; every intermediate and final quotient must be an exact integer | Keypad evaluation + "Spot the Illegal Step" tap-tiles |
Misconception & Error-Analysis Rules
Overgeneralized double-negative: -6 - 4 = +10.
Left-to-right PEMDAS violation: 12 ÷ 3 · 2 = 2 or 10 - 4 + 2 = 4.
Base-less exponent: -3^2 = 9.
Distributing absolute value over subtraction: |3 - 10| = 3 + 10 = 13.
Widget, Word Problems & Assessment
Desktop SVG Widget: Interactive Vector Number Line (tail-to-tip directed arrows; subtraction flips vector direction) + interactive 4-line "Spot the Illegal Step" Debugger.
Word Problems: Desktop = multi-step net change (bank ledger, elevation, temperature drop). Mobile = 1–2 sentence Expression Setup 4-tile tap drills.
Printable Unit 1 Test (Forms A, B, C — 20 items): U1.S1 (2), U1.S2 (4), U1.S3 (3, incl. zero-division), U1.S4 (4, paired contrasts), U1.S5 (5, incl. fraction-bar & abs-value), Error Analysis (1), Word Problem (1).
--------------------------------------------------------------------------------
Unit 2: Rational Numbers — Fractions, Decimals & Benchmarks (Week 2 — Core)
Remediation Bottleneck: Fraction phobia and reliance on mixed numbers instead of Algebra I–standard reduced improper fractions.
Cut: Mixed-number borrowing subtraction and 4-digit decimal long division.
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U2.S1 | Reducing via GCF, sign placement, & mixed → improper (OpenStax 4.1–4.2) | Reducible by GCF ∈ {2..12}; negative sign equivalence (-a/b = (-a)/b = a/(-b)); improper standard | Keypad fraction entry (auto-prompts "Correct value—now reduce!" if unreduced) |
| U2.S2 | Adding & subtracting signed fractions (OpenStax 4.4–4.5 / 7.NS.A.1) | Denominators ∈ {2,3,4,5,6,8,9,10,12} with LCD ≤ 36; include integer ± fraction | Keypad entry; hint reveals LCD |
| U2.S3 | Multiplying & dividing signed fractions w/ pre-cancellation (OpenStax 4.2–4.3 / 7.NS.A.2) | Deliberate cross-cancellation factors; include integer ÷ fraction | Keypad entry + optional cancel-first check |
| U2.S4 | Complex fractions (OpenStax 4.3 / 7.RP.A.1) | Simple (-3/4)/(9/10) and combined (1/2 + 1/3)/(5/6); final reduced denominator ≤ 12 | Keypad entry |
| U2.S5 | Signed decimals & FDP benchmarks (OpenStax 5.1–5.3, 6.1) | Clean tenths/hundredths decimal ops; instant recall benchmarks: 1/8, 1/5, 1/4, 1/3, 3/8, 1/2, 5/8, 2/3, 3/4, 7/8 | Rapid FDP conversion sprints |
Misconception & Error-Analysis Rules
Adding across denominators: 2/3 + 1/5 = 3/8.
Canceling across addition: 2/3 + 3/5 → 2/5 (mandatory WWC Error Analysis item).
Flipping the dividend instead of divisor in division.
Double-distributing a negative onto both numerator and denominator (-3/4 → -3/-4).
Widget, Word Problems & Assessment
Desktop SVG Widget: Dynamic Fraction-Bar Partitioner (drag denominator sliders until vertical grid lines align to discover LCD) + Pre-Cancellation Sandbox.
Word Problems: Desktop = recipe/blueprint scaling, board-cutting division, fractional paycheck allocation. Mobile = 4-tile Operation & Setup Picker.
Printable Unit 2 Test (Forms A, B, C — 20 items): U2.S1 (3), U2.S2 (5), U2.S3 (4), U2.S4 (3), U2.S5 (3), Error Analysis (1), Word Problem (1).
--------------------------------------------------------------------------------
Unit 3: Algebraic Expressions & Structure (Week 3 — Core)
Remediation Bottleneck: Negative distribution errors (5 - 2(x - 4) → 3(x - 4) or 5 - 2x - 8) and bare substitution without parentheses (x^2 at x = -3).
Cut: Vocabulary matching quizzes on Commutative/Associative names; polynomial FOIL/multiplication.
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U3.S1 | Anatomy & evaluating w/ negative/fractional inputs (OpenStax 2.2 / 6.EE.A.2) | 1–2 variables; inputs ∈ {-5..5} ∪ {±1/2, ±1/3, ±2/3}; include -x^2 and a - b^2 | Keypad numeric entry |
| U3.S2 | Combining like terms (OpenStax 2.2 / 7.EE.A.1) | Integer & simple fractional coefficients (denoms 2, 3, 4); include structural multi-variable/power terms (3x^2y - 5xy + 2x^2y) | Keypad algebraic entry (canonical equivalence parser) |
| U3.S3 | Distributive property & negative distribution traps (OpenStax 7.3 / 7.EE.A.1) | Tier 1: -(ax - b); Tier 2: c - d(ax - b); Tier 3: clean fractional multipliers -2/3(6x - 9) | "Distribute the Negative" sprint + "Spot the Illegal Step" |
| U3.S4 | Factoring out the GCF (OpenStax 7.3 / 7.EE.A.1) | Linear binomials/trinomials + factoring out a negative GCF (-6x + 15 = -3(2x - 5)) | Keypad factored-form entry |
| U3.S5 | Translating English phrases to expressions (OpenStax 2.2 / 6.EE.A.2) | High-trap syntax: "7 less than twice a number", "5 decreased by...", "half the sum of..." | Mobile Signature Drill: 4-tile Phrase-to-Expression Tap-Tiles |
Misconception & Error-Analysis Rules
Pre-distributive addition: 4 - 2(x - 5) → 2(x - 5).
Partial distribution: -3(2x - 4) = -6x - 4 or -6x - 12.
Forced closure: 3x + 5 = 8x or 4x^2 + 2x = 6x^3.
Subtraction reversal: "7 less than twice n" → 7 - 2n.
Widget, Word Problems & Assessment
Desktop SVG Widget: Color-Coded Term-Grouping Sandbox (dragging terms preserves their leading sign) + Area-Model Distributor.
Word Problems: Desktop = algebraic perimeter expressions, multi-item cost expressions + evaluation. Mobile = 4-tile Phrase-to-Expression Traps & micro-context expression builders.
Printable Unit 3 Test (Forms A, B, C — 20 items): U3.S1 (3), U3.S2 (4), U3.S3 (5: 1 simple, 2 negative traps, 1 double-distribution, 1 fractional multiplier), U3.S4 (3, incl. negative GCF), U3.S5 (3), Error Analysis (1), Word Problem (1).
--------------------------------------------------------------------------------
Milestone Gate: Cumulative Check-In 1 (After Unit 3)
Scope: Units 1–3 synthesis; 2 seeded parallel forms (Form A, Form B); 18 items with skill-tagged Answer Key ([U1.S4], [U2.S2], [U3.S3], etc.).
Blueprint: Unit 1 (5 items) | Unit 2 (5 items) | Unit 3 (8 items, incl. 1 error analysis).
--------------------------------------------------------------------------------
Unit 4: Linear Equations in One Variable (Week 4 — Core)
Remediation Bottleneck: Moving students off mental "guess-and-check" onto systematic inverse operations that work with variables on both sides, reduced fractional answers, and literal formulas.
Cut: Guess-and-check tables and ugly multi-decimal equations.
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U4.S1 | 1-step & 2-step linear equations (OpenStax 8.1–8.3 / 7.EE.B.4) | Negative coefficients, fractional coefficients (-3/4 x - 2 = 7), fraction-bar forms ((x - 5)/3 = -4) | Mental 2-step sprint + keypad entry |
| U4.S2 | Multi-step equations (OpenStax 8.4 / 8.EE.C.7) | Embed Unit 3 negative distribution traps; 60% integer / 40% reduced fractional solutions (denominators ≤ 9) | Keypad entry |
| U4.S3 | Variables on both sides & Special Cases (OpenStax 8.4 / 8.EE.C.7.a) | Standard + Identity (0 = 0 → Infinitely Many) + Contradiction (3 = -5 → No Solution); pair 4x = 0 (x = 0) against No Solution | Keypad entry + No Solution / Infinite tiles |
| U4.S4 | Clearing fractions & decimals (OpenStax 8.6 / 8.EE.C.7.b) | LCD ∈ {4, 6, 8, 10, 12}; must include at least one standalone integer constant; decimals limited to tenths/hundredths | Keypad entry |
| U4.S5 | Literal equations & formulas (OpenStax 9.7 / HSA-CED.A.4) | d=rt, A=(1/2)bh, P=2l+2w, I=Prt, C=(5/9)(F-32), and Ax + By = C solved for y | 4-tile Multiple Choice (distractors encode sign/division errors); free-response on desktop |
| U4.S6 | Linear equation modeling (OpenStax 9.1–9.2 / HSA-CED.A.1) | 4 archetypes: flat fee + rate, break-even comparison, algebraic perimeter, consecutive integers | Mobile Signature Drill: 4-tile Equation Setup Only (no solving) |
Misconception & Error-Analysis Rules
Same operation on the same side instead of balancing across =.
Forgetting to multiply standalone constants when clearing fractions (mandatory WWC Error Analysis item).
Confusing x = 0 with No Solution.
Literal variable freeze: Always teach 2x + 3y = 12 side-by-side with Ax + By = C.
Widget, Word Problems & Assessment
Desktop SVG Widget: Interactive Balance Hanger (1/2-step) + Live Operation Chooser (student selects an operation applied to both sides and watches the KaTeX equation transform honestly step-by-step).
Word Problems: Desktop = 4-box structured workspace (Define → Write → Solve → Check). Mobile = 4-tile Equation Setup Only.
Printable Unit 4 Test (Forms A, B, C — 20 items): U4.S1 (3), U4.S2 (4), U4.S3 (4: 2 standard, 1 No Solution, 1 Infinite), U4.S4 (3: 2 fraction-clearing w/ constants, 1 decimal), U4.S5 (3, incl. Ax + By = C for y), Error Analysis (1), Full Word Problems (2).