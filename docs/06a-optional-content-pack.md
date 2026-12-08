Optional v2 Content Pack (

06a-optional-content-pack.md

)

Status:

 Optional Pick-and-Choose Add-On (does 

not

 modify locked 

01

–

05

 core specs).




Target Files (When Enabled):

 

optional-content.js

 (new flat static module), optional hooks in 

index.html

, 

drill.html

, 

engine.js

, and 

styles.css

.




Design Alignment:

 Strictly obeys all 

01

–

05

 guardrails — zero classroom jargon (

no "Remediation", "Triage", "Teacher Mode", "Period"

), no-calculator mental math across Units 0–8, synchronous offline KaTeX, light-default / dark-mode CSS tokens, and 

03-math-engine-and-generators.md

 canonical 

SKILL_ORDER

 IDs and misconception tags.

Each module below is completely self-contained. You can hand 

any single module

 to Antigravity later without building the others.


--------------------------------------------------------------------------------


Module 1: "Tricky English Phrases" Flip-Card Tab (Reference Drawer)

Where It Lives & Behavior

Adds a second tab (

"Tricky Phrases"

) beside the formulas inside the existing 

Reference Card

 drawer in 

index.html

.

Assessment Lock:

 Automatically hides the Reference Card drawer whenever 

mode === "assessment"

 (Form A/B/C Practice Checks, Cumulative Check-Ins, and Final Exam).

Interaction:

 Filterable by 

All / Expressions (U3) / Equations (U4) / Inequalities (U5)

. Clicking or pressing 

Enter

/

Space

 flips a card cleanly to reveal the KaTeX translation, the classic trap, and a 1-line memory anchor.

Drop-In Payload (

window.OptionalContent.PHRASE_CARDS

)

window.OptionalContent = window.OptionalContent || {};

window.OptionalContent.PHRASE_CARDS = [
  // --- Unit 3: Expressions & Reversal Traps ---
  {
    id: "ph-01",
    category: "Expressions",
    unit: 3,
    phrase: "7 less than a number n",
    translationLatex: "n - 7",
    trapLatex: "7 - n",
    rule: "\"Less than\" flips the order. Start with n, then take 7 away."
  },
  {
    id: "ph-02",
    category: "Expressions",
    unit: 3,
    phrase: "7 fewer than twice a number n",
    translationLatex: "2n - 7",
    trapLatex: "7 - 2n",
    rule: "\"Fewer than\" works just like \"less than\"—build 2n first, then subtract 7."
  },
  {
    id: "ph-03",
    category: "Expressions",
    unit: 3,
    phrase: "5 decreased by a number x",
    translationLatex: "5 - x",
    trapLatex: "x - 5",
    rule: "\"Decreased by\" keeps the EXACT left-to-right order: start at 5, drop by x."
  },
  {
    id: "ph-04",
    category: "Expressions",
    unit: 3,
    phrase: "a number x subtracted from 12",
    translationLatex: "12 - x",
    trapLatex: "x - 12",
    rule: "Whatever follows the word \"from\" goes FIRST."
  },
  {
    id: "ph-05",
    category: "Expressions",
    unit: 3,
    phrase: "the difference of a number n and 4",
    translationLatex: "n - 4",
    trapLatex: "4 - n",
    rule: "\"Difference of A and B\" stays in order: A − B."
  },
  {
    id: "ph-06",
    category: "Expressions",
    unit: 3,
    phrase: "twice the sum of x and 5",
    translationLatex: "2(x + 5)",
    trapLatex: "2x + 5",
    rule: "\"The sum of\" wraps (x + 5) in parentheses BEFORE you double it."
  },
  {
    id: "ph-07",
    category: "Expressions",
    unit: 3,
    phrase: "half the difference of y and 6",
    translationLatex: "\\frac{1}{2}(y - 6)",
    trapLatex: "\\frac{1}{2}y - 6",
    rule: "Wrap (y − 6) in parentheses first, then take half of the whole group."
  },
  {
    id: "ph-08",
    category: "Expressions",
    unit: 3,
    phrase: "the quotient of 15 and a number n",
    translationLatex: "\\frac{15}{n}",
    trapLatex: "\\frac{n}{15}",
    rule: "\"Quotient of A and B\" puts the FIRST item on top (A ÷ B)."
  },
  {
    id: "ph-09",
    category: "Expressions",
    unit: 3,
    phrase: "3 more than four times a number k",
    translationLatex: "4k + 3",
    trapLatex: "3(4k)",
    rule: "\"More than\" means add (+ 3), not multiply."
  },
  {
    id: "ph-10",
    category: "Expressions",
    unit: 3,
    phrase: "a number n squared, minus 9",
    translationLatex: "n^2 - 9",
    trapLatex: "(n - 9)^2",
    rule: "The comma pauses the action: square n first, then subtract 9."
  },
  {
    id: "ph-11",
    category: "Expressions",
    unit: 3,
    phrase: "the square of the sum of n and 3",
    translationLatex: "(n + 3)^2",
    trapLatex: "n^2 + 3",
    rule: "Build the sum (n + 3) inside parentheses first, then square the whole package."
  },

  // --- Unit 4 & 5: Equations vs. Inequalities ---
  {
    id: "ph-12",
    category: "Inequalities",
    unit: 5,
    phrase: "7 IS less than a number n",
    translationLatex: "7 < n",
    trapLatex: "n - 7",
    rule: "Spot the verb \"IS\"! \"7 less than n\" is subtraction (n − 7); \"7 IS less than n\" is an inequality (7 < n)."
  },
  {
    id: "ph-13",
    category: "Inequalities",
    unit: 5,
    phrase: "at most 50",
    translationLatex: "x \\le 50",
    trapLatex: "x \\ge 50",
    rule: "\"At most\" is a ceiling—50 is the highest allowed, so x can be 50 or lower."
  },
  {
    id: "ph-14",
    category: "Inequalities",
    unit: 5,
    phrase: "at least 18",
    translationLatex: "x \\ge 18",
    trapLatex: "x \\le 18",
    rule: "\"At least\" is a floor—18 is the minimum allowed, so x can be 18 or higher."
  },
  {
    id: "ph-15",
    category: "Inequalities",
    unit: 5,
    phrase: "no more than 120",
    translationLatex: "x \\le 120",
    trapLatex: "x < 120",
    rule: "120 itself is NOT more than 120, so the boundary 120 is INCLUDED (≤)."
  },
  {
    id: "ph-16",
    category: "Inequalities",
    unit: 5,
    phrase: "no fewer than 6",
    translationLatex: "x \\ge 6",
    trapLatex: "x < 6",
    rule: "\"No fewer than\" means 6 is the floor—6 or anything higher (≥)."
  },
  {
    id: "ph-17",
    category: "Inequalities",
    unit: 5,
    phrase: "exceeds 40",
    translationLatex: "x > 40",
    trapLatex: "x \\ge 40",
    rule: "To \"exceed\" means strictly go past—40 itself does NOT count (>)."
  },
  {
    id: "ph-18",
    category: "Inequalities",
    unit: 5,
    phrase: "fewer than 10 (or under 10)",
    translationLatex: "x < 10",
    trapLatex: "x \\le 10",
    rule: "Strictly below 10—10 itself does NOT count (<)."
  }
];


javascript


--------------------------------------------------------------------------------


Module 2: "Where You'll Use This in Algebra I" Peek Cards (Units 0–9)

Where It Lives & Behavior

Renders as a calm, compact card at the bottom of each unit's 

Unit Completion

 screen (and accessible via a subtle 

"Preview in Algebra I"

 toggle on the unit overview header).

Highlights the exact Prealgebra move in Indigo (

\color{#4f46e5}{...}

 in Light Mode; override with CSS class 

.alg1-highlight

 or swap hex to 

#818cf8

 in Dark Mode so contrast stays >= 4.5:1).

Drop-In Payload (

window.OptionalContent.ALG1_PEEK_CARDS

)

window.OptionalContent.ALG1_PEEK_CARDS = [
  {
    unit: 0,
    unitTitle: "Number Sense & Factoring Foundations",
    alg1Topic: "Factoring Quadratics",
    prealgebraMove: "Fast factor pairs & prime breakdown",
    problemLatex: "x^2 + 5x - 36 = (x + \\textcolor{#4f46e5}{9})(x - \\textcolor{#4f46e5}{4})",
    caption: "Spotting that 9 × 4 = 36 and 9 − 4 = 5 in two seconds.",
    whyItPaysOff: "Half of second-semester Algebra I is factoring quadratics. When multiplication facts and factor pairs feel automatic, you can focus on the algebra instead of hunting for numbers on scratch paper."
  },
  {
    unit: 1,
    unitTitle: "Signed Numbers & Order of Operations",
    alg1Topic: "The Quadratic Formula Discriminant",
    prealgebraMove: "Sign-exponent traps (−a)² & double negatives",
    problemLatex: "b^2 - 4ac \\;\\xrightarrow{a=2,\\;b=-5,\\;c=-3}\\; \\textcolor{#4f46e5}{(-5)^2} - 4(2)(\\textcolor{#4f46e5}{-3}) = 25 \\textcolor{#4f46e5}{+ 24} = 49",
    caption: "Wrapping (−5)² so it stays +25 and flipping −4(2)(−3) to +24.",
    whyItPaysOff: "Almost every missed Quadratic Formula problem in Algebra I comes down to writing −5² = −25 or dropping the minus sign inside −4ac. You already inoculated yourself against both traps."
  },
  {
    unit: 2,
    unitTitle: "Rational Numbers (Fractions & Decimals)",
    alg1Topic: "Point-Slope Form with Fractional Slopes",
    prealgebraMove: "Signed fraction arithmetic & pre-canceling",
    problemLatex: "y - \\frac{2}{3} = -\\frac{3}{4}(x - 2) \\implies y = -\\frac{3}{4}x \\textcolor{#4f46e5}{+ \\frac{3}{2} + \\frac{2}{3}} = -\\frac{3}{4}x + \\textcolor{#4f46e5}{\\frac{13}{6}}",
    caption: "Pre-canceling (−3/4)(−2) = 3/2 and combining unlike fractions with LCD 6.",
    whyItPaysOff: "Real lines in Algebra I rarely have whole-number slopes. Being comfortable with signed fractions means you never freeze when a slope like −3/4 shows up."
  },
  {
    unit: 3,
    unitTitle: "Algebraic Expressions & Structure",
    alg1Topic: "Subtracting Polynomials",
    prealgebraMove: "Distributing −1 across every inside term",
    problemLatex: "(4x^2 - 3x + 2) \\textcolor{#4f46e5}{-(2x^2 - 5x + 7)} = 4x^2 - 3x + 2 \\textcolor{#4f46e5}{- 2x^2 + 5x - 7} = 2x^2 + 2x - 5",
    caption: "Distributing the hidden −1 to ALL three terms inside the second polynomial.",
    whyItPaysOff: "Polynomial subtraction in Algebra I is literally Unit 3's negative-distribution rule stretched across one extra term. The exact same STOP-wall habit carries straight over."
  },
  {
    unit: 4,
    unitTitle: "Linear Equations & Literal Formulas",
    alg1Topic: "Solving Systems by Substitution",
    prealgebraMove: "Rearranging literal equations & clearing fractions",
    problemLatex: "\\begin{cases} 2x + y = 7 \\implies \\textcolor{#4f46e5}{y = -2x + 7} \\\\ 3x - 2(\\textcolor{#4f46e5}{-2x + 7}) = 7 \\end{cases}",
    caption: "Isolating y cleanly on line 1, then solving the multi-step equation on line 2.",
    whyItPaysOff: "Systems of equations are just two Unit 4 skills stacked together: literal rearrangement followed by a single-variable multi-step solve."
  },
  {
    unit: 5,
    unitTitle: "Linear Inequalities",
    alg1Topic: "Absolute-Value Inequalities",
    prealgebraMove: "Compound AND/OR solving & negative sign-flip",
    problemLatex: "|2x - 5| \\le 9 \\implies \\textcolor{#4f46e5}{-9 \\le 2x - 5 \\le 9} \\implies \\textcolor{#4f46e5}{-2 \\le x \\le 7}",
    caption: "Unlocking an absolute-value inequality turns it directly into a 3-part compound AND.",
    whyItPaysOff: "In Algebra I, absolute-value inequalities and function domains rely on the exact compound inequality and sign-flip rules you mastered in Unit 5."
  },
  {
    unit: 6,
    unitTitle: "Ratios, Proportions & Percent Change",
    alg1Topic: "Exponential Growth & Decay Models",
    prealgebraMove: "Single percent multipliers (1 ± r)",
    problemLatex: "V(t) = 1200\\textcolor{#4f46e5}{(1 - 0.15)}^t = 1200\\textcolor{#4f46e5}{(0.85)}^t",
    caption: "A 15% yearly drop means keeping 85% (× 0.85) each year.",
    whyItPaysOff: "Exponential functions look intimidating until you realize the base (0.85 or 1.06) is the exact same percent multiplier you already used for discounts and markups."
  },
  {
    unit: 7,
    unitTitle: "Exponents, Roots & Scientific Notation",
    alg1Topic: "Exact Quadratic Formula Solutions",
    prealgebraMove: "Extracting perfect squares from radicals",
    problemLatex: "x = \\frac{6 \\pm \\textcolor{#4f46e5}{\\sqrt{72}}}{2} = \\frac{6 \\pm \\textcolor{#4f46e5}{6\\sqrt{2}}}{2} = 3 \\pm 3\\sqrt{2}",
    caption: "Simplifying √72 → 6√2 unlocks dividing every term cleanly by 2.",
    whyItPaysOff: "Algebra I expects exact radical answers rather than rounded decimals. Knowing how to pull out the largest square factor makes Quadratic Formula simplification effortless."
  },
  {
    unit: 8,
    unitTitle: "Coordinate Plane & Linear Relationships",
    alg1Topic: "Linear Functions & Intersecting Systems",
    prealgebraMove: "Reading slope m and y-intercept b from graphs & tables",
    problemLatex: "f(x) = \\textcolor{#4f46e5}{-\\frac{3}{2}}x + \\textcolor{#4f46e5}{5} \\quad \\text{intersects} \\quad g(x) = \\textcolor{#4f46e5}{1}x \\textcolor{#4f46e5}{- 5} \\quad \\text{at } (4, -1)",
    caption: "Function notation f(x) is just y = mx + b with a name tag.",
    whyItPaysOff: "The first half of Algebra I lives on the coordinate plane. Fluency with slope, intercepts, and rate-of-change tables puts you months ahead on Day 1."
  },
  {
    unit: 9,
    unitTitle: "Formula Geometry & Data",
    alg1Topic: "The Coordinate Distance Formula",
    prealgebraMove: "Pythagorean Theorem (a² + b² = c²)",
    problemLatex: "d = \\sqrt{\\textcolor{#4f46e5}{(x_2 - x_1)^2} + \\textcolor{#4f46e5}{(y_2 - y_1)^2}} = \\sqrt{\\textcolor{#4f46e5}{a^2 + b^2}}",
    caption: "The distance between two plotted points is just the hypotenuse of a right triangle.",
    whyItPaysOff: "Instead of memorizing the Distance Formula blindly in Algebra I and Geometry, you will immediately recognize it as the Pythagorean Theorem in disguise."
  }
];


javascript


--------------------------------------------------------------------------------


Module 3: "Grade the Fake Quiz" End-of-Unit Capstones (All 10 Units — 40 Items)

Pedagogical Design & UX Flow

Placement:

 Optional 5-minute warm-up card right before starting a unit's 

Form A Practice Check

 (

"Warm-Up Challenge: Grade Sam's 4-Problem Quiz"

).

Structure:

 Exactly 

4 worked items per unit

 — 

2 Correct

 (including 1 counterintuitive/scary-looking correct item like 

x = 0

, 

0 ÷ (-8) = 0

, or an ugly reduced fraction so the learner cannot blindly mark weird-looking answers wrong) and 

2 Incorrect

 (built directly from each unit's 

02a

/

02b

/

03

 Misconception Matrix).

Interaction:

For each item, sister toggles 

Looks Right ✓

 (Teal) or 

Has a Mistake ✕

 (Crimson).

If she toggles 

Has a Mistake ✕

, each line of Sam's work becomes clickable to pick the exact broken line, followed by a 2-option fix check (or reveal).

Clicking 

Check My Grading

 scores all 4 items with concise plain-English feedback — zero penalty on Mastery scores, purely metacognitive error-spotting training.

Complete 40-Item Drop-In Payload (

window.OptionalContent.FAKE_QUIZZES

)

window.OptionalContent.FAKE_QUIZZES = {
  // ==================== UNIT 0 ====================
  0: {
    unitTitle: "Unit 0 — Number Sense & Factors",
    studentName: "Sam",
    items: [
      {
        id: "fq-u0-1",
        skill: "U0.S2",
        promptText: "Is 91 prime or composite?",
        promptLatex: "\\text{Classify } 91",
        workLines: [
          { latex: "\\text{Not even, so not divisible by } 2.", isError: false },
          { latex: "9 + 1 = 10 \\text{ (not divisible by } 3\\text{); doesn't end in } 5.", isError: false },
          { latex: "\\text{Therefore, } 91 \\text{ is prime.}", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "fake_prime",
        fixChoiceCorrect: "91 is composite: 91 = 7 × 13 (always check 7 before declaring prime).",
        fixChoiceDistractor: "91 is divisible by 3 because 9 is divisible by 3.",
        fixedLatex: "91 = 7 \\times 13 \\text{ (composite)}"
      },
      {
        id: "fq-u0-2",
        skill: "U0.S3",
        promptText: "Write the prime factorization of 72 using exponents.",
        promptLatex: "72",
        workLines: [
          { latex: "72 = 8 \\times 9", isError: false },
          { latex: "8 = 2 \\times 2 \\times 2 = 2^3", isError: false },
          { latex: "72 = 2^3 \\times 9", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "composite_leaf_unsplit",
        fixChoiceCorrect: "9 is still composite—split 9 into 3² to finish with 2³ × 3².",
        fixChoiceDistractor: "8 should be written as 2 × 4 instead of 2³.",
        fixedLatex: "72 = 2^3 \\times 3^2"
      },
      {
        id: "fq-u0-3",
        skill: "U0.S4",
        promptText: "Find the Greatest Common Factor: GCF(24, 36).",
        promptLatex: "\\text{GCF}(24, 36)",
        workLines: [
          { latex: "24 = 2^3 \\times 3 \\quad \\text{and} \\quad 36 = 2^2 \\times 3^2", isError: false },
          { latex: "\\text{Shared prime factors: } 2^2 \\times 3", isError: false },
          { latex: "\\text{GCF}(24, 36) = 12", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Spot on! Taking the smaller shared exponent on each common prime gives 4 × 3 = 12."
      },
      {
        id: "fq-u0-4",
        skill: "U0.S4",
        promptText: "Find the Least Common Multiple: LCM(12, 18).",
        promptLatex: "\\text{LCM}(12, 18)",
        workLines: [
          { latex: "\\text{Multiples of } 18: \\; 18, \\; 36, \\; 54, \\dots", isError: false },
          { latex: "12 \\text{ divides evenly into } 36 \\; (36 \\div 12 = 3).", isError: false },
          { latex: "\\text{LCM}(12, 18) = 36", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Notice LCM(12, 18) = 36 is much cleaner than just multiplying 12 × 18 = 216."
      }
    ]
  },

  // ==================== UNIT 1 ====================
  1: {
    unitTitle: "Unit 1 — Signed Numbers & Order of Operations",
    studentName: "Sam",
    items: [
      {
        id: "fq-u1-1",
        skill: "U1.S2",
        promptText: "Evaluate:",
        promptLatex: "-6 - 4",
        workLines: [
          { latex: "\\text{Both numbers are negative, and two negatives make a positive.}", isError: true },
          { latex: "-6 - 4 = +10", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "double_neg_add_trap",
        fixChoiceCorrect: "That rule is ONLY for multiplying/dividing. Starting at −6 and moving 4 left lands at −10.",
        fixChoiceDistractor: "Subtracting 4 from −6 moves right to −2.",
        fixedLatex: "-6 - 4 = -10"
      },
      {
        id: "fq-u1-2",
        skill: "U1.S4",
        promptText: "Evaluate:",
        promptLatex: "-4^2 + (-3)^2",
        workLines: [
          { latex: "-4^2 = 16 \\quad \\text{and} \\quad (-3)^2 = 9", isError: true },
          { latex: "16 + 9 = 25", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "neg_base_paren_trap",
        fixChoiceCorrect: "Without parentheses, −4² means −(4 · 4) = −16, so −16 + 9 = −7.",
        fixChoiceDistractor: "Both terms should be negative: −16 + (−9) = −25.",
        fixedLatex: "-16 + 9 = -7"
      },
      {
        id: "fq-u1-3",
        skill: "U1.S3",
        promptText: "Evaluate (or state Undefined):",
        promptLatex: "0 \\div (-8)",
        workLines: [
          { latex: "\\text{Check via multiplication: } 0 \\times (-8) = 0", isError: false },
          { latex: "0 \\div (-8) = 0", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Zero on TOP (0 ÷ −8) equals 0. Only dividing BY zero (−8 ÷ 0) is Undefined."
      },
      {
        id: "fq-u1-4",
        skill: "U1.S5",
        promptText: "Evaluate using order of operations:",
        promptLatex: "\\frac{-12 - 8}{2 - 7}",
        workLines: [
          { latex: "\\text{Top: } -12 - 8 = -20", isError: false },
          { latex: "\\text{Bottom: } 2 - 7 = -5", isError: false },
          { latex: "\\frac{-20}{-5} = 4", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Clean work! A fraction bar groups the entire top and bottom before dividing, and (−) ÷ (−) = +."
      }
    ]
  },

  // ==================== UNIT 2 ====================
  2: {
    unitTitle: "Unit 2 — Rational Numbers",
    studentName: "Sam",
    items: [
      {
        id: "fq-u2-1",
        skill: "U2.S2",
        promptText: "Compute and write in lowest terms:",
        promptLatex: "-\\frac{2}{3} + \\frac{1}{4}",
        workLines: [
          { latex: "\\frac{-2 + 1}{3 + 4}", isError: true },
          { latex: "-\\frac{1}{7}", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "add_denominators_across",
        fixChoiceCorrect: "Never add denominators straight across! Convert to LCD 12: −8/12 + 3/12 = −5/12.",
        fixChoiceDistractor: "Keep denominator 4 and add numerators: −1/4.",
        fixedLatex: "-\\frac{8}{12} + \\frac{3}{12} = -\\frac{5}{12}"
      },
      {
        id: "fq-u2-2",
        skill: "U2.S3",
        promptText: "Compute and write in lowest terms:",
        promptLatex: "\\frac{3}{4} \\div \\frac{6}{5}",
        workLines: [
          { latex: "\\frac{4}{3} \\cdot \\frac{6}{5}", isError: true },
          { latex: "\\frac{4}{1} \\cdot \\frac{2}{5} = \\frac{8}{5}", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "flipped_dividend",
        fixChoiceCorrect: "Flip the SECOND fraction (the divisor), not the first: (3/4) · (5/6) = 5/8.",
        fixChoiceDistractor: "Flip BOTH fractions: (4/3) · (5/6) = 10/9.",
        fixedLatex: "\\frac{3}{4} \\cdot \\frac{5}{6} = \\frac{1}{4} \\cdot \\frac{5}{2} = \\frac{5}{8}"
      },
      {
        id: "fq-u2-3",
        skill: "U2.S1",
        promptText: "Simplify completely:",
        promptLatex: "\\frac{-18}{-24}",
        workLines: [
          { latex: "\\text{Negative divided by negative is positive: } \\frac{18}{24}", isError: false },
          { latex: "\\text{Divide top and bottom by GCF } 6: \\; \\frac{3}{4}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Two negative signs cancel to positive, and 18/24 reduces cleanly by 6 to 3/4."
      },
      {
        id: "fq-u2-4",
        skill: "U2.S4",
        promptText: "Simplify the complex fraction:",
        promptLatex: "\\frac{-\\frac{2}{5}}{\\frac{4}{15}}",
        workLines: [
          { latex: "-\\frac{2}{5} \\div \\frac{4}{15} = -\\frac{2}{5} \\cdot \\frac{15}{4}", isError: false },
          { latex: "\\text{Pre-cancel } 2\\text{ with } 4 \\text{ and } 5 \\text{ with } 15: \\; -\\frac{1}{1} \\cdot \\frac{3}{2}", isError: false },
          { latex: "-\\frac{3}{2}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Spot on! Improper fractions like −3/2 are completely simplified and preferred in Algebra I."
      }
    ]
  },

  // ==================== UNIT 3 ====================
  3: {
    unitTitle: "Unit 3 — Algebraic Expressions",
    studentName: "Sam",
    items: [
      {
        id: "fq-u3-1",
        skill: "U3.S3",
        promptText: "Simplify completely:",
        promptLatex: "6 - 2(3x - 5)",
        workLines: [
          { latex: "4(3x - 5)", isError: true },
          { latex: "12x - 20", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "pre_distributive_add",
        fixChoiceCorrect: "STOP wall! Distribute −2 before touching 6: 6 − 6x + 10 = −6x + 16.",
        fixChoiceDistractor: "Distribute −2 to get 6 − 6x − 10 = −6x − 4.",
        fixedLatex: "6 - 6x + 10 = -6x + 16"
      },
      {
        id: "fq-u3-2",
        skill: "U3.S2",
        promptText: "Combine like terms:",
        promptLatex: "4x^2 + 3x - x^2 + 5",
        workLines: [
          { latex: "(4x^2 - x^2) + 3x + 5", isError: false },
          { latex: "3x^2 + 3x + 5", isError: false },
          { latex: "6x^3 + 5", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "forced_closure",
        fixChoiceCorrect: "Stop at 3x² + 3x + 5! Terms with x² and x have different exponents and cannot be combined.",
        fixChoiceDistractor: "Combine them as 6x² + 5 instead of 6x³ + 5.",
        fixedLatex: "3x^2 + 3x + 5"
      },
      {
        id: "fq-u3-3",
        skill: "U3.S1",
        promptText: "Evaluate when a = 5 and b = −3:",
        promptLatex: "a - b^2",
        workLines: [
          { latex: "5 - (-3)^2", isError: false },
          { latex: "5 - 9 = -4", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Sam wrapped b = −3 in parentheses, squared (−3)² = +9 first, then subtracted 5 − 9 = −4."
      },
      {
        id: "fq-u3-4",
        skill: "U3.S4",
        promptText: "Factor out a negative GCF:",
        promptLatex: "-6x + 15",
        workLines: [
          { latex: "\\text{GCF is } -3", isError: false },
          { latex: "-3(2x - 5)", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Multiply back to check: (−3)(2x) = −6x and (−3)(−5) = +15."
      }
    ]
  },

  // ==================== UNIT 4 ====================
  4: {
    unitTitle: "Unit 4 — Linear Equations",
    studentName: "Sam",
    items: [
      {
        id: "fq-u4-1",
        skill: "U4.S4",
        promptText: "Solve by clearing fractions:",
        promptLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1",
        workLines: [
          { latex: "\\text{Multiply by LCD } 6: \\; 4x - 4 = 3x + 1", isError: true },
          { latex: "x = 5", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "forgot_scale_constant",
        fixChoiceCorrect: "Every term—including −4 and +1—must be multiplied by 6: 4x − 24 = 3x + 6 → x = 30.",
        fixChoiceDistractor: "Multiply by 5 (3 + 2) instead of 6.",
        fixedLatex: "4x - 24 = 3x + 6 \\implies x = 30"
      },
      {
        id: "fq-u4-2",
        skill: "U4.S5",
        promptText: "Solve the literal equation for y:",
        promptLatex: "3x + 2y = 10",
        workLines: [
          { latex: "2y = -3x + 10", isError: false },
          { latex: "y = -3x + 5", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "literal_partial_divide",
        fixChoiceCorrect: "Divide EVERY term on the right by 2, not just 10: y = −(3/2)x + 5.",
        fixChoiceDistractor: "Add 3x to both sides instead of subtracting 3x.",
        fixedLatex: "y = -\\frac{3}{2}x + 5"
      },
      {
        id: "fq-u4-3",
        skill: "U4.S3",
        promptText: "Solve for x:",
        promptLatex: "5x + 7 = 2x + 7",
        workLines: [
          { latex: "3x + 7 = 7", isError: false },
          { latex: "3x = 0", isError: false },
          { latex: "x = 0", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Don't confuse x = 0 with \"No Solution\"—plugging x = 0 gives 7 = 7, so 0 is the exact solution."
      },
      {
        id: "fq-u4-4",
        skill: "U4.S2",
        promptText: "Solve for x:",
        promptLatex: "4 - 3(x - 2) = 5",
        workLines: [
          { latex: "4 - 3x + 6 = 5", isError: false },
          { latex: "10 - 3x = 5 \\implies -3x = -5", isError: false },
          { latex: "x = \\frac{5}{3}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Clean steps and an exact reduced fraction—never doubt a fractional answer when the check works."
      }
    ]
  },

  // ==================== UNIT 5 ====================
  5: {
    unitTitle: "Unit 5 — Linear Inequalities",
    studentName: "Sam",
    items: [
      {
        id: "fq-u5-1",
        skill: "U5.S2",
        promptText: "Solve the inequality:",
        promptLatex: "4x \\le -20",
        workLines: [
          { latex: "\\text{Divide both sides by } 4 \\text{ and flip the sign because of } -20.", isError: true },
          { latex: "x \\ge -5", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "phantom_sign_flip",
        fixChoiceCorrect: "We divided by POSITIVE 4, so DO NOT flip the sign: x ≤ −5.",
        fixChoiceDistractor: "The answer should be x ≤ +5.",
        fixedLatex: "x \\le -5"
      },
      {
        id: "fq-u5-2",
        skill: "U5.S4",
        promptText: "Solve the compound inequality:",
        promptLatex: "-5 < -2x + 1 \\le 9",
        workLines: [
          { latex: "-6 < -2x \\le 8", isError: false },
          { latex: "\\text{Divide all three parts by } -2: \\; 3 < x \\le -4", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "compound_half_flip",
        fixChoiceCorrect: "Dividing by −2 flips BOTH inequality symbols: 3 > x ≥ −4, written cleanly as −4 ≤ x < 3.",
        fixChoiceDistractor: "Only flip the right-hand sign: 3 < x ≥ −4.",
        fixedLatex: "3 > x \\ge -4 \\iff -4 \\le x < 3"
      },
      {
        id: "fq-u5-3",
        skill: "U5.S1",
        promptText: "Rewrite with x on the left to prepare for graphing:",
        promptLatex: "-4 \\ge x",
        workLines: [
          { latex: "\\text{The pointed end points toward } x: \\; x \\le -4", isError: false },
          { latex: "\\text{Graph: closed dot at } -4, \\text{ shade left.}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Reading from the variable side prevents the classic arrow-tip shading error."
      },
      {
        id: "fq-u5-4",
        skill: "U5.S3",
        promptText: "Solve the inequality:",
        promptLatex: "8 - 3x < 23",
        workLines: [
          { latex: "-3x < 15", isError: false },
          { latex: "\\text{Divide by } -3 \\text{ (flip sign)}: \\; x > -5", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Test x = 0: 8 − 3(0) = 8 < 23 (true, and 0 > −5)."
      }
    ]
  },

  // ==================== UNIT 6 ====================
  6: {
    unitTitle: "Unit 6 — Proportions & Percents",
    studentName: "Sam",
    items: [
      {
        id: "fq-u6-1",
        skill: "U6.S2",
        promptText: "Solve the proportion:",
        promptLatex: "\\frac{x + 3}{4} = \\frac{5}{2}",
        workLines: [
          { latex: "\\text{Cross-multiply: } 2x + 3 = 20", isError: true },
          { latex: "2x = 17 \\implies x = \\frac{17}{2}", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "unprotected_binomial_cross",
        fixChoiceCorrect: "Wrap (x + 3) in parentheses when cross-multiplying: 2(x + 3) = 20 → 2x + 6 = 20 → x = 7.",
        fixChoiceDistractor: "Cross-add instead: x + 5 = 9 → x = 4.",
        fixedLatex: "2(x + 3) = 20 \\implies 2x + 6 = 20 \\implies x = 7"
      },
      {
        id: "fq-u6-2",
        skill: "U6.S5",
        promptText: "After a 25% discount, a jacket costs $60. Find the original price.",
        promptLatex: "25\\% \\text{ off} \\implies \\$60",
        workLines: [
          { latex: "25\\% \\text{ of } \\$60 = \\$15", isError: true },
          { latex: "\\text{Original price} = \\$60 + \\$15 = \\$75", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "reverse_percent_addback",
        fixChoiceCorrect: "$60 is 75% (3/4) of the original price—divide 60 ÷ (3/4) = $80.",
        fixChoiceDistractor: "Subtract $15 instead to get $45.",
        fixedLatex: "0.75p = 60 \\implies p = 60 \\cdot \\frac{4}{3} = \\$80"
      },
      {
        id: "fq-u6-3",
        skill: "U6.S5",
        promptText: "A hoodie drops from $50 to $40. Find the percent decrease.",
        promptLatex: "\\$50 \\to \\$40",
        workLines: [
          { latex: "\\text{Change} = 50 - 40 = 10", isError: false },
          { latex: "\\frac{\\text{Change}}{\\text{Original}} = \\frac{10}{50} = 0.20 = 20\\%", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Sam divided by the ORIGINAL price ($50), avoiding the 10/40 = 25% trap."
      },
      {
        id: "fq-u6-4",
        skill: "U6.S3",
        promptText: "Convert 60 miles/hour to feet/minute (1 mi = 5,280 ft, 1 hr = 60 min).",
        promptLatex: "60\\,\\frac{\\text{mi}}{\\text{hr}} \\to \\frac{\\text{ft}}{\\text{min}}",
        workLines: [
          { latex: "\\frac{60\\text{ mi}}{1\\text{ hr}} \\cdot \\frac{5280\\text{ ft}}{1\\text{ mi}} \\cdot \\frac{1\\text{ hr}}{60\\text{ min}}", isError: false },
          { latex: "\\text{Cancel mi, hr, and } 60: \\; 5280\\,\\frac{\\text{ft}}{\\text{min}}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Clean cancellation! Every diagonal unit cancels and the 60s cancel mentally."
      }
    ]
  },

  // ==================== UNIT 7 ====================
  7: {
    unitTitle: "Unit 7 — Exponents, Roots & Scientific Notation",
    studentName: "Sam",
    items: [
      {
        id: "fq-u7-1",
        skill: "U7.S1",
        promptText: "Simplify completely:",
        promptLatex: "(3x^4)^2",
        workLines: [
          { latex: "\\text{Multiply exponents } 4 \\times 2 = 8", isError: false },
          { latex: "3x^8", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "dropped_coeff_power",
        fixChoiceCorrect: "The outside exponent 2 also squares the coefficient 3: 3²x⁸ = 9x⁸.",
        fixChoiceDistractor: "Add the exponents instead: 3x⁶.",
        fixedLatex: "3^2 x^{4 \\cdot 2} = 9x^8"
      },
      {
        id: "fq-u7-2",
        skill: "U7.S2",
        promptText: "Evaluate using no negative exponents:",
        promptLatex: "2^{-3}",
        workLines: [
          { latex: "2^3 = 8, \\text{ and the negative exponent makes it negative.}", isError: true },
          { latex: "-8", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "neg_exp_as_neg_number",
        fixChoiceCorrect: "A negative exponent means RECIPROCAL (flip across the fraction bar), not a negative number: 1/2³ = 1/8.",
        fixChoiceDistractor: "Multiply 2 × (−3) to get −6.",
        fixedLatex: "2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}"
      },
      {
        id: "fq-u7-3",
        skill: "U7.S4",
        promptText: "Simplify the radical completely:",
        promptLatex: "\\sqrt{72}",
        workLines: [
          { latex: "\\sqrt{72} = \\sqrt{36 \\cdot 2}", isError: false },
          { latex: "6\\sqrt{2}", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Pulling out the largest perfect square (36) leaves 2, which has no square factors left."
      },
      {
        id: "fq-u7-4",
        skill: "U7.S5",
        promptText: "Multiply and write in proper scientific notation:",
        promptLatex: "(4 \\times 10^5)(5 \\times 10^3)",
        workLines: [
          { latex: "(4 \\cdot 5) \\times 10^{5 + 3} = 20 \\times 10^8", isError: false },
          { latex: "\\text{Renormalize } 20 = 2 \\times 10^1: \\; 2 \\times 10^9", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Spot on! Making 20 ten times smaller (2) means bumping the exponent UP by 1 (10⁸ → 10⁹)."
      }
    ]
  },

  // ==================== UNIT 8 ====================
  8: {
    unitTitle: "Unit 8 — Coordinate Plane & Linear Models",
    studentName: "Sam",
    items: [
      {
        id: "fq-u8-1",
        skill: "U8.S2",
        promptText: "Find the slope through (−2, 5) and (1, −1).",
        promptLatex: "(-2, 5) \\text{ and } (1, -1)",
        workLines: [
          { latex: "m = \\frac{1 - (-2)}{-1 - 5}", isError: true },
          { latex: "m = \\frac{3}{-6} = -\\frac{1}{2}", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "slope_inverted_run_over_rise",
        fixChoiceCorrect: "Slope is RISE over RUN (Δy / Δx), not Δx / Δy: (−1 − 5) / (1 − (−2)) = −6/3 = −2.",
        fixChoiceDistractor: "1 − (−2) equals −1, not 3.",
        fixedLatex: "m = \\frac{-1 - 5}{1 - (-2)} = \\frac{-6}{3} = -2"
      },
      {
        id: "fq-u8-2",
        skill: "U8.S5",
        promptText: "Write y = mx + b for the linear table: (0, 3), (2, 9), (4, 15).",
        promptLatex: "(0, 3),\\; (2, 9),\\; (4, 15)",
        workLines: [
          { latex: "y\\text{-intercept is } b = 3 \\text{ (from } (0, 3)\\text{)}.", isError: false },
          { latex: "y \\text{ increases by } 6 \\text{ each row, so } m = 6.", isError: true },
          { latex: "y = 6x + 3", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "unit_step_table_assumption",
        fixChoiceCorrect: "Check the x-column! x jumps by Δx = 2 each row, so m = Δy/Δx = 6/2 = 3 → y = 3x + 3.",
        fixChoiceDistractor: "The y-intercept should be b = 0.",
        fixedLatex: "m = \\frac{9 - 3}{2 - 0} = 3 \\implies y = 3x + 3"
      },
      {
        id: "fq-u8-3",
        skill: "U8.S4",
        promptText: "State the slope of the line y = −3.",
        promptLatex: "y = -3",
        workLines: [
          { latex: "y = -3 \\text{ is a horizontal line passing through } (0, -3).", isError: false },
          { latex: "\\text{Rise is } 0 \\text{ between any two points, so } m = 0.", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Horizontal lines (y = c) always have slope 0; vertical lines (x = c) have Undefined slope."
      },
      {
        id: "fq-u8-4",
        skill: "U8.S4",
        promptText: "Rewrite in slope-intercept form (y = mx + b):",
        promptLatex: "2x - 3y = 12",
        workLines: [
          { latex: "-3y = -2x + 12", isError: false },
          { latex: "y = \\frac{-2}{-3}x + \\frac{12}{-3} = \\frac{2}{3}x - 4", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Clean work! Dividing both terms by −3 flipped −2/−3 to +2/3 and +12/−3 to −4."
      }
    ]
  },

  // ==================== UNIT 9 ====================
  9: {
    unitTitle: "Unit 9 — Formula Geometry & Data",
    studentName: "Sam",
    items: [
      {
        id: "fq-u9-1",
        skill: "U9.S4",
        promptText: "A right triangle has one leg of 5 ft and a hypotenuse of 13 ft. Find the missing leg b.",
        promptLatex: "a = 5,\\; c = 13,\\; b = ?",
        workLines: [
          { latex: "5^2 + 13^2 = b^2", isError: true },
          { latex: "25 + 169 = 194 \\implies b = \\sqrt{194}", isError: false }
        ],
        isCorrectWork: false,
        misconceptionTag: "pyth_always_add_hypotenuse",
        fixChoiceCorrect: "The hypotenuse (13) MUST sit alone as c: 5² + b² = 13² → b² = 169 − 25 = 144 → b = 12 ft.",
        fixChoiceDistractor: "Forgot to add 5 + 13 = 18 first.",
        fixedLatex: "5^2 + b^2 = 13^2 \\implies b^2 = 144 \\implies b = 12"
      },
      {
        id: "fq-u9-2",
        skill: "U9.S2",
        promptText: "Find the exact area (in terms of π) of a circle with diameter d = 10 cm.",
        promptLatex: "d = 10\\text{ cm},\\; A = ?",
        workLines: [
          { latex: "A = \\pi r^2", isError: false },
          { latex: "A = \\pi(10)^2 = 100\\pi\\text{ cm}^2", isError: true }
        ],
        isCorrectWork: false,
        misconceptionTag: "diameter_used_as_radius",
        fixChoiceCorrect: "Diameter is 10, so radius is HALF of that (r = 5): A = π(5)² = 25π cm².",
        fixChoiceDistractor: "Area formula is A = 2πr, so 20π cm².",
        fixedLatex: "r = 5 \\implies A = \\pi(5)^2 = 25\\pi\\text{ cm}^2"
      },
      {
        id: "fq-u9-3",
        skill: "U9.S5",
        promptText: "Find the median of the data set: 14, 6, 22, 10, 18.",
        promptLatex: "\\{14, 6, 22, 10, 18\\}",
        workLines: [
          { latex: "\\text{Sort smallest to largest: } 6, \\; 10, \\; 14, \\; 18, \\; 22", isError: false },
          { latex: "\\text{Middle value: } 14", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Correct! Sam sorted the list first instead of grabbing 22 from the unsorted middle."
      },
      {
        id: "fq-u9-4",
        skill: "U9.S1",
        promptText: "Two supplementary angles measure (2x + 10)° and (3x + 20)°. Find the smaller angle.",
        promptLatex: "(2x + 10)^\\circ \\text{ and } (3x + 20)^\\circ",
        workLines: [
          { latex: "(2x + 10) + (3x + 20) = 180 \\implies 5x + 30 = 180", isError: false },
          { latex: "5x = 150 \\implies x = 30", isError: false },
          { latex: "\\text{Smaller angle: } 2(30) + 10 = 70^\\circ", isError: false }
        ],
        isCorrectWork: true,
        misconceptionTag: null,
        correctNote: "Spot on! Supplementary sums to 180°, and Sam remembered to plug x = 30 back in instead of stopping at x."
      }
    ]
  }
};


javascript


--------------------------------------------------------------------------------


Module 4: Mobile "Sanity Check / Estimation" 2-Button Sprint (

drill.html

 + 

engine.js

)

Purpose & UX

Adds an optional 

"Sanity Check (No Typing)"

 pill on 

drill.html

 (unlocked by unit, or mixed across unlocked units).

Zero Keypad Needed:

 Displays a crisp KaTeX prompt and 

two giant thumb buttons

 (Left vs. Right). Built for 2-minute car-ride/couch intuition reps—training the 

"does my answer make sense?"

 reflex essential for a no-calculator track.

Duration:

 12 rapid questions per sprint (or 60-second untimed/timed toggle). After each tap, shows a crisp 1-line 

oneLineWhy

 confirmation (350ms green flash on correct, calm pause + tap-to-continue on miss).

Engine Extension Contract (

Engine.generateSanityCheck(unit, seed)

)

// Returns standardized binary-choice object:
{
  id: "SC-U2:4821",
  unit: 2,
  promptText: "Without computing the exact LCD, is the result positive or negative?",
  promptLatex: "-\\frac{7}{8} + \\frac{1}{9}",
  leftLabel: "Negative",
  rightLabel: "Positive",
  correctSide: "left",
  oneLineWhy: "7/8 is almost 1, while 1/9 is tiny—the negative piece easily dominates."
}


javascript

Parameterized Template Bank (12 Templates Across Units 1–9)

#

Unit

Question Archetype

Left / Right Buttons

Generator Construction Constraints

oneLineWhy

 Pattern

1

U1

Sign of a sum/diff (

-a + b

, 

a - b

, 

-a - b

)

Negative

 / 

Positive

Pick `

a

2

U1

Sign of an exponent expression (

-a^n

, 

(-a)^n

, 

-(-a)^n

)

Negative

 / 

Positive

a ∈ {2..9}

, 

n ∈ {2,3,4,5}

; 65% even powers to drill paren sensitivity.

"{parenNote}: {latex} evaluates to a {side} value."

3

U2

Sign of unlike-denominator fraction sum (

-7/8 + 1/9

, 

5/6 - 1/5

)

Negative

 / 

Positive

Pair one fraction 

> 2/3

 with one fraction 

< 1/3

 so estimation beats LCD arithmetic.

"{bigFrac} is larger than {smallFrac}, so its sign wins."

4

U2

Fraction vs. 

1/2

 benchmark (

7/12

, 

4/9

, 

5/8

, 

3/7

)

Less than 1/2

 / 

Greater than 1/2

Pick odd or non-half numerators strictly not equal to 

d/2

.

"Half of {d} is {d/2}, and {n} is {comp} {d/2}."

5

U3

Constant sign after negative distribution (

-3(2x - 5)

)

Ends in −

 / 

Ends in +

c(ax ± b)

 with 

c ∈ {-5..-2}

 and 

b ∈ {-9..-1, 1..9}

.

"Outside ({c}) times inside ({b}) gives a {side} constant."

6

U4

Is 

x

 positive or negative? (

3x + 20 = 5

, 

-4x = 28

)

x < 0

 / 

x > 0

Clean 1- and 2-step equations where 

x ≠ 0

; never make 

c - b = 0

.

"Isolating x leaves {a}x = {rhs}, so {rhs} ÷ {a} is {side}."

7

U5

Flip or Keep the inequality sign? (

-4x ≤ 20

 vs 

4x ≤ -20

)

Keep Sign

 / 

Flip Sign

Strictly 50/50 split between negative coeff (flip) and positive coeff with negative RHS (keep).

"You divide by {a} ({pos/neg}), so you {keep/flip} the sign."

8

U6

Mental percent ballpark (

15% of 80

, 

25% of 120

, 

120% of 50

)

Closer to {A}

 / 

Closer to {B}

One button is exact answer 

E

; decoy is 

2.5×

 or 

0.4×

 away (e.g., 

12

 vs 

30

).

"10% of 80 is 8, plus half of that (4) = 12."

9

U6

Reverse-percent size check (

"$60 after 25% off: original was..."

)

Less than $60

 / 

More than $60

Mix discounts (original > sale) and markups/tax (original < final).

"A discount shrinks the price, so the original MUST be higher than $60."

10

U7

Radical integer bracket (

√50

, 

√75

, 

√110

)

Between {k} and {k+1}

 / 

Between {k+1} and {k+2}

Pick non-square 

n

 at least 2 away from boundary squares (

k² + 2 ≤ n ≤ (k+1)² - 2

).

"{k}² = {k²} and {k+1}² = {(k+1)²}, so √{n} sits right between them."

11

U8

Slope sign from two points (

(-1, 6)

 to 

(3, 2)

)

Negative Slope

 / 

Positive Slope

Guarantee 

x2 > x1

 and 

y2 ≠ y1

 so sister checks "goes up or down left-to-right?"

"As x moves right from {x1} to {x2}, y moves {up/down} from {y1} to {y2}."

12

U9

Pythagorean setup check (

"Given hypotenuse 13 and leg 5, missing leg is..."

)

Shorter than 13

 / 

Longer than 13

Alternate missing-leg (

< c

) vs. missing-hypotenuse (

> max(a,b)

).

"The hypotenuse is always the longest side, so any leg must be shorter than 13."


--------------------------------------------------------------------------------


Module 5: "Boss Trap" 60-Second Voice Scripts + Lazy-Load Audio Hook

Lightweight Offline Audio Engineering (

index.html

 + 

optional-content.js

)

Zero Repo Bloat:

 Record 10 short voice memos on your phone (~45–60 seconds each), export as mono 24–32 kbps 

.opus

 (or 48 kbps 

.mp3

), ~150–250 KB per file (~2 MB total across all 10 units).

File Path Convention:

 

assets/audio/u0-boss.mp3

 through 

assets/audio/u9-boss.mp3

.

DO NOT Precache in 

service-worker.js

:

 Keep initial PWA install tiny. Instead, lazy-load on user click and cache each played clip on demand in a separate 

pa-audio-v1

 Cache Storage bucket.

Graceful Auto-Hide:

 Before rendering the 

"Listen: 60-Second Boss Trap Tip"

 pill on a unit's key lesson, probe availability cleanly (or hide the pill inside 

audio.onerror

 / set an explicit 

AVAILABLE_AUDIO_UNITS: [1, 3, 4]

 config array in 

optional-content.js

 so zero 404 console noise ever appears for unrecorded units!).

// Minimal lazy audio player hook (optional-content.js)
window.OptionalContent.AUDIO_CONFIG = {
  // Add unit numbers here as you record & drop files into assets/audio/u{n}-boss.mp3
  enabledUnits: [], // e.g., [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  basePath: "./assets/audio/",
  extension: ".mp3"
};


javascript

The 10 Recording Scripts (~45–60 Seconds Each — Warm Sibling-Mentor Voice)

Unit 0 — Sneaky Composites & Stopping Too Early (

U0.S2

 / 

U0.S3

)

"Hey! Quick 45-second warning before you finish Unit 0. There are two sneaky traps that trip almost everyone up here. First: numbers like 

51, 57, 87, and 91

 

look

 prime because they're odd and don't end in 5—don't fall for it! Always add the digits to test 3—like 5 plus 1 is 6, so 51 is 3 times 17—and always test 7, because 91 is 7 times 13. Second: when you build a factor tree, don't stop while a branch still has a 4, 6, 8, or 9 sitting at the bottom. Keep splitting until every single leaf at the bottom is truly prime. Catch those two habits now and reducing fractions in Unit 2 is going to feel twice as fast."

Unit 1 — What the Exponent Actually Sees (

U1.S4

)

"Okay, this 45-second tip is genuinely worth a full letter grade in Algebra I: the difference between 

minus 3 squared

 and 

parentheses minus 3 squared

. Here's the mental picture—exponents are lazy. They 

only

 repeat whatever sits directly to their left. When you see 

(-3)²

, the parentheses wrap the minus sign inside the package, so you get negative 3 times negative 3, which is 

positive 9

. When there are 

no

 parentheses—

-3²

—the exponent only sees the 3! So you square 3 to get 9, and the minus sign waiting out front turns it into 

negative 9

. Whenever you plug a negative number in for 

x

, always wrap it in parentheses like armor. That one habit will save you all year."

Unit 2 — Never Cancel Across Plus or Minus (

U2.S2

 / 

U2.S3

)

"Quick Unit 2 checkpoint: when you're multiplying fractions, shrinking diagonally 

before

 you multiply is your superpower—it keeps the numbers tiny so you never need a calculator. 

But

 two rules lock that superpower down. Rule one: when you're 

dividing

 fractions, 

flip the second fraction FIRST

 before you ever touch cross-canceling. Rule two: you can 

only

 cancel across multiplication—

never

 across addition or subtraction! In 

(2 + 3)/2

, you cannot cross out the 2s; 

(2 + 3)/2

 is 

5/2

, not 

3

. When in doubt, test your shortcut with small plain numbers—if it breaks on small numbers, it's illegal in algebra too."

Unit 3 — The STOP Wall Before Parentheses (

U3.S3

)

"Welcome to the #1 trap in all of Prealgebra: expressions like 

5 - 2(3x - 4)

. Your eyes are going to 

beg

 you to do 

5 - 2 = 3

 first. Don't do it! Imagine a giant red STOP wall right between the 

5

 and the 

-2

. That 

-2

 is glued to the parentheses by multiplication, and multiplication always beats subtraction. So leave the 

5

 sitting calmly out front, grab the 

minus sign with the 2

, and multiply 

-2

 into 

both

 pieces inside: 

-2

 times 

3x

 is 

-6x

, and 

-2

 times 

-4

 flips to 

+8

. 

Now

 drop the STOP wall and combine 

5 + 8

 to get 

-6x + 13

. Spot that STOP wall and Unit 4 equations become smooth sailing."

Unit 4 — Scaling the Plain Number When Clearing Fractions (

U4.S4

)

"Here's the one sneaky move in Unit 4 that catches even strong students: clearing fractions in an equation like 

(2/3)x - 4 = (1/2)x + 1

. Multiplying by the LCD—here it's 6—is awesome because it wipes out every denominator in one step. The trap? Forgetting to multiply the plain whole numbers (

-4

 and 

+1

) that didn't have a fraction bar! Remember the balance scale: if you multiply the fractions by 6, 

every single term

 on both sides has to get multiplied by 6, or the scale tips. So 

-4

 becomes 

-24

 and 

+1

 becomes 

+6

. Before you move to Line 2, point your pencil at every term—including plain constants—and confirm every single one got multiplied by the LCD."

Unit 5 — The Phantom Sign-Flip Trap (

U5.S2

)

"Quick Unit 5 tip: everyone remembers 

something

 about flipping the inequality sign when negatives show up—and half the time, they flip it when they shouldn't! Look at 

4x ≤ -20

 versus 

-4x ≤ 20

. Only ONE of those flips. The rule has 

nothing

 to do with whether there's a negative on the right side—it ONLY cares about the number you're 

multiplying or dividing both sides by

. In 

4x ≤ -20

, you're dividing by 

positive 4

, so the sign stays put: 

x ≤ -5

. In 

-4x ≤ 20

, you're dividing by 

negative 4

, so you flip: 

x ≥ -5

. And one bonus trick: whenever you're unsure, plug 

x = 0

 back into the original inequality. Two seconds tells you if your arrow is pointing the right way."

Unit 6 — Why Adding the Discount Back Always Fails (

U6.S5

)

"If you ever want to look like a math wizard at a store, remember this Unit 6 trap. Say a jacket is 

25% off

 and the sale tag says 

$60

. Almost everyone instinctively takes 25% of 

$60

 (

$15

) and adds it back to get 

$75

. That is 

always

 wrong! Why? Because 25% of the smaller 

$60

 sale price is smaller than 25% of the bigger original price. Instead, think in chunks: 25% off means you're paying 

75%

—three-quarters—of the original price. So 

0.75p = 60

, or 

(3/4)p = 60

. Multiply by the reciprocal 

4/3

: 60 divided by 3 is 20, times 4 is 

$80

. Check forward: 25% off 

$80

 is 

$20

 off, landing right on 

$60

. Boom."

Unit 7 — Negative Exponents Are Reciprocals, Not Negatives (

U7.S2

)

"Unit 7 boss trap: what is 

2⁻³

? Your brain wants to yell 

-6

 or 

-8

—neither one is right! Here's why: every time an exponent drops by 1, you divide by the base. So 

2³ = 8

, 

2² = 4

, 

2¹ = 2

, 

2⁰ = 1

... keep dividing by 2! 

2⁻¹ = 1/2

, 

2⁻² = 1/4

, and 

2⁻³ = 1/8

. Notice it never turned negative! A negative exponent is simply a 

location

 instruction—it tells that factor to hop across the fraction bar and become a positive exponent. Oh, and watch out for coefficients like 

5x⁻²

: only the 

x

 has the negative exponent, so 

5

 stays upstairs and only 

x²

 moves downstairs: 

5/x²

."

Unit 8 — Check the 

x

-Jump on Tables (

U8.S5

)

"Here's the sneaky Unit 8 trap that shows up constantly on Algebra I tests: finding slope from a table. Suppose the 

y

-column goes 

3, 9, 15

. It is 

so

 tempting to glance at 

+6

 and shout, 'Slope is 6!' Stop and check the 

x

-column first! If 

x

 went 

0, 2, 4

, then 

x

 jumped by 

2

 each row, not 1. Slope is always 

rise over run

—change in 

y

 

divided by

 change in 

x

—so here it's 

6 ÷ 2 = 3

, not 

6

. Never read 

Δy

 by itself. Always write the fraction 

Δy / Δx

, and if 

x = 0

 isn't in the table, step backward cleanly using your slope until you hit 

x = 0

 to grab your 

y

-intercept 

b

."

Unit 9 — Hypotenuse Alone, Radius First (

U9.S2

 / 

U9.S4

)

"Last unit—two quick geometry habits that prevent 90% of careless misses. First, on any circle or cylinder problem, immediately ask: 

did they hand me the radius or the diameter?

 If they gave you diameter 

d = 10

, cut it in half to 

r = 5

 

before

 you even write the formula—don't plug 10 into 

πr²

! Second, on the Pythagorean Theorem 

a² + b² = c²

, the slanted 

hypotenuse

—the longest side across from the right angle—

always

 sits alone as 

c

. If they already gave you the hypotenuse, you're going to 

subtract

 squares to find the missing leg, not add them. Double-check those two things and you're officially ready for Algebra I!"