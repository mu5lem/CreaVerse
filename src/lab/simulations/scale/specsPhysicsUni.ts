import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const PHYSICS_SCALE_UNI: ScaleLabSpec[] = [
  // ── CLASSICAL, LAGRANGIAN & FLUID MECHANICS (12) ───────────────────────────
  buildScaleSpec({
    id: "phy-uni-lagrangian-double-pendulum",
    title: "Lagrangian Mechanics & Generalized Coordinates",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Analytical Mechanics",
    equation: "L = T − V  ·  d/dt(∂L/∂q̇) − ∂L/∂q = 0",
    summary:
      "Compare kinetic and potential energy exchange across generalized angular coordinates in a coupled oscillator.",
    keyTakeaway:
      "Euler–Lagrange equations derive equations of motion cleanly from scalar energies without constraint forces.",
    scene: "kinematics_motion",
    c1: ["Angle Amplitude θ₀", 5, 85, 5, "deg", 35],
    c2: ["Length Ratio L₂/L₁", 0.2, 2.0, 0.1, "×", 1.0],
    calc: (ang, ratio) => {
      const rad = (ang * Math.PI) / 180;
      const vNorm = Math.sqrt(2 * (1 - Math.cos(rad)));
      const omega1 = 3.13;
      const omega2 = omega1 / Math.sqrt(ratio);
      return {
        m: [
          ["ω₁ Mode", omega1.toFixed(2), "rad/s"],
          ["ω₂ Mode", omega2.toFixed(2), "rad/s"],
          ["Peak Speed √(2gh)", vNorm.toFixed(3), "√(gL)"],
          ["Lagrangian Ratio", (1 - Math.cos(rad)).toFixed(3), "mgL"],
        ],
        r1: ang / 85,
        r2: ratio / 2.0,
        ang,
        curve: (x) => Math.cos(x * Math.PI * 2 * (1 + ratio * 0.5)) * (ang / 85),
        axes: ["Time τ", "q(τ)"],
        state: `θ₀=${ang}° · L₂/L₁=${ratio.toFixed(1)}`,
        title: "Action & Generalized Energy",
        body: "When L₂ approaches L₁, normal modes split symmetrically and exchange energy via beating.",
        sum: `theta=${ang},ratio=${ratio}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-hamiltonian-phase-portrait",
    title: "Hamiltonian Phase Space & Liouville Flow",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Analytical Mechanics",
    equation: "q̇ = ∂H/∂p  ·  ṗ = −∂H/∂q",
    summary:
      "Explore canonical (q, p) phase trajectories of an anharmonic oscillator and verify phase-volume conservation.",
    keyTakeaway:
      "Liouville’s theorem guarantees that conservative Hamiltonian flows preserve phase-space area over time.",
    scene: "energy_orbital",
    c1: ["Total Energy H", 0.2, 5.0, 0.2, "J", 1.8],
    c2: ["Anharmonicity β", 0, 1.5, 0.1, "J/m⁴", 0.4],
    calc: (H, beta) => {
      const pMax = Math.sqrt(2 * H);
      const qMax =
        beta > 0
          ? Math.sqrt((-1 + Math.sqrt(1 + 4 * beta * H)) / Math.max(0.001, 2 * beta))
          : Math.sqrt(2 * H);
      const area = Math.PI * pMax * qMax;
      return {
        m: [
          ["p_max", pMax.toFixed(2), "kg·m/s"],
          ["q_max", qMax.toFixed(2), "m"],
          ["Phase Area ∮p dq", area.toFixed(2), "J·s"],
          ["Invariant dA/dt", "0.000", "Liouville"],
        ],
        r1: H / 5,
        r2: beta / 1.5,
        curve: (x) => Math.sqrt(Math.max(0, 1 - Math.pow(2 * x - 1, 2) * (1 + beta * 0.4))) * pMax,
        axes: ["Coord q", "Momentum p"],
        state: `H=${H.toFixed(1)} J · ∮p dq=${area.toFixed(1)}`,
        title: "Canonical Invariance",
        body: "Closed phase loops deform under anharmonicity β, yet the enclosed symplectic area stays conserved.",
        sum: `H=${H},beta=${beta}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-coriolis-rotating-frame",
    title: "Coriolis & Centrifugal Forces in Rotating Frames",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Classical Mechanics",
    equation: "F_eff = −2m(ω × v) − m ω × (ω × r)",
    summary:
      "Quantify lateral Coriolis deflection and outward centrifugal acceleration on moving objects over a rotating sphere.",
    keyTakeaway:
      "Coriolis acceleration scales linearly with both rotation rate ω and object speed v, peaking at the poles.",
    scene: "orbital_gravity",
    c1: ["Speed v", 10, 300, 10, "m/s", 120],
    c2: ["Latitude φ", 0, 90, 5, "deg", 45],
    calc: (v, lat) => {
      const omega = 7.292e-5;
      const sinLat = Math.sin((lat * Math.PI) / 180);
      const aCor = 2 * omega * v * sinLat;
      const R_earth = 6.371e6;
      const aCent = omega * omega * R_earth * Math.cos((lat * Math.PI) / 180);
      const rossby = v / Math.max(1e-6, 2 * omega * sinLat * 1e5);
      return {
        m: [
          ["a_Coriolis", (aCor * 1000).toFixed(2), "mm/s²"],
          ["a_Centrifugal", (aCent * 1000).toFixed(2), "mm/s²"],
          ["Rossby Ro (100km)", Math.min(999, rossby).toFixed(2), ""],
          ["sin φ", sinLat.toFixed(3), ""],
        ],
        r1: v / 300,
        r2: lat / 90,
        ang: lat,
        curve: (x) => 2 * omega * v * Math.sin(x * Math.PI * 0.5) * 1000,
        axes: ["Latitude", "a_Cor (mm/s²)"],
        state: `a_c=${(aCor * 1000).toFixed(2)} mm/s² @ ${lat}°`,
        title: "Fictitious Inertial Accelerations",
        body: "Low Rossby numbers (Ro ≪ 1) signify geostrophic weather systems dominated by Coriolis balance.",
        sum: `v=${v},lat=${lat}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-euler-gyroscope-precession",
    title: "Rigid Body Precession & Euler Top Dynamics",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Rigid Body Dynamics",
    equation: "Ω_p = τ / (I_s ω_s) = m g r / (I_s ω_s)",
    summary:
      "Analyze how rotor spin angular momentum resists gravitational torque to determine steady precession frequency.",
    keyTakeaway:
      "Spinning a gyroscope faster increases angular momentum L, slowing down its gravitational precession rate Ω_p.",
    scene: "kinematics_motion",
    c1: ["Spin Speed ω_s", 20, 400, 10, "rad/s", 160],
    c2: ["Pivot Offset r", 0.05, 0.4, 0.02, "m", 0.16],
    calc: (ws, r) => {
      const m = 0.8;
      const I = 0.004;
      const tau = m * 9.81 * r;
      const L = I * ws;
      const wp = tau / L;
      return {
        m: [
          ["Spin L", L.toFixed(3), "kg·m²/s"],
          ["Gravity Torque τ", tau.toFixed(2), "N·m"],
          ["Precession Ω_p", wp.toFixed(2), "rad/s"],
          ["Period T_p", ((2 * Math.PI) / wp).toFixed(2), "s"],
        ],
        r1: ws / 400,
        r2: r / 0.4,
        ang: Math.min(60, wp * 8),
        curve: (x) => tau / (I * (20 + x * 380)),
        axes: ["Spin ω_s", "Ω_p (rad/s)"],
        state: `Ω_p=${wp.toFixed(2)} rad/s`,
        title: "Gyroscopic Stability",
        body: "High spin angular momentum L keeps the tilt axis stiff so torque redirects L azimuthally instead of toppling.",
        sum: `ws=${ws},r=${r}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-reynolds-navier-stokes",
    title: "Navier–Stokes Boundary Layer & Reynolds Transition",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Fluid Dynamics",
    equation: "Re = ρ v D / μ  ·  δ ≈ 5x / √Re_x",
    summary:
      "Track inertial-to-viscous force ratios and boundary-layer thickness as pipe flow crosses into turbulence.",
    keyTakeaway:
      "Above critical Reynolds numbers (~2300 in pipes), inertial instabilities overwhelm viscous damping into turbulence.",
    scene: "thermo_fluid",
    c1: ["Flow Speed v", 0.05, 5.0, 0.05, "m/s", 1.2],
    c2: ["Pipe Diameter D", 0.01, 0.2, 0.01, "m", 0.05],
    calc: (v, D) => {
      const rho = 998;
      const mu = 0.001;
      const Re = (rho * v * D) / mu;
      const deltaMm = ((5 * 0.5) / Math.sqrt(Math.max(1, Re))) * 1000;
      const regime = Re < 2300 ? "Laminar" : Re < 4000 ? "Transitional" : "Turbulent";
      return {
        m: [
          ["Reynolds Re", Math.round(Re).toLocaleString(), ""],
          ["Regime", regime, ""],
          ["δ (at 0.5m)", deltaMm.toFixed(2), "mm"],
          ["Dyn. Press q", (0.5 * rho * v * v).toFixed(0), "Pa"],
        ],
        r1: Math.min(1, Re / 80000),
        r2: D / 0.2,
        curve: (x) => Math.min(1, (rho * (0.05 + x * 4.95) * D) / (mu * 25000)),
        axes: ["Velocity v", "Re / 25k"],
        state: `Re=${Math.round(Re)} (${regime})`,
        title: "Viscous vs. Inertial Scaling",
        body: "Laminar Poiseuille profiles flatten into plug-like turbulent profiles with elevated wall shear above Re ≈ 4000.",
        sum: `Re=${Math.round(Re)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-euler-buckling-beam",
    title: "Euler Column Buckling & Critical Axial Load",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Continuum Mechanics",
    equation: "P_cr = π² E I / (K L)²",
    summary:
      "Calculate elastic buckling instability thresholds for slender structural columns under compressive load.",
    keyTakeaway:
      "Doubling column effective length reduces critical buckling resistance fourfold regardless of yield strength.",
    scene: "kinematics_motion",
    c1: ["Column Length L", 0.5, 6.0, 0.25, "m", 2.5],
    c2: ["Section Radius r", 10, 80, 5, "mm", 30],
    mode: ["Pinned–Pinned (K=1)", "Fixed–Fixed (K=0.5)"],
    calc: (L, rMm, _, m) => {
      const E = 200e9;
      const r = rMm / 1000;
      const I = (Math.PI * Math.pow(r, 4)) / 4;
      const K = m === "a" ? 1.0 : 0.5;
      const PcrKn = (Math.PI * Math.PI * E * I) / Math.pow(K * L, 2) / 1000;
      return {
        m: [
          [
            "Critical Load P_cr",
            PcrKn > 1000 ? `${(PcrKn / 1000).toFixed(2)} MN` : `${PcrKn.toFixed(1)} kN`,
            "",
          ],
          ["Second Moment I", (I * 1e8).toFixed(2), "cm⁴"],
          ["Slenderness L/r", (L / r).toFixed(0), ""],
          ["End Factor K", K.toFixed(1), ""],
        ],
        r1: Math.min(1, PcrKn / 2000),
        r2: L / 6,
        curve: (x) => 1 / Math.pow(0.5 + x * 5.5, 2),
        axes: ["Length L", "P_cr Norm"],
        state: `P_cr=${PcrKn.toFixed(0)} kN (K=${K})`,
        title: "Elastic Instability Bifurcation",
        body: "Fixing both ends cuts effective buckling wavelength in half, quadrupling the critical axial load.",
        sum: `Pcr=${PcrKn.toFixed(1)}kN`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-stress-tensor-mohr",
    title: "Cauchy Stress Tensor & Mohr’s Circle Principal Axes",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Continuum Mechanics",
    equation: "σ₁,₂ = (σ_x + σ_y)/2 ± √[((σ_x − σ_y)/2)² + τ_xy²]",
    summary:
      "Diagonalize a 2D plane-stress tensor to find principal normal stresses and maximum in-plane shear angle.",
    keyTakeaway:
      "Rotating coordinate axes to principal orientation eliminates shear stress τ and reveals peak tensile failure stress.",
    scene: "geometry_measure",
    c1: ["Normal Stress σ_x", 10, 200, 10, "MPa", 120],
    c2: ["Shear Stress τ_xy", 0, 120, 5, "MPa", 45],
    calc: (sx, txy) => {
      const sy = 40;
      const avg = (sx + sy) / 2;
      const R = Math.sqrt(Math.pow((sx - sy) / 2, 2) + txy * txy);
      const s1 = avg + R;
      const s2 = avg - R;
      const thetaP = (0.5 * Math.atan2(2 * txy, sx - sy) * 180) / Math.PI;
      return {
        m: [
          ["Principal σ₁", s1.toFixed(1), "MPa"],
          ["Principal σ₂", s2.toFixed(1), "MPa"],
          ["Max Shear τ_max", R.toFixed(1), "MPa"],
          ["Principal θ_p", thetaP.toFixed(1), "°"],
        ],
        r1: s1 / 320,
        r2: R / 180,
        ang: thetaP,
        curve: (x) => avg + R * Math.cos(x * Math.PI * 2),
        axes: ["2θ", "σ(θ) MPa"],
        state: `σ₁=${s1.toFixed(0)} · τ_max=${R.toFixed(0)} MPa`,
        title: "Tensor Eigenvalues on Mohr Circle",
        body: "Mohr’s circle radius equals τ_max, while its horizontal extremes mark the eigenvalues σ₁ and σ₂.",
        sum: `s1=${s1.toFixed(1)},tau=${R.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-coupled-normal-modes",
    title: "Coupled Oscillators: Symmetric & Antisymmetric Modes",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Vibrations & Waves",
    equation: "ω₋ = √(k/m)  ·  ω₊ = √((k + 2k_c)/m)",
    summary:
      "Solve the matrix eigenvalue problem for two identical masses linked by a weak coupling spring k_c.",
    keyTakeaway:
      "Energy beats back and forth between the two oscillators at a beat frequency proportional to the mode splitting ω₊ − ω₋.",
    scene: "wave_optics",
    c1: ["Wall Spring k", 10, 100, 5, "N/m", 40],
    c2: ["Coupling k_c", 1, 60, 2, "N/m", 10],
    calc: (k, kc) => {
      const w1 = Math.sqrt(k);
      const w2 = Math.sqrt(k + 2 * kc);
      const beat = w2 - w1;
      return {
        m: [
          ["Symmetric ω₋", w1.toFixed(2), "rad/s"],
          ["Antisym ω₊", w2.toFixed(2), "rad/s"],
          ["Beat Δω", beat.toFixed(2), "rad/s"],
          ["Transfer Period", (Math.PI / Math.max(0.01, beat)).toFixed(2), "s"],
        ],
        r1: kc / 60,
        r2: k / 100,
        curve: (x) => Math.cos(x * Math.PI * 2 * (beat / 2)) * Math.cos(x * Math.PI * 14),
        axes: ["Time", "x₁(t)"],
        state: `ω₋=${w1.toFixed(2)} · ω₊=${w2.toFixed(2)} rad/s`,
        title: "Eigenmode Superposition",
        body: "Exciting a single mass initiates a 50/50 mix of symmetric and antisymmetric modes that exchanges energy completely.",
        sum: `k=${k},kc=${kc}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-damped-nonlinear-duffing",
    title: "Duffing Nonlinear Oscillator & Resonance Hysteresis",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Nonlinear Dynamics",
    equation: "ẍ + γẋ + ω₀²x + αx³ = F₀ cos(ωt)",
    summary:
      "Examine amplitude-dependent frequency bending and jump instability in a cubic hardening spring.",
    keyTakeaway:
      "Cubic stiffness α > 0 tilts the resonance peak toward higher frequencies, producing multi-valued bistable amplitudes.",
    scene: "wave_optics",
    c1: ["Drive Ratio ω/ω₀", 0.6, 1.8, 0.05, "", 1.1],
    c2: ["Cubic Hardening α", 0, 2.0, 0.1, "", 0.8],
    calc: (r, alpha) => {
      const gamma = 0.18;
      const denom = Math.sqrt(Math.pow(1 - r * r + alpha * 0.35, 2) + Math.pow(gamma * r, 2));
      const amp = Math.min(6, 1 / Math.max(0.16, denom));
      return {
        m: [
          ["Drive Ratio ω/ω₀", r.toFixed(2), ""],
          ["Amplitude A", amp.toFixed(2), "m"],
          ["Backbone Shift", (Math.sqrt(1 + alpha * 0.5) - 1).toFixed(3), "ω₀"],
          ["Phase Lag δ", ((Math.atan2(gamma * r, 1 - r * r) * 180) / Math.PI).toFixed(1), "°"],
        ],
        r1: amp / 6,
        r2: alpha / 2,
        curve: (x) => {
          const w = 0.6 + x * 1.2;
          return 1 / Math.sqrt(Math.pow(1 - w * w + alpha * 0.35, 2) + Math.pow(gamma * w, 2));
        },
        axes: ["ω/ω₀", "Amplitude"],
        state: `A=${amp.toFixed(2)} @ ω/ω₀=${r.toFixed(2)}`,
        title: "Backbone Curve Bending",
        body: "Unlike linear oscillators, nonlinear resonance frequency depends directly on oscillation amplitude.",
        sum: `r=${r},alpha=${alpha}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-korteweg-soliton-wave",
    title: "KdV Solitons: Dispersion vs. Nonlinearity Balance",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Nonlinear Waves",
    equation: "u_t + 6 u u_x + u_xxx = 0  ·  u = A sech²[√(A/2)(x−ct)]",
    summary:
      "See how nonlinear wave steepening exactly cancels dispersive spreading to sustain localized sech² solitons.",
    keyTakeaway:
      "Taller solitons travel proportionally faster (c = 2A) and remain narrower, surviving collisions unchanged in shape.",
    scene: "wave_optics",
    c1: ["Soliton Amplitude A", 0.4, 4.0, 0.2, "", 1.6],
    c2: ["Propagation Time t", 0, 5.0, 0.2, "s", 1.5],
    calc: (A, t) => {
      const c = 2 * A;
      const width = 1 / Math.sqrt(A / 2);
      const peakX = (0.2 + (c * t) / 40) % 1;
      return {
        m: [
          ["Wave Speed c", c.toFixed(2), "m/s"],
          ["Pulse Width w", width.toFixed(2), "m"],
          ["Mass ∫u dx", (2 * Math.sqrt(2 * A)).toFixed(2), ""],
          ["Peak Shift", (c * t).toFixed(1), "m"],
        ],
        r1: A / 4,
        r2: peakX,
        curve: (x) => {
          const arg = Math.sqrt(A / 2) * ((x - peakX) * 10);
          return A / Math.pow(Math.cosh(arg), 2);
        },
        axes: ["Position x", "u(x,t)"],
        state: `c=${c.toFixed(1)} m/s · w=${width.toFixed(2)} m`,
        title: "Integrable Solitary Waves",
        body: "Because dispersion and nonlinearity lock in equilibrium, two solitons pass through one another with only a phase shift.",
        sum: `A=${A},c=${c}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-acoustic-impedance-helmholtz",
    title: "Acoustic Impedance & Helmholtz Cavity Resonance",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Acoustics",
    equation: "f₀ = (c / 2π) √(A / (V L_eff))",
    summary:
      "Model lumped acoustic compliance in a cavity coupled to an oscillating air plug in a narrow neck.",
    keyTakeaway:
      "Enlarging cavity volume or lengthening the neck lowers resonant pitch, whereas widening the neck raises pitch.",
    scene: "wave_optics",
    c1: ["Cavity Volume V", 0.2, 5.0, 0.2, "L", 1.2],
    c2: ["Neck Radius r", 5, 35, 2, "mm", 14],
    calc: (Vliters, rMm) => {
      const c = 343;
      const V = Vliters * 0.001;
      const r = rMm * 0.001;
      const A = Math.PI * r * r;
      const Leff = 0.04 + 1.6 * r;
      const f0 = (c / (2 * Math.PI)) * Math.sqrt(A / (V * Leff));
      const Q = 2 * Math.PI * Math.sqrt((V * Math.pow(Leff, 3)) / Math.pow(A, 1.5)) * 0.25;
      return {
        m: [
          ["Resonance f₀", f0.toFixed(1), "Hz"],
          ["Eff. Length L_eff", (Leff * 100).toFixed(2), "cm"],
          ["End Correction", (1.6 * r * 100).toFixed(2), "cm"],
          ["Quality Q", Math.min(90, Q).toFixed(1), ""],
        ],
        r1: Math.min(1, f0 / 500),
        r2: Vliters / 5,
        curve: (x) => 1 / (1 + Math.pow((x * 500 - f0) / 35, 2)),
        axes: ["Freq (Hz)", "Gain"],
        state: `f₀=${f0.toFixed(1)} Hz`,
        title: "Lumped Acoustic Mass–Spring",
        body: "The air slug in the neck acts as inertial mass while the compressible chamber air acts as a restoring spring.",
        sum: `f0=${f0.toFixed(1)}Hz`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-stokes-viscous-drag",
    title: "Low-Reynolds Stokes Flow & Sedimentation Drift",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Microfluidics",
    equation: "F_d = 6π η r v  ·  v_t = 2 r² (ρ_p − ρ_f) g / (9η)",
    summary:
      "Compute creeping-flow terminal settling velocity and Peclet diffusion competition for colloidal microparticles.",
    keyTakeaway:
      "Micro-scale particles reach terminal settling speed in microseconds and obey linear drag proportional to radius r.",
    scene: "thermo_fluid",
    c1: ["Particle Radius r", 1, 50, 1, "μm", 12],
    c2: ["Fluid Viscosity η", 0.5, 20, 0.5, "mPa·s", 1.0],
    calc: (rUm, etaMpas) => {
      const r = rUm * 1e-6;
      const eta = etaMpas * 1e-3;
      const drho = 1500;
      const vt = (2 * r * r * drho * 9.81) / (9 * eta);
      const tauRelax = (2500 * r * r) / (4.5 * eta);
      return {
        m: [
          ["Terminal v_t", (vt * 1e6).toFixed(1), "μm/s"],
          ["Relax Time τ", (tauRelax * 1e6).toFixed(2), "μs"],
          ["Stokes Drag (at v_t)", (6 * Math.PI * eta * r * vt * 1e12).toFixed(2), "pN"],
          ["Re_p", ((1000 * vt * 2 * r) / eta).toExponential(1), ""],
        ],
        r1: Math.min(1, (vt * 1e6) / 800),
        r2: etaMpas / 20,
        curve: (x) => ((2 * Math.pow((1 + x * 49) * 1e-6, 2) * drho * 9.81) / (9 * eta)) * 1e6,
        axes: ["Radius (μm)", "v_t (μm/s)"],
        state: `v_t=${(vt * 1e6).toFixed(1)} μm/s`,
        title: "Reversible Creeping Flow",
        body: "At micro-scales Re ≪ 1, viscous forces dominate completely and inertia vanishes instantaneously.",
        sum: `vt=${(vt * 1e6).toFixed(1)}um/s`,
      };
    },
  }),

  // ── ELECTRODYNAMICS, PLASMA & PHOTONICS (12) ────────────────────────────────
  buildScaleSpec({
    id: "phy-uni-maxwell-displacement-current",
    title: "Maxwell–Ampère Displacement Current & Wave Equation",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Electrodynamics",
    equation: "∇ × B = μ₀ J + μ₀ ε₀ ∂E/∂t",
    summary:
      "Compare conduction current density against high-frequency displacement current inside a lossy dielectric.",
    keyTakeaway:
      "Above the crossover frequency ω = σ/ε, displacement current exceeds conduction current and electromagnetic waves propagate.",
    scene: "circuit_field",
    c1: ["Frequency log₁₀(f)", 3, 12, 0.5, "Hz exp", 9],
    c2: ["Conductivity σ", 0.001, 5, 0.1, "S/m", 0.5],
    calc: (logF, sigma) => {
      const f = Math.pow(10, logF);
      const w = 2 * Math.PI * f;
      const eps = 4 * 8.854e-12;
      const ratio = (w * eps) / Math.max(1e-6, sigma);
      const lossTan = 1 / Math.max(1e-9, ratio);
      return {
        m: [
          [
            "Frequency",
            f >= 1e9 ? `${(f / 1e9).toFixed(1)} GHz` : `${(f / 1e6).toFixed(1)} MHz`,
            "",
          ],
          [
            "J_disp / J_cond",
            ratio < 0.01 || ratio > 1000 ? ratio.toExponential(2) : ratio.toFixed(2),
            "",
          ],
          [
            "Loss Tangent tan δ",
            lossTan > 1000 ? lossTan.toExponential(1) : lossTan.toFixed(3),
            "",
          ],
          ["Regime", ratio > 1 ? "Dielectric Wave" : "Conductor", ""],
        ],
        r1: (logF - 3) / 9,
        r2: sigma / 5,
        curve: (x) =>
          Math.min(1, (2 * Math.PI * Math.pow(10, 3 + x * 9) * eps) / Math.max(1e-4, sigma) / 10),
        axes: ["log f", "J_d / J_c"],
        state: `J_d/J_c = ${ratio > 100 || ratio < 0.01 ? ratio.toExponential(1) : ratio.toFixed(2)}`,
        title: "Conduction–Displacement Crossover",
        body: "Maxwell’s ∂E/∂t term completes Ampère’s law across capacitor gaps and enables self-sustaining light waves in vacuum.",
        sum: `f=1e${logF},ratio=${ratio.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-skin-depth-ac",
    title: "Electromagnetic Skin Depth in Conductors",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Electrodynamics",
    equation: "δ = √(2 / (ω μ σ))",
    summary:
      "Compute exponential attenuation depth of AC current and RF fields penetrating metallic conductors.",
    keyTakeaway:
      "At gigahertz frequencies, current flows within micrometers of the copper surface, sharply increasing effective AC resistance.",
    scene: "circuit_field",
    c1: ["RF Frequency", 1, 1000, 10, "MHz", 100],
    c2: ["Conductivity σ", 5, 60, 1, "MS/m", 58],
    calc: (fMhz, sigMs) => {
      const w = 2 * Math.PI * fMhz * 1e6;
      const mu = 4 * Math.PI * 1e-7;
      const sigma = sigMs * 1e6;
      const deltaUm = Math.sqrt(2 / (w * mu * sigma)) * 1e6;
      const rSurf = 1 / Math.max(1e-9, sigma * deltaUm * 1e-6);
      return {
        m: [
          ["Skin Depth δ", deltaUm.toFixed(2), "μm"],
          ["Surface R_s", (rSurf * 1000).toFixed(2), "mΩ/□"],
          ["At 3δ Atten.", "95.0", "% decayed"],
          ["Freq f", fMhz.toFixed(0), "MHz"],
        ],
        r1: Math.min(1, deltaUm / 100),
        r2: sigMs / 60,
        curve: (x) => Math.exp(-x * 4),
        axes: ["Depth (z/δ)", "J(z)/J₀"],
        state: `δ=${deltaUm.toFixed(1)} μm @ ${fMhz} MHz`,
        title: "Eddy-Current Self-Shielding",
        body: "Opposing induced eddy currents cancel fields deep inside the metal, confining current to a thin outer skin δ.",
        sum: `delta=${deltaUm.toFixed(2)}um`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-waveguide-cutoff-te10",
    title: "Rectangular Waveguide TE₁₀ Cutoff & Group Velocity",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Microwave Engineering",
    equation: "f_c = c / (2a)  ·  v_g = c √(1 − (f_c / f)²)",
    summary:
      "Simulate TE₁₀ mode propagation above cutoff frequency, tracking phase velocity exceeding c while group velocity stays subluminal.",
    keyTakeaway:
      "Above cutoff, phase velocity v_p > c yet information speed v_g < c such that v_p · v_g = c² always holds.",
    scene: "wave_optics",
    c1: ["Guide Width a", 10, 50, 1, "mm", 22.86],
    c2: ["Signal Freq f", 4, 24, 0.5, "GHz", 10],
    calc: (aMm, fGhz) => {
      const c = 3e8;
      const fcGhz = c / (2 * aMm * 1e-3) / 1e9;
      const prop = fGhz > fcGhz;
      const ratio = prop ? Math.sqrt(1 - Math.pow(fcGhz / fGhz, 2)) : 0;
      const vg = prop ? ratio : 0;
      const vp = prop ? 1 / ratio : Infinity;
      return {
        m: [
          ["Cutoff f_c", fcGhz.toFixed(2), "GHz"],
          ["Group v_g / c", vg.toFixed(3), "c"],
          ["Phase v_p / c", prop ? vp.toFixed(3) : "Evanescent", prop ? "c" : ""],
          ["Status", prop ? "Propagating" : "Cutoff Atten.", ""],
        ],
        r1: vg,
        r2: Math.min(1, fGhz / 24),
        curve: (x) => {
          const f = 4 + x * 20;
          return f > fcGhz ? Math.sqrt(1 - Math.pow(fcGhz / f, 2)) : 0;
        },
        axes: ["Freq (GHz)", "v_g / c"],
        state: prop
          ? `v_g=${vg.toFixed(2)}c · f_c=${fcGhz.toFixed(2)} GHz`
          : `Below f_c=${fcGhz.toFixed(2)} GHz`,
        title: "Waveguide Dispersion Relation",
        body: "Below cutoff f_c, the propagation constant turns imaginary and fields decay exponentially without transporting energy.",
        sum: `fc=${fcGhz.toFixed(2)},vg=${vg.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-fabry-perot-finesse",
    title: "Fabry–Pérot Optical Cavity & Etalon Finesse",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Laser Photonics",
    equation: "T(δ) = 1 / [1 + F sin²(δ/2)]  ·  ℱ ≈ π√R / (1 − R)",
    summary:
      "Examine sharp Airy transmission peaks as mirror reflectivity R approaches unity inside a laser interferometer.",
    keyTakeaway:
      "Higher mirror reflectivity multiplies internal reflections, sharpening spectral resolving power and cavity finesse.",
    scene: "wave_optics",
    c1: ["Mirror Reflectivity R", 0.3, 0.98, 0.02, "", 0.86],
    c2: ["Cavity Gap d", 1, 20, 1, "mm", 5],
    calc: (R, dMm) => {
      const F = (4 * R) / Math.pow(1 - R, 2);
      const finesse = (Math.PI * Math.sqrt(R)) / (1 - R);
      const fsrGhz = 300 / (2 * dMm);
      const linewidthMhz = (fsrGhz * 1000) / finesse;
      return {
        m: [
          ["Finesse ℱ", finesse.toFixed(1), ""],
          ["Free Spectral Range", fsrGhz.toFixed(1), "GHz"],
          ["Linewidth FWHM", linewidthMhz.toFixed(0), "MHz"],
          ["Coeff F", F.toFixed(1), ""],
        ],
        r1: R,
        r2: Math.min(1, finesse / 150),
        curve: (x) => 1 / (1 + F * Math.pow(Math.sin(x * Math.PI * 2), 2)),
        axes: ["Phase δ/2", "Transmission"],
        state: `ℱ=${finesse.toFixed(1)} · FSR=${fsrGhz.toFixed(1)} GHz`,
        title: "Multi-Beam Optical Interference",
        body: "High-finesse cavities act as ultra-narrow optical bandpass filters essential for laser locking and gravitational-wave detectors.",
        sum: `R=${R},Finesse=${finesse.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-gaussian-laser-beam-waist",
    title: "Gaussian Laser Beam Waist & Rayleigh Range",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Laser Photonics",
    equation: "w(z) = w₀ √(1 + (z / z_R)²)  ·  z_R = π w₀² / λ",
    summary:
      "Trace diffraction-limited divergence of a Gaussian TEM₀₀ laser beam away from its focal waist w₀.",
    keyTakeaway:
      "Focusing a beam to a tighter spot w₀ shortens its Rayleigh depth of focus z_R quadratically and increases far-field divergence.",
    scene: "wave_optics",
    c1: ["Beam Waist w₀", 20, 500, 10, "μm", 100],
    c2: ["Wavelength λ", 400, 1550, 50, "nm", 633],
    calc: (w0Um, lamNm) => {
      const w0 = w0Um * 1e-6;
      const lam = lamNm * 1e-9;
      const zRmm = ((Math.PI * w0 * w0) / lam) * 1000;
      const divMrad = (lam / (Math.PI * w0)) * 1000;
      return {
        m: [
          ["Rayleigh Range z_R", zRmm.toFixed(2), "mm"],
          ["Divergence θ", divMrad.toFixed(2), "mrad"],
          ["Confocal 2z_R", (2 * zRmm).toFixed(2), "mm"],
          ["Area πw₀²", (Math.PI * w0Um * w0Um).toFixed(0), "μm²"],
        ],
        r1: w0Um / 500,
        r2: Math.min(1, divMrad / 20),
        curve: (x) => Math.sqrt(1 + Math.pow((x - 0.5) * 6, 2)),
        axes: ["z / z_R", "w(z) / w₀"],
        state: `z_R=${zRmm.toFixed(1)} mm · θ=${divMrad.toFixed(2)} mrad`,
        title: "Diffraction–Focus Trade-Off",
        body: "Near z = 0 the wavefront is planar, transitioning into a spherical wave beyond the Rayleigh length z_R.",
        sum: `zR=${zRmm.toFixed(1)}mm`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-larmor-synchrotron-radiation",
    title: "Relativistic Larmor Power & Synchrotron Beaming",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Relativistic Electrodynamics",
    equation: "P = (q² a² γ⁴) / (6π ε₀ c³)  ·  θ_cone ≈ 1 / γ",
    summary:
      "Inspect the extreme γ⁴ scaling of radiated synchrotron power and forward relativistic headlight beaming in storage rings.",
    keyTakeaway:
      "Light electrons radiate 10¹³ times more power than protons of equal energy in the same ring, motivating proton colliders like LHC.",
    scene: "circuit_field",
    c1: ["Lorentz Factor γ", 2, 200, 2, "", 40],
    c2: ["Bending Field B", 0.2, 8.0, 0.2, "T", 1.5],
    calc: (gamma, B) => {
      const coneMrad = (1 / gamma) * 1000;
      const pRatio = Math.pow(gamma / 10, 4) * B * B;
      const critKev = 0.665 * Math.pow((gamma * 0.511) / 1000, 2) * B;
      return {
        m: [
          ["Beam Cone 1/γ", coneMrad.toFixed(2), "mrad"],
          ["Energy E (e⁻)", (gamma * 0.511).toFixed(1), "MeV"],
          ["Critical Photon", (critKev * 1000).toFixed(2), "eV"],
          ["Rel. Power Factor", pRatio.toExponential(2), "rel"],
        ],
        r1: gamma / 200,
        r2: B / 8,
        curve: (x) => Math.pow((1 + x * 199) / 200, 4),
        axes: ["γ / 200", "P ∝ γ⁴"],
        state: `θ≈${coneMrad.toFixed(1)} mrad · γ=${gamma}`,
        title: "Synchrotron Forward Cone",
        body: "Relativistic aberration collapses dipole radiation into a tight forward beam of angular width 1/γ.",
        sum: `gamma=${gamma},B=${B}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-plasma-debye-shielding",
    title: "Plasma Debye Length & Langmuir Oscillations",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Plasma Physics",
    equation: "λ_D = √(ε₀ k_B T_e / (n_e e²))  ·  ω_pe = √(n_e e² / (ε₀ m_e))",
    summary:
      "Compute electrostatic screening distance λ_D and collective electron plasma oscillation frequency across density and temperature.",
    keyTakeaway:
      "A gas qualifies as a true plasma when many charges reside inside a Debye sphere (N_D ≫ 1) and λ_D ≪ system size.",
    scene: "circuit_field",
    c1: ["Density log₁₀(n_e)", 14, 22, 0.5, "m⁻³", 18],
    c2: ["Electron Temp T_e", 1, 100, 2, "eV", 10],
    calc: (logN, TeEv) => {
      const n = Math.pow(10, logN);
      const lamD = 7.43e3 * Math.sqrt(TeEv / (n * 1e-6));
      const fpeGhz = (8.98 * Math.sqrt(n * 1e-6)) / 1e3;
      const Nd = (4 / 3) * Math.PI * Math.pow(lamD, 3) * n;
      return {
        m: [
          [
            "Debye Length λ_D",
            lamD < 1e-3 ? `${(lamD * 1e6).toFixed(1)} μm` : `${(lamD * 1000).toFixed(2)} mm`,
            "",
          ],
          [
            "Plasma Freq f_pe",
            fpeGhz > 1000 ? `${(fpeGhz / 1000).toFixed(1)} THz` : `${fpeGhz.toFixed(1)} GHz`,
            "",
          ],
          ["Debye Param N_D", Nd.toExponential(1), "e⁻"],
          ["Criterion", Nd > 10 ? "Collective Plasma" : "Strongly Coupled", ""],
        ],
        r1: (logN - 14) / 8,
        r2: TeEv / 100,
        curve: (x) => Math.exp(-x * 4),
        axes: ["r / λ_D", "Potential φ(r)"],
        state: `f_pe=${fpeGhz.toFixed(1)} GHz`,
        title: "Quasi-Neutral Screening",
        body: "Electromagnetic waves below f_pe reflect off a plasma (such as Earth’s ionosphere reflecting AM radio).",
        sum: `logN=${logN},Te=${TeEv}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-fresnel-transmission-reflectance",
    title: "Fresnel Equations: s- vs. p-Polarized Reflectance",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Physical Optics",
    equation: "R_s = |sin(θ_i−θ_t)/sin(θ_i+θ_t)|² · R_p = |tan(θ_i−θ_t)/tan(θ_i+θ_t)|²",
    summary:
      "Plot amplitude and intensity reflectance across incidence angle for TE (s) and TM (p) polarizations.",
    keyTakeaway:
      "At Brewster’s angle θ_B = arctan(n₂/n₁), p-polarized reflection vanishes identically while s-polarized light reflects partially.",
    scene: "wave_optics",
    c1: ["Incidence Angle θ_i", 0, 88, 2, "deg", 56],
    c2: ["Refractive Index n₂", 1.2, 2.5, 0.05, "", 1.5],
    mode: ["p-Polarized (TM)", "s-Polarized (TE)"],
    calc: (deg, n2, _, m) => {
      const th1 = (deg * Math.PI) / 180;
      const th2 = Math.asin(Math.min(0.999, Math.sin(th1) / n2));
      const rs =
        deg === 0
          ? Math.pow((1 - n2) / (1 + n2), 2)
          : Math.pow(Math.sin(th1 - th2) / Math.sin(th1 + th2), 2);
      const rp =
        deg === 0
          ? Math.pow((1 - n2) / (1 + n2), 2)
          : Math.pow(Math.tan(th1 - th2) / Math.tan(th1 + th2), 2);
      const brewster = (Math.atan(n2) * 180) / Math.PI;
      const activeR = m === "a" ? rp : rs;
      return {
        m: [
          ["R_p Reflectance", (rp * 100).toFixed(2), "%"],
          ["R_s Reflectance", (rs * 100).toFixed(2), "%"],
          ["Brewster θ_B", brewster.toFixed(1), "°"],
          ["Transmission T", ((1 - activeR) * 100).toFixed(1), "%"],
        ],
        r1: activeR,
        r2: deg / 88,
        ang: deg,
        curve: (x) => {
          const a = Math.max(0.01, x * 1.53);
          const b = Math.asin(Math.sin(a) / n2);
          return m === "a"
            ? Math.pow(Math.tan(a - b) / Math.tan(a + b), 2)
            : Math.pow(Math.sin(a - b) / Math.sin(a + b), 2);
        },
        axes: ["Angle θ_i", m === "a" ? "R_p" : "R_s"],
        state: `θ_B=${brewster.toFixed(1)}° · R=${(activeR * 100).toFixed(1)}%`,
        title: "Boundary Electromagnetic Matching",
        body: "When reflected and transmitted rays stand at 90°, dipole oscillation points along the reflected ray so R_p drops to zero.",
        sum: `deg=${deg},n2=${n2}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-transmission-line-swr",
    title: "RF Transmission Line Standing Wave Ratio (VSWR)",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Electromagnetics",
    equation: "Γ = (Z_L − Z₀)/(Z_L + Z₀)  ·  VSWR = (1 + |Γ|)/(1 − |Γ|)",
    summary:
      "Quantify impedance mismatch reflection coefficient Γ and return loss on high-frequency coaxial transmission lines.",
    keyTakeaway:
      "Matching load impedance Z_L = Z₀ drives reflection Γ to zero, maximizing delivered RF power and avoiding standing voltage peaks.",
    scene: "circuit_field",
    c1: ["Load Impedance Z_L", 5, 250, 5, "Ω", 75],
    c2: ["Line Impedance Z₀", 25, 100, 5, "Ω", 50],
    calc: (ZL, Z0) => {
      const gamma = (ZL - Z0) / (ZL + Z0);
      const absG = Math.abs(gamma);
      const vswr = absG >= 0.99 ? 99 : (1 + absG) / (1 - absG);
      const refPct = absG * absG * 100;
      const rlDb = absG > 0.001 ? -20 * Math.log10(absG) : 60;
      return {
        m: [
          ["Reflection |Γ|", absG.toFixed(3), ""],
          ["VSWR", vswr.toFixed(2), ":1"],
          ["Reflected Power", refPct.toFixed(1), "%"],
          ["Return Loss", rlDb.toFixed(1), "dB"],
        ],
        r1: absG,
        r2: ZL / 250,
        curve: (x) => Math.abs(1 + gamma * Math.cos(x * Math.PI * 4)),
        axes: ["Line Pos z", "|V(z)|"],
        state: `|Γ|=${absG.toFixed(2)} · VSWR=${vswr.toFixed(2)}`,
        title: "Impedance Matching & Power Transfer",
        body: "Reflected backward waves interfere with forward waves to form stationary voltage nodes and antinodes.",
        sum: `ZL=${ZL},VSWR=${vswr.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-magnetic-dipole-torque-nmr",
    title: "Larmor Spin Precession & Zeeman Splitting (NMR/ESR)",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Spin Physics",
    equation: "ω₀ = γ B₀  ·  ΔE = ℏ γ B₀",
    summary:
      "Compute proton nuclear magnetic resonance precession frequencies across clinical MRI and laboratory superconducting magnets.",
    keyTakeaway:
      "Higher static magnetic field B₀ separates spin-up and spin-down energy levels further, linearly boosting Boltzmann polarization and SNR.",
    scene: "circuit_field",
    c1: ["Magnetic Field B₀", 0.5, 21.0, 0.5, "T", 3.0],
    c2: ["Gyromagnetic γ/2π", 10, 42.58, 0.5, "MHz/T", 42.58],
    calc: (B0, gammaMhzT) => {
      const freqMhz = gammaMhzT * B0;
      const dE_uEv = 4.1357e-3 * freqMhz;
      const boltzPpm = (dE_uEv / (8.617e-5 * 300 * 1e6)) * 1e12;
      return {
        m: [
          ["Larmor f₀", freqMhz.toFixed(1), "MHz"],
          ["Zeeman ΔE", dE_uEv.toFixed(3), "μeV"],
          ["Excess Spin (300K)", boltzPpm.toFixed(1), "ppm"],
          ["B₀ Field", B0.toFixed(1), "T"],
        ],
        r1: B0 / 21,
        r2: gammaMhzT / 42.58,
        curve: (x) => 1 / (1 + Math.pow((x - 0.5) * 8, 2)),
        axes: ["Δf Detuning", "NMR Absorption"],
        state: `f₀=${freqMhz.toFixed(1)} MHz (${B0.toFixed(1)} T)`,
        title: "Resonant RF Spin Flip",
        body: "Proton ¹H spins precess at 42.58 MHz/T, placing 3 T medical MRI right in the VHF radio band (127.7 MHz).",
        sum: `B0=${B0},f0=${freqMhz.toFixed(1)}MHz`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-zeeman-lorentz-triplet",
    title: "Normal Zeeman Splitting in External Magnetic Fields",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Atomic Physics",
    equation: "ΔE = m_l μ_B B  ·  Δλ = ± (λ² e B)/(4π m_e c)",
    summary:
      "Resolve single atomic spectral lines splitting into π and σ± Zeeman triplets under strong magnetic fields.",
    keyTakeaway:
      "Orbital magnetic moment lifts m_l degeneracy in proportion to B, enabling astronomers to measure solar magnetic fields remotely.",
    scene: "wave_optics",
    c1: ["Magnetic Field B", 0.5, 15, 0.5, "T", 4.0],
    c2: ["Center λ₀", 400, 700, 10, "nm", 550],
    calc: (B, lamNm) => {
      const muB_evT = 5.788e-5;
      const dE_meV = muB_evT * B * 1000;
      const dLamPm =
        ((lamNm * lamNm * 1e-18 * 1.602e-19 * B) / (4 * Math.PI * 9.109e-31 * 3e8)) * 1e12;
      return {
        m: [
          ["Splitting ΔE", dE_meV.toFixed(3), "meV"],
          ["Shift Δλ", dLamPm.toFixed(2), "pm"],
          ["σ⁻ / π / σ⁺", "3 Lines", "Triplet"],
          ["Field B", B.toFixed(1), "T"],
        ],
        r1: B / 15,
        r2: (lamNm - 400) / 300,
        curve: (x) =>
          Math.exp(-Math.pow((x - 0.5) * 14, 2)) +
          0.65 *
            (Math.exp(-Math.pow((x - (0.5 - B * 0.018)) * 14, 2)) +
              Math.exp(-Math.pow((x - (0.5 + B * 0.018)) * 14, 2))),
        axes: ["Δλ Detuning", "Intensity"],
        state: `ΔE=±${dE_meV.toFixed(3)} meV`,
        title: "Magnetic Degeneracy Lifting",
        body: "Δm_l = 0 emits linearly polarized π light while Δm_l = ±1 emit oppositely shifted circular σ components.",
        sum: `B=${B},dE=${dE_meV.toFixed(3)}meV`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-hall-bar-quantized-resistance",
    title: "Integer Quantum Hall Effect & Hall Plateaus",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Condensed Matter",
    equation: "R_xy = h / (ν e²) ≈ 25.813 kΩ / ν",
    summary:
      "Sweep magnetic field on a 2D electron gas at cryogenic temperatures to observe quantized Landau-level Hall plateaus.",
    keyTakeaway:
      "Quantum Hall resistance depends solely on fundamental constants h and e, forming the international ohm standard.",
    scene: "circuit_field",
    c1: ["Filling Factor ν", 1, 10, 1, "", 2],
    c2: ["2DEG Density n_s", 1, 8, 0.5, "×10¹⁵ m⁻²", 3.0],
    calc: (nu, ns15) => {
      const Rk = 25812.807;
      const Rxy = Rk / nu;
      const B_tesla = (ns15 * 1e15 * 6.626e-34) / (nu * 1.602e-19);
      return {
        m: [
          ["Hall R_xy", (Rxy / 1000).toFixed(3), "kΩ"],
          ["Required B", B_tesla.toFixed(2), "T"],
          ["Filling ν", `${nu}`, "Landau"],
          ["Longitudinal R_xx", "≈ 0", "Ω (Plateau)"],
        ],
        r1: nu / 10,
        r2: Math.min(1, B_tesla / 20),
        curve: (x) => Rk / Math.max(1, Math.round(1 + x * 9)) / Rk,
        axes: ["Filling ν", "R_xy / R_K"],
        state: `ν=${nu} · R_xy=${(Rxy / 1000).toFixed(3)} kΩ`,
        title: "Topological Edge Channels",
        body: "When Fermi energy lies between Landau levels, bulk states localize and dissipationless chiral edge modes carry exact quantized conductance.",
        sum: `nu=${nu},R=${Rxy.toFixed(1)}`,
      };
    },
  }),

  // ── QUANTUM MECHANICS & SOLID STATE (12) ────────────────────────────────────
  buildScaleSpec({
    id: "phy-uni-particle-in-1d-box",
    title: "Infinite Quantum Well: Eigenstates & Energy Levels",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Mechanics",
    equation: "E_n = n² π² ℏ² / (2 m L²)  ·  ψ_n(x) = √(2/L) sin(nπx/L)",
    summary:
      "Explore quantized standing wavefunctions, probability nodes, and quadratic n² energy scaling in a 1D infinite box.",
    keyTakeaway:
      "Zero-point energy E₁ > 0 prevents a confined quantum particle from ever having zero momentum, enforcing Heisenberg’s principle.",
    scene: "wave_optics",
    c1: ["Quantum Number n", 1, 8, 1, "", 3],
    c2: ["Well Width L", 0.3, 3.0, 0.1, "nm", 1.0],
    calc: (n, Lnm) => {
      const E1 = 0.376 / (Lnm * Lnm);
      const En = n * n * E1;
      return {
        m: [
          ["Energy E_n", En.toFixed(3), "eV"],
          ["Zero-Point E₁", E1.toFixed(3), "eV"],
          ["Nodes", `${n - 1}`, "internal"],
          ["Level ΔE(n→n-1)", ((2 * n - 1) * E1).toFixed(3), "eV"],
        ],
        r1: n / 8,
        r2: Lnm / 3,
        curve: (x) => Math.pow(Math.sin(n * Math.PI * x), 2),
        axes: ["x / L", "|ψ_n(x)|²"],
        state: `n=${n} · E_${n}=${En.toFixed(2)} eV`,
        title: "Spatial Confinement Quantization",
        body: "Boundary conditions ψ(0)=ψ(L)=0 select integer half-wavelengths, causing energy to scale as n²/L².",
        sum: `n=${n},En=${En.toFixed(3)}eV`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-quantum-tunneling-barrier",
    title: "Quantum Barrier Tunneling & WKB Transmission",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Mechanics",
    equation: "T ≈ exp(−2 a √(2m(V₀ − E)) / ℏ)",
    summary:
      "Calculate exponential electron tunneling probability through a finite potential barrier as thickness and barrier height vary.",
    keyTakeaway:
      "Because tunneling probability decays exponentially with barrier width, a 0.1 nm STM tip shift alters current by an order of magnitude.",
    scene: "wave_optics",
    c1: ["Barrier Height V₀−E", 0.2, 4.0, 0.1, "eV", 1.2],
    c2: ["Barrier Width a", 0.1, 1.5, 0.05, "nm", 0.5],
    calc: (dVeV, aNm) => {
      const kappaNm = 5.12 * Math.sqrt(dVeV);
      const T = Math.exp(-2 * kappaNm * aNm);
      return {
        m: [
          ["Transmission T", T < 0.001 ? T.toExponential(2) : `${(T * 100).toFixed(2)}%`, ""],
          ["Decay κ", kappaNm.toFixed(2), "nm⁻¹"],
          ["1/e Penetration", (1 / kappaNm).toFixed(3), "nm"],
          ["Reflection R", (1 - T).toFixed(4), ""],
        ],
        r1: Math.min(1, T * 5),
        r2: aNm / 1.5,
        curve: (x) => Math.exp(-2 * kappaNm * (x * aNm)),
        axes: ["Barrier z", "|ψ(z)|²"],
        state: `T = ${T < 0.01 ? T.toExponential(1) : (T * 100).toFixed(1) + "%"}`,
        title: "Evanescent Wave Penetration",
        body: "Inside a classically forbidden barrier, the wavefunction decays exponentially rather than oscillating, emerging weakened on the far side.",
        sum: `dV=${dVeV},a=${aNm},T=${T.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-quantum-harmonic-oscillator",
    title: "Quantum Harmonic Oscillator & Zero-Point Ladder",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Mechanics",
    equation: "E_n = (n + ½) ℏ ω₀  ·  ψ_n ∝ H_n(ξ) e^(−ξ²/2)",
    summary:
      "Examine equal energy ladder spacing and classical turning-point tunneling tails of quantum harmonic oscillator states.",
    keyTakeaway:
      "Unlike the n² particle-in-a-box ladder, harmonic oscillator levels stay strictly evenly spaced at ΔE = ℏω₀.",
    scene: "energy_orbital",
    c1: ["Oscillator State n", 0, 6, 1, "", 2],
    c2: ["Frequency ℏω₀", 0.1, 1.0, 0.05, "eV", 0.4],
    calc: (n, hw) => {
      const En = (n + 0.5) * hw;
      const herm = (ξ: number) => {
        if (n === 0) return 1;
        if (n === 1) return 2 * ξ;
        if (n === 2) return 4 * ξ * ξ - 2;
        if (n === 3) return 8 * ξ * ξ * ξ - 12 * ξ;
        return Math.cos(n * ξ);
      };
      return {
        m: [
          ["Level E_n", En.toFixed(3), "eV"],
          ["Zero-Point ½ℏω₀", (0.5 * hw).toFixed(3), "eV"],
          ["Level Spacing", hw.toFixed(3), "eV"],
          ["Parity", n % 2 === 0 ? "Even" : "Odd", ""],
        ],
        r1: (n + 1) / 7,
        r2: hw,
        curve: (x) => {
          const xi = (x - 0.5) * 6;
          return Math.min(
            2,
            (Math.pow(herm(xi), 2) * Math.exp(-xi * xi)) / Math.pow(2, Math.min(3, n)),
          );
        },
        axes: ["Position ξ", "|ψ_n(ξ)|²"],
        state: `n=${n} · E=(${n}.5)ℏω₀=${En.toFixed(2)} eV`,
        title: "Hermite Polynomial Modes",
        body: "At high n, quantum probability peaks near the classical turning points, matching the correspondence principle.",
        sum: `n=${n},En=${En.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-hydrogen-radial-wavefunction",
    title: "Hydrogen Atom Radial Probability & Bohr Radius",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Mechanics",
    equation: "P(r) = 4π r² |R_nl(r)|²  ·  E_n = −13.6 / n² eV",
    summary:
      "Inspect radial probability shells 4πr²|R_nl|² for hydrogen 1s, 2s, 2p, and 3s orbitals in units of Bohr radius a₀.",
    keyTakeaway:
      "For the 1s ground state, the radial probability density peaks exactly at the Bohr radius r = a₀ = 0.0529 nm.",
    scene: "energy_orbital",
    c1: ["Principal n", 1, 3, 1, "", 2],
    c2: ["Nuclear Charge Z", 1, 6, 1, "", 1],
    calc: (n, Z) => {
      const a0 = 0.0529 / Z;
      const En = (-13.6 * Z * Z) / (n * n);
      const rPeakA0 = (n * n) / Z;
      return {
        m: [
          ["Energy E_n", En.toFixed(2), "eV"],
          ["Mean Radius ⟨r⟩", (1.5 * rPeakA0 * 0.0529).toFixed(3), "nm"],
          ["Radial Nodes", `${n - 1}`, "(s-orbital)"],
          ["Scale a₀/Z", a0.toFixed(4), "nm"],
        ],
        r1: n / 3,
        r2: Z / 6,
        curve: (x) => {
          const r = x * 14;
          if (n === 1) return r * r * Math.exp(-2 * Z * r);
          if (n === 2) return r * r * Math.pow(2 - Z * r, 2) * Math.exp(-Z * r) * 0.08;
          return (
            r *
            r *
            Math.pow(27 - 18 * Z * r + 2 * Z * Z * r * r, 2) *
            Math.exp((-2 * Z * r) / 3) *
            0.0005
          );
        },
        axes: ["r / a₀", "4πr²|R|²"],
        state: `n=${n}s · Z=${Z} · E=${En.toFixed(2)} eV`,
        title: "Shell Radial Distributions",
        body: "Multiplying |R|² by spherical shell volume 4πr² shifts peak probability away from the origin toward atomic shell radii.",
        sum: `n=${n},Z=${Z},E=${En.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-fermi-dirac-semiconductor",
    title: "Fermi–Dirac Occupation & Intrinsic Carrier Density",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Solid State Physics",
    equation: "f(E) = 1 / [1 + exp((E − E_F) / k_B T)]",
    summary:
      "Observe thermal broadening of the Fermi step edge across absolute zero and room-temperature semiconductors.",
    keyTakeaway:
      "Raising temperature thermally excites electrons across the forbidden bandgap E_g exponentially, turning insulators conductive.",
    scene: "energy_orbital",
    c1: ["Temperature T", 50, 1200, 25, "K", 300],
    c2: ["Energy Offset E−E_F", -0.4, 0.4, 0.02, "eV", 0.05],
    calc: (T, dE) => {
      const kT = 8.617e-5 * T;
      const f = 1 / (1 + Math.exp(dE / kT));
      return {
        m: [
          ["Occupation f(E)", (f * 100).toFixed(2), "%"],
          ["Thermal k_B T", (kT * 1000).toFixed(1), "meV"],
          ["Hole Prob 1−f", ((1 - f) * 100).toFixed(2), "%"],
          ["Temp T", `${T}`, "K"],
        ],
        r1: f,
        r2: T / 1200,
        curve: (x) => 1 / (1 + Math.exp(((x - 0.5) * 0.8) / kT)),
        axes: ["E − E_F (eV)", "f(E)"],
        state: `f(E)=${(f * 100).toFixed(1)}% @ ${T} K`,
        title: "Pauli Exclusion Thermal Smearing",
        body: "At T > 0, thermal energy smears occupation only within ~2k_B T around the Fermi level E_F.",
        sum: `T=${T},f=${f.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-kronig-penney-bandgap",
    title: "Kronig–Penney Periodic Lattice & Electronic Bandgap",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Solid State Physics",
    equation: "cos(ka) = P sin(αa)/(αa) + cos(αa)",
    summary:
      "Identify allowed electronic energy bands versus forbidden bandgaps generated by Bragg reflection inside a crystal lattice.",
    keyTakeaway:
      "When electron half-wavelengths match lattice spacing a, standing waves split energy into bonding and antibonding band edges.",
    scene: "wave_optics",
    c1: ["Barrier Strength P", 0.5, 10, 0.5, "", 3.5],
    c2: ["Wave Param αa", 0.5, 9.5, 0.2, "rad", 2.8],
    calc: (P, aa) => {
      const rhs = P * (Math.sin(aa) / aa) + Math.cos(aa);
      const allowed = Math.abs(rhs) <= 1;
      const gapWidth = Math.min(4, P * 0.35);
      return {
        m: [
          ["Dispersion RHS", rhs.toFixed(3), ""],
          ["State", allowed ? "Allowed Band" : "Forbidden Gap", ""],
          ["Relative Gap", gapWidth.toFixed(2), "eV"],
          ["Bloch ka", allowed ? Math.acos(rhs).toFixed(2) : "Complex", "rad"],
        ],
        r1: Math.min(1, Math.abs(rhs) / 3),
        r2: P / 10,
        curve: (x) => {
          const v = 0.5 + x * 9;
          return Math.max(-1.5, Math.min(1.5, P * (Math.sin(v) / v) + Math.cos(v)));
        },
        axes: ["αa", "cos(ka) RHS"],
        state: `${allowed ? "Allowed Band" : "Bandgap"} (RHS=${rhs.toFixed(2)})`,
        title: "Brillouin Zone Band Splitting",
        body: "Only energies keeping |RHS| ≤ 1 yield real Bloch wavevectors k; all others form forbidden bandgaps.",
        sum: `P=${P},RHS=${rhs.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-bcs-superconductor-gap",
    title: "BCS Superconductivity Energy Gap & Critical Field",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Condensed Matter",
    equation: "Δ(0) = 1.764 k_B T_c  ·  H_c(T) ≈ H_c(0)[1 − (T/T_c)²]",
    summary:
      "Track Cooper-pair binding gap Δ(T) and critical magnetic field collapse as temperature approaches T_c.",
    keyTakeaway:
      "Below T_c, phonon-mediated electron pairing opens a superconducting gap Δ that prevents low-energy scattering and expels magnetic flux.",
    scene: "thermo_fluid",
    c1: ["Reduced Temp T/T_c", 0.05, 1.1, 0.02, "", 0.45],
    c2: ["Critical T_c", 1, 95, 1, "K", 9.2],
    calc: (tr, Tc) => {
      const sc = tr < 1;
      const delta0MeV = 1.764 * 0.08617 * Tc;
      const deltaT = sc
        ? delta0MeV * Math.sqrt(1 - Math.pow(tr, 4)) * Math.tanh(1.74 * Math.sqrt(1 / tr - 1))
        : 0;
      const HcRatio = sc ? 1 - tr * tr : 0;
      return {
        m: [
          ["Phase", sc ? "Superconducting" : "Normal Metal", ""],
          ["Gap Δ(T)", deltaT.toFixed(3), "meV"],
          ["Gap Δ(0)", delta0MeV.toFixed(3), "meV"],
          ["H_c(T)/H_c(0)", HcRatio.toFixed(3), ""],
        ],
        r1: Math.min(1, deltaT / Math.max(0.01, delta0MeV)),
        r2: tr / 1.1,
        curve: (x) => (x < 1 ? Math.sqrt(Math.max(0, 1 - Math.pow(x, 3.2))) : 0),
        axes: ["T / T_c", "Δ(T) / Δ(0)"],
        state: sc ? `Δ=${deltaT.toFixed(2)} meV` : "Normal State (Δ=0)",
        title: "Cooper Pair Condensation",
        body: "Near T_c the gap closes vertically with square-root BCS critical scaling while Meissner diamagnetism vanishes.",
        sum: `tr=${tr},Tc=${Tc}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-josephson-junction-ac",
    title: "Josephson Tunneling: DC/AC Phase & Shapiro Steps",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Devices",
    equation: "I = I_c sin φ  ·  dφ/dt = 2e V / ℏ",
    summary:
      "Explore macroscopic superconducting phase coherence across a thin oxide tunnel junction under DC and AC bias.",
    keyTakeaway:
      "Applying voltage V across a Josephson barrier generates a high-frequency AC supercurrent at 483.6 GHz per millivolt.",
    scene: "circuit_field",
    c1: ["Bias Voltage V", 0, 2.0, 0.05, "mV", 0.4],
    c2: ["Critical Current I_c", 0.1, 5.0, 0.1, "mA", 1.2],
    calc: (VmV, Ic) => {
      const freqGhz = 483.598 * VmV;
      const fluxQ_uWb = 2.0678;
      return {
        m: [
          ["Josephson Freq", freqGhz.toFixed(1), "GHz"],
          ["Critical I_c", Ic.toFixed(2), "mA"],
          ["Phi₀ Constant", fluxQ_uWb.toFixed(3), "fWb"],
          ["Junction Energy", (Ic * 0.329).toFixed(3), "meV"],
        ],
        r1: VmV / 2,
        r2: Ic / 5,
        curve: (x) => Ic * Math.sin(x * Math.PI * 2 * Math.max(1, VmV * 3)),
        axes: ["Time", "I(t) mA"],
        state: `f_J=${freqGhz.toFixed(0)} GHz @ ${VmV.toFixed(2)} mV`,
        title: "Macroscopic Quantum Phase",
        body: "Exact frequency-to-voltage proportionality 2e/h makes Josephson arrays the primary international voltage standard.",
        sum: `V=${VmV}mV,f=${freqGhz.toFixed(1)}GHz`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-debye-crystal-heat-capacity",
    title: "Debye Phonon Model & Crystal Specific Heat T³ Law",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Solid State Physics",
    equation: "C_v(T→0) ≈ (12π⁴/5) N k_B (T/Θ_D)³",
    summary:
      "Bridge cryogenic T³ lattice phonon heat capacity and the high-temperature classical Dulong–Petit plateau 3R.",
    keyTakeaway:
      "Freeze-out of high-frequency lattice phonons below the Debye temperature Θ_D explains why crystal heat capacity drops cleanly to zero as T → 0.",
    scene: "thermo_fluid",
    c1: ["Temperature T", 10, 800, 10, "K", 180],
    c2: ["Debye Temp Θ_D", 100, 1200, 20, "K", 343],
    calc: (T, thetaD) => {
      const x = thetaD / T;
      const cvNorm = 1 / (1 + Math.pow(x / 3.8, 3));
      const cvJ = 3 * 8.314 * cvNorm;
      return {
        m: [
          ["Molar C_v", cvJ.toFixed(2), "J/(mol·K)"],
          ["Dulong-Petit %", (cvNorm * 100).toFixed(1), "% of 3R"],
          ["Ratio T/Θ_D", (T / thetaD).toFixed(2), ""],
          ["Regime", T < thetaD * 0.2 ? "Quantum T³" : "Classical 3R", ""],
        ],
        r1: cvNorm,
        r2: T / 800,
        curve: (u) => {
          const tVal = 10 + u * 790;
          return 1 / (1 + Math.pow(thetaD / (tVal * 3.8), 3));
        },
        axes: ["Temp T", "C_v / 3R"],
        state: `C_v=${cvJ.toFixed(1)} J/mol·K (Θ_D=${thetaD}K)`,
        title: "Quantized Lattice Vibrations",
        body: "Diamond has Θ_D ≈ 2230 K, so its room-temperature heat capacity remains well below 3R.",
        sum: `T=${T},Cv=${cvJ.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-klein-gordon-relativity-disp",
    title: "Relativistic Dispersion, Compton & Klein–Gordon Modes",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Relativistic Quantum",
    equation: "E² = (pc)² + (m₀c²)²  ·  λ_C = h / (m₀c)",
    summary:
      "Examine relativistic energy-momentum hyperbolas and rest-mass gap for electrons, muons, and pions.",
    keyTakeaway:
      "Confining a quantum particle within half its Compton wavelength triggers pair production, marking the breakdown of single-particle QM.",
    scene: "energy_orbital",
    c1: ["Momentum pc", 0, 5.0, 0.1, "MeV", 1.2],
    c2: ["Rest Mass m₀c²", 0.1, 2.0, 0.05, "MeV", 0.511],
    calc: (pc, m0) => {
      const E = Math.sqrt(pc * pc + m0 * m0);
      const vg = pc / E;
      const vp = pc > 0 ? E / pc : 99;
      return {
        m: [
          ["Total Energy E", E.toFixed(3), "MeV"],
          ["Kinetic K", (E - m0).toFixed(3), "MeV"],
          ["Velocity v/c", vg.toFixed(3), "c"],
          ["Lorentz γ", (E / m0).toFixed(2), ""],
        ],
        r1: vg,
        r2: m0 / 2,
        curve: (x) => Math.sqrt(Math.pow(x * 5, 2) + m0 * m0),
        axes: ["Momentum pc", "E (MeV)"],
        state: `E=${E.toFixed(2)} MeV · v=${vg.toFixed(2)}c`,
        title: "Mass-Shell Hyperbola",
        body: "At low momentum E ≈ m₀c² + p²/2m₀, smoothly reducing to the non-relativistic Schrödinger parabola.",
        sum: `pc=${pc},E=${E.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-stern-gerlach-spin-projection",
    title: "Stern–Gerlach Spin-1/2 Measurement & Malus Quantum Projection",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Foundations",
    equation: "P(+θ) = cos²(θ / 2)  ·  P(−θ) = sin²(θ / 2)",
    summary:
      "Route spin-polarized silver atoms through sequential rotated inhomogeneous magnets to verify half-angle spinor probabilities.",
    keyTakeaway:
      "Spin-1/2 probability follows cos²(θ/2) rather than classical cos²θ, taking a full 720° rotation to return the spinor to +ψ.",
    scene: "circuit_field",
    c1: ["Analyzer Angle θ", 0, 180, 5, "deg", 60],
    c2: ["Beam Flux N₀", 100, 5000, 100, "atoms/s", 1000],
    calc: (deg, flux) => {
      const rad = (deg * Math.PI) / 180;
      const pUp = Math.pow(Math.cos(rad / 2), 2);
      const pDn = 1 - pUp;
      return {
        m: [
          ["P(|+θ⟩)", `${(pUp * 100).toFixed(1)}%`, ""],
          ["P(|−θ⟩)", `${(pDn * 100).toFixed(1)}%`, ""],
          ["Upper Count", Math.round(flux * pUp).toString(), "/s"],
          ["Exp. Value ⟨σ_θ⟩", Math.cos(rad).toFixed(3), "ℏ/2"],
        ],
        r1: pUp,
        r2: deg / 180,
        ang: deg,
        curve: (x) => Math.pow(Math.cos((x * Math.PI) / 2), 2),
        axes: ["Angle θ", "P(+θ)"],
        state: `P(+)=${(pUp * 100).toFixed(1)}% @ θ=${deg}°`,
        title: "Two-State Spinor Projection",
        body: "At θ = 90°, a z-polarized spin splits cleanly 50/50 into x+ and x− beams; blocking one path erases z-memory.",
        sum: `deg=${deg},Pup=${pUp.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-casimir-vacuum-fluctuations",
    title: "Casimir Zero-Point Vacuum Pressure Between Plates",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Field Theory",
    equation: "F / A = − π² ℏ c / (240 d⁴)",
    summary:
      "Compute attractive quantum vacuum electromagnetic pressure between closely spaced uncharged conducting plates.",
    keyTakeaway:
      "Excluding long-wavelength vacuum modes between nanoscale mirrors yields an inverse-fourth-power Casimir attraction.",
    scene: "circuit_field",
    c1: ["Plate Gap d", 10, 500, 10, "nm", 100],
    c2: ["Plate Area A", 0.1, 10, 0.1, "mm²", 1.0],
    calc: (dNm, Amm2) => {
      const d = dNm * 1e-9;
      const A = Amm2 * 1e-6;
      const P = (Math.PI * Math.PI * 1.0546e-34 * 3e8) / (240 * Math.pow(d, 4));
      const F = P * A;
      return {
        m: [
          ["Pressure |P|", P >= 1 ? P.toFixed(2) : P.toExponential(2), "Pa"],
          [
            "Force |F|",
            F >= 1e-3 ? `${(F * 1e3).toFixed(2)} mN` : `${(F * 1e6).toFixed(2)} μN`,
            "",
          ],
          ["Scaling", "∝ d⁻⁴", ""],
          ["Gap d", `${dNm}`, "nm"],
        ],
        r1: Math.min(1, 100 / dNm),
        r2: Amm2 / 10,
        curve: (x) => Math.pow(10 / (10 + x * 90), 4),
        axes: ["Gap d", "P_Casimir norm"],
        state: `|P|=${P >= 1 ? P.toFixed(1) + " Pa" : P.toExponential(1) + " Pa"}`,
        title: "Macroscopic Quantum Vacuum Effect",
        body: "At 10 nm separation, Casimir pressure exceeds one full atmosphere (~130 kPa), creating stiction in MEMS devices.",
        sum: `d=${dNm}nm,P=${P.toExponential(1)}`,
      };
    },
  }),

  // ── STATISTICAL MECHANICS, NUCLEAR & RELATIVITY (12) ────────────────────────
  buildScaleSpec({
    id: "phy-uni-partition-function-two-level",
    title: "Canonical Partition Function & Schottky Heat Anomaly",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Statistical Mechanics",
    equation: "Z = 1 + exp(−Δ / k_B T)  ·  C_v ∝ (Δ/kT)² e^(−Δ/kT) / Z²",
    summary:
      "Compute canonical thermodynamic observables (F, ⟨E⟩, S, C_v) directly from the microscopic partition function Z.",
    keyTakeaway:
      "Two-level quantum systems exhibit a distinct Schottky peak in heat capacity when thermal energy k_B T matches ~0.42 Δ.",
    scene: "thermo_fluid",
    c1: ["Ratio k_B T / Δ", 0.08, 3.0, 0.04, "", 0.45],
    c2: ["Level Gap Δ", 0.1, 5.0, 0.1, "meV", 1.0],
    calc: (tau, delta) => {
      const x = 1 / tau;
      const ex = Math.exp(-x);
      const Z = 1 + ex;
      const p1 = ex / Z;
      const Eavg = delta * p1;
      const cvNorm = (x * x * ex) / (Z * Z);
      return {
        m: [
          ["Partition Z", Z.toFixed(3), ""],
          ["Excited Pop p₁", (p1 * 100).toFixed(1), "%"],
          ["Mean ⟨E⟩", Eavg.toFixed(3), "meV"],
          ["Schottky C_v/k_B", cvNorm.toFixed(3), ""],
        ],
        r1: p1,
        r2: cvNorm / 0.45,
        curve: (u) => {
          const t = 0.08 + u * 2.92;
          const q = 1 / t;
          return (q * q * Math.exp(-q)) / Math.pow(1 + Math.exp(-q), 2);
        },
        axes: ["k_B T / Δ", "C_v / k_B"],
        state: `Z=${Z.toFixed(2)} · C_v=${cvNorm.toFixed(3)} k_B`,
        title: "Statistical Bridge Z → Thermo",
        body: "At high temperatures both states populate 50/50 and energy saturates, forcing Schottky heat capacity back toward zero.",
        sum: `tau=${tau},Cv=${cvNorm.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-ising-2d-curie-transition",
    title: "Ising Ferromagnet & Curie Critical Exponent Transition",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Statistical Mechanics",
    equation: "M(T) = (1 − sinh⁻⁴(2J / k_B T))^(1/8)  ·  T_c = 2.269 J/k_B",
    summary:
      "Visualize Onsager’s exact 2D Ising spontaneous magnetization order parameter vanishing at the Curie phase transition.",
    keyTakeaway:
      "At T_c, spin correlation length diverges to infinity and magnetization collapses with critical exponent β = 1/8.",
    scene: "circuit_field",
    c1: ["Temp k_B T / J", 0.5, 3.5, 0.05, "", 1.8],
    c2: ["Coupling J", 1, 25, 1, "meV", 10],
    calc: (tJ, Jmev) => {
      const Tc = 2.269185;
      let mag = 0;
      if (tJ < Tc) {
        const s = Math.sinh(2 / tJ);
        const inside = 1 - Math.pow(s, -4);
        mag = inside > 0 ? Math.pow(inside, 0.125) : 0;
      }
      return {
        m: [
          ["Order Param |M|", mag.toFixed(3), "M₀"],
          ["Phase", tJ < Tc ? "Ferromagnetic" : "Paramagnetic", ""],
          ["Curie T_c", `${(Tc * Jmev * 11.6).toFixed(0)}`, "K"],
          ["Reduced t=(T−Tc)/Tc", ((tJ - Tc) / Tc).toFixed(2), ""],
        ],
        r1: mag,
        r2: tJ / 3.5,
        curve: (x) => {
          const tv = 0.5 + x * 3;
          if (tv >= Tc) return 0;
          const val = 1 - Math.pow(Math.sinh(2 / tv), -4);
          return val > 0 ? Math.pow(val, 0.125) : 0;
        },
        axes: ["k_B T / J", "|M| / M₀"],
        state: `|M|=${mag.toFixed(3)} (${tJ < Tc ? "Ordered" : "Disordered"})`,
        title: "Spontaneous Symmetry Breaking",
        body: "Below T_c, collective exchange coupling J locks macroscopic spin order; above T_c, thermal entropy restores symmetry.",
        sum: `tJ=${tJ},M=${mag.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-bose-einstein-condensate",
    title: "Bose–Einstein Condensation & Critical Temperature",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Gases",
    equation: "N₀ / N = 1 − (T / T_c)^(3/2)  (T < T_c)",
    summary:
      "Track macroscopic ground-state occupancy N₀/N as ultracold trapped bosons cross the BEC transition temperature.",
    keyTakeaway:
      "When thermal de Broglie wavelength exceeds interparticle spacing, bosons collapse collectively into a single quantum ground state.",
    scene: "thermo_fluid",
    c1: ["Reduced T / T_c", 0.05, 1.5, 0.05, "", 0.45],
    c2: ["Cloud Density n", 0.1, 10, 0.2, "×10¹⁴ cm⁻³", 2.0],
    calc: (tr, n14) => {
      const cond = tr < 1 ? 1 - Math.pow(tr, 1.5) : 0;
      const TcUk = 0.28 * Math.pow(n14, 2 / 3);
      return {
        m: [
          ["Condensate N₀/N", (cond * 100).toFixed(1), "%"],
          ["Thermal N_th/N", ((1 - cond) * 100).toFixed(1), "%"],
          ["Est. T_c (⁸⁷Rb)", TcUk.toFixed(2), "μK"],
          ["Regime", tr < 1 ? "BEC Coherent" : "Thermal Bose", ""],
        ],
        r1: cond,
        r2: tr / 1.5,
        curve: (x) => {
          const t = x * 1.5;
          return t < 1 ? 1 - Math.pow(t, 1.5) : 0;
        },
        axes: ["T / T_c", "N₀ / N"],
        state: `Condensate ${(cond * 100).toFixed(1)}%`,
        title: "Macroscopic Wavefunction Overlap",
        body: "Unlike fermions blocked by Pauli exclusion, integer-spin bosons pile coherently into k = 0.",
        sum: `tr=${tr},N0=${(cond * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-planck-chemical-potential-photons",
    title: "Blackbody Photon Gas Thermodynamics & Entropy",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Statistical Mechanics",
    equation: "u = a T⁴  ·  P = u / 3  ·  s = (4/3) a T³",
    summary:
      "Calculate radiation energy density, photon pressure, and entropy density inside a relativistic cavity photon gas.",
    keyTakeaway:
      "Radiation pressure scales as T⁴ with chemical potential μ = 0 because photons can be freely created and absorbed by cavity walls.",
    scene: "thermo_fluid",
    c1: ["Temperature T", 300, 6000, 100, "K", 3000],
    c2: ["Cavity Volume V", 0.1, 5.0, 0.1, "m³", 1.0],
    calc: (T, V) => {
      const a = 7.5657e-16;
      const u = a * Math.pow(T, 4);
      const P = u / 3;
      const nPhotCm3 = 20.29 * Math.pow(T, 3);
      return {
        m: [
          ["Energy Density u", u.toExponential(2), "J/m³"],
          ["Rad. Pressure P", P.toExponential(2), "Pa"],
          ["Total Energy U", (u * V).toExponential(2), "J"],
          ["Photons n_γ", nPhotCm3.toExponential(2), "cm⁻³"],
        ],
        r1: Math.pow(T / 6000, 2),
        r2: V / 5,
        curve: (x) => Math.pow(x, 4),
        axes: ["T / T_max", "u / u_max"],
        state: `u=${u.toExponential(1)} J/m³ @ ${T} K`,
        title: "Ultrarelativistic Photon Gas",
        body: "Relativistic radiation pressure equals one-third of energy density (w = 1/3), driving massive star stability.",
        sum: `T=${T},u=${u.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-langevin-brownian-diffusion",
    title: "Langevin Brownian Motion & Einstein–Smoluchowski Diffusion",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Non-Equilibrium StatMech",
    equation: "⟨x²(t)⟩ = 2 D t  ·  D = k_B T / (6π η r)",
    summary:
      "Link microscopic thermal fluctuation forces to macroscopic diffusive mean-squared displacement via the fluctuation-dissipation theorem.",
    keyTakeaway:
      "Root-mean-square diffusion distance grows only as √t, making passive diffusion fast at cellular microns yet slow at meter scales.",
    scene: "thermo_fluid",
    c1: ["Temperature T", 250, 400, 5, "K", 300],
    c2: ["Particle Radius r", 5, 500, 5, "nm", 50],
    calc: (T, rNm) => {
      const D = (1.3806e-23 * T) / (6 * Math.PI * 0.001 * rNm * 1e-9);
      const rms1s = Math.sqrt(2 * D * 1) * 1e6;
      const time1mm = (1e-3 * 1e-3) / (2 * D);
      return {
        m: [
          ["Diffusion D", (D * 1e12).toFixed(2), "μm²/s"],
          ["1s RMS Drift", rms1s.toFixed(2), "μm"],
          ["Time for 1mm", time1mm.toFixed(0), "s"],
          ["Temp T", `${T}`, "K"],
        ],
        r1: Math.min(1, (D * 1e12) / 50),
        r2: rNm / 500,
        curve: (x) => Math.sqrt(x),
        axes: ["Time t", "√⟨x²⟩ norm"],
        state: `D=${(D * 1e12).toFixed(2)} μm²/s`,
        title: "Fluctuation–Dissipation Relation",
        body: "The same fluid viscosity η that damps drift also regulates the random thermal kicks driving diffusion.",
        sum: `D=${(D * 1e12).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-semi-empirical-mass-weizsacker",
    title: "Nuclear Semi-Empirical Mass Formula & Valley of Stability",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Nuclear Physics",
    equation: "B(A,Z) = a_V A − a_S A^(2/3) − a_C Z²A^(−1/3) − a_A (N−Z)²/A ± δ",
    summary:
      "Evaluate volume, surface, Coulomb, and asymmetry nuclear binding contributions to locate the beta-stable proton ratio.",
    keyTakeaway:
      "Growing Coulomb repulsion in heavy nuclei forces optimal neutron excess N > Z to preserve nuclear binding.",
    scene: "energy_orbital",
    c1: ["Mass Number A", 12, 240, 2, "nucleons", 56],
    c2: ["Proton Number Z", 6, 94, 1, "protons", 26],
    calc: (A, Z) => {
      const safeZ = Math.min(A - 2, Z);
      const N = A - safeZ;
      const B =
        15.8 * A -
        18.3 * Math.pow(A, 2 / 3) -
        0.714 * ((safeZ * safeZ) / Math.cbrt(A)) -
        23.2 * (Math.pow(N - safeZ, 2) / A);
      const ba = Math.max(0, B / A);
      const zOpt = A / (2 + 0.0155 * Math.pow(A, 2 / 3));
      return {
        m: [
          ["B / A", ba.toFixed(3), "MeV/nuc"],
          ["Total Binding B", B.toFixed(1), "MeV"],
          ["Optimal Z*", zOpt.toFixed(1), ""],
          [
            "Beta Tendency",
            safeZ > zOpt + 1 ? "β⁺ / EC" : safeZ < zOpt - 1 ? "β⁻" : "Stable Valley",
            "",
          ],
        ],
        r1: ba / 9.0,
        r2: A / 240,
        curve: (x) => {
          const aVal = 12 + x * 228;
          const zO = aVal / (2 + 0.0155 * Math.pow(aVal, 2 / 3));
          return (
            (15.8 * aVal - 18.3 * Math.pow(aVal, 2 / 3) - 0.714 * ((zO * zO) / Math.cbrt(aVal))) /
            aVal
          );
        },
        axes: ["Mass A", "B/A (MeV)"],
        state: `B/A=${ba.toFixed(2)} MeV · Z*=${zOpt.toFixed(1)}`,
        title: "Liquid-Drop Nuclear Energetics",
        body: "Peak binding per nucleon (~8.8 MeV) occurs near iron-56, separating exothermic fusion from exothermic fission.",
        sum: `A=${A},Z=${safeZ},BA=${ba.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-rutherford-differential-scattering",
    title: "Rutherford Differential Scattering Cross-Section",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Particle & Nuclear Physics",
    equation: "dσ / dΩ = [Z₁ Z₂ e² / (16π ε₀ E)]² · sin⁻⁴(θ / 2)",
    summary:
      "Analyze point-nucleus Coulomb scattering probability across scattering angle θ and projectile kinetic energy E.",
    keyTakeaway:
      "Backward large-angle scattering events (θ → 180°) proved atomic positive charge is packed inside a femtometer nucleus.",
    scene: "energy_orbital",
    c1: ["Scattering Angle θ", 10, 175, 5, "deg", 45],
    c2: ["Alpha Energy E", 2, 15, 0.5, "MeV", 5.5],
    calc: (deg, EMev) => {
      const rad = (deg * Math.PI) / 180;
      const Z2 = 79;
      const dminFm = (1.44 * 2 * Z2) / EMev;
      const factor = Math.pow(dminFm / 4, 2) / Math.pow(Math.sin(rad / 2), 4);
      const barns = factor / 100;
      return {
        m: [
          ["dσ / dΩ", barns > 100 ? barns.toFixed(0) : barns.toFixed(3), "b/sr"],
          ["Closest r_min", dminFm.toFixed(1), "fm"],
          ["sin⁻⁴(θ/2)", (1 / Math.pow(Math.sin(rad / 2), 4)).toFixed(1), ""],
          ["Target", "⁷⁹Au Foil", ""],
        ],
        r1: deg / 175,
        r2: EMev / 15,
        ang: deg,
        curve: (x) => Math.min(20, 1 / Math.pow(Math.sin(((15 + x * 160) * Math.PI) / 360), 4)),
        axes: ["Angle θ", "dσ/dΩ rel"],
        state: `dσ/dΩ=${barns > 10 ? barns.toFixed(1) : barns.toFixed(3)} b/sr`,
        title: "Inverse Fourth-Power Sine Law",
        body: "When alpha energy exceeds the Coulomb barrier (~20 MeV on gold), nuclear diffraction deviates from pure Rutherford behavior.",
        sum: `deg=${deg},dmin=${dminFm.toFixed(1)}fm`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-lawson-fusion-triple-product",
    title: "D–T Fusion Lawson Criterion & Triple Product",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Fusion Energy",
    equation: "n T τ_E ≥ 3 × 10²¹ keV·s/m³",
    summary:
      "Balance plasma density, ion temperature, and magnetic confinement time τ_E toward fusion breakeven and ignition.",
    keyTakeaway:
      "D–T fusion reactivity peaks around 15–25 keV (~180 million K) where tunneling clears the Coulomb barrier before bremsstrahlung losses dominate.",
    scene: "thermo_fluid",
    c1: ["Ion Temp T", 5, 50, 1, "keV", 15],
    c2: ["n · τ_E Product", 0.5, 5.0, 0.1, "×10²⁰ s/m³", 2.2],
    calc: (Tkev, nTau20) => {
      const triple = Tkev * nTau20 * 1e20;
      const qFactor = (triple / 3e21) * 10 * Math.exp(-Math.pow((Tkev - 18) / 22, 2));
      const ign = triple >= 3e21;
      return {
        m: [
          ["n T τ_E", triple.toExponential(2), "keV·s/m³"],
          ["Est. Fusion Q", qFactor.toFixed(2), ""],
          ["Temp (MK)", `${(Tkev * 11.6).toFixed(0)}`, "MK"],
          ["Regime", ign ? "Ignition Target" : "Sub-Ignition", ""],
        ],
        r1: Math.min(1, triple / 5e21),
        r2: Tkev / 50,
        curve: (x) => {
          const t = 5 + x * 45;
          return Math.exp(-Math.pow((t - 18) / 18, 2));
        },
        axes: ["Temp (keV)", "Reactivity ⟨σv⟩"],
        state: `nTτ=${triple.toExponential(1)} · Q≈${qFactor.toFixed(1)}`,
        title: "Magnetic Confinement Ignition",
        body: "Tokamaks like ITER aim for Q ≥ 10 by maintaining high plasma confinement τ_E via superconducting toroidal fields.",
        sum: `triple=${triple.toExponential(1)},Q=${qFactor.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-breit-wigner-resonance",
    title: "Relativistic Breit–Wigner Particle Resonance Peak",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Particle Physics",
    equation: "σ(E) = σ_max · (Γ² / 4) / [(E − M₀)² + Γ² / 4]",
    summary:
      "Extract unstable particle lifetime τ = ℏ/Γ directly from the Lorentzian energy width Γ of a collider resonance.",
    keyTakeaway:
      "Short-lived strong-force resonances have broad MeV decay widths, whereas weak-decay Z bosons exhibit narrow widths.",
    scene: "wave_optics",
    c1: ["Center Energy E", 85, 97, 0.2, "GeV", 91.2],
    c2: ["Decay Width Γ", 0.5, 6.0, 0.1, "GeV", 2.5],
    calc: (E, gamma) => {
      const M0 = 91.188;
      const sigmaRel = (gamma * gamma * 0.25) / (Math.pow(E - M0, 2) + gamma * gamma * 0.25);
      const tauS = 6.582e-25 / gamma;
      return {
        m: [
          ["Rel. Cross Sec", (sigmaRel * 100).toFixed(1), "% peak"],
          ["Lifetime τ = ℏ/Γ", tauS.toExponential(2), "s"],
          ["Detuning E−M₀", (E - M0).toFixed(2), "GeV"],
          ["Width Γ", gamma.toFixed(1), "GeV"],
        ],
        r1: sigmaRel,
        r2: gamma / 6,
        curve: (x) => {
          const e = 85 + x * 12;
          return (gamma * gamma * 0.25) / (Math.pow(e - M0, 2) + gamma * gamma * 0.25);
        },
        axes: ["√s (GeV)", "σ / σ_max"],
        state: `σ=${(sigmaRel * 100).toFixed(0)}% · τ=${tauS.toExponential(1)}s`,
        title: "Energy–Time Uncertainty Width",
        body: "Measuring the Z boson FWHM Γ = 2.495 GeV reveals exactly three light neutrino families.",
        sum: `E=${E},G=${gamma}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-lorentz-boost-four-momentum",
    title: "Lorentz Boosts & Four-Momentum Conservation",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Special Relativity",
    equation: "E′ = γ(E − β pc)  ·  s = (p₁ + p₂)² = M_inv² c⁴",
    summary:
      "Transform particle four-vectors across boosted frames and verify invariance of rest mass E² − (pc)².",
    keyTakeaway:
      "Colliding beams achieve dramatically higher center-of-mass invariant energy √s than striking a stationary fixed target.",
    scene: "kinematics_motion",
    c1: ["Beam Energy E", 1, 50, 1, "GeV", 10],
    c2: ["Boost β = v/c", 0, 0.98, 0.02, "c", 0.8],
    mode: ["Head-On Collider", "Fixed Target"],
    calc: (E, beta, _, m) => {
      const mP = 0.938;
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      const sqrtS = m === "a" ? 2 * E : Math.sqrt(2 * mP * mP + 2 * E * mP);
      return {
        m: [
          ["√s Available", sqrtS.toFixed(2), "GeV"],
          ["Lorentz γ", gamma.toFixed(2), ""],
          ["Time Dilation", `${gamma.toFixed(2)}×`, ""],
          ["Mode", m === "a" ? "2·E_beam" : "√(2mE)", ""],
        ],
        r1: Math.min(1, sqrtS / 100),
        r2: beta,
        curve: (x) => {
          const eb = 1 + x * 49;
          return m === "a" ? 2 * eb : Math.sqrt(2 * mP * mP + 2 * eb * mP);
        },
        axes: ["Beam E (GeV)", "√s (GeV)"],
        state: `√s=${sqrtS.toFixed(1)} GeV (γ=${gamma.toFixed(1)})`,
        title: "Relativistic Invariant Mass",
        body: "In fixed-target collisions most beam energy goes into forward center-of-mass kinetic recoil instead of new particle creation.",
        sum: `E=${E},sqrtS=${sqrtS.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-hawking-bekenstein-thermo",
    title: "Black Hole Hawking Temperature & Bekenstein Entropy",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Quantum Gravity",
    equation: "T_H = ℏ c³ / (8π G M k_B)  ·  S_BH = k_B c³ A / (4 G ℏ)",
    summary:
      "Bridge General Relativity and Quantum Thermodynamics by scaling Hawking temperature and area entropy with black hole mass.",
    keyTakeaway:
      "Smaller black holes shine hotter and evaporate catastrophically faster (τ_evap ∝ M³), whereas supermassive black holes sit far colder than the CMB.",
    scene: "stellar_cosmos",
    c1: ["Mass log₁₀(M / M☉)", -15, 9, 0.5, "log M☉", 1],
    c2: ["Spin Parameter a*", 0, 0.99, 0.03, "", 0.2],
    calc: (logM, aStar) => {
      const Msolar = Math.pow(10, logM);
      const TH = 6.169e-8 / Msolar;
      const rsKm = 2.953 * Msolar;
      const areaFactor = 0.5 * (1 + Math.sqrt(1 - aStar * aStar));
      return {
        m: [
          ["Hawking T_H", TH > 1e3 || TH < 1e-3 ? TH.toExponential(2) : TH.toFixed(4), "K"],
          [
            "Horizon r_+",
            rsKm * areaFactor < 1e-3
              ? `${(rsKm * areaFactor * 1e6).toFixed(2)} mm`
              : `${(rsKm * areaFactor).toFixed(2)} km`,
            "",
          ],
          [
            "Mass",
            Msolar > 1e3 || Msolar < 1e-3 ? Msolar.toExponential(1) : Msolar.toFixed(1),
            "M☉",
          ],
          ["Spin Horizon", `${(areaFactor * 100).toFixed(0)}% r_s`, ""],
        ],
        r1: (logM + 15) / 24,
        r2: aStar,
        curve: (x) => 1 / Math.pow(10, -1 + x * 4),
        axes: ["Mass Scale", "T_H rel"],
        state: `T_H=${TH.toExponential(1)} K`,
        title: "Horizon Area Thermodynamics",
        body: "Entropy scales with surface area A rather than volume, motivating the holographic principle in quantum gravity.",
        sum: `logM=${logM},TH=${TH.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "phy-uni-michelson-gw-strain-arm",
    title: "Laser Interferometer Gravitational-Wave Strain Sensitivity",
    discipline: "Physics",
    level: "University / Open",
    subfield: "Precision Metrology",
    equation: "ΔL = ½ h L  ·  Δφ = (4π / λ) ΔL",
    summary:
      "Compute optical arm displacement ΔL and quantum shot-noise limits for kilometer-scale LIGO gravitational-wave interferometers.",
    keyTakeaway:
      "Measuring strain h ~ 10⁻²¹ over a 4 km arm requires detecting displacements a thousand times smaller than a single proton.",
    scene: "wave_optics",
    c1: ["GW Strain log₁₀(h)", -23, -18, 0.2, "", -21],
    c2: ["Arm Length L", 1, 10, 0.5, "km", 4.0],
    calc: (logH, Lkm) => {
      const h = Math.pow(10, logH);
      const dL = 0.5 * h * Lkm * 1000;
      const dPhi = (4 * Math.PI * dL) / 1064e-9;
      return {
        m: [
          ["Arm Shift ΔL", dL.toExponential(2), "m"],
          ["Optical Δφ", dPhi.toExponential(2), "rad"],
          ["Proton Widths", (dL / 8.4e-16).toExponential(2), "r_p"],
          ["Strain h", h.toExponential(1), ""],
        ],
        r1: (logH + 23) / 5,
        r2: Lkm / 10,
        curve: (x) => Math.sin(x * Math.PI * 6) * Math.exp(x * 1.4 - 1.4),
        axes: ["Inspiral Time", "Strain h(t)"],
        state: `ΔL=${dL.toExponential(1)} m (${Lkm} km arm)`,
        title: "Sub-Attometer Interferometry",
        body: "Fabry–Pérot arm cavities fold laser light ~300 times to boost effective arm length and phase accumulation.",
        sum: `h=1e${logH},dL=${dL.toExponential(1)}`,
      };
    },
  }),
];
