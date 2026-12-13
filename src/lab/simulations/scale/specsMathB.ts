import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const MATH_SCALE_B: ScaleLabSpec[] = [
  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "math-hs-quadratic-discriminant",
    title: "Quadratic Discriminant & Roots",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Quadratics",
    equation: "\\Delta = b^2 - 4ac",
    summary:
      "Slide parabola coefficients to watch real roots collide at vertex tangency and turn complex.",
    keyTakeaway:
      "Discriminant sign separates two real roots (>0), one double root (=0), and complex roots (<0).",
    scene: "cartesian_plot",
    c1: ["Linear b", -10, 10, 0.5, "", 6],
    c2: ["Constant c", -5, 12, 0.5, "", 5],
    calc: (b, c) => {
      const disc = b * b - 4 * 1 * c;
      const vx = -b / 2,
        vy = vx * vx + b * vx + c;
      return {
        m: [
          ["Discriminant", disc.toFixed(1), ""],
          ["Roots Type", disc > 0.05 ? "2 Real" : disc < -0.05 ? "Complex" : "1 Repeated", ""],
          ["Vertex X", vx.toFixed(2), ""],
          ["Vertex Y", vy.toFixed(2), ""],
        ],
        r1: Math.max(0.05, Math.min(0.95, (vy + 15) / 35)),
        r2: (vx + 5) / 10,
        curve: (x) => {
          const u = vx - 4 + x * 8;
          return Math.min(1, Math.max(0, (u * u + b * u + c + 12) / 32));
        },
        axes: ["x", "ax²+bx+c"],
        state: `D=${disc.toFixed(1)}`,
        title: "Axis of Symmetry Vertex",
        body: "Raising constant c lifts the parabola vertically until roots vanish into complex space.",
        sum: `D=${disc.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-radian-arc-sector",
    title: "Radian Arc Length & Sector Area",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Trigonometry",
    equation: "s = r\\theta,\\;A = \\frac{1}{2}r^2\\theta",
    summary: "Measure circle sector arc length and wedge area directly in natural radian units.",
    keyTakeaway: "One radian occurs when arc length wraps exactly equal to one circle radius.",
    scene: "geometry_measure",
    c1: ["Radius r", 2, 12, 0.5, "cm", 6],
    c2: ["Angle deg", 15, 330, 15, "°", 120],
    calc: (r, deg) => {
      const rad = (deg * Math.PI) / 180;
      const arc = r * rad;
      const area = 0.5 * r * r * rad;
      return {
        m: [
          ["Radians theta", rad.toFixed(3), "rad"],
          ["Arc Length s", arc.toFixed(2), "cm"],
          ["Sector Area", area.toFixed(1), "cm²"],
          ["Pi Fraction", (deg / 180).toFixed(2) + "π", "rad"],
        ],
        r1: deg / 360,
        r2: r / 12,
        ang: deg,
        curve: (x) => x,
        axes: ["Angle", "Arc s"],
        state: `${rad.toFixed(2)} rad (${arc.toFixed(1)} cm)`,
        title: "Natural Radian Measure",
        body: "Radian measure eliminates messy pi/180 conversion factors in calculus.",
        sum: `s=${arc.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-inverse-variation-curve",
    title: "Direct vs Inverse Variation Hyperbola",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Algebra",
    equation: "y = \\frac{k}{x}",
    summary:
      "Maintain constant product x·y across workers vs completion time along a rectangular hyperbola.",
    keyTakeaway: "In inverse variation, doubling one quantity halves the other along xy = k.",
    scene: "cartesian_plot",
    c1: ["Workers x", 1, 24, 1, "staff", 6],
    c2: ["Work Total k", 12, 120, 12, "hr-u", 72],
    calc: (x, k) => {
      const y = k / x;
      return {
        m: [
          ["Hours Taken y", y.toFixed(1), "hr"],
          ["Product xy", `${k}`, "u"],
          ["Rate 1/y", (1 / y).toFixed(3), "job/h"],
          ["Asymptote", "y -> 0", ""],
        ],
        r1: Math.min(1, y / 40),
        r2: x / 24,
        curve: (u) => Math.min(1, k / (1 + u * 23) / 40),
        axes: ["Workers", "Hours"],
        state: `y = ${y.toFixed(1)} hr`,
        title: "Constant Product Curve",
        body: "Every rectangle tucked under y = k/x encloses identical area k.",
        sum: `y=${y.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-distance-3d-box",
    title: "3D Pythagorean Space Diagonal",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "3D Geometry",
    equation: "d = \\sqrt{\\Delta x^2 + \\Delta y^2 + \\Delta z^2}",
    summary: "Compute straight-line 3D drone distance across room length, width, and elevation.",
    keyTakeaway: "Two stacked right triangles generalize Pythagoras cleanly into three dimensions.",
    scene: "geometry_measure",
    c1: ["Delta X", 1, 15, 1, "m", 6],
    c2: ["Delta Y", 1, 15, 1, "m", 8],
    c3: ["Elevation Z", 1, 15, 1, "m", 5],
    calc: (dx, dy, dz) => {
      const floor = Math.hypot(dx, dy);
      const space = Math.hypot(floor, dz);
      return {
        m: [
          ["Space Diag d", space.toFixed(2), "m"],
          ["Floor Diag", floor.toFixed(2), "m"],
          ["Pitch Angle", ((Math.atan2(dz, floor) * 180) / Math.PI).toFixed(1), "°"],
          ["Sum Sq", `${dx * dx + dy * dy + dz * dz}`, "m²"],
        ],
        r1: space / 26,
        r2: floor / 22,
        curve: (x) => Math.hypot(floor, x * 15) / 26,
        axes: ["Z Height", "Space Diag"],
        state: `d = ${space.toFixed(2)} m`,
        title: "Euclidean 3D Norm",
        body: "The floor diagonal serves as the horizontal leg beneath vertical rise z.",
        sum: `d=${space.toFixed(2)}m`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-cone-frustum-surface",
    title: "Right Cone Slant & Lateral Area",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Mensuration",
    equation: "l = \\sqrt{r^2+h^2},\\;CSA = \\pi r l",
    summary: "Unfold a cone into a circular sector and relate slant height to volume and area.",
    keyTakeaway:
      "A cone holds exactly one-third the volume of a cylinder sharing its base and height.",
    scene: "geometry_measure",
    c1: ["Base Radius r", 1, 10, 0.5, "cm", 3],
    c2: ["Cone Height h", 2, 16, 0.5, "cm", 4],
    calc: (r, h) => {
      const l = Math.hypot(r, h);
      const vol = (Math.PI * r * r * h) / 3;
      const csa = Math.PI * r * l;
      return {
        m: [
          ["Slant Height l", l.toFixed(2), "cm"],
          ["Volume V", vol.toFixed(1), "cm³"],
          ["Lateral CSA", csa.toFixed(1), "cm²"],
          ["Net Sector", ((360 * r) / l).toFixed(0), "°"],
        ],
        r1: Math.min(1, vol / 600),
        r2: l / 19,
        curve: (x) => Math.hypot(r, 2 + x * 14) / 19,
        axes: ["Height h", "Slant l"],
        state: `l=${l.toFixed(2)}, V=${vol.toFixed(0)}`,
        title: "Pythagorean Slant Sector",
        body: "Slant length becomes the radius of the flattened lateral fan sector.",
        sum: `V=${vol.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-exponential-half-life",
    title: "Exponential Growth & Decay Doubling",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Exponentials",
    equation: "y(t) = y_0 (1 + r)^t",
    summary: "Compare bacteria doubling vs radioactive depreciation across growth factors.",
    keyTakeaway:
      "Percent decay never hits zero mathematically; it shrinks proportionally each step.",
    scene: "cartesian_plot",
    c1: ["Rate %/step", -30, 30, 2, "%", 15],
    c2: ["Steps t", 1, 20, 1, "steps", 8],
    calc: (r, t) => {
      const f = 1 + r / 100;
      const val = 100 * Math.pow(f, t);
      return {
        m: [
          ["Final Amount", val.toFixed(1), "u"],
          ["Multiplier b", f.toFixed(2), "x"],
          ["Mode", r > 0 ? "Growth" : r < 0 ? "Decay" : "Constant", ""],
          ["Net Change", (val - 100 >= 0 ? "+" : "") + (val - 100).toFixed(0), "%"],
        ],
        r1: Math.min(1, val / 600),
        r2: (r + 30) / 60,
        curve: (x) => Math.min(1, Math.pow(f, x * 12) / 5),
        axes: ["Time t", "Value y"],
        state: `y(${t}) = ${val.toFixed(1)}`,
        title: "Constant Multiplicative Factor",
        body: "When base b > 1 curves soar; when 0 < b < 1 curves decay toward zero.",
        sum: `y=${val.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-sine-cosine-unit-circle",
    title: "Unit Circle Trig Projection",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Trigonometry",
    equation: "\\cos^2\\theta + \\sin^2\\theta = 1",
    summary: "Sweep angle theta around the four quadrants and inspect signed sin, cos, and tan.",
    keyTakeaway: "Tangent spikes to ±infinity near 90° and 270° where cosine equals zero.",
    scene: "geometry_measure",
    c1: ["Angle theta", 0, 360, 5, "°", 35],
    c2: ["Circle Radius", 1, 5, 0.5, "r", 1],
    calc: (deg, r) => {
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad),
        s = Math.sin(rad);
      const t = Math.abs(c) < 0.02 ? "Undef" : (s / c).toFixed(2);
      const q =
        deg < 90 ? "Q1 (All+)" : deg < 180 ? "Q2 (Sin+)" : deg < 270 ? "Q3 (Tan+)" : "Q4 (Cos+)";
      return {
        m: [
          ["cos(theta)", c.toFixed(3), ""],
          ["sin(theta)", s.toFixed(3), ""],
          ["tan(theta)", `${t}`, ""],
          ["Quadrant", q, ""],
        ],
        r1: (s + 1) / 2,
        r2: (c + 1) / 2,
        ang: deg,
        curve: (x) => 0.5 + 0.5 * Math.sin(x * Math.PI * 2),
        axes: ["Angle", "sin(theta)"],
        state: `${deg}°: (${c.toFixed(2)}, ${s.toFixed(2)})`,
        title: "Circular Coordinates",
        body: "Squaring horizontal and vertical legs returns unity everywhere around the rim.",
        sum: `sin=${s.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-conditional-bayes-tree",
    title: "Conditional Probability Tree",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Probability",
    equation: "P(A|B) = \\frac{P(A\\cap B)}{P(B)}",
    summary:
      "Evaluate false-positive medical screening intuition using disease prevalence and test sensitivity.",
    keyTakeaway:
      "When a condition is rare, even a 95% accurate test yields many false alarms unless baseline risk is high.",
    scene: "stats_prob",
    c1: ["Prevalence %", 1, 40, 1, "%", 5],
    c2: ["Test Specificity %", 75, 99, 1, "%", 92],
    calc: (prev, spec) => {
      const pD = prev / 100,
        sens = 0.96,
        fp = 1 - spec / 100;
      const tp = pD * sens,
        falsePos = (1 - pD) * fp;
      const ppv = (tp / (tp + falsePos)) * 100;
      return {
        m: [
          ["True Pos | +Test", ppv.toFixed(1), "%"],
          ["False Pos Rate", (fp * 100).toFixed(0), "%"],
          ["Total + Tests", ((tp + falsePos) * 100).toFixed(1), "%"],
          ["Base Odds", `${prev}%`, ""],
        ],
        r1: ppv / 100,
        r2: prev / 40,
        curve: (x) => {
          const p = 0.01 + x * 0.39;
          return (p * sens) / (p * sens + (1 - p) * fp);
        },
        axes: ["Prevalence", "PPV %"],
        state: `PPV = ${ppv.toFixed(1)}%`,
        title: "Base-Rate Bayes Inversion",
        body: "Posterior probability climbs sharply as prior disease prevalence increases.",
        sum: `PPV=${ppv.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-systems-elimination-intersect",
    title: "2x2 Linear System Intersection",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Systems",
    equation: "a_1 x + y = c_1,\\;a_2 x + y = c_2",
    summary:
      "Adjust line slope and observe when two equations intersect uniquely vs become parallel.",
    keyTakeaway: "Parallel lines with equal slopes and different intercepts yield zero solutions.",
    scene: "cartesian_plot",
    c1: ["Line 2 Slope m2", -3, 3, 0.25, "", -1],
    c2: ["Line 2 Int b2", -6, 12, 1, "", 8],
    calc: (m2, b2) => {
      const m1 = 1.5,
        b1 = 1;
      const par = Math.abs(m1 - m2) < 0.05;
      const x = par ? 0 : (b2 - b1) / (m1 - m2);
      const y = m1 * x + b1;
      return {
        m: [
          ["Intersection X", par ? "None" : x.toFixed(2), ""],
          ["Intersection Y", par ? "Parallel" : y.toFixed(2), ""],
          ["Line 1 Eq", "y=1.5x+1", ""],
          ["Gap m1-m2", (m1 - m2).toFixed(2), ""],
        ],
        r1: Math.min(1, Math.max(0.05, (x + 10) / 20)),
        r2: Math.min(1, Math.max(0.05, (y + 10) / 20)),
        curve: (u) => Math.min(1, Math.max(0, (m2 * (u * 10 - 5) + b2 + 10) / 25)),
        axes: ["x", "y"],
        state: par ? "Parallel (No Soln)" : `(${x.toFixed(1)}, ${y.toFixed(1)})`,
        title: "Simultaneous Crossover",
        body: "Near-parallel slopes cause huge intersection coordinate jumps for tiny slope tweaks.",
        sum: par ? "Parallel" : `x=${x.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-hs-function-shifts-stretches",
    title: "Parent Function Shifts & Reflections",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Functions",
    equation: "g(x) = a f(x - h) + k",
    summary:
      "Translate vertex (h, k) and scale amplitude a smoothly on absolute-value and quadratic graphs.",
    keyTakeaway: "Inside changes (x - h) shift horizontally opposite the written sign.",
    scene: "cartesian_plot",
    c1: ["Horizontal h", -6, 6, 0.5, "", 2],
    c2: ["Vertical k", -6, 6, 0.5, "", -2],
    c3: ["Scale a", -2.5, 2.5, 0.25, "x", 1],
    calc: (h, k, a) => {
      const safeA = a === 0 ? 0.25 : a;
      return {
        m: [
          ["Vertex (h,k)", `(${h}, ${k})`, ""],
          ["Scale Factor a", `${safeA}`, ""],
          ["Opening", safeA > 0 ? "Upward" : "Flipped Down", ""],
          ["f(0) Value", (safeA * h * h + k).toFixed(1), ""],
        ],
        r1: (h + 6) / 12,
        r2: (k + 6) / 12,
        curve: (x) => {
          const u = -6 + x * 12;
          return Math.min(1, Math.max(0, (safeA * Math.pow(u - h, 2) + k + 10) / 25));
        },
        axes: ["x", "g(x)"],
        state: `Vertex (${h}, ${k})`,
        title: "Rigid & Scaling Rules",
        body: "Negative a flips the entire curve upside down across horizontal vertex line y = k.",
        sum: `(${h},${k})`,
      };
    },
  }),

  // ── FSc / ICS · A-LEVEL / AP (20) ────────────────────────────────────────────
  buildScaleSpec({
    id: "math-ap-epsilon-delta-limit",
    title: "Epsilon-Delta Limit Continuity",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Calculus I",
    equation: "|x-c|<\\delta \\implies |f(x)-L|<\\varepsilon",
    summary:
      "Tighten error tolerance epsilon and find maximum safe input band delta around a limit.",
    keyTakeaway:
      "Steeper function slope forces a tighter input window delta for the same output tolerance.",
    scene: "cartesian_plot",
    c1: ["Tolerance eps", 0.05, 1.0, 0.05, "", 0.3],
    c2: ["Test Point c", 1, 5, 0.5, "", 2],
    calc: (eps, c) => {
      const slope = 2 * c;
      const delta = eps / (slope + 0.5);
      return {
        m: [
          ["Safe Delta", delta.toFixed(4), ""],
          ["Slope f'(c)", slope.toFixed(1), ""],
          ["Limit L = c²", (c * c).toFixed(2), ""],
          ["Ratio eps/d", (eps / delta).toFixed(2), ""],
        ],
        r1: delta / 0.5,
        r2: eps,
        curve: (x) => Math.pow(x, 2),
        axes: ["x", "f(x)"],
        state: `d <= ${delta.toFixed(3)}`,
        title: "Rigorous Cauchy Limits",
        body: "Whenever an output target shrinks, a smaller valid delta neighborhood exists.",
        sum: `d=${delta.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-secant-to-tangent-deriv",
    title: "Difference Quotient to Derivative",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Differential Calculus",
    equation: "f'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}",
    summary:
      "Shrink secant step h toward zero and watch secant slope converge onto instantaneous tangent slope.",
    keyTakeaway: "Instantaneous velocity is the limiting slope of shrinking average intervals.",
    scene: "cartesian_plot",
    c1: ["Anchor x", 0.5, 4.0, 0.25, "", 2.0],
    c2: ["Step Width h", 0.01, 2.0, 0.05, "", 0.6],
    calc: (x, h) => {
      const f = (u: number) => 0.4 * u * u * u;
      const sec = (f(x + h) - f(x)) / h;
      const exact = 1.2 * x * x;
      return {
        m: [
          ["Secant Slope", sec.toFixed(3), ""],
          ["True f'(x)", exact.toFixed(3), ""],
          ["Error |Sec-Tan|", Math.abs(sec - exact).toFixed(3), ""],
          ["Step h", h.toFixed(2), ""],
        ],
        r1: Math.min(1, sec / 25),
        r2: h / 2,
        curve: (u) => Math.min(1, (0.4 * Math.pow(u * 4.5, 3)) / 36),
        axes: ["x", "0.4x³"],
        state: `Sec=${sec.toFixed(2)} vs ${exact.toFixed(2)}`,
        title: "Secant Limit Convergence",
        body: "For smooth curves, halving step h cuts secant slope error proportionally.",
        sum: `m=${sec.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-riemann-integral-error",
    title: "Riemann Left vs Trapezoid Integral",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Integral Calculus",
    equation: "\\int_0^b x^2\\,dx = \\frac{b^3}{3}",
    summary:
      "Increase partition subintervals n and compare rectangular vs trapezoidal area accuracy.",
    keyTakeaway:
      "Trapezoidal slices match linear ramps and converge far faster than flat rectangles.",
    scene: "cartesian_plot",
    c1: ["Subintervals n", 2, 40, 2, "bars", 8],
    c2: ["Upper Bound b", 1, 5, 0.5, "", 3],
    calc: (n, b) => {
      const dx = b / n;
      let left = 0,
        trap = 0;
      for (let i = 0; i < n; i++) {
        const y0 = Math.pow(i * dx, 2),
          y1 = Math.pow((i + 1) * dx, 2);
        left += y0 * dx;
        trap += 0.5 * (y0 + y1) * dx;
      }
      const exact = Math.pow(b, 3) / 3;
      return {
        m: [
          ["Exact Integral", exact.toFixed(3), ""],
          ["Trapezoid Sum", trap.toFixed(3), ""],
          ["Left Riemann", left.toFixed(3), ""],
          ["Trap Error", Math.abs(trap - exact).toFixed(4), ""],
        ],
        r1: left / exact,
        r2: Math.min(1, exact / 42),
        curve: (x) => Math.pow(x, 2),
        axes: ["x", "x²"],
        state: `Trap=${trap.toFixed(2)} vs ${exact.toFixed(2)}`,
        title: "Numerical Quadrature",
        body: "Left sums under-estimate increasing functions while trapezoids average both corners.",
        sum: `I=${trap.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-taylor-maclaurin-poly",
    title: "Maclaurin Series Polynomial Fit",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Infinite Series",
    equation: "\\sin x \\approx x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots",
    summary:
      "Add higher-order polynomial terms and watch Taylor approximation hug sin(x) further outward.",
    keyTakeaway: "Each added factorial term widens the accurate approximation radius.",
    scene: "cartesian_plot",
    c1: ["Eval Angle x", 0.2, 4.5, 0.1, "rad", 2.2],
    c2: ["Series Degree", 1, 9, 2, "deg", 5],
    calc: (x, deg) => {
      let approx = 0,
        sign = 1;
      const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
      for (let p = 1; p <= deg; p += 2) {
        approx += sign * (Math.pow(x, p) / fact(p));
        sign *= -1;
      }
      const trueV = Math.sin(x);
      return {
        m: [
          ["Taylor Approx", approx.toFixed(4), ""],
          ["Exact sin(x)", trueV.toFixed(4), ""],
          ["Abs Error", Math.abs(approx - trueV).toFixed(4), ""],
          ["Poly Order", `x^${deg}`, ""],
        ],
        r1: Math.min(1, Math.max(0, (approx + 1.5) / 3)),
        r2: (trueV + 1) / 2,
        curve: (u) => 0.5 + 0.45 * Math.sin(u * x),
        axes: ["Angle", "sin(x)"],
        state: `Err = ${Math.abs(approx - trueV).toFixed(4)}`,
        title: "Matching Higher Derivatives",
        body: "Matching derivatives at x=0 forces polynomials to mimic transcendental waves.",
        sum: `Err=${Math.abs(approx - trueV).toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-newton-raphson-roots",
    title: "Newton-Raphson Root Iteration",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Numerical Methods",
    equation: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}",
    summary:
      "Trace tangent intercepts doubling accurate digits on each iteration toward cube root of N.",
    keyTakeaway:
      "Quadratic convergence jumps from 1 decimal digit to 8+ digits in just four steps.",
    scene: "cartesian_plot",
    c1: ["Target N (x³=N)", 2, 100, 1, "", 27],
    c2: ["Initial Guess x0", 1.0, 8.0, 0.5, "", 5.0],
    calc: (N, x0) => {
      let x = x0;
      for (let i = 0; i < 3; i++) x = x - (x * x * x - N) / (3 * x * x);
      const exact = Math.cbrt(N);
      return {
        m: [
          ["After 3 Steps", x.toFixed(6), ""],
          ["Exact cbrt(N)", exact.toFixed(6), ""],
          ["Step 3 Error", Math.abs(x - exact).toExponential(1), ""],
          ["Equation", `x³ - ${N} = 0`, ""],
        ],
        r1: x / 5,
        r2: exact / 5,
        curve: (u) => {
          const g = 1 + u * 4;
          return Math.min(1, Math.abs(g * g * g - N) / 100);
        },
        axes: ["x", "|x³-N|"],
        state: `x_3 = ${x.toFixed(5)}`,
        title: "Tangent Root Shooting",
        body: "Each linear tangent forecast zeroes in rapidly near simple roots.",
        sum: `x3=${x.toFixed(4)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-euler-ode-solver",
    title: "Euler ODE Slope Field Step Size",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Differential Eqs",
    equation: "y_{n+1} = y_n + h \\cdot f(x_n, y_n)",
    summary:
      "Solve dy/dx = y numerically from x=0 to x=1 and watch Euler catch up to e as h shrinks.",
    keyTakeaway:
      "Coarse Euler steps undershoot convex exponentials; halving step size halves global error.",
    scene: "cartesian_plot",
    c1: ["Step Count N", 1, 50, 1, "steps", 5],
    c2: ["Growth Rate k", 0.5, 2.0, 0.1, "", 1.0],
    calc: (N, k) => {
      const yNum = Math.pow(1 + k / N, N);
      const yTrue = Math.exp(k);
      return {
        m: [
          ["Euler y(1)", yNum.toFixed(4), ""],
          ["Exact e^k", yTrue.toFixed(4), ""],
          ["Step Size h", (1 / N).toFixed(3), ""],
          ["Global Error", Math.abs(yTrue - yNum).toFixed(4), ""],
        ],
        r1: yNum / yTrue,
        r2: Math.min(1, yTrue / 7.5),
        curve: (u) => Math.exp(k * u) / Math.exp(k),
        axes: ["t", "y(t)"],
        state: `Euler=${yNum.toFixed(3)} vs e=${yTrue.toFixed(3)}`,
        title: "First-Order Time Stepping",
        body: "When k=1, Euler approximates e via classic compound limit (1 + 1/n)^n.",
        sum: `y=${yNum.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-matrix-eigen-det",
    title: "2x2 Matrix Determinant & Eigenvalues",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Linear Algebra",
    equation: "\\lambda^2 - \\text{tr}(A)\\lambda + \\det(A) = 0",
    summary:
      "Inspect area stretch factor (determinant) and invariant eigen-directions of a 2x2 transformation.",
    keyTakeaway: "When determinant hits zero, the entire 2D plane collapses onto a single line.",
    scene: "geometry_measure",
    c1: ["Diagonal a11", 0.5, 4.0, 0.25, "", 2.5],
    c2: ["Off-Diag Shear b", -2.0, 2.0, 0.25, "", 0.75],
    calc: (a, b) => {
      const d = 1.5;
      const tr = a + d,
        det = a * d - b * 0.5;
      const disc = tr * tr - 4 * det;
      const l1 = disc >= 0 ? (tr + Math.sqrt(disc)) / 2 : tr / 2;
      return {
        m: [
          ["Determinant", det.toFixed(2), "area x"],
          ["Trace a+d", tr.toFixed(2), ""],
          ["Max Eigenval", l1.toFixed(2), ""],
          ["Invertible?", Math.abs(det) < 0.05 ? "Singular" : "Yes", ""],
        ],
        r1: Math.min(1, Math.abs(det) / 6),
        r2: l1 / 5,
        curve: (x) => Math.min(1, Math.max(0, (Math.pow(x * 5, 2) - tr * x * 5 + det + 4) / 12)),
        axes: ["lambda", "Char Poly"],
        state: `det=${det.toFixed(2)}, lam1=${l1.toFixed(2)}`,
        title: "Area & Axis Scaling",
        body: "Determinant signs flip orientation while eigenvalue products always equal the determinant.",
        sum: `det=${det.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-dot-cross-vector-proj",
    title: "Vector Dot Product & Orthogonal Projection",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Vector Calculus",
    equation: "\\mathbf{u}\\cdot\\mathbf{v} = |u||v|\\cos\\theta",
    summary: "Rotate vector v relative to u to track scalar projection, angle, and cross area.",
    keyTakeaway: "Zero dot product signals exact 90° orthogonality regardless of vector lengths.",
    scene: "geometry_measure",
    c1: ["Magnitude |v|", 1, 10, 0.5, "", 6],
    c2: ["Angle theta", 0, 180, 5, "°", 55],
    calc: (v, deg) => {
      const u = 5,
        rad = (deg * Math.PI) / 180;
      const dot = u * v * Math.cos(rad);
      const cross = u * v * Math.sin(rad);
      const proj = v * Math.cos(rad);
      return {
        m: [
          ["Dot u·v", dot.toFixed(1), ""],
          ["Cross |uxv|", cross.toFixed(1), "area"],
          ["Scalar Proj", proj.toFixed(2), "u"],
          ["Relation", deg === 90 ? "Orthogonal" : dot > 0 ? "Acute" : "Obtuse", ""],
        ],
        r1: cross / 50,
        r2: (dot + 50) / 100,
        ang: deg,
        curve: (x) => (Math.cos(x * Math.PI) + 1) / 2,
        axes: ["Angle", "Cos(theta)"],
        state: `u·v=${dot.toFixed(1)}, |uxv|=${cross.toFixed(1)}`,
        title: "Dual Geometric Measures",
        body: "Dot product peaks when parallel (0°); cross area peaks when perpendicular (90°).",
        sum: `dot=${dot.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-complex-euler-phasor",
    title: "Complex Plane & De Moivre Powers",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Complex Numbers",
    equation: "z^n = r^n e^{i n\\theta}",
    summary:
      "Raise complex phasors to integer power n to watch modulus stretch r^n and angle multiply n·theta.",
    keyTakeaway: "Complex multiplication rotates angles additively while multiplying magnitudes.",
    scene: "geometry_measure",
    c1: ["Modulus r", 0.6, 1.8, 0.05, "", 1.15],
    c2: ["Base Angle", 10, 90, 5, "°", 35],
    c3: ["Power n", 1, 6, 1, "exp", 3],
    calc: (r, th, n) => {
      const rn = Math.pow(r, n);
      const angN = (th * n) % 360;
      const rad = (angN * Math.PI) / 180;
      return {
        m: [
          ["Result |z^n|", rn.toFixed(2), ""],
          ["Angle n·theta", angN.toFixed(0), "°"],
          ["Real Part", (rn * Math.cos(rad)).toFixed(2), ""],
          ["Imag Part", (rn * Math.sin(rad)).toFixed(2) + "i", ""],
        ],
        r1: Math.min(1, rn / 12),
        r2: angN / 360,
        ang: angN,
        curve: (x) => Math.min(1, Math.pow(r, 1 + x * 5) / 12),
        axes: ["Power n", "|z^n|"],
        state: `|z^${n}|=${rn.toFixed(2)} @ ${angN}°`,
        title: "Polar Spirals & Roots",
        body: "Unit-circle numbers (r = 1) spin cleanly forever without growing or shrinking.",
        sum: `z^${n}=${rn.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-conic-eccentricity",
    title: "Conic Sections Eccentricity Spectrum",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Analytic Geometry",
    equation: "r(\\theta) = \\frac{p}{1 + e\\cos\\theta}",
    summary:
      "Sweep eccentricity e continuously from circle (0), ellipse (<1), parabola (=1), to hyperbola (>1).",
    keyTakeaway: "A single polar equation unifies all four conic sections via eccentricity e.",
    scene: "cartesian_plot",
    c1: ["Eccentricity e", 0.0, 1.8, 0.05, "", 0.65],
    c2: ["Semi-Latus p", 1, 5, 0.5, "u", 2.5],
    calc: (e, p) => {
      const cls = e === 0 ? "Circle" : e < 0.99 ? "Ellipse" : e <= 1.02 ? "Parabola" : "Hyperbola";
      const peri = p / (1 + e);
      const apo = e < 1 ? (p / (1 - e)).toFixed(2) : "Unbounded";
      return {
        m: [
          ["Conic Shape", cls, ""],
          ["Periapsis", peri.toFixed(2), "u"],
          ["Apoapsis", `${apo}`, "u"],
          ["Eccentricity", e.toFixed(2), ""],
        ],
        r1: Math.min(1, e / 1.8),
        r2: peri / 5,
        curve: (x) => Math.min(1, p / Math.max(0.25, 1 + e * Math.cos(x * Math.PI)) / 10),
        axes: ["Angle", "Radius r"],
        state: `${cls} (e = ${e.toFixed(2)})`,
        title: "Unified Conic Threshold",
        body: "Crossing e = 1 marks the exact escape threshold from closed to open trajectories.",
        sum: `${cls} e=${e.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-normal-zscore-cdf",
    title: "Standard Normal Z-Score Tail Area",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Probability & Stats",
    equation: "\\Phi(z) = \\int_{-\\infty}^z \\frac{1}{\\sqrt{2\\pi}}e^{-t^2/2}dt",
    summary: "Explore bell curve cumulative percentiles and two-tailed p-values across z-scores.",
    keyTakeaway: "Values beyond |z| = 1.96 lie inside the outer 5% rare-event tails.",
    scene: "stats_prob",
    c1: ["Z-Score Cutoff", -3.0, 3.0, 0.1, "sigma", 1.65],
    c2: ["Sample Size n", 10, 200, 10, "n", 40],
    calc: (z, n) => {
      const t = 1 / (1 + 0.2316419 * Math.abs(z));
      const d = 0.3989423 * Math.exp((-z * z) / 2);
      const p =
        d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
      const cdf = z >= 0 ? 1 - p : p;
      const se = 1 / Math.sqrt(n);
      return {
        m: [
          ["Cumulative CDF", (cdf * 100).toFixed(2), "%"],
          ["Two-Tail p", (2 * Math.min(cdf, 1 - cdf)).toFixed(4), ""],
          ["Std Error 1/√n", se.toFixed(3), ""],
          ["Rare (p<.05)?", Math.abs(z) >= 1.96 ? "Significant" : "Common", ""],
        ],
        r1: cdf,
        r2: Math.exp((-z * z) / 2),
        curve: (x) => Math.exp(-Math.pow(-3 + x * 6, 2) / 2),
        axes: ["z", "PDF"],
        state: `P(Z<=z) = ${(cdf * 100).toFixed(1)}%`,
        title: "Gaussian Tail Probabilities",
        body: "Sampling averages shrink standard error proportionally to 1 / sqrt(n).",
        sum: `CDF=${(cdf * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-poisson-rare-events",
    title: "Poisson Rare Arrival Distribution",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Discrete Probability",
    equation: "P(X=k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}",
    summary: "Compute exact probabilities of k random server hits or photon clicks per minute.",
    keyTakeaway: "For Poisson counts, both mean and variance equal the rate parameter lambda.",
    scene: "stats_prob",
    c1: ["Mean Rate lambda", 0.5, 12, 0.5, "/min", 3.5],
    c2: ["Target Count k", 0, 15, 1, "events", 4],
    calc: (lam, k) => {
      const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1));
      const pk = (Math.pow(lam, k) * Math.exp(-lam)) / fact(k);
      return {
        m: [
          ["P(X = k)", (pk * 100).toFixed(2), "%"],
          ["Mean / Var", lam.toFixed(1), ""],
          ["Std Dev √lambda", Math.sqrt(lam).toFixed(2), ""],
          ["Zero Wait P(0)", (Math.exp(-lam) * 100).toFixed(1), "%"],
        ],
        r1: Math.min(1, pk * 3),
        r2: k / 15,
        curve: (x) => {
          const m = Math.round(x * 15);
          return Math.min(1, ((Math.pow(lam, m) * Math.exp(-lam)) / fact(m)) * 3);
        },
        axes: ["Count k", "P(X=k)"],
        state: `P(X=${k}) = ${(pk * 100).toFixed(1)}%`,
        title: "Memoryless Event Arrivals",
        body: "As lambda grows larger, skewed Poisson counts morph into a symmetric bell curve.",
        sum: `P=${(pk * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-fourier-square-harmonics",
    title: "Fourier Harmonic Wave Synthesis",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Harmonic Analysis",
    equation: "f(t) = \\sum_{k=1,3..}^{N} \\frac{\\sin(k\\omega t)}{k}",
    summary: "Stack odd sine harmonics to sculpt a sharp square wave and spot Gibbs overshoot.",
    keyTakeaway:
      "Even infinitely many harmonics leave a ~9% Gibbs spike beside discontinuous jumps.",
    scene: "cartesian_plot",
    c1: ["Odd Harmonics", 1, 15, 2, "terms", 5],
    c2: ["Phase Shift t", 0.05, 0.95, 0.05, "cyc", 0.25],
    calc: (N, ph) => {
      let sum = 0;
      for (let k = 1; k <= N; k += 2) sum += Math.sin(k * 2 * Math.PI * ph) / k;
      const amp = (4 / Math.PI) * sum;
      return {
        m: [
          ["Wave Value", amp.toFixed(3), ""],
          ["Top Freq", `${N}f₀`, ""],
          ["Gibbs Peak", "1.089", "edge"],
          ["Harmonic Count", `${Math.ceil(N / 2)}`, "waves"],
        ],
        r1: (amp + 1.3) / 2.6,
        r2: N / 15,
        curve: (x) => {
          let s = 0;
          for (let k = 1; k <= N; k += 2) s += Math.sin(k * 2 * Math.PI * x) / k;
          return Math.min(1, Math.max(0, 0.5 + 0.38 * (4 / Math.PI) * s));
        },
        axes: ["Phase", "Sum y"],
        state: `y = ${amp.toFixed(2)} (${Math.ceil(N / 2)} terms)`,
        title: "Orthogonal Sine Decomposition",
        body: "Complex corners require high-frequency harmonic partials to sharpen edges.",
        sum: `N=${N}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-gradient-descent-step",
    title: "Gradient Descent Learning Rate",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Optimization & ML",
    equation: "x_{t+1} = x_t - \\eta\\nabla f(x_t)",
    summary:
      "Tune learning rate eta on a quadratic valley to separate slow crawl, fast convergence, and overshoot.",
    keyTakeaway: "Step size above 2 / L causes iterates to oscillate violently and diverge.",
    scene: "cartesian_plot",
    c1: ["Learning Rate eta", 0.05, 1.15, 0.05, "", 0.35],
    c2: ["Start Error x0", 1, 10, 1, "", 8],
    calc: (eta, x0) => {
      const factor = 1 - 2 * eta;
      const x5 = x0 * Math.pow(factor, 5);
      const loss = x5 * x5;
      return {
        m: [
          ["5-Step Pos x5", x5.toFixed(3), ""],
          ["Residual Loss", loss.toFixed(2), ""],
          ["Decay Factor", factor.toFixed(2), "/step"],
          [
            "Regime",
            Math.abs(factor) >= 1 ? "Diverging!" : factor < 0 ? "Oscillating" : "Smooth",
            "",
          ],
        ],
        r1: Math.min(1, Math.abs(x5) / 10),
        r2: Math.min(1, loss / 64),
        curve: (u) => Math.pow(u * 2 - 1, 2),
        axes: ["Param x", "Loss x²"],
        state: `x5=${x5.toFixed(2)} (Loss=${loss.toFixed(1)})`,
        title: "Curvature Step Stability",
        body: "Exact Newton optimum hits zero in one leap at eta = 0.5 here.",
        sum: `x5=${x5.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-bayes-beta-updating",
    title: "Bayesian Coin Bias Updating",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Bayesian Stats",
    equation: "E[p] = \\frac{\\alpha + H}{\\alpha + \\beta + H + T}",
    summary:
      "Update Beta posterior coin fairness estimate as sequential Heads and Tails data arrive.",
    keyTakeaway: "With large sample sizes, empirical data overwhelms weak initial priors.",
    scene: "stats_prob",
    c1: ["Observed Heads", 0, 50, 1, "H", 14],
    c2: ["Observed Tails", 0, 50, 1, "T", 6],
    calc: (h, t) => {
      const a = 2 + h,
        b = 2 + t;
      const mean = a / (a + b);
      const sd = Math.sqrt((a * b) / (Math.pow(a + b, 2) * (a + b + 1)));
      return {
        m: [
          ["Posterior Mean", (mean * 100).toFixed(1), "%"],
          ["Std Uncertainty", "±" + (sd * 100).toFixed(1), "%"],
          ["Total Tosses", `${h + t}`, "flips"],
          ["Verdict", Math.abs(mean - 0.5) > 2 * sd ? "Biased" : "Plausible Fair", ""],
        ],
        r1: mean,
        r2: 1 - Math.min(1, sd * 4),
        curve: (x) =>
          Math.pow(x, Math.min(12, a * 0.4)) * Math.pow(1 - x, Math.min(12, b * 0.4)) * 25,
        axes: ["Bias p", "Belief"],
        state: `E[p] = ${(mean * 100).toFixed(1)}% ± ${(sd * 100).toFixed(1)}%`,
        title: "Conjugate Beta Belief",
        body: "Each extra coin toss narrows the posterior credible interval around truth.",
        sum: `p=${(mean * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-arc-length-curvature",
    title: "Parametric Speed & Arc Length",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Multivariable",
    equation: "L = \\int_a^b \\sqrt{(x'(t))^2 + (y'(t))^2}\\,dt",
    summary: "Compute true curved helix path length by integrating speed along parametric time.",
    keyTakeaway:
      "Non-constant speeds keep arc distance strictly proportional to integrated tangent norm.",
    scene: "geometry_measure",
    c1: ["Helix Radius R", 1, 8, 0.5, "m", 4],
    c2: ["Pitch Rise h", 0, 10, 0.5, "m/turn", 3],
    calc: (R, h) => {
      const L = Math.hypot(2 * Math.PI * R, h);
      const kappa = R / (R * R + Math.pow(h / (2 * Math.PI), 2));
      return {
        m: [
          ["1-Turn Length", L.toFixed(2), "m"],
          ["Curvature kappa", kappa.toFixed(3), "/m"],
          ["Circle Base", (2 * Math.PI * R).toFixed(2), "m"],
          ["Slope Pitch", (h / (2 * Math.PI * R)).toFixed(2), ""],
        ],
        r1: Math.min(1, L / 55),
        r2: Math.min(1, kappa),
        curve: (x) => (x * L) / 55,
        axes: ["Turn t", "Arc L"],
        state: `L = ${L.toFixed(2)} m`,
        title: "Intrinsic Differential Geometry",
        body: "Unrolling a single helix coil yields a right triangle of base 2πR and height h.",
        sum: `L=${L.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-simplex-sensitivity",
    title: "Dual Shadow Price & Sensitivity",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Linear Programming",
    equation: "\\Delta Z^* = \\lambda_i \\cdot \\Delta b_i",
    summary:
      "Adjust factory machine hours capacity to measure marginal profit gain (shadow price).",
    keyTakeaway:
      "Slack unused constraints carry zero shadow price until they become binding bottlenecks.",
    scene: "cartesian_plot",
    c1: ["Machine Hours", 20, 100, 5, "hr", 50],
    c2: ["Steel Stock", 30, 100, 5, "kg", 60],
    calc: (hrs, steel) => {
      const bindHrs = hrs < steel * 0.9;
      const z = Math.min(hrs * 18, steel * 16);
      const shadow = bindHrs ? "$18/hr" : "$0 (Slack)";
      return {
        m: [
          ["Optimum Profit", "$" + z.toFixed(0), ""],
          ["Bottleneck", bindHrs ? "Machine Hrs" : "Steel Stock", ""],
          ["Hr Shadow Price", shadow, ""],
          ["Unused Slack", Math.abs(hrs * 18 - steel * 16).toFixed(0), "$eq"],
        ],
        r1: z / 1600,
        r2: hrs / 100,
        curve: (x) => Math.min(1, Math.min((20 + x * 80) * 18, steel * 16) / 1600),
        axes: ["Machine Hr", "Max Z*"],
        state: `Z*=$${z.toFixed(0)}`,
        title: "Marginal Resource Value",
        body: "Adding capacity only raises profit when spent on the active binding bottleneck.",
        sum: `Z*=$${z.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-mod-arithmetic-rsa",
    title: "Modular Exponentiation & RSA Cipher",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Discrete Math & ICS",
    equation: "C \\equiv M^e \\pmod{n}",
    summary: "Encrypt and decrypt numeric messages inside finite clock arithmetic mod n.",
    keyTakeaway:
      "Modular powers are fast forward yet infeasible to invert without private totient factors.",
    scene: "stats_prob",
    c1: ["Message M", 2, 30, 1, "", 9],
    c2: ["Public Exp e", 3, 11, 2, "", 5],
    calc: (M, e) => {
      const n = 35,
        d = e === 3 ? 11 : e === 5 ? 5 : e === 7 ? 7 : 11;
      const modPow = (b: number, exp: number, mod: number) => {
        let res = 1;
        for (let i = 0; i < exp; i++) res = (res * b) % mod;
        return res;
      };
      const cipher = modPow(M, e, n);
      const back = modPow(cipher, d, n);
      return {
        m: [
          ["Cipher C", `${cipher}`, "mod 35"],
          ["Modulus n", "35 (5x7)", ""],
          ["Phi(n)", "24", ""],
          ["Check Back", `${back}`, ""],
        ],
        r1: cipher / 35,
        r2: M / 35,
        curve: (x) => modPow(Math.round(2 + x * 28), e, n) / 35,
        axes: ["Msg M", "Cipher C"],
        state: `${M}^${e} mod 35 = ${cipher}`,
        title: "Trapdoor Clock Arithmetic",
        body: "Modular scrambling mixes adjacent messages wildly across the ring.",
        sum: `C=${cipher}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-big-o-complexity",
    title: "Algorithm Big-O Scaling Model",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Computer Math (ICS)",
    equation: "O(\\log n) \\ll O(n\\log n) \\ll O(n^2)",
    summary:
      "Compare step counts of binary search, mergesort, and nested quadratic loops as N grows.",
    keyTakeaway:
      "Doubling N adds just 1 step to binary search while quadrupling nested quadratic loops.",
    scene: "cartesian_plot",
    c1: ["Input Size N", 16, 4096, 64, "items", 512],
    c2: ["CPU Ops/ms", 1000, 10000, 500, "ops", 5000],
    calc: (N, speed) => {
      const bSearch = Math.log2(N);
      const nLogN = N * bSearch;
      const quad = N * N;
      return {
        m: [
          ["O(log N)", bSearch.toFixed(1), "ops"],
          ["O(N log N)", Math.round(nLogN).toLocaleString(), "ops"],
          ["O(N²) Time", (quad / speed).toFixed(1), "ms"],
          ["Speedup", Math.round(quad / nLogN) + "x", ""],
        ],
        r1: Math.min(1, quad / 16e6),
        r2: Math.min(1, nLogN / 50000),
        curve: (x) => Math.pow(x, 2),
        axes: ["Size N", "O(N²)"],
        state: `${Math.round(quad / nLogN)}x gap at N=${N}`,
        title: "Asymptotic Growth Separation",
        body: "At millions of rows, O(N log N) finishes in milliseconds while O(N²) stalls for hours.",
        sum: `${Math.round(quad / nLogN)}x`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-ap-lorenz-logistic-chaos",
    title: "Logistic Map Bifurcation & Chaos",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Dynamical Systems",
    equation: "x_{n+1} = r x_n (1 - x_n)",
    summary:
      "Push reproduction parameter r across 3.0 to 4.0 to watch steady equilibrium split into period doubling and chaos.",
    keyTakeaway:
      "Simple deterministic nonlinear equations generate unpredictable chaotic orbits above r = 3.57.",
    scene: "cartesian_plot",
    c1: ["Control r", 2.4, 3.98, 0.04, "", 3.3],
    c2: ["Seed x0", 0.1, 0.9, 0.05, "", 0.35],
    calc: (r, x0) => {
      let x = x0;
      for (let i = 0; i < 40; i++) x = r * x * (1 - x);
      const x1 = r * x * (1 - x),
        x2 = r * x1 * (1 - x1);
      const regime =
        r < 3.0 ? "Fixed Point" : r < 3.45 ? "2-Cycle" : r < 3.57 ? "Period Double" : "Chaos";
      return {
        m: [
          ["Attractor x*", x.toFixed(3), ""],
          ["Next x_n+1", x1.toFixed(3), ""],
          ["Spread |dx|", Math.abs(x2 - x).toFixed(3), ""],
          ["Regime", regime, ""],
        ],
        r1: x,
        r2: (r - 2.4) / 1.6,
        curve: (u) => r * u * (1 - u),
        axes: ["x_n", "x_{n+1}"],
        state: `${regime} (r=${r.toFixed(2)})`,
        title: "Route to Deterministic Chaos",
        body: "Tiny seed rounding differences diverge exponentially in the chaotic band above 3.57.",
        sum: `${regime}`,
      };
    },
  }),
];
