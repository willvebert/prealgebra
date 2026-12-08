/**
 * widgets.js — 5 Reusable Lesson Components + Unit 0 & Unit 1 Inline SVG Labs
 * Pure vanilla ES6 + inline SVG styled strictly with CSS custom properties.
 * Phase 2 Scope: Components A–E + U0 (Heatmap & Factor Tree) + U1 (Vector Number Line).
 */
(function (global) {
  "use strict";

  const registry = new Map();

  // =========================================================================
  // 1. SYNCHRONOUS KATEX HELPER & LIVE PREVIEW CONVERTER
  // =========================================================================

  function renderMath(el, latex, displayMode = false) {
    if (!el) return;
    const str = String(latex ?? "");
    if (global.katex && typeof global.katex.render === "function") {
      try {
        global.katex.render(str, el, { displayMode, throwOnError: false, strict: false });
        return;
      } catch (_) {
        // fall through to plain text
      }
    }
    el.textContent = str;
  }

  /**
   * Safely renders plain text with optional inline $...$ KaTeX segments.
   * Uses textContent for prose so < and > never break HTML.
   */
  function renderRichText(container, text) {
    if (!container) return;
    container.textContent = "";
    const parts = String(text ?? "").split(/(\$[^$]+\$)/g);
    parts.forEach((part) => {
      if (!part) return;
      if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
        const span = document.createElement("span");
        renderMath(span, part.slice(1, -1), false);
        container.append(span);
      } else {
        container.append(document.createTextNode(part));
      }
    });
  }

  /**
   * Renders compact declarative ProblemObject.svgData to crisp CSS-variable-styled inline SVG.
   * Supports: numberLine, coordGrid, rightTriangle, anglePair, circle, cylinder.
   */
  function renderProblemSvg(svgData) {
    if (!svgData || !svgData.type) return "";
    const p = svgData.params || {};

    if (svgData.type === "numberLine") {
      const min = p.min !== undefined ? p.min : -10;
      const max = p.max !== undefined ? p.max : 10;
      const b = p.boundary !== undefined ? p.boundary : 0;
      const toX = (v) => 30 + ((v - min) / (max - min)) * 340;
      const bx = toX(b);
      let ticks = "";
      for (let v = min; v <= max; v += 2) {
        const x = toX(v);
        ticks += `<line x1="${x}" y1="36" x2="${x}" y2="46" stroke="${v === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${v === 0 ? 2 : 1}"/>`;
        ticks += `<text x="${x}" y="60" text-anchor="middle" font-size="10" fill="var(--text-muted)" class="tabular">${v}</text>`;
      }
      const rayEnd = p.direction === "right" ? 378 : 22;
      const arrow = p.direction === "right"
        ? `<polygon points="384,41 374,36 374,46" fill="var(--accent-teal)"/>`
        : `<polygon points="16,41 26,36 26,46" fill="var(--accent-teal)"/>`;
      const circleFill = p.inclusive ? "var(--accent-teal)" : "var(--bg-card)";
      return `<svg viewBox="0 0 400 72" width="400" height="72" role="img" aria-label="Number line graph" style="max-width:100%; height:auto; display:block; margin:0.5rem auto;">
        <line x1="20" y1="41" x2="380" y2="41" stroke="var(--svg-axis)" stroke-width="1.8"/>
        ${ticks}
        <line x1="${bx}" y1="41" x2="${rayEnd}" y2="41" stroke="var(--accent-teal)" stroke-width="4"/>
        ${arrow}
        <circle cx="${bx}" cy="41" r="6" fill="${circleFill}" stroke="var(--accent-teal)" stroke-width="2.5"/>
        <text x="${bx}" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)" class="tabular">${b}</text>
      </svg>`;
    }

    if (svgData.type === "coordGrid") {
      return renderPrintCoordGrid({ size: 210, points: p.points || [] });
    }

    if (svgData.type === "rightTriangle") {
      return `<svg viewBox="0 0 280 150" width="280" height="150" role="img" aria-label="Right triangle diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <polygon points="65,122 225,122 65,30" fill="var(--tint-teal)" stroke="var(--svg-axis)" stroke-width="2"/>
        <rect x="65" y="108" width="14" height="14" fill="none" stroke="var(--accent-crimson)" stroke-width="1.8"/>
        <text x="54" y="80" text-anchor="end" font-size="13" font-weight="700" fill="var(--text-primary)">${p.a}</text>
        <text x="145" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">${p.b}</text>
        <text x="160" y="66" text-anchor="start" font-size="13" font-weight="700" fill="var(--accent-crimson)">${p.c}</text>
      </svg>`;
    }

    if (svgData.type === "circle") {
      const dim = p.showDiameter ? `d = ${2 * p.r}` : `r = ${p.r}`;
      const line = p.showDiameter
        ? `<line x1="60" y1="68" x2="160" y2="68" stroke="var(--accent-crimson)" stroke-width="2.5"/>`
        : `<line x1="110" y1="68" x2="160" y2="68" stroke="var(--accent-teal)" stroke-width="2.5"/>`;
      return `<svg viewBox="0 0 220 136" width="220" height="136" role="img" aria-label="Circle diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <circle cx="110" cy="68" r="50" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2"/>
        ${line}
        <circle cx="110" cy="68" r="3" fill="var(--svg-axis)"/>
        <text x="${p.showDiameter ? 110 : 135}" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-primary)">${dim}</text>
      </svg>`;
    }

    if (svgData.type === "cylinder") {
      const dim = p.showDiameter ? `d = ${2 * p.r}` : `r = ${p.r}`;
      return `<svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Cylinder diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <ellipse cx="100" cy="34" rx="46" ry="14" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2"/>
        <line x1="54" y1="34" x2="54" y2="114" stroke="var(--accent-indigo)" stroke-width="2"/>
        <line x1="146" y1="34" x2="146" y2="114" stroke="var(--accent-indigo)" stroke-width="2"/>
        <path d="M54 114 A46 14 0 0 0 146 114" fill="none" stroke="var(--accent-indigo)" stroke-width="2"/>
        <path d="M54 114 A46 14 0 0 1 146 114" fill="none" stroke="var(--svg-grid)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="${p.showDiameter ? 54 : 100}" y1="34" x2="146" y2="34" stroke="var(--accent-crimson)" stroke-width="2"/>
        <text x="100" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-crimson)">${dim}</text>
        <text x="158" y="78" font-size="12" font-weight="700" fill="var(--text-primary)">h = ${p.h}</text>
      </svg>`;
    }

    if (svgData.type === "anglePair") {
      if (p.kind === "vertical") {
        return `<svg viewBox="0 0 260 120" width="260" height="120" role="img" aria-label="Vertical angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
          <line x1="30" y1="22" x2="230" y2="98" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="30" y1="98" x2="230" y2="22" stroke="var(--svg-axis)" stroke-width="2"/>
          <text x="64" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">Angle 1</text>
          <text x="196" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">Angle 2</text>
        </svg>`;
      }
      if (p.kind === "comp") {
        return `<svg viewBox="0 0 220 120" width="220" height="120" role="img" aria-label="Complementary angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
          <line x1="45" y1="100" x2="190" y2="100" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="45" y1="100" x2="45" y2="18" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="45" y1="100" x2="155" y2="30" stroke="var(--accent-indigo)" stroke-width="2"/>
          <rect x="45" y="86" width="14" height="14" fill="none" stroke="var(--accent-crimson)" stroke-width="1.6"/>
          <text x="95" y="45" font-size="11" font-weight="700" fill="var(--accent-teal)">∠1</text>
          <text x="132" y="86" font-size="11" font-weight="700" fill="var(--accent-indigo)">∠2</text>
        </svg>`;
      }
      return `<svg viewBox="0 0 260 100" width="260" height="100" role="img" aria-label="Supplementary angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <line x1="20" y1="80" x2="240" y2="80" stroke="var(--svg-axis)" stroke-width="2"/>
        <line x1="130" y1="80" x2="185" y2="18" stroke="var(--accent-indigo)" stroke-width="2"/>
        <text x="86" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">∠1</text>
        <text x="176" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-indigo)">∠2</text>
      </svg>`;
    }

    return "";
  }

  /**
   * Converts raw learner input (e.g. -3/4x + 5/2, (-3)^2, 6sqrt(2), 2.5*10^-4, x <= -4)
   * into calm KaTeX preview LaTeX; returns null if mid-edit/unparseable.
   */
  function rawInputToLatex(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    // Mid-edit guard: trailing operator, unclosed paren, trailing ^
    if (/[\^+\-*/(]$/.test(s)) return null;
    let depth = 0;
    for (const ch of s) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      if (depth < 0) return null;
    }
    if (depth !== 0) return null;

    let out = s
      .replace(/[\u2212\u2013]/g, "-")
      .replace(/\u2264|<=/g, " \\le ")
      .replace(/\u2265|>=/g, " \\ge ")
      .replace(/\u03c0|\bpi\b/gi, "\\pi")
      .replace(/(\d+(?:\.\d+)?)\s*[\*×·]\s*10\^\(?(-?\d+)\)?/g, "$1 \\times 10^{$2}")
      .replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}")
      .replace(/\u221a(\d+)/g, "\\sqrt{$1}")
      .replace(/\^\((-?\d+)\)/g, "^{$1}")
      .replace(/\^(-?\d+)/g, "^{$1}")
      .replace(/(-?\d+)\s*\/\s*(\d+)/g, "\\frac{$1}{$2}")
      .replace(/[\*·]/g, " \\cdot ");
    return out;
  }

  function pinIconSvg() {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
  }

  function el(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // =========================================================================
  // 2. FIVE REUSABLE LESSON COMPONENTS (02c Section 3)
  // =========================================================================

  // Component A: "Predict-Before-Reveal" Worked Example
  function mountWorkedExample(container, data, options = {}) {
    container.innerHTML = "";
    let stepIdx = 0;
    let decidedCurrent = false;

    const card = el("div", { class: "card", "data-component": "worked-example" });
    const header = el("div", { class: "card-header" });
    header.append(
      el("div", {}, ""),
      el("button", {
        class: "btn btn-sm btn-ghost no-print",
        type: "button",
        "aria-label": "Save for Check-In",
        html: `${pinIconSvg()}<span>Pin for Check-In</span>`,
        onclick: () => options.onPin && options.onPin({ skill: data.skill, seed: 1001, mode: "practice", context: "Worked Example: " + data.id })
      })
    );
    header.firstChild.innerHTML = `<span class="badge badge-indigo">${data.skill}</span> <strong>Try-It Example</strong>`;
    card.append(header);

    const promptDiv = el("div", { class: "prompt-box" });
    const mathEl = el("div", { class: "prompt-math" });
    renderMath(mathEl, data.promptLatex, true);
    promptDiv.append(mathEl);
    card.append(promptDiv);

    const stepsWrap = el("div");
    const decisionWrap = el("div");
    const controls = el("div", { class: "no-print", style: "margin-top:0.75rem; display:flex; gap:0.5rem;" });
    const nextBtn = el("button", { class: "btn btn-primary btn-sm", type: "button" }, "Reveal Next Step");
    const resetBtn = el("button", { class: "btn btn-sm", type: "button" }, "Restart");
    controls.append(nextBtn, resetBtn);
    card.append(stepsWrap, decisionWrap, controls);

    function renderState() {
      stepsWrap.innerHTML = "";
      decisionWrap.innerHTML = "";
      for (let i = 0; i < stepIdx; i++) {
        const st = data.steps[i];
        const row = el("div", { class: "step-line" });
        const m = el("div");
        renderMath(m, st.latex, false);
        const note = el("span", { class: "muted", style: "font-size:0.88rem;" }, st.annotation);
        row.append(m, note);
        stepsWrap.append(row);
      }

      if (stepIdx >= data.steps.length) {
        nextBtn.disabled = true;
        nextBtn.textContent = "All Steps Revealed";
        return;
      }

      const upcoming = data.steps[stepIdx];
      if (upcoming.decision && !decidedCurrent) {
        nextBtn.disabled = true;
        nextBtn.textContent = "Choose an option to unlock Next Step";
        const q = el("p", { style: "font-weight:600; margin-top:0.5rem;" }, upcoming.decision.question);
        const fb = el("div");
        const opts = el("div", { class: "choice-grid" });
        upcoming.decision.options.forEach((opt) => {
          const btn = el("button", { class: "choice-tile", type: "button" }, opt.label);
          btn.addEventListener("click", () => {
            fb.className = "feedback " + (opt.correct ? "feedback-correct" : "feedback-incorrect");
            fb.textContent = opt.feedback;
            if (opt.correct) {
              decidedCurrent = true;
              nextBtn.disabled = false;
              nextBtn.textContent = "Reveal Next Step";
            }
          });
          opts.append(btn);
        });
        decisionWrap.append(q, opts, fb);
      } else {
        nextBtn.disabled = false;
        nextBtn.textContent = "Reveal Next Step";
      }
    }

    nextBtn.addEventListener("click", () => {
      if (stepIdx < data.steps.length) {
        stepIdx++;
        decidedCurrent = false;
        renderState();
      }
    });

    resetBtn.addEventListener("click", () => {
      stepIdx = 0;
      decidedCurrent = false;
      renderState();
    });

    renderState();
    container.append(card);
  }

  // Component B: "Spot the Illegal Step" Debugger
  function mountErrorDebugger(container, skillId, options = {}) {
    container.innerHTML = "";
    let seed = options.seed || 5150;
    let prob = global.Engine.generate(skillId, { seed, mode: "practice", variant: "error_debug" });
    let selectedLine = null;
    let proofShown = false;

    const card = el("div", { class: "card", "data-component": "error-debugger" });

    function render() {
      card.innerHTML = "";
      const header = el("div", { class: "card-header" });
      const titleWrap = el("div");
      titleWrap.innerHTML = `<span class="badge badge-crimson">${prob.skill}</span> <strong>Find the Mistake</strong>`;
      const actions = el("div", { class: "no-print", style: "display:flex; gap:0.4rem;" });
      actions.append(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          html: `${pinIconSvg()}<span>Pin</span>`,
          onclick: () => options.onPin && options.onPin({ skill: prob.skill, seed: prob.seed, mode: "practice", variant: "error_debug", context: "Error Debugger" })
        }),
        el("button", {
          class: "btn btn-sm",
          type: "button",
          onclick: () => {
            prob = global.Engine.generateTwin(prob);
            selectedLine = null;
            proofShown = false;
            render();
          }
        }, "New Example")
      );
      header.append(titleWrap, actions);
      card.append(header);

      card.append(el("p", { class: "muted", style: "font-size:0.92rem;" }, "Click the first line where an illegal mathematical step happens, then test it with a number:"));

      const linesWrap = el("div", { role: "radiogroup", "aria-label": "Worked solution lines" });
      const fb = el("div");

      prob.steps.forEach((st, idx) => {
        const btn = el("button", {
          class: "error-line-btn" + (selectedLine === idx ? " selected" : ""),
          type: "button",
          role: "radio",
          "aria-checked": String(selectedLine === idx)
        });
        const badge = el("span", { class: "badge" }, `Line ${idx + 1}`);
        const mathSpan = el("span");
        renderMath(mathSpan, st.latex, false);
        btn.append(badge, mathSpan);
        btn.addEventListener("click", () => {
          selectedLine = idx;
          render();
        });
        linesWrap.append(btn);
      });
      card.append(linesWrap);

      if (selectedLine !== null) {
        const isCorrectLine = selectedLine === prob.brokenIndex;
        fb.className = "feedback " + (isCorrectLine ? "feedback-correct" : "feedback-incorrect");
        fb.textContent = isCorrectLine
          ? `Caught it! Line ${prob.brokenIndex + 1} breaks the rule: ${prob.steps[prob.brokenIndex].annotation}`
          : `Line ${selectedLine + 1} is not the first illegal step. Check the transition into Line ${prob.brokenIndex + 1}.`;
        card.append(fb);
      }

      const proofBar = el("div", { class: "no-print", style: "margin-top:0.75rem; display:flex; gap:0.5rem; align-items:center;" });
      const proofBtn = el("button", {
        class: "btn btn-sm btn-indigo",
        type: "button",
        onclick: () => {
          proofShown = true;
          render();
        }
      }, "Test with a Number");
      proofBar.append(proofBtn);
      card.append(proofBar);

      if (proofShown && prob.proofCheck) {
        const pc = prob.proofCheck;
        const box = el("div", { class: "feedback feedback-needs_simplify" });
        const prefix = pc.varName ? `Testing ${pc.varName} = ${pc.testValue}: ` : "Numerical check: ";
        box.innerHTML = `<strong>${prefix}</strong> Original = <span class="pc-orig"></span> vs. Broken Line = <span class="pc-brk"></span> &rarr; <strong>Mismatch!</strong>`;
        renderMath(box.querySelector(".pc-orig"), pc.originalResultLatex, false);
        renderMath(box.querySelector(".pc-brk"), pc.brokenResultLatex, false);
        card.append(box);
      }
    }

    render();
    container.append(card);
  }

  // Component C: 4-Box Word-Problem Scaffolder (Desktop Only)
  function mountWordScaffold(container, problem, options = {}) {
    container.innerHTML = "";
    const ws = problem.wordScaffold;
    if (!ws) return;
    let modelPassed = false;
    let highlightClues = false;

    const card = el("div", { class: "card", "data-component": "word-scaffold" });
    const header = el("div", { class: "card-header" });
    header.innerHTML = `<div><span class="badge badge-indigo">${problem.skill}</span> <strong>Step-by-Step Word Problem</strong></div>`;
    header.append(
      el("button", {
        class: "btn btn-sm btn-ghost no-print",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: problem.skill, seed: problem.seed, mode: "practice", context: "4-Box Word Problem" })
      })
    );
    card.append(header);

    const promptP = el("p", { class: "prose" }, problem.promptText);
    const clueBtn = el("button", { class: "btn btn-sm no-print", type: "button" }, "Highlight Clue Phrases");
    const clueBox = el("div", { class: "hidden", style: "margin:0.5rem 0; display:flex; gap:0.4rem; flex-wrap:wrap;" });
    ws.cluePhrases.forEach((c) => {
      clueBox.append(el("span", { class: "badge badge-amber" }, `${c.text} (${c.role})`));
    });
    clueBtn.addEventListener("click", () => {
      highlightClues = !highlightClues;
      clueBox.classList.toggle("hidden", !highlightClues);
    });
    card.append(promptP, clueBtn, clueBox);

    // Box 1: Define
    const box1 = el("div", { class: "prompt-box" });
    box1.innerHTML = `<strong>Box 1 — Define the Unknown:</strong> ${ws.varPrompt}`;
    const sel = el("select", { class: "input input-text", style: "margin-top:0.45rem; display:block;" });
    ws.varOptions.forEach((o) => sel.append(el("option", { value: o }, o)));
    box1.append(sel);

    // Box 2: Build the Model
    const box2 = el("div", { class: "prompt-box" });
    box2.innerHTML = `<strong>Box 2 — Build the Model:</strong> Enter the equation or expression:`;
    const mRow = el("div", { class: "answer-row", style: "margin-top:0.5rem;" });
    const mInput = el("input", { class: "input", type: "text", placeholder: "e.g. 45 + 12m = 20 + 17m" });
    const mBtn = el("button", { class: "btn btn-primary btn-sm", type: "button" }, "Check Model");
    const mFb = el("div");
    mRow.append(mInput, mBtn);
    box2.append(mRow, mFb);

    // Box 3 & 4 (locked until Box 2 passes)
    const box3 = el("div", { class: "prompt-box" });
    box3.innerHTML = `<strong>Box 3 — Solve Step-by-Step:</strong> <span class="muted">(Unlocks after Box 2)</span>`;
    const sRow = el("div", { class: "answer-row", style: "margin-top:0.5rem;" });
    const sInput = el("input", { class: "input", type: "text", disabled: "true", placeholder: "Final value" });
    const sBtn = el("button", { class: "btn btn-primary btn-sm", type: "button", disabled: "true" }, "Check Solution");
    const sFb = el("div");
    sRow.append(sInput, sBtn);
    box3.append(sRow, sFb);

    const box4 = el("div", { class: "prompt-box" });
    box4.innerHTML = `<strong>Box 4 — Reasonableness & Unit Check:</strong> ${ws.sanityQuestion}`;
    const sanBtn = el("button", { class: "btn btn-sm", type: "button", disabled: "true", style: "margin-top:0.45rem;" }, "Verify Sanity Check");
    const sanOut = el("div");
    sanBtn.addEventListener("click", () => {
      sanOut.className = "feedback feedback-correct";
      sanOut.textContent = ws.sanityAnswer;
    });
    box4.append(sanBtn, sanOut);

    mBtn.addEventListener("click", () => {
      const uNorm = global.Engine.normalizeInput(mInput.value, problem.answer.variables || []);
      const tNorm = global.Engine.normalizeInput(ws.modelCanonical, problem.answer.variables || []);
      if (uNorm && (uNorm.toLowerCase() === tNorm.toLowerCase() || uNorm.split("=").reverse().join("=") === tNorm)) {
        modelPassed = true;
        mFb.className = "feedback feedback-correct";
        mFb.textContent = "Model verified! Boxes 3 and 4 are now unlocked.";
        sInput.disabled = false;
        sBtn.disabled = false;
        sanBtn.disabled = false;
      } else {
        mFb.className = "feedback feedback-incorrect";
        mFb.textContent = `Check your structure—expected form like: ${ws.modelCanonical}`;
      }
    });

    sBtn.addEventListener("click", () => {
      if (!modelPassed) return;
      const res = global.Engine.grade(problem, sInput.value);
      sFb.className = "feedback feedback-" + res.status;
      sFb.textContent = res.feedback;
    });

    card.append(box1, box2, box3, box4);
    container.append(card);
  }

  // Component D: "Generate Another" Inline Concept Check
  function mountInlineCheck(container, skillId, options = {}) {
    container.innerHTML = "";
    let seed = options.seed || Math.floor(Date.now() % 1000000);
    let prob = global.Engine.generate(skillId, { seed, mode: "practice" });
    let hintTier = 0; // 0 = none, 1 = hint1, 2 = hint2, 3 = full solution
    let consecutiveMisses = 0;
    let selectedMulti = new Set();

    const card = el("div", { class: "card", "data-component": "inline-check" });

    function render() {
      card.innerHTML = "";
      const header = el("div", { class: "card-header" });
      header.innerHTML = `<div><span class="badge badge-teal">${prob.skill}</span> <strong>Quick Check</strong></div>`;
      const topBtns = el("div", { class: "no-print", style: "display:flex; gap:0.4rem;" });
      topBtns.append(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          html: `${pinIconSvg()}<span>Pin</span>`,
          onclick: () => options.onPin && options.onPin({ skill: prob.skill, seed: prob.seed, mode: "practice", userAns: currentAnsVal(), context: "Inline Check" })
        }),
        el("button", {
          class: "btn btn-sm",
          type: "button",
          onclick: () => {
            prob = global.Engine.generateTwin(prob);
            hintTier = 0;
            selectedMulti.clear();
            render();
          }
        }, "Generate Another")
      );
      header.append(topBtns);
      card.append(header);

      const pBox = el("div", { class: "prompt-box" });
      pBox.append(el("div", {}, prob.promptText));
      const pMath = el("div", { class: "prompt-math" });
      renderMath(pMath, prob.promptLatex, true);
      pBox.append(pMath);
      if (prob.svgData) {
        const svgWrap = el("div", { html: renderProblemSvg(prob.svgData) });
        pBox.append(svgWrap);
      }
      card.append(pBox);

      let inputEl = null;
      let selectedChoice = null;
      const previewEl = el("div", { class: "preview-strip no-print" });
      previewEl.innerHTML = `<span class="preview-label">Preview</span><span class="preview-math muted">Type your answer below</span>`;

      function updatePreview(val) {
        const target = previewEl.querySelector(".preview-math");
        if (!val.trim()) {
          target.className = "preview-math muted";
          target.textContent = "Type your answer below";
          return;
        }
        const tex = rawInputToLatex(val);
        if (tex === null) {
          target.className = "preview-math muted";
          target.textContent = val;
        } else {
          target.className = "preview-math";
          renderMath(target, tex, false);
        }
      }

      function currentAnsVal() {
        if (prob.inputType === "choice4") return selectedChoice || "";
        if (prob.inputType === "multi_select") {
          return selectedMulti.size ? Array.from(selectedMulti).sort((a, b) => a - b).join(", ") : "none";
        }
        return inputEl ? inputEl.value : "";
      }

      const fb = el("div");
      const hintWrap = el("div");

      if (prob.inputType === "choice4" && Array.isArray(prob.choices)) {
        const cg = el("div", { class: "choice-grid no-print" });
        prob.choices.forEach((c) => {
          const tile = el("button", { class: "choice-tile", type: "button" });
          const badge = el("span", { class: "badge" }, c.id);
          const mSpan = el("span");
          renderMath(mSpan, c.latex, false);
          tile.append(badge, mSpan);
          tile.addEventListener("click", () => {
            selectedChoice = c.id;
            cg.querySelectorAll(".choice-tile").forEach((t) => t.classList.remove("selected"));
            tile.classList.add("selected");
            checkAnswer();
          });
          cg.append(tile);
        });
        card.append(cg);
      } else if (prob.inputType === "multi_select") {
        const row = el("div", { class: "multi-select-row no-print" });
        [2, 3, 5, 9, 10].forEach((d) => {
          const b = el("button", {
            class: "divisor-chip" + (selectedMulti.has(d) ? " active" : ""),
            type: "button",
            "aria-pressed": String(selectedMulti.has(d))
          }, String(d));
          b.addEventListener("click", () => {
            if (selectedMulti.has(d)) selectedMulti.delete(d);
            else selectedMulti.add(d);
            b.classList.toggle("active", selectedMulti.has(d));
            b.setAttribute("aria-pressed", String(selectedMulti.has(d)));
          });
          row.append(b);
        });
        card.append(row);
      } else {
        card.append(previewEl);
        const ctxKeys = (global.Engine.SKILLS[prob.skill] && global.Engine.SKILLS[prob.skill].contextKeys) || [];
        if (ctxKeys.length) {
          const kr = el("div", { class: "context-key-row no-print" });
          ctxKeys.forEach((k) => {
            const kb = el("button", { class: "context-key-btn", type: "button" }, k);
            kb.addEventListener("click", () => {
              if (!inputEl) return;
              const ins = k === "·" ? " * " : k === "−" ? "-" : k;
              inputEl.value += ins;
              inputEl.focus();
              updatePreview(inputEl.value);
            });
            kr.append(kb);
          });
          card.append(kr);
        }
      }

      const ansRow = el("div", { class: "answer-row no-print" });
      if (prob.inputType !== "multi_select" && prob.inputType !== "choice4") {
        inputEl = el("input", { class: "input", type: "text", placeholder: "Enter exact answer...", "aria-label": "Answer input" });
        inputEl.addEventListener("input", () => updatePreview(inputEl.value));
        inputEl.addEventListener("keydown", (e) => {
          if (e.key === "Enter") checkAnswer();
        });
        ansRow.append(inputEl);
      }

      const checkBtn = el("button", { class: "btn btn-primary", type: "button", onclick: checkAnswer }, "Check");
      const hintBtn = el("button", {
        class: "btn",
        type: "button",
        onclick: () => {
          hintTier = Math.min(3, hintTier + 1);
          renderHints();
        }
      }, "Hint");
      if (prob.inputType !== "choice4") ansRow.append(checkBtn);
      ansRow.append(hintBtn);
      card.append(ansRow, fb, hintWrap);

      function renderHints() {
        hintWrap.innerHTML = "";
        if (hintTier >= 1 && prob.hints[0]) {
          hintWrap.append(el("div", { class: "feedback feedback-needs_simplify" }, prob.hints[0]));
        }
        if (hintTier >= 2 && prob.hints[1]) {
          hintWrap.append(el("div", { class: "feedback feedback-needs_simplify" }, prob.hints[1]));
        }
        if (hintTier >= 3) {
          const solBox = el("div", { class: "prompt-box" });
          solBox.innerHTML = `<strong>Full Solution (Guided):</strong>`;
          prob.steps.forEach((st) => {
            const row = el("div", { class: "step-line" });
            const m = el("span");
            renderMath(m, st.latex, false);
            row.append(m, el("span", { class: "muted", style: "font-size:0.86rem;" }, st.annotation));
            solBox.append(row);
          });
          const twinBtn = el("button", {
            class: "btn btn-primary btn-sm",
            type: "button",
            style: "margin-top:0.5rem;",
            onclick: () => {
              if (global.Sync) global.Sync.recordPracticeResult(prob.skill, false, null, true);
              prob = global.Engine.generateTwin(prob);
              hintTier = 0;
              selectedMulti.clear();
              render();
            }
          }, "Practice Fresh Twin Problem");
          solBox.append(twinBtn);
          hintWrap.append(solBox);
          hintBtn.textContent = "Solution Shown";
          hintBtn.disabled = true;
        } else {
          hintBtn.textContent = hintTier === 0 ? "Hint 1" : hintTier === 1 ? "Hint 2" : "Full Solution";
        }
      }

      function checkAnswer() {
        const res = global.Engine.grade(prob, currentAnsVal());
        fb.className = "feedback feedback-" + res.status;
        fb.innerHTML = "";
        fb.append(document.createTextNode(res.feedback));
        if (res.status === "correct") {
          consecutiveMisses = 0;
          if (global.Sync) global.Sync.recordPracticeResult(prob.skill, true, null, hintTier >= 3);
        } else if (res.status === "incorrect") {
          consecutiveMisses++;
          if (global.Sync) global.Sync.recordPracticeResult(prob.skill, false, res.misconceptionTag, false);
          if (consecutiveMisses >= 3 && options.onRefresher) {
            const refBtn = el("button", {
              class: "btn btn-sm",
              type: "button",
              style: "margin-left:0.65rem;",
              onclick: () => options.onRefresher(prob.skill)
            }, "Need a quick refresher?");
            fb.append(refBtn);
          }
        }
      }
    }

    render();
    container.append(card);
  }

  // Component E: Side-by-Side Numeric vs. Algebraic Contrast Card
  function mountContrastCard(container, data, options = {}) {
    container.innerHTML = "";
    let step = 1;
    const card = el("div", { class: "card", "data-component": "contrast-card" });

    function render() {
      card.innerHTML = "";
      const header = el("div", { class: "card-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">${data.skill}</span> <strong>${data.title}</strong></div>`;
      header.append(
        el("button", {
          class: "btn btn-sm btn-ghost no-print",
          type: "button",
          html: `${pinIconSvg()}<span>Pin</span>`,
          onclick: () => options.onPin && options.onPin({ skill: data.skill, seed: 2002, mode: "practice", context: "Contrast Card: " + data.id })
        })
      );
      card.append(header);

      const grid = el("div", { class: "contrast-grid" });
      const leftCol = el("div", { class: "prompt-box" });
      const rightCol = el("div", { class: "prompt-box" });
      leftCol.innerHTML = `<div class="badge badge-teal" style="margin-bottom:0.5rem;">${data.leftTitle}</div>`;
      rightCol.innerHTML = `<div class="badge badge-indigo" style="margin-bottom:0.5rem;">${data.rightTitle}</div>`;

      for (let i = 0; i < step; i++) {
        const st = data.steps[i];
        const lRow = el("div", { style: "margin:0.45rem 0;" });
        const rRow = el("div", { style: "margin:0.45rem 0;" });
        renderMath(lRow, st.left, false);
        renderMath(rRow, st.right, false);
        leftCol.append(lRow);
        rightCol.append(rRow);
      }
      grid.append(leftCol, rightCol);
      card.append(grid);

      const note = el("p", { class: "muted", style: "margin-top:0.5rem; font-size:0.9rem;" }, data.steps[step - 1].note);
      const nav = el("div", { class: "no-print", style: "display:flex; gap:0.5rem;" });
      nav.append(
        el("button", { class: "btn btn-sm", type: "button", disabled: step <= 1 ? "true" : null, onclick: () => { step--; render(); } }, "Step Back"),
        el("button", { class: "btn btn-primary btn-sm", type: "button", disabled: step >= data.steps.length ? "true" : null, onclick: () => { step++; render(); } }, "Step Forward")
      );
      card.append(note, nav);
    }

    render();
    container.append(card);
  }

  // =========================================================================
  // 3. UNIT 0 SVG LAB: 12×12 Latency Heatmap & Clickable Prime Factor Tree
  // =========================================================================

  function createUnit0Widget(container, options = {}) {
    let activeTab = "heatmap"; // "heatmap" | "tree"
    let selectedCell = { a: 7, b: 8 };
    let treeRootVal = 72;
    let treeNodes = null;
    let history = [];

    function initTree(n) {
      treeRootVal = n;
      treeNodes = { id: "r", val: n, left: null, right: null };
      history = [];
    }
    initTree(72);

    function isPrimeNum(n) {
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    }

    function allLeavesPrime(node) {
      if (!node.left && !node.right) return isPrimeNum(node.val);
      return allLeavesPrime(node.left) && allLeavesPrime(node.right);
    }

    function collectLeaves(node, acc = []) {
      if (!node.left && !node.right) acc.push(node.val);
      else {
        collectLeaves(node.left, acc);
        collectLeaves(node.right, acc);
      }
      return acc;
    }

    function cloneTree(n) {
      return JSON.parse(JSON.stringify(n));
    }

    function findNode(node, id) {
      if (node.id === id) return node;
      if (node.left) {
        const l = findNode(node.left, id);
        if (l) return l;
      }
      if (node.right) return findNode(node.right, id);
      return null;
    }

    const shell = el("section", { class: "widget-shell" });

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      const title = el("div");
      title.innerHTML = `<span class="badge badge-indigo">U0</span> <strong>Fluency Heatmap & Prime Factor Tree</strong>`;

      const tabs = el("div", { class: "preset-bar no-print" });
      tabs.append(
        el("button", { class: "preset-pill" + (activeTab === "heatmap" ? " active" : ""), type: "button", onclick: () => { activeTab = "heatmap"; render(); } }, "12×12 Heatmap"),
        el("button", { class: "preset-pill" + (activeTab === "tree" ? " active" : ""), type: "button", onclick: () => { activeTab = "tree"; render(); } }, "Prime Factor Tree"),
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          html: `${pinIconSvg()}<span>Pin</span>`,
          onclick: () => options.onPin && options.onPin({ skill: activeTab === "heatmap" ? "U0.S1" : "U0.S3", seed: treeRootVal, mode: "practice", context: "Unit 0 SVG Lab" })
        })
      );
      header.append(title, tabs);
      shell.append(header);

      if (activeTab === "heatmap") {
        renderHeatmap();
      } else {
        renderFactorTree();
      }
    }

    function renderHeatmap() {
      const prof = global.Sync ? global.Sync.getProfile() : { u0Heatmap: {} };
      const map = prof.u0Heatmap || {};
      const stage = el("div", { class: "widget-stage" });

      const cellSz = 26;
      const pad = 28;
      const svgW = pad + 12 * cellSz + 10;
      const svgH = pad + 12 * cellSz + 10;
      let cellsSvg = "";

      for (let i = 1; i <= 12; i++) {
        cellsSvg += `<text x="${pad + (i - 0.5) * cellSz}" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">${i}</text>`;
        cellsSvg += `<text x="14" y="${pad + (i - 0.5) * cellSz + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">${i}</text>`;
      }

      for (let r = 1; r <= 12; r++) {
        for (let c = 1; c <= 12; c++) {
          const ms = map[`${r}x${c}`] || map[`${c}x${r}`];
          let fill = "var(--bg-card)";
          let textFill = "var(--text-primary)";
          if (ms !== undefined) {
            if (ms < 2000) {
              fill = "var(--tint-teal)";
              textFill = "var(--accent-teal)";
            } else if (ms <= 4000) {
              fill = "var(--tint-amber)";
              textFill = "var(--accent-amber)";
            } else {
              fill = "var(--tint-crimson)";
              textFill = "var(--accent-crimson)";
            }
          }
          const isSel = (r === selectedCell.a && c === selectedCell.b) || (r === selectedCell.b && c === selectedCell.a);
          const stroke = isSel ? "var(--accent-indigo)" : "var(--svg-grid)";
          const sw = isSel ? 2.2 : 1;
          const x = pad + (c - 1) * cellSz;
          const y = pad + (r - 1) * cellSz;
          cellsSvg += `<g class="hm-cell" data-r="${r}" data-c="${c}" tabindex="0" role="button" aria-label="${r} times ${c} equals ${r * c}" style="cursor:pointer;">
            <rect x="${x}" y="${y}" width="${cellSz - 2}" height="${cellSz - 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
            <text x="${x + (cellSz - 2) / 2}" y="${y + 16}" text-anchor="middle" font-size="10" font-weight="600" fill="${textFill}" class="tabular">${r * c}</text>
          </g>`;
        }
      }

      stage.innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="12 by 12 Multiplication Latency Heatmap">${cellsSvg}</svg>`;
      stage.querySelectorAll(".hm-cell").forEach((g) => {
        const pick = () => {
          selectedCell = { a: Number(g.dataset.r), b: Number(g.dataset.c) };
          render();
        };
        g.addEventListener("click", pick);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
        });
      });

      const a = selectedCell.a;
      const b = selectedCell.b;
      const halfB = Math.floor(b / 2);
      const cue =
        b % 2 === 0
          ? `${a} × ${b} = (${a} × ${halfB}) × 2 = ${a * halfB} × 2 = ${a * b}`
          : `${a} × ${b} = (${a} × ${b - 1}) + ${a} = ${a * (b - 1)} + ${a} = ${a * b}`;
      const strip = el("div", { class: "widget-prompt-strip tabular", "aria-live": "polite" });
      strip.innerHTML = `<strong>Selected Fact:</strong> ${a} × ${b} = ${a * b} (commutative twin: ${b} × ${a}) &nbsp;|&nbsp; <strong>Mental Cue:</strong> ${cue}`;

      const legend = el("div", { class: "no-print", style: "display:flex; gap:0.5rem; margin-top:0.65rem; flex-wrap:wrap; align-items:center;" });
      legend.innerHTML = `<span class="badge badge-teal">&lt;2.0s Automatic</span> <span class="badge badge-amber">2–4s Hesitant</span> <span class="badge badge-crimson">&gt;4s Bottleneck</span>`;
      shell.append(stage, strip, legend);
    }

    function renderFactorTree() {
      const presets = el("div", { class: "preset-bar no-print", style: "margin-bottom:0.75rem;" });
      [
        { label: "Preset 1: 72", n: 72 },
        { label: "Preset 2: 91 (Sneaky)", n: 91 },
        { label: "Preset 3: 108", n: 108 }
      ].forEach((p) => {
        presets.append(
          el("button", {
            class: "preset-pill" + (treeRootVal === p.n ? " active" : ""),
            type: "button",
            onclick: () => { initTree(p.n); render(); }
          }, p.label)
        );
      });
      presets.append(
        el("button", {
          class: "btn btn-sm",
          type: "button",
          disabled: history.length === 0 ? "true" : null,
          onclick: () => { if (history.length) { treeNodes = history.pop(); render(); } }
        }, "Undo"),
        el("button", { class: "btn btn-sm", type: "button", onclick: () => { initTree(treeRootVal); render(); } }, "Reset")
      );
      shell.append(presets);

      // Compute layout coordinates for binary tree
      const nodesList = [];
      const edgesList = [];
      function layout(node, depth, xMin, xMax) {
        const x = (xMin + xMax) / 2;
        const y = 36 + depth * 64;
        nodesList.push({ node, x, y });
        if (node.left && node.right) {
          const mid = (xMin + xMax) / 2;
          const lx = (xMin + mid) / 2;
          const rx = (mid + xMax) / 2;
          const ny = 36 + (depth + 1) * 64;
          edgesList.push({ x1: x, y1: y + 18, x2: lx, y2: ny - 18 });
          edgesList.push({ x1: x, y1: y + 18, x2: rx, y2: ny - 18 });
          layout(node.left, depth + 1, xMin, mid);
          layout(node.right, depth + 1, mid, xMax);
        }
      }
      layout(treeNodes, 0, 20, 700);

      let svgBody = "";
      edgesList.forEach((e) => {
        svgBody += `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="var(--svg-axis)" stroke-width="2"/>`;
      });
      nodesList.forEach(({ node, x, y }) => {
        const isLeaf = !node.left && !node.right;
        const prime = isPrimeNum(node.val);
        const fill = isLeaf ? (prime ? "var(--tint-teal)" : "var(--tint-amber)") : "var(--bg-card)";
        const stroke = isLeaf ? (prime ? "var(--accent-teal)" : "var(--accent-amber)") : "var(--svg-axis)";
        const textFill = isLeaf ? (prime ? "var(--accent-teal)" : "var(--accent-amber)") : "var(--text-primary)";
        const clickable = isLeaf && !prime;
        svgBody += `<g class="ft-node" data-id="${node.id}" ${clickable ? 'tabindex="0" role="button" style="cursor:pointer;"' : ""}>
          <circle cx="${x}" cy="${y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${textFill}" class="tabular">${node.val}</text>
        </g>`;
      });

      const stage = el("div", { class: "widget-stage" });
      stage.innerHTML = `<svg viewBox="0 0 720 260" role="img" aria-label="Interactive Prime Factor Tree">${svgBody}</svg>`;

      const splitBar = el("div", { class: "no-print", style: "margin-top:0.65rem;" });
      stage.querySelectorAll(".ft-node[role='button']").forEach((g) => {
        const openSplit = () => {
          const target = findNode(treeNodes, g.dataset.id);
          if (!target) return;
          splitBar.innerHTML = "";
          const row = el("div", { class: "answer-row" });
          const f1 = el("input", { class: "input", type: "number", placeholder: `Factor 1 of ${target.val}`, style: "max-width:160px;" });
          const f2 = el("input", { class: "input", type: "number", placeholder: `Factor 2 of ${target.val}`, style: "max-width:160px;" });
          const err = el("span", { class: "muted", style: "font-size:0.88rem; align-self:center;" });
          const apply = el("button", { class: "btn btn-primary btn-sm", type: "button" }, `Split ${target.val}`);
          apply.addEventListener("click", () => {
            const a = Number(f1.value);
            const b = Number(f2.value);
            if (Number.isInteger(a) && Number.isInteger(b) && a > 1 && b > 1 && a * b === target.val) {
              history.push(cloneTree(treeNodes));
              target.left = { id: target.id + "L", val: a, left: null, right: null };
              target.right = { id: target.id + "R", val: b, left: null, right: null };
              render();
            } else {
              err.textContent = `Enter two integers > 1 whose product is ${target.val}.`;
            }
          });
          row.append(f1, f2, apply, err);
          splitBar.append(row);
          f1.focus();
        };
        g.addEventListener("click", openSplit);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSplit(); }
        });
      });

      const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
      if (allLeavesPrime(treeNodes)) {
        const leaves = collectLeaves(treeNodes);
        const counts = {};
        leaves.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
        const primes = Object.keys(counts).map(Number).sort((a, b) => a - b);
        const tex = `${treeRootVal} = ` + primes.map((p) => (counts[p] === 1 ? `${p}` : `${p}^{${counts[p]}}`)).join(" \\cdot ");
        strip.innerHTML = `<strong style="color:var(--accent-teal);">All leaves are prime!</strong> <span class="ft-final"></span>`;
        renderMath(strip.querySelector(".ft-final"), tex, false);
      } else {
        strip.textContent = "Click any amber composite node to split it into two factors (> 1) until every leaf turns teal (prime).";
      }

      shell.append(stage, splitBar, strip);
    }

    render();
    container.append(shell);
    return {
      loadPreset: (idx) => {
        activeTab = "tree";
        initTree([72, 91, 108][idx] || 72);
        render();
      },
      reset: () => { initTree(treeRootVal); render(); },
      undo: () => { if (history.length) { treeNodes = history.pop(); render(); } },
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // =========================================================================
  // 4. UNIT 1 SVG LAB: Directed Vector Number Line ([-20, 20])
  // =========================================================================

  function createUnit1Widget(container, options = {}) {
    let a = -6;
    let b = 4;
    let op = "-"; // "+" | "-"
    let showRewrite = true;
    let showAbsDist = false;
    let activePreset = 0;

    const presets = [
      { label: "Preset 1: -6 - 4", a: -6, b: 4, op: "-" },
      { label: "Preset 2: 3 - (-4)", a: 3, b: -4, op: "-" },
      { label: "Preset 3: -8 + 3", a: -8, b: 3, op: "+" }
    ];

    const shell = el("section", { class: "widget-shell" });

    function toX(val) {
      // Map [-20, 20] -> [30, 690]
      return 30 + ((val + 20) / 40) * 660;
    }

    function render() {
      shell.innerHTML = "";
      const effB = op === "-" ? -b : b;
      const sum = a + effB;

      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U1</span> <strong>Directed Vector Number Line</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      presets.forEach((p, idx) => {
        pBar.append(
          el("button", {
            class: "preset-pill" + (activePreset === idx ? " active" : ""),
            type: "button",
            onclick: () => {
              activePreset = idx;
              a = p.a;
              b = p.b;
              op = p.op;
              render();
            }
          }, p.label)
        );
      });
      pBar.append(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          html: `${pinIconSvg()}<span>Pin</span>`,
          onclick: () => options.onPin && options.onPin({ skill: "U1.S2", seed: 1102, mode: "practice", context: `Vector Line: ${a} ${op} ${b}` })
        })
      );
      header.append(pBar);
      shell.append(header);

      // Controls
      const ctrl = el("div", { class: "no-print", style: "display:flex; gap:0.85rem; flex-wrap:wrap; align-items:center; margin-bottom:0.8rem;" });
      const mkSlider = (label, val, onChange) => {
        const wrap = el("label", { style: "display:flex; align-items:center; gap:0.4rem; font-size:0.9rem; font-weight:600;" });
        wrap.append(document.createTextNode(`${label} = `));
        const num = el("span", { class: "tabular", style: "min-width:26px;" }, String(val));
        const sl = el("input", { type: "range", min: "-12", max: "12", value: String(val), "aria-label": label });
        sl.addEventListener("input", () => { activePreset = -1; onChange(Number(sl.value)); });
        wrap.append(num, sl);
        return wrap;
      };
      ctrl.append(
        mkSlider("a", a, (v) => { a = v; render(); }),
        el("button", {
          class: "btn btn-sm btn-indigo",
          type: "button",
          onclick: () => { activePreset = -1; op = op === "+" ? "-" : "+"; render(); }
        }, `Op: ${op === "+" ? "+ (Add)" : "− (Subtract / Flip 180°)"}`),
        mkSlider("b", b, (v) => { b = v; render(); }),
        el("button", {
          class: "preset-pill" + (showRewrite ? " active" : ""),
          type: "button",
          onclick: () => { showRewrite = !showRewrite; render(); }
        }, "Step Rewrite"),
        el("button", {
          class: "preset-pill" + (showAbsDist ? " active" : ""),
          type: "button",
          onclick: () => { showAbsDist = !showAbsDist; render(); }
        }, "|a − b| Distance")
      );
      shell.append(ctrl);

      // Inline SVG [-20, 20] using strictly CSS custom properties
      let ticks = "";
      for (let v = -20; v <= 20; v++) {
        const x = toX(v);
        const major = v % 5 === 0;
        ticks += `<line x1="${x}" y1="${major ? 152 : 156}" x2="${x}" y2="${major ? 168 : 164}" stroke="${v === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${v === 0 ? 2.5 : major ? 1.5 : 1}"/>`;
        if (major) {
          ticks += `<text x="${x}" y="185" text-anchor="middle" font-size="11" font-weight="${v === 0 ? "700" : "500"}" fill="var(--text-muted)" class="tabular">${v}</text>`;
        }
      }

      const drawArrow = (x1, x2, y, colorVar, label) => {
        if (Math.abs(x2 - x1) < 1) {
          return `<circle cx="${x1}" cy="${y}" r="4" fill="${colorVar}"/><text x="${x1}" y="${y - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="${colorVar}">${label}</text>`;
        }
        const dir = x2 > x1 ? 1 : -1;
        const head = `${x2},${y} ${x2 - dir * 9},${y - 5} ${x2 - dir * 9},${y + 5}`;
        return `<g class="vec-flip">
          <line x1="${x1}" y1="${y}" x2="${x2 - dir * 7}" y2="${y}" stroke="${colorVar}" stroke-width="3.5" stroke-linecap="round"/>
          <polygon points="${head}" fill="${colorVar}"/>
          <text x="${(x1 + x2) / 2}" y="${y - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="${colorVar}" class="tabular">${label}</text>
        </g>`;
      };

      const v1Color = a >= 0 ? "var(--accent-teal)" : "var(--accent-crimson)";
      const v2Color = effB >= 0 ? "var(--accent-teal)" : "var(--accent-crimson)";
      const v1Svg = drawArrow(toX(0), toX(a), 118, v1Color, `a = ${a}`);
      const v2Svg = drawArrow(toX(a), toX(sum), 76, v2Color, op === "-" ? `−(${b}) = ${effB >= 0 ? "+" + effB : effB}` : `${b >= 0 ? "+" + b : b}`);

      let distSvg = "";
      if (showAbsDist) {
        const xa = toX(a);
        const xb = toX(b);
        distSvg = `<line x1="${xa}" y1="205" x2="${xb}" y2="205" stroke="var(--accent-indigo)" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="${(xa + xb) / 2}" y="222" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-indigo)">|${a} − (${b})| = ${Math.abs(a - b)}</text>`;
      }

      const stage = el("div", { class: "widget-stage" });
      stage.innerHTML = `<svg viewBox="0 0 720 235" role="img" aria-label="Directed Vector Number Line">
        <line x1="20" y1="160" x2="700" y2="160" stroke="var(--svg-axis)" stroke-width="2"/>
        ${ticks}
        ${v1Svg}
        ${v2Svg}
        <circle cx="${toX(sum)}" cy="160" r="6" fill="var(--accent-indigo)"/>
        <text x="${toX(sum)}" y="148" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-indigo)" class="tabular">${sum}</text>
        ${distSvg}
      </svg>`;

      const bDisp = b < 0 ? `(${b})` : String(b);
      const effDisp = effB < 0 ? `(${effB})` : String(effB);
      const exprTex = showRewrite && op === "-"
        ? `${a} - ${bDisp} \\equiv ${a} + ${effDisp} = ${sum}`
        : `${a} ${op} ${bDisp} = ${sum}`;

      const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
      strip.innerHTML = `<span class="u1-readout"></span>`;
      renderMath(strip.querySelector(".u1-readout"), exprTex, false);

      shell.append(stage, strip);
    }

    render();
    container.append(shell);
    return {
      loadPreset: (idx) => {
        const p = presets[idx] || presets[0];
        activePreset = idx;
        a = p.a; b = p.b; op = p.op;
        render();
      },
      reset: () => { activePreset = 0; a = -6; b = 4; op = "-"; render(); },
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // =========================================================================
  // 5. UNIT 2 SVG LAB: Fraction-Bar LCD Aligner & Pre-Cancellation Sandbox
  // =========================================================================

  function createUnit2Widget(container, options = {}) {
    let tab = "lcd"; // "lcd" | "cancel"
    let activePreset = 0;
    let n1 = 2, d1 = 3, n2 = 1, d2 = 4, partK = 6;
    let cOp = "*"; // "*" | "+"
    let cNums = [-14, 25];
    let cDens = [15, 21];
    let selNum = null;
    let cancelMsg = "Click one numerator chip and one denominator chip to pre-cancel their GCF.";

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "lcd"; n1 = 2; d1 = 3; n2 = 1; d2 = 4; partK = 6;
      } else if (idx === 1) {
        tab = "cancel"; cOp = "*"; cNums = [-14, 25]; cDens = [15, 21]; selNum = null;
        cancelMsg = "Click a numerator (e.g. -14) then a denominator (e.g. 21) to divide out their shared GCF.";
      } else {
        tab = "cancel"; cOp = "+"; cNums = [2, 3]; cDens = [3, 5]; selNum = null;
        cancelMsg = "Trap Check: Try clicking 3 (numerator) and 3 (denominator) across addition (+).";
      }
      render();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U2</span> <strong>Fraction-Bar LCD Aligner & Pre-Cancellation</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: 2/3 + 1/4", i: 0 },
        { label: "Preset 2: -14/15 · 25/21", i: 1 },
        { label: "Preset 3: 2/3 + 3/5 Trap", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "lcd" ? "U2.S2" : "U2.S3", seed: 2201, mode: "practice", context: "Unit 2 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      if (tab === "lcd") {
        const isAligned = partK % d1 === 0 && partK % d2 === 0;
        const trueLcd = global.Engine.MathTypes.Fraction.lcm(d1, d2);
        const ctrl = el("div", { class: "no-print", style: "display:flex; gap:0.85rem; flex-wrap:wrap; align-items:center; margin-bottom:0.75rem;" });
        const sl = el("input", { type: "range", min: "2", max: "24", value: String(partK), "aria-label": "Partition grid k" });
        sl.addEventListener("input", () => { partK = Number(sl.value); render(); });
        ctrl.append(el("label", { style: "display:flex; align-items:center; gap:0.45rem; font-weight:600;" }, `Partition Grid k = ${partK}`), sl);
        ctrl.append(el("span", { class: "badge " + (isAligned ? "badge-teal" : "badge-amber") }, isAligned ? (partK === trueLcd ? `LCD Found! (${partK})` : `Common Multiple (${partK})`) : "Not aligned yet"));
        shell.append(ctrl);

        const barX = 40, barW = 620, barH = 44;
        const drawBar = (y, num, den, fillVar) => {
          let s = `<rect x="${barX}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="var(--bg-card)" stroke="var(--svg-axis)" stroke-width="1.8"/>`;
          s += `<rect x="${barX}" y="${y}" width="${(barW * num) / den}" height="${barH}" fill="${fillVar}" opacity="0.85"/>`;
          for (let i = 1; i < den; i++) {
            const lx = barX + (barW * i) / den;
            s += `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + barH}" stroke="var(--svg-axis)" stroke-width="2"/>`;
          }
          return s;
        };
        let gridLines = "";
        for (let i = 1; i < partK; i++) {
          const lx = barX + (barW * i) / partK;
          gridLines += `<line x1="${lx}" y1="22" x2="${lx}" y2="152" stroke="${isAligned ? "var(--accent-teal)" : "var(--svg-grid)"}" stroke-width="${isAligned ? 1.8 : 1}" stroke-dasharray="${isAligned ? "none" : "4 3"}"/>`;
        }
        const stage = el("div", { class: "widget-stage" });
        stage.innerHTML = `<svg viewBox="0 0 700 175" role="img" aria-label="Dynamic Fraction-Bar LCD Aligner">
          ${drawBar(30, n1, d1, "var(--tint-teal)")}
          ${drawBar(98, n2, d2, "var(--tint-indigo)")}
          ${gridLines}
          <text x="18" y="57" font-size="13" font-weight="700" fill="var(--text-primary)">${n1}/${d1}</text>
          <text x="18" y="125" font-size="13" font-weight="700" fill="var(--text-primary)">${n2}/${d2}</text>
        </svg>`;
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        if (isAligned) {
          const s1 = n1 * (partK / d1), s2 = n2 * (partK / d2);
          strip.innerHTML = `<span class="u2-eq"></span>`;
          renderMath(strip.querySelector(".u2-eq"), `\\frac{${n1}}{${d1}} + \\frac{${n2}}{${d2}} = \\frac{${s1}}{${partK}} + \\frac{${s2}}{${partK}} = \\frac{${s1 + s2}}{${partK}}`, false);
        } else {
          strip.textContent = `Drag the partition slider until the grid lines align cleanly with both 1/${d1} and 1/${d2} (try k = ${trueLcd}).`;
        }
        shell.append(stage, strip);
      } else {
        const stage = el("div", { class: "widget-stage" });
        const row = el("div", { style: "display:flex; align-items:center; justify-content:center; gap:1.25rem; padding:1rem; flex-wrap:wrap;" });
        [0, 1].forEach((idx) => {
          const fracCol = el("div", { style: "display:flex; flex-direction:column; align-items:center; gap:0.35rem;" });
          const nBtn = el("button", {
            class: "btn btn-sm " + (selNum === idx ? "btn-indigo" : ""),
            type: "button",
            style: "min-width:64px; font-weight:700;",
            onclick: () => { selNum = idx; render(); }
          }, String(cNums[idx]));
          const bar = el("div", { style: "width:64px; height:2px; background:var(--svg-axis);" });
          const dBtn = el("button", {
            class: "btn btn-sm",
            type: "button",
            style: "min-width:64px; font-weight:700;",
            onclick: () => {
              if (selNum === null) {
                cancelMsg = "First click a numerator chip (top), then a denominator chip (bottom).";
                render();
                return;
              }
              if (cOp === "+") {
                cancelMsg = "Illegal! You can NEVER cross-cancel across addition (+). Counterexample: 2/3 + 3/5 = 19/15 ≠ 2/5.";
                selNum = null;
                render();
                return;
              }
              const g = global.Engine.MathTypes.Fraction.gcd(cNums[selNum], cDens[idx]);
              if (g > 1) {
                cNums[selNum] /= g;
                cDens[idx] /= g;
                cancelMsg = `Pre-canceled ÷${g}! Remaining product: (${cNums[0]}·${cNums[1]}) / (${cDens[0]}·${cDens[1]}) = ${(cNums[0] * cNums[1])}/${cDens[0] * cDens[1]}.`;
              } else {
                cancelMsg = `No common factor > 1 between ${cNums[selNum]} and ${cDens[idx]}.`;
              }
              selNum = null;
              render();
            }
          }, String(cDens[idx]));
          fracCol.append(nBtn, bar, dBtn);
          row.append(fracCol);
          if (idx === 0) row.append(el("span", { style: "font-size:1.5rem; font-weight:700;" }, cOp === "*" ? "·" : "+"));
        });
        stage.append(row);
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, cancelMsg);
        shell.append(stage, strip);
      }
    }

    render();
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 6. UNIT 3 SVG LAB: Sign-Locked Term Sorter & Area-Model Distributor
  // =========================================================================

  function createUnit3Widget(container, options = {}) {
    let tab = "sorter"; // "sorter" | "area"
    let activePreset = 0;
    let tiles = [];
    let selectedIdx = null;
    let sortMsg = "Click two like-term tiles to merge them (signs stay locked to each term!).";
    let outerMult = -3, innerA = "2x", innerB = -4, precConst = 0, revealedA = false, revealedB = false;

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "sorter";
        tiles = [
          { coeff: 3, key: "x^2", label: "+3x²" },
          { coeff: -5, key: "x", label: "-5x" },
          { coeff: 2, key: "x^2", label: "+2x²" },
          { coeff: 1, key: "x", label: "+x" },
          { coeff: -7, key: "", label: "-7" }
        ];
        selectedIdx = null;
        sortMsg = "Click two like-term tiles (e.g. +3x² and +2x²) to merge them. Try unlike terms to see the numeric counterexample!";
      } else if (idx === 1) {
        tab = "area"; outerMult = -3; innerA = "2x"; innerB = -4; precConst = 0; revealedA = false; revealedB = false;
      } else {
        tab = "area"; outerMult = -2; innerA = "3x"; innerB = -4; precConst = 5; revealedA = false; revealedB = false;
      }
      render();
    }

    function fmtTileLabel(c, key) {
      const sign = c >= 0 ? "+" : "-";
      const absC = Math.abs(c);
      const kDisp = key === "x^2" ? "x²" : key;
      if (!key) return `${sign}${absC}`;
      return `${sign}${absC === 1 ? "" : absC}${kDisp}`;
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U3</span> <strong>Sign-Locked Term Sorter & Area-Model Distributor</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: Term Sorter", i: 0 },
        { label: "Preset 2: -3(2x - 4)", i: 1 },
        { label: "Preset 3: 5 - 2(3x - 4)", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "sorter" ? "U3.S2" : "U3.S3", seed: 3301, mode: "practice", context: "Unit 3 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      if (tab === "sorter") {
        const stage = el("div", { class: "widget-stage" });
        const row = el("div", { style: "display:flex; gap:0.65rem; flex-wrap:wrap; justify-content:center; padding:1rem;" });
        tiles.forEach((t, idx) => {
          const isSel = selectedIdx === idx;
          const colorClass = t.key === "x^2" ? "badge-indigo" : t.key === "x" ? "badge-teal" : "badge-amber";
          const b = el("button", {
            class: "btn " + (isSel ? "btn-indigo" : ""),
            type: "button",
            style: "font-family:var(--font-mono); font-weight:700; min-width:86px;",
            onclick: () => {
              if (selectedIdx === null) {
                selectedIdx = idx;
                render();
                return;
              }
              if (selectedIdx === idx) {
                selectedIdx = null;
                render();
                return;
              }
              const t1 = tiles[selectedIdx];
              const t2 = tiles[idx];
              if (t1.key === t2.key) {
                const sum = t1.coeff + t2.coeff;
                const hi = Math.max(selectedIdx, idx), lo = Math.min(selectedIdx, idx);
                tiles.splice(hi, 1);
                if (sum === 0) tiles.splice(lo, 1);
                else tiles[lo] = { coeff: sum, key: t1.key, label: fmtTileLabel(sum, t1.key) };
                sortMsg = `Merged like terms: (${t1.label}) + (${t2.label}) = ${fmtTileLabel(sum, t1.key)}.`;
              } else {
                sortMsg = `Unlike terms (${t1.label} and ${t2.label}) cannot merge! Check at x = 2: 3(2) + 5 = 11, whereas 8(2) = 16.`;
              }
              selectedIdx = null;
              render();
            }
          });
          b.innerHTML = `<span class="badge ${colorClass}" style="margin-right:0.2rem;">${t.key || "const"}</span> ${t.label}`;
          row.append(b);
        });
        stage.append(row);
        shell.append(stage, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, sortMsg));
      } else {
        const coeffA = parseInt(innerA, 10);
        const prodA = outerMult * coeffA;
        const prodB = outerMult * innerB;
        const stage = el("div", { class: "widget-stage" });
        stage.innerHTML = `<svg viewBox="0 0 700 200" role="img" aria-label="Area-Model Distributor">
          ${precConst ? `<rect x="24" y="56" width="110" height="96" rx="8" fill="var(--tint-amber)" stroke="var(--accent-amber)" stroke-width="2" stroke-dasharray="5 4"/>
            <text x="79" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-amber)">Walled Off</text>
            <text x="79" y="122" text-anchor="middle" font-size="22" font-weight="800" fill="var(--text-primary)">${precConst}</text>` : ""}
          <text x="${precConst ? 185 : 100}" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="var(--accent-crimson)">${outerMult}</text>
          <text x="${precConst ? 320 : 250}" y="42" text-anchor="middle" font-size="18" font-weight="700" fill="var(--accent-indigo)">${innerA}</text>
          <text x="${precConst ? 520 : 470}" y="42" text-anchor="middle" font-size="18" font-weight="700" fill="var(--accent-crimson)">${innerB}</text>
          <g id="area-a" tabindex="0" role="button" style="cursor:pointer;">
            <rect x="${precConst ? 225 : 145}" y="56" width="190" height="96" fill="${revealedA ? "var(--tint-indigo)" : "var(--bg-card)"}" stroke="var(--svg-axis)" stroke-width="2"/>
            <text x="${precConst ? 320 : 240}" y="112" text-anchor="middle" font-size="20" font-weight="700" fill="var(--text-primary)">${revealedA ? `${prodA}x` : "Click to multiply"}</text>
          </g>
          <g id="area-b" tabindex="0" role="button" style="cursor:pointer;">
            <rect x="${precConst ? 415 : 335}" y="56" width="190" height="96" fill="${revealedB ? "var(--tint-teal)" : "var(--bg-card)"}" stroke="var(--svg-axis)" stroke-width="2"/>
            <text x="${precConst ? 510 : 430}" y="112" text-anchor="middle" font-size="20" font-weight="700" fill="var(--text-primary)">${revealedB ? `${prodB >= 0 ? "+" + prodB : prodB}` : "Click to multiply"}</text>
          </g>
        </svg>`;
        const bindArea = (sel, fn) => {
          const node = stage.querySelector(sel);
          node.addEventListener("click", fn);
          node.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); }
          });
        };
        bindArea("#area-a", () => { revealedA = true; render(); });
        bindArea("#area-b", () => { revealedB = true; render(); });
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        if (revealedA && revealedB) {
          const finalC = precConst + prodB;
          const tex = precConst
            ? `${precConst} ${outerMult}(${innerA} ${innerB}) = ${precConst} ${prodA}x + ${prodB} = ${prodA}x + ${finalC}`
            : `${outerMult}(${innerA} ${innerB}) = ${prodA}x + ${prodB}`;
          strip.innerHTML = `<span class="u3-res"></span>`;
          renderMath(strip.querySelector(".u3-res"), tex, false);
        } else {
          strip.textContent = precConst
            ? `Notice ${precConst} is walled off outside the multiplication box—click both rectangles to distribute ${outerMult} first.`
            : `Click both sub-rectangles to distribute ${outerMult} across (${innerA} ${innerB}).`;
        }
        shell.append(stage, strip);
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 7. UNIT 4 SVG LAB: Balance Hanger & Honest Equation Stepper
  // =========================================================================

  function createUnit4Widget(container, options = {}) {
    let activePreset = 0;
    let history = [];
    let current = null;
    let msg = "";

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      history = [];
      if (idx === 0) {
        const F = global.Engine.MathTypes.Fraction;
        current = { mode: "linear", lx: F.from(5), lc: F.from(-3), rx: F.from(2), rc: F.from(9) };
        msg = "Choose an operation applied to BOTH sides (try Subtract 2x, then Add 3).";
      } else if (idx === 1) {
        current = { mode: "frac", tex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1", cleared: false };
        msg = "Click 'Multiply All Terms by LCD = 6' and watch how the standalone constants (-4 and +1) scale too!";
      } else {
        current = { mode: "literal", step: 0 };
        msg = "Solve Ax + By = C for y step-by-step alongside its numeric twin 2x + 3y = 12.";
      }
      render();
    }

    function fmtSide(x, c) {
      const e = new global.Engine.MathTypes.LinearExpr(x.isZero() ? new Map() : new Map([["x", x]]), c);
      return e.toLatex();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U4</span> <strong>Balance Hanger & Honest Equation Stepper</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: 5x - 3 = 2x + 9", i: 0 },
        { label: "Preset 2: Clear Fractions", i: 1 },
        { label: "Preset 3: Ax + By = C", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: activePreset === 1 ? "U4.S4" : activePreset === 2 ? "U4.S5" : "U4.S3", seed: 4401, mode: "practice", context: "Unit 4 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const stage = el("div", { class: "widget-stage" });

      if (current.mode === "linear") {
        // Honest Balance SVG + Operation Buttons
        const fmtSidePlain = (x, c) => {
          const e = new global.Engine.MathTypes.LinearExpr(x.isZero() ? new Map() : new Map([["x", x]]), c);
          return e.toCanonical();
        };
        const eqTex = `${fmtSide(current.lx, current.lc)} = ${fmtSide(current.rx, current.rc)}`;
        stage.innerHTML = `<svg viewBox="0 0 700 130" role="img" aria-label="Balanced Equation Hanger">
          <line x1="120" y1="68" x2="580" y2="68" stroke="var(--svg-axis)" stroke-width="3"/>
          <polygon points="350,68 334,108 366,108" fill="var(--accent-indigo)"/>
          <rect x="130" y="24" width="190" height="36" rx="8" fill="var(--tint-teal)" stroke="var(--accent-teal)" stroke-width="1.8"/>
          <rect x="380" y="24" width="190" height="36" rx="8" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="1.8"/>
          <text x="225" y="47" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text-primary)">Left: ${fmtSidePlain(current.lx, current.lc)}</text>
          <text x="475" y="47" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text-primary)">Right: ${fmtSidePlain(current.rx, current.rc)}</text>
        </svg>
        <div class="u4-eq math-display" style="text-align:center; margin-top:0.5rem;"></div>`;
        renderMath(stage.querySelector(".u4-eq"), eqTex, true);

        const F = global.Engine.MathTypes.Fraction;
        const ops = el("div", { class: "no-print", style: "display:flex; gap:0.45rem; flex-wrap:wrap; margin-top:0.75rem;" });
        const applyOp = (label, fn) => {
          history.push({ ...current });
          fn();
          msg = `Applied "${label}" to BOTH sides.`;
          render();
        };
        ops.append(
          el("button", { class: "btn btn-sm", type: "button", onclick: () => applyOp("Subtract 2x", () => { current.lx = current.lx.sub(F.from(2)); current.rx = current.rx.sub(F.from(2)); }) }, "Subtract 2x"),
          el("button", { class: "btn btn-sm", type: "button", onclick: () => applyOp("Add 3", () => { current.lc = current.lc.add(F.from(3)); current.rc = current.rc.add(F.from(3)); }) }, "Add 3"),
          el("button", { class: "btn btn-sm", type: "button", onclick: () => applyOp("Add 5 (Legal, just messier!)", () => { current.lc = current.lc.add(F.from(5)); current.rc = current.rc.add(F.from(5)); }) }, "Add 5"),
          el("button", { class: "btn btn-sm btn-primary", type: "button", onclick: () => applyOp("Divide by 3", () => { const three = F.from(3); current.lx = current.lx.div(three); current.lc = current.lc.div(three); current.rx = current.rx.div(three); current.rc = current.rc.div(three); }) }, "Divide Both Sides by 3"),
          el("button", { class: "btn btn-sm", type: "button", disabled: history.length === 0 ? "true" : null, onclick: () => { current = history.pop(); msg = "Undid last step."; render(); } }, "Undo")
        );
        shell.append(stage, ops, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, msg));
      } else if (current.mode === "frac") {
        stage.innerHTML = `<div class="u4-frac math-display" style="text-align:center; padding:1rem;"></div>`;
        renderMath(stage.querySelector(".u4-frac"), current.cleared ? "4x - \\mathbf{24} = 3x + \\mathbf{6} \\implies x = 30" : "\\frac{2}{3}x - \\mathbf{4} = \\frac{1}{2}x + \\mathbf{1}", true);
        const btn = el("button", {
          class: "btn btn-sm btn-primary no-print",
          type: "button",
          style: "margin-top:0.65rem;",
          onclick: () => {
            current.cleared = !current.cleared;
            msg = current.cleared
              ? "Every term scaled by 6: (2/3)x·6 = 4x, (-4)·6 = -24, (1/2)x·6 = 3x, (+1)·6 = +6."
              : "Click to multiply EVERY term—including standalone -4 and +1—by LCD = 6.";
            render();
          }
        }, current.cleared ? "Reset Fraction Equation" : "Multiply All Terms by LCD = 6");
        shell.append(stage, btn, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, msg));
      } else {
        const steps = [
          { num: "2x + 3y = 12", lit: "Ax + By = C", desc: "Start: isolate y." },
          { num: "3y = 12 - 2x", lit: "By = C - Ax", desc: "Subtract the x-term from both sides." },
          { num: "y = \\frac{12 - 2x}{3} = -\\frac{2}{3}x + 4", lit: "y = \\frac{C - Ax}{B}", desc: "Divide EVERY term on the right by the coefficient of y." }
        ];
        const st = steps[current.step];
        stage.innerHTML = `<div class="contrast-grid"><div class="prompt-box" style="margin:0;"><div class="badge badge-teal">Numeric Twin</div><div class="u4-n" style="margin-top:0.5rem;"></div></div><div class="prompt-box" style="margin:0;"><div class="badge badge-indigo">Literal Formula</div><div class="u4-l" style="margin-top:0.5rem;"></div></div></div>`;
        renderMath(stage.querySelector(".u4-n"), st.num, true);
        renderMath(stage.querySelector(".u4-l"), st.lit, true);
        const bar = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem;" });
        bar.append(
          el("button", { class: "btn btn-sm", type: "button", disabled: current.step === 0 ? "true" : null, onclick: () => { current.step--; render(); } }, "Prev Step"),
          el("button", { class: "btn btn-sm btn-primary", type: "button", disabled: current.step === 2 ? "true" : null, onclick: () => { current.step++; render(); } }, "Next Step")
        );
        shell.append(stage, bar, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, st.desc));
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 8. UNIT 5 SVG LAB: Mirror-Flip Inequality Line & Compound Dual-Ray
  // =========================================================================

  function createUnit5Widget(container, options = {}) {
    let tab = "mirror"; // "mirror" | "compound"
    let activePreset = 0;
    let reflected = false;
    let compMode = "AND"; // "AND" | "OR"
    let leftPt = 2, rightPt = 5;

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "mirror"; reflected = false; leftPt = 2; rightPt = 5;
      } else if (idx === 1) {
        tab = "mirror"; reflected = false; leftPt = -4; rightPt = 4;
      } else {
        tab = "compound"; compMode = "AND";
      }
      render();
    }

    function toX(v) {
      return 40 + ((v + 12) / 24) * 620;
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U5</span> <strong>Mirror-Flip Inequality Line & Compound Dual-Ray</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: 2 < 5 Reflect", i: 0 },
        { label: "Preset 2: Phantom Flip Contrast", i: 1 },
        { label: "Preset 3: Compound AND / OR", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "mirror" ? "U5.S2" : "U5.S4", seed: 5501, mode: "practice", context: "Unit 5 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const stage = el("div", { class: "widget-stage" });

      if (tab === "mirror") {
        const aVal = reflected ? -leftPt : leftPt;
        const bVal = reflected ? -rightPt : rightPt;
        let ticks = "";
        for (let v = -12; v <= 12; v += 2) {
          const x = toX(v);
          ticks += `<line x1="${x}" y1="88" x2="${x}" y2="100" stroke="${v === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${v === 0 ? 2.5 : 1.2}"/>`;
          ticks += `<text x="${x}" y="116" text-anchor="middle" font-size="11" fill="var(--text-muted)" class="tabular">${v}</text>`;
        }
        stage.innerHTML = `<svg viewBox="0 0 700 140" role="img" aria-label="Mirror-Flip Inequality Number Line">
          <line x1="${toX(0)}" y1="16" x2="${toX(0)}" y2="128" stroke="var(--accent-indigo)" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="${toX(0) + 6}" y="28" font-size="11" font-weight="700" fill="var(--accent-indigo)">Mirror (0)</text>
          <line x1="28" y1="94" x2="672" y2="94" stroke="var(--svg-axis)" stroke-width="2"/>
          ${ticks}
          <g class="vec-flip">
            <circle cx="${toX(aVal)}" cy="94" r="8" fill="var(--accent-teal)"/>
            <text x="${toX(aVal)}" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-teal)">${aVal}</text>
            <circle cx="${toX(bVal)}" cy="94" r="8" fill="var(--accent-crimson)"/>
            <text x="${toX(bVal)}" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-crimson)">${bVal}</text>
          </g>
        </svg>`;
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem; flex-wrap:wrap;" });
        ctrl.append(
          el("button", { class: "btn btn-sm btn-primary", type: "button", onclick: () => { reflected = !reflected; render(); } }, reflected ? "Reset Before Reflection" : "Multiply / Divide Both Sides by -1 (Reflect across 0)")
        );
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        const tex = reflected ? `${aVal} > ${bVal} \\quad (\\text{Left/right order swapped} \\implies \\text{sign flipped!})` : `${aVal} < ${bVal}`;
        strip.innerHTML = `<span class="u5-m"></span>`;
        renderMath(strip.querySelector(".u5-m"), tex, false);
        shell.append(stage, ctrl, strip);
      } else {
        // Stacked Compound AND / OR Dual-Ray (-2 < x <= 5)
        const x1 = toX(-2), x2 = toX(5);
        const isAnd = compMode === "AND";
        stage.innerHTML = `<svg viewBox="0 0 700 185" role="img" aria-label="Compound AND OR Dual-Ray Visualizer">
          <text x="16" y="38" font-size="11" font-weight="700" fill="var(--text-muted)">Ray A</text>
          <line x1="70" y1="34" x2="660" y2="34" stroke="var(--svg-grid)" stroke-width="2"/>
          <line x1="${x1}" y1="34" x2="660" y2="34" stroke="var(--accent-teal)" stroke-width="4"/>
          <circle cx="${x1}" cy="34" r="6" fill="var(--bg-card)" stroke="var(--accent-teal)" stroke-width="2.5"/>

          <text x="16" y="88" font-size="11" font-weight="700" fill="var(--text-muted)">Ray B</text>
          <line x1="70" y1="84" x2="660" y2="84" stroke="var(--svg-grid)" stroke-width="2"/>
          <line x1="70" y1="84" x2="${x2}" y2="84" stroke="var(--accent-indigo)" stroke-width="4"/>
          <circle cx="${x2}" cy="84" r="6" fill="var(--accent-indigo)"/>

          <text x="16" y="144" font-size="11" font-weight="700" fill="var(--text-primary)">${compMode}</text>
          <line x1="70" y1="140" x2="660" y2="140" stroke="var(--svg-axis)" stroke-width="2"/>
          ${isAnd
            ? `<line x1="${x1}" y1="140" x2="${x2}" y2="140" stroke="var(--accent-teal)" stroke-width="5"/>
               <circle cx="${x1}" cy="140" r="6" fill="var(--bg-card)" stroke="var(--accent-teal)" stroke-width="2.5"/>
               <circle cx="${x2}" cy="140" r="6" fill="var(--accent-teal)"/>`
            : `<line x1="70" y1="140" x2="660" y2="140" stroke="var(--accent-indigo)" stroke-width="5"/>`
          }
          <text x="${x1}" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-primary)">-2</text>
          <text x="${x2}" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-primary)">5</text>
        </svg>`;
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem;" });
        ctrl.append(
          el("button", { class: "btn btn-sm " + (isAnd ? "btn-primary" : ""), type: "button", onclick: () => { compMode = "AND"; render(); } }, "AND (Overlap / Intersection)"),
          el("button", { class: "btn btn-sm " + (!isAnd ? "btn-indigo" : ""), type: "button", onclick: () => { compMode = "OR"; render(); } }, "OR (Either / Union)")
        );
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        strip.innerHTML = `<span class="u5-c"></span>`;
        renderMath(strip.querySelector(".u5-c"), isAnd ? "-2 < x \\le 5 \\text{ (overlap zone only)}" : "x > -2 \\text{ or } x \\le 5 \\text{ (entire number line)}", false);
        shell.append(stage, ctrl, strip);
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 9. UNIT 6 SVG LAB: Percent-Stretch Double Number Line & Unit Dominoes
  // =========================================================================

  function createUnit6Widget(container, options = {}) {
    let tab = "percent"; // "percent" | "domino"
    let activePreset = 0;
    let pct = 75;
    let baseVal = 80;
    let dominoFlipped = false;
    let dominoMsg = "Click the conversion domino to orient 'mi' in the denominator so it cancels diagonally, then click Cancel Units.";

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "percent"; pct = 75; baseVal = 80;
      } else if (idx === 1) {
        tab = "percent"; pct = 88; baseVal = 100;
      } else {
        tab = "domino"; dominoFlipped = true;
        dominoMsg = "Currently 'mi' sits in BOTH numerators! Click Flip Tile, then click Cancel Units.";
      }
      render();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U6</span> <strong>Percent Double Number Line & Unit Dominoes</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: $60 after 25% off", i: 0 },
        { label: "Preset 2: 20% off + 10% tax", i: 1 },
        { label: "Preset 3: 60 mi/hr → ft/sec", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "percent" ? "U6.S5" : "U6.S3", seed: 6601, mode: "practice", context: "Unit 6 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const stage = el("div", { class: "widget-stage" });

      if (tab === "percent") {
        const dollarVal = ((pct / 100) * baseVal).toFixed(2).replace(/\.00$/, "");
        const barW = 580;
        const fillW = Math.min(barW, (pct / 150) * barW);
        stage.innerHTML = `<svg viewBox="0 0 700 150" role="img" aria-label="Percent-Stretch Double Number Line">
          <rect x="60" y="34" width="${barW}" height="32" rx="6" fill="var(--bg-card)" stroke="var(--svg-axis)" stroke-width="1.6"/>
          <rect x="60" y="34" width="${fillW}" height="32" rx="6" fill="var(--tint-teal)" stroke="var(--accent-teal)" stroke-width="2"/>
          <line x1="60" y1="98" x2="${60 + barW}" y2="98" stroke="var(--svg-axis)" stroke-width="2"/>
          ${[0, 25, 50, 75, 100, 125, 150].map((p) => {
            const x = 60 + (p / 150) * barW;
            return `<line x1="${x}" y1="92" x2="${x}" y2="104" stroke="var(--svg-axis)" stroke-width="1.5"/>
              <text x="${x}" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted)" class="tabular">${p}%</text>
              <text x="${x}" y="24" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-primary)" class="tabular">$${((p / 100) * baseVal).toFixed(0)}</text>`;
          }).join("")}
          <text x="${60 + fillW}" y="55" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-teal)">$${dollarVal} (${pct}%)</text>
        </svg>`;
        const sl = el("input", { type: "range", min: "10", max: "150", step: "5", value: String(pct), "aria-label": "Retained percent" });
        sl.addEventListener("input", () => { pct = Number(sl.value); render(); });
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; align-items:center; gap:0.75rem;" });
        ctrl.append(el("strong", {}, `Multiplier: ${(pct / 100).toFixed(2)}P`), sl);
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        strip.textContent = activePreset === 0
          ? "Reverse-Percent Check: $60 at 75% splits into three $20 chunks (25% each) → 100% is $80 (not $60 + 25% of $60 = $75!)."
          : `At ${pct}% of $${baseVal}, the value is $${dollarVal} (note: 20% off then 10% tax = 1.10 × 0.80 = 0.88, NOT 10% off!).`;
        shell.append(stage, ctrl, strip);
      } else {
        const top2 = dominoFlipped ? "1 mi" : "5280 ft";
        const bot2 = dominoFlipped ? "5280 ft" : "1 mi";
        stage.innerHTML = `<div style="display:flex; align-items:center; justify-content:center; gap:1rem; padding:1rem; flex-wrap:wrap;">
          <div class="prompt-box" style="margin:0; text-align:center;"><strong>60 mi</strong><hr style="margin:0.25rem 0;"><strong>1 hr</strong></div>
          <span style="font-size:1.3rem; font-weight:700;">×</span>
          <div class="prompt-box" style="margin:0; text-align:center; border-color:${dominoFlipped ? "var(--accent-crimson)" : "var(--accent-teal)"};"><strong>${top2}</strong><hr style="margin:0.25rem 0;"><strong>${bot2}</strong></div>
          <span style="font-size:1.3rem; font-weight:700;">×</span>
          <div class="prompt-box" style="margin:0; text-align:center;"><strong>1 hr</strong><hr style="margin:0.25rem 0;"><strong>3600 sec</strong></div>
        </div>`;
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem;" });
        ctrl.append(
          el("button", { class: "btn btn-sm", type: "button", onclick: () => { dominoFlipped = !dominoFlipped; dominoMsg = dominoFlipped ? "Flipped: 'mi' is now on top." : "Flipped: 'mi' is now diagonally opposite in the denominator!"; render(); } }, "Flip Middle Domino"),
          el("button", {
            class: "btn btn-sm btn-primary",
            type: "button",
            onclick: () => {
              dominoMsg = dominoFlipped
                ? "Cannot cancel! Both 'mi' sit in the numerator (mi · mi = mi²). Flip the domino first."
                : "Units canceled diagonally (mi and hr)! Result: (60 × 5280) / 3600 = 88 ft/sec.";
              render();
            }
          }, "Cancel Units")
        );
        shell.append(stage, ctrl, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, dominoMsg));
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 10. UNIT 7 SVG LAB: Exponent Expander, Division Ladder & Radical Extractor
  // =========================================================================

  function createUnit7Widget(container, options = {}) {
    let tab = "expand"; // "expand" | "ladder" | "radical"
    let activePreset = 0;
    let expanded = false;
    let ladderStep = 3; // 3 down to -3
    let radNum = 72;
    let radFactor = 4; // 4 gives 2sqrt(18) amber warning; 36 gives 6sqrt(2) teal

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "expand"; expanded = false;
      } else if (idx === 1) {
        tab = "ladder"; ladderStep = 3;
      } else {
        tab = "radical"; radNum = 72; radFactor = 4;
      }
      render();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U7</span> <strong>Exponent Expander, Division Ladder & Radical Extractor</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: (3x⁴)² Expander", i: 0 },
        { label: "Preset 2: 2³ → 2⁻³ Ladder", i: 1 },
        { label: "Preset 3: √72 Extractor", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "expand" ? "U7.S1" : tab === "ladder" ? "U7.S2" : "U7.S4", seed: 7701, mode: "practice", context: "Unit 7 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const stage = el("div", { class: "widget-stage" });

      if (tab === "expand") {
        stage.innerHTML = expanded
          ? `<div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center; padding:0.9rem;">
              <span class="badge badge-crimson">3</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span>
              <span style="font-weight:700; padding:0 0.3rem;">·</span>
              <span class="badge badge-crimson">3</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span><span class="badge badge-indigo">x</span>
            </div>
            <div class="u7-exp math-display" style="text-align:center;"></div>`
          : `<div class="u7-exp math-display" style="text-align:center; padding:1rem;"></div>`;
        renderMath(stage.querySelector(".u7-exp"), expanded ? "(3 \\cdot 3) \\cdot x^{4+4} = 9x^{8}" : "(3x^{4})^{2}", true);
        const btn = el("button", { class: "btn btn-sm btn-primary no-print", type: "button", style: "margin-top:0.65rem;", onclick: () => { expanded = !expanded; render(); } }, expanded ? "Collapse" : "Expand Into Factors");
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, expanded ? "Notice TWO 3-chips (3 · 3 = 9), fixing the classic (3x⁴)² = 3x⁸ trap!" : "Click Expand to see why both the coefficient 3 and x⁴ get squared.");
        shell.append(stage, btn, strip);
      } else if (tab === "ladder") {
        const rows = [3, 2, 1, 0, -1, -2, -3];
        const valMap = { 3: "8", 2: "4", 1: "2", 0: "1", "-1": "\\frac{1}{2}", "-2": "\\frac{1}{4}", "-3": "\\frac{1}{8}" };
        let html = `<div style="display:grid; grid-template-columns:repeat(7, minmax(0,1fr)); gap:0.4rem; padding:0.5rem;">`;
        rows.forEach((e) => {
          const active = e === ladderStep;
          const visible = e >= ladderStep;
          html += `<div class="prompt-box" style="margin:0; text-align:center; padding:0.5rem; opacity:${visible ? 1 : 0.3}; border-color:${active ? "var(--accent-indigo)" : "var(--border-subtle)"};">
            <div class="u7-l-k-${e + 3}"></div>
            <div class="u7-l-v-${e + 3}" style="margin-top:0.35rem; font-weight:700;"></div>
          </div>`;
        });
        html += `</div>`;
        stage.innerHTML = html;
        rows.forEach((e) => {
          renderMath(stage.querySelector(`.u7-l-k-${e + 3}`), `2^{${e}}`, false);
          renderMath(stage.querySelector(`.u7-l-v-${e + 3}`), valMap[e], false);
        });
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem;" });
        ctrl.append(
          el("button", { class: "btn btn-sm btn-primary", type: "button", disabled: ladderStep <= -3 ? "true" : null, onclick: () => { ladderStep--; render(); } }, "Divide by 2 (Step Down)"),
          el("button", { class: "btn btn-sm", type: "button", onclick: () => { ladderStep = 3; render(); } }, "Reset to 2³")
        );
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, "Each step divides by 2: 2⁰ = 1, and 2⁻³ = 1/8 > 0 (positive reciprocal, NEVER -6 or -8!).");
        shell.append(stage, ctrl, strip);
      } else {
        const k = Math.sqrt(radFactor);
        const rem = radNum / radFactor;
        const fully = global.Engine.MathTypes.Radical.largestSquareFactor(rem) === 1;
        stage.innerHTML = `<div class="u7-rad math-display" style="text-align:center; padding:0.85rem;"></div>`;
        renderMath(stage.querySelector(".u7-rad"), `\\sqrt{${radNum}} = \\sqrt{${radFactor} \\cdot ${rem}} = ${k}\\sqrt{${rem}}`, true);
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.5rem; flex-wrap:wrap;" });
        [4, 9, 36].forEach((sq) => {
          ctrl.append(el("button", { class: "btn btn-sm " + (radFactor === sq ? "btn-indigo" : ""), type: "button", onclick: () => { radFactor = sq; render(); } }, `Extract √${sq} (${Math.sqrt(sq)})`));
        });
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        strip.innerHTML = fully
          ? `<strong style="color:var(--accent-teal);">Fully simplified!</strong> ${rem} has no perfect square factor > 1.`
          : `<strong style="color:var(--accent-amber);">Keep going!</strong> ${rem} still contains a perfect square factor—try extracting the LARGEST square (36).`;
        shell.append(stage, ctrl, strip);
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 11. UNIT 8 SVG LAB: Live Coordinate Plane [-8, 8] & Slope-Triangle Explorer
  // =========================================================================

  function renderPrintCoordGrid(params = {}) {
    const size = params.size || 240;
    const min = -8, max = 8;
    const pad = 20;
    const span = size - pad * 2;
    const toPx = (v) => pad + ((v - min) / (max - min)) * span;
    const toPy = (v) => pad + ((max - v) / (max - min)) * span;

    let lines = "";
    for (let v = min; v <= max; v++) {
      const px = toPx(v);
      const py = toPy(v);
      const isAxis = v === 0;
      const stroke = isAxis ? "var(--svg-axis)" : "var(--svg-grid)";
      const sw = isAxis ? 1.8 : 0.7;
      lines += `<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" stroke="${stroke}" stroke-width="${sw}"/>`;
      lines += `<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" stroke="${stroke}" stroke-width="${sw}"/>`;
      if (v % 4 === 0 && v !== 0) {
        lines += `<text x="${px}" y="${toPy(0) + 12}" text-anchor="middle" font-size="9" fill="var(--text-muted)">${v}</text>`;
        lines += `<text x="${toPx(0) - 10}" y="${py + 3}" text-anchor="middle" font-size="9" fill="var(--text-muted)">${v}</text>`;
      }
    }
    let pts = "";
    if (Array.isArray(params.points)) {
      params.points.forEach((p) => {
        pts += `<circle cx="${toPx(p.x)}" cy="${toPy(p.y)}" r="4" fill="var(--accent-indigo)"/>`;
      });
    }
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Coordinate Plane -8 to 8" style="display:block;">
      <rect width="${size}" height="${size}" fill="var(--bg-card)"/>
      ${lines}
      <text x="${size - 10}" y="${toPy(0) - 4}" font-size="10" font-weight="700" fill="var(--svg-axis)">x</text>
      <text x="${toPx(0) + 5}" y="13" font-size="10" font-weight="700" fill="var(--svg-axis)">y</text>
      ${pts}
    </svg>`;
  }

  function createUnit8Widget(container, options = {}) {
    let activePreset = 0;
    let p1 = { x: -2, y: -1 };
    let p2 = { x: 2, y: 5 };
    let tableDx = 1;

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        p1 = { x: -2, y: -1 }; p2 = { x: 2, y: 5 }; tableDx = 1;
      } else if (idx === 1) {
        p1 = { x: 4, y: -3 }; p2 = { x: 4, y: 5 }; tableDx = 1;
      } else {
        p1 = { x: 0, y: 2 }; p2 = { x: 2, y: 5 }; tableDx = 2;
      }
      render();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U8</span> <strong>Live Coordinate Plane & Slope-Triangle Explorer</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: (-2,-1) to (2,5)", i: 0 },
        { label: "Preset 2: Vertical (Undefined)", i: 1 },
        { label: "Preset 3: Non-Unit Δx = 2", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: "U8.S2", seed: 8801, mode: "practice", context: "Unit 8 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const isVert = dx === 0;
      const isHoriz = dy === 0 && !isVert;
      const mFrac = isVert ? null : new global.Engine.MathTypes.Fraction(dy, dx);
      const bFrac = isVert ? null : global.Engine.MathTypes.Fraction.from(p1.y).sub(mFrac.mul(global.Engine.MathTypes.Fraction.from(p1.x)));

      // Draw [-8, 8] plane with line + rise/run triangle
      const size = 280, pad = 22, span = size - pad * 2;
      const toPx = (v) => pad + ((v + 8) / 16) * span;
      const toPy = (v) => pad + ((8 - v) / 16) * span;

      let grid = "";
      for (let v = -8; v <= 8; v++) {
        const px = toPx(v), py = toPy(v), isAxis = v === 0;
        grid += `<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" stroke="${isAxis ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${isAxis ? 1.8 : 0.7}"/>`;
        grid += `<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" stroke="${isAxis ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${isAxis ? 1.8 : 0.7}"/>`;
      }

      let lineSvg = "";
      if (isVert) {
        lineSvg = `<line x1="${toPx(p1.x)}" y1="${pad}" x2="${toPx(p1.x)}" y2="${size - pad}" stroke="var(--accent-crimson)" stroke-width="2.5"/>`;
      } else {
        const yL = mFrac.toDecimal() * -8 + bFrac.toDecimal();
        const yR = mFrac.toDecimal() * 8 + bFrac.toDecimal();
        lineSvg = `<line x1="${toPx(-8)}" y1="${toPy(yL)}" x2="${toPx(8)}" y2="${toPy(yR)}" stroke="var(--accent-teal)" stroke-width="2.5"/>
          <line x1="${toPx(p1.x)}" y1="${toPy(p1.y)}" x2="${toPx(p2.x)}" y2="${toPy(p1.y)}" stroke="var(--accent-indigo)" stroke-width="2" stroke-dasharray="4 3"/>
          <line x1="${toPx(p2.x)}" y1="${toPy(p1.y)}" x2="${toPx(p2.x)}" y2="${toPy(p2.y)}" stroke="var(--accent-amber)" stroke-width="2" stroke-dasharray="4 3"/>`;
      }

      const stage = el("div", { class: "widget-stage" });
      stage.innerHTML = `<div class="grid-2" style="align-items:center;">
        <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Live Coordinate Plane and Slope Triangle">
          <rect width="${size}" height="${size}" fill="var(--bg-card)"/>
          ${grid}
          ${lineSvg}
          <circle cx="${toPx(p1.x)}" cy="${toPy(p1.y)}" r="6" fill="var(--accent-indigo)"/>
          <circle cx="${toPx(p2.x)}" cy="${toPy(p2.y)}" r="6" fill="var(--accent-amber)"/>
        </svg>
        <div>
          <div class="u8-slope" style="margin-bottom:0.65rem;"></div>
          <div class="u8-eq" style="margin-bottom:0.65rem;"></div>
          <div class="no-print" style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-bottom:0.6rem;">
            <button id="u8-p1-x" class="btn btn-sm" type="button">Move P₁ x (${p1.x})</button>
            <button id="u8-p2-y" class="btn btn-sm" type="button">Move P₂ y (${p2.y})</button>
            <button id="u8-dx" class="btn btn-sm" type="button">Table Δx = ${tableDx}</button>
          </div>
          <div id="u8-table" class="tabular" style="font-size:0.85rem;"></div>
        </div>
      </div>`;

      const slopeTex = isVert
        ? `m = \\frac{${p2.y} - (${p1.y})}{${p2.x} - (${p1.x})} = \\frac{${dy}}{0} = \\text{Undefined}`
        : `m = \\frac{${p2.y} - (${p1.y})}{${p2.x} - (${p1.x})} = \\frac{${dy}}{${dx}} = ${mFrac.toLatex()}`;
      const eqTex = isVert
        ? `x = ${p1.x}`
        : isHoriz
        ? `y = ${p1.y}`
        : `y = ${new global.Engine.MathTypes.LinearExpr(new Map([["x", mFrac]]), bFrac).toLatex()}`;

      renderMath(stage.querySelector(".u8-slope"), slopeTex, false);
      renderMath(stage.querySelector(".u8-eq"), eqTex, false);

      if (!isVert) {
        const xs = [0, tableDx, 2 * tableDx, 3 * tableDx];
        const rows = xs.map((x) => {
          const y = mFrac.mul(global.Engine.MathTypes.Fraction.from(x)).add(bFrac);
          return `(${x}, ${y.toCanonical()})`;
        }).join(" &nbsp;|&nbsp; ");
        stage.querySelector("#u8-table").innerHTML = `<strong>Linked Table (Δx = ${tableDx}):</strong> ${rows}`;
      } else {
        stage.querySelector("#u8-table").innerHTML = `<strong>Vertical Line:</strong> x is always ${p1.x} (slope is Undefined).`;
      }

      stage.querySelector("#u8-p1-x").addEventListener("click", () => { p1.x = p1.x >= 4 ? -4 : p1.x + 1; activePreset = -1; render(); });
      stage.querySelector("#u8-p2-y").addEventListener("click", () => { p2.y = p2.y >= 6 ? -4 : p2.y + 1; activePreset = -1; render(); });
      stage.querySelector("#u8-dx").addEventListener("click", () => { tableDx = tableDx === 3 ? 1 : tableDx + 1; render(); });

      shell.append(stage, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, `P₁(${p1.x}, ${p1.y}) to P₂(${p2.x}, ${p2.y}) — rise Δy = ${dy}, run Δx = ${dx}.`));
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // =========================================================================
  // 12. UNIT 9 SVG LAB: Formula-Slot Geometry Proof & Outlier Balance Beam
  // =========================================================================

  function createUnit9Widget(container, options = {}) {
    let tab = "pyth"; // "pyth" | "circle" | "beam"
    let activePreset = 0;
    let missingLeg = true;
    let giveDiam = true;
    let outlierVal = 98;
    let sortedView = false;

    const shell = el("section", { class: "widget-shell" });

    function loadPreset(idx) {
      activePreset = idx;
      if (idx === 0) {
        tab = "pyth"; missingLeg = true;
      } else if (idx === 1) {
        tab = "circle"; giveDiam = true;
      } else {
        tab = "beam"; outlierVal = 98; sortedView = false;
      }
      render();
    }

    function render() {
      shell.innerHTML = "";
      const header = el("div", { class: "widget-header" });
      header.innerHTML = `<div><span class="badge badge-indigo">U9</span> <strong>Formula-Slot Geometry Proof & Outlier Balance Beam</strong></div>`;
      const pBar = el("div", { class: "preset-bar no-print" });
      [
        { label: "Preset 1: 5-?-13 Missing Leg", i: 0 },
        { label: "Preset 2: Circle d = 10", i: 1 },
        { label: "Preset 3: Outlier Balance Beam", i: 2 }
      ].forEach((p) => {
        pBar.append(el("button", { class: "preset-pill" + (activePreset === p.i ? " active" : ""), type: "button", onclick: () => loadPreset(p.i) }, p.label));
      });
      pBar.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => options.onPin && options.onPin({ skill: tab === "pyth" ? "U9.S4" : tab === "circle" ? "U9.S2" : "U9.S5", seed: 9901, mode: "practice", context: "Unit 9 SVG Lab" })
      }));
      header.append(pBar);
      shell.append(header);

      const stage = el("div", { class: "widget-stage" });

      if (tab === "pyth") {
        stage.innerHTML = `<svg viewBox="0 0 700 190" role="img" aria-label="Right Triangle Hypotenuse Slot Proof">
          <polygon points="150,155 370,155 150,45" fill="var(--tint-teal)" stroke="var(--svg-axis)" stroke-width="2.2"/>
          <rect x="150" y="139" width="16" height="16" fill="none" stroke="var(--accent-crimson)" stroke-width="2"/>
          <line x1="168" y1="138" x2="250" y2="104" stroke="var(--accent-crimson)" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="128" y="105" text-anchor="end" font-size="14" font-weight="700" fill="var(--text-primary)">a = 5</text>
          <text x="260" y="176" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent-indigo)">${missingLeg ? "b = ?" : "b = 12"}</text>
          <text x="285" y="90" font-size="14" font-weight="700" fill="var(--accent-crimson)">${missingLeg ? "c = 13 (Hypotenuse)" : "c = ? (Hypotenuse)"}</text>
          <text x="450" y="75" font-size="13" font-weight="700" fill="var(--accent-crimson)">90° corner always points</text>
          <text x="450" y="95" font-size="13" font-weight="700" fill="var(--accent-crimson)">straight at hypotenuse c!</text>
        </svg>`;
        const btn = el("button", { class: "btn btn-sm no-print", type: "button", style: "margin-top:0.6rem;", onclick: () => { missingLeg = !missingLeg; render(); } }, missingLeg ? "Switch to Find Hypotenuse" : "Switch to Missing-Leg Mode");
        const strip = el("div", { class: "widget-prompt-strip", "aria-live": "polite" });
        strip.innerHTML = `<span class="u9-p"></span>`;
        renderMath(strip.querySelector(".u9-p"), missingLeg ? "5^{2} + b^{2} = 13^{2} \\implies b^{2} = 169 - 25 = 144 \\implies b = 12" : "5^{2} + 12^{2} = c^{2} \\implies c^{2} = 169 \\implies c = 13", false);
        shell.append(stage, btn, strip);
      } else if (tab === "circle") {
        stage.innerHTML = `<svg viewBox="0 0 700 180" role="img" aria-label="Circle Diameter vs Radius Slot Highlighter">
          <circle cx="200" cy="90" r="68" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2.2"/>
          ${giveDiam
            ? `<line x1="132" y1="90" x2="268" y2="90" stroke="var(--accent-crimson)" stroke-width="3"/>
               <text x="200" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-crimson)">d = 10 → r = 5 + 5</text>`
            : `<line x1="200" y1="90" x2="268" y2="90" stroke="var(--accent-teal)" stroke-width="3"/>
               <text x="234" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-teal)">r = 5</text>`
          }
          <circle cx="200" cy="90" r="4" fill="var(--svg-axis)"/>
          <text x="340" y="80" font-size="14" font-weight="700" fill="var(--text-primary)">Exact Area: A = π(5)² = 25π</text>
          <text x="340" y="106" font-size="13" fill="var(--text-muted)">Trap avoided: d²π = 100π is 4× too big!</text>
        </svg>`;
        const btn = el("button", { class: "btn btn-sm no-print", type: "button", style: "margin-top:0.6rem;", onclick: () => { giveDiam = !giveDiam; render(); } }, giveDiam ? "Show Radius (r = 5)" : "Show Given Diameter (d = 10)");
        shell.append(stage, btn, el("div", { class: "widget-prompt-strip", "aria-live": "polite" }, "Always halve diameter d to find radius r before plugging into A = πr²."));
      } else {
        const raw = [76, 82, 85, 77, outlierVal];
        const sorted = raw.slice().sort((a, b) => a - b);
        const mean = raw.reduce((s, v) => s + v, 0) / raw.length;
        const median = sorted[2];
        const toX = (v) => 40 + (v / 100) * 620;
        stage.innerHTML = `<svg viewBox="0 0 700 150" role="img" aria-label="Mean and Median Outlier Balance Beam">
          <line x1="40" y1="88" x2="660" y2="88" stroke="var(--svg-axis)" stroke-width="3"/>
          <polygon points="${toX(mean)},88 ${toX(mean) - 10},114 ${toX(mean) + 10},114" fill="var(--accent-amber)"/>
          <text x="${toX(mean)}" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-amber)" class="tabular">Mean = ${mean.toFixed(1)}</text>
          <line x1="${toX(median)}" y1="40" x2="${toX(median)}" y2="88" stroke="var(--accent-indigo)" stroke-width="2.5"/>
          <text x="${toX(median)}" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-indigo)" class="tabular">Median = ${median}</text>
          ${raw.map((v, i) => `<circle cx="${toX(v)}" cy="78" r="7" fill="${i === 4 ? "var(--accent-crimson)" : "var(--accent-teal)"}"/>`).join("")}
        </svg>`;
        const sl = el("input", { type: "range", min: "10", max: "100", value: String(outlierVal), "aria-label": "Outlier score" });
        sl.addEventListener("input", () => { outlierVal = Number(sl.value); render(); });
        const ctrl = el("div", { class: "no-print", style: "margin-top:0.65rem; display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;" });
        ctrl.append(
          el("strong", { class: "tabular" }, `5th Score (Outlier): ${outlierVal}`),
          sl,
          el("button", { class: "btn btn-sm", type: "button", onclick: () => { sortedView = !sortedView; render(); } }, sortedView ? "Show Raw Unsorted List" : "Sort Data")
        );
        const disp = sortedView ? sorted.join(", ") : raw.join(", ");
        shell.append(stage, ctrl, el("div", { class: "widget-prompt-strip tabular", "aria-live": "polite" }, `Data (${sortedView ? "Sorted" : "Unsorted"}): {${disp}} — Drag the outlier down to 20 and watch the Mean drop while Median stays anchored!`));
      }
    }

    loadPreset(0);
    container.append(shell);
    return { loadPreset, reset: () => loadPreset(activePreset), undo: () => {}, destroy: () => { container.innerHTML = ""; } };
  }

  // Register All 10 Unit SVG Labs (U0–U9)
  registry.set("U0", createUnit0Widget);
  registry.set("U1", createUnit1Widget);
  registry.set("U2", createUnit2Widget);
  registry.set("U3", createUnit3Widget);
  registry.set("U4", createUnit4Widget);
  registry.set("U5", createUnit5Widget);
  registry.set("U6", createUnit6Widget);
  registry.set("U7", createUnit7Widget);
  registry.set("U8", createUnit8Widget);
  registry.set("U9", createUnit9Widget);

  const Widgets = {
    register(id, factoryFn) {
      registry.set(id, factoryFn);
    },
    mount(id, containerEl, options = {}) {
      const fn = registry.get(id);
      if (!fn) return null;
      return fn(containerEl, options);
    },
    renderMath,
    renderRichText,
    rawInputToLatex,
    renderPrintCoordGrid,
    renderProblemSvg,
    mountWorkedExample,
    mountErrorDebugger,
    mountWordScaffold,
    mountInlineCheck,
    mountContrastCard
  };

  if (typeof global !== "undefined") global.Widgets = Widgets;
  if (typeof module !== "undefined" && module.exports) module.exports = Widgets;
})(typeof window !== "undefined" ? window : globalThis);
