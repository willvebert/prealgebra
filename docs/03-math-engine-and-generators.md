Math Engine, Equivalence Grader & Generator Specification (03-math-engine-and-generators.md)
Target Deliverable: engine.js (shared identically by index.html, drill.html, widgets.js, and sync.js)
Architecture: Pure vanilla ES6 JavaScript, zero external dependencies, deterministic seeded generation, exact rational/radical/symbolic arithmetic (zero floating-point drift), and synchronous KaTeX-ready LaTeX output.
Cross-Spec Alignment: Locked to the 51-skill SKILL_ORDER registry in 04-sync-and-deployment-spec.md, the Units 0–9 misconception matrices and assessment blueprints in 02a and 02b, and the reusable lesson/SVG widget contracts in 02c.
--------------------------------------------------------------------------------
1. Module Contract & Public API (window.Engine)
engine.js exposes a single global namespace window.Engine (no build step or bundler required for GitHub Pages static hosting).
```javascript
window.Engine = {
  VERSION: "1.0.0",

  // Exact 51-element array shared bit-for-bit with sync.js (PA2 Sync Code vector)
  SKILL_ORDER: [
    "U0.S1","U0.S2","U0.S3","U0.S4",
    "U1.S1","U1.S2","U1.S3","U1.S4","U1.S5",
    "U2.S1","U2.S2","U2.S3","U2.S4","U2.S5",
    "U3.S1","U3.S2","U3.S3","U3.S4","U3.S5",
    "U4.S1","U4.S2","U4.S3","U4.S4","U4.S5","U4.S6",
    "U5.S1","U5.S2","U5.S3","U5.S4","U5.S5",
    "U6.S1","U6.S2","U6.S3","U6.S4","U6.S5",
    "U7.S1","U7.S2","U7.S3","U7.S4","U7.S5",
    "U8.S1","U8.S2","U8.S3","U8.S4","U8.S5","U8.S6",
    "U9.S1","U9.S2","U9.S3","U9.S4","U9.S5"
  ],

  // Metadata registry keyed by skillId
  SKILLS: { /* unit, title, mobileMode, hasPiKey, allowCalcDesktop, refreshers[] */ },

  // Deterministic PRNG factory (Mulberry32)
  createRng(seed) { /* returns { seed, next, int, nonZeroInt, pick, weightedPick, shuffle } */ },

  // Core problem generator — deterministic for any (skillId, seed, mode, variant)
  generate(skillId, options = {}) {
    // options: { seed?: number|string, mode?: "practice"|"drill"|"print"|"review", variant?: string }
    // returns ProblemObject
  },

  // Fresh-number twin for Full-Solution replacement and Check-In Review Overlay
  generateTwin(problem) {
    // Re-invokes generate(problem.skill, { seed: nextDeterministicSeed(problem.seed), mode: problem.mode, variant: problem.variant })
    // Guarantees promptLatex !== problem.promptLatex
  },

  // Canonical answer equivalence grader + soft-prompt & misconception detector
  grade(problem, rawInput) {
    // returns { status: "correct"|"needs_simplify"|"incorrect"|"invalid", feedback, misconceptionTag, normalizedInput }
  },

  // Deterministic seeded printable assessments (Unit Tests, Check-Ins, Cumulative Final)
  generateAssessment(assessmentId, form = "A") {
    // assessmentId: "U0".."U9" | "CI1" | "CI2" | "CI3" | "FINAL"
    // form: "A" | "B" | "C" (Forms A/B for CI1-3 & FINAL; Forms A/B/C for U0-U9)
    // returns AssessmentObject { id, form, title, pinLocked, items[], domainMap? }
  },

  // 1-click prerequisite refresher card lookup (triggered after 3 consecutive misses)
  getRefresher(skillId) { /* returns { targetSkill, prereqs: [{ skillId, title, keyRuleLatex, miniExampleLatex }] } */ },

  // Exposed math utilities for widgets.js (Honest Equation Stepper, Radical Extractor, etc.)
  MathTypes: { Fraction, Radical, PiTerm, LinearExpr, Monomial, parseExpression }
};
```
Key Cross-File Integration Guarantees
Remote ?review=SKILL:SEED Determinism: Calling Engine.generate("U3.S3", { seed: 84729 }) on the mentor's browser must reconstruct the exact problem pinned on a sister's Windows PC or iOS/Android phone.
Zero Math.random() Policy: Generators must never call Math.random(). All randomness flows strictly from the rng instance created for that problem's integer seed.
Synchronous Execution: Every method in engine.js is 100% synchronous so KaTeX rendering and @media print exam generation never race.
--------------------------------------------------------------------------------
2. Deterministic PRNG & Seeding Protocol (Mulberry32)
All problem and assessment generation uses Mulberry32 paired with an FNV-1a 32-bit string hash for named seeds (such as "U3-FORM-B").
```javascript
function hashSeed(input) {
  if (typeof input === "number" && Number.isFinite(input)) {
    return (input >>> 0) || 1;
  }
  const str = String(input ?? Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function createRng(rawSeed) {
  const seed = hashSeed(rawSeed);
  let state = seed;

  function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    seed,
    next,
    int(min, max) { return Math.floor(next() * (max - min + 1)) + min; },
    nonZeroInt(min, max) {
      let v = 0;
      do { v = Math.floor(next() * (max - min + 1)) + min; } while (v === 0);
      return v;
    },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    weightedPick(entries) {
      // entries: [{ value, weight }, ...]
      const total = entries.reduce((s, e) => s + e.weight, 0);
      let r = next() * total;
      for (const e of entries) {
        r -= e.weight;
        if (r <= 0) return e.value;
      }
      return entries[entries.length - 1].value;
    },
    shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
  };
}
```
Constraint Retry Guardrail
Generators that enforce bug-exposing filters (e.g., rejecting m = ±1 in U8.S2 or ensuring raw middle ≠ sorted median in U9.S5) wrap sampling in a bounded loop (maxAttempts = 100). If 100 attempts fail, fall back to a deterministic curated safe parameter tuple so generation can never hang.
--------------------------------------------------------------------------------
3. Exact Internal Math Types
JavaScript IEEE-754 floats introduce rounding bugs (0.1 + 0.2 !== 0.3) and cannot check unreduced fractions or unextracted radical squares. engine.js performs all internal math using exact symbolic classes:
| Class | Internal Representation | Core Methods & Invariants | LaTeX Formatting Rules |
| --- | --- | --- | --- |
| Fraction | { n: integer, d: positiveInt } | Always auto-normalizes sign onto n (d > 0). Exposes gcd, lcm, reduce(), isReduced(), add/sub/mul/div/pow/neg/abs, equals(other), toDecimal(). | Integer when d === 1; negative sign placed outside fraction (-\frac{3}{4}, never \frac{-3}{4} in final display). |
| Radical | { coeff: Fraction, rad: positiveInt } | simplify() extracts maximal square $k^2 \mid \text{rad}$ so $\text{rad}$ is square-free. isFullySimplified() verifies no prime square divides rad. | rad === 1 → plain coeff; coeff === 1 → \sqrt{b}; coeff === -1 → -\sqrt{b}; otherwise a\sqrt{b}. |
| PiTerm | { coeff: Fraction } | Exact multiple of $\pi$ for Unit 9 circle/cylinder items. | coeff === 1 → \pi; otherwise {coeff}\pi (e.g., 25\pi, \frac{9}{2}\pi). |
| LinearExpr | Map<varKey, Fraction> + constant: Fraction | Stores exact rational coefficients keyed by sorted canonical variable-exponent strings (e.g., "x", "x^2y", "y"). Supports add, scale(Fraction), substitute(env), equals(other). | Drops zero terms; omits coefficient 1 / -1 on variables (-x, not -1x); formats negative subsequent terms as  - 3x instead of  + -3x; orders descending by degree then alphabetically. |
| SciNumber | { mantissa: Fraction, exp: integer } | Normalizes to $1 \le | \text{mantissa} |
--------------------------------------------------------------------------------
4. Standardized ProblemObject Schema
Every call to Engine.generate(skillId, options) returns a JSON-serializable object consumed uniformly by index.html, drill.html, widgets.js (inline-check, word-scaffold, error-debugger), and the Print Engine.
```json
{
  "id": "U3.S3:84729",
  "skill": "U3.S3",
  "unit": 3,
  "seed": 84729,
  "mode": "practice",
  "variant": "tier2_neg_trap",
  "allowCalculator": false,
  "hasPiKey": false,
  "embedGrid": false,
  "inputType": "expression",
  "promptText": "Simplify the expression completely:",
  "promptLatex": "5 - 2(3x - 4)",
  "svgData": null,
  "answer": {
    "type": "expression",
    "canonical": "-6x + 13",
    "latex": "-6x + 13",
    "variables": ["x"],
    "meta": { "requireFactored": false }
  },
  "hints": [
    "Hint 1 (First Move): Do not subtract 5 - 2 first. Distribute -2 across both terms inside (3x - 4).",
    "Hint 2 (Halfway Checkpoint): After distributing -2, you should have 5 - 6x + 8. Now combine the constant terms."
  ],
  "steps": [
    {
      "latex": "5 - 2(3x - 4)",
      "annotation": "Identify the multiplier -2 attached to the parentheses."
    },
    {
      "latex": "5 - 6x + 8",
      "annotation": "Distribute -2 to 3x (-6x) and to -4 (+8, since negative times negative is positive)."
    },
    {
      "latex": "-6x + 13",
      "annotation": "Combine constant like terms: 5 + 8 = 13."
    }
  ],
  "misconceptions": [
    {
      "tag": "pre_distributive_add",
      "match": "9x - 12",
      "feedback": "Watch order of operations: 2 is multiplied by (3x - 4), so you cannot compute 5 - 2 first."
    },
    {
      "tag": "partial_distribution_sign",
      "match": "-6x - 3",
      "feedback": "Check the sign on the second term: (-2)(-4) = +8, not -8."
    },
    {
      "tag": "partial_distribution_dropped",
      "match": "-6x + 1",
      "feedback": "Distribute -2 to both terms inside the parentheses, not just 3x."
    }
  ],
  "choices": null,
  "wordScaffold": null,
  "readinessDomain": "B"
}
```
Special Payload Fields by Mode
choices (Mobile choice4 / Interpretation / Literal U4.S5 / Error-Debug): Array of 4 shuffled objects { id, label, latex, isCorrect, misconceptionTag, feedback }. Every wrong choice maps to a non-empty misconceptionTag.
svgData (Visual Prompts): Compact declarative JSON ({ type: "numberLine"|"coordGrid"|"rightTriangle"|"anglePair"|"circle"|"cylinder", params: {...} }) rendered to crisp inline SVG by both index.html and drill.html (and @media print grids).
wordScaffold (Desktop 4-Box Scaffolder): { cluePhrases: [{ text, role }], varPrompt, varOptions[], modelCanonical, modelLatex, unitLabel, sanityQuestion, sanityAnswer }.
--------------------------------------------------------------------------------
5. Canonical Answer Parser & Equivalence Grader (Engine.grade)
A. Input Normalization Pipeline
Before parsing, normalizeInput(raw) cleans user text from both Windows keyboards and the mobile custom math keypad:
Trim whitespace; collapse internal spaces.
Map Unicode math symbols: −/– → -, ×/· → *, ÷ → /, ≤ → <=, ≥ → >=, π → pi, √ → sqrt, superscript digits (²,³,...) → ^2,^3,...
Insert implicit multiplication tokens where mathematically unambiguous:
2x → 2*x, 3(x-1) → 3*(x-1), (x+1)(x-2) → (x+1)*(x-2), 6sqrt(2) → 6*sqrt(2), 25pi → 25*pi, xy → x*y (for single-letter algebra variables in scope).
Reject empty or syntactically malformed strings with { status: "invalid", feedback: "Check your typing—something looks incomplete." } without penalizing streak or Leitner box.
B. Return Status Contract
"correct": Mathematically equivalent AND in required simplified/canonical form.
"needs_simplify": Mathematically equal to the answer, but violates a pedagogical simplification rule. Does NOT mark the problem wrong, does NOT break streak, and prompts the learner to finish simplifying:
Unreduced fraction (6/8 instead of 3/4, or 3/-4 instead of -3/4): "Correct value—now reduce to lowest terms!"
Unextracted square factor in radical (2√18 instead of 6√2): "Keep simplifying—a perfect square factor remains inside the root!"
Negative exponent remaining in U7.S2 (x^-6): "Rewrite your answer using positive exponents only."
Unnormalized scientific notation (12 × 10^5 instead of 1.2 × 10^6): "Almost there—adjust the mantissa so it is between 1 and 10."
Decimal approximation on a no-calc $\pi$-exact problem (78.5 for 25π): "Leave your answer exact in terms of π."
Unfactored expression or non-maximal GCF in U3.S4 (2(6x - 9) instead of 6(2x - 3)): "Good start—pull out the greatest common factor."
Uncombined like terms in U3.S2/U3.S3 (5 - 6x + 8): "Combine remaining like terms to finish."
"incorrect": Value or structure does not match. Engine immediately checks the problem's misconceptions[] array (using the same canonical equivalence matcher!) to return targeted diagnostic feedback and record misconceptionTag for sync.js.
C. Type-Specific Equivalence Algorithms
numeric / fraction: Parse into exact Fraction via recursive-descent arithmetic evaluator (supporting +-*/^ and parentheses). Compare userFrac.equals(ansFrac) before checking isReduced and denominator sign. Reject mixed-number syntax (2 3/4) in Units 2–9 with a gentle cue ("Write as a reduced improper fraction like 11/4.").
expression (Units 3 & 7):
Parse into AST and normalize into exact polynomial/monomial canonical form (LinearExpr or multivariate monomial { coeff: Fraction, vars: Map<char, int> }).
Thus -2x + 5, 5 - 2x, and 5 + -2x reduce to identical canonical maps and all grade "correct".
For U3.S4 (Factoring GCF), verify both: (a) expanded AST equals target, and (b) top-level AST is a product G * (terms) where |G| equals the true GCF and no common factor remains inside parentheses. Accept both -3(2x - 5) and 3(-2x + 5) unless the prompt explicitly asks to "factor out a negative GCF."
equation / literal (Units 4, 8):
For 1-variable solutions, accept bare value (-7/5), x = -7/5, or -7/5 = x (matching the problem's variable).
Special cases (U4.S3): normalize case-insensitive aliases (no solution, none, ns, ∅ → NO_SOLUTION; all real numbers, infinite, infinitely many, ims, identity → INFINITE).
For literal equations (U4.S5, e.g., solve Ax + By = C for y) and linear equations (U8.S5): verify LHS is the isolated target variable (or swap sides if target is isolated on RHS), then test RHS equivalence against canonical RHS across 5 deterministic prime-rational test tuples (e.g., A=3, B=5, C=7, x=11) using exact Fraction arithmetic—so y = (C - Ax)/B, y = -(A/B)x + C/B, and y = C/B - (A/B)x all pass reliably.
inequality / compound_inequality (Unit 5):
Flip variable-on-right forms automatically (-4 >= x → x <= -4) and compare { var, op, boundary: Fraction }.
Compound AND: accept chained -2 < x <= 5 OR split x > -2 and x <= 5 (order-independent), normalizing both into { low: { val, inclusive }, high: { val, inclusive } }.
Compound OR: accept x < -2 or x >= 5 in either clause order.
radical (U7.S4, U9.S4): Parse a*sqrt(b) or sqrt(n) into { coeff: Fraction, rad: int }. Compare squared value coeff^2 * rad and sign against canonical answer, then enforce rad square-free.
sci_notation (U7.S5): Parse a * 10^k or a × 10^k or a e k. Compare exact rational value $a \cdot 10^k$, then enforce $1 \le |a| < 10$.
ordered_pair (U8.S1, U8.S3): Parse (x, y) into two exact Fraction values.
decimal_rounded (Unit 9 allowCalculator: true items only): Parse float and accept within ±0.05 (or exact match to rounded tenth/hundredth specified in prompt).
--------------------------------------------------------------------------------
6. Complete 51-Skill Generator & Bug-Exposing Constraint Registry
Every generator enforces no-calculator clean numbers (Units 0–8 + exact Unit 9) and explicit bug-exposing constraints so students cannot get lucky via broken algebraic habits.
Unit 0: Fluency Skill Check (4 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U0.S1 | Multiplication & exact division facts, factors 2–12. 70% weighted toward {6, 7, 8, 9, 12} cluster. | Exclude ×1, ×10 after warm-up; record response latency for desktop 12×12 heatmap. | fact_cluster_miss, operation_swap | — |
| U0.S2 | Divisibility (2,3,5,9,10) & factor pairs on 18–120. | Include "sneaky composites" (51, 57, 87, 91) alongside true primes (53, 59, 67, 71). | fake_prime, div3_digit_sum_miss | U0.S1 |
| U0.S3 | Prime factorization of composites 12–144 built strictly from primes {2,3,5,7,11}. | Guarantee at least 2 distinct prime factors or exponent ≥ 3 (72, 96, 108). | composite_leaf_unsplit, exponent_count_err | U0.S2 |
| U0.S4 | GCF & LCM of pairs in [6, 72]. | Require GCF > 1 and GCF !== min(a,b) on 75% of items; never let GCF === LCM. | gcf_lcm_inversion, non_maximal_gcf | U0.S3 |
Unit 1: Signed Numbers & Order of Operations (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U1.S1 | Signed magnitude, ` | a | , - | a |
| U1.S2 | Signed add/sub ([-25, 25]): a - (-b), -a - b, and 3–4 term chains (-7 - 4 + 12 - (-3)). | At least 40% include -a - b (two negatives adding negatively) and a - (-b). | double_neg_add_trap, sub_neg_sign_miss | U1.S1 |
| U1.S3 | Signed multiply/divide (products ∈ [-144, 144], exact integer quotients) + zero-division checks. | Include 0 ÷ (-k) = 0 vs (-k) ÷ 0 = Undefined paired contrasts. | zero_div_swap, sign_product_err | U0.S1, U1.S2 |
| U1.S4 | Sign-exponent contrasts: -a^n, (-a)^n, -(-a)^n for a ∈ {1..6}, n ∈ {2,3,4}. | Weight 70% toward even exponents n ∈ {2, 4} where -a^n and (-a)^n disagree. | neg_base_paren_trap, base_times_exponent | U1.S3 |
| U1.S5 | 3–4 op GEMS with negatives, nested brackets, ` | ... | `, and fraction bars. | Every intermediate and final division must yield an exact integer; forbid left-to-right tie coincidences. |
Unit 2: Rational Numbers (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U2.S1 | GCF reduction (GCF ∈ {2..12}), sign normalization (-a/-b, a/-b), mixed → improper. | Require gcd > 1 on reduction items; soft-prompt unreduced answers. | unreduced_fraction, double_neg_frac_err, mixed_to_improper_err | U0.S4, U1.S3 |
| U2.S2 | Signed fraction add/sub; denominators from {2,3,4,5,6,8,9,10,12} with LCD ≤ 36; include int ± frac. | Require unlike denominators on ≥ 80%; check buggy straight-across (a+c)/(b+d). | add_denominators_across, lcd_numerator_unscaled, sign_combine_err | U0.S4, U1.S2 |
| U2.S3 | Signed fraction multiply/divide + int ÷ frac. | Construct factors so cross-cancellation (gcd(n1,d2) > 1 or gcd(n2,d1) > 1) occurs on ≥ 80%. | forgot_reciprocal, flipped_dividend, cross_cancel_on_div | U2.S1, U1.S3 |
| U2.S4 | Complex fractions: Tier 1 (-a/b)/(c/d), Tier 2 (a/b ± c/d)/(e/f). | Final reduced denominator ≤ 12; never produce zero denominator. | complex_frac_flip_top, order_of_ops_complex | U2.S2, U2.S3 |
| U2.S5 | Signed decimal ops (tenths/hundredths, terminating) + FDP benchmark table (1/8..7/8, 1/3, 2/3, 1/5). | Exclude ugly repeating arithmetic; test benchmark recall in both directions. | decimal_place_shift, fdp_benchmark_miss | U2.S1 |
Unit 3: Algebraic Expressions & Structure (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U3.S1 | Evaluate 1–2 variable expressions with x,y ∈ {-5..5} ∪ {±1/2, ±1/3, ±2/3}. | Include -x^2, a - b^2, and 3x^2 - 2x with negative inputs to punish bare substitution. | bare_neg_substitution, sign_eval_err | U1.S4, U2.S3 |
| U3.S2 | Combine like terms with integer/simple fractional coeffs (denoms 2,3,4) and multi-variable terms (x^2y vs xy). | Always include at least two unlike term groups to expose forced closure (3x + 5 = 8x). | forced_closure, dropped_leading_sign, exponent_added_on_like_terms | U1.S2, U2.S2 |
| U3.S3 | Distributive property: Tier 1 -(ax - b), Tier 2 c - d(ax - b), Tier 3 -(p/q)(mx - n) (clean cancel), Tier 4 double distribution. | Weight ≥ 60% to Tier 2 (c - d(ax - b)) and double distribution with a leading minus. | pre_distributive_add, partial_distribution_sign, partial_distribution_dropped | U1.S3, U3.S2 |
| U3.S4 | Factor out GCF of linear binomials/trinomials (12x - 18, -6x + 15). | ≥ 40% require factoring out a negative leading GCF (-a(bx - c)). | non_maximal_gcf, neg_gcf_inner_sign_err | U0.S4, U3.S3 |
| U3.S5 | Translate English phrases to expressions ("7 less than twice n", "half the sum of..."). | Mobile choice4 always pairs 2n - 7, 7 - 2n, 2(n - 7), and 7 < 2n. | subtraction_reversal, grouping_omission, inequality_confusion | U3.S1 |
Unit 4: Linear Equations in One Variable (6 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U4.S1 | 1- & 2-step equations: -ax + b = c, -(p/q)x + b = c, (x - a)/b = c. | Include negative and fractional coefficients so mental guessing breaks early. | wrong_inverse_op, reciprocal_flip_err, sign_divide_err | U1.S3, U2.S3 |
| U4.S2 | Multi-step with negative distribution traps (c - d(ax - b) = e). | Construct 60% integer / 40% reduced fraction solutions (denominators ≤ 9). | pre_distributive_add, partial_distribution_sign, inverted_final_division | U3.S3, U4.S1 |
| U4.S3 | Variables on both sides (ax + b = cx + d, distribution on both sides) + Special Cases. | Mix: 70% unique solution, 15% Identity (0 = 0), 15% Contradiction (3 = -5); explicitly pair kx = 0 (x = 0) vs No Solution. | same_side_sign_flip, zero_solution_as_none, identity_contradiction_swap | U4.S2 |
| U4.S4 | Clear fractions (LCD ∈ {4,6,8,10,12}) & clean decimals (tenths/hundredths). | Mandatory: Include at least one standalone integer constant (e.g., (2/3)x - 4 = (1/2)x + 1). | forgot_scale_constant, multiplied_denom_only | U0.S4, U2.S2, U4.S3 |
| U4.S5 | Literal equations (d=rt, A=(1/2)bh, P=2l+2w, I=Prt, C=(5/9)(F-32), Ax + By = C for y). | Weight Ax + By = C for y at 30% (direct Unit 8 bridge). Mobile uses choice4; desktop uses free response. | literal_partial_divide, literal_sign_flip, literal_wrong_inverse | U4.S1, U4.S2 |
| U4.S6 | Linear modeling (flat fee + rate, break-even, algebraic perimeter, consecutive integers). | Desktop uses 4-Box Scaffolder; mobile uses choice4 Equation Setup Only (no solving). | rate_constant_swap, combined_rate_and_fee, perimeter_half_trap | U3.S5, U4.S2 |
Unit 5: Linear Inequalities (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U5.S1 | Inequality notation & [-10, 10] number-line graphs (integers & clean halves). | ≥ 50% place variable on the right (-4 >= x) to punish arrow-tip shading. | arrow_tip_shading, open_closed_circle_swap | U1.S1 |
| U5.S2 | 1- & 2-step inequalities with sign-flip discrimination. | Deliberately alternate flip (-4x <= 20) vs no-flip (4x <= -20, x - 7 < -3). | forgot_sign_flip, phantom_sign_flip | U1.S3, U4.S1 |
| U5.S3 | Multi-step inequalities & variables on both sides (denominators ≤ 6). | Embed c - d(ax - b) negative distribution trap and negative final coefficient. | forgot_sign_flip, pre_distributive_add, phantom_sign_flip | U3.S3, U4.S3, U5.S2 |
| U5.S4 | Compound AND (a < mx + b <= c) & OR (ax + b < c or dx + e >= f). | Mandatory: On negative middle-coeff AND (a < -mx + b <= c), force asymmetric bounds (one strict <, one inclusive <=) so learners must track both flipped symbols. | compound_half_flip, and_or_graph_swap, compound_single_side_op | U5.S2, U5.S3 |
| U5.S5 | Inequality boundary phrasing ("at most", "at least", "no more than", "exceeds"). | Mobile choice4 always presents all 4 relation symbols (<, <=, >, >=) on the same boundary. | at_most_gt_swap, strict_vs_inclusive_err | U5.S1 |
Unit 6: Ratios, Proportions & Percent Change (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U6.S1 | Unit rates (exact integer/half/quarter) & proportional table tests. | Non-proportional tables use y = kx + b (b ≠ 0) so first row alone cannot decide. | unit_rate_inverted, constant_diff_as_proportional | U2.S1, U2.S3 |
| U6.S2 | Algebraic proportions (x + a)/b = c/d and (x + a)/b = (x + c)/d (reduced denoms ≤ 8). | ≥ 70% include a binomial numerator/denominator to catch dropped parentheses. | unprotected_binomial_cross, cross_add_instead_of_mul | U3.S3, U4.S2 |
| U6.S3 | 1- & 2-step dimensional analysis (in/ft/yd, sec/min/hr, metric, ft/sec ↔ mi/hr). | Construct numbers so factors pre-cancel cleanly without calculators. | upside_down_conversion, wrong_conversion_factor | U2.S3 |
| U6.S4 | Mental-math percent equation (Part = Rate × Whole): percents in {5,10,15,20,25,30,40,50,60,75,80,120,150}%. | Bases divisible by 10, 20, or 4; cover all 3 unknowns (Part, Percent, Whole) evenly. | percent_decimal_shift, part_whole_swap | U2.S5, U4.S1 |
| U6.S5 | Percent increase/decrease & reverse-percent ((1 ± r)p = sale). | Mandatory: For % change, pick (old, new) where both Δ/old and Δ/new are clean percents (e.g., 50 → 40: 20% vs 25%). For reverse-percent, pick sale divisible by both (1 - r) and 10 (e.g., $80 after 20% off → $100, tempting $96 add-back). | wrong_percent_denom, reverse_percent_addback, discount_vs_sale_price | U6.S4, U4.S1 |
Unit 7: Exponents, Roots & Scientific Notation (5 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U7.S1 | Product, quotient & power-of-power rules; numeric bases {2,3,5,10} & monomials (-3x^2y^4)^3; exponents 1–9. | Mandatory: Forbid (2, 2) exponent pairs (2+2 === 2*2 masks rule confusion); include numeric bases & negative coefficients inside powers. | mul_exponents_on_product, add_exponents_on_power, multiplied_matching_bases, dropped_coeff_power | U1.S4 |
| U7.S2 | Zero & negative exponents (5x^0 vs (5x)^0, 2^-3, (-2)^-3, monomial quotients). | Output requires positive exponents only; include -6 and -8 distractors for 2^-3. | neg_exp_as_neg_number, zero_exp_as_zero, coeff_moved_with_neg_exp | U1.S4, U7.S1 |
| U7.S3 | Perfect squares (1²–15²), cubes (1³–6³), & bounding √n (n ∈ [2, 224]) between consecutive integers. | Include √(a^2 + b^2) vs a + b contrast in lessons/debuggers. | sqrt_halving_err, radical_add_distribute, bound_off_by_one | U0.S1 |
| U7.S4 | Simplifying √n (n ≤ 200, k^2 · m, m ∈ {2,3,5,6,7,10} square-free) + front coeffs c√n. | ≥ 40% use double-square traps (√72, √48, √96, √108, √128, √162, √192) to catch incomplete extraction (2√18). | incomplete_square_extract, forgot_outer_coeff_mul, sqrt_halving_err | U0.S3, U7.S3 |
| U7.S5 | Scientific notation convert, multiply & divide with clean mantissas {1.5, 2, 2.5, 3, 4, 5, 6, 8}. | Mandatory: ≥ 50% of products/quotients force renormalization (20 × 10^8 → 2 × 10^9, 0.25 × 10^-3 → 2.5 × 10^-4). | renorm_exp_wrong_direction, sci_sign_shift_err, exp_mul_instead_add | U7.S1, U7.S2 |
Unit 8: Coordinate Plane & Linear Models (6 Skills — No Calculator)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U8.S1 | Plot/identify quadrants & axes in [-8, 8]^2; test (x, y) in Ax + By = C / y = mx + b. | Include axis points ((0, -4) vs (-4, 0)) and negative coordinates in solution tests. | xy_coord_swap, axis_as_quadrant, neg_sub_eval_err | U1.S2, U3.S1 |
| U8.S2 | Slope from 2 points & lattice graphs; include zero (y1=y2) & undefined (x1=x2) slopes. | Mandatory: Forbid ` | Δx | === |
| U8.S3 | x- and y-intercepts & value tables from Ax + By = C. | Choose `A, B | Cso both intercepts are exact integers in[-8, 8]`. | intercept_coord_swap, intercept_sign_err |
| U8.S4 | Graph y = mx + b, x = c, y = c; rearrange Ax + By = C → y = mx + b. | b ∈ [-7, 7], clean fractional/integer slopes; pair y = c vs x = c to test horizontal/vertical orientation. | horiz_vert_swap, rearrange_slope_sign_err, rearrange_partial_divide | U4.S5, U8.S2 |
| U8.S5 | Write y = mx + b from lattice graph, linear table, or m + (0, b). | Mandatory: ≥ 50% of tables use non-unit steps (Δx ∈ {2, 3, 4}), and 25% omit x = 0 so learners compute b. | unit_step_table_assumption, slope_intercept_swap, slope_inverted_run_over_rise | U8.S2, U8.S4 |
| U8.S6 | Interpret m (rate + sign/direction) and b (starting value) in real-world linear models (V = 500 - 15t). | Mobile choice4 separates rate-per-unit, starting value, x-intercept (time to zero), and value at `t = | m | `. |
Unit 9: Formula Geometry & Data — Flex B (5 Skills — Selective Calc Tagging)
| Skill | Generator Template & Number Constraints | Bug-Exposing Rules | Misconception Tags | Refresher |
| --- | --- | --- | --- | --- |
| U9.S1 | Complementary (90°), supplementary (180°), vertical (=), triangle sum (180°) with algebraic expressions (2x + 15)°. | Strictly no-calc; clean integer x and positive angle measures (> 5°). Mix solving for x vs finding the angle measure. | comp_supp_swap, vertical_sum_180_err, stopped_at_x_not_angle | U4.S2, U4.S3 |
| U9.S2 | Perimeter, area (rect, tri, trapezoid), circle area/circumference (exact in π), plus reverse-formula (given Area & base, find h). | Mandatory: ≥ 50% of circle items give diameter d (even integer); include d²π distractor alongside r²π. Strictly no-calc; enables mobile π key. | diameter_used_as_radius, area_perimeter_swap, forgot_half_triangle | U4.S5, U7.S3 |
| U9.S3 | Volume of prisms (V = lwh, V = Bh) & cylinders (V = πr²h, exact in π) + missing height h. | ≥ 40% of cylinder items give diameter d; strictly no-calc; enables mobile π key. | diameter_used_as_radius, cylinder_forgot_square_r | U4.S5, U9.S2 |
| U9.S4 | Pythagorean theorem (a² + b² = c²): Tier 1 triples (3,4,5), (5,12,13), (8,15,17), (7,24,25) & multiples; Tier 2 exact simplified radicals; Tier 3 (allowCalculator: true desktop only) round to nearest tenth. | Mandatory: ≥ 50% give hypotenuse c + one leg and ask for the missing leg. Always include c² (forgot final √) and √(a² + c²) as misconception checks. | pyth_always_add_hypotenuse, pyth_forgot_sqrt, radical_add_distribute | U7.S3, U7.S4 |
| U9.S5 | Mean, median, mode, range on 5–7 unsorted integers (exact integer or .5 mean) + algebraic missing-score mean; optional desktop allowCalculator: true decimal set. | Mandatory: Guarantee the raw middle element of the unsorted list never equals the true sorted median. | unsorted_median, mean_median_swap, missing_mean_count_err | U4.S1, U2.S5 |
--------------------------------------------------------------------------------
7. WWC Error-Analysis & Mobile Tap-Tile Generators
A. "Spot the Illegal Step" Generator (variant: "error_debug")
Used by widgets.js Component B and Item #19/#20 on Unit Tests:
Outputs steps[0..3] where exactly one brokenIndex ∈ {1, 2} applies a named buggy rule from that unit's Misconception Matrix (e.g., pre_distributive_add, forgot_scale_constant, phantom_sign_flip, dropped_coeff_power).
Computes a guaranteed proofCheck object: { varName, testValue, originalResultLatex, brokenResultLatex } where originalResult !== brokenResult so the "Test with a Number" button always produces a clear numerical contradiction.
B. Mobile Signature Tap-Tile Drills (mode: "drill", inputType: "choice4")
When drill.html calls Engine.generate(skillId, { mode: "drill" }) on interpretation skills (U3.S5, U4.S5, U4.S6, U5.S5, U6.S5, U8.S6, U9.S4 setup) or graph-matching skills (U5.S1, U8.S4):
Generates 1 correct tile + 3 mathematically distinct misconception distractors (deduplicated via canonical equivalence—never displays two equivalent tiles!).
Shuffles tiles deterministically via rng.shuffle(choices) so ?review=SKILL:SEED reproduces the exact tile order.
--------------------------------------------------------------------------------
8. Seeded Printable Assessment Registry (Engine.generateAssessment)
Every printable test form uses a locked string seed ("PA-V1-{assessmentId}-{form}") and an ordered slot blueprint so Form A, Form B, and Form C test the exact same sub-skills, traps, and difficulty at every item number.
| Assessment ID | Forms | Items | Access Rule (sync.js) | Seed String Pattern | Special Print Metadata |
| --- | --- | --- | --- | --- | --- |
| U0 | A, B, C | 16 | A = Unlocked Practice Check; B, C & Keys = Mentor PIN | PA-V1-U0-{form} | 4 items each: U0.S1–U0.S4 |
| U1–U9 | A, B, C | 20 each | A = Unlocked Practice Check; B, C & Keys = Mentor PIN | PA-V1-U{n}-{form} | Exact slot counts from 02a/02b (incl. 1 Error Analysis + 1–2 Word Problems); U8 sets embedGrid: true on graphing items; U9 sets allowCalculator: true only on Item 15 (decimal Pythagorean) |
| CI1 | A, B | 18 | Mentor PIN | PA-V1-CI1-{form} | Units 1–3 synthesis: U1 (5), U2 (5), U3 (8); skill-tagged key |
| CI2 | A, B | 18 | Mentor PIN | PA-V1-CI2-{form} | Units 4–6 + spiral: U1–3 spiral (4), U4 (5), U5 (4), U6 (5); skill-tagged key |
| CI3 | A, B | 18 | Mentor PIN | PA-V1-CI3-{form} | Units 7–9 + spiral: U1–6 spiral (4), U7 (5), U8 (5, w/ embedGrid: true), U9 (4); skill-tagged key |
| FINAL | A, B | 30 | Mentor PIN | PA-V1-FINAL-{form} | 5 Algebra I Readiness Domains: A (6: U1–2), B (4: U3), C (9: U4–6), D (7: U7–8 w/ embedGrid: true), E (4: U9). Items 1–28 strictly no-calc; Items 29–30 optional allowCalculator: true decimal items. Outputs Readiness Rubric cut scores (≥80% overall + ≥75% Domains A–D = Algebra I Ready). |
Item-Level Seeding Rule Inside Assessments
For slot i (0..N-1) of an assessment with master seed S:
Derive itemSeed = hashSeed(S + ":item:" + i).
Check uniqueness of promptLatex against earlier slots in the same form; if a duplicate occurs, increment salt ":retry:" + r deterministically.
Tag every generated assessment item with { itemNumber: i + 1, skill, seed: itemSeed, readinessDomain, answerLatex, keySteps[] } so Mentor Answer Keys print compact intermediate checkpoints automatically.
--------------------------------------------------------------------------------
9. Antigravity Pre-Release QA & Fuzz Verification
Before deploying engine.js to GitHub Pages, run a lightweight Node/browser console verification script asserting all 6 invariants across 200 seeds × 51 skills (10,200 generated problems):
Zero Runtime / Numeric Corruption: No NaN, Infinity, undefined, or raw +- / 1x formatting artifacts in promptLatex, answer.latex, or steps[].latex.
100% Self-Grade Pass: Engine.grade(prob, prob.answer.canonical).status === "correct" for every generated problem.
100% Bit-for-Bit Determinism: Re-generating the same (skill, seed, mode) twice produces JSON.stringify(p1) === JSON.stringify(p2).
Soft-Prompt Verification: Unreduced fractions (2*n / 2*d), unextracted radicals (2√18), unnormalized sci-notation (12 × 10^5), and decimal π approximations all return status === "needs_simplify".
Bug-Exposing Compliance: Verify zero (2,2) exponent pairs in U7.S1, zero m = ±1 on U8.S2 formula items, raw middle ≠ sorted median on 100% of U9.S5 median items, and originalResult !== brokenResult on 100% of error_debug items.
Assessment Parity Audit: Generate all 38 assessment forms (U0–U9 A/B/C, CI1–CI3 A/B, FINAL A/B) and confirm exact item counts, zero duplicate prompts within any form, and zero allowCalculator: true flags outside Unit 9 / Final Items 29–30.