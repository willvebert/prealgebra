Curriculum & Misconception Blueprint — Part 2 (Units 5–9 & Milestone Exams)
Pedagogical Grounding & Locked Decisions
Synthesized OER & Research Frameworks: OpenStax Prealgebra 2e & Elementary Algebra 2e (CC-BY 4.0), Illustrative Mathematics Grades 7–8 (CC-BY), Common Core State Standards (Grades 7–8 & Algebra I Readiness), What Works Clearinghouse (WWC) Intervention Guide (worked examples paired with "Spot the Illegal Step" error analysis), and the Charles A. Dana Center (Intensification vs. Remediation).
Calculator Policy (Units 5–9): Strictly disabled for Units 5–8. In Unit 9, no calculator is permitted for $\pi$-exact formulas, Pythagorean triples, simplified radicals, algebraic angle pairs, or clean integer means; a built-in 4-function + $\sqrt{}$ calculator unlocks only on items explicitly tagged allowCalculator: true (decimal-rounding / real-world data items) inside the desktop app.
Unit 9 Mobile Keypad (π Key): Add a contextual π button strictly inside Unit 9 mobile drills so learners enter exact circle/cylinder answers (e.g., 25π) cleanly without cluttering the keypad for Units 0–8.
Assessment Structure & Homeschool Split:
Unit Tests (Units 5–9): 20 items per test across 3 seeded parallel forms (Form A unlocked as self-paced Practice Check; Forms B & C + all Answer Keys locked behind Mentor PIN).
Cumulative Check-Ins 2 & 3: 18 items each, 2 parallel forms (A, B), with skill-tagged Answer Keys.
Cumulative Final Exam: 30 items, 2 parallel forms (A, B), scored across 5 Algebra I Readiness Domains (Domains A–E).
Embedded Printed Grids: Printable Unit 8 tests and the Cumulative Final Exam embed crisp inline SVG $[-8, 8]$ coordinate grids directly beside every graphing item so no separate graph paper is needed.
Prerequisite Refresher Links: Each sub-skill maps to its upstream bottleneck so the UI can surface a 1-click "Need a quick refresher?" link after 3 consecutive misses.
--------------------------------------------------------------------------------
Unit 5: Linear Inequalities (Week 5 — Bridge + Midpoint Spiral)
Core Bottleneck: Triggering the sign-flip rule on the wrong cue—flipping whenever subtracting or whenever any negative appears on the right-hand side ($3x < -12 \to x > -4$)—while forgetting to flip when dividing by a negative. Secondary gaps: reading variable-on-right forms ($7 > x$) backward and confusing compound AND (intersection) with OR (union).
Cut: Interval notation $(-\infty, 4]$ and absolute-value inequalities (save for Algebra I).
Refresher Links: U1.S2 (signed arithmetic), U3.S3 (negative distribution), U4.S2 (multi-step inverse ops).
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U5.S1 | Notation, open vs. closed boundaries, & variable-on-right reading (OpenStax Elem. Alg. 2.5 / 7.EE.B.4.b) | Integer & half-integer boundaries in $[-10, 10]$; 50% generated with variable on the right ($4 \le x$) to break arrow-direction guessing | 4-tile graph-to-inequality matching |
| U5.S2 | 1-step & 2-step inequalities with sign-flip proof (OpenStax Elem. Alg. 2.5 / 7.EE.B.4.b) | Deliberately contrast paired forms: $ax < -b$ (no flip) vs. $-ax < b$ (flip) vs. $-ax < -b$ (flip); integer solutions | Keypad entry (<, >, ≤, ≥) + rapid "Flip or Keep?" sprint |
| U5.S3 | Multi-step inequalities (distribution & variables on both sides) (OpenStax Elem. Alg. 2.5 / HSA-REI.B.3) | Embed Unit 3 negative distribution traps; 60% integer / 40% clean reduced fractions (denominators $\in \{2, 3, 4, 5\}$) | Keypad entry + 4-tile number-line match |
| U5.S4 | Compound inequalities (AND / OR) (OpenStax Elem. Alg. 2.6 / HSA-REI.B.3) | AND sandwiched ($a < mx + b \le c$, including negative middle coefficients like $-5 < -2x + 1 \le 9$); OR disjoint pairs; clean integer boundaries in $[-9, 9]$ | 4-tile number-line graph matching + keypad endpoint entry |
| U5.S5 | Inequality language & boundary modeling (7.EE.B.4.b / HSA-CED.A.1) | High-trap English phrases: "at least", "at most", "no more than", "no fewer than", "exceeds", "cannot surpass" | Mobile Signature Drill: 4-tile Boundary & Sign Picker |
Misconception & Error-Analysis Matrix (WWC Lens)
| Misconception | Classic Wrong Work | Buggy Rule | Engine Distractor / Diagnostic Rule |
| --- | --- | --- | --- |
| Phantom sign flip | $4x < -20 \implies x > -5$ | Flipping whenever the right-hand side is negative instead of when the divisor is negative | Pair $4x < -20$ right next to $-4x < 20$ in drills and Unit 5 Test |
| Arrow-direction shading | Graphing $5 \ge x$ by shading right from $5$ | Following the direction the inequality symbol points instead of reading from $x$ | Always include the opposite-ray graph as a distractor when $x$ is on the right |
| Half-flip in compound AND | $-4 < -2x \le 6 \implies 2 > x \le -3$ | Flipping only one inequality sign when dividing a three-part compound inequality by a negative | Mandatory WWC "Spot the Illegal Step" item in Lesson 5.4 |
| Inclusive vs. strict swap | "At most 1,200" $\to w < 1200$ | Confusing "at most" with strictly less than, or "at least" with $\le$ | Always include all four symbols ($\le, <, \ge, >$) in mobile tap-tiles |
Bug-Exposing Generator Rule (U5.S4): For sandwiched AND inequalities with a negative middle coefficient ($a < -mx + b \le c$), require $a$ and $c$ to use different boundary types (one strict $<$, one inclusive $\le$) so learners must actively track both flipped signs.
Widget, Word Problems & Assessment
Desktop SVG Widget (IM Grade 7 Unit 6): Mirror-Flip Inequality Number Line & Compound Dual-Ray (see 02c-interactive-widgets-spec.md).
Word-Problem Split:
Desktop (4-Box Scaffolder): Budget caps (fixed cost + per-item cost $\le$ budget), minimum final test score for an average $\ge 80$, and safe operating temperature ranges (compound AND).
Mobile PWA (4-Tile Tap): 1–2 sentence Boundary & Sign Picker ("The elevator holds at most 1,200 lbs. Current load is $w$." $\to$ w ≤ 1200 | w < 1200 | w ≥ 1200 | w > 1200).
Printable Unit 5 Test (Forms A, B, C — 20 items): U5.S1 (3, incl. 2 variable-on-right) | U5.S2 (4, paired flip/no-flip contrasts) | U5.S3 (5, incl. negative distribution & variables on both sides) | U5.S4 (4: 2 AND incl. 1 negative middle coeff, 2 OR) | U5.S5 (1 boundary translation) | Error Analysis (1: phantom sign flip or compound half-flip) | Full Word Problems (2: 1 budget cap, 1 minimum-average or range).
--------------------------------------------------------------------------------
Unit 6: Ratios, Proportions & Percent Change (Week 6 — Bridge)
Core Bottleneck: Blind cross-multiplication collapses on binomial numerators ($\frac{x + 2}{5} = \frac{3}{4} \to 4x + 2 = 15$). With percents, learners confuse discount amount with sale price and fall for the reverse-percent trap (taking $20\%$ of the sale price instead of dividing by $0.80$).
Cut: Ugly multi-decimal tax/tip arithmetic ($8.375\%$ of $\$47.83$) and the rigid "is over of" slogan. Standardize on the percent equation ($\text{Part} = \text{Rate} \times \text{Whole}$) and multiplier form ($(1 \pm r)P$).
Refresher Links: U2.S3 (pre-canceling fractions), U2.S5 (FDP benchmarks), U3.S3 (distribution), U4.S2 (multi-step equations).
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U6.S1 | Ratios, unit rates, & proportional tables (OpenStax 5.6 / 7.RP.A.1–2) | Exact integer or clean half/quarter unit rates; non-proportional tables include a hidden constant $+b$ so learners check $y/x$ across multiple rows | Keypad numeric entry + Proportional / Not Proportional tiles |
| U6.S2 | Algebraic proportions (OpenStax 6.5 / 7.RP.A.2) | $\frac{x + a}{b} = \frac{c}{d}$ and $\frac{x + a}{b} = \frac{x + c}{d}$ yielding clean integer or reduced fractional solutions (denoms $\le 8$) | Keypad entry |
| U6.S3 | Dimensional analysis / unit conversion (OpenStax 7.5 / HSN-Q.A.1) | 1- and 2-step conversions ($\text{in}\leftrightarrow\text{ft}\leftrightarrow\text{yd}$, $\text{sec}\leftrightarrow\text{min}\leftrightarrow\text{hr}$, metric prefixes, $\text{ft/sec}\to\text{mi/hr}$); factors pre-cancel cleanly mentally | 4-tile conversion-factor setup + keypad final value |
| U6.S4 | Mental-math percent equation (OpenStax 6.1–6.2 / 7.RP.A.3) | Percents restricted to $\{5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150\}\%$; bases divisible by $10, 20$, or $4$ (for $25\%/75\%$); cover all 3 unknowns (Part, Percent, Whole) | Rapid mental percent sprint |
| U6.S5 | Percent increase/decrease & reverse-percent (OpenStax 6.2–6.3 / 7.RP.A.3) | Clean multiplier inverses (e.g., $0.80p = 64 \implies p = 80$; $1.25p = 150 \implies p = 120$; $0.75p = 90 \implies p = 120$) | Mobile Signature Drill: 4-tile Percent Direction & Multiplier ID + mental % change keypad |
Misconception & Error-Analysis Matrix (WWC Lens)
| Misconception | Classic Wrong Work | Buggy Rule | Engine Distractor / Diagnostic Rule |
| --- | --- | --- | --- |
| Unprotected binomial cross-product | $\frac{x + 3}{4} = \frac{5}{2} \implies 2x + 3 = 20$ | Multiplying only the $x$ term when cross-multiplying a binomial | Mandatory WWC Error Analysis item; auto-flag 2x + 3 error in hints |
| Wrong denominator in % change | Price drops from $\$50$ to $\$40$: $\frac{10}{40} = 25\%$ | Dividing change by the new value instead of the original value | Generate pairs where both $\frac{\Delta}{\text{old}}$ and $\frac{\Delta}{\text{new}}$ are clean percents ($50\to 40$ gives $20\%$ vs. $25\%$) |
| Reverse-percent add-back | After $20\%$ off, item costs $\$80 \implies$ original was $80 + 0.20(80) = \$96$ | Taking the percentage of the sale price instead of solving $0.80p = 80$ | Always include $96 alongside $100 in distractors and explicitly contrast them in Lesson 6.5 |
| Upside-down conversion factor | $4\text{ ft} \times \frac{1\text{ ft}}{12\text{ in}}$ | Multiplying instead of matching diagonal numerator/denominator units | Visual unit-cancellation check refuses to cancel if both units sit in the numerator |
Bug-Exposing Generator Rule (U6.S5): For reverse-percent problems, choose sale prices divisible by both $(1 - r)$ and $10$ (like $\$80$ after $20\%$ off, or $\$60$ after $25\%$ off) so the buggy "add $20\%$ of sale price" method yields a tempting clean integer ($\$96$ or $\$75$).
Widget, Word Problems & Assessment
Desktop SVG Widget (IM Grade 7 Units 2 & 4): Percent-Stretch Double Number Line & Unit-Cancellation Dominoes (see 02c-interactive-widgets-spec.md).
Word-Problem Split:
Desktop (4-Box Scaffolder): Sequential discount + tax ($20\%$ off then $10\%$ tax $\neq 10\%$ off), map/blueprint scaling, best-buy unit-rate comparisons, science unit conversions, and reverse-percent paycheck/retail problems.
Mobile PWA (4-Tile Tap): 4-tile Percent Multiplier ID ("A jacket originally costing $p$ is discounted by 20%. Which expression gives the sale price?" $\to$ 0.80p | 0.20p | p - 0.20 | 1.20p) and Proportion Setup Picker.
Printable Unit 6 Test (Forms A, B, C — 20 items): U6.S1 (3: unit rate + proportional table check) | U6.S2 (4, incl. 2 binomial cross-products) | U6.S3 (3: 1-step & 2-step dimensional analysis) | U6.S4 (4: find part, find %, find whole) | U6.S5 (3: % change, markup/discount, reverse-percent) | Error Analysis (1: dropped parentheses in proportion or reverse-percent add-back) | Full Word Problems (2: 1 scale/rate, 1 multi-step discount/reverse-percent).
--------------------------------------------------------------------------------
Milestone Gate: Cumulative Check-In 2 (After Unit 6)
Scope: Units 4–6 mastery with Units 1–3 spiral; 2 seeded parallel forms (Form A, Form B); 18 items with a skill-tagged Answer Key ([U4.S4], [U5.S2], [U6.S5], etc.).
Blueprint Weighting:
Spiral (Units 1–3 — 4 items): Signed PEMDAS w/ fraction bar (U1.S5), signed fraction add/sub (U2.S2), negative distribution (U3.S3), GCF factoring (U3.S4).
Unit 4 (5 items): Multi-step w/ fractional solution (U4.S2), Identity/No Solution (U4.S3), clearing fractions w/ integer constant (U4.S4), literal $Ax + By = C$ for $y$ (U4.S5), word-problem setup (U4.S6).
Unit 5 (4 items): Paired flip/no-flip (U5.S2), multi-step inequality + number line (U5.S3), compound AND/OR (U5.S4), boundary translation (U5.S5).
Unit 6 (5 items): Algebraic proportion (U6.S2), dimensional analysis (U6.S3), mental % equation (U6.S4), reverse-percent (U6.S5), Error Analysis (1 item).
--------------------------------------------------------------------------------
Unit 7: Exponents, Roots & Scientific Notation (Week 7 — Bridge)
Core Bottleneck: Treating exponent rules as arbitrary slogans so rules collide ($x^2 \cdot x^3 = x^6$, $(2x^3)^2 = 2x^6$, $x^0 = 0$, and $2^{-3} = -6$ or $-8$). With radicals, dividing by $2$ ($\sqrt{50} = 25$) or stopping before extracting the largest square factor ($\sqrt{72} = 2\sqrt{18}$).
Cut: Rational exponents ($x^{2/3}$), rationalizing binomial denominators, adding/subtracting unlike radicals (Algebra I), and hand-computed decimal square-root algorithms.
Refresher Links: U0.S3 (prime factorization), U1.S4 (sign-exponent traps $-3^2$ vs $(-3)^2$), U2.S1 (fraction reduction).
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U7.S1 | Product, quotient, & power-of-a-power rules (OpenStax 10.2 / 8.EE.A.1) | Numeric bases $\{2, 3, 5, 10\}$ and monomials with coefficients inside powers ($(-3x^2y^4)^3$); exponents $\in [1, 9]$; forbid $(2, 2)$ pairs | Keypad algebraic entry (^ key) |
| U7.S2 | Zero & negative exponents (OpenStax 10.4 / 8.EE.A.1) | Contrast $5x^0 = 5$ vs. $(5x)^0 = 1$; $2^{-3} = \frac{1}{8}$ vs. $(-2)^{-3} = -\frac{1}{8}$; simplify $\frac{x^{-2}y^3}{x^4y^{-1}}$ with positive exponents only | Paired contrast tiles + keypad entry |
| U7.S3 | Perfect squares ($1^2\text{--}15^2$), cubes ($1^3\text{--}6^3$), & bounding roots (OpenStax 5.7 / 8.EE.A.2, 8.NS.A.2) | Exact recall of $1\text{--}225$ squares and $1\text{--}216$ cubes; consecutive-integer bounding ($7 < \sqrt{54} < 8$) | Timed recall sprint + consecutive-integer entry |
| U7.S4 | Simplifying square roots (exact radicals) (OpenStax Elem. Alg. 9.2) | Radicands $n \le 200$ of form $k^2 \cdot m$ ($m \in \{2, 3, 5, 6, 7, 10\}$ square-free); include double-square traps ($\sqrt{72}, \sqrt{48}, \sqrt{96}$) and front coefficients ($3\sqrt{20} = 6\sqrt{5}$) | Keypad entry (√ key); auto-prompts "Keep simplifying—a square factor remains!" if learner enters $2\sqrt{18}$ |
| U7.S5 | Scientific notation: converting & multiplying/dividing (OpenStax 10.5 / 8.EE.A.3–4) | Clean mantissas $\{1.5, 2, 2.5, 3, 4, 5, 6, 8\}$; 50% require renormalization (e.g., $20 \times 10^8 \to 2 \times 10^9$ or $0.25 \times 10^{-3} \to 2.5 \times 10^{-4}$) | Keypad entry + 4-tile renormalization picker |
Misconception & Error-Analysis Matrix (WWC Lens)
| Misconception | Classic Wrong Work | Buggy Rule | Engine Distractor / Diagnostic Rule |
| --- | --- | --- | --- |
| Multiplying exponents on product rule | $x^2 \cdot x^3 = x^6$ | Confusing product rule ($a+b$) with power-of-a-power rule ($a\cdot b$) | Never generate $x^2 \cdot x^2$ (since $2+2 = 2\cdot 2 = 4$ masks the bug) |
| Skipping the coefficient in power-of-a-product | $(3x^4)^2 = 3x^8$ | Applying the outer exponent only to the variable | Mandatory WWC Error Analysis item |
| Negative exponent = negative number | $2^{-3} = -6$ or $-8$ | Treating the negative exponent as multiplication by $-1$ instead of a reciprocal | Always include -6, -8, 1/6, and 1/8 as options in contrast drills |
| Radical distributes over addition | $\sqrt{9 + 16} = 3 + 4 = 7$ | Applying $\sqrt{a\cdot b} = \sqrt{a}\sqrt{b}$ illegally to addition | Include $\sqrt{9 + 16}$ vs. $\sqrt{9\cdot 16}$ contrast in Lesson 7.3 (bridges to Unit 9 Pythagorean Theorem) |
| Wrong shift on sci-notation renormalization | $24 \times 10^5 = 2.4 \times 10^4$ | Moving decimal left and subtracting $1$ from exponent instead of adding $1$ | Reinforce balance: "Mantissa got 10× smaller $\implies$ power of 10 gets 10× bigger" |
Widget, Word Problems & Assessment
Desktop SVG Widget (IM Grade 8 Unit 7): Exponent Expander, Division Ladder & Radical Extractor (see 02c-interactive-widgets-spec.md).
Word-Problem Split:
Desktop (4-Box Scaffolder): Scientific-notation ratio comparisons ("How many times larger is $6\times 10^{24}$ than $3\times 10^{20}$?"), light-travel distance ($d = rt$ in scientific notation), and square area $\to$ exact radical side length.
Mobile PWA (4-Tile Tap): 4-tile Order-of-Magnitude & Sci-Notation Setup + rapid exponent-trap contrasts ($5x^0$ vs. $(5x)^0$).
Printable Unit 7 Test (Forms A, B, C — 20 items): U7.S1 (4, incl. power-of-product w/ negative coefficient) | U7.S2 (4, incl. $5x^0$ vs. $(5x)^0$ and negative-exponent quotient) | U7.S3 (3: perfect sq/cube + integer bounding) | U7.S4 (4, incl. double-square trap & front coefficient) | U7.S5 (3: convert, multiply w/ renormalize, divide w/ negative exponent) | Error Analysis (1: $2^{-3} = -6$ or $(3x^4)^2 = 3x^8$) | Word Problem (1: scientific notation ratio/product).
--------------------------------------------------------------------------------
Unit 8: The Coordinate Plane & Linear Relationships (Week 8 — Core)
Core Bottleneck: The crowning Algebra I bridge connecting tables, graphs, and equations. Four breakdowns dominate: inverting slope ($\frac{\Delta x}{\Delta y}$), dropping double negatives in $y_2 - y_1$, confusing $m = 0$ (horizontal, $y = c$) with $m = \text{undefined}$ (vertical, $x = c$), and reading $\Delta y$ off a table without dividing by $\Delta x$.
Cut: Point-slope form ($y - y_1 = m(x - x_1)$), parallel/perpendicular proofs, 2-variable linear inequalities, and systems of equations (Algebra I).
Refresher Links: U1.S2 (signed subtraction / double negatives), U1.S3 (zero division rules), U2.S1 (reducing fractions), U4.S5 (solving $Ax + By = C$ for $y$).
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | No-Calculator Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U8.S1 | Plotting points, quadrants, & testing solutions $(x, y)$ (OpenStax 11.1–11.2 / 6.NS.C.6) | Lattice points in $[-8, 8]^2$ (incl. points on axes); test ordered pairs in $Ax + By = C$ and $y = mx + b$ using negative coordinates | Keypad / Yes-No solution test |
| U8.S2 | Slope from two points & graphs (OpenStax 11.4 / 8.EE.B.6) | $m = \frac{y_2 - y_1}{x_2 - x_1}$ with negative coordinates; include zero slope ($y_1 = y_2$) and undefined slope ($x_1 = x_2$); reduced improper fractions only; forbid $m = \pm 1$ on formula mastery items | Keypad slope sprint + Undefined tile |
| U8.S3 | $x$- & $y$-intercepts and tables of values (OpenStax 11.3 / 8.F.A.3) | Standard form $Ax + By = C$ where both $A$ and $B$ divide $C$ evenly (integer intercepts in $[-8, 8]$) | Keypad ordered-pair / intercept entry |
| U8.S4 | Graphing $y = mx + b$, special lines ($x=c, y=c$), & rearranging $Ax + By = C$ (OpenStax 11.5 / 8.EE.B.6) | $b \in [-7, 7]$, $m \in \{\pm 1, \pm 2, \pm 3, \pm\frac{1}{2}, \pm\frac{1}{3}, \pm\frac{2}{3}, \pm\frac{3}{2}, \pm\frac{3}{4}, 0\}$; direct payoff from U4.S5 | 4-tile Match Equation to Mini-SVG Graph + identify $m$ & $b$ after rearranging |
| U8.S5 | Writing $y = mx + b$ from a graph, table, or $m$ & $(0, b)$ (OpenStax 11.5 / 8.F.B.4) | 50% of tables must use $\Delta x \neq 1$ (e.g., $x = 0, 2, 4, 6$ or $x = -2, 1, 4$); graphs show clean integer lattice points | Keypad equation entry or 4-tile equation picker |
| U8.S6 | Interpreting slope ($m$) & $y$-intercept ($b$) in context (8.F.B.4 / HSF-LE.B.5) | Realistic linear rate + initial value contexts (draining tank, phone battery, savings account, rideshare fare) | Mobile Signature Drill: 4-tile Slope vs. Intercept Role ID |
Misconception & Error-Analysis Matrix (WWC Lens)
| Misconception | Classic Wrong Work | Buggy Rule | Engine Distractor / Diagnostic Rule |
| --- | --- | --- | --- |
| Inverted slope formula | $m = \frac{x_2 - x_1}{y_2 - y_1}$ | Putting run over rise because $x$ comes first in $(x, y)$ | Never generate $m = \pm 1$ on formula mastery items (since $\frac{1}{1}$ hides the flip) |
| Mismatched subtraction order | $\frac{y_2 - y_1}{x_1 - x_2}$ | Subtracting in opposite directions between numerator and denominator (produces $-m$) | Mandatory WWC Error Analysis item |
| Skipping $\Delta x$ in tables | Table $(0, 3), (2, 9), (4, 15) \implies m = 6$ | Reading $\Delta y$ as slope without dividing by $\Delta x = 2$ | 50% of U8.S5 tables use $\Delta x \in \{2, 3, 4\}$ |
| Zero vs. Undefined swap | Calling a vertical line $m = 0$ or writing $y = 4$ for a vertical line through $(4, 0)$ | Confusing $\frac{0}{5} = 0$ with $\frac{5}{0} = \text{undefined}$ | Spiral U1.S3 zero-division proof directly into Lesson 8.2 |
Widget, Word Problems & Assessment
Desktop SVG Widget (IM Grade 8 Unit 3): Live Coordinate Plane & Slope-Triangle Explorer ([-8, 8] grid; see 02c-interactive-widgets-spec.md).
Word-Problem Split:
Desktop (4-Box Scaffolder): Build $y = mx + b$ from a verbal scenario or table, graph it, predict a future value, and solve for the $x$-intercept (when a tank empties or a balance hits $\$0$).
Mobile PWA (4-Tile Tap): 4-tile Slope vs. Intercept Role ID ("A tank drains according to $V = 500 - 15t$, where $t$ is minutes. What does $-15$ represent?") + Match Equation to Mini-SVG Graph.
Printable Unit 8 Test (Forms A, B, C — 20 items; includes inline SVG [-8, 8] coordinate grids next to graphing items): U8.S1 (2) | U8.S2 (4: 2 two-point w/ negatives, 1 graph slope, 1 zero/undefined) | U8.S3 (3: intercepts & table) | U8.S4 (4: 2 graph from $y=mx+b$, 1 rearrange $Ax + By = C$ to find $m$ & $b$, 1 horizontal/vertical line) | U8.S5 (3: from graph, from table w/ $\Delta x \neq 1$, from $m$ & $b$) | U8.S6 (1 role ID) | Error Analysis (1: $\frac{\Delta x}{\Delta y}$ flip or mismatched subtraction order) | Full Word Problems (2: write linear model, interpret $m$ & $b$, and find $x$-intercept).
--------------------------------------------------------------------------------
Unit 9: Formula Geometry & Data — Flex B (Week 9 + Capstone)
Core Bottleneck: Treating geometry as disconnected formulas instead of Unit 4 literal equations attached to diagrams. Four primary score killers: confusing perimeter vs. area, plugging diameter into $r$, plugging the hypotenuse into a leg slot of $a^2 + b^2 = c^2$, and forgetting to sort a list before finding the median.
Cut: Formal geometric proofs, trigonometry, cone/pyramid surface area, IQR/box plots, and standard deviation.
Refresher Links: U4.S2 (linear equations for angle pairs), U4.S5 (reverse formulas), U7.S3 (perfect squares), U7.S4 (simplifying square roots).
Sub-Skills & engine.js Constraints
| ID | Sub-Skill (OpenStax / CCSS) | Calculator & Number Constraints | Drill Mode (Mobile PWA) |
| --- | --- | --- | --- |
| U9.S1 | Angle pairs & triangle angle sum (OpenStax 9.3–9.4 / 7.G.B.5) | No calc. Complementary ($90^\circ$), supplementary ($180^\circ$), vertical ($=$), triangle sum ($180^\circ$) with algebraic angle expressions ($(2x + 15)^\circ$, $(3x - 5)^\circ$) spiraling Unit 4 | Keypad angle/equation entry + 4-tile setup picker |
| U9.S2 | Perimeter, area, & circumference (plus reverse-formula) (OpenStax 9.4–9.5 / 7.G.B.4, 7.G.B.6) | No calc. Rectangles, triangles, trapezoids, circles (exact in terms of $\pi$); 50% of circle items give diameter $d$; include reverse-formula items (given Area & base, find $h$) | Keypad entry (contextual π key) + 4-tile formula picker |
| U9.S3 | Volume of prisms & cylinders (OpenStax 9.6 / 7.G.B.6, 8.G.C.9) | No calc. $V = lwh$, $V = Bh$, $V = \pi r^2 h$ (exact in terms of $\pi$); include solving for missing height $h$ | Keypad entry (contextual π key) |
| U9.S4 | Pythagorean theorem ($a^2 + b^2 = c^2$) (OpenStax 9.4 / 8.G.B.7) | Tier 1 (no calc): Triples $(3,4,5), (5,12,13), (8,15,17), (7,24,25)$ & multiples $(6,8,10), (9,12,15), (10,24,26)$—50% missing leg, 50% hypotenuse. Tier 2 (no calc): Exact simplified radicals ($\sqrt{45} = 3\sqrt{5}$). Tier 3 (Desktop allowCalculator: true): Round non-triples to nearest tenth | Mobile Signature Drill: 4-tile Right-Triangle Setup + keypad triples/radicals (√ key) |
| U9.S5 | Center & spread: mean, median, mode, range, & missing value (OpenStax 5.5 / 6.SP.B.5) | No calc: 5–7 unsorted integers whose sum divides evenly for mean; odd & even counts for median; algebraic missing-score mean ($\frac{78+84+90+x}{4}=85$). Desktop allowCalculator: true: 1–2 realistic decimal data sets | Keypad numeric entry |
Misconception & Error-Analysis Matrix (WWC Lens)
| Misconception | Classic Wrong Work | Buggy Rule | Engine Distractor / Diagnostic Rule |
| --- | --- | --- | --- |
| Adding on a missing-leg problem | Hypotenuse $13$, leg $12 \implies x^2 = 12^2 + 13^2$ | Blindly plugging both given numbers into $a$ and $b$ without locating the $90^\circ$ corner | 50% missing-leg generation; mobile tap-tiles always contrast x² + 12² = 13² vs. 12² + 13² = x² |
| Forgetting the final square root | $3^2 + 4^2 = 25 \implies c = 25$ | Stopping after adding squares | Always include $c^2$ (25) as a distractor alongside $c$ (5) |
| Diameter plugged in as radius | Circle with $d = 10 \implies A = 100\pi$ | Substituting the first visible number into $\pi r^2$ | Always include $d^2\pi$ alongside $(d/2)^2\pi$ in distractors |
| Unsorted median | Middle value of $\{14, 5, 22, 8, 11\}$ reported as $22$ | Picking the middle position without sorting first | Generator constraint: Reject any unsorted list where the raw middle element equals the true median |
| Confusing supplementary with equal | Setting adjacent linear-pair angles equal: $2x + 10 = 3x - 20$ | Treating every angle-pair diagram like vertical angles | Pair vertical-angle and linear-pair diagrams side-by-side in Lesson 9.1 |
Widget, Word Problems & Assessment
Desktop SVG Widget (IM Grades 7–8): Formula-Slot Geometry Proof & Outlier Balance Beam (see 02c-interactive-widgets-spec.md).
Word-Problem Split:
Desktop (4-Box Scaffolder): Ladder-against-wall and diagonal distance problems (using built-in 4-function + $\sqrt{}$ calculator when non-triple), fencing vs. sodding (perimeter vs. area), cylindrical tank volume, and "what score on the next exam raises your average to $85$?"
Mobile PWA (4-Tile Tap): 4-tile Formula & Right-Triangle Setup ("A 13-ft ladder leans against a wall, reaching 12 ft high. Which equation finds the base distance $x$?" $\to$ x² + 12² = 13² | 12² + 13² = x² | x + 12 = 13 | x² - 12² = 13²).
Printable Unit 9 Test (Forms A, B, C — 20 items): U9.S1 (4: comp/supp/vertical/triangle w/ algebra) | U9.S2 (4: area/perim, circle w/ diameter in $\pi$, reverse-formula) | U9.S3 (3: prism, cylinder in $\pi$, missing height) | U9.S4 (4: 1 hypotenuse triple, 1 missing-leg triple, 1 simplified radical, 1 decimal-rounding w/ calculator icon) | U9.S5 (2: unsorted mean/median/mode/range + missing-value mean) | Error Analysis (1: diameter-as-radius or hypotenuse-as-leg) | Full Word Problems (2: 1 ladder/diagonal, 1 area-vs-perimeter or target-average).
--------------------------------------------------------------------------------
Milestone Gate: Cumulative Check-In 3 (After Unit 9)
Scope: Units 7–9 mastery with Units 1–6 spiral; 2 seeded parallel forms (Form A, Form B); 18 items with a skill-tagged Answer Key (and inline SVG [-8, 8] grids on graphing items).
Blueprint Weighting:
Spiral (Units 1–6 — 4 items): Signed fraction/complex fraction (U2.S4), multi-step equation w/ clearing (U4.S4), compound inequality (U5.S4), reverse-percent (U6.S5).
Unit 7 (5 items): Power-of-product w/ coefficient (U7.S1), zero/negative exponent quotient (U7.S2), simplified radical w/ double-square trap (U7.S4), scientific notation multiply/divide w/ renormalization (U7.S5), Error Analysis (1 item).
Unit 8 (5 items): Two-point slope w/ negatives (U8.S2), rearrange $Ax + By = C$ to find $m$ & $b$ (U8.S4), graph line (U8.S4), write $y = mx + b$ from table w/ $\Delta x \neq 1$ (U8.S5), role ID (U8.S6).
Unit 9 (4 items): Algebraic angle pair (U9.S1), circle/cylinder in terms of $\pi$ (U9.S2/U9.S3), missing-leg Pythagorean (U9.S4), missing-score mean (U9.S5).
--------------------------------------------------------------------------------
Capstone: Cumulative Final Exam — Algebra I Readiness Assessment
Scope & Format: Comprehensive Units 1–9 assessment; 2 seeded parallel forms (Form A, Form B); 30 items (~50–60 minutes); includes embedded inline SVG [-8, 8] coordinate grids beside graphing items. Strictly no calculator on Items 1–28; built-in 4-function + $\sqrt{}$ calculator permitted only on Items 29–30 if a non-triple decimal Pythagorean/data item is included.
Algebra I Readiness Domain Breakdown (Printed on Mentor Answer Key & Mentor Check-In Dashboard): Groups all 30 items into 5 Readiness Domains so the remote mentor can pinpoint any remaining bottleneck before Algebra I:
| Readiness Domain | Units | Item Count | Exact Sub-Skill Blueprint |
| --- | --- | --- | --- |
| Domain A: Number Sense & Rational Fluency | Units 1–2 | 6 | U1.S4 (sign-exponent), U1.S5 (signed PEMDAS w/ fraction bar), U2.S2 (signed fractions), U2.S3 (pre-cancel multiply/divide), U2.S4 (complex fraction), U2.S5 (FDP benchmark) |
| Domain B: Algebraic Structure | Unit 3 | 4 | U3.S1 (negative/fractional eval), U3.S3 (negative distribution trap), U3.S4 (negative GCF factor), U3.S5 (phrase translation) |
| Domain C: Equations, Inequalities & Proportions | Units 4–6 | 9 | U4.S2 (multi-step w/ fractional answer), U4.S3 (Identity/No Solution), U4.S4 (clearing fractions), U4.S5 ($Ax+By=C$ for $y$), U5.S3 (multi-step inequality), U5.S4 (compound AND/OR), U6.S2 (algebraic proportion), U6.S5 (reverse-percent), U4.S6 (multi-step word problem) |
| Domain D: Exponents, Radicals & Linear Models | Units 7–8 | 7 | U7.S1 (exponent laws w/ coeff), U7.S2 (zero/negative exponents), U7.S4 (simplified radical), U7.S5 (sci. notation op), U8.S2 (slope w/ negatives), U8.S4 (rearrange & graph $y=mx+b$), U8.S5/U8.S6 (write & interpret model from table w/ $\Delta x \neq 1$) |
| Domain E: Formula Geometry & Data | Unit 9 | 4 | U9.S1 (algebraic angle pair), U9.S2/U9.S3 ($\pi$-exact or reverse-formula), U9.S4 (missing-leg Pythagorean), U9.S5 (missing-score mean) |
Readiness Placement Rubric (Printed on Mentor Key)
Algebra I Ready: $\ge 80\%$ overall ($\ge 24/30$) AND $\ge 75\%$ in Core Domains A, B, C, and D.
Conditional Ready (Targeted Drill Prescription): $70\text{--}79\%$ overall OR $< 70\%$ in any single Core Domain — Mentor assigns the flagged unit(s) in the Mobile PWA Leitner Queue for a 1-week targeted sprint before Algebra I.
Targeted Review & Retake: $< 70\%$ overall ($< 21/30$) — Review flagged domains together during check-ins and administer parallel Form B.