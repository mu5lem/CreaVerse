import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const MATH_SCALE_A: ScaleLabSpec[] = [
  // ── MIDDLE SCHOOL (20) ───────────────────────────────────────────────────────
  buildScaleSpec({
    id: "math-ms-prime-sieve-factors",
    title: "Prime Factor Tree & Sieve",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Number Theory",
    equation: "n = p_1^{a_1} p_2^{a_2}\\cdots",
    summary: "Explore divisor counts and prime density across integers up to 200.",
    keyTakeaway: "Every integer greater than 1 breaks into a unique product of primes.",
    scene: "stats_prob",
    c1: ["Target Integer n", 12, 180, 1, "", 72],
    c2: ["Modulus k", 2, 12, 1, "", 6],
    calc: (n, k) => {
      let divs = 0,
        rem = n;
      const pf: number[] = [];
      for (let i = 1; i <= n; i++) if (n % i === 0) divs++;
      let d = 2;
      while (rem > 1 && d * d <= rem) {
        while (rem % d === 0) {
          pf.push(d);
          rem /= d;
        }
        d++;
      }
      if (rem > 1) pf.push(rem);
      return {
        m: [
          ["Prime Factors", pf.join("x"), ""],
          ["Divisor Count", `${divs}`, "div"],
          ["n mod k", `${n % k}`, "rem"],
          ["Type", divs === 2 ? "Prime" : "Composite", ""],
        ],
        r1: Math.min(1, divs / 16),
        r2: n / 180,
        curve: (x) => {
          const m = Math.max(2, Math.round(x * 180));
          return 1 / Math.log(m + 2);
        },
        axes: ["Range n", "Prime Dens"],
        state: `${n} = ${pf.join("·")}`,
        title: "Fundamental Theorem of Arithmetic",
        body: "Highly composite numbers like 72 or 120 pack many factors for easy sharing.",
        sum: `${n}=${pf.join("x")}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-lcm-gcd-gears",
    title: "LCM & GCD Meshing Gears",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Arithmetic",
    equation: "\\text{LCM}(a,b) = \\frac{ab}{\\text{GCD}(a,b)}",
    summary: "See when two meshing gear teeth align again using Least Common Multiple.",
    keyTakeaway: "Coprime gear tooth counts maximize turns before wear patterns repeat.",
    scene: "geometry_measure",
    c1: ["Gear A Teeth", 6, 36, 1, "teeth", 12],
    c2: ["Gear B Teeth", 6, 36, 1, "teeth", 18],
    calc: (a, b) => {
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      const g = gcd(a, b);
      const lcm = (a * b) / g;
      return {
        m: [
          ["GCD (HCF)", `${g}`, ""],
          ["LCM Teeth", `${lcm}`, "teeth"],
          ["A Turns to Align", `${lcm / a}`, "rev"],
          ["Ratio", `${a / g}:${b / g}`, ""],
        ],
        r1: g / 18,
        r2: Math.min(1, lcm / 240),
        curve: (x) => (x * 30 + 6) / 36,
        axes: ["Teeth Ratio", "Sync"],
        state: `Sync at ${lcm} teeth`,
        title: "Euclidean Alignment",
        body: "Gear A makes LCM/A turns and Gear B makes LCM/B turns before teeth rematch.",
        sum: `LCM=${lcm}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-integer-numberline",
    title: "Signed Integer Hop Builder",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Number Sense",
    equation: "x = a + (-b)",
    summary: "Add and subtract positive and negative elevation steps across zero.",
    keyTakeaway: "Subtracting a negative jumps right on the number line just like adding positive.",
    scene: "cartesian_plot",
    c1: ["Start Value a", -15, 15, 1, "", -4],
    c2: ["Step Shift b", -15, 15, 1, "", 9],
    mode: ["Add (a + b)", "Subtract (a - b)"],
    calc: (a, b, _, m) => {
      const res = m === "a" ? a + b : a - b;
      return {
        m: [
          ["Result x", `${res}`, ""],
          ["Distance |x|", `${Math.abs(res)}`, "units"],
          ["Opposite (-x)", `${-res}`, ""],
          ["Sign", res === 0 ? "Zero" : res > 0 ? "Positive" : "Negative", ""],
        ],
        r1: (res + 30) / 60,
        r2: Math.abs(res) / 30,
        curve: (x) => (a + (m === "a" ? b : -b) * x + 30) / 60,
        axes: ["Step", "Position"],
        state: `${a} ${m === "a" ? "+" : "-"} (${b}) = ${res}`,
        title: "Directed Vector Shifts",
        body: "Negation flips direction; distance from zero is always positive magnitude.",
        sum: `x=${res}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-fraction-area-grid",
    title: "Fraction Multiplication Area Quilt",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Fractions",
    equation: "\\frac{a}{d_1} \\times \\frac{b}{d_2} = \\frac{ab}{d_1 d_2}",
    summary: "Overlay horizontal and vertical fraction bars to visualize fraction products.",
    keyTakeaway: "Multiplying two proper fractions yields a smaller overlap rectangle.",
    scene: "geometry_measure",
    c1: ["Part A (of 8)", 1, 8, 1, "/8", 5],
    c2: ["Part B (of 6)", 1, 6, 1, "/6", 4],
    calc: (a, b) => {
      const num = a * b,
        den = 48;
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      const g = gcd(num, den);
      return {
        m: [
          ["Product", `${num}/${den}`, ""],
          ["Simplified", `${num / g}/${den / g}`, ""],
          ["Decimal", (num / den).toFixed(3), ""],
          ["Percent", ((num / den) * 100).toFixed(1), "%"],
        ],
        r1: a / 8,
        r2: b / 6,
        curve: (x) => (x * a * b) / 48,
        axes: ["Width", "Area"],
        state: `${a}/8 x ${b}/6 = ${num / g}/${den / g}`,
        title: "Area Overlap Model",
        body: "Shared overlap squares show why numerators and denominators multiply directly.",
        sum: `${num / g}/${den / g}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-proportional-recipe",
    title: "Proportional Ratio & Tape Diagram",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Ratios",
    equation: "\\frac{A}{B} = k",
    summary: "Scale paint pigment ratios smoothly while preserving exact color hue.",
    keyTakeaway: "Equivalent ratios lie along a straight line passing through the origin (0,0).",
    scene: "stats_prob",
    c1: ["Blue Parts", 1, 10, 1, "cups", 3],
    c2: ["Scale Batch", 1, 8, 0.5, "x", 2.5],
    calc: (blue, k) => {
      const red = 2 * k,
        totB = blue * k;
      const pct = (totB / (totB + red)) * 100;
      return {
        m: [
          ["Total Blue", totB.toFixed(1), "cups"],
          ["Total Red", red.toFixed(1), "cups"],
          ["Constant k", (blue / 2).toFixed(2), "B/R"],
          ["Blue Mix %", pct.toFixed(0), "%"],
        ],
        r1: pct / 100,
        r2: k / 8,
        curve: (x) => (x * blue) / (blue + 2),
        axes: ["Batch", "Blue"],
        state: `${totB.toFixed(1)}B : ${red.toFixed(1)}R`,
        title: "Constant of Proportionality",
        body: "Scaling both quantities equally leaves the percentage mixture invariant.",
        sum: `${pct.toFixed(0)}%B`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-balance-one-step-eq",
    title: "Algebra Balance Scale Solver",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Pre-Algebra",
    equation: "ax + b = c \\implies x = \\frac{c-b}{a}",
    summary: "Remove weights symmetrically from both pans to isolate unknown mass x.",
    keyTakeaway: "Whatever operation is applied to one pan must preserve equality on the other.",
    scene: "cartesian_plot",
    c1: ["Multiplier a", 1, 8, 1, "boxes", 3],
    c2: ["Left Constant b", 0, 15, 1, "kg", 4],
    c3: ["Right Total c", 5, 45, 1, "kg", 19],
    calc: (a, b, c) => {
      const x = (c - b) / a;
      return {
        m: [
          ["Unknown x", x.toFixed(2), "kg"],
          ["LHS Check", (a * x + b).toFixed(1), "kg"],
          ["Balance", Math.abs(a * x + b - c) < 0.01 ? "Level" : "Tilted", ""],
          ["Slope a", `${a}`, ""],
        ],
        r1: Math.min(1, Math.max(0.05, (x + 2) / 14)),
        r2: (c - b) / 45,
        curve: (u) => Math.min(1, Math.max(0, (a * u * 10 + b) / 45)),
        axes: ["x", "ax+b"],
        state: `x = ${x.toFixed(2)}`,
        title: "Inverse Operations",
        body: "Subtract b first, then divide by coefficient a to isolate x.",
        sum: `x=${x.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-coordinate-reflections",
    title: "4-Quadrant Reflection Mapper",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Coordinate Plane",
    equation: "(x,y) \\to (-x, y)\\text{ or }(x,-y)",
    summary: "Reflect coordinate vertices across the x-axis, y-axis, or origin and inspect signs.",
    keyTakeaway: "Axis reflections flip the opposite coordinate sign while preserving distance.",
    scene: "cartesian_plot",
    c1: ["Point X", -10, 10, 1, "", 6],
    c2: ["Point Y", -10, 10, 1, "", 4],
    mode: ["Reflect Y-Axis", "Reflect X-Axis"],
    calc: (x, y, _, m) => {
      const rx = m === "a" ? -x : x,
        ry = m === "a" ? y : -y;
      const dist = Math.hypot(x - rx, y - ry);
      return {
        m: [
          ["Image (x',y')", `(${rx}, ${ry})`, ""],
          ["Span Distance", dist.toFixed(1), "u"],
          ["Radius r", Math.hypot(x, y).toFixed(2), "u"],
          ["Axis Flip", m === "a" ? "x -> -x" : "y -> -y", ""],
        ],
        r1: (rx + 10) / 20,
        r2: (ry + 10) / 20,
        curve: (t) => (y + (ry - y) * t + 10) / 20,
        axes: ["X", "Y"],
        state: `(${x},${y}) -> (${rx},${ry})`,
        title: "Rigid Isometry Mapping",
        body: "Mirroring leaves vector length from the origin unchanged.",
        sum: `(${rx},${ry})`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-trapezoid-area-shear",
    title: "Parallelogram & Trapezoid Area",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Geometry",
    equation: "A = \\frac{b_1 + b_2}{2} \\cdot h",
    summary:
      "Adjust top base, bottom base, and altitude to discover why average base times height works.",
    keyTakeaway:
      "When top base equals bottom base, the trapezoid area simplifies to parallelogram b·h.",
    scene: "geometry_measure",
    c1: ["Top Base b1", 2, 16, 1, "cm", 6],
    c2: ["Bottom Base b2", 4, 20, 1, "cm", 12],
    c3: ["Height h", 2, 14, 1, "cm", 7],
    calc: (b1, b2, h) => {
      const avg = (b1 + b2) / 2;
      const area = avg * h;
      return {
        m: [
          ["Area", area.toFixed(1), "cm²"],
          ["Midsegment", avg.toFixed(1), "cm"],
          ["Height h", `${h}`, "cm"],
          ["Shape", b1 === b2 ? "Parallelogram" : "Trapezoid", ""],
        ],
        r1: area / 240,
        r2: avg / 18,
        curve: (x) => ((x * 20 + b1) * h) / 480,
        axes: ["Base b2", "Area"],
        state: `Area = ${area.toFixed(1)} cm²`,
        title: "Midsegment Rectangle Cut",
        body: "Two identical trapezoids flipped head-to-tail form a parallelogram of base (b1+b2).",
        sum: `A=${area.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-rectangular-prism-net",
    title: "Cuboid Surface Area vs Volume",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "3D Geometry",
    equation: "SA = 2(lw+lh+wh),\\;V = lwh",
    summary: "Optimize carton dimensions to minimize cardboard surface area for a given volume.",
    keyTakeaway: "A cube minimizes cardboard surface area per unit volume.",
    scene: "geometry_measure",
    c1: ["Length l", 2, 16, 1, "cm", 8],
    c2: ["Width w", 2, 16, 1, "cm", 6],
    c3: ["Height h", 2, 16, 1, "cm", 5],
    calc: (l, w, h) => {
      const vol = l * w * h;
      const sa = 2 * (l * w + l * h + w * h);
      return {
        m: [
          ["Volume V", vol.toFixed(0), "cm³"],
          ["Surface SA", sa.toFixed(0), "cm²"],
          ["SA / V", (sa / vol).toFixed(2), "/cm"],
          ["Space Diag", Math.hypot(l, w, h).toFixed(1), "cm"],
        ],
        r1: Math.min(1, vol / 2000),
        r2: Math.min(1, sa / 1100),
        curve: (x) => Math.min(1, ((2 + x * 14) * w * h) / 2000),
        axes: ["Length", "Volume"],
        state: `V=${vol} cm³`,
        title: "Packaging Efficiency",
        body: "Flat elongated cartons waste far more surface material than compact cubes.",
        sum: `V=${vol},SA=${sa}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-cylinder-volume-pi",
    title: "Cylinder Volume & Radius Squared",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Mensuration",
    equation: "V = \\pi r^2 h",
    summary: "Compare doubling cylinder height vs doubling cylinder radius on liquid capacity.",
    keyTakeaway: "Doubling radius quadruples cylinder volume because radius is squared.",
    scene: "geometry_measure",
    c1: ["Radius r", 1, 10, 0.5, "cm", 4],
    c2: ["Height h", 2, 20, 1, "cm", 10],
    calc: (r, h) => {
      const vol = Math.PI * r * r * h;
      const csa = 2 * Math.PI * r * h;
      return {
        m: [
          ["Volume V", vol.toFixed(1), "cm³"],
          ["Curved Area", csa.toFixed(1), "cm²"],
          ["Base Area", (Math.PI * r * r).toFixed(1), "cm²"],
          ["In Liters", (vol / 1000).toFixed(2), "L"],
        ],
        r1: Math.min(1, vol / 3200),
        r2: r / 10,
        curve: (x) => Math.pow(x, 2),
        axes: ["Radius", "Volume"],
        state: `V = ${vol.toFixed(0)} cm³`,
        title: "Quadratic Radius Scaling",
        body: "Unrolling the lateral wall reveals a clean 2πr × h rectangle.",
        sum: `V=${vol.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-mean-median-outlier",
    title: "Mean vs Median Outlier Pull",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Statistics",
    equation: "\\bar{x} = \\frac{\\sum x_i}{n}",
    summary:
      "Drag one extreme outlier score higher and watch the arithmetic mean chase it while median holds steady.",
    keyTakeaway:
      "Median resists extreme outliers, making it ideal for skewed salaries or house prices.",
    scene: "stats_prob",
    c1: ["Outlier Value", 10, 200, 5, "pts", 95],
    c2: ["Group Base Mean", 30, 70, 5, "pts", 50],
    calc: (out, base) => {
      const arr = [base - 8, base - 3, base, base + 4, out].sort((a, b) => a - b);
      const mean = arr.reduce((s, v) => s + v, 0) / 5;
      const median = arr[2];
      const iqr = arr[3] - arr[1];
      return {
        m: [
          ["Mean", mean.toFixed(1), "pts"],
          ["Median", median.toFixed(1), "pts"],
          ["Skew Gap", (mean - median).toFixed(1), "pts"],
          ["Range", `${arr[4] - arr[0]}`, "pts"],
        ],
        r1: mean / 110,
        r2: median / 110,
        curve: (x) => (4 * base + 10 + x * 190) / 5 / 110,
        axes: ["Outlier", "Mean"],
        state: `Mean=${mean.toFixed(1)} vs Med=${median}`,
        title: "Center Resistance",
        body: "Because the median only reads rank middle, extreme values cannot skew it.",
        sum: `Mean=${mean.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-spinner-compound-prob",
    title: "Two-Spinner Probability Grid",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Probability",
    equation: "P(A \\cap B) = P(A) \\cdot P(B)",
    summary: "Multiply independent probabilities across colored sectors of two spinners.",
    keyTakeaway: "Independent compound events multiply row-by-column inside the sample space grid.",
    scene: "stats_prob",
    c1: ["Spinner 1 Win %", 10, 90, 5, "%", 40],
    c2: ["Spinner 2 Win %", 10, 90, 5, "%", 50],
    calc: (p1, p2) => {
      const both = (p1 / 100) * (p2 / 100) * 100;
      const either = p1 + p2 - both;
      return {
        m: [
          ["Both Win", both.toFixed(1), "%"],
          ["At Least 1", either.toFixed(1), "%"],
          ["Neither", (100 - either).toFixed(1), "%"],
          ["Sample Space", "100", "%"],
        ],
        r1: both / 100,
        r2: either / 100,
        curve: (x) => x * (p2 / 100),
        axes: ["P(A)", "P(A & B)"],
        state: `P(Both) = ${both.toFixed(1)}%`,
        title: "Multiplicative Sample Grid",
        body: "Requirement of BOTH events shrinks total win probability below either spinner alone.",
        sum: `Both=${both.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-simple-interest-savings",
    title: "Simple vs Compound Piggy Bank",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Financial Math",
    equation: "I = Prt \\quad\\text{vs}\\quad A = P(1+r)^t",
    summary: "Compare linear simple interest against exponential compounding over years.",
    keyTakeaway: "Interest earned on prior interest bends compound savings sharply upward.",
    scene: "cartesian_plot",
    c1: ["Rate r %/yr", 2, 15, 0.5, "%", 7],
    c2: ["Years t", 1, 30, 1, "yr", 12],
    calc: (r, t) => {
      const p = 1000;
      const simp = p * (1 + (r / 100) * t);
      const comp = p * Math.pow(1 + r / 100, t);
      return {
        m: [
          ["Compound Bal", "$" + comp.toFixed(0), ""],
          ["Simple Bal", "$" + simp.toFixed(0), ""],
          ["Bonus Gain", "$" + (comp - simp).toFixed(0), ""],
          ["Rule of 72", (72 / r).toFixed(1), "yr/2x"],
        ],
        r1: Math.min(1, comp / 12000),
        r2: Math.min(1, simp / 12000),
        curve: (x) => Math.min(1, (p * Math.pow(1 + r / 100, x * 30)) / 12000),
        axes: ["Years", "Balance"],
        state: `Comp=$${comp.toFixed(0)}`,
        title: "Snowball Compounding",
        body: "72 divided by annual interest rate estimates exact doubling years.",
        sum: `A=$${comp.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-dilation-scale-factor",
    title: "Geometric Dilation & Similarity",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Transformations",
    equation: "A' = k^2 A,\\;P' = k P",
    summary:
      "Scale triangle vertices by factor k from origin and verify perimeter vs area scaling.",
    keyTakeaway: "Dilation multiplies lengths by k and multiplies enclosed area by k².",
    scene: "geometry_measure",
    c1: ["Scale Factor k", 0.5, 4.0, 0.25, "x", 2.0],
    c2: ["Base Side", 3, 10, 1, "cm", 5],
    calc: (k, s) => {
      const p0 = s * 3,
        p1 = p0 * k;
      const a0 = 0.433 * s * s,
        a1 = a0 * k * k;
      return {
        m: [
          ["Scaled Area", a1.toFixed(1), "cm²"],
          ["Area Factor k²", (k * k).toFixed(2), "x"],
          ["Perimeter P'", p1.toFixed(1), "cm"],
          ["Angles", "60°-60°-60°", "invariant"],
        ],
        r1: Math.min(1, k / 4),
        r2: Math.min(1, (k * k) / 16),
        curve: (x) => Math.pow((0.5 + x * 3.5) / 4, 2),
        axes: ["Scale k", "Area Ratio"],
        state: `Area scales ${k * k}x`,
        title: "Square-Scale Area Law",
        body: "Similar shapes preserve all interior angles while area grows quadratically.",
        sum: `k2=${(k * k).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-polygon-interior-angles",
    title: "Regular Polygon Angle Sum",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Polygons",
    equation: "\\Sigma\\theta = (n-2)\\cdot 180^\\circ",
    summary:
      "Increase polygon sides n from triangle up to 20-gon and inspect interior vs exterior angles.",
    keyTakeaway:
      "As sides increase, interior angles approach 180° while exterior angles always sum to 360°.",
    scene: "geometry_measure",
    c1: ["Number of Sides n", 3, 20, 1, "sides", 6],
    c2: ["Side Length", 2, 10, 1, "cm", 4],
    calc: (n, s) => {
      const sum = (n - 2) * 180;
      const eachInt = sum / n;
      const ext = 360 / n;
      return {
        m: [
          ["Each Interior", eachInt.toFixed(1), "°"],
          ["Each Exterior", ext.toFixed(1), "°"],
          ["Interior Sum", `${sum}`, "°"],
          ["Triangles", `${n - 2}`, "tri"],
        ],
        r1: eachInt / 180,
        r2: ext / 120,
        ang: ext,
        curve: (x) => {
          const k = 3 + x * 17;
          return ((k - 2) * 180) / k / 180;
        },
        axes: ["Sides n", "Angle °"],
        state: `${n}-gon: ${eachInt.toFixed(1)}°`,
        title: "Triangulation Formula",
        body: "Every n-gon partitions cleanly into n - 2 non-overlapping triangles.",
        sum: `Int=${eachInt.toFixed(1)}°`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-scientific-notation-pow10",
    title: "Powers of 10 & Scientific Scale",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Exponents",
    equation: "N = a \\times 10^b",
    summary:
      "Multiply and divide cosmic or atomic numbers by shifting exponent orders of magnitude.",
    keyTakeaway:
      "Multiplying powers of ten adds exponents cleanly without counting strings of zeros.",
    scene: "cartesian_plot",
    c1: ["Coefficient a", 1.0, 9.9, 0.1, "", 3.0],
    c2: ["Exponent b", -6, 9, 1, "10^b", 5],
    calc: (a, b) => {
      const sqA = a * a,
        adj = sqA >= 10 ? 1 : 0;
      const normA = sqA / (adj ? 10 : 1),
        normB = 2 * b + adj;
      return {
        m: [
          ["Number N", `${a.toFixed(1)}e${b >= 0 ? "+" : ""}${b}`, ""],
          ["Squared N²", `${normA.toFixed(2)}e${normB >= 0 ? "+" : ""}${normB}`, ""],
          ["Order Mag", `10^${b}`, ""],
          ["Scale", b >= 6 ? "Macro" : b <= -3 ? "Micro" : "Human", ""],
        ],
        r1: (b + 6) / 15,
        r2: a / 10,
        curve: (x) => x,
        axes: ["Exponent", "Log10 N"],
        state: `${a.toFixed(1)} × 10^${b}`,
        title: "Logarithmic Place Shift",
        body: "When mantissa products reach 10 or more, carry +1 to the base-10 exponent.",
        sum: `e${b}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-inequality-number-ray",
    title: "Linear Inequality Interval Solver",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Algebra",
    equation: "ax + b > c",
    summary:
      "Solve inequalities and see why multiplying or dividing by a negative flips the inequality sign.",
    keyTakeaway: "Dividing both sides by a negative reverses order on the number line.",
    scene: "cartesian_plot",
    c1: ["Coeff a", -5, 5, 1, "", -2],
    c2: ["Bound c - b", -20, 20, 2, "", 10],
    calc: (a, rhs) => {
      const safeA = a === 0 ? 1 : a;
      const bound = rhs / safeA;
      const sign = safeA < 0 ? "<" : ">";
      return {
        m: [
          ["Solution", `x ${sign} ${bound.toFixed(1)}`, ""],
          ["Coeff Sign", safeA < 0 ? "Negative (Flip!)" : "Positive", ""],
          ["Test x=0", 0 > rhs ? "True" : "False", ""],
          ["Boundary", bound.toFixed(2), "open"],
        ],
        r1: Math.min(1, Math.max(0.05, (bound + 15) / 30)),
        r2: Math.abs(safeA) / 5,
        curve: (x) => ((x * 20 - 10) * safeA + 40) / 80,
        axes: ["x", "ax"],
        state: `x ${sign} ${bound.toFixed(1)}`,
        title: "Order Reversal Property",
        body: "Since -6 < 4 becomes 6 > -4 upon negation, negative divisors flip > to <.",
        sum: `x${sign}${bound.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-stem-leaf-histogram",
    title: "Histogram Bin Width Explorer",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Data Displays",
    equation: "Bins = \\lceil Range / Width \\rceil",
    summary: "See how choosing coarse vs narrow bin widths reveals or hides bimodal clusters.",
    keyTakeaway: "Over-wide bins hide twin peaks while single-unit bins expose random noise.",
    scene: "stats_prob",
    c1: ["Bin Width", 2, 25, 1, "pts", 10],
    c2: ["Spread Sigma", 4, 20, 1, "pts", 10],
    calc: (bw, sig) => {
      const bins = Math.ceil(60 / bw);
      const peak = Math.min(100, (bw / (sig * 2.5)) * 100);
      return {
        m: [
          ["Active Bins", `${bins}`, "bars"],
          ["Peak Bar %", peak.toFixed(0), "%"],
          ["Detail Level", bw < 6 ? "Noisy" : bw > 18 ? "Coarse" : "Balanced", ""],
          ["Range Span", "60", "pts"],
        ],
        r1: bins / 30,
        r2: peak / 100,
        curve: (x) => Math.exp(-Math.pow((x - 0.5) / (sig / 30), 2)),
        axes: ["Score", "Freq"],
        state: `${bins} histogram bars`,
        title: "Distribution Resolution",
        body: "Ideal bin counts between 6 and 12 expose real skew without noise clutter.",
        sum: `Bins=${bins}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-pi-circle-unroll",
    title: "Archimedes Polygon Pi Approximator",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Circle Geometry",
    equation: "\\pi \\approx n \\sin(\\pi / n)",
    summary: "Inscribe regular n-gons inside a unit circle and watch perimeter converge to 2·pi.",
    keyTakeaway: "Even a 96-sided polygon pins pi within 3.141.",
    scene: "geometry_measure",
    c1: ["Polygon Sides n", 4, 96, 2, "sides", 12],
    c2: ["Diameter d", 1, 10, 1, "cm", 2],
    calc: (n, d) => {
      const piIn = n * Math.sin(Math.PI / n);
      const piOut = n * Math.tan(Math.PI / n);
      const circ = piIn * d;
      return {
        m: [
          ["Inscribed Pi", piIn.toFixed(5), ""],
          ["Circumscribed", piOut.toFixed(5), ""],
          ["Circumference", circ.toFixed(3), "cm"],
          ["Error vs Pi", ((Math.PI - piIn) * 1000).toFixed(2), "e-3"],
        ],
        r1: piIn / 3.2,
        r2: n / 96,
        curve: (x) => {
          const m = 4 + x * 92;
          return (m * Math.sin(Math.PI / m)) / Math.PI;
        },
        axes: ["Sides n", "Est/Pi"],
        state: `pi ≈ ${piIn.toFixed(4)}`,
        title: "Method of Exhaustion",
        body: "Sandwiching a circle between inner and outer polygons bounds π rigorously.",
        sum: `pi≈${piIn.toFixed(4)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ms-line-of-best-fit",
    title: "Scatterplot Trend Line Guesser",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Bivariate Data",
    equation: "\\hat{y} = mx + b,\\;SSR = \\sum (y-\\hat{y})^2",
    summary:
      "Dial slope m to minimize squared vertical residuals across noisy experimental points.",
    keyTakeaway: "The line of best fit balances vertical prediction errors above and below zero.",
    scene: "cartesian_plot",
    c1: ["Trial Slope m", 0.2, 3.0, 0.1, "", 1.4],
    c2: ["Data Noise", 0, 5, 0.5, "u", 1.5],
    calc: (m, noise) => {
      const err = Math.pow(m - 1.5, 2) * 38 + noise * 2.2;
      const r2 = Math.max(0, 1 - err / 95);
      return {
        m: [
          ["Residual Sum", err.toFixed(1), "SSR"],
          ["Fit R²", r2.toFixed(3), ""],
          ["True Slope", "1.50", ""],
          ["Quality", err < 5 ? "Best Fit!" : "Adjust Slope", ""],
        ],
        r1: r2,
        r2: Math.min(1, err / 80),
        curve: (x) => Math.min(1, (m * x * 10 + 1) / 32),
        axes: ["x", "y_hat"],
        state: `SSR=${err.toFixed(1)}, R²=${r2.toFixed(2)}`,
        title: "Least Squares Residual",
        body: "Minimizing squared residuals avoids positive and negative errors canceling falsely.",
        sum: `R2=${r2.toFixed(2)}`,
      };
    },
  }),

  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "math-hs-synthetic-remainder",
    title: "Polynomial Remainder & Factor Root",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Polynomials",
    equation: "P(a) = \\text{Remainder of } \\frac{P(x)}{x-a}",
    summary: "Slide test divisor x - a along a cubic polynomial to hunt exact zero roots.",
    keyTakeaway: "P(a) = 0 guarantees (x - a) divides the polynomial cleanly with zero remainder.",
    scene: "cartesian_plot",
    c1: ["Test Root a", -4, 5, 0.25, "", 2],
    c2: ["Shift Term k", -6, 6, 1, "", 0],
    calc: (a, k) => {
      const val = a * a * a - 3 * a * a - 4 * a + 12 + k;
      return {
        m: [
          ["Remainder P(a)", val.toFixed(2), ""],
          ["Factor Status", Math.abs(val) < 0.1 ? "(x-a) Factor!" : "Non-zero Rem", ""],
          ["Cubic Degree", "3", ""],
          ["Slope P'(a)", (3 * a * a - 6 * a - 4).toFixed(1), ""],
        ],
        r1: Math.min(1, Math.max(0.05, (val + 25) / 50)),
        r2: (a + 4) / 9,
        curve: (x) => {
          const u = -3 + x * 7;
          return Math.min(1, Math.max(0, (u * u * u - 3 * u * u - 4 * u + 12 + k + 25) / 50));
        },
        axes: ["x", "P(x)"],
        state: `P(${a}) = ${val.toFixed(2)}`,
        title: "Root Intercept Theorem",
        body: "Cubic curves cross the x-axis at real polynomial roots.",
        sum: `P(${a})=${val.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-arithmetic-geometric-series",
    title: "Arithmetic vs Geometric Sum Model",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Sequences",
    equation: "S_n = \\frac{a(r^n - 1)}{r - 1}",
    summary: "Contrast cumulative sums of arithmetic steps vs geometric ratio growth.",
    keyTakeaway: "When |r| < 1, an infinite geometric series converges cleanly to a / (1 - r).",
    scene: "cartesian_plot",
    c1: ["Common Ratio r", 0.4, 1.5, 0.05, "", 0.8],
    c2: ["Terms n", 2, 20, 1, "terms", 10],
    calc: (r, n) => {
      const a1 = 10;
      const sn = Math.abs(r - 1) < 0.001 ? a1 * n : (a1 * (Math.pow(r, n) - 1)) / (r - 1);
      const sInf = r < 1 ? (a1 / (1 - r)).toFixed(1) : "Diverges";
      return {
        m: [
          ["Partial Sum Sn", sn.toFixed(1), ""],
          ["Nth Term an", (a1 * Math.pow(r, n - 1)).toFixed(2), ""],
          ["S_infinity", `${sInf}`, ""],
          ["Behavior", r < 1 ? "Convergent" : "Growing", ""],
        ],
        r1: Math.min(1, sn / 350),
        r2: n / 20,
        curve: (x) => Math.min(1, Math.pow(r, x * 15) / 3),
        axes: ["Term k", "ak"],
        state: `Sn = ${sn.toFixed(1)}`,
        title: "Convergence Criterion",
        body: "Decay ratios strictly below 1 shrink trailing terms faster than partial sums explode.",
        sum: `Sn=${sn.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-law-of-cosines-triangle",
    title: "Law of Cosines Oblique Triangle",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Trigonometry",
    equation: "c^2 = a^2 + b^2 - 2ab\\cos C",
    summary: "Generalize Pythagoras to acute and obtuse triangles by sweeping included angle C.",
    keyTakeaway: "At C = 90°, cos(90°) = 0 and the Law of Cosines reduces exactly to a² + b² = c².",
    scene: "geometry_measure",
    c1: ["Side a", 3, 15, 0.5, "cm", 7],
    c2: ["Side b", 3, 15, 0.5, "cm", 9],
    c3: ["Angle C", 15, 165, 5, "°", 60],
    calc: (a, b, ang) => {
      const rad = (ang * Math.PI) / 180;
      const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));
      const area = 0.5 * a * b * Math.sin(rad);
      return {
        m: [
          ["Side c", c.toFixed(2), "cm"],
          ["Triangle Area", area.toFixed(1), "cm²"],
          ["Cos Term", (-2 * a * b * Math.cos(rad)).toFixed(1), ""],
          ["Type", ang === 90 ? "Right" : ang > 90 ? "Obtuse" : "Acute", ""],
        ],
        r1: c / 30,
        r2: ang / 180,
        ang,
        curve: (x) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(x * Math.PI)) / 30,
        axes: ["Angle C", "Side c"],
        state: `c = ${c.toFixed(2)} cm`,
        title: "Generalized Pythagoras",
        body: "Obtuse angles yield negative cosines, lengthening side c past the right-angle hypotenuse.",
        sum: `c=${c.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-logarithm-ph-decibel",
    title: "Logarithmic Inverse of Exponentials",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Logarithms",
    equation: "y = \\log_b(x) \\iff b^y = x",
    summary: "Reflect exponential curves across y = x and solve log equations for different bases.",
    keyTakeaway: "Doubling input adds a fixed constant log_b(2) to any logarithm output.",
    scene: "cartesian_plot",
    c1: ["Input Value x", 1, 200, 1, "", 32],
    c2: ["Log Base b", 2, 10, 1, "base", 2],
    calc: (x, b) => {
      const y = Math.log(x) / Math.log(b);
      return {
        m: [
          ["log_b(x)", y.toFixed(3), ""],
          ["ln(x)", Math.log(x).toFixed(3), ""],
          ["log10(x)", Math.log10(x).toFixed(3), ""],
          ["Inverse b^y", Math.pow(b, y).toFixed(1), ""],
        ],
        r1: Math.min(1, y / 8),
        r2: b / 10,
        curve: (u) => Math.max(0, Math.log(1 + u * 199) / (Math.log(b) * 8)),
        axes: ["x", "log_b(x)"],
        state: `log_${b}(${x}) = ${y.toFixed(2)}`,
        title: "Change-of-Base Identity",
        body: "Compressing huge multiplicative spans into linear steps powers decibels and pH.",
        sum: `y=${y.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-circle-tangent-secant",
    title: "Circle Tangent-Secant Power Theorem",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Circle Theorems",
    equation: "t^2 = d_{ext}(d_{ext} + d_{chord})",
    summary:
      "Verify power of an exterior point relating tangent segment length to secant products.",
    keyTakeaway:
      "Moving a point farther from circle center stretches tangent length via sqrt(d² - R²).",
    scene: "geometry_measure",
    c1: ["Circle Radius R", 2, 10, 0.5, "cm", 5],
    c2: ["Center Dist d", 6, 20, 0.5, "cm", 13],
    calc: (R, d) => {
      const safeD = Math.max(R + 0.5, d);
      const t = Math.sqrt(safeD * safeD - R * R);
      const ext = safeD - R;
      return {
        m: [
          ["Tangent Length t", t.toFixed(2), "cm"],
          ["t² Power", (t * t).toFixed(1), "cm²"],
          ["Secant Prod", (ext * (safeD + R)).toFixed(1), "cm²"],
          ["Tangent Angle", ((Math.asin(R / safeD) * 180) / Math.PI).toFixed(1), "°"],
        ],
        r1: t / 20,
        r2: R / 10,
        curve: (x) => Math.sqrt(Math.max(0, Math.pow(R + 0.5 + x * 14, 2) - R * R)) / 20,
        axes: ["Dist d", "Tangent t"],
        state: `t = ${t.toFixed(2)} cm`,
        title: "Power of a Point",
        body: "Radius meets tangent at 90°, forming a right triangle with center distance.",
        sum: `t=${t.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-permutation-combination",
    title: "Permutations (nPr) vs Combinations (nCr)",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Combinatorics",
    equation: "\\binom{n}{r} = \\frac{P(n,r)}{r!}",
    summary: "Compare ordered PIN arrangements against unordered team selections.",
    keyTakeaway:
      "Dividing permutations by r! removes duplicate reorderings of the same chosen group.",
    scene: "stats_prob",
    c1: ["Total Pool n", 4, 14, 1, "items", 8],
    c2: ["Pick Count r", 1, 7, 1, "pick", 3],
    calc: (n, r) => {
      const k = Math.min(n, r);
      const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1));
      const npr = fact(n) / fact(n - k);
      const ncr = npr / fact(k);
      return {
        m: [
          ["nCr (Unordered)", Math.round(ncr).toLocaleString(), "ways"],
          ["nPr (Ordered)", Math.round(npr).toLocaleString(), "ways"],
          ["Order Factor r!", `${fact(k)}`, "x"],
          ["Symmetry C(n,n-r)", `${Math.round(ncr)}`, ""],
        ],
        r1: Math.min(1, Math.log10(ncr + 1) / 3.5),
        r2: Math.min(1, Math.log10(npr + 1) / 6),
        curve: (x) => {
          const m = Math.round(x * n);
          const v = fact(n) / (fact(m) * fact(n - m));
          return v / (fact(n) / (fact(Math.floor(n / 2)) * fact(Math.ceil(n / 2))));
        },
        axes: ["r / n", "Pascal Peak"],
        state: `C(${n},${k})=${Math.round(ncr)}`,
        title: "Binomial Symmetry",
        body: "Choosing k winners creates the same number of subsets as choosing n-k losers.",
        sum: `nCr=${Math.round(ncr)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-linear-programming-feasible",
    title: "2-Constraint Linear Optimization",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Optimization",
    equation: "\\max Z = p_1 x + p_2 y",
    summary:
      "Evaluate profit corners inside a feasible workshop polygon bounded by hours and material.",
    keyTakeaway:
      "Linear objectives always hit optimum value at a boundary vertex of the feasible polygon.",
    scene: "cartesian_plot",
    c1: ["Unit Profit A", 5, 50, 5, "$", 30],
    c2: ["Unit Profit B", 5, 50, 5, "$", 20],
    calc: (p1, p2) => {
      const zA = p1 * 12,
        zB = p2 * 10,
        zMix = p1 * 6 + p2 * 6;
      const best = Math.max(zA, zB, zMix);
      const corner =
        best === zMix ? "(6, 6) Balanced" : best === zA ? "(12, 0) All A" : "(0, 10) All B";
      return {
        m: [
          ["Max Profit Z*", "$" + best, ""],
          ["Best Vertex", corner, ""],
          ["Corner Mix (6,6)", "$" + zMix, ""],
          ["Slope Ratio", (p1 / p2).toFixed(2), ""],
        ],
        r1: best / 600,
        r2: zMix / 600,
        curve: (x) => Math.max(0, (10 - x * 8) / 10),
        axes: ["Units x", "Units y"],
        state: `Z*=$${best} at ${corner}`,
        title: "Corner-Point Theorem",
        body: "Interior points can always improve by sliding outward to a constraint corner.",
        sum: `Z*=$${best}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-midpoint-perpendicular-bisector",
    title: "Coordinate Perpendicular Bisector",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Analytic Geometry",
    equation: "m_{\\perp} = -\\frac{1}{m}",
    summary: "Construct the exact locus equidistant from two towers A and B.",
    keyTakeaway:
      "Every point on the perpendicular bisector lies equal distance from both endpoints.",
    scene: "cartesian_plot",
    c1: ["Point B X", 2, 12, 1, "", 8],
    c2: ["Point B Y", 1, 10, 1, "", 6],
    calc: (bx, by) => {
      const mx = bx / 2,
        my = by / 2;
      const mSeg = by / bx;
      const mPerp = -1 / mSeg;
      return {
        m: [
          ["Midpoint M", `(${mx.toFixed(1)}, ${my.toFixed(1)})`, ""],
          ["Seg Slope m", mSeg.toFixed(2), ""],
          ["Bisector Slope", mPerp.toFixed(2), ""],
          ["Span Length", Math.hypot(bx, by).toFixed(2), "u"],
        ],
        r1: mx / 12,
        r2: my / 10,
        curve: (x) => Math.max(0, Math.min(1, (my + mPerp * (x * 12 - mx)) / 12)),
        axes: ["X", "Bisector Y"],
        state: `m_perp = ${mPerp.toFixed(2)}`,
        title: "Negative Reciprocal Slopes",
        body: "Rotating a line 90° swaps rise and run while flipping sign.",
        sum: `M=(${mx},${my})`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-variance-stddev-spread",
    title: "Sample Variance & Bell Spread",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Statistics",
    equation: "\\sigma = \\sqrt{\\frac{\\sum (x_i - \\mu)^2}{n}}",
    summary: "Widen sample deviation and inspect empirical 68-95% interval bounds.",
    keyTakeaway: "Standard deviation measures average distance from the mean in original units.",
    scene: "stats_prob",
    c1: ["Mean Score mu", 40, 80, 2, "pts", 65],
    c2: ["Std Dev sigma", 2, 18, 1, "pts", 8],
    calc: (mu, sig) => {
      return {
        m: [
          ["68% Band (1s)", `${mu - sig} – ${mu + sig}`, "pts"],
          ["95% Band (2s)", `${mu - 2 * sig} – ${mu + 2 * sig}`, "pts"],
          ["Variance s²", `${sig * sig}`, "pts²"],
          ["CV %", ((sig / mu) * 100).toFixed(1), "%"],
        ],
        r1: sig / 18,
        r2: mu / 100,
        curve: (x) => Math.exp(-Math.pow((x * 100 - mu) / sig, 2) / 2),
        axes: ["Score", "Density"],
        state: `mu=${mu} ± ${sig}`,
        title: "Empirical Rule Bands",
        body: "Doubling standard deviation spreads 95% of outcomes twice as wide.",
        sum: `s=${sig}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-set-venn-inclusion",
    title: "Set Theory Inclusion-Exclusion",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Sets & Logic",
    equation: "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)",
    summary: "Avoid double-counting overlap students enrolled in both Physics and Math clubs.",
    keyTakeaway: "Union count equals sum of sets minus their intersection.",
    scene: "stats_prob",
    c1: ["Set A Size", 10, 60, 2, "stud", 36],
    c2: ["Set B Size", 10, 60, 2, "stud", 28],
    c3: ["Overlap A∩B", 0, 25, 1, "stud", 12],
    calc: (a, b, both) => {
      const safeBoth = Math.min(a, b, both);
      const union = a + b - safeBoth;
      return {
        m: [
          ["Union A∪B", `${union}`, "stud"],
          ["Only A", `${a - safeBoth}`, "stud"],
          ["Only B", `${b - safeBoth}`, "stud"],
          ["Disjoint?", safeBoth === 0 ? "Yes" : "Overlap", ""],
        ],
        r1: union / 110,
        r2: safeBoth / 25,
        curve: (x) => (a + b - x * Math.min(a, b)) / (a + b),
        axes: ["Overlap", "Union Ratio"],
        state: `n(A∪B) = ${union}`,
        title: "Venn Overlap Subtraction",
        body: "Overlap members get counted twice when adding A + B directly.",
        sum: `Union=${union}`,
      };
    },
  }),
];
