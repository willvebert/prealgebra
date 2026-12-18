"use strict";
const Engine = require("./engine.js");
let bad = 0;
const fail = (m) => { bad++; if (bad < 10) console.log("FAIL", m); };
for (let i = 0; i < 6000; i++) {
  const negOperands = Boolean(i % 2), negResults = Boolean((i >> 1) % 2);
  const maxRange = [12, 20, 50, 100][i % 4];
  const p = Engine.generateArithmeticDrill({ seed: "t" + i, negOperands, negResults, maxRange });
  const a = Number(p.answer.canonical);
  if (Engine.grade(p, p.answer.canonical).status !== "correct") fail("grade " + p.promptLatex);
  if (!negResults && a < 0) fail("negative answer " + p.promptLatex);
  if (!negOperands && p.operation !== "sub" && /-/.test(p.promptLatex)) fail("neg operand " + p.promptLatex);
  if (!negOperands && p.operation === "sub" && /\(-/.test(p.promptLatex)) fail("neg operand sub " + p.promptLatex);
}
for (const op of Engine.ARITHMETIC_OPS) {
  const p = Engine.generateArithmeticDrill({ seed: 1, operations: [op] });
  if (p.operation !== op) fail("op filter " + op);
}
if (Engine.generateArithmeticDrill({ seed: 9, operations: [] }).operation === undefined) fail("empty ops fallback");
const a = Engine.generateArithmeticDrill({ seed: 77 }), b = Engine.generateArithmeticDrill({ seed: 77 });
if (a.promptLatex !== b.promptLatex) fail("determinism");
console.log(bad ? `${bad} failures` : "ARITHMETIC DRILL TESTS PASSED");
process.exit(bad ? 1 : 0);
