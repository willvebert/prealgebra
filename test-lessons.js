#!/usr/bin/env node
/**
 * test-lessons.js — Automated Quality Gate for Self-Study Lesson Instruction (02d Section 6)
 * Usage:
 *   node test-lessons.js              (validates all 51 skills across Units 0–9)
 *   node test-lessons.js --units=0,1  (validates only the specified units)
 */
"use strict";

const path = require("path");
const katex = require(path.join(__dirname, "assets/katex/katex.min.js"));

// Load modules into global scope just like browser <script> tags
global.katex = katex;
const Engine = require(path.join(__dirname, "engine.js"));
global.Engine = Engine;
const LessonsData = require(path.join(__dirname, "lessons-data.js"));
global.LessonsData = LessonsData;
require(path.join(__dirname, "lessons-u0-u2.js"));
require(path.join(__dirname, "lessons-u3-u5.js"));
require(path.join(__dirname, "lessons-u6-u9.js"));
const Widgets = require(path.join(__dirname, "widgets.js"));
global.Widgets = Widgets;

// Parse CLI --units=0,1 flag
const unitsArg = process.argv.find((a) => a.startsWith("--units="));
const selectedUnits = unitsArg
  ? new Set(unitsArg.slice("--units=".length).split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !Number.isNaN(n)))
  : null;

const ALL_MICRO_LABS = [
  "U0.M1", "U0.M2",
  "U1.M1", "U1.M2",
  "U2.M1", "U2.M2",
  "U3.M1", "U3.M2",
  "U4.M1", "U4.M2",
  "U5.M0", "U5.M1", "U5.M2",
  "U6.M1", "U6.M2",
  "U7.M1", "U7.M2", "U7.M3",
  "U8.M0", "U8.M1", "U8.M2",
  "U9.M1", "U9.M2", "U9.M3"
];

const REQUIRED_ERROR_DEBUGGERS = new Set([
  "U0.S3", "U0.S4",
  "U1.S2", "U1.S4", "U1.S5",
  "U2.S2", "U2.S3",
  "U3.S1", "U3.S2", "U3.S3",
  "U4.S2", "U4.S3", "U4.S4",
  "U5.S2", "U5.S3",
  "U6.S2", "U6.S5",
  "U7.S1", "U7.S2", "U7.S5",
  "U8.S2",
  "U9.S1", "U9.S2", "U9.S4"
]);

const REQUIRED_WORD_SCAFFOLDS = new Set([
  "U1.S5", "U2.S4", "U3.S5", "U4.S6", "U5.S5",
  "U6.S3", "U6.S5", "U7.S5", "U8.S6", "U9.S4", "U9.S5"
]);

const FORBIDDEN_JARGON = [
  { label: "Remediation", re: /\bremediation\b/i },
  { label: "Teacher Mode", re: /\bteacher\s+mode\b/i },
  { label: "Triage", re: /\btriage\b/i },
  { label: "Period", re: /\bperiod\b/i },
  { label: "Class Readiness", re: /\bclass\s+readiness\b/i }
];

const registeredWidgetIds = new Set(Widgets.listIds());
const errors = [];
let checksPassed = 0;

function pass() {
  checksPassed++;
}
function fail(skillId, msg) {
  errors.push(`[${skillId}] ${msg}`);
}

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function isPlausibleMath(inner) {
  if (!inner || !inner.trim()) return false;
  if (/^\d[\d,]*(?:\.\d+)?\s*\($/.test(inner.trim())) return false;
  const stripped = inner
    .replace(/\\(?:text|mathrm|mathbf|operatorname)\{[^}]*\}/g, " ")
    .replace(/\\[a-zA-Z]+/g, " ");
  if (/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(stripped) || /\d[\d,.]*[.,;:!?)—–-]*\s+[A-Za-z]{2,}/.test(stripped)) return false;
  return true;
}

/**
 * Currency-safe inline math tokenizer (mirrors index.html renderRichText).
 * Returns { mathSpans: string[], strayDollars: number }
 */
function tokenizeRichText(text) {
  const src = String(text ?? "");
  const len = src.length;
  const mathSpans = [];
  let strayDollars = 0;
  let i = 0;

  while (i < len) {
    if (src[i] === "\\" && i + 1 < len && src[i + 1] === "$") {
      i += 2;
      continue;
    }
    if (src[i] === "$") {
      let j = i + 1;
      let found = -1;
      while (j < len) {
        if (src[j] === "\\" && j + 1 < len && src[j + 1] === "$") {
          j += 2;
          continue;
        }
        if (src[j] === "$" && !(j + 1 < len && /\d/.test(src[j + 1]))) {
          found = j;
          break;
        }
        j++;
      }
      if (found > i + 1 && isPlausibleMath(src.slice(i + 1, found))) {
        mathSpans.push(src.slice(i + 1, found));
        i = found + 1;
        continue;
      }
      const curMatch = src.slice(i).match(/^\$\d[\d,]*(?:\.\d+)?/);
      if (curMatch) {
        i += curMatch[0].length;
        continue;
      }
      strayDollars++;
    }
    i++;
  }
  return { mathSpans, strayDollars };
}

function validateLatex(skillId, fieldPath, latex) {
  if (!latex || typeof latex !== "string" || !latex.trim()) {
    fail(skillId, `Empty LaTeX in ${fieldPath}`);
    return;
  }
  try {
    katex.renderToString(latex, { throwOnError: true, strict: false, displayMode: false });
    pass();
  } catch (err) {
    fail(skillId, `KaTeX syntax error in ${fieldPath} ("${latex}"): ${err.message}`);
  }
}

function validateRichProse(skillId, fieldPath, text) {
  if (typeof text !== "string") return;
  // Check forbidden jargon
  for (const { label, re } of FORBIDDEN_JARGON) {
    if (re.test(text)) {
      fail(skillId, `Forbidden classroom jargon "${label}" found in ${fieldPath}`);
    }
  }
  // Check for markdown bold wrapping inline math (**$...$** or **...$...$...**), which splits bold markers across spans
  if (/\*\*\$/.test(text) || /\$\*\*/.test(text)) {
    fail(skillId, `Do not wrap inline math in **...** in ${fieldPath}: "${text}"`);
  }
  const srcStr = String(text);
  const plainSegments = [];
  {
    let i = 0, buf = "";
    while (i < srcStr.length) {
      if (srcStr[i] === "\\" && i + 1 < srcStr.length && srcStr[i + 1] === "$") { buf += "$"; i += 2; continue; }
      if (srcStr[i] === "$") {
        let j = i + 1, found = -1;
        while (j < srcStr.length) {
          if (srcStr[j] === "\\" && j + 1 < srcStr.length && srcStr[j + 1] === "$") { j += 2; continue; }
          if (srcStr[j] === "$" && !(j + 1 < srcStr.length && /\d/.test(srcStr[j + 1]))) { found = j; break; }
          j++;
        }
        if (found > i + 1 && isPlausibleMath(srcStr.slice(i + 1, found))) {
          plainSegments.push(buf);
          buf = "";
          i = found + 1;
          continue;
        }
      }
      buf += srcStr[i];
      i++;
    }
    plainSegments.push(buf);
  }
  for (const seg of plainSegments) {
    const boldCount = (seg.match(/\*\*/g) || []).length;
    if (boldCount % 2 !== 0) {
      fail(skillId, `Markdown **...** bold span crosses inline math in ${fieldPath}: "${text}"`);
      break;
    }
  }
  // Check inline math & stray currency collisions
  const { mathSpans, strayDollars } = tokenizeRichText(text);
  if (strayDollars > 0) {
    fail(skillId, `Unclosed/stray "$" detected in ${fieldPath}: "${text}"`);
  }
  for (const span of mathSpans) {
    validateLatex(skillId, `${fieldPath} (inline $...$)`, span);
  }
}

// 0. Self-test currency-safe tokenizer
(function testCurrencySafety() {
  const s1 = "After a 20% discount, a backpack costs $64. What was the original price? Original was $80.";
  const r1 = tokenizeRichText(s1);
  if (r1.mathSpans.length !== 0 || r1.strayDollars !== 0) {
    fail("CURRENCY", `Plain currency collision on "${s1}": got ${JSON.stringify(r1)}`);
  } else {
    pass();
  }
  const s2 = "Take 25% off $150 ($150 − $37.50 = $112.50) vs. $0.75p = 60$ and $\\$60$.";
  const r2 = tokenizeRichText(s2);
  if (r2.mathSpans.length !== 2 || r2.mathSpans[0] !== "0.75p = 60" || r2.mathSpans[1] !== "\\$60" || r2.strayDollars !== 0) {
    fail("CURRENCY", `Mixed currency + math parse failed: got ${JSON.stringify(r2)}`);
  } else {
    pass();
  }
})();

// Determine target skills
const targetSkills = Engine.SKILL_ORDER.filter((id) => {
  const u = Engine.SKILLS[id].unit;
  return !selectedUnits || selectedUnits.has(u);
});

const referencedMicroLabs = new Set();

for (const skillId of targetSkills) {
  const lesson = LessonsData.getLesson(skillId);
  // 1. Registry parity
  if (!lesson) {
    fail(skillId, "Missing full 02d lesson entry in window.LessonsData");
    continue;
  }
  pass();

  // 2. Anti-stubbing word count & structural floors
  const wWhy = wordCount(lesson.whyItMatters);
  if (wWhy < 35) fail(skillId, `whyItMatters too short (${wWhy} words; need >= 35)`);
  else pass();
  validateRichProse(skillId, "whyItMatters", lesson.whyItMatters);

  const wInt = wordCount(lesson.intuition);
  if (wInt < 55) fail(skillId, `intuition too short (${wInt} words; need >= 55)`);
  else pass();
  validateRichProse(skillId, "intuition", lesson.intuition);

  validateRichProse(skillId, "title", lesson.title);

  // keyRule
  if (!lesson.keyRule || !lesson.keyRule.label || !lesson.keyRule.latex || !lesson.keyRule.summary) {
    fail(skillId, "keyRule must include non-empty label, latex, and summary");
  } else {
    pass();
    validateRichProse(skillId, "keyRule.label", lesson.keyRule.label);
    validateLatex(skillId, "keyRule.latex", lesson.keyRule.latex);
    validateRichProse(skillId, "keyRule.summary", lesson.keyRule.summary);
  }

  // steps (3–5)
  if (!Array.isArray(lesson.steps) || lesson.steps.length < 3 || lesson.steps.length > 5) {
    fail(skillId, `steps must have 3–5 items (got ${lesson.steps ? lesson.steps.length : 0})`);
  } else {
    pass();
    lesson.steps.forEach((st, idx) => {
      if (!st.title || !st.body) fail(skillId, `steps[${idx}] missing title or body`);
      validateRichProse(skillId, `steps[${idx}].title`, st.title);
      validateRichProse(skillId, `steps[${idx}].body`, st.body);
    });
  }

  // 3. Visual anchor coverage (microLabId OR contrastCard)
  let hasVisual = false;
  if (lesson.microLabId) {
    if (!ALL_MICRO_LABS.includes(lesson.microLabId) || !registeredWidgetIds.has(lesson.microLabId)) {
      fail(skillId, `Invalid or unregistered microLabId: "${lesson.microLabId}"`);
    } else {
      hasVisual = true;
      referencedMicroLabs.add(lesson.microLabId);
      pass();
    }
  }
  if (lesson.contrastCard) {
    const cc = lesson.contrastCard;
    if (!cc.title || !cc.leftTitle || !cc.rightTitle || !Array.isArray(cc.steps) || cc.steps.length < 2) {
      fail(skillId, "contrastCard must have title, leftTitle, rightTitle, and >= 2 steps");
    } else {
      hasVisual = true;
      pass();
      validateRichProse(skillId, "contrastCard.title", cc.title);
      cc.steps.forEach((s, idx) => {
        validateLatex(skillId, `contrastCard.steps[${idx}].leftLatex`, s.leftLatex || s.left);
        validateLatex(skillId, `contrastCard.steps[${idx}].rightLatex`, s.rightLatex || s.right);
        validateRichProse(skillId, `contrastCard.steps[${idx}].note`, s.note);
      });
    }
  }
  if (!hasVisual) {
    fail(skillId, "Missing visual anchor: must provide valid microLabId or contrastCard");
  }

  // Examples (>= 2, >= 1 annotated, >= 1 predict)
  if (!Array.isArray(lesson.examples) || lesson.examples.length < 2) {
    fail(skillId, `examples must have >= 2 items (got ${lesson.examples ? lesson.examples.length : 0})`);
  } else {
    const hasAnn = lesson.examples.some((e) => e.mode === "annotated");
    const hasPred = lesson.examples.some((e) => e.mode === "predict");
    if (!hasAnn) fail(skillId, "examples must include at least 1 annotated walk-through");
    if (!hasPred) fail(skillId, "examples must include at least 1 predict-before-reveal example");
    if (hasAnn && hasPred) pass();

    lesson.examples.forEach((ex, eIdx) => {
      validateRichProse(skillId, `examples[${eIdx}].label`, ex.label);
      validateRichProse(skillId, `examples[${eIdx}].promptText`, ex.promptText);
      validateLatex(skillId, `examples[${eIdx}].promptLatex`, ex.promptLatex);
      (ex.steps || []).forEach((st, sIdx) => {
        validateLatex(skillId, `examples[${eIdx}].steps[${sIdx}].latex`, st.latex);
        if (st.note) validateRichProse(skillId, `examples[${eIdx}].steps[${sIdx}].note`, st.note);
        if (st.annotation) validateRichProse(skillId, `examples[${eIdx}].steps[${sIdx}].annotation`, st.annotation);
        if (st.decision) {
          validateRichProse(skillId, `examples[${eIdx}].steps[${sIdx}].decision.question`, st.decision.question);
          // widgets.js renders decision.question as plain text; forbid raw $...$ math inside it
          if (tokenizeRichText(st.decision.question).mathSpans.length > 0) {
            fail(skillId, `decision.question in examples[${eIdx}].steps[${sIdx}] contains $...$ (widgets.js renders it as plain text; use Unicode math instead)`);
          }
          (st.decision.options || []).forEach((opt, oIdx) => {
            validateRichProse(skillId, `examples[${eIdx}].steps[${sIdx}].decision.options[${oIdx}].label`, opt.label);
            validateRichProse(skillId, `examples[${eIdx}].steps[${sIdx}].decision.options[${oIdx}].feedback`, opt.feedback);
          });
        }
      });
    });
  }

  // Traps (>= 1)
  if (!Array.isArray(lesson.traps) || lesson.traps.length < 1) {
    fail(skillId, "traps must have >= 1 Wrong vs. Right card");
  } else {
    pass();
    lesson.traps.forEach((tr, tIdx) => {
      validateRichProse(skillId, `traps[${tIdx}].title`, tr.title);
      validateLatex(skillId, `traps[${tIdx}].wrongLatex`, tr.wrongLatex);
      validateLatex(skillId, `traps[${tIdx}].rightLatex`, tr.rightLatex);
      validateRichProse(skillId, `traps[${tIdx}].whyWrong`, tr.whyWrong);
      validateRichProse(skillId, `traps[${tIdx}].numericProof`, tr.numericProof);
    });
  }

  // 4. Error Debugger & Word Scaffold coverage
  if (REQUIRED_ERROR_DEBUGGERS.has(skillId)) {
    const ed = lesson.errorDebugger;
    if (!ed) {
      fail(skillId, "Missing required errorDebugger on designated high-trap skill");
    } else {
      const errLines = (ed.lines || []).filter((l) => l.isError);
      const okDiags = (ed.diagnoses || []).filter((d) => d.correct);
      if (errLines.length !== 1) fail(skillId, `errorDebugger must have exactly 1 isError:true line (got ${errLines.length})`);
      else pass();
      if (okDiags.length !== 1) fail(skillId, `errorDebugger must have exactly 1 correct:true diagnosis (got ${okDiags.length})`);
      else pass();
      validateLatex(skillId, "errorDebugger.promptLatex", ed.promptLatex);
      (ed.lines || []).forEach((l, lIdx) => validateLatex(skillId, `errorDebugger.lines[${lIdx}].latex`, l.latex));
      (ed.diagnoses || []).forEach((d, dIdx) => validateRichProse(skillId, `errorDebugger.diagnoses[${dIdx}].label`, d.label));
      if (ed.testValue && ed.testValue.note) validateRichProse(skillId, "errorDebugger.testValue.note", ed.testValue.note);
      validateLatex(skillId, "errorDebugger.fixedLatex", ed.fixedLatex);
    }
  }

  if (REQUIRED_WORD_SCAFFOLDS.has(skillId)) {
    if (lesson.hasWordScaffold !== true) {
      fail(skillId, "Designated word-problem skill must set hasWordScaffold: true");
    } else {
      const wsGen = Engine.generate(skillId, { seed: 4601, mode: "practice" });
      const wsProb = (wsGen && wsGen.wordScaffold) ? wsGen : LessonsData.getWordScaffoldProblem(skillId);
      if (!wsProb || !wsProb.wordScaffold) {
        fail(skillId, "Missing Engine or fallback wordScaffold problem payload");
      } else {
        const res = Engine.grade(wsProb, wsProb.answer.canonical);
        if (res.status !== "correct") {
          fail(skillId, `wordScaffold canonical answer failed Engine.grade(): ${res.status} (${res.feedback})`);
        } else {
          pass();
        }
      }
    }
  }

  // refresherCard (>= 3 bullets)
  const rc = lesson.refresherCard;
  if (!rc || !rc.title || !Array.isArray(rc.bullets) || rc.bullets.length < 3 || !rc.exampleLatex) {
    fail(skillId, "refresherCard must have title, >= 3 bullets, and exampleLatex");
  } else {
    pass();
    validateRichProse(skillId, "refresherCard.title", rc.title);
    rc.bullets.forEach((b, bIdx) => validateRichProse(skillId, `refresherCard.bullets[${bIdx}]`, b));
    validateLatex(skillId, "refresherCard.exampleLatex", rc.exampleLatex);
  }
}

// Full-suite micro-lab coverage check (only when running all units)
if (!selectedUnits) {
  const missingLabs = ALL_MICRO_LABS.filter((id) => !referencedMicroLabs.has(id));
  if (missingLabs.length) {
    fail("COVERAGE", `Unreferenced micro-labs across all 51 lessons: ${missingLabs.join(", ")}`);
  } else {
    pass();
  }
}

// Report
const scopeLabel = selectedUnits ? `Units ${Array.from(selectedUnits).sort((a, b) => a - b).join(", ")}` : "ALL 51 skills (Units 0–9)";
console.log(`\nLesson Instruction Quality Gate — ${scopeLabel}`);
console.log(`Skills checked: ${targetSkills.length} | Checks passed: ${checksPassed} | Errors: ${errors.length}`);

if (errors.length) {
  console.error("\nFAILURES:");
  errors.forEach((e) => console.error("  ✗ " + e));
  process.exit(1);
} else {
  console.log("✓ ALL LESSON QUALITY INVARIANTS PASSED!");
  process.exit(0);
}
