/**
 * lessons-data.js — Decoupled Instructional Prose, Worked Examples,
 * Error Debuggers, Contrast Cards & Reference Drawer Content
 * Phase 2 Scope: Units 0 & 1 (Units 2–9 added in Phase 3)
 */
(function (global) {
  "use strict";

  const LessonsData = {
    referenceCard: [
      {
        title: "Fraction–Decimal–Percent Benchmarks",
        items: [
          { label: "Halves & Quarters", latex: "\\frac{1}{4}=0.25=25\\%,\\quad \\frac{1}{2}=0.5=50\\%,\\quad \\frac{3}{4}=0.75=75\\%" },
          { label: "Eighths", latex: "\\frac{1}{8}=0.125,\\quad \\frac{3}{8}=0.375,\\quad \\frac{5}{8}=0.625,\\quad \\frac{7}{8}=0.875" },
          { label: "Fifths & Thirds", latex: "\\frac{1}{5}=0.2,\\quad \\frac{2}{5}=0.4,\\quad \\frac{1}{3}=0.\\overline{3},\\quad \\frac{2}{3}=0.\\overline{6}" }
        ]
      },
      {
        title: "Signed Arithmetic & Exponent Laws",
        items: [
          { label: "Signed Subtraction", latex: "a - (-b) = a + b,\\qquad -a - b = -(a + b)" },
          { label: "Sign–Exponent Trap", latex: "-a^2 = -(a \\cdot a) \\neq (-a)^2 = (-a)(-a)" },
          { label: "Exponent Rules", latex: "x^a \\cdot x^b = x^{a+b},\\quad (x^a)^b = x^{ab},\\quad x^0 = 1,\\quad x^{-n} = \\frac{1}{x^n}" }
        ]
      },
      {
        title: "Inequality Boundary Keywords",
        items: [
          { label: "Inclusive (Closed ●)", latex: "\\text{at most / no more than } (\\le),\\qquad \\text{at least / no fewer than } (\\ge)" },
          { label: "Strict (Open ○)", latex: "\\text{fewer than / below } (<),\\qquad \\text{exceeds / more than } (>)" }
        ]
      },
      {
        title: "Geometry Formulas (Unit 9)",
        items: [
          { label: "2D Area & Circle", latex: "A_{\\triangle}=\\frac{1}{2}bh,\\quad A_{\\circ}=\\pi r^2,\\quad C=2\\pi r = \\pi d" },
          { label: "3D Volume & Right Triangle", latex: "V_{\\text{prism}}=lwh,\\quad V_{\\text{cyl}}=\\pi r^2 h,\\quad a^2 + b^2 = c^2" }
        ]
      }
    ],

    units: {
      0: {
        unit: 0,
        title: "Unit 0: Fluency Skill Check",
        subtitle: "Fast mental recall of high-leverage multiplication facts, divisibility, prime factorization, and GCF/LCM.",
        widgetId: "U0",
        overview:
          "Before diving into signed algebra, check your automaticity on the four building blocks that power fraction reduction, GCF factoring, and quadratic factoring later. Score 85% or higher on the Unit 0 Form A Practice Check to move directly into Unit 1.",
        skills: {
          "U0.S1": {
            summary:
              "Focus on the high-leverage cluster {6, 7, 8, 9, 12}. If a product stalls for more than 2 seconds, decompose it mentally—for example, 7 × 8 = (7 × 4) × 2 = 56.",
            workedExample: {
              id: "u0-ex1",
              skill: "U0.S1",
              promptLatex: "7 \\times 8",
              steps: [
                {
                  decision: {
                    question: "Which mental decomposition cleanly breaks up 7 × 8 without finger-counting?",
                    options: [
                      { label: "7 × 4 doubled: (7 × 4) × 2", correct: true, feedback: "Splitting 8 into 4 × 2 turns an error-prone fact into 28 × 2 = 56." },
                      { label: "7 + 8 = 15, then multiply by 4", correct: false, feedback: "15 × 4 = 60, not 56—addition and multiplication do not mix that way." }
                    ]
                  },
                  latex: "(7 \\times 4) \\times 2 = 28 \\times 2",
                  annotation: "Split 8 into 4 × 2."
                },
                {
                  latex: "56",
                  annotation: "Double 28 to reach 56."
                }
              ]
            }
          },
          "U0.S2": {
            summary:
              "Test divisibility by 2, 3, 5, 9, and 10 in seconds. Watch out for 'sneaky composites' like 51, 57, 87, and 91—always check the digit sum for 3!",
            workedExample: {
              id: "u0-ex2",
              skill: "U0.S2",
              promptLatex: "\\text{Is } 87 \\text{ prime or composite?}",
              steps: [
                {
                  decision: {
                    question: "How do we test whether 3 divides 87?",
                    options: [
                      { label: "Check the last digit (7 is odd, so no)", correct: false, feedback: "Odd numbers can still be multiples of 3 (like 9, 15, 21, 87)." },
                      { label: "Sum the digits: 8 + 7 = 15, which is divisible by 3", correct: true, feedback: "Because 3 divides 15, 3 divides 87 evenly: 87 = 3 × 29." }
                    ]
                  },
                  latex: "8 + 7 = 15 \\implies 3 \\mid 87",
                  annotation: "Digit-sum test reveals 3 is a factor."
                },
                {
                  latex: "87 = 3 \\cdot 29 \\text{ (Composite)}",
                  annotation: "87 is a sneaky composite, not prime."
                }
              ]
            }
          },
          "U0.S3": {
            summary:
              "Every composite integer factors uniquely into prime powers. Never stop a factor tree at a composite leaf like 6, 8, 9, or 15—keep splitting until every base is prime.",
            workedExample: {
              id: "u0-ex3",
              skill: "U0.S3",
              promptLatex: "\\text{Prime factorization of } 72",
              steps: [
                {
                  decision: {
                    question: "After writing 72 = 8 · 9, are we done?",
                    options: [
                      { label: "Yes, 8 and 9 cannot be divided by 10", correct: false, feedback: "Both 8 and 9 are composite—keep splitting until every factor is prime." },
                      { label: "No, split 8 = 2³ and 9 = 3²", correct: true, feedback: "All leaves must be prime numbers." }
                    ]
                  },
                  latex: "72 = (2 \\cdot 2 \\cdot 2) \\cdot (3 \\cdot 3)",
                  annotation: "Split every composite leaf down to primes."
                },
                {
                  latex: "72 = 2^3 \\cdot 3^2",
                  annotation: "Group repeated primes using exponents."
                }
              ]
            }
          },
          "U0.S4": {
            summary:
              "Keep GCF and LCM distinct by asking two clear questions: GCF = 'What is the largest number that divides BOTH?' (smaller or equal). LCM = 'What is the smallest positive number BOTH divide into?' (larger or equal).",
            contrastCard: {
              id: "u0-cc1",
              skill: "U0.S4",
              title: "GCF vs. LCM Side-by-Side (18 and 24)",
              leftTitle: "GCF (Shared Divisors)",
              rightTitle: "LCM (Shared Multiples)",
              steps: [
                { left: "18 = 2^1 \\cdot 3^2,\\; 24 = 2^3 \\cdot 3^1", right: "18 = 2^1 \\cdot 3^2,\\; 24 = 2^3 \\cdot 3^1", note: "Start from the exact same prime factorizations." },
                { left: "\\text{Take MIN exponent of shared primes: } 2^1 \\cdot 3^1", right: "\\text{Take MAX exponent of all primes: } 2^3 \\cdot 3^2", note: "GCF takes minimum overlap; LCM takes maximum coverage." },
                { left: "\\text{GCF}(18, 24) = 6", right: "\\text{LCM}(18, 24) = 72", note: "Notice GCF ≤ 18 and LCM ≥ 24." }
              ]
            }
          }
        }
      },

      1: {
        unit: 1,
        title: "Unit 1: Signed Numbers & Order of Operations",
        subtitle: "Directed vectors, absolute value vs. negation, sign-exponent traps, and GEMS with fraction bars.",
        widgetId: "U1",
        overview:
          "Most Algebra I errors are really Unit 1 sign errors in disguise: overgeneralizing 'two negatives make a positive' to subtraction (-6 - 4), confusing -3² with (-3)², or ignoring implied grouping on fraction bars.",
        skills: {
          "U1.S1": {
            summary:
              "Absolute value |a| measures distance from 0, so it is never negative. When a minus sign sits OUTSIDE the bars (-|a|), evaluate the absolute value first and apply the negation last.",
            contrastCard: {
              id: "u1-cc1",
              skill: "U1.S1",
              title: "Absolute Value vs. Outside Negation",
              leftTitle: "|-7| (Inside only)",
              rightTitle: "-|-7| (Outside minus)",
              steps: [
                { left: "|-7|", right: "-|-7|", note: "Compare where the minus signs sit relative to the bars." },
                { left: "= 7", right: "= -(7) = -7", note: "Distance from 0 is +7; the outside minus flips it to -7." }
              ]
            }
          },
          "U1.S2": {
            summary:
              "Use directed vectors on a number line: adding moves tail-to-tip, and subtracting rotates the second vector 180° (a - b ≡ a + (-b)). Two negatives add further negative (-6 - 4 = -10).",
            workedExample: {
              id: "u1-ex2",
              skill: "U1.S2",
              promptLatex: "-6 - 4",
              steps: [
                {
                  decision: {
                    question: "What is the value of -6 - 4?",
                    options: [
                      { label: "+10, because two negatives make a positive", correct: false, feedback: "Two negatives make a positive only when multiplying or dividing—not when adding two negative moves!" },
                      { label: "-10, because -6 + (-4) moves 4 units further left", correct: true, feedback: "Both vectors point left, so their magnitudes add in the negative direction." }
                    ]
                  },
                  latex: "-6 + (-4)",
                  annotation: "Rewrite subtraction as adding the opposite."
                },
                {
                  latex: "-10",
                  annotation: "Combine two left-pointing vectors."
                }
              ]
            }
          },
          "U1.S3": {
            summary:
              "Same signs give a positive product/quotient; opposite signs give negative. Keep zero division razor-sharp: 0 ÷ (-7) = 0, while (-7) ÷ 0 is Undefined.",
            contrastCard: {
              id: "u1-cc3",
              skill: "U1.S3",
              title: "Zero in Numerator vs. Zero in Denominator",
              leftTitle: "0 ÷ (-7)",
              rightTitle: "(-7) ÷ 0",
              steps: [
                { left: "\\text{Ask: } (-7) \\cdot ? = 0", right: "\\text{Ask: } 0 \\cdot ? = -7", note: "Rewrite every division as a missing-factor multiplication." },
                { left: "? = 0 \\text{ (Unique valid answer)}", right: "\\text{No number works} \\implies \\text{Undefined}", note: "Zero on top = 0; zero on bottom = Undefined." }
              ]
            }
          },
          "U1.S4": {
            summary:
              "Exponents bind tighter than a leading minus sign. Without parentheses, -3² means -(3²) = -9. With parentheses, (-3)² means (-3)(-3) = +9.",
            workedExample: {
              id: "u1-ex4",
              skill: "U1.S4",
              promptLatex: "-4^{2} \\text{ vs. } (-4)^{2}",
              steps: [
                {
                  decision: {
                    question: "In -4², what is the base being squared?",
                    options: [
                      { label: "Only 4 (the minus sign waits outside)", correct: true, feedback: "Exponents apply only to what sits immediately to their left unless grouped by parentheses." },
                      { label: "-4 (so the answer is +16)", correct: false, feedback: "That would be (-4)². Without parentheses, -4² = -(4 · 4) = -16." }
                    ]
                  },
                  latex: "-4^{2} = -(4 \\cdot 4) = -16",
                  annotation: "Evaluate 4² = 16 first, then apply the leading minus."
                },
                {
                  latex: "(-4)^{2} = (-4)(-4) = 16",
                  annotation: "Parentheses include the minus sign in the base."
                }
              ]
            }
          },
          "U1.S5": {
            summary:
              "GEMS stands for Grouping (parentheses, brackets, absolute value bars, AND fraction bars), Exponents, Multiplication/Division (strictly left to right), and Subtraction/Addition (strictly left to right).",
            errorDebugSkill: "U1.S5"
          }
        }
      },

      2: {
        unit: 2,
        title: "Unit 2: Rational Numbers",
        subtitle: "Reduced improper fractions, LCD alignment, pre-cancellation, complex fractions, and FDP benchmarks.",
        widgetId: "U2",
        overview:
          "Algebra I standardizes on reduced improper fractions rather than mixed numbers. Master GCF reduction, LCD alignment, and diagonal pre-cancellation before multiplying.",
        skills: {
          "U2.S1": {
            summary:
              "Divide numerator and denominator by their GCF and normalize the sign: a negative over a negative is positive, and a single negative belongs out front.",
            workedExample: {
              id: "u2-ex1",
              skill: "U2.S1",
              promptLatex: "\\frac{-18}{-24}",
              steps: [
                {
                  decision: {
                    question: "What happens to the two negative signs in -18 / -24?",
                    options: [
                      { label: "They cancel to a positive fraction (+18/24)", correct: true, feedback: "Negative divided by negative is positive." },
                      { label: "Keep one negative sign (-18/24)", correct: false, feedback: "Dividing two negatives yields a positive value." }
                    ]
                  },
                  latex: "\\frac{18}{24}",
                  annotation: "Normalize the sign first."
                },
                { latex: "\\frac{3}{4}", annotation: "Divide numerator and denominator by GCF = 6." }
              ]
            }
          },
          "U2.S2": {
            summary:
              "Never add or subtract denominators straight across. Scale both fractions to the Least Common Denominator (LCD), combine signed numerators, and reduce.",
            errorDebugSkill: "U2.S2"
          },
          "U2.S3": {
            summary:
              "To divide fractions, multiply by the reciprocal of the divisor (second fraction). Only pre-cancel diagonally AFTER rewriting division as multiplication.",
            workedExample: {
              id: "u2-ex3",
              skill: "U2.S3",
              promptLatex: "-\\frac{4}{9} \\div \\frac{2}{3}",
              steps: [
                {
                  decision: {
                    question: "Which fraction gets flipped to its reciprocal?",
                    options: [
                      { label: "The divisor (2/3 becomes 3/2)", correct: true, feedback: "Always keep the first fraction and multiply by the reciprocal of the second." },
                      { label: "The dividend (-4/9 becomes -9/4)", correct: false, feedback: "Flipping the first fraction gives the reciprocal of the true answer." }
                    ]
                  },
                  latex: "-\\frac{4}{9} \\cdot \\frac{3}{2}",
                  annotation: "Multiply by the reciprocal of 2/3."
                },
                { latex: "-\\frac{2}{3}", annotation: "Pre-cancel 4÷2 = 2 and 9÷3 = 3." }
              ]
            }
          },
          "U2.S4": {
            summary:
              "A complex fraction is simply a division problem stacked vertically. Combine any addition/subtraction in the top or bottom first, then multiply by the reciprocal of the bottom.",
            contrastCard: {
              id: "u2-cc4",
              skill: "U2.S4",
              title: "Simple vs. Combined Complex Fractions",
              leftTitle: "Single Fractions",
              rightTitle: "Combined Numerator",
              steps: [
                { left: "\\dfrac{-3/4}{9/10}", right: "\\dfrac{1/2 + 1/3}{5/6}", note: "Combine any sums/differences above or below the main bar first." },
                { left: "-\\frac{3}{4} \\cdot \\frac{10}{9} = -\\frac{5}{6}", right: "\\frac{5/6}{5/6} = \\frac{5}{6} \\cdot \\frac{6}{5} = 1", note: "Rewrite the main bar as multiplication by the reciprocal." }
              ]
            }
          },
          "U2.S5": {
            summary:
              "Memorize the core eighth, quarter, fifth, and third FDP benchmarks so you can switch between decimals and fractions mentally without a calculator."
          }
        }
      },

      3: {
        unit: 3,
        title: "Unit 3: Algebraic Expressions & Structure",
        subtitle: "Parenthesized negative substitution, sign-locked like terms, negative distribution traps, GCF factoring, and phrase translation.",
        widgetId: "U3",
        overview:
          "Expressions do not have an equals sign—your goal is to rewrite them in simpler equivalent form without breaking order of operations or dropping leading signs.",
        skills: {
          "U3.S1": {
            summary:
              "Always wrap negative substitutions in parentheses before applying exponents: evaluating -x² at x = -3 gives -(-3)² = -9, not +9."
          },
          "U3.S2": {
            summary:
              "Every term owns the sign directly in front of it. Combine only terms with identical variable-exponent parts (x²y and xy do NOT combine)."
          },
          "U3.S3": {
            summary:
              "In expressions like 5 - 2(3x - 4), multiplication binds tighter than subtraction. Distribute -2 to BOTH terms inside the parentheses before combining with 5.",
            workedExample: {
              id: "u3-ex2",
              skill: "U3.S3",
              promptLatex: "5 - 2(3x - 4)",
              steps: [
                {
                  decision: {
                    question: "Which operation must happen first?",
                    options: [
                      { label: "Subtract 5 - 2 first", correct: false, feedback: "Illegal: 2 is multiplied by (3x - 4). At x = 2: 5 - 2(2) = 1, not 3(2) = 6." },
                      { label: "Distribute -2 across (3x - 4)", correct: true, feedback: "Multiplication comes before subtraction, and the minus sign belongs to the 2." }
                    ]
                  },
                  latex: "5 - 6x + 8",
                  annotation: "Distribute -2 to 3x (-6x) and to -4 (+8)."
                },
                { latex: "-6x + 13", annotation: "Combine constant like terms: 5 + 8 = 13." }
              ]
            },
            errorDebugSkill: "U3.S3"
          },
          "U3.S4": {
            summary:
              "Factoring out the GCF reverses the distributive property. Pull out the GREATEST common factor—and when the leading term is negative, factor out the negative GCF and flip every inner sign."
          },
          "U3.S5": {
            summary:
              "Watch English-to-algebra order traps: '7 less than twice n' reverses to 2n - 7, whereas '7 decreased by twice n' stays 7 - 2n."
          }
        }
      },

      4: {
        unit: 4,
        title: "Unit 4: Linear Equations in One Variable",
        subtitle: "Systematic inverse operations, special cases (No Solution vs. All Real), clearing fractions, literal formulas, and 4-box modeling.",
        widgetId: "U4",
        overview:
          "Move past mental guess-and-check to systematic balance operations that handle negative fractions, variables on both sides, and literal formulas like Ax + By = C.",
        skills: {
          "U4.S1": {
            summary:
              "Undo addition/subtraction first, then multiply by the reciprocal of the coefficient (or clear a fraction bar by multiplying both sides by the denominator)."
          },
          "U4.S2": {
            summary:
              "Simplify each side (distribute and combine like terms) before moving terms across the equals sign. Leave non-integer answers as reduced improper fractions."
          },
          "U4.S3": {
            summary:
              "Distinguish carefully between three outcomes: kx = 0 gives the valid solution x = 0; a true identity (0 = 0) means All Real Numbers; a contradiction (3 = -5) means No Solution."
          },
          "U4.S4": {
            summary:
              "Clear fractions in one step by multiplying EVERY term on both sides—especially standalone integer constants—by the LCD.",
            errorDebugSkill: "U4.S4"
          },
          "U4.S5": {
            summary:
              "Literal equations follow the exact same inverse steps as numeric equations. Solving Ax + By = C for y directly unlocks Unit 8 slope-intercept form.",
            contrastCard: {
              id: "u4-cc5",
              skill: "U4.S5",
              title: "Numeric vs. Literal Equation in Lockstep",
              leftTitle: "Numeric: 2x + 3y = 12",
              rightTitle: "Literal: Ax + By = C",
              steps: [
                { left: "2x + 3y = 12", right: "Ax + By = C", note: "Goal: isolate y on the left." },
                { left: "3y = 12 - 2x", right: "By = C - Ax", note: "Subtract the x-term from both sides." },
                { left: "y = \\frac{12 - 2x}{3} = -\\frac{2}{3}x + 4", right: "y = \\frac{C - Ax}{B}", note: "Divide EVERY term on the right by the coefficient of y." }
              ]
            }
          },
          "U4.S6": {
            summary:
              "Use the 4-Box Scaffolder to separate English modeling from algebraic solving: Define the unknown → Build the equation → Solve → Sanity-check your units.",
            hasWordScaffold: true
          }
        }
      },

      5: {
        unit: 5,
        title: "Unit 5: Linear Inequalities",
        subtitle: "Variable-on-right reading, sign-flip proof vs. phantom flip, multi-step inequalities, and compound AND / OR.",
        widgetId: "U5",
        overview:
          "Inequalities mirror linear equations with one geometric twist: multiplying or dividing both sides by a negative reflects the entire number line across 0, flipping the comparison symbol.",
        skills: {
          "U5.S1": {
            summary:
              "Always read inequalities starting from the variable x. If x sits on the right (-4 ≥ x), rewrite it as x ≤ -4 before graphing—never blindly follow the arrow tip."
          },
          "U5.S2": {
            summary:
              "Flip the inequality sign ONLY when multiplying or dividing by a negative number. Dividing 4x < -20 by positive 4 does NOT flip the sign!",
            errorDebugSkill: "U5.S2"
          },
          "U5.S3": {
            summary:
              "Distribute negatives and combine like terms first, collect variable terms, and check the sign of your final divisor."
          },
          "U5.S4": {
            summary:
              "For sandwiched compound AND inequalities (a < -mx + b ≤ c), apply every step to all three parts—and if you divide by a negative, flip BOTH inequality symbols."
          },
          "U5.S5": {
            summary:
              "Match boundary words to exact symbols: 'at most' / 'no more than' (≤), 'at least' (≥), 'fewer than' (<), and 'exceeds' (>)."
          }
        }
      },

      6: {
        unit: 6,
        title: "Unit 6: Ratios, Proportions & Percent Change",
        subtitle: "Unit rates, proportional tables, protected binomial cross-products, dimensional analysis, and reverse-percent multipliers.",
        widgetId: "U6",
        overview:
          "Use parentheses to protect binomials in proportions, cancel diagonal units in dimensional analysis, and rely on Part = Rate × Whole and (1 ± r)P multipliers instead of guesswork.",
        skills: {
          "U6.S1": {
            summary:
              "A table is proportional if and only if y/x is constant across EVERY row. A hidden starting offset (+b) breaks proportionality even when Δy is constant."
          },
          "U6.S2": {
            summary:
              "When cross-multiplying a proportion with a binomial numerator like (x + 3)/4 = 5/2, wrap (x + 3) in parentheses so you distribute to both terms.",
            errorDebugSkill: "U6.S2"
          },
          "U6.S3": {
            summary:
              "Arrange conversion fractions so unwanted units sit diagonally opposite (one in numerator, one in denominator) and cancel cleanly before multiplying."
          },
          "U6.S4": {
            summary:
              "Every mental-math percent problem fits Part = Rate × Whole. Identify which of the three slots is unknown and solve cleanly."
          },
          "U6.S5": {
            summary:
              "Percent change always divides by the ORIGINAL value. For reverse-percent (e.g., $80 after 20% off), solve 0.80P = 80 → P = $100 rather than adding 20% back onto $80."
          }
        }
      },

      7: {
        unit: 7,
        title: "Unit 7: Exponents, Roots & Scientific Notation",
        subtitle: "Exponent laws with coefficients, zero & negative exponents, root bounding, exact simplified radicals, and scientific notation.",
        widgetId: "U7",
        overview:
          "Understand exponent rules by expanding into repeated factors so product, power-of-a-power, and negative-exponent rules never collide.",
        skills: {
          "U7.S1": {
            summary:
              "Multiplying matching bases ADDS exponents; raising a power to a power MULTIPLIES exponents; never forget to raise numeric coefficients inside parentheses to the outer power.",
            errorDebugSkill: "U7.S1"
          },
          "U7.S2": {
            summary:
              "Any nonzero base to the 0 power equals 1 (watch 5x⁰ = 5 vs. (5x)⁰ = 1). A negative exponent means reciprocal (2⁻³ = 1/8), NEVER a negative number."
          },
          "U7.S3": {
            summary:
              "Know perfect squares 1²–15² and cubes 1³–6³ cold, and trap non-square radicands between consecutive perfect squares to bound √n."
          },
          "U7.S4": {
            summary:
              "Extract the LARGEST perfect square factor so the remaining radicand is square-free (√72 = √(36·2) = 6√2, not 2√18)."
          },
          "U7.S5": {
            summary:
              "Normalized scientific notation requires 1 ≤ |mantissa| < 10. If a product gives 20 × 10⁸, shrink the mantissa by 10× and grow the exponent by +1 → 2 × 10⁹."
          }
        }
      },

      8: {
        unit: 8,
        title: "Unit 8: Coordinate Plane & Linear Relationships",
        subtitle: "Quadrants & axes, slope with double negatives, intercepts, rearranging Ax + By = C, non-unit tables, and interpreting m & b.",
        widgetId: "U8",
        overview:
          "Connect equations, tables, and graphs into one unified picture. Always compute rise over run (Δy / Δx) and divide by Δx even when tables skip x-values.",
        skills: {
          "U8.S1": {
            summary:
              "Ordered pairs (x, y) move horizontally first, then vertically. Points with a 0 coordinate sit ON an axis, not inside a quadrant."
          },
          "U8.S2": {
            summary:
              "Slope m = (y₂ - y₁)/(x₂ - x₁) measures rise over run. Wrap negative coordinates in parentheses, keep subtraction order consistent, and remember: horizontal = 0, vertical = Undefined.",
            errorDebugSkill: "U8.S2"
          },
          "U8.S3": {
            summary:
              "To find intercepts of Ax + By = C, set y = 0 for the x-intercept (x, 0) and set x = 0 for the y-intercept (0, y)."
          },
          "U8.S4": {
            summary:
              "Rearrange Ax + By = C into y = mx + b using Unit 4 literal steps, plot (0, b), and step by rise/run. Remember y = c is horizontal and x = c is vertical."
          },
          "U8.S5": {
            summary:
              "When writing y = mx + b from a table, always divide Δy by Δx (never assume Δx = 1). If x = 0 is missing, substitute one point into y = mx + b to solve for b."
          },
          "U8.S6": {
            summary:
              "In real-world linear models like V = 500 - 15t, b (500) is the starting value at t = 0 and m (-15) is the signed rate of change per unit of t."
          }
        }
      },

      9: {
        unit: 9,
        title: "Unit 9: Formula Geometry & Data",
        subtitle: "Algebraic angle pairs, exact π area & volume, Pythagorean triples/radicals, and mean/median/missing-value data.",
        widgetId: "U9",
        overview:
          "Treat geometry formulas as Unit 4 literal equations attached to diagrams. Keep answers exact in terms of π or simplified radicals unless an item explicitly unlocks the built-in calculator.",
        skills: {
          "U9.S1": {
            summary:
              "Translate angle relationships into Unit 4 linear equations: complementary = 90°, supplementary & triangle sum = 180°, vertical angles = equal. Check whether the question asks for x or the angle measure."
          },
          "U9.S2": {
            summary:
              "Watch diameter vs. radius: always halve d to get r before squaring in A = πr². Leave circle answers exact in terms of π."
          },
          "U9.S3": {
            summary:
              "Use V = lwh for prisms and V = πr²h for cylinders (exact in π). To find a missing height h, substitute known values and solve the linear equation."
          },
          "U9.S4": {
            summary:
              "In a² + b² = c², the hypotenuse c (opposite the 90° corner) ALWAYS goes alone. Subtract c² - a² when finding a missing leg, and never forget the final square root.",
            errorDebugSkill: "U9.S4"
          },
          "U9.S5": {
            summary:
              "ALWAYS sort the list from least to greatest before finding the median. For missing-score mean problems, multiply the target mean by the TOTAL number of scores (including x)."
          }
        }
      }
    }
  };

  if (typeof global !== "undefined") global.LessonsData = LessonsData;
  if (typeof module !== "undefined" && module.exports) module.exports = LessonsData;
})(typeof window !== "undefined" ? window : globalThis);
