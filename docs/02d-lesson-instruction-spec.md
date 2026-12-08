# Self-Study Lesson Instruction Specification (`02d-lesson-instruction-spec.md`)

**Target Deliverables:** Modular lesson data files (`lessons-u0-u2.js`, `lessons-u3-u5.js`, `lessons-u6-u9.js` + `lessons-data.js` registry), Lesson Renderer in `index.html`, Lesson Card & Typography Styles in `styles.css`, `service-worker.js` precache update, and `test-lessons.js` automated quality gate.  
**Design Standard:** All-in-one, genuinely self-teaching Prealgebra instruction for two homeschooled high school sisters studying independently without a live tutor beside them. Written in calm, mature, direct plain English — zero elementary busywork, zero classroom jargon (*"Period," "Remediation," "Teacher Mode"*), and **zero 2-sentence stubs**.  
**Cross-Spec Alignment:** Locked to the canonical 51-skill `SKILL_ORDER` in `03-math-engine-and-generators.md` and `04-sync-and-deployment-spec.md`, the misconception matrices in `02a`/`02b`, the 20 Guided Micro-Labs (`U0.M1`–`U9.M3`) and 5 reusable components in `02c-interactive-widgets-spec.md`, and the light-default / dark-mode CSS token and `max-width: 68ch` standards in `05-ui-ux-and-build-handoff.md`.

---

## 1. Core Pedagogical Mandate (Anti-Stubbing Standard)

Earlier notes calling for *"concise lessons"* caused generated lessons to collapse into 1–2 sentence summaries. Because this app is the **primary instructional textbook**, every one of the **51 sub-skills** must stand completely on its own:

1. **Teach Both *Why* and *How*:** Never hand a student a bare formula without explaining *why* it works using a concrete numeric check first, followed by a clear, numbered paper-and-pencil playbook.
2. **Concrete Before Abstract:** Introduce every rule with friendly, no-calculator numbers before introducing variables or edge cases.
3. **Human Voice ("Calm Tutor Beside You"):** Write in direct second person (*"you"*). Keep paragraphs short (2–4 sentences max) and scannable on wide monitors (`max-width: 68ch`). Avoid dry textbook prose and avoid patronizing childish metaphors.
4. **Proactive Error Inoculation:** Every sub-skill explicitly names the exact misconception students fall for (pulled from `02a`/`02b`) in a side-by-side **Wrong vs. Right** card *before* independent practice begins, backed by a 1-line numeric proof.
5. **Zero Unrendered Math:** Every mathematical expression inside prose uses inline `$...$` delimiters parsed through a shared synchronous KaTeX text renderer (`renderRichText(targetEl, text)`), and every display formula or worked-example line uses explicit `latex` strings rendered synchronously via `katex.render()`. Never leave raw `$...$` or LaTeX backslashes visible in the DOM.

### Hard Minimum Depth Floor (Per Sub-Skill — All 51 Skills)
Every entry in `window.LessonsData[skillId]` must satisfy these quantitative minimums (verified automatically by `test-lessons.js`):
- **`whyItMatters`:** 2–4 sentences (>= 35 words).
- **`intuition`:** 3–5 sentences (>= 55 words) containing at least one concrete numeric illustration.
- **`keyRule`:** Non-empty `label`, `latex`, and plain-English `summary`.
- **`steps`:** 3–5 numbered playbook steps, each with a concise `title` and 1–2 sentence `body`.
- **`visualAnchor`:** Either a valid `microLabId` (`U0.M1`–`U9.M3`) **or** a populated `contrastCard` (`Numbers vs. Letters` / paired contrast). No lesson may be text-only.
- **`examples`:** Minimum **2 worked examples** (3 on core bottleneck skills):
  - **Example 1 (`mode: "annotated"`):** Clean walk-through with a plain-English `note` explaining *why* on every single step.
  - **Example 2+ (`mode: "predict"`):** Interactive `worked-example` component (`02c` Component A) pausing right before the primary trap with a 2-option decision and numeric counterexample.
- **`traps`:** Minimum **1–2 Wrong vs. Right cards** (`wrongLatex`, `rightLatex`, `whyWrong`, `numericProof`).
- **`errorDebugger`:** Required on all **18 high-trap bottleneck sub-skills** (`02c` Component B).
- **`wordScaffold`:** Enabled on all **11 desktop word-problem sub-skills** (`02c` Component C).
- **`inlineCheck`:** Mounted automatically at the bottom of all 51 lessons (2–3 live `engine.js` problems via `02c` Component D with 3-tier hints, twin replacement, **Pin for Check-In**, and **Need a quick refresher?**).
- **`refresherCard`:** Compact 3–4 bullet mini-card + worked example used inside the dismissible prerequisite refresher drawer.

---

## 2. The 7-Part Self-Study Lesson Page Flow (`index.html` & `styles.css`)

Every sub-skill view in `index.html` renders the exact same predictable 7-part vertical flow so students build a calm reading rhythm from Unit 0 through Unit 9:

| Section | Student-Facing Heading | Content & Component Mounted | Visual Treatment (`styles.css`) |
| :--- | :--- | :--- | :--- |
| **1. Intro** | *(Sub-Skill Title + Unit Pill + Pin Button)* | `whyItMatters` paragraph + optional `prereqLinks` strip (*"Uses skills from..."*) | Clean header, `max-width: 68ch`, `1rem` body copy, `line-height: 1.65`. |
| **2. Concept & Playbook** | **How It Works** | `intuition` paragraph → highlighted **Key Rule Box** (`keyRule`) → numbered **Step-by-Step Playbook** (`steps[]`) | Rule box tinted `--tint-indigo` with left accent border `--accent-indigo`; playbook uses numbered circular step badges. |
| **3. Visual Anchor** | **See It in Action** | Mounts `Widgets.mount(lesson.microLabId, ...)` **or** `Widgets.mount("contrast-card", ..., lesson.contrastCard)` | Full workspace width (up to `760px`) for crisp SVG legibility; `.no-print` on interactive controls. |
| **4. Worked Examples** | **Walk-Through Examples** | Renders Example 1 (`annotated` two-column math + plain-English *Why* rail) + Examples 2–3 (`Widgets.mount("worked-example", ...)`) | Distinct cards with `break-inside: avoid` for clean printing; Example 1 stays expanded; Predict examples reveal step-by-step. |
| **5. Common Traps** | **Don't Fall for This** | 1–2 side-by-side **Wrong** (Crimson tint + `✕` badge) vs. **Right** (Teal tint + `✓` badge) cards + **Quick Proof** strip | 2-column responsive grid (stacks cleanly below `768px`), semantic color paired with text/icon labels (never color alone). |
| **6. Error Debugger** *(Conditional)* | **Find the Mistake** | Mounts `Widgets.mount("error-debugger", ..., lesson.errorDebugger)` on the 18 high-trap skills | Standardized Component B shell with **Test with a Number** verification. |
| **7. Guided Check & Practice Handoff** | **Try a Few Yourself** | Mounts `Widgets.mount("inline-check", ..., { skillId })` (and `word-scaffold` on word-problem skills), followed by primary **"Start Mastery Practice →"** CTA button | Keeps student inside the lesson until confident, then launches Practice Mode (5-streak / 85% mastery target). |

### Renderer Helper Contract (`index.html`)
```javascript
// Renders mixed plain text + inline $...$ KaTeX synchronously without innerHTML XSS risks
function renderRichText(targetEl, text) {
  targetEl.textContent = "";
  const parts = String(text).split(/(\$[^$]+\$)/g);
  for (const part of parts) {
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const span = document.createElement("span");
      span.className = "math-inline";
      katex.render(part.slice(1, -1), span, { throwOnError: false, displayMode: false });
      targetEl.appendChild(span);
    } else if (part) {
      targetEl.appendChild(document.createTextNode(part));
    }
  }
}
```
- **Print Rule (`@media print`):** Static sections (Intro, Concept & Playbook, Annotated Example 1, and Common Traps) print cleanly in pure `#000000` ink on `#ffffff` paper with `break-inside: avoid`, so a sister can even print a lesson as a study sheet if desired. Interactive micro-lab buttons, `inline-check`, and Pin icons carry `.no-print`.

---

## 3. Canonical `window.LessonsData` Schema

Each modular file appends entries to `window.LessonsData` (initialized in `lessons-data.js`):

```javascript
window.LessonsData = window.LessonsData || {};

// Schema for every skillId in Engine.SKILL_ORDER (51 total)
window.LessonsData["U3.S3"] = {
  id: "U3.S3",
  unit: 3,
  title: "Distributing Numbers and Negatives",
  estimatedMinutes: 12,
  prereqs: ["U1.S3", "U3.S2"],          // Shown as clickable quick-refresher chips

  // Section 1: 2–4 plain-English sentences (>= 35 words)
  whyItMatters: "...",

  // Section 2: 3–5 sentences explaining WHY + numeric example (>= 55 words)
  intuition: "...",
  keyRule: {
    label: "The Distributive Property",
    latex: "a(b + c) = ab + ac",
    summary: "Multiply the outside term (including its + or - sign) by EVERY term inside the parentheses."
  },
  steps: [
    { title: "Check for a STOP wall", body: "..." },
    { title: "Grab the outside sign", body: "..." },
    { title: "Multiply every inside term", body: "..." },
    { title: "Combine like terms", body: "..." }
  ],

  // Section 3: Provide microLabId OR contrastCard (or both where helpful)
  microLabId: "U3.M2",                  // Must match a registered lab in widgets.js, or null
  contrastCard: null,                   // Optional Component E payload { title, leftTitle, rightTitle, steps: [{ leftLatex, rightLatex, note }] }

  // Section 4: Minimum 2 examples (Example 1 = annotated, Examples 2–3 = predict)
  examples: [
    {
      id: "u3s3-ex1",
      mode: "annotated",
      label: "Example 1 — Clean Walk-Through",
      promptText: "Simplify the expression:",
      promptLatex: "-3(2x - 5)",
      steps: [
        { latex: "-3(2x) + (-3)(-5)", note: "Multiply -3 into BOTH terms inside the parentheses. Keep the minus sign attached to 5." },
        { latex: "-6x + 15",           note: "A negative times a positive is negative (-6x); a negative times a negative is positive (+15)." }
      ]
    },
    {
      id: "u3s3-ex2",
      mode: "predict",                  // Mounted via Widgets.mount("worked-example", ...)
      label: "Example 2 — Watch the Preceding Number",
      promptText: "Simplify completely:",
      promptLatex: "5 - 2(3x - 4)",
      steps: [ /* Exact 02c Component A schema with decision + options + latex + annotation */ ]
    }
  ],

  // Section 5: 1–2 Wrong vs. Right misconception cards
  traps: [
    {
      title: "Subtracting before multiplying",
      wrongLatex: "5 - 2(3x - 4) = 3(3x - 4)",
      rightLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13",
      whyWrong: "The -2 is multiplied by (3x - 4). Multiplication always beats subtraction in GEMS, so 5 must wait behind the STOP wall.",
      numericProof: "Test $x = 2$: Original is $5 - 2(2) = 1$, while $3(2) = 6$ (mismatch!)."
    }
  ],

  // Section 6: Required on the 18 high-trap sub-skills (Component B schema), else null
  errorDebugger: {
    id: "u3s3-err1",
    promptLatex: "7 - 3(2x - 5)",
    lines: [
      { latex: "7 - 3(2x - 5)", isError: false },
      { latex: "4(2x - 5)",     isError: true  },
      { latex: "8x - 20",       isError: false }
    ],
    diagnoses: [
      { label: "Subtracted 7 - 3 before multiplying -3 into the parentheses", correct: true },
      { label: "Multiplied 4 by -5 incorrectly", correct: false },
      { label: "Forgot to combine like terms at the end", correct: false }
    ],
    testValue: { varName: "x", value: 4, originalResult: "-2", brokenResult: "12", note: "At x = 4: Original = 7 - 3(3) = -2, Broken = 4(3) = 12 (mismatch!)." },
    fixedLatex: "7 - 6x + 15 = -6x + 22"
  },

  // Section 7: Enables desktop 4-Step Word-Problem Helper alongside inline-check
  hasWordScaffold: false,

  // Used by the 1-click "Need a quick refresher?" drawer after 3 consecutive misses
  refresherCard: {
    title: "Quick Refresher: Distributing Negatives",
    bullets: [
      "Never add or subtract a number sitting in front of parentheses before multiplying.",
      "Keep the minus sign glued to the outside multiplier: $-(a - b)$ means $-1(a - b)$.",
      "Multiply into EVERY term inside: $(-)(-) = +$."
    ],
    exampleLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13"
  }
};
```

---

## 4. 51-Skill Coverage Matrix (Visual Anchors, Debuggers & Word Scaffolds)

Every one of the 51 canonical skills receives a visual anchor (either one of the 20 Guided Micro-Labs from `02c` or a `contrastCard`), plus targeted `errorDebugger` (18 core bottleneck skills) and `wordScaffold` (11 word-problem skills) hooks:

| Unit | Micro-Lab Assignments (`02c`) | `contrastCard` Skills (Non-Lab Visual Anchor) | Required `errorDebugger` (18 Skills) | `hasWordScaffold: true` (11 Skills) |
| :--- | :--- | :--- | :--- | :--- |
| **U0** (4) | `U0.S1`→`U0.M1`, `U0.S2` & `U0.S3`→`U0.M2` | `U0.S4` (GCF *"Divides Both"* vs. LCM *"Both Divide Into"*) | `U0.S3` (composite leaf left unsplit), `U0.S4` (GCF/LCM swap) | *(None — triage unit)* |
| **U1** (5) | `U1.S1`→`U1.M1`, `U1.S2`→`U1.M2` | `U1.S3` (`0÷a` vs. `a÷0`), `U1.S4` (`-3²` vs. `(-3)²`), `U1.S5` (fraction bar grouping) | `U1.S2` (`-6-4 = +10`), `U1.S4` (`-3² = 9`), `U1.S5` (left-to-right GEMS) | `U1.S5` (net change / ledger) |
| **U2** (5) | `U2.S2`→`U2.M1`, `U2.S3`→`U2.M2` | `U2.S1` (sign placement & mixed→improper), `U2.S4` (bar→`÷` rewrite), `U2.S5` (FDP benchmark grid) | `U2.S2` (adding denominators), `U2.S3` (canceling across `+`) | `U2.S4` (rate/recipe complex fraction) |
| **U3** (5) | `U3.S2`→`U3.M1`, `U3.S3`→`U3.M2` | `U3.S1` (parentheses around substituted negatives), `U3.S4` (factoring as reverse distribution), `U3.S5` (`"less than"` order flip) | `U3.S2` (`3x + 5 = 8x`), `U3.S3` (`5 - 2(3x-4)`) | `U3.S5` (translating English phrases) |
| **U4** (6) | `U4.S1`→`U4.M1`, `U4.S2`/`U4.S4`/`U4.S5`→`U4.M2` | `U4.S3` (Identity `5=5` vs. No Solution `5=9`), `U4.S5` (`2x+3y=12` vs. `Ax+By=C`), `U4.S6` (clue-word map) | `U4.S2` (wrong inverse on cross-equals), `U4.S4` (forgot to scale plain constant) | `U4.S6` (cost/plan/motion equations) |
| **U5** (5) | `U5.S2`→`U5.M1`, `U5.S4`→`U5.M2` | `U5.S1` (`○` vs. `●` + reading from variable side), `U5.S3` (`-2x+5≤13`), `U5.S5` (*"at most"* vs. *"at least"*) | `U5.S2` (phantom flip on `3x < -12`), `U5.S3` (forgot flip on negative divide) | `U5.S5` (budget / limit inequalities) |
| **U6** (5) | `U6.S3`→`U6.M2`, `U6.S5`→`U6.M1` | `U6.S1` (proportional vs. `+b` table), `U6.S2` (cross-multiply with parentheses), `U6.S4` (10% + 5% mental breakdown) | `U6.S2` (dropped parentheses on `3(x+2)`), `U6.S5` (adding 25% back to sale price) | `U6.S3` (multi-step rate conversion), `U6.S5` (discount / tax / reverse %) |
| **U7** (5) | `U7.S1`→`U7.M1`, `U7.S2`→`U7.M2`, `U7.S4`→`U7.M3` | `U7.S3` (squares/cubes & integer bounding), `U7.S5` (renormalizing `20×10⁸` vs. `0.25×10⁻³`) | `U7.S1` (`(3x⁴)² = 3x⁸`), `U7.S2` (`2⁻³ = -6` & `5x⁰ = 1`) | `U7.S5` (scientific notation ratio/distance) |
| **U8** (6) | `U8.S2`/`U8.S4`→`U8.M1`, `U8.S5`→`U8.M2` | `U8.S1` (`(x,y)` order & testing solutions), `U8.S3` (cover-up intercepts), `U8.S6` (`m` rate vs. `b` start) | `U8.S2` (run over rise / dropped double negative) | `U8.S6` (linear rate & initial value) |
| **U9** (5) | `U9.S2`/`U9.S3`→`U9.M2`, `U9.S4`→`U9.M1`, `U9.S5`→`U9.M3` | `U9.S1` (complementary `90°`, supplementary `180°`, vertical `=`) | `U9.S4` (adding legs when given hypotenuse `c`) | `U9.S4` (ladder/diagonal right triangle), `U9.S5` (missing test score mean) |

---

## 5. Three Gold-Standard Reference Lessons (Match This Exact Depth & Voice)

Antigravity must use these three complete lessons as the exact calibration target for tone, clarity, length, worked-example annotations, and numeric proofs across all 51 sub-skills.

### Gold Standard 1 — `U1.S4` (Concept Lesson with Contrast Card + Error Debugger)

```javascript
window.LessonsData["U1.S4"] = {
  id: "U1.S4",
  unit: 1,
  title: "Sign-Exponent Traps: −3² vs. (−3)²",
  estimatedMinutes: 10,
  prereqs: ["U1.S3"],

  whyItMatters:
    "Putting parentheses around a negative number—or leaving them off—completely changes the sign of your answer. This single notation trap causes more lost points in Algebra I (especially when plugging negative numbers into $x^2$) than almost any other arithmetic rule. Once you see what an exponent is actually attached to, you will spot the difference instantly.",

  intuition:
    "An exponent is lazy: it ONLY repeats the exact piece sitting directly to its left. In $(-3)^2$, the parentheses wrap the minus sign and the $3$ together, so the exponent repeats the entire package: $(-3)(-3) = +9$. In $-3^2$, there are no parentheses, so the exponent ONLY sees the $3$, while the minus sign waits out front as \"take the opposite of\": $-(3 \\cdot 3) = -9$. Even if the number is odd-powered like $(-2)^3$ vs. $-2^3$, both happen to land on $-8$, which tricks students into thinking parentheses do not matter—until an even exponent appears!",

  keyRule: {
    label: "What the Exponent Sees",
    latex: "(-a)^2 = (-a)(-a) = +a^2 \\qquad \\text{vs.} \\qquad -a^2 = -(a \\cdot a)",
    summary: "Parentheses include the minus sign in the exponent. Without parentheses, compute the power first and apply the minus sign afterward."
  },

  steps: [
    {
      title: "Look immediately left of the exponent",
      body: "Ask: is there a closing parenthesis `)` right under the exponent? If yes, the entire inside—sign and all—gets repeated."
    },
    {
      title: "Read a bare leading minus as 'the opposite of'",
      body: "When you see $-5^2$, mentally rewrite it as $-1 \\cdot (5^2)$. Exponents beat multiplication in GEMS, so square $5$ first to get $25$, then attach the minus sign to get $-25$."
    },
    {
      title: "Stretch it out when in doubt",
      body: "If a negative sits both outside AND inside, like $-(-2)^4$, expand the power first: $(-2)^4 = +16$, then apply the outside minus sign to finish with $-16$."
    },
    {
      title: "Use the even/odd quick check (with parentheses)",
      body: "An even number of negative factors pairs up to become positive; an odd number leaves one minus sign unmatched, staying negative."
    }
  ],

  microLabId: null,
  contrastCard: {
    title: "Side-by-Side: Parentheses vs. No Parentheses",
    leftTitle: "With Parentheses: (−4)²",
    rightTitle: "No Parentheses: −4²",
    steps: [
      { leftLatex: "(-4)^2", rightLatex: "-4^2", note: "Check what sits directly left of the exponent 2." },
      { leftLatex: "(-4)(-4)", rightLatex: "-(4 \\cdot 4)", note: "Left repeats (-4); right repeats only 4 and keeps the minus waiting outside." },
      { leftLatex: "+16", rightLatex: "-16", note: "Same digit, opposite signs!" }
    ]
  },

  examples: [
    {
      id: "u1s4-ex1",
      mode: "annotated",
      label: "Example 1 — Clean Walk-Through",
      promptText: "Evaluate both expressions and compare:",
      promptLatex: "(-5)^2 \\quad \\text{and} \\quad -5^2",
      steps: [
        { latex: "(-5)^2 = (-5)(-5) = 25", note: "Parentheses include the negative sign, so two negatives multiply to a positive." },
        { latex: "-5^2 = -(5 \\cdot 5) = -25", note: "No parentheses means square 5 first (25), then take the opposite (-25)." }
      ]
    },
    {
      id: "u1s4-ex2",
      mode: "predict",
      label: "Example 2 — Double Negative Outside an Even Power",
      promptText: "Evaluate:",
      promptLatex: "-(-2)^4",
      steps: [
        {
          decision: {
            question: "Before revealing Step 1, what should happen first?",
            options: [
              {
                label: "Cancel the two minus signs to get (+2)⁴",
                correct: false,
                feedback: "Watch GEMS: exponents come BEFORE multiplication by the outside -1. Canceling signs first ignores the exponent 4."
              },
              {
                label: "Evaluate (−2)⁴ first while leaving the outside minus sign waiting",
                correct: true,
                feedback: "Right — exponents always go before multiplying by the outside negative."
              }
            ]
          },
          latex: "-(16)",
          annotation: "Four copies of -2 multiply to (-2)(-2)(-2)(-2) = +16."
        },
        {
          latex: "-16",
          annotation: "Now apply the outside minus sign: the opposite of 16 is -16."
        }
      ]
    }
  ],

  traps: [
    {
      title: "Treating −3² the same as (−3)²",
      wrongLatex: "-3^2 = (-3)(-3) = 9",
      rightLatex: "-3^2 = -(3 \\cdot 3) = -9",
      whyWrong: "Without parentheses, the exponent 2 only applies to 3, not the minus sign.",
      numericProof: "Check $10 - 3^2$: you know $10 - 9 = 1$, NOT $10 + 9 = 19$. That proves $-3^2$ must equal $-9$!"
    },
    {
      title: "Canceling double negatives before applying an exponent",
      wrongLatex: "-(-3)^2 = (+3)^2 = 9",
      rightLatex: "-(-3)^2 = -(9) = -9",
      whyWrong: "The outside minus sign is multiplication by $-1$, which must wait until after the exponent is evaluated.",
      numericProof: "Inside first: $(-3)^2 = 9$. Putting a minus sign in front of $9$ gives $-9$."
    }
  ],

  errorDebugger: {
    id: "u1s4-err1",
    promptLatex: "10 - (-3)^2 - 2^3",
    lines: [
      { latex: "10 - (-3)^2 - 2^3", isError: false },
      { latex: "10 + 3^2 - 2^3",    isError: true  },
      { latex: "10 + 9 - 8",        isError: false },
      { latex: "11",                isError: false }
    ],
    diagnoses: [
      { label: "Canceled the two minus signs before squaring (−3)", correct: true },
      { label: "Computed 2³ as 8 instead of 6", correct: false },
      { label: "Added 10 + 9 before subtracting 8", correct: false }
    ],
    testValue: { varName: null, value: null, originalResult: "-7", brokenResult: "11", note: "Original: 10 - (9) - 8 = -7, not 11." },
    fixedLatex: "10 - 9 - 8 = -7"
  },

  hasWordScaffold: false,

  refresherCard: {
    title: "Quick Refresher: Sign-Exponent Traps",
    bullets: [
      "Parentheses grab the sign: $(-a)^2 = +a^2$.",
      "No parentheses leaves the sign outside: $-a^2 = -(a \\cdot a)$.",
      "Always evaluate the exponent BEFORE applying an outside minus sign."
    ],
    exampleLatex: "-(-3)^2 = -(9) = -9"
  }
};
```

---

### Gold Standard 2 — `U3.S3` (Core Algebraic Bottleneck with Micro-Lab + 3 Examples + Error Debugger)

```javascript
window.LessonsData["U3.S3"] = {
  id: "U3.S3",
  unit: 3,
  title: "Distributing Numbers and Negatives",
  estimatedMinutes: 14,
  prereqs: ["U1.S3", "U3.S2"],

  whyItMatters:
    "Parentheses act like a sealed package: the multiplier sitting right outside must be multiplied into EVERY term inside before you can combine like terms or solve an equation. Distributing a negative number is one of the top two sign traps in Algebra I—mastering it now makes multi-step equations in Unit 4 feel smooth and automatic.",

  intuition:
    "Think of $3(10 + 2)$: you can either add inside first ($3 \\cdot 12 = 36$) or multiply $3$ by each piece and add ($3 \\cdot 10 + 3 \\cdot 2 = 30 + 6 = 36$). With variables like $3(x + 2)$, you cannot combine $x$ and $2$, so multiplying into each piece is your ONLY way to open the parentheses. The same rule holds for negatives: in $-2(3x - 4)$, the minus sign belongs to the $2$, so both $3x$ and $-4$ get multiplied by $-2$—and watch what happens to the second term: $(-2)(-4) = +8$.",

  keyRule: {
    label: "The Distributive Property",
    latex: "a(b + c) = ab + ac \\qquad \\text{and} \\qquad -(b - c) = -1(b - c) = -b + c",
    summary: "Keep the sign attached to the outside multiplier and multiply it into every single term inside the parentheses."
  },

  steps: [
    {
      title: "Check for a STOP wall first",
      body: "In $5 - 2(3x - 4)$, the $-2$ is glued to the parentheses by multiplication. Never subtract $5 - 2$ first—leave $5$ waiting outside until the parentheses are gone."
    },
    {
      title: "Reveal any hidden −1",
      body: "If you only see a minus sign in front of parentheses, like $-(4x - 7)$, rewrite it as $-1(4x - 7)$ so you don't drop the sign on the second term."
    },
    {
      title: "Multiply into every inside term (watching signs)",
      body: "Keep each inside term's sign glued to it: $(-2)(3x) = -6x$ and $(-2)(-4) = +8$."
    },
    {
      title: "Bring down outside terms and combine like terms",
      body: "Write everything on one clean line ($5 - 6x + 8$) and combine matching terms ($-6x + 13$)."
    }
  ],

  microLabId: "U3.M2",
  contrastCard: null,

  examples: [
    {
      id: "u3s3-ex1",
      mode: "annotated",
      label: "Example 1 — Clean Walk-Through",
      promptText: "Distribute and simplify:",
      promptLatex: "-3(2x - 5)",
      steps: [
        { latex: "(-3)(2x) + (-3)(-5)", note: "Multiply the outside -3 into BOTH inside terms: 2x and -5." },
        { latex: "-6x + 15",           note: "Watch the second sign: negative times negative flips to positive (+15)." }
      ]
    },
    {
      id: "u3s3-ex2",
      mode: "predict",
      label: "Example 2 — Preceding Constant Trap",
      promptText: "Simplify completely:",
      promptLatex: "5 - 2(3x - 4)",
      steps: [
        {
          decision: {
            question: "Before revealing Step 1, what should happen first?",
            options: [
              {
                label: "Subtract 5 − 2 to get 3(3x − 4)",
                correct: false,
                feedback: "Not allowed: -2 is multiplied by (3x - 4). Check with x = 2: 5 - 2(2) = 1, while 3(2) = 6."
              },
              {
                label: "Leave 5 waiting and multiply −2 into both terms of (3x − 4)",
                correct: true,
                feedback: "Right — multiplication comes before subtraction, and the minus sign stays glued to the 2."
              }
            ]
          },
          latex: "5 - 6x + 8",
          annotation: "(-2)(3x) = -6x and (-2)(-4) = +8. The 5 waits unchanged in front."
        },
        {
          latex: "-6x + 13",
          annotation: "Combine the plain numbers: 5 + 8 = 13."
        }
      ]
    },
    {
      id: "u3s3-ex3",
      mode: "predict",
      label: "Example 3 — Fractional Negative Multiplier",
      promptText: "Simplify completely:",
      promptLatex: "-\\frac{2}{3}(6x - 9)",
      steps: [
        {
          decision: {
            question: "What happens to the sign of the second term when multiplying −2/3 by −9?",
            options: [
              {
                label: "It stays negative (−6)",
                correct: false,
                feedback: "Check the signs: both -2/3 and -9 are negative, and negative times negative is positive."
              },
              {
                label: "It becomes positive (+6)",
                correct: true,
                feedback: "Right! Shrink 9 ÷ 3 = 3 first, then (-2)(-3) = +6."
              }
            ]
          },
          latex: "-4x + 6",
          annotation: "Shrink before multiplying: (-2/3)(6x) = -4x and (-2/3)(-9) = +6."
        }
      ]
    }
  ],

  traps: [
    {
      title: "Subtracting in front of parentheses before distributing",
      wrongLatex: "5 - 2(3x - 4) = 3(3x - 4) = 9x - 12",
      rightLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13",
      whyWrong: "Order of operations requires multiplying $-2$ into $(3x - 4)$ before subtracting from $5$.",
      numericProof: "Test $x = 2$: Original $= 5 - 2(2) = 1$; Wrong $= 9(2) - 12 = 6$ (mismatch!)."
    },
    {
      title: "Only multiplying the first term (or dropping the sign on the second)",
      wrongLatex: "-3(2x - 5) = -6x - 5",
      rightLatex: "-3(2x - 5) = -6x + 15",
      whyWrong: "The outside $-3$ must multiply BOTH $2x$ AND $-5$, flipping $-5$ to $+15$.",
      numericProof: "Test $x = 1$: Original $= -3(-3) = +9$; Wrong $= -6 - 5 = -11$ (mismatch!)."
    }
  ],

  errorDebugger: {
    id: "u3s3-err1",
    promptLatex: "7 - 3(2x - 5)",
    lines: [
      { latex: "7 - 3(2x - 5)", isError: false },
      { latex: "7 - 6x - 15",   isError: true  },
      { latex: "-6x - 8",       isError: false }
    ],
    diagnoses: [
      { label: "Dropped the negative sign when multiplying (−3)(−5); it should be +15", correct: true },
      { label: "Should have subtracted 7 − 3 first", correct: false },
      { label: "Combined 7 and −15 incorrectly", correct: false }
    ],
    testValue: { varName: "x", value: 2, originalResult: "10", brokenResult: "-20", note: "At x = 2: Original = 7 - 3(-1) = 10; Broken = -6(2) - 8 = -20." },
    fixedLatex: "7 - 6x + 15 = -6x + 22"
  },

  hasWordScaffold: false,

  refresherCard: {
    title: "Quick Refresher: Distributing Negatives",
    bullets: [
      "STOP wall: never add or subtract a number in front of parentheses before multiplying.",
      "Rewrite $-(a - b)$ as $-1(a - b)$ so the minus sign hits every inside term.",
      "Keep signs glued to terms: $(-)(-) = +$."
    ],
    exampleLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13"
  }
};
```

---

### Gold Standard 3 — `U6.S5` (Real-World Word-Problem Skill with Micro-Lab + Word Scaffold)

```javascript
window.LessonsData["U6.S5"] = {
  id: "U6.S5",
  unit: 6,
  title: "Percent Change & Reverse-Percent Problems",
  estimatedMinutes: 14,
  prereqs: ["U6.S4", "U4.S1"],

  whyItMatters:
    "Sales discounts, tax markups, and pay raises all change a starting value by a percentage. Almost everyone gets tripped up when a problem works backward—giving you the sale price and asking for the original price—because adding the discount percent back to the sale price always gives the wrong answer. Using a single percent multiplier makes both forward and reverse problems effortless.",

  intuition:
    "When a jacket is $25\\%$ off, you don't have to find $25\\%$ and subtract in two steps—you are simply paying the remaining $75\\%$ of the original price ($0.75p$). That multiplier ($0.75$) works in both directions! Suppose the sale price is $\\$60$: that means $0.75p = 60$. Notice why adding $25\\%$ of $\\$60$ fails: $25\\%$ of the smaller sale price ($\\$15$) is LESS than $25\\%$ of the larger original price ($\\$20$). Instead, divide by the multiplier ($60 \\div 0.75 = \\$80$)—or split $\\$60$ into three $25\\%$ chunks of $\\$20$ and add the missing fourth chunk.",

  keyRule: {
    label: "The Percent Multiplier Equation",
    latex: "\\text{New Value} = (1 \\pm r) \\cdot \\text{Original}",
    summary: "Use (1 + r) for an increase (tax/markup) and (1 − r) for a decrease (discount). To find the Original, DIVIDE by the multiplier."
  },

  steps: [
    {
      title: "Identify whether you know the Original or the New price",
      body: "Read carefully: words like 'originally' or 'before the discount' mark the Original ($p$). Words like 'sale price' or 'after tax' mark the New value."
    },
    {
      title: "Build the single multiplier from 100%",
      body: "For a $20\\%$ discount, $100\\% - 20\\% = 80\\% = 0.80$ (or $\\frac{4}{5}$). For a $25\\%$ markup, $100\\% + 25\\% = 125\\% = 1.25$ (or $\\frac{5}{4}$)."
    },
    {
      title: "Plug into New = Multiplier × Original",
      body: "If you know Original, multiply. If you know New (reverse percent), divide New by the multiplier—converting the multiplier to a clean fraction makes mental math easy!"
    },
    {
      title: "Run a 5-second forward sanity check",
      body: "Take your answer for Original, apply the percent change forward, and confirm you land back on the exact New price given in the story."
    }
  ],

  microLabId: "U6.M1",
  contrastCard: null,

  examples: [
    {
      id: "u6s5-ex1",
      mode: "annotated",
      label: "Example 1 — Clean Walk-Through (Reverse Discount)",
      promptText: "After a 20% discount, a backpack costs $64. What was the original price?",
      promptLatex: "0.80p = 64",
      steps: [
        { latex: "\\frac{4}{5}p = 64", note: "A 20% discount leaves 80% of the original price, and 80% = 4/5." },
        { latex: "p = 64 \\cdot \\frac{5}{4} = 16 \\cdot 5 = 80", note: "Multiply by the reciprocal 5/4 (shrink 64 ÷ 4 = 16 first). Original price was $80." },
        { latex: "\\text{Check: } 20\\% \\text{ of } 80 = 16; \\quad 80 - 16 = 64\\;\\checkmark", note: "Always verify forward: 20% off $80 lands cleanly on $64." }
      ]
    },
    {
      id: "u6s5-ex2",
      mode: "predict",
      label: "Example 2 — Reverse Markup",
      promptText: "A store marks up a bike by 25% and sells it for $150. What did the store originally pay?",
      promptLatex: "\\text{Find } p \\text{ when } 1.25p = 150",
      steps: [
        {
          decision: {
            question: "Before revealing Step 1, how should we find the original price $p$?",
            options: [
              {
                label: "Take 25% off $150 ($150 − $37.50 = $112.50)",
                correct: false,
                feedback: "Trap! 25% of $150 is bigger than 25% of the smaller original price. Check: 1.25 × $112.50 = $140.63, not $150."
              },
              {
                label: "Divide $150 by 1.25 (or multiply by 4/5)",
                correct: true,
                feedback: "Right — $150 is 125% (5/4) of the original price, so divide by 5/4 to get back to 100%."
              }
            ]
          },
          latex: "p = 150 \\cdot \\frac{4}{5} = 30 \\cdot 4 = 120",
          annotation: "Shrink 150 ÷ 5 = 30, then 30 × 4 = $120."
        },
        {
          latex: "\\text{Check: } 120 + 25\\%(120) = 120 + 30 = 150\\;\\checkmark",
          annotation: "Forward check confirms $120 marked up by 25% equals $150."
        }
      ]
    }
  ],

  traps: [
    {
      title: "Adding the discount percentage back to the sale price",
      wrongLatex: "\\$60 + 25\\%(\\$60) = \\$60 + \\$15 = \\$75",
      rightLatex: "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80",
      whyWrong: "The $25\\%$ discount was taken off the larger original price, not off the $\\$60$ sale price.",
      numericProof: "Check $\\$75$ with $25\\%$ off: $75 - 18.75 = \\$56.25 \\neq \\$60$ (mismatch!)."
    },
    {
      title: "Adding consecutive percentages instead of multiplying",
      wrongLatex: "20\\% \\text{ off, then } 10\\% \\text{ tax} \\neq 10\\% \\text{ off overall}",
      rightLatex: "1.10(0.80p) = 0.88p \\text{ (12\\% off overall)}",
      whyWrong: "The $10\\%$ tax applies to the discounted $80\\%$ price, not the original $100\\%$ price.",
      numericProof: "On a $\\$100$ item: $20\\%$ off $\\to \\$80$; plus $10\\%$ tax ($\\$8$) $\\to \\$88$, not $\\$90$."
    }
  ],

  errorDebugger: {
    id: "u6s5-err1",
    promptLatex: "\\text{Sale price is } \\$60 \\text{ after } 25\\% \\text{ off. Find original price } p.",
    lines: [
      { latex: "25\\% \\text{ of } 60 = 15", isError: true  },
      { latex: "p = 60 + 15 = 75",        isError: false }
    ],
    diagnoses: [
      { label: "Took 25% of the sale price ($60) instead of dividing $60 by 0.75", correct: true },
      { label: "Multiplied 0.25 × 60 incorrectly", correct: false },
      { label: "Should have subtracted 15 instead of adding 15", correct: false }
    ],
    testValue: { varName: null, value: null, originalResult: "$60", brokenResult: "$56.25", note: "25% off $75 gives $56.25, NOT $60. 25% off $80 gives $60." },
    fixedLatex: "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80"
  },

  hasWordScaffold: true,

  refresherCard: {
    title: "Quick Refresher: Percent Multipliers",
    bullets: [
      "Discount of $r$: multiply by $(1 - r)$. Markup/tax of $r$: multiply by $(1 + r)$.",
      "Working backward (finding Original): DIVIDE the new price by the multiplier.",
      "Convert clean percents to fractions ($0.75 = \\frac{3}{4}$, $0.80 = \\frac{4}{5}$, $1.25 = \\frac{5}{4}$) for easy mental math."
    ],
    exampleLatex: "0.80p = 64 \\implies \\frac{4}{5}p = 64 \\implies p = 80"
  }
};
```

---

## 6. Batched Authoring Plan & Automated Quality Gate (`test-lessons.js`)

### Modular File Split (Prevents Truncation on Future Edits)
Instead of forcing all 51 rich lessons (~20,000–25,000 words + JSON payloads) into one massive file, split lesson content cleanly into 3 flat files loaded right before `index.html` init:
1. `lessons-data.js` — Thin registry initializing `window.LessonsData = {}` + helper `getLesson(skillId)` and `getRefresherCard(skillId)`.
2. `lessons-u0-u2.js` — Units 0, 1, and 2 (14 sub-skills).
3. `lessons-u3-u5.js` — Units 3, 4, and 5 (16 sub-skills).
4. `lessons-u6-u9.js` — Units 6, 7, 8, and 9 (21 sub-skills).

**Offline PWA Cache Update:** Add `./lessons-u0-u2.js`, `./lessons-u3-u5.js`, and `./lessons-u6-u9.js` to the `service-worker.js` precache list and bump `CACHE_NAME` (e.g., `pa-suite-v1.1.0`) so both devices trigger the calm *"Update available — Tap to reload"* banner.

### Strict 5-Batch Authoring Order for Antigravity
Never ask Antigravity to write all 51 lessons in one pass. Execute in **5 focused batches**, running `node test-lessons.js` after each batch:
1. **Batch A (Infrastructure + Units 0–1):** Update `index.html` 7-part lesson renderer + `styles.css` cards + `lessons-data.js` + Units 0–1 (9 skills) inside `lessons-u0-u2.js`.
2. **Batch B (Units 2–3):** Finish `lessons-u0-u2.js` (Unit 2 — 5 skills) and start `lessons-u3-u5.js` (Unit 3 — 5 skills).
3. **Batch C (Units 4–5):** Complete `lessons-u3-u5.js` (Units 4–5 — 11 skills).
4. **Batch D (Units 6–7):** Start `lessons-u6-u9.js` (Units 6–7 — 10 skills).
5. **Batch E (Units 8–9 + QA):** Complete `lessons-u6-u9.js` (Units 8–9 — 11 skills), update `service-worker.js` precache + bump `CACHE_NAME`, and pass 100% of `test-lessons.js`.

### Automated Pre-Release Gate (`test-lessons.js`)
Run via Node (`node test-lessons.js`) before deploying to GitHub Pages. Must pass **100%** across all 51 skills:
1. **Complete Registry Parity:** Every `skillId` in `Engine.SKILL_ORDER` (51/51) exists in `window.LessonsData`.
2. **Anti-Stubbing Word Count Check:** Every skill passes `wordCount(whyItMatters) >= 35`, `wordCount(intuition) >= 55`, `steps.length >= 3 && steps.length <= 5`, `examples.length >= 2` (with at least 1 `annotated` and 1 `predict`), `traps.length >= 1`, and `refresherCard.bullets.length >= 3`.
3. **Visual Anchor Coverage:** Every skill has either a valid `microLabId` (matching `U0.M1`–`U9.M3`) or a valid `contrastCard` with >= 2 steps. All 20 micro-labs from `02c` are referenced at least once.
4. **Error Debugger & Word Scaffold Coverage:** All 18 designated high-trap skills carry a valid `errorDebugger` (with exactly 1 `isError: true` line and 1 `correct: true` diagnosis), and all 11 word-problem skills set `hasWordScaffold: true`.
5. **Zero Classroom Jargon Scan:** Fails if any visible student-facing string contains `"Remediation"`, `"Teacher Mode"`, `"Triage"`, `"Period"`, or `"Class Readiness"`.
6. **KaTeX Parse Validation:** Runs `katex.renderToString()` against every `latex` field and every `$...$` inline math snippet across all 51 lessons to guarantee zero KaTeX syntax errors at runtime.