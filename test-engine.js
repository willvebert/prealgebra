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
// Summary
// ---------------------------------------------------------------------------
console.log(`Fuzz Problems Tested: ${totalFuzz.toLocaleString()} (200 seeds × 51 skills)`);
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
