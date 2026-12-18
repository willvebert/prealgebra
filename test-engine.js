/**
 * test-engine.js — Automated Pre-Build Fuzz & Invariant Verification Script
 * Run via: node test-engine.js
 * Verifies:
 *   - Zero Math.random() in engine.js
 *   - All 6 invariants from docs/03 Section 9 across 200 seeds × 51 skills (10,200 problems)
 *   - Mobile drill mode + error_debug variants + generateTwin
 *   - All 38 seeded assessment forms (U0–U9 A/B/C, CI1–CI3 A/B, FINAL A/B)
 *   - Explicit unit tests for all patches in docs/05 Sections 2A–2C
 */
"use strict";

const fs = require("fs");
const path = require("path");
const Engine = require("./engine.js");

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, msg) {
  if (cond) {
    passed++;
  } else {
    failed++;
    if (failures.length < 50) failures.push(msg);
  }
}

function checkNoCorruption(str, ctx) {
  if (typeof str !== "string" || str.length === 0) {
    assert(false, `${ctx}: empty or non-string LaTeX`);
    return;
  }
  const badPatterns = [
    /\bNaN\b/,
    /\bInfinity\b/,
    /\bundefined\b/,
    /\+\s*-/,
    /-\s*\+/,
    /(?<![0-9.])1[a-zA-Z]\b/ // catches 1x, -1x, + 1n while allowing 10x, 11x, 21x
  ];
  // Ignore \text{...} content for the 1x regex (like "1st" or "1m" or "12in")
  const stripped = str.replace(/\\text\{[^}]*\}/g, "");
  for (const re of badPatterns) {
    if (re.test(stripped)) {
      assert(false, `${ctx}: formatting/numeric corruption (${re}) in "${str}"`);
      return;
    }
  }
  passed++;
}

console.log("=== Prealgebra Engine Phase 1 Verification Suite ===\n");

// ---------------------------------------------------------------------------
// 0. Static Policy & API Surface Audit
// ---------------------------------------------------------------------------
const engineSrc = fs.readFileSync(path.join(__dirname, "engine.js"), "utf8");
const srcWithoutComments = engineSrc.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
assert(!/Math\.random\s*\(/.test(srcWithoutComments), "Static audit: engine.js must contain zero Math.random() calls");
assert(Engine.SKILL_ORDER.length === 51, `SKILL_ORDER length must be 51 (got ${Engine.SKILL_ORDER.length})`);

const requiredMathTypes = ["Fraction", "Radical", "PiTerm", "LinearExpr", "Monomial", "SciNumber", "parseExpression"];
for (const mt of requiredMathTypes) {
  assert(typeof Engine.MathTypes[mt] === "function", `MathTypes.${mt} must be exported`);
}

for (const skillId of Engine.SKILL_ORDER) {
  assert(Boolean(Engine.SKILLS[skillId]), `SKILLS[${skillId}] must exist`);
  const ref = Engine.getRefresher(skillId);
  assert(ref && ref.targetSkill === skillId && Array.isArray(ref.prereqs), `getRefresher(${skillId}) valid`);
  for (const pr of ref.prereqs) {
    assert(Boolean(pr.skillId && pr.title && pr.keyRuleLatex && pr.miniExampleLatex), `Refresher entry for ${skillId} -> ${pr.skillId} complete`);
  }
}

// ---------------------------------------------------------------------------
// 1. MathTypes Unit Tests (incl. SciNumber & Monomial patches from 05 2A-2B)
// ---------------------------------------------------------------------------
{
  const { Fraction, Radical, PiTerm, LinearExpr, Monomial, SciNumber } = Engine.MathTypes;

  // Fraction
  const f1 = new Fraction(3, -4);
  assert(f1.n === -3 && f1.d === 4, "Fraction normalizes sign onto numerator");
  assert(f1.toLatex() === "-\\frac{3}{4}", "Fraction LaTeX places negative outside");
  const rawUnred = Fraction.raw(6, 8);
  assert(!rawUnred.isReduced(), "Fraction.raw(6, 8) is not reduced");
  assert(rawUnred.reduce().equals(new Fraction(3, 4)), "Fraction.reduce() reduces to 3/4");
  assert(new Fraction(1, 10).add(new Fraction(2, 10)).equals(new Fraction(3, 10)), "Exact rational 0.1 + 0.2 === 0.3");

  // Radical
  const r1 = new Radical(Fraction.from(2), 18);
  assert(!r1.isFullySimplified(), "2sqrt(18) is not fully simplified");
  const r1s = r1.simplify();
  assert(r1s.isFullySimplified() && r1s.toLatex() === "6\\sqrt{2}", "2sqrt(18) simplifies to 6sqrt(2)");

  // PiTerm
  const p1 = new PiTerm(new Fraction(25, 1));
  assert(p1.toLatex() === "25\\pi", "PiTerm(25) formats 25\\pi");
  assert(new PiTerm(Fraction.ONE).toLatex() === "\\pi", "PiTerm(1) formats \\pi");

  // LinearExpr
  const le = new LinearExpr(new Map([["x", Fraction.from(-1)]]), Fraction.from(-3));
  assert(le.toLatex() === "-x - 3", `LinearExpr formats -x - 3 (got ${le.toLatex()})`);

  // Monomial (Patch 05 Section 2B)
  const mNeg = new Monomial(Fraction.from(2), new Map([["x", -3], ["y", 4]]));
  assert(mNeg.hasNegativeExponent() === true, "Monomial.hasNegativeExponent() true for x^-3");
  const mPos = new Monomial(Fraction.from(2), new Map([["x", 3], ["y", 4]]));
  assert(mPos.hasNegativeExponent() === false, "Monomial.hasNegativeExponent() false for positive exponents");

  // SciNumber (Patch 05 Section 2A)
  const sciRaw = new SciNumber(Fraction.from(12), 5);
  assert(!sciRaw.isNormalized(), "12 * 10^5 is not normalized");
  const sciNorm = sciRaw.normalize();
  assert(sciNorm.isNormalized() && sciNorm.exp === 6 && sciNorm.toLatex() === "1.2 \\times 10^{6}", "12 * 10^5 normalizes to 1.2 \\times 10^{6}");
  const sciProd = new SciNumber(Fraction.from(4), 3).mul(new SciNumber(Fraction.from(5), 2));
  assert(sciProd.isNormalized() && sciProd.exp === 6 && sciProd.mantissa.equals(Fraction.from(2)), "SciNumber.mul normalizes");
  const sciQuot = new SciNumber(Fraction.from(2), -2).div(new SciNumber(Fraction.from(8), 1));
  assert(sciQuot.isNormalized() && sciQuot.exp === -4 && sciQuot.mantissa.equals(Fraction.fromDecimal("2.5")), "SciNumber.div normalizes");
  assert(new SciNumber(Fraction.fromDecimal("2.5"), 2).toFraction().equals(Fraction.from(250)), "SciNumber.toFraction exact");
}

// ---------------------------------------------------------------------------
// 2. Explicit Unit Tests for Patched Grader Types & normalizeInput (05 2B-2C)
// ---------------------------------------------------------------------------
{
  // Keyword-first normalizeInput (05 2C)
  assert(Engine.normalizeInput("6sqrt(2)", ["x"]) === "6*sqrt(2)", "normalizeInput preserves sqrt");
  assert(Engine.normalizeInput("25pi", ["x"]) === "25*pi", "normalizeInput preserves pi");
  assert(Engine.normalizeInput("25π", ["x"]) === "25*pi", "normalizeInput maps π to pi without splitting");
  assert(Engine.normalizeInput("undefined", ["u", "n", "d"]) === "undefined", "normalizeInput preserves undefined");
  assert(Engine.normalizeInput("no solution", ["n", "o"]) === "no solution", "normalizeInput preserves no solution");
  assert(Engine.normalizeInput("all real numbers", ["a", "l"]) === "all real numbers", "normalizeInput preserves all real numbers");
  assert(Engine.normalizeInput("x > -2 and x <= 5", ["x"]) === "x>-2 and x<=5", "normalizeInput preserves 'and'");
  assert(Engine.normalizeInput("xy", ["x", "y"]) === "x*y", "normalizeInput splits in-scope variables xy -> x*y");

  // prime_factorization (U0.S3 — 05 2B)
  const pfProb = {
    skill: "U0.S3",
    unit: 0,
    inputType: "prime_factorization",
    answer: { type: "prime_factorization", canonical: "2^3 * 3^2", latex: "2^{3} \\cdot 3^{2}", variables: [], meta: { targetNumber: 72 } },
    misconceptions: []
  };
  assert(Engine.grade(pfProb, "2^3 * 3^2").status === "correct", "prime_factorization accepts canonical");
  assert(Engine.grade(pfProb, "3^2 · 2^3").status === "correct", "prime_factorization is order-independent");
  assert(Engine.grade(pfProb, "2^2 * 6 * 3").status === "needs_simplify", "prime_factorization rejects composite base 6 as needs_simplify");
  assert(Engine.grade(pfProb, "8 * 9").status === "needs_simplify", "prime_factorization rejects 8 * 9 as needs_simplify");
  assert(Engine.grade(pfProb, "2*2*2*3*3").status === "needs_simplify", "prime_factorization flags uncombined exponents");
  assert(Engine.grade(pfProb, "2^2 * 3^2").status === "incorrect", "prime_factorization rejects wrong product");

  // pi_term (U9.S2, U9.S3 — 05 2B)
  const piProb = {
    skill: "U9.S2",
    unit: 9,
    inputType: "pi_term",
    answer: { type: "pi_term", canonical: "25pi", latex: "25\\pi", variables: [], meta: { piCoeff: 25 } },
    misconceptions: []
  };
  assert(Engine.grade(piProb, "25pi").status === "correct", "pi_term accepts 25pi");
  assert(Engine.grade(piProb, "25π").status === "correct", "pi_term accepts 25π");
  assert(Engine.grade(piProb, "25*pi").status === "correct", "pi_term accepts 25*pi");
  const decPiRes = Engine.grade(piProb, "78.5");
  assert(decPiRes.status === "needs_simplify" && /π/.test(decPiRes.feedback), "pi_term soft-prompts decimal approximation 78.5");

  const piFracProb = {
    skill: "U9.S2",
    unit: 9,
    inputType: "pi_term",
    answer: { type: "pi_term", canonical: "(9/2)pi", latex: "\\frac{9}{2}\\pi", variables: [], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(piFracProb, "(9/2)pi").status === "correct", "pi_term accepts (9/2)pi");
  assert(Engine.grade(piFracProb, "9pi/2").status === "correct", "pi_term accepts 9pi/2");
  assert(Engine.grade(piFracProb, "(18/4)pi").status === "needs_simplify", "pi_term flags unreduced fraction coefficient");

  // undefined_or_numeric (U1.S3, U8.S2 — 05 2B)
  const undefProb = {
    skill: "U8.S2",
    unit: 8,
    inputType: "undefined_or_numeric",
    answer: { type: "undefined_or_numeric", canonical: "UNDEFINED", latex: "\\text{Undefined}", variables: [], meta: {} },
    misconceptions: []
  };
  for (const alias of ["undefined", "Undefined", "undef", "DNE", "no slope"]) {
    assert(Engine.grade(undefProb, alias).status === "correct", `undefined_or_numeric accepts "${alias}"`);
  }
  assert(Engine.grade(undefProb, "0").status === "incorrect", "undefined_or_numeric rejects 0 for UNDEFINED");

  // int_bound (U7.S3 — 05 2B)
  const boundProb = {
    skill: "U7.S3",
    unit: 7,
    inputType: "int_bound",
    answer: { type: "int_bound", canonical: "7 and 8", latex: "7 < \\sqrt{54} < 8", variables: [], meta: { low: 7, high: 8, n: 54 } },
    misconceptions: []
  };
  for (const inp of ["7 and 8", "8 and 7", "7, 8", "7-8", "7 < sqrt(54) < 8"]) {
    assert(Engine.grade(boundProb, inp).status === "correct", `int_bound accepts "${inp}"`);
  }
  assert(Engine.grade(boundProb, "6 and 7").status === "incorrect", "int_bound rejects wrong bounds");

  // multi_select (U0.S2 — 05 2B)
  const msProb = {
    skill: "U0.S2",
    unit: 0,
    inputType: "multi_select",
    answer: { type: "multi_select", canonical: "2, 3, 5, 10", latex: "\\{2, 3, 5, 10\\}", variables: [], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(msProb, [10, 2, 5, 3]).status === "correct", "multi_select accepts unordered array");
  assert(Engine.grade(msProb, "5, 2, 10, 3").status === "correct", "multi_select accepts unordered CSV");
  assert(Engine.grade(msProb, "2, 5, 10").status === "incorrect", "multi_select rejects missing divisor");

  // Case-insensitive literal matching (U4.S5 — 05 2C)
  const litProb = Engine.generate("U4.S5", { seed: 101, mode: "practice", variant: "std_linear" });
  assert(Engine.grade(litProb, "y = (c - ax)/b").status === "correct", "U4.S5 accepts lowercase y = (c - ax)/b");
  assert(Engine.grade(litProb, "y = -(A/B)x + C/B").status === "correct", "U4.S5 accepts y = -(A/B)x + C/B");
  assert(Engine.grade(litProb, "y = C/B - (A/B)x").status === "correct", "U4.S5 accepts y = C/B - (A/B)x");
  assert(Engine.grade(litProb, "y = C/B - Ax").status === "incorrect", "U4.S5 rejects partial division y = C/B - Ax");

  // Invariant 4: Explicit Soft-Prompt Verification
  const fracProb = {
    skill: "U2.S1",
    unit: 2,
    inputType: "fraction",
    answer: { type: "fraction", canonical: "3/4", latex: "\\frac{3}{4}", variables: [], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(fracProb, "6/8").status === "needs_simplify", "Soft-prompt: unreduced fraction 6/8");
  assert(Engine.grade(fracProb, "-3/-4").status === "needs_simplify", "Soft-prompt: negative denominator -3/-4");

  const radProb = {
    skill: "U7.S4",
    unit: 7,
    inputType: "radical",
    answer: { type: "radical", canonical: "6sqrt(2)", latex: "6\\sqrt{2}", variables: [], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(radProb, "2sqrt(18)").status === "needs_simplify", "Soft-prompt: unextracted radical 2sqrt(18)");
  assert(Engine.grade(radProb, "sqrt(72)").status === "needs_simplify", "Soft-prompt: unextracted radical sqrt(72)");

  const sciProb = {
    skill: "U7.S5",
    unit: 7,
    inputType: "sci_notation",
    answer: { type: "sci_notation", canonical: "1.2 * 10^6", latex: "1.2 \\times 10^{6}", variables: [], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(sciProb, "12 * 10^5").status === "needs_simplify", "Soft-prompt: unnormalized sci-notation 12 * 10^5");

  const negExpProb = {
    skill: "U7.S2",
    unit: 7,
    inputType: "expression",
    answer: { type: "expression", canonical: "1/x^6", latex: "\\frac{1}{x^{6}}", variables: ["x"], meta: { monomial: true, requirePositiveExponents: true } },
    misconceptions: []
  };
  assert(Engine.grade(negExpProb, "x^-6").status === "needs_simplify", "Soft-prompt: negative exponent in U7.S2");

  const uncombProb = {
    skill: "U3.S3",
    unit: 3,
    inputType: "expression",
    answer: { type: "expression", canonical: "-6x + 13", latex: "-6x + 13", variables: ["x"], meta: {} },
    misconceptions: []
  };
  assert(Engine.grade(uncombProb, "5 - 6x + 8").status === "needs_simplify", "Soft-prompt: uncombined like terms 5 - 6x + 8");
  assert(Engine.grade(uncombProb, "13 - 6x").status === "correct", "Canonical equivalence: 13 - 6x === -6x + 13");

  const gcfProb = {
    skill: "U3.S4",
    unit: 3,
    inputType: "expression",
    answer: { type: "expression", canonical: "6(2x - 3)", latex: "6(2x - 3)", variables: ["x"], meta: { requireFactored: true, gcf: 6, requireNegativeGcf: false } },
    misconceptions: []
  };
  assert(Engine.grade(gcfProb, "2(6x - 9)").status === "needs_simplify", "Soft-prompt: non-maximal GCF 2(6x - 9)");
  assert(Engine.grade(gcfProb, "12x - 18").status === "needs_simplify", "Soft-prompt: unfactored 12x - 18");
  assert(Engine.grade(gcfProb, "6(2x - 3)").status === "correct", "Factored maximal GCF passes");
}

// ---------------------------------------------------------------------------
// 3. 200 Seeds × 51 Skills = 10,200-Problem Fuzz Gate (Invariants 1, 2, 3, 5)
// ---------------------------------------------------------------------------
const SEEDS_PER_SKILL = 200;
let totalFuzz = 0;

for (const skillId of Engine.SKILL_ORDER) {
  for (let s = 1; s <= SEEDS_PER_SKILL; s++) {
    const seed = s * 7919 + skillId.charCodeAt(1) * 31 + skillId.charCodeAt(4);
    const p1 = Engine.generate(skillId, { seed, mode: "practice" });
    totalFuzz++;

    // Invariant 1: Zero Corruption
    checkNoCorruption(p1.promptLatex, `${skillId}:${seed} promptLatex`);
    checkNoCorruption(p1.answer.latex, `${skillId}:${seed} answer.latex`);
    for (let k = 0; k < p1.steps.length; k++) {
      checkNoCorruption(p1.steps[k].latex, `${skillId}:${seed} steps[${k}].latex`);
    }

    // Invariant 1B: Zero Raw LaTeX backslashes in plain-text fields (hints, promptText, annotations, feedback)
    const rawLatexRe = /\\(times|frac|cdot|div|sqrt|text|le|ge|implies|neq|pm|pi|left|right|quad|approx|to)\b|\^\{/;
    assert(!rawLatexRe.test(p1.promptText || ""), `Raw LaTeX in promptText on ${skillId}:${seed}: ${p1.promptText}`);
    for (const h of p1.hints || []) {
      assert(!rawLatexRe.test(h), `Raw LaTeX in hint on ${skillId}:${seed}: ${h}`);
    }
    for (const st of p1.steps || []) {
      assert(!rawLatexRe.test(st.annotation || ""), `Raw LaTeX in step annotation on ${skillId}:${seed}: ${st.annotation}`);
    }

    // Invariant 2: 100% Self-Grade Pass
    const g = Engine.grade(p1, p1.answer.canonical);
    assert(g.status === "correct", `Self-grade failed on ${skillId}:${seed} canonical="${p1.answer.canonical}" -> ${g.status} (${g.feedback})`);

    // Invariant 3: 100% Bit-for-Bit Determinism (spot-check every 10th seed + full check on seed 1)
    if (s % 10 === 1) {
      const p2 = Engine.generate(skillId, { seed, mode: "practice" });
      assert(JSON.stringify(p1) === JSON.stringify(p2), `Determinism failed on ${skillId}:${seed}`);
    }

    // Invariant 5: Bug-Exposing Compliance
    if (skillId === "U7.S1" && p1.answer.meta && Array.isArray(p1.answer.meta.expPair)) {
      const [e1, e2] = p1.answer.meta.expPair;
      assert(!(e1 === 2 && e2 === 2), `U7.S1:${seed} violated (2,2) exponent pair ban`);
    }
    if (skillId === "U8.S2" && p1.variant === "two_point" && p1.answer.meta) {
      assert(Math.abs(p1.answer.meta.dx) !== Math.abs(p1.answer.meta.dy), `U8.S2:${seed} violated |dx| !== |dy| (m = ±1 ban)`);
    }
    if (skillId === "U9.S5" && p1.variant === "median" && p1.answer.meta) {
      assert(p1.answer.meta.rawMiddle !== p1.answer.meta.trueMedian, `U9.S5:${seed} raw middle equaled sorted median`);
    }
  }

  // Test drill mode & generateTwin on each skill
  const drillProb = Engine.generate(skillId, { seed: 424242, mode: "drill" });
  const dg = Engine.grade(drillProb, drillProb.answer.canonical);
  assert(dg.status === "correct", `Drill self-grade failed on ${skillId}`);
  if (drillProb.choices) {
    assert(drillProb.choices.length === 4, `${skillId} drill choices must have length 4`);
    const correctCount = drillProb.choices.filter((c) => c.isCorrect).length;
    assert(correctCount === 1, `${skillId} drill choices must have exactly 1 correct option`);
  }

  const baseProb = Engine.generate(skillId, { seed: 12345, mode: "practice" });
  const twin = Engine.generateTwin(baseProb);
  assert(twin.promptLatex !== baseProb.promptLatex, `generateTwin failed to produce distinct prompt on ${skillId}`);
}

// Test error_debug across Units 1–9 (Invariant 5: originalResult !== brokenResult)
const errorDebugSkills = ["U1.S5", "U2.S2", "U3.S3", "U4.S4", "U5.S2", "U6.S2", "U7.S1", "U8.S2", "U9.S4"];
for (const sk of errorDebugSkills) {
  for (let s = 1; s <= 15; s++) {
    const ed = Engine.generate(sk, { seed: s * 101, mode: "practice", variant: "error_debug" });
    assert(ed.proofCheck && ed.proofCheck.originalResultLatex !== ed.proofCheck.brokenResultLatex, `error_debug ${sk}:${s} proofCheck must differ`);
    assert(Engine.grade(ed, ed.answer.canonical).status === "correct", `error_debug ${sk}:${s} self-grade`);
  }
}

// ---------------------------------------------------------------------------
// 4. Invariant 6: Assessment Parity Audit (All 38 Forms)
// ---------------------------------------------------------------------------
const expectedForms = [
  { id: "U0", forms: ["A", "B", "C"], count: 16 },
  { id: "U1", forms: ["A", "B", "C"], count: 20 },
  { id: "U2", forms: ["A", "B", "C"], count: 20 },
  { id: "U3", forms: ["A", "B", "C"], count: 20 },
  { id: "U4", forms: ["A", "B", "C"], count: 20 },
  { id: "U5", forms: ["A", "B", "C"], count: 20 },
  { id: "U6", forms: ["A", "B", "C"], count: 20 },
  { id: "U7", forms: ["A", "B", "C"], count: 20 },
  { id: "U8", forms: ["A", "B", "C"], count: 20 },
  { id: "U9", forms: ["A", "B", "C"], count: 20 },
  { id: "CI1", forms: ["A", "B"], count: 18 },
  { id: "CI2", forms: ["A", "B"], count: 18 },
  { id: "CI3", forms: ["A", "B"], count: 18 },
  { id: "FINAL", forms: ["A", "B"], count: 30 }
];

let totalAssessments = 0;
for (const spec of expectedForms) {
  for (const form of spec.forms) {
    const exam = Engine.generateAssessment(spec.id, form);
    totalAssessments++;

    // Exact item count
    assert(exam.items.length === spec.count, `${spec.id}-${form}: expected ${spec.count} items, got ${exam.items.length}`);

    // PIN lock rule
    const expectUnlocked = /^U\d$/.test(spec.id) && form === "A";
    assert(exam.pinLocked === !expectUnlocked, `${spec.id}-${form}: pinLocked mismatch`);

    // Zero duplicate prompts within a form & strict calculator policy
    const seen = new Set();
    let embedGridCount = 0;
    for (const item of exam.items) {
      assert(!seen.has(item.problem.promptLatex), `${spec.id}-${form} item ${item.itemNumber}: duplicate promptLatex "${item.problem.promptLatex}"`);
      seen.add(item.problem.promptLatex);

      // Strict calculator policy: ONLY U9 Item 15 and FINAL Items 29-30 may be allowCalculator: true
      const calcAllowedHere =
        (spec.id === "U9" && item.itemNumber === 15) ||
        (spec.id === "FINAL" && (item.itemNumber === 29 || item.itemNumber === 30));
      assert(
        item.problem.allowCalculator === calcAllowedHere,
        `${spec.id}-${form} item ${item.itemNumber}: allowCalculator=${item.problem.allowCalculator}, expected ${calcAllowedHere}`
      );

      if (item.problem.embedGrid) embedGridCount++;

      // Every assessment item must self-grade cleanly
      const g = Engine.grade(item.problem, item.problem.answer.canonical);
      assert(g.status === "correct", `${spec.id}-${form} item ${item.itemNumber} (${item.skill}) self-grade failed`);
    }

    if (spec.id === "U8" || spec.id === "CI3" || spec.id === "FINAL") {
      assert(embedGridCount >= 1, `${spec.id}-${form}: expected embedded [-8,8] coordinate grids`);
    }
    if (spec.id === "FINAL") {
      assert(Boolean(exam.domainMap && exam.readinessRubric), `FINAL-${form}: missing domainMap or readinessRubric`);
    }
  }
}

assert(totalAssessments === 38, `Expected 38 assessment forms, audited ${totalAssessments}`);

// ---------------------------------------------------------------------------
// 5. Module B3: Numeric Counterexamples Unit Tests (16+ classic misconceptions)
// ---------------------------------------------------------------------------
{
  const b3Cases = [
    // 1. 3x + 5 vs 8x (forced closure)
    {
      label: "3x + 5 vs 8x",
      problem: {
        skill: "U3.S2", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "2x + 5 + x",
        answer: { type: "expression", canonical: "3x + 5", latex: "3x + 5", variables: ["x"], meta: {} },
        steps: [{ latex: "3x + 5", annotation: "" }], misconceptions: []
      },
      wrong: "8x"
    },
    // 2. 5 - 2(3x - 4) vs 9x - 12 (pre-distributive add)
    {
      label: "5 - 2(3x - 4) vs 9x - 12",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "5 - 2(3x - 4)",
        answer: { type: "expression", canonical: "-6x + 13", latex: "-6x + 13", variables: ["x"], meta: {} },
        steps: [{ latex: "5 - 6x + 8", annotation: "" }, { latex: "-6x + 13", annotation: "" }], misconceptions: []
      },
      wrong: "9x - 12"
    },
    // 3. -3(2x - 5) vs -6x - 15 (partial distribution sign)
    {
      label: "-3(2x - 5) vs -6x - 15",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "-3(2x - 5)",
        answer: { type: "expression", canonical: "-6x + 15", latex: "-6x + 15", variables: ["x"], meta: {} },
        steps: [{ latex: "-6x + 15", annotation: "" }], misconceptions: []
      },
      wrong: "-6x - 15"
    },
    // 4. (x^2)^3 vs x^5 (power-of-power added exponents)
    {
      label: "(x^2)^3 vs x^5",
      problem: {
        skill: "U7.S1", unit: 7, mode: "practice", inputType: "text",
        promptLatex: "(x^{2})^{3}",
        answer: { type: "expression", canonical: "x^6", latex: "x^{6}", variables: ["x"], meta: { monomial: true } },
        steps: [{ latex: "x^{6}", annotation: "" }], misconceptions: []
      },
      wrong: "x^5"
    },
    // 5. Wrong root on 2x - 7 = 9
    {
      label: "2x - 7 = 9 vs x = 1",
      problem: {
        skill: "U4.S1", unit: 4, mode: "practice", inputType: "text",
        promptLatex: "2x - 7 = 9",
        answer: { type: "equation", canonical: "x = 8", latex: "x = 8", variables: ["x"], meta: {} },
        steps: [{ latex: "2x = 16", annotation: "" }, { latex: "x = 8", annotation: "" }], misconceptions: []
      },
      wrong: "x = 1"
    },
    // 6. Partial distribution dropped second term: 3(x + 4) vs 3x + 4
    {
      label: "3(x + 4) vs 3x + 4",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "3(x + 4)",
        answer: { type: "expression", canonical: "3x + 12", latex: "3x + 12", variables: ["x"], meta: {} },
        steps: [{ latex: "3x + 12", annotation: "" }], misconceptions: []
      },
      wrong: "3x + 4"
    },
    // 7. Multivariate like terms: 4x + 2y - x + 3y vs 3x + 6y
    {
      label: "multivariate 3x + 5y vs 3x + 6y",
      problem: {
        skill: "U3.S2", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "4x + 2y - x + 3y",
        answer: { type: "expression", canonical: "3x + 5y", latex: "3x + 5y", variables: ["x", "y"], meta: {} },
        steps: [{ latex: "3x + 5y", annotation: "" }], misconceptions: []
      },
      wrong: "3x + 6y"
    },
    // 8. Dropped coefficient power: (3x^2)^2 vs 3x^4
    {
      label: "(3x^2)^2 vs 3x^4",
      problem: {
        skill: "U7.S1", unit: 7, mode: "practice", inputType: "text",
        promptLatex: "(3x^{2})^{2}",
        answer: { type: "expression", canonical: "9x^4", latex: "9x^{4}", variables: ["x"], meta: { monomial: true } },
        steps: [{ latex: "9x^{4}", annotation: "" }], misconceptions: []
      },
      wrong: "3x^4"
    },
    // 9. Product rule multiplied exponents: x^3 * x^4 vs x^12
    {
      label: "x^3 * x^4 vs x^12",
      problem: {
        skill: "U7.S1", unit: 7, mode: "practice", inputType: "text",
        promptLatex: "x^{3} \\cdot x^{4}",
        answer: { type: "expression", canonical: "x^7", latex: "x^{7}", variables: ["x"], meta: { monomial: true } },
        steps: [{ latex: "x^{7}", annotation: "" }], misconceptions: []
      },
      wrong: "x^12"
    },
    // 10. Negative exponent flipped wrong: 1/x^6 vs -x^6
    {
      label: "1/x^6 vs -x^6",
      problem: {
        skill: "U7.S2", unit: 7, mode: "practice", inputType: "text",
        promptLatex: "x^{-6}",
        answer: { type: "expression", canonical: "1/x^6", latex: "\\frac{1}{x^{6}}", variables: ["x"], meta: { monomial: true, requirePositiveExponents: true } },
        steps: [{ latex: "\\frac{1}{x^{6}}", annotation: "" }], misconceptions: []
      },
      wrong: "-x^6"
    },
    // 11. Negating a parenthesis: -(5x - 3) vs -5x - 3
    {
      label: "-(5x - 3) vs -5x - 3",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "-(5x - 3)",
        answer: { type: "expression", canonical: "-5x + 3", latex: "-5x + 3", variables: ["x"], meta: {} },
        steps: [{ latex: "-5x + 3", annotation: "" }], misconceptions: []
      },
      wrong: "-5x - 3"
    },
    // 12. Equation sign mistake: -4x + 6 = 18 vs x = 3
    {
      label: "-4x + 6 = 18 vs x = 3",
      problem: {
        skill: "U4.S1", unit: 4, mode: "practice", inputType: "text",
        promptLatex: "-4x + 6 = 18",
        answer: { type: "equation", canonical: "x = -3", latex: "x = -3", variables: ["x"], meta: {} },
        steps: [{ latex: "-4x = 12", annotation: "" }, { latex: "x = -3", annotation: "" }], misconceptions: []
      },
      wrong: "3"
    },
    // 13. Equation fractional solution wrong guess: (1/2)x - 3 = 1 vs x = 2
    {
      label: "(1/2)x - 3 = 1 vs x = 2",
      problem: {
        skill: "U4.S1", unit: 4, mode: "practice", inputType: "text",
        promptLatex: "\\frac{1}{2}x - 3 = 1",
        answer: { type: "equation", canonical: "x = 8", latex: "x = 8", variables: ["x"], meta: {} },
        steps: [{ latex: "\\frac{1}{2}x = 4", annotation: "" }, { latex: "x = 8", annotation: "" }], misconceptions: []
      },
      wrong: "x = 2"
    },
    // 14. U4.S5 Literal partial divide: Ax + By = C vs y = C/B - Ax
    {
      label: "Ax + By = C vs y = C/B - Ax",
      problem: Engine.generate("U4.S5", { seed: 101, mode: "practice", variant: "std_linear" }),
      wrong: "y = C/B - Ax"
    },
    // 15. U4.S5 Perimeter literal wrong coefficient: P = 2l + 2w vs w = P/2 - 2l
    {
      label: "P = 2l + 2w vs w = P/2 - 2l",
      problem: Engine.generate("U4.S5", { seed: 1, mode: "practice" }),
      wrong: "w = P/2 - 2l"
    },
    // 16. U8.S4 Linear equation sign flip: 2x + 3y = 12 vs y = (2/3)x + 4
    {
      label: "U8.S4 linearEquation sign error",
      problem: {
        skill: "U8.S4", unit: 8, mode: "practice", inputType: "text",
        promptLatex: "2x + 3y = 12",
        answer: { type: "equation", canonical: "y = -(2/3)x + 4", latex: "y = -\\frac{2}{3}x + 4", variables: ["x", "y"], meta: { linearEquation: true, targetVar: "y" } },
        steps: [{ latex: "y = -\\frac{2}{3}x + 4", annotation: "" }], misconceptions: []
      },
      wrong: "y = (2/3)x + 4"
    },
    // 17. Factoring GCF wrong inner sign: -6x + 15 = -3(2x - 5) vs -3(2x + 5)
    {
      label: "-3(2x - 5) vs -3(2x + 5)",
      problem: {
        skill: "U3.S4", unit: 3, mode: "practice", inputType: "text",
        promptLatex: "-6x + 15",
        answer: { type: "expression", canonical: "-3(2x - 5)", latex: "-3(2x - 5)", variables: ["x"], meta: { requireFactored: true, gcf: 3, requireNegativeGcf: true } },
        steps: [{ latex: "-3(2x - 5)", annotation: "" }], misconceptions: []
      },
      wrong: "-3(2x + 5)"
    }
  ];

  for (const tc of b3Cases) {
    const ce = Engine.buildCounterexample(tc.problem, tc.wrong);
    assert(ce !== null, `B3 ${tc.label}: expected non-null counterexample`);
    if (ce) {
      assert(ce.expectedLatex !== ce.userLatex, `B3 ${tc.label}: expectedLatex (${ce.expectedLatex}) !== userLatex (${ce.userLatex})`);
      const allFields = `${ce.substitutionLatex} | ${ce.expectedLatex} | ${ce.userLatex} | ${ce.plainText}`;
      assert(!/\b(NaN|Infinity|undefined)\b/.test(allFields), `B3 ${tc.label}: corruption in "${allFields}"`);
      if (ce.kind !== "equation") {
        assert(!/\b[a-zA-Z]\s*=\s*[01]\b/.test(ce.substitutionLatex), `B3 ${tc.label}: must skip 0 and 1 (${ce.substitutionLatex})`);
      }
    }
  }

  // Null-return & division-by-zero safety guards
  const exprProb = b3Cases[1].problem; // -6x + 13
  assert(Engine.buildCounterexample(exprProb, "-6x + 13") === null, "B3 returns null on correct answer");
  assert(Engine.buildCounterexample(exprProb, "5 - 6x + 8") === null, "B3 returns null on needs_simplify");
  assert(Engine.buildCounterexample(exprProb, "5 - 2(") === null, "B3 returns null on invalid syntax");

  // Division-by-zero candidate skipping: h = 2A/(b - 2) hits div-by-zero on b = 2 and skips to b = 3 without crashing
  const litDivZeroProb = {
    skill: "U4.S5", unit: 4, mode: "practice", inputType: "text",
    promptLatex: "A = \\frac{1}{2}bh",
    answer: { type: "literal", canonical: "h = (2A)/b", latex: "h = \\frac{2A}{b}", variables: ["A", "b", "h"], meta: { targetVar: "h" } },
    steps: [], misconceptions: []
  };
  const ceDivZero = Engine.buildCounterexample(litDivZeroProb, "h = (2A)/(b - 2)");
  assert(
    ceDivZero !== null && !/\bb\s*=\s*2\b/.test(ceDivZero.substitutionLatex) && ceDivZero.expectedLatex !== ceDivZero.userLatex,
    `B3 skips b=2 division by zero cleanly (${ceDivZero && ceDivZero.substitutionLatex})`
  );

  // NO_SOLUTION & INFINITE must return null
  const noSolProb = Engine.generate("U4.S3", { seed: 101, mode: "practice", variant: "contradiction" });
  const infProb = Engine.generate("U4.S3", { seed: 101, mode: "practice", variant: "identity" });
  assert(Engine.buildCounterexample(noSolProb, "x = 3") === null, "B3 returns null on NO_SOLUTION equation");
  assert(Engine.buildCounterexample(infProb, "x = 3") === null, "B3 returns null on INFINITE equation");
}

// ---------------------------------------------------------------------------
// 6. Module B7: Live Step-by-Step Line Checker (200-Problem Fuzz + Negative Tests)
// ---------------------------------------------------------------------------
{
  const b7Skills = [
    "U3.S2", "U3.S3", "U3.S4",
    "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5",
    "U5.S1", "U5.S2", "U5.S3", "U5.S4",
    "U7.S1", "U7.S2"
  ];
  const allowedB7Types = new Set(["expression", "equation", "inequality", "compound_inequality", "literal"]);
  let b7ProblemsTested = 0;
  let round = 0;

  while (b7ProblemsTested < 200) {
    round++;
    for (const sk of b7Skills) {
      if (b7ProblemsTested >= 200) break;
      const seed = round * 7919 + sk.charCodeAt(1) * 31 + sk.charCodeAt(4);
      const p = Engine.generate(sk, { seed, mode: "practice" });
      if (!allowedB7Types.has(p.answer.type) || !Array.isArray(p.steps) || p.steps.length === 0) continue;
      b7ProblemsTested++;

      let prev = "";
      for (let i = 0; i < p.steps.length; i++) {
        const res = Engine.checkIntermediateStep(p, p.steps[i].latex, prev);
        assert(
          res.status === "valid" || res.status === "final",
          `B7 fuzz ${sk}:${seed} (${p.variant}) step[${i}] "${p.steps[i].latex}" returned "${res.status}" (${res.message})`
        );
        prev = p.steps[i].latex;
      }
    }
  }
  assert(b7ProblemsTested === 200, `B7 fuzz tested ${b7ProblemsTested} problems (expected 200)`);

  // Negative cases: deliberate sign drops, constant drops, forgotten inequality flips
  const b7Negatives = [
    {
      label: "U3.S3 sign drop 5 - 2(3x - 4) -> 5 - 6x - 8",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice",
        promptLatex: "5 - 2(3x - 4)",
        answer: { type: "expression", canonical: "-6x + 13", latex: "-6x + 13", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "5 - 6x - 8",
      expectCE: true
    },
    {
      label: "U3.S3 partial drop -3(2x - 5) -> -6x - 5",
      problem: {
        skill: "U3.S3", unit: 3, mode: "practice",
        promptLatex: "-3(2x - 5)",
        answer: { type: "expression", canonical: "-6x + 15", latex: "-6x + 15", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "-6x - 5",
      expectCE: true
    },
    {
      label: "U4.S2 constant drop 6 - 4(3x - 3) = 102 -> 6 - 12x - 12 = 102",
      problem: {
        skill: "U4.S2", unit: 4, mode: "practice",
        promptLatex: "6 - 4(3x - 3) = 102",
        answer: { type: "equation", canonical: "x = -7", latex: "x = -7", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "6 - 12x - 12 = 102",
      expectCE: true
    },
    {
      label: "U4.S3 same-side sign flip 4x + 7 = -6x + 27 -> -2x + 7 = 27",
      problem: {
        skill: "U4.S3", unit: 4, mode: "practice",
        promptLatex: "4x + 7 = -6x + 27",
        answer: { type: "equation", canonical: "x = 2", latex: "x = 2", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "-2x + 7 = 27",
      expectCE: true
    },
    {
      label: "U4.S4 forgot scale constant (1/2)x - 1 = (1/4)x - 2 -> 2x - 1 = x - 2",
      problem: {
        skill: "U4.S4", unit: 4, mode: "practice",
        promptLatex: "\\frac{1}{2}x - 1 = \\frac{1}{4}x - 2",
        answer: { type: "equation", canonical: "x = -4", latex: "x = -4", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "2x - 1 = x - 2",
      expectCE: true
    },
    {
      label: "U4.S5 literal partial divide Ax + By = C -> y = C/B - Ax",
      problem: Engine.generate("U4.S5", { seed: 101, mode: "practice", variant: "std_linear" }),
      badStep: "y = C/B - Ax",
      expectCE: true
    },
    {
      label: "U5.S2 forgot inequality flip dividing by -3: -3x < 12 -> x < -4",
      problem: {
        skill: "U5.S2", unit: 5, mode: "practice",
        promptLatex: "-3x < 12",
        answer: { type: "inequality", canonical: "x > -4", latex: "x > -4", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "x < -4",
      expectCE: false
    },
    {
      label: "U5.S3 forgot inequality flip: -3x >= -12 -> x >= 4",
      problem: {
        skill: "U5.S3", unit: 5, mode: "practice",
        promptLatex: "3 - 3(x - 1) \\ge -6",
        answer: { type: "inequality", canonical: "x <= 4", latex: "x \\le 4", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "x >= 4",
      expectCE: false
    },
    {
      label: "U5.S4 compound inequality half-flip: -8 <= -4x < 8 -> -2 <= x < 2",
      problem: {
        skill: "U5.S4", unit: 5, mode: "practice",
        promptLatex: "-13 \\le -4x - 5 < 3",
        answer: { type: "compound_inequality", canonical: "-2 < x <= 2", latex: "-2 < x \\le 2", variables: ["x"], meta: {} },
        steps: [], misconceptions: []
      },
      badStep: "-2 <= x < 2",
      expectCE: false
    },
    {
      label: "U7.S1 monomial exponent mistake (2x^3)^3 -> 2x^6",
      problem: {
        skill: "U7.S1", unit: 7, mode: "practice",
        promptLatex: "(2x^{3})^{3}",
        answer: { type: "expression", canonical: "8x^9", latex: "8x^{9}", variables: ["x"], meta: { monomial: true } },
        steps: [], misconceptions: []
      },
      badStep: "2x^6",
      expectCE: true
    },
    {
      label: "U4.S3 identity turned contradiction: 4x + 15 = 4x + 15 -> 15 = 10",
      problem: Engine.generate("U4.S3", { seed: 101, mode: "practice", variant: "identity" }),
      badStep: "15 = 10",
      expectCE: false
    }
  ];

  for (const nc of b7Negatives) {
    const res = Engine.checkIntermediateStep(nc.problem, nc.badStep, nc.problem.promptLatex);
    assert(res.status === "changed", `B7 negative "${nc.label}" expected "changed", got "${res.status}"`);
    if (nc.expectCE) {
      assert(res.counterexample !== null, `B7 negative "${nc.label}" expected counterexample attachment`);
    }
  }
}

// ---------------------------------------------------------------------------
// 13. Module 4 Sanity Check Generator Fuzz & Math Verification (50 seeds x 9 units = 450)
// ---------------------------------------------------------------------------
let totalSanityFuzz = 0;
const seenSanityTemplates = new Set();

function verifySanityItemMath(item) {
  const latex = item.promptLatex;
  switch (item.templateId) {
    case "U1_SIGN_SUM_DIFF": {
      const m = /^(-?\d+)\s*([+-])\s*(\d+)$/.exec(latex);
      assert(Boolean(m), `U1_SIGN_SUM_DIFF latex mismatch: ${latex}`);
      if (m) {
        const left = Number(m[1]);
        const op = m[2];
        const right = Number(m[3]);
        assert(Math.abs(left) !== right, `U1_SIGN_SUM_DIFF a===b in ${latex}`);
        const val = op === "+" ? left + right : left - right;
        assert(val !== 0, `U1_SIGN_SUM_DIFF val===0 in ${latex}`);
        const expected = val < 0 ? "left" : "right";
        assert(item.correctSide === expected, `U1_SIGN_SUM_DIFF side mismatch on ${latex}`);
      }
      break;
    }
    case "U1_SIGN_EXP": {
      let isNeg = null;
      let m = /^-(\d+)\^\{(\d+)\}$/.exec(latex);
      if (m) {
        isNeg = true;
      } else if ((m = /^\(-(\d+)\)\^\{(\d+)\}$/.exec(latex))) {
        isNeg = Number(m[2]) % 2 === 1;
      } else if ((m = /^-\(-(\d+)\)\^\{(\d+)\}$/.exec(latex))) {
        isNeg = Number(m[2]) % 2 === 0;
      }
      assert(isNeg !== null, `U1_SIGN_EXP latex mismatch: ${latex}`);
      if (isNeg !== null) {
        assert(item.correctSide === (isNeg ? "left" : "right"), `U1_SIGN_EXP side mismatch on ${latex}`);
      }
      break;
    }
    case "U2_FRAC_SUM_SIGN": {
      const m = /^(-?)\\frac\{(\d+)\}\{(\d+)\}\s*([+-])\s*\\frac\{(\d+)\}\{(\d+)\}$/.exec(latex);
      assert(Boolean(m), `U2_FRAC_SUM_SIGN latex mismatch: ${latex}`);
      if (m) {
        const s1 = m[1] === "-" ? -1 : 1;
        const f1 = (s1 * Number(m[2])) / Number(m[3]);
        const s2 = m[4] === "-" ? -1 : 1;
        const f2 = (s2 * Number(m[5])) / Number(m[6]);
        const sum = f1 + f2;
        assert(Math.abs(sum) > 0.25, `U2_FRAC_SUM_SIGN gap too tight: ${latex}`);
        assert(item.correctSide === (sum < 0 ? "left" : "right"), `U2_FRAC_SUM_SIGN side mismatch on ${latex}`);
      }
      break;
    }
    case "U2_FRAC_HALF_BENCHMARK": {
      const m = /^\\frac\{(\d+)\}\{(\d+)\}$/.exec(latex);
      assert(Boolean(m), `U2_FRAC_HALF_BENCHMARK latex mismatch: ${latex}`);
      if (m) {
        const n = Number(m[1]);
        const d = Number(m[2]);
        assert(2 * n !== d, `U2_FRAC_HALF_BENCHMARK n===d/2 in ${latex}`);
        assert(item.correctSide === (2 * n < d ? "left" : "right"), `U2_FRAC_HALF_BENCHMARK side mismatch on ${latex}`);
      }
      break;
    }
    case "U3_DIST_CONST_SIGN": {
      const m = /^(-?\d+)\((\d*)x\s*([+-])\s*(\d+)\)$/.exec(latex);
      assert(Boolean(m), `U3_DIST_CONST_SIGN latex mismatch: ${latex}`);
      if (m) {
        const c = Number(m[1]);
        const b = (m[3] === "-" ? -1 : 1) * Number(m[4]);
        assert(c < 0 && b !== 0, `U3_DIST_CONST_SIGN invalid params: ${latex}`);
        const prod = c * b;
        assert(item.correctSide === (prod < 0 ? "left" : "right"), `U3_DIST_CONST_SIGN side mismatch on ${latex}`);
      }
      break;
    }
    case "U4_EQ_X_SIGN": {
      let a = 0;
      let rhs = 0;
      let m = /^(-?\d+)x\s*=\s*(-?\d+)$/.exec(latex);
      if (m) {
        a = Number(m[1]);
        rhs = Number(m[2]);
      } else if ((m = /^(-?\d+)x\s*([+-])\s*(\d+)\s*=\s*(-?\d+)$/.exec(latex))) {
        a = Number(m[1]);
        const b = (m[2] === "-" ? -1 : 1) * Number(m[3]);
        rhs = Number(m[4]) - b;
      }
      assert(a !== 0 && rhs !== 0, `U4_EQ_X_SIGN degenerate equation: ${latex}`);
      if (a !== 0 && rhs !== 0) {
        const xVal = rhs / a;
        assert(item.correctSide === (xVal < 0 ? "left" : "right"), `U4_EQ_X_SIGN side mismatch on ${latex}`);
      }
      break;
    }
    case "U5_INEQ_FLIP_KEEP": {
      const m = /^(-?\d+)x\s*(?:<|>|\\le|\\ge)\s*(-?\d+)$/.exec(latex);
      assert(Boolean(m), `U5_INEQ_FLIP_KEEP latex mismatch: ${latex}`);
      if (m) {
        const a = Number(m[1]);
        assert(a !== 0, `U5_INEQ_FLIP_KEEP a===0: ${latex}`);
        assert(item.correctSide === (a < 0 ? "right" : "left"), `U5_INEQ_FLIP_KEEP side mismatch on ${latex}`);
      }
      break;
    }
    case "U6_PCT_BALLPARK": {
      const m = /^(\d+)\\%\s*\\text\{\s*of\s*\}\s*(\d+)$/.exec(latex);
      assert(Boolean(m), `U6_PCT_BALLPARK latex mismatch: ${latex}`);
      if (m) {
        const exact = (Number(m[1]) * Number(m[2])) / 100;
        const lv = Number(item.leftLabel.replace(/[^0-9.-]/g, ""));
        const rv = Number(item.rightLabel.replace(/[^0-9.-]/g, ""));
        assert(lv !== rv, `U6_PCT_BALLPARK equal choices: ${latex}`);
        const expected = Math.abs(lv - exact) < Math.abs(rv - exact) ? "left" : "right";
        assert(item.correctSide === expected, `U6_PCT_BALLPARK side mismatch on ${latex}`);
      }
      break;
    }
    case "U6_REV_PCT_SIZE": {
      const isOff = /\\text\{\s*off\s*\}/.test(latex);
      const isMarkupOrTax = /\\text\{\s*(?:markup|tax)\s*\}/.test(latex);
      assert(isOff || isMarkupOrTax, `U6_REV_PCT_SIZE unexpected latex: ${latex}`);
      assert(item.correctSide === (isOff ? "right" : "left"), `U6_REV_PCT_SIZE side mismatch on ${latex}`);
      break;
    }
    case "U7_RADICAL_BRACKET": {
      const m = /^\\sqrt\{(\d+)\}$/.exec(latex);
      assert(Boolean(m), `U7_RADICAL_BRACKET latex mismatch: ${latex}`);
      if (m) {
        const n = Number(m[1]);
        const root = Math.sqrt(n);
        assert(!Number.isInteger(root), `U7_RADICAL_BRACKET n is perfect square: ${n}`);
        const parseBounds = (lbl) => {
          const bm = /Between (\d+) and (\d+)/.exec(lbl);
          return bm ? [Number(bm[1]), Number(bm[2])] : null;
        };
        const lb = parseBounds(item.leftLabel);
        const rb = parseBounds(item.rightLabel);
        assert(lb && rb, `U7_RADICAL_BRACKET label mismatch: ${item.leftLabel} | ${item.rightLabel}`);
        if (lb && rb) {
          const k = Math.floor(root);
          assert(n >= k * k + 2 && n <= (k + 1) * (k + 1) - 2, `U7_RADICAL_BRACKET boundary constraint failed: n=${n}, k=${k}`);
          const chosen = item.correctSide === "left" ? lb : rb;
          assert(chosen[0] < root && root < chosen[1], `U7_RADICAL_BRACKET wrong bracket for sqrt(${n})`);
        }
      }
      break;
    }
    case "U8_SLOPE_SIGN": {
      const m = /^\((-?\d+),\s*(-?\d+)\)\s*\\text\{\s*to\s*\}\s*\((-?\d+),\s*(-?\d+)\)$/.exec(latex);
      assert(Boolean(m), `U8_SLOPE_SIGN latex mismatch: ${latex}`);
      if (m) {
        const x1 = Number(m[1]);
        const y1 = Number(m[2]);
        const x2 = Number(m[3]);
        const y2 = Number(m[4]);
        assert(x2 > x1 && y2 !== y1, `U8_SLOPE_SIGN constraint failed: ${latex}`);
        const slope = (y2 - y1) / (x2 - x1);
        assert(item.correctSide === (slope < 0 ? "left" : "right"), `U8_SLOPE_SIGN side mismatch on ${latex}`);
      }
      break;
    }
    case "U9_PYTH_SETUP": {
      if (/c = \d+/.test(latex)) {
        assert(item.correctSide === "left", `U9_PYTH_SETUP missing-leg should be left: ${latex}`);
      } else {
        assert(/a = \d+/.test(latex) && /b = \d+/.test(latex), `U9_PYTH_SETUP latex mismatch: ${latex}`);
        assert(item.correctSide === "right", `U9_PYTH_SETUP missing-hypotenuse should be right: ${latex}`);
      }
      break;
    }
    default:
      assert(false, `Unknown sanity check templateId: ${item.templateId}`);
  }
}

for (let unit = 1; unit <= 9; unit++) {
  for (let seed = 1; seed <= 50; seed++) {
    const item = Engine.generateSanityCheck(unit, seed);
    const repeat = Engine.generateSanityCheck(unit, seed);
    totalSanityFuzz++;
    assert(JSON.stringify(item) === JSON.stringify(repeat), `SanityCheck determinism failed U${unit}:${seed}`);
    assert(item.unit === unit, `SanityCheck unit mismatch U${unit}:${seed}`);
    for (const key of ["id", "templateId", "promptText", "promptLatex", "leftLabel", "rightLabel", "correctSide", "oneLineWhy"]) {
      const val = item[key];
      assert(typeof val === "string" && val.trim().length > 0, `SanityCheck empty ${key} on U${unit}:${seed}`);
      assert(!/NaN|undefined|null/.test(val), `SanityCheck bad token in ${key} on U${unit}:${seed}: ${val}`);
    }
    assert(item.leftLabel !== item.rightLabel, `SanityCheck identical labels on U${unit}:${seed}`);
    assert(item.correctSide === "left" || item.correctSide === "right", `SanityCheck bad correctSide on U${unit}:${seed}`);
    seenSanityTemplates.add(item.templateId);
    verifySanityItemMath(item);
  }
}

assert(seenSanityTemplates.size === 12, `Expected all 12 SanityCheck templates hit, got ${seenSanityTemplates.size}`);

// Also verify "mixed" mode with unlockedUnits filtering
for (let seed = 1; seed <= 20; seed++) {
  const m1 = Engine.generateSanityCheck("mixed", seed, { unlockedUnits: [2, 5, 8] });
  const m2 = Engine.generateSanityCheck("mixed", seed, { unlockedUnits: [2, 5, 8] });
  assert(JSON.stringify(m1) === JSON.stringify(m2), `SanityCheck mixed determinism failed seed=${seed}`);
  assert([2, 5, 8].includes(m1.unit), `SanityCheck mixed unit outside unlocked set: ${m1.unit}`);
  verifySanityItemMath(m1);
}

// ---------------------------------------------------------------------------
// Unit Check-In Quiz fuzz (10 units x 20 attempts)
// ---------------------------------------------------------------------------
let totalQuizItems = 0;
for (let u = 0; u <= 9; u++) {
  const skills = Engine.SKILL_ORDER.filter((id) => Engine.SKILLS[id].unit === u);
  for (let a = 1; a <= 20; a++) {
    const q = Engine.generateUnitQuiz(u, a);
    const q2 = Engine.generateUnitQuiz(u, a);
    assert(JSON.stringify(q) === JSON.stringify(q2), `UnitQuiz determinism U${u} A${a}`);
    assert(q.seed === `UNIT_QUIZ:U${u}:ATTEMPT:${a}`, `UnitQuiz seed label U${u} A${a}`);
    assert(q.items.length === skills.length * 2, `UnitQuiz count U${u} A${a}: ${q.items.length}`);
    const byskill = {};
    q.items.forEach((item) => {
      totalQuizItems++;
      assert(Engine.SKILLS[item.skill].unit === u, `UnitQuiz skill outside unit U${u}: ${item.skill}`);
      assert(item.mode === "practice", `UnitQuiz mode U${u} ${item.skill}`);
      (byskill[item.skill] = byskill[item.skill] || []).push(item.promptLatex);
      const blob = JSON.stringify(item);
      assert(!/\bNaN\b/.test(blob) && !/\bundefined\b/.test(String(item.promptLatex) + String(item.promptText || "")) && typeof item.promptLatex === "string" && item.answer && typeof item.answer.canonical === "string", `UnitQuiz NaN/undefined U${u} A${a} ${item.skill}`);
      const g = Engine.grade(item, item.answer.canonical);
      assert(g.status === "correct", `UnitQuiz self-grade U${u} A${a} ${item.skill}: ${g.status}`);
    });
    skills.forEach((id) => {
      const arr = byskill[id] || [];
      assert(arr.length === 2 && arr[0] !== arr[1], `UnitQuiz pair duplicate/missing U${u} A${a} ${id}`);
    });
  }
}
console.log(`Unit Quiz Items Tested: ${totalQuizItems.toLocaleString()}`);

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`Fuzz Problems Tested: ${totalFuzz.toLocaleString()} (200 seeds × 51 skills)`);
console.log(`Sanity Checks Tested: ${totalSanityFuzz.toLocaleString()} (50 seeds × 9 units, ${seenSanityTemplates.size}/12 templates)`);
console.log(`Assessments Audited:  ${totalAssessments} forms`);
console.log(`Total Assertions:     ${(passed + failed).toLocaleString()} (${passed.toLocaleString()} passed, ${failed} failed)`);

if (failed > 0) {
  console.error("\nFAILURES (showing up to 50):");
  for (const f of failures) console.error("  - " + f);
  process.exit(1);
} else {
  console.log("\nALL PHASE 1 INVARIANTS & PATCH UNIT TESTS PASSED (100%).");
  process.exit(0);
}
