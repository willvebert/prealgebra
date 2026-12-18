/**
 * arith-drill.js — Arithmetic Drills component (shared by index.html and drill.html)
 * Four operations + negative toggles. Uses Engine.generateArithmeticDrill, Widgets.renderMath, Sync.
 * Usage: ArithDrill.mount(containerEl, { device: "Desktop" | "Phone", keypad: boolean }) -> { destroy() }
 */
(function (global) {
  "use strict";

  const SETTINGS_KEY = "pa_arith_settings_v1";
  const LOG_EVERY = 10;
  const DAILY_GOAL = 10; // problems needed to check off today's arithmetic step
  const OP_LABELS = { add: "+ Add", sub: "− Subtract", mul: "× Multiply", div: "÷ Divide" };
  const RANGES = [
    { value: 12, label: "Small (up to 12)" },
    { value: 20, label: "Medium (up to 20)" },
    { value: 50, label: "Large (up to 50)" },
    { value: 100, label: "Extra large (up to 100)" }
  ];

  function defaultSettings() {
    return { operations: ["add", "sub", "mul", "div"], negOperands: false, negResults: false, maxRange: 20, sprint: false };
  }

  function loadSettings() {
    const d = defaultSettings();
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (!raw || typeof raw !== "object") return d;
      const ops = Array.isArray(raw.operations) ? raw.operations.filter((o) => OP_LABELS[o]) : d.operations;
      return {
        operations: ops.length ? ops : d.operations,
        negOperands: Boolean(raw.negOperands),
        negResults: Boolean(raw.negResults),
        maxRange: RANGES.some((r) => r.value === raw.maxRange) ? raw.maxRange : d.maxRange,
        sprint: Boolean(raw.sprint)
      };
    } catch (_) {
      return d;
    }
  }

  function saveSettings(s) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (_) {}
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function mount(container, opts) {
    const device = (opts && opts.device) || "Desktop";
    const useKeypad = Boolean(opts && opts.keypad);
    const settings = loadSettings();
    const st = {
      problem: null,
      input: "",
      attempts: 0,
      correct: 0,
      streak: 0,
      best: 0,
      unlogged: 0,
      unloggedCorrect: 0,
      answered: false,
      sprintLeft: 60,
      sprintTimer: null,
      sprintRunning: false,
      milestoneHit: false
    };
    let destroyed = false;

    container.innerHTML = "";
    const root = el("div", "arith-root");
    container.append(root);

    // ---- Settings panel ----
    const panel = el("div", "card arith-settings");
    const title = el("div", "arith-title", "Arithmetic Drills");
    panel.append(title);

    const opRow = el("div", "arith-chip-row");
    opRow.setAttribute("role", "group");
    opRow.setAttribute("aria-label", "Operations");
    const opBtns = {};
    Object.keys(OP_LABELS).forEach((op) => {
      const b = el("button", "arith-chip", OP_LABELS[op]);
      b.type = "button";
      b.setAttribute("aria-pressed", String(settings.operations.includes(op)));
      b.addEventListener("click", () => {
        const on = settings.operations.includes(op);
        if (on && settings.operations.length === 1) {
          setMsg("Keep at least one operation selected.");
          return;
        }
        settings.operations = on ? settings.operations.filter((o) => o !== op) : settings.operations.concat(op);
        b.setAttribute("aria-pressed", String(!on));
        onSettingsChanged();
      });
      opBtns[op] = b;
      opRow.append(b);
    });
    panel.append(opRow);

    const toggleRow = el("div", "arith-toggle-row");
    function makeToggle(label, key, help) {
      const wrap = el("label", "arith-toggle");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(settings[key]);
      cb.addEventListener("change", () => {
        settings[key] = cb.checked;
        onSettingsChanged();
      });
      const txt = el("span", "arith-toggle-text");
      txt.append(el("strong", "", label), el("span", "muted arith-help", help));
      wrap.append(cb, txt);
      return wrap;
    }
    toggleRow.append(
      makeToggle("Negative numbers", "negOperands", "Use negatives in the problems"),
      makeToggle("Negative answers", "negResults", "Allow answers below zero")
    );
    panel.append(toggleRow);

    const lowRow = el("div", "arith-low-row");
    const rangeSel = el("select", "input input-text arith-range");
    rangeSel.setAttribute("aria-label", "Number size");
    RANGES.forEach((r) => {
      const o = el("option", "", r.label);
      o.value = String(r.value);
      if (r.value === settings.maxRange) o.selected = true;
      rangeSel.append(o);
    });
    rangeSel.addEventListener("change", () => {
      settings.maxRange = Number(rangeSel.value);
      onSettingsChanged();
    });
    const sprintBtn = el("button", "btn btn-sm btn-indigo", "60s Sprint");
    sprintBtn.type = "button";
    const resetBtn = el("button", "btn btn-sm", "Reset Score");
    resetBtn.type = "button";
    lowRow.append(rangeSel, sprintBtn, resetBtn);
    panel.append(lowRow);
    root.append(panel);

    // ---- Stats ----
    const stats = el("div", "arith-stats");
    const scoreBadge = el("span", "badge badge-teal tabular");
    const streakBadge = el("span", "badge tabular");
    const bestBadge = el("span", "badge tabular");
    const timerBadge = el("span", "badge badge-indigo tabular hidden");
    stats.append(scoreBadge, streakBadge, bestBadge, timerBadge);
    root.append(stats);

    // ---- Problem card ----
    const card = el("div", "card arith-card");
    const promptMath = el("div", "prompt-math arith-prompt");
    promptMath.setAttribute("aria-live", "polite");
    card.append(promptMath);

    let inputEl = null;
    let display = null;
    if (useKeypad) {
      display = el("div", "drill-display-field arith-display");
      display.setAttribute("role", "textbox");
      display.setAttribute("aria-readonly", "true");
      display.setAttribute("aria-label", "Answer");
      card.append(display);
    } else {
      const row = el("div", "answer-row");
      inputEl = document.createElement("input");
      inputEl.type = "text";
      inputEl.inputMode = "text";
      inputEl.autocomplete = "off";
      inputEl.className = "input arith-input";
      inputEl.placeholder = "Your answer (use - for negatives)";
      inputEl.setAttribute("aria-label", "Answer");
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitOrNext();
        }
      });
      const check = el("button", "btn btn-primary", "Check");
      check.type = "button";
      check.addEventListener("click", submitOrNext);
      row.append(inputEl, check);
      card.append(row);
    }
    const msg = el("div", "arith-msg");
    msg.setAttribute("aria-live", "polite");
    card.append(msg);
    root.append(card);

    // ---- Keypad (mobile) ----
    let keypad = null;
    let checkKey = null;
    if (useKeypad) {
      keypad = el("div", "arith-keypad");
      const keys = ["7", "8", "9", "⌫", "4", "5", "6", "±", "1", "2", "3", "Skip", "0", "Clear", "Check"];
      keys.forEach((k) => {
        const b = el("button", "kp-btn", k);
        b.type = "button";
        if (k === "Check") {
          b.className = "kp-btn kp-btn-submit";
          b.style.gridColumn = "span 2";
          checkKey = b;
        } else if (k === "Clear" || k === "Skip") {
          b.style.fontSize = "0.85rem";
        }
        b.addEventListener("click", () => {
          if (st.answered && k !== "Check" && k !== "Skip") return;
          if (k === "⌫") st.input = st.input.slice(0, -1);
          else if (k === "Clear") st.input = "";
          else if (k === "±") st.input = st.input.startsWith("-") ? st.input.slice(1) : "-" + st.input;
          else if (k === "Skip") { skip(); return; }
          else if (k === "Check") { submitOrNext(); return; }
          else if (st.input.length < 8) st.input += k;
          updateDisplay();
        });
        keypad.append(b);
      });
      root.append(keypad);
    }

    const keyHandler = (e) => {
      if (destroyed || !useKeypad) return;
      if (e.target && (e.target.tagName === "SELECT" || e.target.tagName === "INPUT")) return;
      if (e.key === "Enter") { e.preventDefault(); submitOrNext(); }
      else if (e.key === "Backspace") { e.preventDefault(); if (!st.answered) { st.input = st.input.slice(0, -1); updateDisplay(); } }
      else if (/^[0-9]$/.test(e.key) && !st.answered && st.input.length < 8) { st.input += e.key; updateDisplay(); }
      else if (e.key === "-" && !st.answered && !st.input) { st.input = "-"; updateDisplay(); }
    };
    document.addEventListener("keydown", keyHandler);

    // ---- Logic ----
    function setMsg(text, kind) {
      msg.textContent = text || "";
      msg.className = "arith-msg" + (kind ? " feedback feedback-" + kind : "");
    }

    function getInput() {
      return useKeypad ? st.input : inputEl.value;
    }

    function updateDisplay() {
      if (!display) return;
      display.textContent = st.input || "Enter answer…";
      display.classList.toggle("muted", !st.input);
    }

    function updateStats() {
      scoreBadge.textContent = `Score: ${st.correct}/${st.attempts}`;
      streakBadge.textContent = `Streak ${st.streak}`;
      bestBadge.textContent = `Best ${st.best}`;
      timerBadge.textContent = `${st.sprintLeft}s`;
    }

    function nextProblem() {
      st.problem = Engine.generateArithmeticDrill({
        operations: settings.operations,
        negOperands: settings.negOperands,
        negResults: settings.negResults,
        maxRange: settings.maxRange,
        seed: Date.now() + ":" + st.attempts + ":" + Math.floor(Math.random() * 1e9)
      });
      st.input = "";
      st.answered = false;
      if (inputEl) { inputEl.value = ""; inputEl.disabled = false; }
      if (checkKey) checkKey.textContent = "Check";
      setMsg("");
      Widgets.renderMath(promptMath, st.problem.promptLatex + " = ?", true);
      updateDisplay();
      updateStats();
      if (inputEl && !st.sprintRunning) inputEl.focus({ preventScroll: true });
      else if (inputEl) inputEl.focus({ preventScroll: true });
    }

    function flushLog() {
      if (st.unlogged <= 0) return;
      if (typeof Sync.enqueue === "function") {
        Sync.enqueue({
          device,
          eventType: "Drill",
          subSkill: "Arithmetic",
          reps: st.unlogged,
          accuracy: Number((st.unloggedCorrect / st.unlogged).toFixed(2)),
          topMisconception: ""
        });
      }
      try {
        const prof = Sync.getProfile();
        const d = new Date();
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (prof && Array.isArray(prof.activeDays) && !prof.activeDays.includes(iso)) {
          prof.activeDays.push(iso);
          prof.activeDays.sort();
          Sync.saveProfile(prof);
        }
      } catch (_) {}
      st.unlogged = 0;
      st.unloggedCorrect = 0;
    }

    function markDailyDone() {
      try {
        const prof = Sync.getProfile();
        if (prof && prof.dailySession && !prof.dailySession.arithDone) {
          prof.dailySession.arithDone = true;
          Sync.saveProfile(prof);
          showGoalToast();
        }
      } catch (_) {}
      if (opts && typeof opts.onMilestone === "function") opts.onMilestone();
    }

    function showGoalToast() {
      const t = document.getElementById("toast");
      if (!t) return;
      t.textContent = "Daily arithmetic drill complete!";
      t.classList.remove("hidden");
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.add("hidden"), 2600);
    }

    function record(ok) {
      st.attempts++;
      st.unlogged++;
      if (ok) {
        st.correct++;
        st.unloggedCorrect++;
        st.streak++;
        if (st.streak > st.best) st.best = st.streak;
      } else {
        st.streak = 0;
      }
      if (st.unlogged >= LOG_EVERY) flushLog();
      if (!st.milestoneHit && st.attempts >= DAILY_GOAL) {
        st.milestoneHit = true;
        markDailyDone();
      }
      updateStats();
    }

    function submitOrNext() {
      if (destroyed) return;
      if (st.answered) { nextProblem(); return; }
      const val = getInput().trim();
      if (!val) { setMsg("Type an answer first."); return; }
      const res = Engine.grade(st.problem, val);
      if (res.status === "invalid") { setMsg(res.feedback, "incorrect"); return; }
      if (res.status === "correct") {
        record(true);
        st.answered = true;
        setMsg("Correct!", "correct");
        if (st.sprintRunning) { nextProblem(); return; }
        setTimeout(() => { if (!destroyed && st.answered && st.problem) nextProblem(); }, 650);
        if (checkKey) checkKey.textContent = "Next";
      } else {
        record(false);
        st.answered = true;
        const lines = [res.feedback || "Not quite."];
        lines.push(`Answer: ${st.problem.answer.canonical}`);
        setMsg(lines.join("  "), "incorrect");
        if (inputEl) inputEl.disabled = true;
        if (checkKey) checkKey.textContent = "Next";
        if (st.sprintRunning) setTimeout(() => { if (!destroyed && st.answered) nextProblem(); }, 900);
      }
    }

    function skip() {
      if (!st.answered) record(false);
      nextProblem();
    }

    function stopSprint(completed) {
      clearInterval(st.sprintTimer);
      st.sprintTimer = null;
      const was = st.sprintRunning;
      st.sprintRunning = false;
      sprintBtn.textContent = "60s Sprint";
      timerBadge.classList.add("hidden");
      if (was && completed) {
        flushLog();
        setMsg(`Sprint finished! ${st.correct} correct out of ${st.attempts}.`, "correct");
        st.answered = true;
        if (inputEl) inputEl.disabled = true;
      }
    }

    function startSprint() {
      resetScore();
      st.sprintRunning = true;
      st.sprintLeft = 60;
      sprintBtn.textContent = "Stop Sprint";
      timerBadge.classList.remove("hidden");
      updateStats();
      nextProblem();
      st.sprintTimer = setInterval(() => {
        st.sprintLeft--;
        updateStats();
        if (st.sprintLeft <= 0) stopSprint(true);
      }, 1000);
    }

    function resetScore() {
      flushLog();
      st.attempts = 0; st.correct = 0; st.streak = 0; st.best = 0;
      updateStats();
    }

    function onSettingsChanged() {
      saveSettings(settings);
      if (st.sprintRunning) stopSprint(false);
      flushLog();
      nextProblem();
    }

    sprintBtn.addEventListener("click", () => (st.sprintRunning ? stopSprint(false) : startSprint()));
    resetBtn.addEventListener("click", () => { if (st.sprintRunning) stopSprint(false); resetScore(); nextProblem(); });

    nextProblem();

    return {
      destroy() {
        destroyed = true;
        clearInterval(st.sprintTimer);
        document.removeEventListener("keydown", keyHandler);
        flushLog();
        container.innerHTML = "";
      },
      flush: flushLog
    };
  }

  global.ArithDrill = { mount };
})(typeof window !== "undefined" ? window : globalThis);
