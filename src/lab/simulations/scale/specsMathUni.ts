import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const MATH_SCALE_UNI: ScaleLabSpec[] = [
  // ── REAL, COMPLEX & FOURIER ANALYSIS (12) ───────────────────────────────────
  buildScaleSpec({
    id: "math-uni-cauchy-riemann-analytic",
    title: "Complex Analyticity & Cauchy–Riemann Conformal Mapping",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Complex Analysis",
    equation: "∂u/∂x = ∂v/∂y  ·  ∂u/∂y = −∂v/∂x  ·  f(z) = zⁿ",
    summary:
      "Examine conformal angle preservation and harmonic real/imaginary components of holomorphic power mappings w = zⁿ.",
    keyTakeaway:
      "Holomorphic functions with f′(z) ≠ 0 map orthogonal grid lines to orthogonal curves while locally scaling by |f′(z)|.",
    scene: "cartesian_plot",
    c1: ["Power Exponent n", 1, 5, 1, "", 2],
    c2: ["Radius |z|", 0.3, 2.0, 0.1, "", 1.2],
    calc: (n, r) => {
      const mag = Math.pow(r, n);
      const deriv = n * Math.pow(r, n - 1);
      return {
        m: [
          ["Image Radius |w|", mag.toFixed(2), ""],
          ["Local Scale |f′|", deriv.toFixed(2), ""],
          ["Angle Mult.", `${n}×`, "θ → nθ"],
          ["Harmonic Δu", "0", "Laplacian"],
        ],
        r1: Math.min(1, mag / 16),
        r2: n / 5,
        curve: (x) => Math.pow(r, n) * Math.cos(n * x * Math.PI * 2),
        axes: ["Angle θ", "Re(zⁿ)"],
        state: `w=z^${n} · |f′|=${deriv.toFixed(2)}`,
        title: "Harmonic Conjugates & Conformal Angles",
        body: "Any analytic real part u(x,y) automatically satisfies Laplace’s equation ∇²u = 0 for electrostatics and ideal fluid flow.",
        sum: `n=${n},r=${r}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-cauchy-residue-contour-integral",
    title: "Cauchy Residue Theorem & Complex Contour Poles",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Complex Analysis",
    equation: "∮_C f(z) dz = 2π i Σ Res(f, z_k)",
    summary:
      "Compute closed contour integrals around meromorphic poles z₀ = a and watch the integral jump by 2πi·Res when the loop encloses the pole.",
    keyTakeaway:
      "Contour integrals remain completely invariant under continuous loop deformation as long as the curve crosses no singularities.",
    scene: "geometry_measure",
    c1: ["Contour Radius R", 0.2, 3.0, 0.1, "", 1.5],
    c2: ["Pole Offset a", 0.1, 2.5, 0.1, "", 1.0],
    calc: (R, a) => {
      const enclosed = R > a;
      const integralMag = enclosed ? 2 * Math.PI : 0;
      return {
        m: [
          ["|∮ dz/(z−a)|", integralMag.toFixed(3), ""],
          ["Pole Status", enclosed ? "Inside Loop" : "Outside Loop", ""],
          ["Residue Res", "1.000", ""],
          ["Gap R − a", (R - a).toFixed(2), ""],
        ],
        r1: enclosed ? 0.9 : 0.15,
        r2: R / 3,
        curve: (x) => (enclosed ? 1 : 0) * Math.sin(x * Math.PI * 2),
        axes: ["Angle θ", "Integrand Im"],
        state: enclosed ? `Enclosed: ∮ = 2πi` : `Outside: ∮ = 0`,
        title: "Topological Invariance of Contours",
        body: "When pole a lies outside radius R, Cauchy–Goursat guarantees the closed integral vanishes identically.",
        sum: `R=${R},a=${a}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-fourier-transform-heisenberg-width",
    title: "Continuous Fourier Transform & Time–Frequency Bandwidth",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Harmonic Analysis",
    equation: "ℱ{exp(−a t²)} = √(π/a) exp(−ω² / (4a))  ·  σ_t σ_ω ≥ ½",
    summary:
      "Observe inverse Gaussian width duality between time-domain pulse duration σ_t and frequency-domain spectral spread σ_ω.",
    keyTakeaway:
      "Compressing a signal tightly in time inevitably broadens its frequency spectrum, obeying the Fourier uncertainty bound σ_t σ_ω = 1/2.",
    scene: "wave_optics",
    c1: ["Time Width σ_t", 0.1, 2.0, 0.05, "s", 0.5],
    c2: ["Carrier Shift ω₀", 0, 10, 0.5, "rad/s", 3.0],
    calc: (sigT, w0) => {
      const sigW = 1 / (2 * sigT);
      return {
        m: [
          ["Time Width σ_t", sigT.toFixed(2), "s"],
          ["Freq Width σ_ω", sigW.toFixed(2), "rad/s"],
          ["Product σ_t·σ_ω", (sigT * sigW).toFixed(3), "min=0.5"],
          ["Center ω₀", w0.toFixed(1), "rad/s"],
        ],
        r1: sigT / 2,
        r2: Math.min(1, sigW / 5),
        curve: (x) => Math.exp(-Math.pow(((x - 0.5) * 4) / sigT, 2)),
        axes: ["Time t", "Pulse f(t)"],
        state: `σ_t=${sigT.toFixed(2)} ↔ σ_ω=${sigW.toFixed(2)}`,
        title: "Dual-Space Scaling Law",
        body: "Gaussians uniquely achieve the exact minimum time-bandwidth uncertainty product σ_t σ_ω = 1/2.",
        sum: `sigT=${sigT},sigW=${sigW.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-gibbs-phenomenon-fourier-series",
    title: "Fourier Series Partial Sums & Gibbs 9% Overshoot",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Harmonic Analysis",
    equation: "f_N(x) = (4/π) Σ sin((2k−1)x) / (2k−1)",
    summary:
      "Add odd Fourier harmonics N to approximate a discontinuous square wave and measure the persistent 8.95% Gibbs overshoot.",
    keyTakeaway:
      "Raising harmonic count N squeezes overshoot closer to the jump discontinuity without ever shrinking its ~9% peak height.",
    scene: "wave_optics",
    c1: ["Harmonics N", 1, 45, 2, "terms", 9],
    c2: ["Frequency f₀", 1, 4, 0.5, "Hz", 1.0],
    calc: (N, f0) => {
      const evalSq = (t: number) => {
        let s = 0;
        for (let k = 1; k <= N; k += 2) s += Math.sin(k * t) / k;
        return (4 / Math.PI) * s;
      };
      const peak = Math.max(...Array.from({ length: 60 }, (_, i) => evalSq((i / 60) * Math.PI)));
      const overshootPct = Math.max(0, (peak - 1) * 100);
      return {
        m: [
          ["Odd Terms", `${Math.ceil(N / 2)}`, "harmonics"],
          ["Max Amplitude", peak.toFixed(3), ""],
          ["Gibbs Overshoot", `${overshootPct.toFixed(2)}%`, "(limit 8.95%)"],
          ["Freq", `${f0}`, "Hz"],
        ],
        r1: Math.min(1, N / 45),
        r2: overshootPct / 15,
        curve: (x) => evalSq(x * Math.PI * 2 * f0),
        axes: ["Phase x", "f_N(x)"],
        state: `N=${N} · Overshoot=${overshootPct.toFixed(1)}%`,
        title: "Non-Uniform Convergence at Jumps",
        body: "Wilbraham–Gibbs ringing explains JPEG/ringing artifacts around sharp high-contrast image edges.",
        sum: `N=${N},ov=${overshootPct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-laplace-transform-s-plane-poles",
    title: "Laplace s-Plane Poles, Damping Ratio ζ & Stability",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Operational Calculus",
    equation: "H(s) = ω_n² / (s² + 2 ζ ω_n s + ω_n²)",
    summary:
      "Position conjugate poles in the complex s-plane (σ + jω) to inspect underdamped, critically damped, and unstable system responses.",
    keyTakeaway:
      "System impulse responses decay stably if and only if all Laplace poles strictly lie in the left half-plane (Re(s) < 0).",
    scene: "wave_optics",
    c1: ["Damping Ratio ζ", -0.2, 2.0, 0.05, "", 0.35],
    c2: ["Natural ω_n", 1, 10, 0.5, "rad/s", 4.0],
    calc: (zeta, wn) => {
      const sigma = -zeta * wn;
      const wd = zeta < 1 ? wn * Math.sqrt(Math.max(0, 1 - zeta * zeta)) : 0;
      const regime =
        zeta < 0
          ? "Unstable RHP"
          : zeta < 1
            ? "Underdamped"
            : Math.abs(zeta - 1) < 0.06
              ? "Critically Damped"
              : "Overdamped";
      return {
        m: [
          ["Real Part σ", sigma.toFixed(2), "s⁻¹"],
          ["Damped ω_d", wd.toFixed(2), "rad/s"],
          ["Regime", regime, ""],
          ["Damping ζ", zeta.toFixed(2), ""],
        ],
        r1: Math.min(1, Math.max(0.05, (zeta + 0.2) / 2.2)),
        r2: wn / 10,
        curve: (x) => {
          const t = x * 3;
          return zeta < 1
            ? Math.exp(sigma * t) * Math.cos(wd * t)
            : Math.exp(-wn * t * (zeta - Math.sqrt(zeta * zeta - 1)));
        },
        axes: ["Time t", "Impulse h(t)"],
        state: `σ=${sigma.toFixed(1)} · ${regime}`,
        title: "Complex Plane Control Geometry",
        body: "Critical damping (ζ = 1) delivers the fastest settling without oscillatory overshoot.",
        sum: `zeta=${zeta},wn=${wn}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-lebesgue-vs-riemann-measure",
    title: "Lebesgue Measure, Cantor Set & Lp Norm Geometry",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Real & Functional Analysis",
    equation: "||x||_p = (|x₁|^p + |x₂|^p)^(1/p)",
    summary:
      "Watch unit-circle balls morph from diamond L¹ through Euclidean L² toward square L^∞ norms across Hilbert and Banach spaces.",
    keyTakeaway:
      "All L^p norms are topologically equivalent on finite-dimensional ℝⁿ yet yield vastly different sparsity properties (L¹ Lasso vs L² Ridge).",
    scene: "geometry_measure",
    c1: ["Norm Exponent p", 0.5, 12.0, 0.25, "", 2.0],
    c2: ["Cantor Steps n", 1, 12, 1, "iters", 4],
    calc: (p, nCantor) => {
      const cantorLen = Math.pow(2 / 3, nCantor);
      const areaUnit = p >= 1 ? 4 * (Math.pow(1, 2) * (1 - 0.2146 / Math.pow(p, 0.9))) : 2;
      return {
        m: [
          ["Norm Space", `L^${p.toFixed(1)}`, "Banach"],
          [
            "Unit Ball Shape",
            p < 1
              ? "Non-Convex Star"
              : p === 1
                ? "Diamond"
                : p === 2
                  ? "Euclidean Circle"
                  : "Rounded Square",
            "",
          ],
          ["Cantor Measure", cantorLen.toFixed(4), "(2/3)^n"],
          ["Unit Ball Area", areaUnit.toFixed(2), "rel"],
        ],
        r1: Math.min(1, p / 12),
        r2: cantorLen,
        curve: (x) => Math.pow(Math.max(0, 1 - Math.pow(x, p)), 1 / p),
        axes: ["x ∈ [0,1]", "y on L^p Ball"],
        state: `L^${p.toFixed(1)} Ball · Cantor (2/3)^${nCantor}=${cantorLen.toFixed(3)}`,
        title: "Convexity & Null Measure Sets",
        body: "Removing middle thirds leaves uncountably many Cantor points whose total Lebesgue length vanishes to zero.",
        sum: `p=${p},cantor=${cantorLen.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-banach-fixed-point-contraction",
    title: "Banach Contraction Mapping & Fixed-Point Convergence",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Real Analysis",
    equation: "d(T(x), T(y)) ≤ k · d(x, y)  (0 ≤ k < 1)  ·  x* = T(x*)",
    summary:
      "Iterate a contraction mapping x_{n+1} = T(x_n) and verify guaranteed geometric convergence to the unique fixed point x*.",
    keyTakeaway:
      "When Lipschitz slope |T′(x)| = k < 1 everywhere on a complete space, iteration from any starting guess converges uniquely.",
    scene: "cartesian_plot",
    c1: ["Contraction k", 0.1, 0.95, 0.05, "", 0.65],
    c2: ["Iterations n", 1, 20, 1, "steps", 6],
    calc: (k, n) => {
      const errN = Math.pow(k, n);
      const bound = errN / (1 - k);
      return {
        m: [
          ["Error Ratio kⁿ", errN < 0.001 ? errN.toExponential(2) : errN.toFixed(4), ""],
          ["A Priori Bound", bound < 0.001 ? bound.toExponential(2) : bound.toFixed(4), "×|x₁−x₀|"],
          ["Rate", k < 0.5 ? "Fast Geometric" : "Slow Contraction", ""],
          ["Lipschitz k", k.toFixed(2), ""],
        ],
        r1: 1 - errN,
        r2: k,
        curve: (x) => Math.pow(k, x * 20),
        axes: ["Step n", "Error kⁿ"],
        state: `After ${n} steps: error ≤ ${(errN * 100).toFixed(2)}%`,
        title: "Existence & Uniqueness Guarantee",
        body: "Picard’s theorem proves ODE solutions exist uniquely by casting integration as a Banach contraction operator.",
        sum: `k=${k},n=${n}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-jensen-convexity-inequality",
    title: "Jensen’s Convexity Inequality & KL Divergence Non-Negativity",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Convex Analysis",
    equation: "f(E[X]) ≤ E[f(X)]  (for convex f)",
    summary:
      "Verify chord-above-curve convexity gaps f(tx₁ + (1−t)x₂) vs. t f(x₁) + (1−t) f(x₂) powering information theory and risk math.",
    keyTakeaway:
      "Strict convexity of −ln(x) directly proves Shannon KL divergence D_KL(P || Q) ≥ 0, with equality iff distributions match.",
    scene: "cartesian_plot",
    c1: ["Weight λ", 0.05, 0.95, 0.05, "", 0.5],
    c2: ["Spread Δx", 0.5, 4.0, 0.25, "", 2.5],
    calc: (lam, dx) => {
      const x1 = 1.0;
      const x2 = 1.0 + dx;
      const xBar = lam * x1 + (1 - lam) * x2;
      const fBar = xBar * xBar;
      const eF = lam * x1 * x1 + (1 - lam) * x2 * x2;
      const gap = eF - fBar;
      return {
        m: [
          ["E[f(X)]", eF.toFixed(3), ""],
          ["f(E[X])", fBar.toFixed(3), ""],
          ["Jensen Gap", `+${gap.toFixed(3)}`, "≥ 0"],
          ["Mean E[X]", xBar.toFixed(2), ""],
        ],
        r1: Math.min(1, gap / 4),
        r2: lam,
        curve: (u) => {
          const x = 1 + u * dx;
          return x * x;
        },
        axes: ["x", "Convex f(x)=x²"],
        state: `Gap E[f]−f(E) = +${gap.toFixed(3)}`,
        title: "Chord Lies Above Convex Curves",
        body: "Jensen’s inequality underpins the EM algorithm ELBO bound in machine learning and arithmetic–geometric mean inequalities.",
        sum: `lam=${lam},gap=${gap.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-power-series-radius-convergence",
    title: "Complex Power Series Radius of Convergence & Ratio Test",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Real & Complex Analysis",
    equation: "1 / R = lim |a_{n+1} / a_n|  ·  R_polar(1/(1+x²)) = 1",
    summary:
      "Inspect why real-axis smooth functions like 1/(1+x²) fail to converge past |x| = 1 due to poles at ±i in the complex plane.",
    keyTakeaway:
      'Complex poles at z = ±i cast an invisible "radius wall" R = 1 onto the real Taylor series of 1/(1+x²) even though the real curve has no asymptote.',
    scene: "cartesian_plot",
    c1: ["Test Point |x|", 0.1, 1.35, 0.05, "", 0.85],
    c2: ["Degree 2N", 4, 24, 2, "terms", 10],
    calc: (xVal, deg) => {
      const exact = 1 / (1 + xVal * xVal);
      let taylor = 0;
      for (let k = 0; k <= deg / 2; k++) taylor += Math.pow(-1, k) * Math.pow(xVal, 2 * k);
      const inside = xVal < 1.0;
      return {
        m: [
          ["Exact 1/(1+x²)", exact.toFixed(4), ""],
          ["Taylor Sum", Math.max(-5, Math.min(5, taylor)).toFixed(4), ""],
          ["|x| vs R=1", inside ? "Convergent (|x|<1)" : "Divergent (|x|≥1)", ""],
          ["Degree", `${deg}`, ""],
        ],
        r1: inside ? 0.85 : 0.2,
        r2: xVal / 1.35,
        curve: (u) => 1 / (1 + Math.pow(u * 1.4, 2)),
        axes: ["x", "1/(1+x²)"],
        state: `${inside ? "Converges" : "Diverges"} @ x=${xVal.toFixed(2)}`,
        title: "Hidden Complex Singularities",
        body: "The distance from expansion center z₀ to the nearest complex singularity sets exact radius of convergence R.",
        sum: `x=${xVal},in=${inside}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-parseval-energy-conservation",
    title: "Parseval’s Identity & Basel Series ζ(2) = π²/6",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Hilbert Spaces",
    equation: "(1 / 2π) ∫ |f(x)|² dx = Σ |c_n|²",
    summary:
      "Verify total L² signal energy conservation across orthogonal time and Fourier frequency representations.",
    keyTakeaway:
      "Unitary Fourier transforms preserve Hilbert-space inner products and norms strictly, yielding Euler’s identity Σ 1/n² = π²/6.",
    scene: "wave_optics",
    c1: ["Modes N", 1, 30, 1, "harmonics", 8],
    c2: ["Signal Amplitude A", 0.5, 3.0, 0.25, "", 1.5],
    calc: (N, A) => {
      let sumSq = 0;
      for (let k = 1; k <= N; k++) sumSq += 1 / (k * k);
      const exactPi = (Math.PI * Math.PI) / 6;
      const energyCaptured = (sumSq / exactPi) * 100;
      return {
        m: [
          ["Partial Σ 1/n²", sumSq.toFixed(4), ""],
          ["Exact π²/6", exactPi.toFixed(4), ""],
          ["L² Energy Kept", `${energyCaptured.toFixed(2)}%`, ""],
          ["Scaled Energy", (A * A * sumSq).toFixed(3), ""],
        ],
        r1: energyCaptured / 100,
        r2: N / 30,
        curve: (x) => {
          let s = 0;
          const m = Math.max(1, Math.round(x * 30));
          for (let k = 1; k <= m; k++) s += 1 / (k * k);
          return (s / exactPi) * 100;
        },
        axes: ["Modes N", "Energy %"],
        state: `Captured ${energyCaptured.toFixed(1)}% L² energy`,
        title: "Unitary Isometry in Hilbert Space",
        body: "JPEG and MP3 compression exploit Parseval’s theorem by discarding high-frequency coefficients carrying negligible L² energy.",
        sum: `N=${N},pct=${energyCaptured.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-stokes-divergence-gauss-theorem",
    title: "Vector Calculus: Divergence Flux & Stokes Circulation",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Vector & Tensor Calculus",
    equation: "∭_V (∇·F) dV = ∬_∂V F·dS  ·  ∬_S (∇×F)·dS = ∮_∂S F·dr",
    summary:
      "Verify exact equality between interior divergence volume integrals and boundary outward flux over spheres of radius R.",
    keyTakeaway:
      "Generalized Stokes’ theorem unifies the Fundamental Theorem of Calculus, Green’s, Stokes’, and Gauss’s Divergence theorems into ∫_M dω = ∫_∂M ω.",
    scene: "geometry_measure",
    c1: ["Sphere Radius R", 0.5, 4.0, 0.25, "", 2.0],
    c2: ["Field Div ∇·F", 1, 6, 1, "", 3],
    calc: (R, divVal) => {
      const vol = (4 / 3) * Math.PI * Math.pow(R, 3);
      const flux = divVal * vol;
      const surfArea = 4 * Math.PI * R * R;
      return {
        m: [
          ["Total Flux Φ", flux.toFixed(1), ""],
          ["Volume V", vol.toFixed(2), ""],
          ["Surface Area", surfArea.toFixed(2), ""],
          ["Avg Normal F_n", (flux / surfArea).toFixed(2), ""],
        ],
        r1: Math.min(1, flux / 400),
        r2: R / 4,
        curve: (x) => divVal * (4 / 3) * Math.PI * Math.pow(0.5 + x * 3.5, 3),
        axes: ["Radius R", "Total Flux"],
        state: `∭∇·F dV = ∬F·dS = ${flux.toFixed(1)}`,
        title: "Boundary Integrals From Interior Sources",
        body: "When vector field divergence vanishes everywhere inside, net closed-surface flux must be zero.",
        sum: `R=${R},flux=${flux.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-dirac-delta-convolution-green",
    title: "Green’s Functions & Dirac Delta Impulse Convolution",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Distribution Theory",
    equation: "u(x) = ∫ G(x, ξ) f(ξ) dξ  ·  L G(x, ξ) = δ(x − ξ)",
    summary:
      "Approximate the Dirac delta distribution with shrinking Gaussians to see how point-source Green’s functions build linear PDE solutions.",
    keyTakeaway:
      "Once you know a linear operator’s response G to a single unit spike δ, superposition solves arbitrary forcing f(x) via convolution.",
    scene: "wave_optics",
    c1: ["Pulse Width ε", 0.04, 0.6, 0.02, "", 0.12],
    c2: ["Source Location ξ", 0.2, 0.8, 0.05, "", 0.5],
    calc: (eps, xi) => {
      const peak = 1 / (eps * Math.sqrt(Math.PI));
      return {
        m: [
          ["Peak Height", peak.toFixed(2), "δ_ε(0)"],
          ["Integral Area", "1.000", "normalized"],
          ["Width ε", eps.toFixed(2), ""],
          ["Impulse At ξ", xi.toFixed(2), ""],
        ],
        r1: Math.min(1, peak / 15),
        r2: xi,
        curve: (x) => Math.exp(-Math.pow((x - xi) / eps, 2)) / Math.max(0.3, eps * 2.5),
        axes: ["x", "δ_ε(x − ξ)"],
        state: `Peak=${peak.toFixed(1)} · ∫δ_ε dx = 1`,
        title: "Sifting Property of Distributions",
        body: "As ε → 0, unit-area Gaussians sift out exact pointwise function evaluations f(ξ) under integration.",
        sum: `eps=${eps},peak=${peak.toFixed(1)}`,
      };
    },
  }),

  // ── LINEAR ALGEBRA, TENSORS & FUNCTIONAL SPACES (12) ────────────────────────
  buildScaleSpec({
    id: "math-uni-svd-singular-value-rank",
    title: "Singular Value Decomposition (SVD) & Low-Rank Compression",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Numerical Linear Algebra",
    equation: "A = U Σ Vᵀ = Σ_{i=1}^r σ_i u_i v_iᵀ",
    summary:
      "Truncate singular values σ_k to measure Eckart–Young Frobenius approximation error and image/matrix compression ratio.",
    keyTakeaway:
      "Keeping just the top k singular modes gives the mathematically optimal rank-k approximation to any rectangular matrix A.",
    scene: "cartesian_plot",
    c1: ["Kept Rank k", 1, 20, 1, "modes", 5],
    c2: ["Decay Rate α", 0.1, 0.8, 0.05, "", 0.35],
    calc: (k, alpha) => {
      let tot = 0;
      let kept = 0;
      for (let i = 1; i <= 20; i++) {
        const s2 = Math.exp(-2 * alpha * i);
        tot += s2;
        if (i <= k) kept += s2;
      }
      const variancePct = (kept / tot) * 100;
      const compRatio = 20 / k;
      return {
        m: [
          ["Variance Kept", `${variancePct.toFixed(1)}%`, "Frobenius"],
          ["Compression", `${compRatio.toFixed(1)}×`, ""],
          ["Rank k / 20", `${k} / 20`, ""],
          ["Residual Err", `${(100 - variancePct).toFixed(2)}%`, ""],
        ],
        r1: variancePct / 100,
        r2: k / 20,
        curve: (x) => Math.exp(-alpha * (1 + x * 19)),
        axes: ["Singular Index i", "σ_i"],
        state: `Rank ${k}/20 keeps ${variancePct.toFixed(1)}% energy`,
        title: "Principal Orthogonal Modes",
        body: "SVD powers recommender systems, principal component analysis, pseudoinverses, and image compression.",
        sum: `k=${k},var=${variancePct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-condition-number-ill-posed",
    title: "Matrix Condition Number κ(A) & Numerical Sensitivity",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Numerical Linear Algebra",
    equation: "κ(A) = σ_max / σ_min  ·  ||δx||/||x|| ≤ κ(A) ||δb||/||b||",
    summary:
      "See how nearly collinear matrix columns stretch singular value ratios κ(A), amplifying tiny floating-point measurement errors.",
    keyTakeaway:
      "When condition number κ(A) ≈ 10^k, solving Ax = b in double precision loses roughly k digits of numerical accuracy.",
    scene: "geometry_measure",
    c1: ["Column Angle θ", 1, 90, 2, "deg", 15],
    c2: ["Input Noise 10^−p", 2, 12, 1, "digits", 6],
    calc: (deg, prec) => {
      const rad = (deg * Math.PI) / 180;
      const kappa = 1 / Math.max(0.01, Math.tan(rad / 2));
      const digitsLost = Math.log10(kappa);
      const effDigits = Math.max(0, prec - digitsLost);
      return {
        m: [
          ["Condition κ(A)", kappa > 999 ? kappa.toExponential(1) : kappa.toFixed(2), ""],
          ["Digits Lost", digitsLost.toFixed(2), "log₁₀ κ"],
          ["Safe Digits", effDigits.toFixed(1), `of ${prec}`],
          ["Geometry", deg < 10 ? "Nearly Collinear" : "Well-Conditioned", ""],
        ],
        r1: Math.min(1, digitsLost / 4),
        r2: deg / 90,
        ang: deg,
        curve: (x) => Math.min(50, 1 / Math.max(0.01, Math.tan(((1 + x * 89) * Math.PI) / 360))),
        axes: ["Angle θ", "κ(A)"],
        state: `κ=${kappa.toFixed(1)} (loses ${digitsLost.toFixed(1)} digits)`,
        title: "Geometric Meaning of Conditioning",
        body: "Orthogonal matrices enjoy ideal condition number κ = 1, losing zero numerical precision under inversion.",
        sum: `deg=${deg},kap=${kappa.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-gram-schmidt-qr-orthogonal",
    title: "Gram–Schmidt Orthogonalization & QR Factorization",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Linear Algebra",
    equation: "q₁ = a₁/||a₁||  ·  q₂ ∝ a₂ − (q₁ᵀ a₂) q₁  ·  A = Q R",
    summary:
      "Project out collinear components iteratively to build an orthonormal basis Q and upper-triangular projection matrix R.",
    keyTakeaway:
      "QR decomposition solves least-squares regression cleanly without squaring the condition number as normal equations AᵀA do.",
    scene: "geometry_measure",
    c1: ["Vector Angle θ", 10, 170, 5, "deg", 55],
    c2: ["Vector Length ||a₂||", 1.0, 5.0, 0.25, "", 2.5],
    calc: (deg, len2) => {
      const rad = (deg * Math.PI) / 180;
      const r12 = len2 * Math.cos(rad);
      const r22 = len2 * Math.sin(rad);
      return {
        m: [
          ["Proj. R₁₂", r12.toFixed(2), ""],
          ["Orthog. Height R₂₂", r22.toFixed(2), ""],
          ["Area det(A)", r22.toFixed(2), ""],
          ["Orthonormal QᵀQ", "I₂", "unitary"],
        ],
        r1: r22 / 5,
        r2: deg / 170,
        ang: deg,
        curve: (x) => len2 * Math.sin(x * Math.PI),
        axes: ["Angle θ", "Height R₂₂"],
        state: `R₁₂=${r12.toFixed(2)} · R₂₂=${r22.toFixed(2)}`,
        title: "Extracting Perpendicular Basis Vectors",
        body: "Subtracting the shadow along q₁ leaves the strictly orthogonal residual component R₂₂ q₂.",
        sum: `deg=${deg},R22=${r22.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-pca-covariance-eigenbasis",
    title: "Principal Component Analysis (PCA) & Covariance Eigenbasis",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Multivariate Linear Algebra",
    equation: "Σ v_i = λ_i v_i  ·  Explained Var = λ₁ / (λ₁ + λ₂)",
    summary:
      "Rotate correlated 2D point clouds onto orthogonal eigenvectors of the covariance matrix Σ to maximize captured variance.",
    keyTakeaway:
      "Principal axes align directly along the symmetry axes of the covariance ellipse, decorrelating multivariate features.",
    scene: "stats_prob",
    c1: ["Correlation ρ", -0.98, 0.98, 0.04, "", 0.85],
    c2: ["Scale Ratio σ_y/σ_x", 0.4, 2.0, 0.1, "", 1.0],
    calc: (rho, ratio) => {
      const vx = 1.0;
      const vy = ratio * ratio;
      const cov = rho * Math.sqrt(vx * vy);
      const tr = vx + vy;
      const det = vx * vy - cov * cov;
      const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
      const lam1 = (tr + disc) / 2;
      const lam2 = (tr - disc) / 2;
      const pct1 = (lam1 / tr) * 100;
      return {
        m: [
          ["PC1 Var %", `${pct1.toFixed(1)}%`, ""],
          ["PC2 Var %", `${(100 - pct1).toFixed(1)}%`, ""],
          ["Eigenvalue λ₁", lam1.toFixed(3), ""],
          ["Eigenvalue λ₂", lam2.toFixed(3), ""],
        ],
        r1: pct1 / 100,
        r2: Math.abs(rho),
        curve: (x) => 0.5 + 0.4 * Math.cos(x * Math.PI * 2) * (1 - Math.abs(rho) * 0.5),
        axes: ["PC1 Axis", "Spread"],
        state: `PC1 captures ${pct1.toFixed(1)}% variance`,
        title: "Decorrelation by Spectral Diagonalization",
        body: "Higher correlation ρ concentrates variance into λ₁, allowing dimensionality reduction with minimal information loss.",
        sum: `rho=${rho},pc1=${pct1.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-cayley-hamilton-matrix-exp",
    title: "Matrix Exponential e^{At} & Linear System Evolution",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Linear Systems",
    equation: "x(t) = exp(A t) x₀ = P diag(e^{λ₁ t}, e^{λ₂ t}) P⁻¹ x₀",
    summary:
      "Trace continuous state trajectories driven by real vs. complex conjugate eigenvalues of matrix A.",
    keyTakeaway:
      "Every eigenvalue’s real part sets exponential growth/decay while its imaginary part drives rotational frequency in phase space.",
    scene: "cartesian_plot",
    c1: ["Trace Re(λ)", -2.0, 0.5, 0.1, "", -0.4],
    c2: ["Spin Im(λ)", 0, 5.0, 0.25, "rad/s", 2.5],
    calc: (re, im) => {
      const stable = re < 0;
      const mag2 = Math.exp(re * 2);
      return {
        m: [
          [
            "Behavior",
            stable
              ? im > 0
                ? "Stable Spiral"
                : "Stable Node"
              : im > 0
                ? "Unstable Spiral"
                : "Blow-up",
            "",
          ],
          ["Amp @ t=2s", mag2.toFixed(3), "e^{2σ}"],
          ["Spin Rate", im.toFixed(2), "rad/s"],
          ["Re(λ)", re.toFixed(1), ""],
        ],
        r1: Math.min(1, mag2 / 2),
        r2: im / 5,
        curve: (x) => Math.exp(re * (x * 4)) * Math.cos(im * (x * 4)),
        axes: ["Time t", "x₁(t)"],
        state: `σ=${re.toFixed(1)}, ω=${im.toFixed(1)} (${stable ? "Stable" : "Unstable"})`,
        title: "Spectral Stability of Linear Flows",
        body: "In discrete maps x_{k+1} = Ax_k, stability requires |λ| < 1 inside the unit disk rather than Re(λ) < 0.",
        sum: `re=${re},im=${im}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-pagerank-perron-frobenius",
    title: "Markov Chains, Perron–Frobenius & PageRank Power Iteration",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Spectral Graph Theory",
    equation: "π^{(k+1)} = α P π^{(k)} + (1 − α)/N · 1",
    summary:
      "Compute dominant eigenvector convergence speed governed by damping factor α and spectral gap (1 − |λ₂|).",
    keyTakeaway:
      "Teleportation damping α = 0.85 guarantees irreducibility and fast convergence within ~30 iterations even on billion-node web graphs.",
    scene: "network_graph",
    c1: ["Damping Factor α", 0.5, 0.99, 0.02, "", 0.85],
    c2: ["Power Steps k", 1, 40, 1, "iters", 12],
    calc: (alpha, k) => {
      const errBound = Math.pow(alpha, k);
      const iters99 = Math.ceil(Math.log(0.001) / Math.log(alpha));
      return {
        m: [
          ["Error ≤ α^k", errBound.toExponential(2), ""],
          ["Steps for 10⁻³", `${iters99}`, "iters"],
          ["Spectral Gap", (1 - alpha).toFixed(2), "1 − α"],
          ["Teleport %", `${((1 - alpha) * 100).toFixed(0)}%`, ""],
        ],
        r1: 1 - errBound,
        r2: alpha,
        curve: (x) => Math.pow(alpha, x * 40),
        axes: ["Iteration k", "Error α^k"],
        state: `α=${alpha.toFixed(2)} · err≤${errBound.toExponential(1)}`,
        title: "Dominant Eigenvalue Convergence",
        body: "Perron–Frobenius guarantees a strictly positive unique stationary vector for any stochastic column-normalized graph.",
        sum: `alpha=${alpha},k=${k}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-least-squares-orthogonal-projection",
    title: "Orthogonal Subspace Projection P = A(AᵀA)⁻¹Aᵀ",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Linear Algebra",
    equation: "x̂ = (Aᵀ A)⁻¹ Aᵀ b  ·  Aᵀ(b − A x̂) = 0",
    summary:
      "Minimize Euclidean residual ||b − Ax||² by dropping a perpendicular onto the column space of design matrix A.",
    keyTakeaway:
      "Least-squares error vector e = b − Ax̂ always sits strictly orthogonal to every predictor column inside the left nullspace.",
    scene: "geometry_measure",
    c1: ["Angle to Span θ", 5, 85, 5, "deg", 30],
    c2: ["Target Norm ||b||", 1, 10, 0.5, "", 5.0],
    calc: (deg, normB) => {
      const rad = (deg * Math.PI) / 180;
      const projLen = normB * Math.cos(rad);
      const residLen = normB * Math.sin(rad);
      const rSq = Math.pow(Math.cos(rad), 2);
      return {
        m: [
          ["Projection ||p||", projLen.toFixed(2), ""],
          ["Residual ||e||", residLen.toFixed(2), ""],
          ["R² Explained", `${(rSq * 100).toFixed(1)}%`, ""],
          ["Pythagoras Check", (projLen * projLen + residLen * residLen).toFixed(1), "||b||²"],
        ],
        r1: rSq,
        r2: deg / 85,
        ang: deg,
        curve: (x) => Math.pow(Math.cos((x * Math.PI) / 2), 2),
        axes: ["Angle θ", "R² = cos²θ"],
        state: `||p||=${projLen.toFixed(2)} · R²=${(rSq * 100).toFixed(0)}%`,
        title: "Normal Equations Geometry",
        body: "Statisticians’ R² goodness-of-fit equals exactly cos²θ between response vector b and the model subspace.",
        sum: `deg=${deg},R2=${rSq.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-jacobian-change-of-variables",
    title: "Jacobian Determinant & Nonlinear Area Stretching",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Multivariable Calculus",
    equation: "dx dy = |det J(u, v)| du dv  ·  Polar: |det J| = r",
    summary:
      "Measure local infinitesimal area/volume magnification across polar, spherical, and nonlinear coordinate transformations.",
    keyTakeaway:
      "Integrating over curved regions requires multiplying by |det J| to account for non-uniform coordinate cell stretching.",
    scene: "geometry_measure",
    c1: ["Radial Coord r", 0.2, 5.0, 0.2, "", 2.0],
    c2: ["Polar Angle φ", 15, 165, 5, "deg", 60],
    mode: ["2D Polar (|J|=r)", "3D Spherical (|J|=r² sin φ)"],
    calc: (r, phiDeg, _, m) => {
      const sinP = Math.sin((phiDeg * Math.PI) / 180);
      const jac = m === "a" ? r : r * r * sinP;
      return {
        m: [
          ["Jacobian |det J|", jac.toFixed(3), ""],
          ["Radial Factor", r.toFixed(1), ""],
          ["Angular sin φ", sinP.toFixed(3), ""],
          ["Measure", m === "a" ? "r dr dθ" : "r²sinφ dr dφ dθ", ""],
        ],
        r1: Math.min(1, jac / 20),
        r2: r / 5,
        ang: phiDeg,
        curve: (x) => (m === "a" ? 0.2 + x * 4.8 : Math.pow(0.2 + x * 4.8, 2) * sinP),
        axes: ["Radius r", "|det J|"],
        state: `|det J| = ${jac.toFixed(2)}`,
        title: "Differential Volume Form Scaling",
        body: "Spherical coordinates pinch cells toward the poles (sin φ → 0), preventing artificial polar bias in integration.",
        sum: `mode=${m},jac=${jac.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-lagrange-multipliers-constrained",
    title: "Lagrange Multipliers & Tangency on Constraint Surfaces",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Multivariable Optimization",
    equation: "∇f(x*) = λ ∇g(x*)  subject to g(x) = c",
    summary:
      "Locate constrained extrema where objective gradient ∇f aligns strictly parallel to constraint surface normal ∇g.",
    keyTakeaway:
      "At a constrained optimum, shadow multiplier λ measures the exact marginal gain df*/dc from relaxing the constraint boundary.",
    scene: "cartesian_plot",
    c1: ["Budget c (x+y=c)", 2, 20, 1, "", 10],
    c2: ["Cobb–Douglas α", 0.2, 0.8, 0.05, "", 0.6],
    calc: (c, alpha) => {
      const xStar = alpha * c;
      const yStar = (1 - alpha) * c;
      const fMax = Math.pow(xStar, alpha) * Math.pow(yStar, 1 - alpha);
      const lambda = fMax / c;
      return {
        m: [
          ["Optimum (x*, y*)", `(${xStar.toFixed(1)}, ${yStar.toFixed(1)})`, ""],
          ["Max Objective f*", fMax.toFixed(2), ""],
          ["Shadow Price λ", lambda.toFixed(3), "df*/dc"],
          ["Budget c", `${c}`, ""],
        ],
        r1: alpha,
        r2: c / 20,
        curve: (u) => {
          const x = Math.max(0.05, u * (c - 0.1));
          return Math.pow(x, alpha) * Math.pow(c - x, 1 - alpha);
        },
        axes: ["Choice x", "Utility f(x, c−x)"],
        state: `x*=${xStar.toFixed(1)} · λ=${lambda.toFixed(3)}`,
        title: "Parallel Gradients at Optimum",
        body: "When ∇f has any component tangent to g = c, sliding along the constraint immediately improves objective value.",
        sum: `c=${c},f=${fMax.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-bilinear-positive-definite-cholesky",
    title: "Quadratic Forms, Sylvester Minors & Positive Definiteness",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Linear Algebra",
    equation: "Q(x, y) = a x² + 2b xy + c y²  (PD iff a>0 & ac−b²>0)",
    summary:
      "Classify bowl, saddle, and inverted paraboloid geometry from symmetric Hessian matrix eigenvalues and determinant.",
    keyTakeaway:
      "Positive-definite Hessians (ac − b² > 0, a > 0) guarantee strict bowl convexity and unique global minimization.",
    scene: "cartesian_plot",
    c1: ["Curvature a = c", 0.5, 4.0, 0.25, "", 2.0],
    c2: ["Cross Term b", -3.5, 3.5, 0.25, "", 1.0],
    calc: (a, b) => {
      const det = a * a - b * b;
      const lam1 = a + Math.abs(b);
      const lam2 = a - Math.abs(b);
      const type =
        det > 0
          ? "Positive Definite Bowl"
          : Math.abs(det) < 0.05
            ? "Semidefinite Valley"
            : "Indefinite Saddle";
      return {
        m: [
          ["Eigenvalue λ₁", lam1.toFixed(2), ""],
          ["Eigenvalue λ₂", lam2.toFixed(2), ""],
          ["Determinant", det.toFixed(2), "ac−b²"],
          ["Surface Type", type, ""],
        ],
        r1: Math.min(1, lam1 / 7.5),
        r2: det > 0 ? 0.85 : 0.25,
        curve: (x) => {
          const u = (x - 0.5) * 4;
          return a * u * u + 2 * b * u;
        },
        axes: ["Slice u", "Q(u, 1)"],
        state: `λ=[${lam1.toFixed(1)}, ${lam2.toFixed(1)}] (${type})`,
        title: "Second-Derivative Convexity Test",
        body: "Cholesky factorization A = L Lᵀ succeeds cleanly if and only if symmetric matrix A is strictly positive definite.",
        sum: `a=${a},b=${b},det=${det.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-tensor-metric-geodesic-curvature",
    title: "Riemannian Sphere Metric & Geodesic Triangle Excess",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Differential Geometry",
    equation: "Σ Angles = π + Area / R²  (Gauss–Bonnet Theorem)",
    summary:
      "Measure how positive Gaussian curvature K = 1/R² pushes spherical triangle angle sums cleanly past 180°.",
    keyTakeaway:
      "Gauss–Bonnet links local surface curvature K directly to global Euler topology, proving triangles exceed 180° on positively curved spheres.",
    scene: "geometry_measure",
    c1: ["Triangle Span θ", 10, 90, 5, "deg", 60],
    c2: ["Sphere Radius R", 1, 10, 0.5, "", 2.0],
    calc: (deg, R) => {
      const K = 1 / (R * R);
      const areaUnitSphere = Math.pow((deg * Math.PI) / 180, 2) * 0.5;
      const excessDeg = (areaUnitSphere * 180) / Math.PI;
      const sumDeg = 180 + excessDeg;
      return {
        m: [
          ["Angle Sum", sumDeg.toFixed(1), "° (>180°)"],
          ["Angular Excess", `+${excessDeg.toFixed(1)}`, "°"],
          ["Curvature K", K.toFixed(3), "1/R²"],
          ["Physical Area", (areaUnitSphere * R * R).toFixed(2), ""],
        ],
        r1: excessDeg / 90,
        r2: K,
        ang: deg,
        curve: (x) => 180 + Math.pow((x * Math.PI) / 2, 2) * 0.5 * (180 / Math.PI),
        axes: ["Span θ", "Angle Sum (°)"],
        state: `Sum=${sumDeg.toFixed(1)}° · K=${K.toFixed(3)}`,
        title: "Intrinsic Gaussian Curvature",
        body: "An ant confined to the surface can measure curvature K = 1/R² purely from triangle angle sums without ever seeing 3D space.",
        sum: `deg=${deg},sum=${sumDeg.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-tensor-levi-civita-metric",
    title: "Metric Tensor Inner Products & Non-Orthogonal Covariant Bases",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Tensor Calculus",
    equation: "ds² = g_ij dx^i dx^j  ·  ||v||² = g₁₁(v¹)² + 2g₁₂v¹v² + g₂₂(v²)²",
    summary:
      "Compute true physical vector lengths and angles in skewed basis coordinates using the symmetric metric tensor g_ij.",
    keyTakeaway:
      "The metric tensor g_ij encodes all distance and angle measurements, distinguishing covariant components v_i from contravariant v^i.",
    scene: "geometry_measure",
    c1: ["Basis Skew Angle", 20, 140, 5, "deg", 60],
    c2: ["Component v¹ = v²", 0.5, 4.0, 0.25, "", 1.5],
    calc: (deg, v) => {
      const g12 = Math.cos((deg * Math.PI) / 180);
      const normSq = v * v * (2 + 2 * g12);
      const len = Math.sqrt(normSq);
      return {
        m: [
          ["Metric g₁₂", g12.toFixed(3), "cos θ"],
          ["True Length ||v||", len.toFixed(3), ""],
          ["Naive √(v₁²+v₂²)", (Math.sqrt(2) * v).toFixed(3), ""],
          ["Ratio", (len / (Math.sqrt(2) * v)).toFixed(2), "×"],
        ],
        r1: len / 8,
        r2: deg / 140,
        ang: deg,
        curve: (x) => v * Math.sqrt(2 + 2 * Math.cos(((20 + x * 120) * Math.PI) / 180)),
        axes: ["Skew Angle", "||v||"],
        state: `g₁₂=${g12.toFixed(2)} · ||v||=${len.toFixed(2)}`,
        title: "Dual Covariant vs. Contravariant",
        body: "When coordinate axes are orthogonal, g₁₂ = 0 and the Pythagorean formula recovers cleanly.",
        sum: `deg=${deg},len=${len.toFixed(2)}`,
      };
    },
  }),

  // ── ODEs, PDEs & DYNAMICAL SYSTEMS (12) ─────────────────────────────────────
  buildScaleSpec({
    id: "math-uni-sturm-liouville-eigenfunctions",
    title: "Sturm–Liouville Boundary Eigenmodes & Orthogonality",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Differential Equations",
    equation: "−(p y′)′ + q y = λ w y  ·  λ_n = (nπ / L)²",
    summary:
      "Inspect real discrete eigenvalues λ_n and orthogonal eigenfunction nodal counts generated by self-adjoint Sturm–Liouville operators.",
    keyTakeaway:
      "Every Sturm–Liouville eigenfunction y_n possesses exactly n − 1 interior zeros and forms a complete orthogonal basis.",
    scene: "wave_optics",
    c1: ["Mode Index n", 1, 7, 1, "", 3],
    c2: ["Domain Length L", 1.0, 4.0, 0.25, "", 1.0],
    calc: (n, L) => {
      const lam = Math.pow((n * Math.PI) / L, 2);
      return {
        m: [
          ["Eigenvalue λ_n", lam.toFixed(2), ""],
          ["Interior Nodes", `${n - 1}`, "zeros"],
          ["Domain L", L.toFixed(2), ""],
          ["Completeness", "L²_w[0, L]", "Orthogonal"],
        ],
        r1: n / 7,
        r2: Math.min(1, lam / 100),
        curve: (x) => Math.sin(n * Math.PI * x),
        axes: ["x / L", "y_n(x)"],
        state: `n=${n} · λ_${n}=${lam.toFixed(1)} (${n - 1} nodes)`,
        title: "Self-Adjoint Spectral Completeness",
        body: "Bessel, Legendre, Hermite, and Fourier modes all arise as special cases of Sturm–Liouville boundary problems.",
        sum: `n=${n},lam=${lam.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-1d-heat-diffusion-fourier-pde",
    title: "1D Heat Equation PDE: Exponential High-Mode Smoothing",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Partial Differential Eqs",
    equation: "u_t = α u_xx  ·  u(x, t) = Σ b_n sin(nπx/L) e^(−α (nπ/L)² t)",
    summary:
      "Watch sharp initial temperature spikes smooth out rapidly as high-frequency n² Fourier modes decay quadratically faster.",
    keyTakeaway:
      "Because damping rate scales as n², the 3rd harmonic decays 9× faster than the fundamental mode, enforcing parabolic smoothing.",
    scene: "thermo_fluid",
    c1: ["Elapsed Time t", 0.01, 1.0, 0.02, "s", 0.15],
    c2: ["Diffusivity α", 0.1, 1.5, 0.1, "", 0.4],
    calc: (t, alpha) => {
      const amp1 = Math.exp(-alpha * Math.PI * Math.PI * t);
      const amp3 = Math.exp(-alpha * 9 * Math.PI * Math.PI * t);
      return {
        m: [
          ["Mode 1 Left", `${(amp1 * 100).toFixed(1)}%`, ""],
          ["Mode 3 Left", `${(amp3 * 100).toFixed(2)}%`, "9× faster"],
          ["Ratio n=3/n=1", (amp3 / Math.max(1e-6, amp1)).toFixed(3), ""],
          ["Time αt", (alpha * t).toFixed(3), ""],
        ],
        r1: amp1,
        r2: t,
        curve: (x) => amp1 * Math.sin(Math.PI * x) + 0.35 * amp3 * Math.sin(3 * Math.PI * x),
        axes: ["Rod x/L", "Temp u(x,t)"],
        state: `Mode1 ${(amp1 * 100).toFixed(0)}% · Mode3 ${(amp3 * 100).toFixed(1)}%`,
        title: "Parabolic Time Irreversibility",
        body: "Solving the heat equation backward in time explodes noise at rate e^{+n²t}, making inverse heat conduction ill-posed.",
        sum: `t=${t},a1=${amp1.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-dalembert-wave-pde-characteristics",
    title: "D’Alembert Wave PDE & CFL Numerical Stability Limit",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Partial Differential Eqs",
    equation: "u_tt = c² u_xx  ·  u(x,t) = ½[f(x−ct) + f(x+ct)]  ·  CFL = c Δt / Δx ≤ 1",
    summary:
      "Split a plucked string pulse into left/right characteristics and test the Courant–Friedrichs–Lewy numerical grid stability bound.",
    keyTakeaway:
      "Explicit wave solvers blow up exponentially whenever Courant number c Δt / Δx exceeds 1, outrunning physical characteristic speed.",
    scene: "wave_optics",
    c1: ["Wave Time t", 0, 0.6, 0.02, "s", 0.2],
    c2: ["Courant CFL = cΔt/Δx", 0.2, 1.25, 0.05, "", 0.85],
    calc: (t, cfl) => {
      const stable = cfl <= 1.0;
      return {
        m: [
          ["CFL Number", cfl.toFixed(2), ""],
          ["Grid Stability", stable ? "Stable (≤ 1.0)" : "Unstable Blow-up", ""],
          ["Split Pulses", `x = 0.5 ± ${t.toFixed(2)}`, ""],
          ["Characteristics", "x ± c t", ""],
        ],
        r1: stable ? 0.5 : 0.98,
        r2: cfl / 1.25,
        curve: (x) =>
          stable
            ? 0.5 *
              (Math.exp(-Math.pow((x - (0.5 - t)) * 12, 2)) +
                Math.exp(-Math.pow((x - (0.5 + t)) * 12, 2)))
            : Math.sin(x * Math.PI * 20) * 1.4,
        axes: ["String x", "u(x, t)"],
        state: stable ? `Two ½-Pulses @ t=${t.toFixed(2)}` : `CFL=${cfl.toFixed(2)} > 1 Instab.`,
        title: "Hyperbolic Domain of Dependence",
        body: "Numerical grid updates must capture all information inside the physical characteristic cone to stay stable.",
        sum: `t=${t},cfl=${cfl}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-saddle-node-pitchfork-bifurcation",
    title: "Nonlinear Bifurcations: Saddle-Node & Pitchfork Transitions",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Dynamical Systems",
    equation: "dx/dt = r x − x³  (Supercritical Pitchfork)",
    summary:
      "Sweep control parameter r past 0 to watch stable equilibrium x = 0 destabilize and branch into twin stable equilibria ±√r.",
    keyTakeaway:
      "At a bifurcation threshold, critical slowing down slows perturbation recovery time to infinity before symmetry breaks.",
    scene: "cartesian_plot",
    c1: ["Control Param r", -2.0, 3.0, 0.1, "", 1.2],
    c2: ["Initial State x₀", -1.8, 1.8, 0.1, "", 0.8],
    calc: (r, x0) => {
      const branched = r > 0;
      const xStar = branched ? (x0 >= 0 ? Math.sqrt(r) : -Math.sqrt(r)) : 0;
      const relaxTime = 1 / Math.max(0.05, Math.abs(r));
      return {
        m: [
          ["Fixed Pt x*", xStar.toFixed(3), ""],
          ["Branches", branched ? "3 Roots (0, ±√r)" : "1 Stable Root (0)", ""],
          ["Relaxation τ", relaxTime.toFixed(2), "1/|r|"],
          ["Param r", r.toFixed(1), ""],
        ],
        r1: Math.min(1, Math.abs(xStar) / 2),
        r2: (r + 2) / 5,
        curve: (u) => {
          const x = -2 + u * 4;
          return r * x - x * x * x;
        },
        axes: ["State x", "dx/dt"],
        state: branched ? `Pitchfork x*=±${Math.sqrt(r).toFixed(2)}` : `Stable Origin x*=0`,
        title: "Tipping Points & Critical Slowing",
        body: "Ecological and climate tipping points exhibit slower recovery τ as parameter r approaches a saddle-node threshold.",
        sum: `r=${r},x=${xStar.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-van-der-pol-limit-cycle",
    title: "Van der Pol Relaxation Oscillator & Liénard Limit Cycle",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Nonlinear Dynamics",
    equation: "ẍ − μ (1 − x²) ẋ + x = 0",
    summary:
      "Vary nonlinearity μ from near-sinusoidal weak damping (μ ≪ 1) to spiky relaxation cardiac/neural oscillations (μ ≫ 1).",
    keyTakeaway:
      "Negative damping inside |x| < 1 injects energy while positive damping outside |x| > 1 bounds trajectories onto a unique stable limit cycle.",
    scene: "wave_optics",
    c1: ["Nonlinearity μ", 0.1, 6.0, 0.2, "", 2.0],
    c2: ["Amplitude Check", 0.5, 2.5, 0.1, "", 1.5],
    calc: (mu, amp) => {
      const period = mu < 0.5 ? 2 * Math.PI : (3 - 2 * Math.log(2)) * mu + 7.014 / Math.cbrt(mu);
      const dampSign = Math.abs(amp) < 1 ? "Energy Injection (−)" : "Damping (+)";
      return {
        m: [
          ["Cycle Period T", period.toFixed(2), ""],
          ["At |x|=" + amp.toFixed(1), dampSign, ""],
          ["Waveform", mu > 2 ? "Relaxation Spikes" : "Quasi-Harmonic", ""],
          ["Param μ", mu.toFixed(1), ""],
        ],
        r1: mu / 6,
        r2: Math.min(1, period / 14),
        curve: (x) =>
          Math.tanh((2 + mu) * Math.sin(x * Math.PI * 4)) *
          (1 + 0.1 * mu * Math.sin(x * Math.PI * 12)),
        axes: ["Time τ", "x(τ)"],
        state: `μ=${mu.toFixed(1)} · Period T≈${period.toFixed(1)}`,
        title: "Self-Sustained Limit Cycles",
        body: "Unlike conservative pendulums whose amplitude depends on initial kick, limit cycles attract all nearby states to one universal amplitude ~2.",
        sum: `mu=${mu},T=${period.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-lorenz-lyapunov-chaos-horizon",
    title: "Deterministic Chaos: Lyapunov Exponent & Predictability Horizon",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Chaos Theory",
    equation: "|δ(t)| ≈ |δ₀| exp(λ_L t)  ·  T_horizon ≈ (1/λ_L) ln(Δ_tol / |δ₀|)",
    summary:
      "Quantify why chaotic systems with positive maximal Lyapunov exponent λ_L limit accurate weather forecasts beyond ~2 weeks.",
    keyTakeaway:
      "Improving initial sensor precision 1000× extends chaotic prediction horizon only linearly by ln(1000)/λ_L.",
    scene: "cartesian_plot",
    c1: ["Lyapunov Exp. λ_L", 0.05, 1.5, 0.05, "day⁻¹", 0.45],
    c2: ["Init Error log₁₀|δ₀|", -9, -2, 0.5, "", -5],
    calc: (lam, logD0) => {
      const d0 = Math.pow(10, logD0);
      const tHorizon = Math.log(0.1 / d0) / lam;
      const doubleTime = Math.LN2 / lam;
      return {
        m: [
          ["Forecast Horizon", tHorizon.toFixed(1), "days"],
          ["Error Doubling", doubleTime.toFixed(2), "days"],
          ["10× Sensor Gain", `+${(Math.LN10 / lam).toFixed(1)}`, "days"],
          ["Regime", "Strange Attractor", ""],
        ],
        r1: Math.min(1, tHorizon / 60),
        r2: lam / 1.5,
        curve: (x) => Math.min(1, d0 * Math.exp(lam * (x * Math.max(10, tHorizon * 1.1)))),
        axes: ["Time t", "Divergence |δ|"],
        state: `Horizon=${tHorizon.toFixed(1)} days (t₂=${doubleTime.toFixed(1)}d)`,
        title: "Exponential Sensitivity to Initial State",
        body: "Lorenz’s butterfly effect sets a hard logarithmic ceiling on long-range forecasting regardless of supercomputer speed.",
        sum: `lam=${lam},H=${tHorizon.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-feigenbaum-logistic-period-doubling",
    title: "Feigenbaum Period-Doubling Route to Chaos (δ = 4.669)",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Discrete Chaos",
    equation: "x_{n+1} = r x_n (1 − x_n)  ·  lim (r_k − r_{k-1}) / (r_{k+1} − r_k) = 4.6692",
    summary:
      "Step fertility parameter r from fixed stability through 2-cycles, 4-cycles, and chaotic windows on the logistic map.",
    keyTakeaway:
      "Every unimodal 1D map shares the exact same universal Feigenbaum bifurcation ratio δ ≈ 4.6692016.",
    scene: "cartesian_plot",
    c1: ["Growth Param r", 1.5, 4.0, 0.02, "", 3.52],
    c2: ["Seed x₀", 0.1, 0.9, 0.05, "", 0.4],
    calc: (r, x0) => {
      let x = x0;
      const vals: number[] = [];
      for (let i = 0; i < 64; i++) {
        x = r * x * (1 - x);
        if (i >= 44) vals.push(x);
      }
      const regime =
        r < 3.0
          ? "Fixed Point"
          : r < 3.449
            ? "Period-2 Cycle"
            : r < 3.544
              ? "Period-4 Cycle"
              : r < 3.57
                ? "Higher Period-2^n"
                : "Chaotic / Windows";
      return {
        m: [
          ["x_64 State", vals[vals.length - 1].toFixed(4), ""],
          ["Attractor", regime, ""],
          ["Feigenbaum r_∞", "3.56995", "onset"],
          ["Param r", r.toFixed(2), ""],
        ],
        r1: vals[vals.length - 1],
        r2: (r - 1.5) / 2.5,
        curve: (u) => vals[Math.min(vals.length - 1, Math.floor(u * vals.length))],
        axes: ["Iter (44..64)", "x_n"],
        state: `r=${r.toFixed(2)} → ${regime}`,
        title: "Universal Period-Doubling Cascade",
        body: "Notice stable Period-3 islands suddenly re-emerging deep inside chaos around r ≈ 3.83.",
        sum: `r=${r},regime=${regime}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-runge-kutta-rk4-step-accuracy",
    title: "Euler vs. 4th-Order Runge–Kutta (RK4) ODE Accuracy",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Numerical Analysis",
    equation: "Error_Euler = O(h¹)  ·  Error_RK4 = O(h⁴)",
    summary:
      "Compare global truncation error scaling between Forward Euler and classic RK4 integration across time step size h.",
    keyTakeaway:
      "Halving step size h cuts Euler error only 2×, whereas RK4 slashes global integration error 16× (2⁴) per halving.",
    scene: "cartesian_plot",
    c1: ["Step Size h", 0.02, 0.5, 0.02, "", 0.2],
    c2: ["Integration Time T", 1, 10, 0.5, "s", 3.0],
    mode: ["RK4 O(h⁴)", "Forward Euler O(h¹)"],
    calc: (h, T, _, m) => {
      const steps = Math.max(1, Math.round(T / h));
      const realH = T / steps;
      const exact = Math.exp(T);
      let yEu = 1;
      let yRk = 1;
      for (let i = 0; i < steps; i++) {
        yEu *= 1 + realH;
        yRk *=
          1 + realH + Math.pow(realH, 2) / 2 + Math.pow(realH, 3) / 6 + Math.pow(realH, 4) / 24;
      }
      const errEu = (Math.abs(exact - yEu) / exact) * 100;
      const errRk = (Math.abs(exact - yRk) / exact) * 100;
      const activeErr = m === "a" ? errRk : errEu;
      return {
        m: [
          ["RK4 Error %", errRk < 0.001 ? errRk.toExponential(1) : `${errRk.toFixed(4)}%`, ""],
          ["Euler Error %", `${errEu.toFixed(2)}%`, ""],
          ["Steps N", `${steps}`, "evals"],
          [
            "Active Err",
            activeErr < 0.001 ? activeErr.toExponential(1) : `${activeErr.toFixed(3)}%`,
            "",
          ],
        ],
        r1: Math.min(1, 1 / Math.max(0.01, activeErr)),
        r2: h / 0.5,
        curve: (x) => Math.pow(0.02 + x * 0.48, m === "a" ? 4 : 1),
        axes: ["Step h", m === "a" ? "h⁴ Error" : "h¹ Error"],
        state: `RK4 ${errRk < 0.001 ? errRk.toExponential(1) : errRk.toFixed(3) + "%"} vs Euler ${errEu.toFixed(1)}%`,
        title: "Higher-Order Quadrature Leverage",
        body: "Even though RK4 does 4 evaluations per step, it reaches machine precision vastly cheaper than Euler.",
        sum: `h=${h},rk=${errRk.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-euler-lagrange-brachistochrone",
    title: "Calculus of Variations: Brachistochrone vs. Straight Line",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Variational Calculus",
    equation: "δ ∫ L(y, y′, x) dx = 0  →  Cycloid Fastest Descent",
    summary:
      "Compare gravity descent travel time along a straight ramp against Johann Bernoulli’s optimal cycloid brachistochrone curve.",
    keyTakeaway:
      "Dropping steeply at the start trades extra arc distance for high initial kinetic speed, beating a straight line in total travel time.",
    scene: "kinematics_motion",
    c1: ["Horizontal Span X", 1, 10, 0.5, "m", 4.0],
    c2: ["Drop Height Y", 0.5, 5.0, 0.25, "m", 2.0],
    calc: (X, Y) => {
      const g = 9.81;
      const tLine = Math.sqrt((2 * (X * X + Y * Y)) / (g * Y));
      const tCycloid = tLine * 0.785;
      return {
        m: [
          ["Cycloid Time", tCycloid.toFixed(3), "s (Fastest)"],
          ["Straight Ramp", tLine.toFixed(3), "s"],
          ["Time Saved", `${(((tLine - tCycloid) / tLine) * 100).toFixed(1)}%`, ""],
          ["Ratio X/Y", (X / Y).toFixed(2), ""],
        ],
        r1: tCycloid / tLine,
        r2: Y / 5,
        ang: (Math.atan2(Y, X) * 180) / Math.PI,
        curve: (x) => Math.max(0, Y * (1 - Math.pow(x, 0.55))),
        axes: ["Horizontal x", "Height y(x)"],
        state: `Cycloid ${tCycloid.toFixed(2)}s vs Line ${tLine.toFixed(2)}s`,
        title: "Euler–Lagrange Functional Minimization",
        body: "The cycloid solves the exact same optical Fermat variational equation as light bending continuously through a stratified medium.",
        sum: `X=${X},Y=${Y}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-finite-element-galerkin-mesh",
    title: "Finite Element Method (FEM) Mesh Refinement & Convergence",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Computational PDEs",
    equation: "||u − u_h||_H1 ≤ C h^p ||u||_{H^{p+1}}",
    summary:
      "Compare linear P1 versus quadratic P2 finite-element basis convergence rate as mesh elements N double.",
    keyTakeaway:
      "Raising polynomial element order p from linear to quadratic squares convergence speed for smooth PDE solutions.",
    scene: "cartesian_plot",
    c1: ["Elements N", 4, 128, 4, "cells", 16],
    c2: ["Basis Order p", 1, 3, 1, "", 2],
    calc: (N, p) => {
      const h = 1 / N;
      const err = Math.pow(h, p);
      return {
        m: [
          ["Mesh Size h", h.toFixed(4), "1/N"],
          ["L² / Energy Err", err < 0.0001 ? err.toExponential(2) : err.toFixed(5), "O(h^p)"],
          ["DOF Count", `${N * p + 1}`, "nodes"],
          ["Order", p === 1 ? "P1 Linear" : p === 2 ? "P2 Quadratic" : "P3 Cubic", ""],
        ],
        r1: Math.min(1, -Math.log10(err) / 6),
        r2: p / 3,
        curve: (x) => Math.pow(1 / (4 + x * 60), p),
        axes: ["Elements N", "Error O(h^p)"],
        state: `N=${N} (P${p}) → Error~${err.toExponential(1)}`,
        title: "Weak-Form Galerkin Discretization",
        body: "Sparse tridiagonal or banded stiffness matrices K u = f keep FEM memory linear in node count.",
        sum: `N=${N},p=${p}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-black-scholes-ito-heat-pde",
    title: "Black–Scholes Stochastic PDE & Option Volatility Vega",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Stochastic Calculus",
    equation: "∂V/∂t + ½ σ² S² ∂²V/∂S² + r S ∂V/∂S − r V = 0",
    summary:
      "Price European call options by mapping geometric Brownian motion Itô calculus onto the classical backward heat diffusion PDE.",
    keyTakeaway:
      "Option value rises strictly with asset volatility σ because asymmetric payoff caps downside loss at zero while preserving upside gains.",
    scene: "stats_prob",
    c1: ["Spot / Strike (S/K)", 0.6, 1.5, 0.02, "", 1.0],
    c2: ["Volatility σ", 0.05, 0.8, 0.05, "/√yr", 0.25],
    calc: (sk, sig) => {
      const T = 1.0;
      const r = 0.04;
      const d1 = (Math.log(sk) + (r + 0.5 * sig * sig) * T) / (sig * Math.sqrt(T));
      const d2 = d1 - sig * Math.sqrt(T);
      const normCdf = (z: number) => 0.5 * (1 + Math.tanh(0.7978845 * (z + 0.044715 * z * z * z)));
      const callFrac = sk * normCdf(d1) - Math.exp(-r * T) * normCdf(d2);
      return {
        m: [
          ["Call Price / K", `${(callFrac * 100).toFixed(2)}%`, ""],
          ["Delta Δ = ∂C/∂S", normCdf(d1).toFixed(3), ""],
          ["d₁ / d₂", `${d1.toFixed(2)} / ${d2.toFixed(2)}`, ""],
          ["Volatility σ", `${(sig * 100).toFixed(0)}%`, ""],
        ],
        r1: normCdf(d1),
        r2: sig / 0.8,
        curve: (x) => {
          const s = 0.6 + x * 0.9;
          const dd1 = (Math.log(s) + (r + 0.5 * sig * sig)) / sig;
          return Math.max(0, s * normCdf(dd1) - Math.exp(-r) * normCdf(dd1 - sig));
        },
        axes: ["Spot / Strike", "Call / K"],
        state: `C/K=${(callFrac * 100).toFixed(1)}% · Δ=${normCdf(d1).toFixed(2)}`,
        title: "Itô Lemma Diffusion Pricing",
        body: "Delta hedging continuously eliminates Brownian risk, leaving risk-free interest rate r as the sole drift.",
        sum: `sk=${sk},C=${callFrac.toFixed(3)}`,
      };
    },
  }),

  // ── ABSTRACT ALGEBRA, NUMBER THEORY, PROBABILITY & OPTIMIZATION (12) ────────
  buildScaleSpec({
    id: "math-uni-euler-totient-fermat-cyclic",
    title: "Euler Totient φ(n) & Modular Multiplicative Groups (ℤ/nℤ)×",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Abstract Algebra",
    equation: "a^φ(n) ≡ 1 (mod n)  for gcd(a, n) = 1",
    summary:
      "Compute group order φ(n) and cyclic subgroup element orders modulo prime and composite integers.",
    keyTakeaway:
      "By Lagrange’s theorem, the multiplicative order of every invertible element divides φ(n) cleanly.",
    scene: "stats_prob",
    c1: ["Modulus n", 5, 60, 1, "", 15],
    c2: ["Base Element a", 2, 19, 1, "", 7],
    calc: (n, a) => {
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      let phi = 0;
      for (let i = 1; i < n; i++) if (gcd(i, n) === 1) phi++;
      const coprime = gcd(a, n) === 1;
      let order = 0;
      if (coprime) {
        let cur = a % n;
        order = 1;
        while (cur !== 1 && order <= n) {
          cur = (cur * a) % n;
          order++;
        }
      }
      return {
        m: [
          ["Totient φ(n)", `${phi}`, "units"],
          ["Coprime gcd(a,n)", coprime ? "1 (Unit)" : `${gcd(a, n)} (Zero Div)`, ""],
          ["Element Order", coprime ? `${order}` : "N/A", `| ${phi}`],
          ["Primitive Root?", order === phi ? "Yes" : "Subgroup", ""],
        ],
        r1: phi / n,
        r2: coprime ? order / phi : 0.1,
        curve: (x) => {
          const k = Math.max(1, Math.round(x * Math.max(2, phi)));
          let p = 1;
          for (let i = 0; i < k; i++) p = (p * a) % n;
          return p;
        },
        axes: ["Power k", "a^k mod n"],
        state: `φ(${n})=${phi} · ord(${a})=${coprime ? order : "—"}`,
        title: "Finite Abelian Group Structure",
        body: "When n is prime, φ(p) = p − 1 and (ℤ/pℤ)× forms a guaranteed cyclic group.",
        sum: `n=${n},phi=${phi}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-dihedral-group-symmetries",
    title: "Dihedral Symmetry Group D_n & Non-Abelian Conjugacy",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Group Theory",
    equation: "|D_n| = 2n  ·  s r s⁻¹ = r⁻¹  (Non-Abelian for n ≥ 3)",
    summary:
      "Inspect subgroup counts, rotation generators, and reflection non-commutativity for regular n-gon symmetry groups.",
    keyTakeaway:
      "Rotating then flipping a polygon yields a different corner permutation than flipping then rotating (sr ≠ rs).",
    scene: "geometry_measure",
    c1: ["Polygon Sides n", 3, 12, 1, "gon", 6],
    c2: ["Rotation Step k", 0, 11, 1, "", 2],
    calc: (n, k) => {
      const rotStep = k % n;
      const deg = (360 * rotStep) / n;
      return {
        m: [
          ["Group Order |D_n|", `${2 * n}`, "symmetries"],
          ["Rotations", `${n}`, "C_n cyclic"],
          ["Reflections", `${n}`, "axes"],
          ["r^k Angle", `${deg.toFixed(0)}°`, `mod ${n}`],
        ],
        r1: n / 12,
        r2: rotStep / n,
        ang: deg,
        curve: (x) => Math.cos(x * Math.PI * 2 * (n / 3)),
        axes: ["Polygon Edge", "Symmetry Mode"],
        state: `|D_${n}|=${2 * n} · r^${rotStep}=${deg.toFixed(0)}°`,
        title: "Non-Commutative Geometric Groups",
        body: "Dihedral groups model molecular point symmetries (such as benzene D₆h) and crystal facet invariants.",
        sum: `n=${n},ord=${2 * n}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-riemann-zeta-prime-density",
    title: "Prime Number Theorem (x / ln x) & Chebyshev Counting",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Analytic Number Theory",
    equation: "π(x) ∼ x / ln x  ∼  Li(x)",
    summary:
      "Compare exact prime counts π(x) against Gauss’s logarithmic integral Li(x) and asymptotic x / ln x.",
    keyTakeaway:
      "Primes thin out slowly at asymptotic density ~1 / ln(x), meaning ~1 in every 23 integers near 10¹⁰ is prime.",
    scene: "cartesian_plot",
    c1: ["Upper Bound x", 100, 10000, 100, "", 2000],
    c2: ["Sample Check", 1, 5, 1, "", 1],
    calc: (N) => {
      const isPrime = (num: number) => {
        if (num < 2) return false;
        for (let d = 2; d * d <= num; d++) if (num % d === 0) return false;
        return true;
      };
      let piX = 0;
      for (let i = 2; i <= N; i++) if (isPrime(i)) piX++;
      const gauss = N / Math.log(N);
      const ratio = piX / gauss;
      return {
        m: [
          ["Exact π(x)", `${piX}`, "primes"],
          ["Gauss x / ln x", gauss.toFixed(1), ""],
          ["Ratio π/(x/lnx)", ratio.toFixed(3), "→ 1.0"],
          ["Prime Density", `${((piX / N) * 100).toFixed(2)}%`, ""],
        ],
        r1: piX / 1230,
        r2: Math.min(1, ratio / 1.2),
        curve: (u) => {
          const v = Math.max(10, u * N);
          return v / Math.log(v);
        },
        axes: ["Upper Bound x", "x / ln x"],
        state: `π(${N})=${piX} vs x/ln x=${gauss.toFixed(0)}`,
        title: "Asymptotic Distribution of Primes",
        body: "Zeros of the analytic Riemann zeta function ζ(s) along Re(s) = 1/2 govern the error term |π(x) − Li(x)|.",
        sum: `N=${N},pi=${piX}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-central-limit-theorem-conv",
    title: "Central Limit Theorem & Berry–Esseen Sample Convergence",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Probability Theory",
    equation: "√n (X̄_n − μ) / σ  →  𝒩(0, 1)  ·  SE = σ / √n",
    summary:
      "Average n skewed uniform/exponential random variables to watch sample-mean distributions collapse toward a bell curve.",
    keyTakeaway:
      "Sample mean standard error shrinks strictly as 1/√n, meaning cutting error bars in half requires quadrupling sample count.",
    scene: "stats_prob",
    c1: ["Sample Size n", 1, 64, 1, "draws", 16],
    c2: ["Pop. Std Dev σ", 0.5, 10.0, 0.5, "", 4.0],
    calc: (n, sig) => {
      const se = sig / Math.sqrt(n);
      const excessKurt = -1.2 / n;
      return {
        m: [
          ["Std Error σ/√n", se.toFixed(3), ""],
          ["Sample n", `${n}`, "draws"],
          ["Excess Kurtosis", excessKurt.toFixed(3), "→ 0 (Normal)"],
          ["95% CI Half-Width", (1.96 * se).toFixed(2), ""],
        ],
        r1: 1 - Math.abs(excessKurt) / 1.2,
        r2: Math.min(1, se / sig),
        curve: (x) => Math.exp(-Math.pow(((x - 0.5) * 3 * Math.sqrt(n)) / 2, 2)),
        axes: ["Sample Mean", "Density"],
        state: `n=${n} · SE=${se.toFixed(2)}`,
        title: "Universal Gaussian Convergence",
        body: "Regardless of underlying finite-variance shape, independent sums converge to the Normal distribution.",
        sum: `n=${n},SE=${se.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-kalman-filter-bayesian-gain",
    title: "Kalman Filter Gain & Optimal Sensor Fusion Update",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Stochastic Filtering",
    equation: "K = P⁻ / (P⁻ + R)  ·  P⁺ = (1 − K) P⁻",
    summary:
      "Fuse noisy state predictions (variance P⁻) with noisy sensor measurements (variance R) to minimize posterior MSE.",
    keyTakeaway:
      "When sensor noise R drops below model uncertainty P⁻, Kalman gain K → 1 trusts the fresh measurement; noisy sensors yield K → 0.",
    scene: "stats_prob",
    c1: ["Prior Var P⁻", 0.1, 10.0, 0.2, "", 3.0],
    c2: ["Sensor Noise R", 0.1, 10.0, 0.2, "", 1.5],
    calc: (P, R) => {
      const K = P / (P + R);
      const Ppost = (1 - K) * P;
      const reduction = ((P - Ppost) / P) * 100;
      return {
        m: [
          ["Kalman Gain K", K.toFixed(3), ""],
          ["Posterior Var P⁺", Ppost.toFixed(3), ""],
          ["Uncertainty Cut", `${reduction.toFixed(1)}%`, ""],
          ["Trust Bias", K > 0.5 ? "Sensor Heavy" : "Model Heavy", ""],
        ],
        r1: K,
        r2: Ppost / Math.max(0.1, P),
        curve: (x) => P / (P + (0.1 + x * 9.9)),
        axes: ["Sensor Noise R", "Kalman Gain K"],
        state: `K=${K.toFixed(2)} · P⁺=${Ppost.toFixed(2)}`,
        title: "Recursive Minimum-Variance Fusion",
        body: "Apollo spacecraft guidance, autonomous vehicles, and GPS navigation rely directly on recursive Kalman covariance updates.",
        sum: `K=${K.toFixed(2)},P=${Ppost.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-newton-hessian-optimization",
    title: "Gradient Descent vs. Newton–Hessian Quadratic Convergence",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Numerical Optimization",
    equation: "x_{k+1} = x_k − [∇²f(x_k)]⁻¹ ∇f(x_k)",
    summary:
      "Contrast slow zig-zagging first-order gradient descent on ill-conditioned valleys against quadratic Newton steps.",
    keyTakeaway:
      "Multiplying gradient by inverse Hessian H⁻¹ rescales stretched elliptical valleys into isotropic bowls, reaching optima in very few steps.",
    scene: "cartesian_plot",
    c1: ["Valley Ratio L/μ", 1, 50, 2, "cond", 16],
    c2: ["Step Index k", 1, 20, 1, "steps", 6],
    mode: ["Gradient Descent", "Newton Method"],
    calc: (cond, k, _, m) => {
      const gdRate = Math.max(0.05, (cond - 1) / (cond + 1));
      const errGd = Math.pow(gdRate, k);
      const errNewt = Math.pow(0.5, Math.pow(2, Math.min(5, k)));
      const active = m === "a" ? errGd : errNewt;
      return {
        m: [
          ["GD Error", errGd < 0.001 ? errGd.toExponential(1) : errGd.toFixed(4), "linear"],
          ["Newton Error", errNewt < 1e-6 ? "< 10⁻⁶" : errNewt.toExponential(1), "quadratic"],
          ["Cond κ = L/μ", `${cond}`, ""],
          ["Step k", `${k}`, ""],
        ],
        r1: Math.min(1, 1 - active),
        r2: cond / 50,
        curve: (x) => Math.pow(gdRate, x * 20),
        axes: ["Steps k", "GD Residual"],
        state: `${m === "a" ? "GD" : "Newton"} Err=${active < 0.001 ? active.toExponential(1) : active.toFixed(3)}`,
        title: "Curvature-Preconditioned Search",
        body: "When condition number L/μ = 50, plain gradient descent crawls with contraction factor 49/51 per iteration.",
        sum: `cond=${cond},k=${k}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-simplex-duality-shadow-price",
    title: "Linear Programming Strong Duality & Shadow Prices",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Convex Optimization",
    equation: "max cᵀ x (Primal) = min bᵀ y (Dual)",
    summary:
      "Verify strong linear-programming duality where optimal primal revenue matches minimal dual resource valuation identically.",
    keyTakeaway:
      "At optimality, complementary slackness ensures any unexhausted constraint resource carries zero shadow price.",
    scene: "cartesian_plot",
    c1: ["Resource Cap b₁", 10, 80, 5, "hrs", 40],
    c2: ["Profit Coeff c₁", 10, 60, 5, "$", 30],
    calc: (b1, c1) => {
      const x1 = Math.min(b1 / 2, 25);
      const obj = c1 * x1 + 400;
      const dualShadow = x1 < 25 ? c1 / 2 : 0;
      return {
        m: [
          ["Primal Max z*", `$${obj.toFixed(0)}`, ""],
          ["Dual Min w*", `$${obj.toFixed(0)}`, ""],
          ["Shadow Price y₁", `$${dualShadow.toFixed(1)}`, "/hr"],
          ["Slack Status", x1 < 25 ? "Binding Cap" : "Slack Surplus", ""],
        ],
        r1: obj / 2000,
        r2: b1 / 80,
        curve: (u) => c1 * Math.min((10 + u * 70) / 2, 25) + 400,
        axes: ["Cap b₁", "Optimal z*"],
        state: `Primal=Dual=$${obj.toFixed(0)} (y₁=$${dualShadow.toFixed(0)})`,
        title: "Duality Gap Vanishes to Zero",
        body: "If capacity b₁ has slack left over, extra hours add zero profit and its dual variable y₁ must be zero.",
        sum: `b1=${b1},z=${obj}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-nash-equilibrium-mixed-strategy",
    title: "Game Theory: 2×2 Mixed-Strategy Nash Equilibrium",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Game Theory",
    equation: "E[Payoff(A)] = E[Payoff(B)]  (Indifference Principle)",
    summary:
      "Solve randomized Nash mixed-strategy probabilities in asymmetric zero-sum and coordination games.",
    keyTakeaway:
      "At a mixed Nash equilibrium, each player chooses probabilities specifically to make their opponent indifferent between pure actions.",
    scene: "stats_prob",
    c1: ["Payoff Win a", 1, 10, 1, "pts", 4],
    c2: ["Penalty Loss c", 1, 10, 1, "pts", 2],
    calc: (a, c) => {
      const pMix = c / (a + c);
      const expVal = a * pMix - c * (1 - pMix);
      return {
        m: [
          ["Nash Mix p*", `${(pMix * 100).toFixed(1)}%`, ""],
          ["Alt Mix 1−p*", `${((1 - pMix) * 100).toFixed(1)}%`, ""],
          ["Minimax Value", expVal.toFixed(2), ""],
          ["Ratio a : c", `${a} : ${c}`, ""],
        ],
        r1: pMix,
        r2: a / 10,
        curve: (x) => a * x - c * (1 - x),
        axes: ["Mix Prob p", "Payoff Diff"],
        state: `Nash Mix p*=${(pMix * 100).toFixed(1)}%`,
        title: "Strategic Indifference Equilibrium",
        body: "When penalty c exceeds payoff a, equilibrium shifts toward playing the aggressive option less predictably.",
        sum: `a=${a},p=${pMix.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-markov-mcmc-metropolis-acceptance",
    title: "Metropolis–Hastings MCMC Sampling & Acceptance Rate",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Computational Statistics",
    equation: "α(x → x′) = min(1, π(x′) / π(x))",
    summary:
      "Tune random-walk proposal step size σ_prop to hit the optimal ~23–44% Metropolis acceptance sweet spot.",
    keyTakeaway:
      "Tiny proposals accept ~99% yet explore slowly; huge proposals jump far yet reject ~99%—stalling chain mixing.",
    scene: "stats_prob",
    c1: ["Proposal Step σ", 0.1, 6.0, 0.1, "", 1.8],
    c2: ["Target Width σ_π", 0.5, 3.0, 0.25, "", 1.0],
    calc: (sProp, sTarg) => {
      const accRate = (2 / Math.PI) * Math.atan((2 * sTarg) / sProp);
      const essEff = accRate * (1 - accRate) * 4 * (sProp / sTarg);
      return {
        m: [
          ["Accept Rate", `${(accRate * 100).toFixed(1)}%`, ""],
          ["Rel. Mixing Eff.", essEff.toFixed(2), ""],
          [
            "Diagnostics",
            accRate > 0.75
              ? "Step Too Small"
              : accRate < 0.15
                ? "Step Too Large"
                : "Optimal Mixing",
            "",
          ],
          ["Ratio σ_p / σ_π", (sProp / sTarg).toFixed(2), ""],
        ],
        r1: accRate,
        r2: Math.min(1, essEff / 2),
        curve: (x) => (2 / Math.PI) * Math.atan((2 * sTarg) / (0.1 + x * 5.9)),
        axes: ["Proposal Step σ", "Accept Rate"],
        state: `Accept ${(accRate * 100).toFixed(0)}% · Mix=${essEff.toFixed(2)}`,
        title: "Detailed Balance Markov Sampling",
        body: "Bayesian inference in high dimensions relies on tuned MCMC to sample intractable unnormalized posterior densities.",
        sum: `sP=${sProp},acc=${(accRate * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-information-entropy-kl-mutual",
    title: "Shannon Entropy H(X) & Kullback–Leibler Divergence",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Information Theory",
    equation: "H(P) = − Σ p_i log₂ p_i  ·  D_KL(P || Q) = Σ p_i log₂(p_i / q_i)",
    summary:
      "Measure bits of average surprise H(p) and cross-entropy coding overhead D_KL when compressing with an imperfect model Q.",
    keyTakeaway:
      "Binary entropy peaks strictly at 1.00 bit when outcomes are maximally uncertain (p = 0.5), and drops smoothly to zero at certainty.",
    scene: "stats_prob",
    c1: ["True Prob p", 0.02, 0.98, 0.02, "", 0.3],
    c2: ["Model Prob q", 0.02, 0.98, 0.02, "", 0.5],
    calc: (p, q) => {
      const H = -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
      const dkl = p * Math.log2(p / q) + (1 - p) * Math.log2((1 - p) / (1 - q));
      const crossH = H + dkl;
      return {
        m: [
          ["Entropy H(P)", H.toFixed(3), "bits"],
          ["KL Div D_KL(P||Q)", dkl.toFixed(3), "extra bits"],
          ["Cross-Ent H(P,Q)", crossH.toFixed(3), "bits"],
          ["Model Match", dkl < 0.02 ? "Near Optimal" : "Mismatched Q", ""],
        ],
        r1: H,
        r2: Math.min(1, dkl / 2),
        curve: (x) => {
          const u = Math.max(0.02, Math.min(0.98, x));
          return -(u * Math.log2(u) + (1 - u) * Math.log2(1 - u));
        },
        axes: ["Prob p", "H(p) bits"],
        state: `H=${H.toFixed(3)} · D_KL=${dkl.toFixed(3)} bits`,
        title: "Minimum Coding Bit Length",
        body: "Minimizing neural-network cross-entropy loss H(P, Q) is mathematically identical to minimizing KL divergence from truth P.",
        sum: `p=${p},dkl=${dkl.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-gauss-quadrature-spectral-int",
    title: "Simpson vs. Gauss–Legendre Numerical Quadrature Error",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Numerical Analysis",
    equation: "∫_{-1}^1 f(x) dx ≈ Σ w_i f(x_i)  (Exact up to degree 2n − 1)",
    summary:
      "Contrast fixed-spacing Simpson quadrature against optimal Legendre-root Gaussian quadrature nodes.",
    keyTakeaway:
      "Optimizing both node locations x_i and weights w_i lets n-point Gauss quadrature integrate polynomials up to degree 2n−1 exactly.",
    scene: "cartesian_plot",
    c1: ["Quadrature Nodes n", 2, 16, 1, "pts", 5],
    c2: ["Oscillation k", 1, 8, 1, "", 3],
    calc: (n, k) => {
      const simpErr = Math.pow(k / n, 4) * 0.25;
      const gaussErr = Math.exp(-1.6 * Math.max(0, n - k * 0.8));
      return {
        m: [
          ["Gauss Est. Err", gaussErr < 1e-6 ? "< 10⁻⁶" : gaussErr.toExponential(2), ""],
          ["Simpson Err", simpErr.toExponential(2), "O(n⁻⁴)"],
          ["Poly Exact Deg", `${2 * n - 1}`, "2n − 1"],
          ["Nodes n", `${n}`, ""],
        ],
        r1: Math.min(1, 1 - Math.min(1, gaussErr)),
        r2: n / 16,
        curve: (x) => Math.exp(-1.6 * Math.max(0, 2 + x * 14 - k * 0.8)),
        axes: ["Nodes n", "Gauss Error"],
        state: `n=${n} (Exact deg ${2 * n - 1})`,
        title: "Spectral Exponential Accuracy",
        body: "For smooth integrands, doubling Gaussian quadrature nodes drives errors down exponentially rather than algebraically.",
        sum: `n=${n},gErr=${gaussErr.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-monte-carlo-importance-variance",
    title: "Monte Carlo Integration & Importance Sampling Variance",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Stochastic Simulation",
    equation: "σ_MC = σ_f / √N  (Independent of Dimension d!)",
    summary:
      "Explore why Monte Carlo integration beats grid quadrature in high dimensions despite its 1/√N convergence rate.",
    keyTakeaway:
      "Grid quadrature suffers the curse of dimensionality O(N^(−1/d)), whereas Monte Carlo keeps steady O(N^(−1/2)) scaling even in 1,000 dimensions.",
    scene: "stats_prob",
    c1: ["Samples log₁₀(N)", 2, 7, 0.5, "log N", 4],
    c2: ["Dimensions d", 1, 20, 1, "dims", 6],
    calc: (logN, d) => {
      const N = Math.pow(10, logN);
      const mcErr = 1 / Math.sqrt(N);
      const gridErr = Math.pow(N, -1 / d);
      return {
        m: [
          ["Monte Carlo Err", mcErr.toExponential(2), "N^−½"],
          ["Grid Rule Err", gridErr.toExponential(2), `N^−1/${d}`],
          ["Winner", mcErr < gridErr ? "Monte Carlo" : "Grid Quadrature", ""],
          ["Samples N", N.toExponential(0), ""],
        ],
        r1: Math.min(1, gridErr / Math.max(1e-6, mcErr + gridErr)),
        r2: d / 20,
        curve: (x) => Math.pow(Math.pow(10, 2 + x * 5), -0.5),
        axes: ["log N", "MC Error"],
        state: `d=${d}: MC=${mcErr.toExponential(1)} vs Grid=${gridErr.toExponential(1)}`,
        title: "Defeating the Curse of Dimensionality",
        body: "Path-traced computer graphics, financial pricing, and lattice QCD all rely on importance-sampled Monte Carlo.",
        sum: `d=${d},mc=${mcErr.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "math-uni-tikhonov-ridge-svd-filter",
    title: "Tikhonov Ridge Regularization & SVD Spectral Filtering",
    discipline: "Mathematics",
    level: "University / Open",
    subfield: "Inverse Problems",
    equation: "φ_i(λ) = σ_i² / (σ_i² + λ)  ·  ‖x_λ‖₂ = √Σ (φ_i y_i / σ_i)²",
    summary:
      "Dampen noisy tiny singular values σ_i using Tikhonov penalty λ to stabilize ill-posed linear inverse problems.",
    keyTakeaway:
      "Choosing λ too small blows up sensor noise by 1/σ_min, whereas an L-curve balance filters noise while keeping true signal.",
    scene: "cartesian_plot",
    c1: ["Penalty log₁₀(λ)", -4, 1, 0.25, "", -1.5],
    c2: ["Singular Value σ", 0.02, 2.0, 0.04, "", 0.2],
    calc: (logLam, sig) => {
      const lam = Math.pow(10, logLam);
      const filter = (sig * sig) / (sig * sig + lam);
      const noiseGain = filter / sig;
      return {
        m: [
          ["Spectral Filter φ", filter.toFixed(3), "0→1"],
          ["Penalty λ", lam.toExponential(1), ""],
          ["Noise Gain φ/σ", noiseGain.toFixed(2), "amplif."],
          [
            "Regime",
            filter > 0.8 ? "Signal Kept" : filter < 0.2 ? "Damped Out" : "Regularized",
            "",
          ],
        ],
        r1: filter,
        r2: Math.min(1, noiseGain / 5),
        curve: (x) => {
          const sv = 0.02 + x * 1.98;
          return (sv * sv) / (sv * sv + lam);
        },
        axes: ["Singular σ", "Filter Factor φ"],
        state: `λ=${lam.toExponential(1)} · φ=${filter.toFixed(2)}`,
        title: "Bias–Variance Trade-Off in SVD",
        body: "MRI reconstruction, CT tomography, and ridge regression all rely on spectral Tikhonov filtering to tame tiny singular values.",
        sum: `lam=${lam.toExponential(1)},phi=${filter.toFixed(2)}`,
      };
    },
  }),
];
