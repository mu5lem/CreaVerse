import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const CHEMISTRY_SCALE_UNI: ScaleLabSpec[] = [
  // ── PHYSICAL, QUANTUM & STATISTICAL CHEMISTRY (16) ──────────────────────────
  buildScaleSpec({
    id: "chem-uni-schrodinger-huckel-pi",
    title: "Hückel Molecular Orbital π-System Delocalization",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Quantum Chemistry",
    equation: "E_k = α + 2β cos(kπ / (N + 1))",
    summary:
      "Compute conjugated linear polyene π orbital energies, HOMO–LUMO optical gaps, and delocalization stabilization.",
    keyTakeaway:
      "Extending conjugation N narrows the HOMO–LUMO gap, shifting UV-Vis absorption cleanly into visible colors.",
    scene: "energy_orbital",
    c1: ["Conjugated Carbons N", 2, 16, 2, "atoms", 6],
    c2: ["Resonance |β|", 2.0, 3.2, 0.1, "eV", 2.6],
    calc: (N, beta) => {
      const kHomo = N / 2;
      const kLumo = N / 2 + 1;
      const eHomo = 2 * beta * Math.cos((kHomo * Math.PI) / (N + 1));
      const eLumo = 2 * beta * Math.cos((kLumo * Math.PI) / (N + 1));
      const gap = eHomo - eLumo;
      const lamNm = 1240 / Math.max(0.1, gap);
      return {
        m: [
          ["HOMO−LUMO ΔE", gap.toFixed(2), "eV"],
          ["λ_max Abs.", lamNm.toFixed(0), "nm"],
          ["π Electrons", `${N}`, "e⁻"],
          ["Levels", `${N}`, "MOs"],
        ],
        r1: Math.min(1, lamNm / 750),
        r2: N / 16,
        curve: (x) => {
          const nVal = 2 + Math.round(x * 7) * 2;
          return (
            2 *
            beta *
            (Math.cos(((nVal / 2) * Math.PI) / (nVal + 1)) -
              Math.cos(((nVal / 2 + 1) * Math.PI) / (nVal + 1)))
          );
        },
        axes: ["Chain N", "ΔE (eV)"],
        state: `ΔE=${gap.toFixed(2)} eV · λ=${lamNm.toFixed(0)} nm`,
        title: "Conjugated Band Gap Narrowing",
        body: "Carotenoids with 11 conjugated double bonds absorb blue light (~460 nm) and appear brilliant orange.",
        sum: `N=${N},lam=${lamNm.toFixed(0)}nm`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-harmonic-morse-anharmonic",
    title: "Morse Potential & Anharmonic Vibrational Overtones",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Molecular Spectroscopy",
    equation: "V(r) = D_e [1 − exp(−a(r − r_e))]²",
    summary:
      "Contrast quadratic harmonic potentials against realistic Morse bond dissociation and shrinking vibrational spacing.",
    keyTakeaway:
      "Anharmonicity x_e compresses higher vibrational levels together until the bond dissociates smoothly at energy D_e.",
    scene: "energy_orbital",
    c1: ["Dissociation D_e", 1.5, 9.5, 0.25, "eV", 4.5],
    c2: ["Vibration State v", 0, 10, 1, "", 2],
    calc: (De, v) => {
      const xe = 0.025;
      const hw = 0.32;
      const Ev = hw * (v + 0.5) - xe * hw * Math.pow(v + 0.5, 2);
      const bound = Ev < De;
      return {
        m: [
          ["Energy E_v", Math.min(De, Ev).toFixed(3), "eV"],
          ["Harmonic v", (hw * (v + 0.5)).toFixed(3), "eV"],
          ["Well Depth D_e", De.toFixed(2), "eV"],
          ["Bond Status", bound ? "Bound State" : "Dissociated", ""],
        ],
        r1: Math.min(1, Ev / De),
        r2: v / 10,
        curve: (x) => {
          const dr = (x - 0.3) * 3.5;
          return Math.min(1.3, Math.pow(1 - Math.exp(-1.5 * dr), 2));
        },
        axes: ["r − r_e", "V(r)/D_e"],
        state: `v=${v} · E_v=${Ev.toFixed(2)} eV`,
        title: "Bond Dissociation Convergence",
        body: "Allowed Δv = ±2 overtones appear in IR spectra specifically because real molecular bonds deviate from a parabola.",
        sum: `De=${De},v=${v}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-rotational-microwave-spectrum",
    title: "Rigid Rotor Rotational Constant & J-Spectrum",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Molecular Spectroscopy",
    equation: "E_J = B J(J + 1)  ·  Δν = 2 B (J + 1)",
    summary:
      "Model pure rotational microwave transitions of diatomic dipoles and see how isotope substitution shifts bond-length spacing 2B.",
    keyTakeaway:
      "Heavier reduced mass μ shrinks rotational constant B, crowding rotational lines closer together for isotopic mass determination.",
    scene: "wave_optics",
    c1: ["Bond Length r₀", 0.9, 2.2, 0.05, "Å", 1.28],
    c2: ["Reduced Mass μ", 0.8, 12.0, 0.2, "amu", 1.0],
    calc: (rA, mu) => {
      const I_amuA2 = mu * rA * rA;
      const B_ghz = 505.38 / I_amuA2;
      const spacing = 2 * B_ghz;
      return {
        m: [
          ["Rot. Const B", B_ghz.toFixed(2), "GHz"],
          ["Line Spacing 2B", spacing.toFixed(2), "GHz"],
          ["J=0→1 Freq", spacing.toFixed(2), "GHz"],
          ["Inertia I", I_amuA2.toFixed(2), "amu·Å²"],
        ],
        r1: Math.min(1, B_ghz / 400),
        r2: rA / 2.2,
        curve: (x) => {
          let sum = 0;
          for (let j = 1; j <= 6; j++) {
            const pos = j / 7;
            sum +=
              (2 * j + 1) * Math.exp(-0.08 * j * (j + 1)) * Math.exp(-Math.pow((x - pos) * 28, 2));
          }
          return sum;
        },
        axes: ["Freq ν / 2B", "Intensity"],
        state: `B=${B_ghz.toFixed(1)} GHz · Δν=${spacing.toFixed(1)} GHz`,
        title: "Thermal J-State Population",
        body: "Degeneracy (2J+1) initially boosts line intensities before the Boltzmann factor takes over at high J.",
        sum: `B=${B_ghz.toFixed(1)}GHz`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-langmuir-adsorption-isotherm",
    title: "Langmuir & BET Surface Adsorption Isotherms",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Surface Chemistry",
    equation: "θ = (K P) / (1 + K P)",
    summary:
      "Analyze fractional catalytic surface coverage θ across gas pressure P and adsorption equilibrium constant K.",
    keyTakeaway:
      "At low pressure coverage rises linearly with P, saturating toward a complete monolayer θ → 1 as sites fill.",
    scene: "reaction_vessel",
    c1: ["Pressure P", 0.05, 10.0, 0.1, "bar", 1.5],
    c2: ["Adsorption K", 0.1, 8.0, 0.1, "bar⁻¹", 2.0],
    calc: (P, K) => {
      const theta = (K * P) / (1 + K * P);
      const halfP = 1 / K;
      return {
        m: [
          ["Coverage θ", (theta * 100).toFixed(1), "%"],
          ["Free Sites 1−θ", ((1 - theta) * 100).toFixed(1), "%"],
          ["Half-Sat P_½", halfP.toFixed(2), "bar"],
          ["Order in P", theta < 0.2 ? "~1st Order" : theta > 0.8 ? "~0th Order" : "Mixed", ""],
        ],
        r1: theta,
        r2: K / 8,
        curve: (x) => (K * (x * 10)) / (1 + K * (x * 10)),
        axes: ["Pressure (bar)", "Coverage θ"],
        state: `θ=${(theta * 100).toFixed(1)}% @ ${P.toFixed(1)} bar`,
        title: "Heterogeneous Catalysis Kinetics",
        body: "When reactants saturate surface sites (θ → 1), catalytic reaction rate shifts to zero-order in gas pressure.",
        sum: `P=${P},theta=${(theta * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-butler-volmer-overpotential",
    title: "Butler–Volmer Electrode Kinetics & Tafel Overpotential",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Electrochemistry",
    equation: "j = j₀ [exp(α n F η / RT) − exp(−(1−α) n F η / RT)]",
    summary:
      "Model electrochemical current density versus activation overpotential η for batteries, fuel cells, and electrolyzers.",
    keyTakeaway:
      "Better electrocatalysts boost exchange current j₀ by orders of magnitude, shrinking voltage loss at high load.",
    scene: "reaction_vessel",
    c1: ["Overpotential η", -0.4, 0.4, 0.02, "V", 0.15],
    c2: ["Transfer α", 0.2, 0.8, 0.05, "", 0.5],
    calc: (eta, alpha) => {
      const fRT = 38.92;
      const j0 = 1.0;
      const jAn = j0 * Math.exp(alpha * fRT * eta);
      const jCat = j0 * Math.exp(-(1 - alpha) * fRT * eta);
      const jNet = jAn - jCat;
      const tafelMv = 59.1 / alpha;
      return {
        m: [
          ["Net j / j₀", Math.abs(jNet) > 1000 ? jNet.toExponential(2) : jNet.toFixed(2), ""],
          ["Tafel Slope", tafelMv.toFixed(0), "mV/dec"],
          ["Overpotential η", eta.toFixed(2), "V"],
          ["Regime", Math.abs(eta) < 0.02 ? "Linear Ohmic" : "Exponential Tafel", ""],
        ],
        r1: Math.min(1, Math.log10(1 + Math.abs(jNet)) / 6),
        r2: alpha,
        curve: (x) => {
          const e = -0.3 + x * 0.6;
          return Math.tanh(e * 6);
        },
        axes: ["Overpot η (V)", "Current Sign"],
        state: `j/j₀=${Math.abs(jNet) > 99 ? jNet.toExponential(1) : jNet.toFixed(1)} @ η=${eta.toFixed(2)}V`,
        title: "Activation Barrier Asymmetry",
        body: "Transfer coefficient α sets how symmetrically applied voltage lowers the anodic versus cathodic transition barrier.",
        sum: `eta=${eta},alpha=${alpha}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-debye-huckel-activity",
    title: "Debye–Hückel Ionic Strength & Activity Coefficients",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Solution Thermodynamics",
    equation: "log₁₀ γ_± = −A |z₊ z₋| √I / (1 + √I)",
    summary:
      "Correct ideal concentrations to thermodynamic activities as electrostatic ion atmospheres shield multivalent electrolytes.",
    keyTakeaway:
      "Multivalent salts like MgSO₄ (|z₊z₋|=4) experience far stronger non-ideal activity suppression than NaCl at equal molarity.",
    scene: "reaction_vessel",
    c1: ["Ionic Strength I", 0.001, 0.5, 0.005, "M", 0.05],
    c2: ["Charge |z₊z₋|", 1, 6, 1, "", 2],
    calc: (I, zProd) => {
      const A = 0.509;
      const logG = (-A * zProd * Math.sqrt(I)) / (1 + Math.sqrt(I));
      const gamma = Math.pow(10, logG);
      return {
        m: [
          ["Activity γ_±", gamma.toFixed(3), ""],
          ["log₁₀ γ_±", logG.toFixed(3), ""],
          ["Ionic Strength I", I.toFixed(3), "M"],
          ["Eff. Activity %", (gamma * 100).toFixed(1), "% of conc."],
        ],
        r1: gamma,
        r2: zProd / 6,
        curve: (x) =>
          Math.pow(
            10,
            (-A * zProd * Math.sqrt(0.001 + x * 0.499)) / (1 + Math.sqrt(0.001 + x * 0.499)),
          ),
        axes: ["Ionic Str I", "Activity γ_±"],
        state: `γ_±=${gamma.toFixed(3)} (|z₊z₋|=${zProd})`,
        title: "Electrostatic Ion Atmosphere",
        body: "Shielding lowers chemical potential of dissolved ions, increasing mineral solubility (the diverse-ion salt effect).",
        sum: `I=${I},gamma=${gamma.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-lindemann-unimolecular-kinetics",
    title: "Lindemann–Hinshelwood Unimolecular Pressure Falloff",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Chemical Kinetics",
    equation: "k_uni = k₁ k₂ [M] / (k₋₁ [M] + k₂)",
    summary:
      "Trace unimolecular gas isomerization shifting from second-order at low pressure to first-order at high bath-gas pressure.",
    keyTakeaway:
      "At low pressure, collisional activation limits the rate; at high pressure, excited molecules equilibrate before unimolecular decay.",
    scene: "gas_phase",
    c1: ["Bath Pressure [M]", 0.01, 10.0, 0.1, "bar", 1.2],
    c2: ["Ratio k₋₁ / k₂", 0.1, 5.0, 0.1, "bar⁻¹", 1.5],
    calc: (P, kRatio) => {
      const kEff = (kRatio * P) / (1 + kRatio * P);
      return {
        m: [
          ["k_uni / k_∞", (kEff * 100).toFixed(1), "%"],
          [
            "Order Behavior",
            kEff < 0.25 ? "2nd Order" : kEff > 0.75 ? "1st Order" : "Falloff Region",
            "",
          ],
          ["Falloff P_½", (1 / kRatio).toFixed(2), "bar"],
          ["Collision [M]", P.toFixed(2), "bar"],
        ],
        r1: kEff,
        r2: kRatio / 5,
        curve: (x) => (kRatio * x * 10) / (1 + kRatio * x * 10),
        axes: ["Bath [M]", "k_uni / k_∞"],
        state: `k_uni=${(kEff * 100).toFixed(1)}% k_∞`,
        title: "Collisional Activation Bottleneck",
        body: "Tropospheric and combustion reactions operate across this exact pressure-dependent falloff transition.",
        sum: `P=${P},kEff=${kEff.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-eyring-transition-state-theory",
    title: "Eyring Transition-State Theory & Activation Entropy",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Chemical Kinetics",
    equation: "k = (k_B T / h) exp(ΔS‡ / R) exp(−ΔH‡ / RT)",
    summary:
      "Separate enthalpic barrier ΔH‡ from entropic ordering ΔS‡ using Eyring-Polanyi absolute rate theory.",
    keyTakeaway:
      "Negative ΔS‡ slows bimolecular association reactions by requiring two molecules to sacrifice translational freedom in the transition state.",
    scene: "reaction_vessel",
    c1: ["Enthalpy ΔH‡", 20, 140, 2, "kJ/mol", 65],
    c2: ["Entropy ΔS‡", -150, 60, 5, "J/(mol·K)", -45],
    c3: ["Temp T", 250, 600, 10, "K", 310],
    calc: (dH, dS, T) => {
      const R = 8.314;
      const dG = dH - (T * dS) / 1000;
      const k = 2.0836e10 * T * Math.exp((dS - (dH * 1000) / T) / R);
      return {
        m: [
          ["Free Energy ΔG‡", dG.toFixed(1), "kJ/mol"],
          ["Rate Const k", k.toExponential(2), "s⁻¹"],
          ["-TΔS‡ Term", ((-T * dS) / 1000).toFixed(1), "kJ/mol"],
          ["Temp T", `${T}`, "K"],
        ],
        r1: Math.min(1, Math.max(0.05, 1 - dG / 180)),
        r2: T / 600,
        curve: (x) => {
          const tv = 250 + x * 350;
          return Math.exp(-(dH * 1000) / (R * tv) + 18);
        },
        axes: ["Temp T", "Rel. Rate"],
        state: `ΔG‡=${dG.toFixed(1)} kJ/mol · k=${k.toExponential(1)}`,
        title: "Gibbs Barrier at the Saddle Point",
        body: "Eyring plots of ln(k/T) vs 1/T yield ΔH‡ from slope and ΔS‡ from the intercept.",
        sum: `dG=${dG.toFixed(1)},k=${k.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-gibbs-duhem-binary-activity",
    title: "Regular Solution Excess Gibbs Energy & Phase Miscibility",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Solution Thermodynamics",
    equation: "ΔG_mix / RT = x₁ ln x₁ + x₂ ln x₂ + χ x₁ x₂",
    summary:
      "Observe liquid-liquid miscibility splitting when the Flory interaction parameter χ exceeds the critical threshold χ_c = 2.0.",
    keyTakeaway:
      "When unlike-pair enthalpy repulsion χ > 2, a single liquid phase splits spontaneously into two coexisting compositions.",
    scene: "reaction_vessel",
    c1: ["Interaction χ", -1.0, 3.5, 0.1, "", 2.4],
    c2: ["Mole Fraction x₁", 0.05, 0.95, 0.05, "", 0.35],
    calc: (chi, x1) => {
      const x2 = 1 - x1;
      const dG = x1 * Math.log(x1) + x2 * Math.log(x2) + chi * x1 * x2;
      const split = chi > 2.0;
      return {
        m: [
          ["ΔG_mix / RT", dG.toFixed(3), ""],
          ["Miscibility", split ? "Two-Phase Split" : "Single Homogeneous", ""],
          ["Critical χ_c", "2.00", ""],
          ["Excess ΔH/RT", (chi * x1 * x2).toFixed(3), ""],
        ],
        r1: Math.min(1, Math.max(0.05, (dG + 0.8) / 1.2)),
        r2: (chi + 1) / 4.5,
        curve: (u) => {
          const x = Math.max(0.02, Math.min(0.98, u));
          return x * Math.log(x) + (1 - x) * Math.log(1 - x) + chi * x * (1 - x);
        },
        axes: ["Mole Frac x₁", "ΔG_mix / RT"],
        state: split ? `Immiscible (χ=${chi.toFixed(1)} > 2)` : `Miscible (χ=${chi.toFixed(1)})`,
        title: "Spinodal & Binodal Phase Separation",
        body: "When ΔG_mix develops a central upward hump (∂²G/∂x² < 0), spinodal decomposition separates the phases rapidly.",
        sum: `chi=${chi},dG=${dG.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-carnot-gibbs-fuel-cell",
    title: "Electrochemical Fuel Cell Thermodynamic Efficiency Limit",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Electrochemical Thermodynamics",
    equation: "η_max = ΔG° / ΔH° = 1 − T ΔS° / ΔH°",
    summary:
      "Contrast fuel cell efficiency ΔG/ΔH against Carnot heat-engine limits for hydrogen and methane oxidation across temperature.",
    keyTakeaway:
      "Unlike combustion engines capped by Carnot efficiency at low temperatures, H₂ fuel cells reach ~83% theoretical efficiency at 298 K.",
    scene: "reaction_vessel",
    c1: ["Operating Temp T", 298, 1200, 20, "K", 353],
    c2: ["Current Draw I", 0.1, 2.0, 0.1, "A/cm²", 0.8],
    calc: (T, I) => {
      const dH = -285.8;
      const dS = -0.163;
      const dG = dH - T * dS;
      const revV = -dG / (2 * 96.485);
      const effMax = (dG / dH) * 100;
      const cellV = Math.max(0.3, revV - 0.14 * Math.log(1 + I * 8) - I * 0.12);
      return {
        m: [
          ["Rev. Voltage E°", revV.toFixed(3), "V"],
          ["Loaded Cell V", cellV.toFixed(3), "V"],
          ["Thermo η_max", effMax.toFixed(1), "%"],
          ["Power Density", (cellV * I).toFixed(2), "W/cm²"],
        ],
        r1: cellV / 1.25,
        r2: effMax / 100,
        curve: (x) => {
          const j = 0.05 + x * 1.95;
          return Math.max(0.25, revV - 0.14 * Math.log(1 + j * 8) - j * 0.12);
        },
        axes: ["Current A/cm²", "Cell V"],
        state: `V=${cellV.toFixed(2)}V · η_max=${effMax.toFixed(1)}%`,
        title: "Fuel Cell Polarization Curve",
        body: "Activation, ohmic, and mass-transport losses pull practical cell voltage below the reversible Nernst potential.",
        sum: `T=${T},V=${cellV.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-raman-stokes-antistokes",
    title: "Stokes vs. Anti-Stokes Raman Vibrational Thermometry",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Laser Spectroscopy",
    equation: "I_AS / I_S = [(ν₀ + ν_v)/(ν₀ − ν_v)]⁴ exp(−h ν_v / k_B T)",
    summary:
      "Measure local molecular temperature optically from the ratio of anti-Stokes to Stokes Raman scattering bands.",
    keyTakeaway:
      "Because few molecules sit in v=1 at room temperature, anti-Stokes lines start weak and grow rapidly as sample temperature climbs.",
    scene: "wave_optics",
    c1: ["Vibrational Shift ν_v", 200, 1800, 50, "cm⁻¹", 520],
    c2: ["Sample Temp T", 150, 1200, 25, "K", 300],
    calc: (nuCm, T) => {
      const kBcm = 0.69503;
      const nu0 = 18797;
      const ratio = Math.pow((nu0 + nuCm) / (nu0 - nuCm), 4) * Math.exp(-nuCm / (kBcm * T));
      return {
        m: [
          ["I_AS / I_S Ratio", ratio.toFixed(4), ""],
          ["v=1 Pop. Factor", Math.exp(-nuCm / (kBcm * T)).toFixed(4), ""],
          ["Energy Shift", (nuCm * 0.124).toFixed(1), "meV"],
          ["Temp T", `${T}`, "K"],
        ],
        r1: Math.min(1, ratio),
        r2: T / 1200,
        curve: (x) => {
          const tv = 150 + x * 1050;
          return Math.exp(-nuCm / (kBcm * tv));
        },
        axes: ["Temp (K)", "I_AS / I_S"],
        state: `I_AS/I_S = ${ratio.toFixed(3)} @ ${T} K`,
        title: "Inelastic Photon Scattering",
        body: "Silicon’s 520 cm⁻¹ phonon peak serves as a non-contact optical thermometer inside active microchips.",
        sum: `nu=${nuCm},ratio=${ratio.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-franke-condon-vibronic",
    title: "Franck–Condon Vibronic Overlap & Stokes Shift",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Photophysics",
    equation: "P(0→v) = exp(−S) S^v / v!  (Huang–Rhys S)",
    summary:
      "Predict vibronic sideband intensity progressions in molecular fluorescence and OLED spectra from excited-state geometry shift S.",
    keyTakeaway:
      "Larger equilibrium bond shifts S weaken the 0→0 pure electronic line and spread emission across higher vibronic peaks.",
    scene: "wave_optics",
    c1: ["Huang–Rhys S", 0.2, 5.0, 0.2, "", 1.6],
    c2: ["Stokes Shift Δλ", 5, 80, 5, "nm", 25],
    calc: (S, stokes) => {
      const fact = (n: number) => [1, 1, 2, 6, 24, 120, 720][n] ?? 720;
      const p0 = Math.exp(-S);
      const p1 = Math.exp(-S) * S;
      const p2 = (Math.exp(-S) * S * S) / 2;
      const vMax = Math.floor(S);
      return {
        m: [
          ["0→0 Intensity", (p0 * 100).toFixed(1), "%"],
          ["0→1 Intensity", (p1 * 100).toFixed(1), "%"],
          ["0→2 Intensity", (p2 * 100).toFixed(1), "%"],
          ["Peak Band v*", `0 → ${vMax}`, ""],
        ],
        r1: p1,
        r2: S / 5,
        curve: (x) => {
          let sum = 0;
          for (let v = 0; v <= 5; v++) {
            const w = (Math.exp(-S) * Math.pow(S, v)) / fact(v);
            sum += w * Math.exp(-Math.pow((x - v / 5) * 18, 2));
          }
          return sum;
        },
        axes: ["Vibronic v", "Emission Int"],
        state: `S=${S.toFixed(1)} · Peak 0→${vMax} · Shift ${stokes}nm`,
        title: "Vertical Electronic Transitions",
        body: "Nuclei remain frozen during femtosecond photon absorption, projecting the ground wavefunction onto excited vibrational levels.",
        sum: `S=${S},vMax=${vMax}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-stern-volmer-fluorescence",
    title: "Stern–Volmer Fluorescence Quenching & O₂ Sensors",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Photochemistry",
    equation: "F₀ / F = 1 + K_SV [Q] = 1 + k_q τ₀ [Q]",
    summary:
      "Quantify collisional fluorescence quenching as quencher concentration [Q] shortens excited-state lifetime τ.",
    keyTakeaway:
      "Linearity of F₀/F vs. [Q] distinguishes dynamic collisional quenching from static ground-state complex formation.",
    scene: "reaction_vessel",
    c1: ["Quencher [Q]", 0, 50, 2, "mM", 12],
    c2: ["Lifetime τ₀", 1, 500, 10, "ns", 100],
    calc: (QmM, tau0Ns) => {
      const kq = 5e9;
      const Ksv = kq * tau0Ns * 1e-9;
      const ratio = 1 + Ksv * QmM * 1e-3;
      const tau = tau0Ns / ratio;
      return {
        m: [
          ["Ratio F₀ / F", ratio.toFixed(2), ""],
          ["Quenched τ", tau.toFixed(1), "ns"],
          ["K_SV Const", Ksv.toFixed(1), "M⁻¹"],
          ["Remaining Int.", `${(100 / ratio).toFixed(1)}%`, ""],
        ],
        r1: 1 / ratio,
        r2: QmM / 50,
        curve: (x) => 1 / (1 + Ksv * x * 0.05),
        axes: ["[Q] (mM)", "F / F₀"],
        state: `F₀/F=${ratio.toFixed(2)} · τ=${tau.toFixed(1)} ns`,
        title: "Dynamic Diffusive Quenching",
        body: "Long-lived ruthenium complexes (τ₀ ~ 500 ns) achieve extreme sensitivity for optical dissolved-oxygen sensors.",
        sum: `Q=${QmM}mM,ratio=${ratio.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-electrochemical-impedance-nyquist",
    title: "Electrochemical Impedance Nyquist Semicircle (Randles)",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Electroanalytical",
    equation: "Z = R_s + R_ct / (1 + j ω R_ct C_dl)",
    summary:
      "Interpret semicircular Nyquist impedance plots to separate solution resistance R_s from charge-transfer resistance R_ct.",
    keyTakeaway:
      "The Nyquist semicircle diameter directly equals interfacial charge-transfer resistance R_ct, monitoring battery degradation non-destructively.",
    scene: "circuit_field",
    c1: ["Charge-Trans R_ct", 5, 200, 5, "Ω", 60],
    c2: ["Solution R_s", 1, 40, 1, "Ω", 8],
    c3: ["Double-Layer C_dl", 5, 100, 5, "μF", 25],
    calc: (Rct, Rs, CdlUf) => {
      const fPeak = 1 / (2 * Math.PI * Rct * CdlUf * 1e-6);
      const tauMs = Rct * CdlUf * 1e-3;
      return {
        m: [
          ["Apex Freq f*", fPeak.toFixed(1), "Hz"],
          ["Time Const τ", tauMs.toFixed(2), "ms"],
          ["Diameter R_ct", `${Rct}`, "Ω"],
          ["High-Freq R_s", `${Rs}`, "Ω"],
        ],
        r1: Rct / 200,
        r2: CdlUf / 100,
        curve: (x) => Math.sqrt(Math.max(0, 1 - Math.pow(2 * x - 1, 2))) * (Rct / 2),
        axes: ["Z′ − R_s (Ω)", "−Z″ (Ω)"],
        state: `f*=${fPeak.toFixed(0)} Hz · R_ct=${Rct} Ω`,
        title: "Interfacial RC Separation",
        body: "At high frequency the double-layer capacitor shorts out R_ct, leaving pure electrolyte resistance R_s.",
        sum: `Rct=${Rct},fPeak=${fPeak.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-osmotic-donnan-membrane",
    title: "Donnan Membrane Equilibrium & Polyelectrolyte Potential",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Biophysical Chemistry",
    equation: "Δψ_Donnan = (RT / F) ln([Cl⁻]_in / [Cl⁻]_out)",
    summary:
      "Compute asymmetric salt distribution and membrane potential induced by impermeant charged macromolecules.",
    keyTakeaway:
      "Trapped anionic proteins pull excess counter-cations inside while excluding co-ions, raising internal colloid osmotic pressure.",
    scene: "reaction_vessel",
    c1: ["Protein Charge |zP|", 5, 80, 5, "mM eq", 25],
    c2: ["Bulk NaCl C_s", 10, 200, 5, "mM", 100],
    calc: (zp, Cs) => {
      const clIn = (-zp + Math.sqrt(zp * zp + 4 * Cs * Cs)) / 2;
      const naIn = clIn + zp;
      const dPsiMv = 25.69 * Math.log(clIn / Cs);
      return {
        m: [
          ["[Na⁺] Inside", naIn.toFixed(1), "mM"],
          ["[Cl⁻] Inside", clIn.toFixed(1), "mM"],
          ["Donnan Δψ", dPsiMv.toFixed(1), "mV"],
          ["Excess Osmotic", (naIn + clIn - 2 * Cs).toFixed(1), "mM"],
        ],
        r1: Math.min(1, Math.abs(dPsiMv) / 50),
        r2: zp / 80,
        curve: (x) =>
          Math.abs(
            25.69 *
              Math.log(
                (-zp + Math.sqrt(zp * zp + 4 * Math.pow(10 + x * 190, 2))) / 2 / (10 + x * 190),
              ),
          ),
        axes: ["Bulk Salt (mM)", "|Δψ| (mV)"],
        state: `Δψ=${dPsiMv.toFixed(1)} mV · [Na⁺]=${naIn.toFixed(0)}mM`,
        title: "Impermeant Macro-Ion Partitioning",
        body: "Increasing external ionic strength C_s screens the Donnan potential and restores symmetric ion balance.",
        sum: `zp=${zp},dPsi=${dPsiMv.toFixed(1)}mV`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-polymer-flory-mark-houwink",
    title: "Polymer Chain Coil Size & Flory Excluded Volume",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Macromolecular Chemistry",
    equation: "R_g ≈ b N^ν  (ν=0.50 Theta · ν=0.588 Good Solvent)",
    summary:
      "Scale macromolecular radius of gyration R_g and intrinsic viscosity across degree of polymerization N and solvent quality.",
    keyTakeaway:
      "In a good solvent, self-avoidance swells polymer coils from Gaussian N^0.5 scaling to Flory N^0.588 scaling.",
    scene: "reaction_vessel",
    c1: ["Degree Polym. N", 100, 10000, 100, "units", 2500],
    c2: ["Flory Exp. ν", 0.33, 0.6, 0.01, "", 0.59],
    calc: (N, nu) => {
      const bNm = 0.5;
      const Rg = (bNm * Math.pow(N, nu)) / Math.sqrt(6);
      const regime =
        nu < 0.4 ? "Collapsed Globule" : nu < 0.53 ? "Theta Ideal Coil" : "Swollen Good Solvent";
      return {
        m: [
          ["Gyration R_g", Rg.toFixed(2), "nm"],
          ["End-to-End R_ee", (Rg * Math.sqrt(6)).toFixed(2), "nm"],
          ["Regime", regime, ""],
          ["Chain N", N.toLocaleString(), "monomers"],
        ],
        r1: Math.min(1, Rg / 60),
        r2: (nu - 0.33) / 0.27,
        curve: (x) => (bNm * Math.pow(100 + x * 9900, nu)) / Math.sqrt(6),
        axes: ["Monomers N", "R_g (nm)"],
        state: `R_g=${Rg.toFixed(1)} nm (${regime})`,
        title: "Scaling Exponents in Soft Matter",
        body: "At the theta temperature, monomer-monomer attraction exactly offsets excluded volume repulsion so chains obey ideal random-walk scaling.",
        sum: `N=${N},Rg=${Rg.toFixed(1)}nm`,
      };
    },
  }),

  // ── ORGANIC, MECHANISTIC & ANALYTICAL SPECTROSCOPY (16) ─────────────────────
  buildScaleSpec({
    id: "chem-uni-hammett-sigma-rho-lfer",
    title: "Hammett Linear Free-Energy Relationship (σ–ρ Plot)",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Physical Organic",
    equation: "log₁₀(k / k₀) = ρ · σ",
    summary:
      "Diagnose anionic versus carbocationic transition-state charge buildup from Hammett substituent constants σ and reaction slope ρ.",
    keyTakeaway:
      "Positive ρ signals negative charge buildup stabilized by electron-withdrawing groups; negative ρ signals cationic transition states.",
    scene: "reaction_vessel",
    c1: ["Reaction Const ρ", -4.5, 4.5, 0.25, "", 2.2],
    c2: ["Substituent σ", -0.8, 0.8, 0.05, "", 0.78],
    calc: (rho, sigma) => {
      const logK = rho * sigma;
      const kRatio = Math.pow(10, logK);
      return {
        m: [
          [
            "Rate Ratio k/k₀",
            kRatio > 100 || kRatio < 0.01 ? kRatio.toExponential(2) : kRatio.toFixed(2),
            "",
          ],
          ["log(k/k₀)", logK.toFixed(2), ""],
          [
            "TS Charge",
            rho > 0 ? "Anionic (δ⁻)" : rho < 0 ? "Cationic (δ⁺)" : "Concerted Neutral",
            "",
          ],
          [
            "Substituent",
            sigma > 0.2 ? "EWG (−NO₂/CN)" : sigma < -0.2 ? "EDG (−OMe/Me)" : "H / Neutral",
            "",
          ],
        ],
        r1: Math.min(1, Math.max(0.05, (logK + 3.6) / 7.2)),
        r2: (rho + 4.5) / 9,
        curve: (x) => rho * (-0.8 + x * 1.6),
        axes: ["Substit. σ", "log(k/k₀)"],
        state: `k/k₀=${kRatio > 99 || kRatio < 0.01 ? kRatio.toExponential(1) : kRatio.toFixed(2)} (ρ=${rho})`,
        title: "Probing Transition State Polarity",
        body: "Comparing p-NO₂ (σ=+0.78) against p-OMe (σ=−0.27) reveals electronic sensitivity at the reaction center.",
        sum: `rho=${rho},sigma=${sigma}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-kinetic-isotope-effect",
    title: "Primary Kinetic Isotope Effect (k_H / k_D)",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Physical Organic",
    equation: "k_H / k_D ≈ exp(ΔΔZPE / RT)",
    summary:
      "Quantify C–H vs. C–D bond cleavage rate deceleration caused by lower zero-point vibrational energy in heavier deuterium bonds.",
    keyTakeaway:
      "Observing k_H/k_D ≈ 3–7 proves C–H bond breaking occurs directly during the rate-determining transition state.",
    scene: "reaction_vessel",
    c1: ["Temp T", 200, 600, 10, "K", 298],
    c2: ["Stretch Freq ν_CH", 2600, 3300, 50, "cm⁻¹", 2950],
    calc: (T, nuCH) => {
      const dzpe_cm = 0.5 * nuCH * (1 - 1 / Math.sqrt(2));
      const kie = Math.exp((dzpe_cm * 1.4388) / T);
      return {
        m: [
          ["KIE k_H / k_D", kie.toFixed(2), ""],
          ["ΔZPE", (dzpe_cm * 0.01196).toFixed(2), "kJ/mol"],
          ["ν(C–D) est.", (nuCH / Math.sqrt(2)).toFixed(0), "cm⁻¹"],
          ["Mechanism", kie > 2 ? "Primary (RDS)" : "Secondary / Non-RDS", ""],
        ],
        r1: Math.min(1, kie / 12),
        r2: T / 600,
        curve: (x) => Math.exp((dzpe_cm * 1.4388) / (200 + x * 400)),
        axes: ["Temp (K)", "k_H / k_D"],
        state: `k_H / k_D = ${kie.toFixed(2)} @ ${T} K`,
        title: "Zero-Point Energy Isotopic Probe",
        body: "Even though D has identical electronic chemistry to H, its doubled nuclear mass lowers zero-point energy and raises activation energy.",
        sum: `T=${T},KIE=${kie.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-woodward-hoffmann-pericyclic",
    title: "Woodward–Hoffmann Pericyclic Orbital Symmetry",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Pericyclic Organic",
    equation: "Thermal 4n+2 → Disrotatory · Thermal 4n → Conrotatory",
    summary:
      "Determine stereospecific conrotatory vs. disrotatory electrocyclic ring closure across 4n and 4n+2 π-electron systems.",
    keyTakeaway:
      "Photochemical excitation promotes an electron to the LUMO, inverting the symmetry-allowed stereochemical rotation mode.",
    scene: "energy_orbital",
    c1: ["π Electrons", 2, 10, 2, "e⁻", 4],
    c2: ["Ring Strain E_a", 60, 180, 10, "kJ/mol", 120],
    mode: ["Thermal (Δ Ground)", "Photochemical (hν Excited)"],
    calc: (piE, Ea, _, m) => {
      const is4n2 = (piE - 2) % 4 === 0;
      const thermalDis = is4n2;
      const modeOut = (m === "a" ? thermalDis : !thermalDis) ? "Disrotatory" : "Conrotatory";
      return {
        m: [
          ["π Count", `${piE} (${is4n2 ? "4n+2" : "4n"})`, ""],
          ["Allowed Motion", modeOut, ""],
          ["Activation ΔG‡", (m === "a" ? Ea : Ea * 0.4).toFixed(0), "kJ/mol"],
          ["Active Frontier", m === "a" ? "HOMO" : "SOMO (LUMO*)", ""],
        ],
        r1: piE / 10,
        r2: Ea / 180,
        curve: (x) => Math.cos(x * Math.PI * (piE / 2)),
        axes: ["Orbital Phase", "ψ_HOMO"],
        state: `${piE}e⁻ (${m === "a" ? "Δ" : "hν"}) → ${modeOut}`,
        title: "Frontier Orbital Conservation",
        body: "Symmetry-allowed paths keep bonding lobe overlap constructive throughout C–C σ-bond formation.",
        sum: `pi=${piE},out=${modeOut}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-curtin-hammett-selectivity",
    title: "Curtin–Hammett Conformational Product Selectivity",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Physical Organic",
    equation: "[P_A] / [P_B] = exp(−ΔΔG‡ / RT)",
    summary:
      "Verify why major product ratios depend strictly on transition-state barrier difference ΔΔG‡ rather than ground-state conformer population.",
    keyTakeaway:
      "When conformers interconvert rapidly, even a minor <5% conformer can produce >95% of the product if its reaction barrier is lower.",
    scene: "reaction_vessel",
    c1: ["TS Gap ΔΔG‡", -15, 15, 0.5, "kJ/mol", 6.5],
    c2: ["Temp T", 195, 398, 5, "K", 298],
    calc: (ddG, T) => {
      const ratio = Math.exp((ddG * 1000) / (8.314 * T));
      const pctA = (ratio / (1 + ratio)) * 100;
      const pctB = 100 - pctA;
      return {
        m: [
          [
            "Major / Minor",
            `${Math.max(pctA, pctB).toFixed(1)} : ${Math.min(pctA, pctB).toFixed(1)}`,
            "%",
          ],
          [
            "Selectivity Ratio",
            ratio > 100 || ratio < 0.01 ? ratio.toExponential(1) : ratio.toFixed(2),
            "",
          ],
          ["ΔΔG‡", ddG.toFixed(1), "kJ/mol"],
          ["ee / dr %", Math.abs(pctA - pctB).toFixed(1), "%"],
        ],
        r1: pctA / 100,
        r2: T / 398,
        curve: (x) => {
          const g = -15 + x * 30;
          const r = Math.exp((g * 1000) / (8.314 * T));
          return r / (1 + r);
        },
        axes: ["ΔΔG‡ (kJ)", "Product A Frac"],
        state: `Ratio ${pctA.toFixed(1)}% : ${pctB.toFixed(1)}%`,
        title: "Kinetics Over Ground Equilibria",
        body: "Lowering reaction temperature sharpens selectivity dramatically for a fixed ΔΔG‡ energy gap.",
        sum: `ddG=${ddG},pctA=${pctA.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-karplus-nmr-dihedral",
    title: "Karplus ³J NMR Coupling & Dihedral Torsion Angle",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "NMR Spectroscopy",
    equation: "³J(φ) = A cos²φ + B cos φ + C",
    summary:
      "Extract molecular 3D dihedral conformation angles φ from vicinal proton-proton NMR spin coupling constants ³J_HH.",
    keyTakeaway:
      "Anti-periplanar protons (φ = 180°) couple strongly (~11 Hz) whereas orthogonal protons (φ = 90°) drop near ~1 Hz.",
    scene: "wave_optics",
    c1: ["Dihedral Angle φ", 0, 180, 5, "deg", 170],
    c2: ["Electronegativity Corr", 0, 2.5, 0.25, "Hz", 0.5],
    calc: (phiDeg, corr) => {
      const phi = (phiDeg * Math.PI) / 180;
      const J = Math.max(0.2, 8.5 * Math.pow(Math.cos(phi), 2) - 0.5 * Math.cos(phi) + 2.2 - corr);
      return {
        m: [
          ["Coupling ³J", J.toFixed(2), "Hz"],
          [
            "Conformation",
            phiDeg < 30
              ? "Synperiplanar"
              : phiDeg < 90
                ? "Gauche"
                : phiDeg > 150
                  ? "Anti-periplanar"
                  : "Anticlinal",
            "",
          ],
          ["Angle φ", `${phiDeg}°`, ""],
          ["cos²φ", Math.pow(Math.cos(phi), 2).toFixed(3), ""],
        ],
        r1: J / 12,
        r2: phiDeg / 180,
        ang: phiDeg,
        curve: (x) => {
          const p = x * Math.PI;
          return Math.max(0.2, 8.5 * Math.pow(Math.cos(p), 2) - 0.5 * Math.cos(p) + 2.2 - corr);
        },
        axes: ["Angle φ (0–180°)", "³J (Hz)"],
        state: `³J=${J.toFixed(1)} Hz @ φ=${phiDeg}°`,
        title: "Conformational Stereochemistry by NMR",
        body: "Karplus curves decode sugar pucker, axial-equatorial chair flips, and peptide backbone φ angles in solution.",
        sum: `phi=${phiDeg},J=${J.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-van-deemter-hplc-plate",
    title: "Van Deemter Chromatography & Column Plate Height",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Analytical Separation",
    equation: "H = A + B / u + C · u",
    summary:
      "Optimize mobile-phase flow velocity u in HPLC/GC columns to balance longitudinal diffusion against mass-transfer broadening.",
    keyTakeaway:
      "Minimum plate height H_min occurs cleanly at optimal linear velocity u_opt = √(B/C), maximizing theoretical plates N = L/H.",
    scene: "reaction_vessel",
    c1: ["Mobile Velocity u", 0.2, 12.0, 0.2, "mm/s", 2.5],
    c2: ["Particle Size d_p", 1.7, 10.0, 0.3, "μm", 3.5],
    calc: (u, dp) => {
      const A = 1.5 * dp;
      const B = 12;
      const C = 0.08 * dp * dp;
      const H_um = A + B / u + C * u;
      const uOpt = Math.sqrt(B / C);
      const plates = Math.round(150000 / H_um);
      return {
        m: [
          ["Plate Height H", H_um.toFixed(1), "μm"],
          ["Plates N (15cm)", plates.toLocaleString(), ""],
          ["Optimal u_opt", uOpt.toFixed(2), "mm/s"],
          [
            "Dominant Term",
            u < uOpt * 0.7 ? "B/u Diffusion" : u > uOpt * 1.4 ? "C·u Mass Trans." : "Near Optimal",
            "",
          ],
        ],
        r1: Math.min(1, 20 / H_um),
        r2: u / 12,
        curve: (x) => {
          const v = 0.4 + x * 11.6;
          return A + B / v + C * v;
        },
        axes: ["Flow u (mm/s)", "Plate H (μm)"],
        state: `H=${H_um.toFixed(1)} μm · N=${plates.toLocaleString()}`,
        title: "Sub-2μm UHPLC Efficiency",
        body: "Shrinking packing particle size d_p cuts both eddy-diffusion A and mass-transfer C terms simultaneously.",
        sum: `u=${u},H=${H_um.toFixed(1)}um`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-xrd-scherrer-nanocrystal",
    title: "Scherrer X-Ray Peak Broadening & Nanocrystal Size",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Materials Characterization",
    equation: "D = K λ / (β cos θ)",
    summary:
      "Infer average crystalline nanoparticle domain diameter D from X-ray diffraction peak FWHM broadening β.",
    keyTakeaway:
      "Smaller crystallites possess fewer coherent lattice planes, causing Bragg diffraction peaks to broaden inversely with grain size.",
    scene: "wave_optics",
    c1: ["Grain Size D", 3, 120, 2, "nm", 22],
    c2: ["Bragg Angle 2θ", 20, 80, 2, "deg", 38],
    calc: (Dnm, twoTheta) => {
      const lamNm = 0.15406;
      const thRad = ((twoTheta / 2) * Math.PI) / 180;
      const betaRad = (0.9 * lamNm) / (Dnm * Math.cos(thRad));
      const betaDeg = (betaRad * 180) / Math.PI;
      return {
        m: [
          ["Peak FWHM β", betaDeg.toFixed(3), "deg"],
          ["Crystallite D", `${Dnm}`, "nm"],
          ["d-Spacing", ((lamNm / (2 * Math.sin(thRad))) * 10).toFixed(2), "Å"],
          ["Cu Kα λ", "1.5406", "Å"],
        ],
        r1: Math.min(1, betaDeg / 4),
        r2: Dnm / 120,
        curve: (x) => Math.exp(-Math.pow((x - 0.5) / Math.max(0.03, betaDeg * 0.08), 2)),
        axes: ["Δ(2θ)", "XRD Intensity"],
        state: `D=${Dnm} nm → FWHM β=${betaDeg.toFixed(2)}°`,
        title: "Finite-Lattice Line Broadening",
        body: "Above ~150 nm crystallite size, instrumental broadening masks finite-size Scherrer effects.",
        sum: `D=${Dnm}nm,beta=${betaDeg.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-stereoselective-felkin-anh",
    title: "Cram / Felkin–Anh Asymmetric Carbonyl Addition",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Stereoselective Synthesis",
    equation: "Bürgi–Dunitz Trajectory ≈ 107°  ·  dr = exp(−ΔΔG‡ / RT)",
    summary:
      "Model diastereoselective nucleophilic attack past a chiral α-stereocenter following the Bürgi–Dunitz angle.",
    keyTakeaway:
      "Orienting the most electronegative/largest α-substituent perpendicular to the C=O bond minimizes steric clash along the 107° trajectory.",
    scene: "geometry_measure",
    c1: ["Steric Bulk ΔΔG‡", 0.5, 14.0, 0.5, "kJ/mol", 5.5],
    c2: ["Reaction Temp", -78, 40, 4, "°C", -40],
    calc: (ddG, tempC) => {
      const T = tempC + 273.15;
      const dr = Math.exp((ddG * 1000) / (8.314 * T));
      const majorPct = (dr / (1 + dr)) * 100;
      return {
        m: [
          ["Diastereomer dr", `${majorPct.toFixed(1)} : ${(100 - majorPct).toFixed(1)}`, ""],
          ["Ratio Felkin:Anti", dr > 200 ? ">200:1" : `${dr.toFixed(1)}:1`, ""],
          ["Temp", `${T.toFixed(0)} K (${tempC}°C)`, ""],
          ["Bürgi–Dunitz", "107°", "trajectory"],
        ],
        r1: majorPct / 100,
        r2: (tempC + 78) / 118,
        ang: 107,
        curve: (x) => {
          const tk = 195 + x * 120;
          const r = Math.exp((ddG * 1000) / (8.314 * tk));
          return (r / (1 + r)) * 100;
        },
        axes: ["Temp (K)", "Major %"],
        state: `${majorPct.toFixed(1)}% Felkin @ ${tempC}°C`,
        title: "Cryogenic Stereocontrol",
        body: "Running asymmetric additions at −78 °C amplifies modest transition-state steric differences into >98:2 selectivity.",
        sum: `T=${tempC}C,major=${majorPct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-michael-enolate-thermodynamic-kinetic",
    title: "Kinetic vs. Thermodynamic Enolate Regioselectivity",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Synthetic Organic",
    equation: "k_kin > k_therm  vs.  ΔG°_therm < ΔG°_kin",
    summary:
      "Switch between less-hindered kinetic enolates (LDA, −78 °C) and more-substituted thermodynamic enolates (NaOEt, 25 °C).",
    keyTakeaway:
      "Kinetic control reflects the fastest deprotonation path, whereas reversible protonation equilibrates to the most stable alkene.",
    scene: "reaction_vessel",
    c1: ["Equilibration Time", 0.1, 10, 0.2, "rel t", 1.5],
    c2: ["Temp", -78, 60, 5, "°C", -78],
    mode: ["Kinetic (LDA, Strong Base)", "Thermodynamic (NaOEt, Protic)"],
    calc: (t, tempC, _, m) => {
      const revRate = m === "a" ? 0.02 : Math.exp((tempC + 20) / 35);
      const thermFrac = 0.88 * (1 - Math.exp(-revRate * t)) + 0.12 * Math.exp(-revRate * t);
      const kinFrac = 1 - thermFrac;
      return {
        m: [
          ["Kinetic Enolate", `${(kinFrac * 100).toFixed(1)}%`, "less subst."],
          ["Thermodynamic", `${(thermFrac * 100).toFixed(1)}%`, "more subst."],
          ["Control Mode", m === "a" ? "Irreversible" : "Reversible Eq.", ""],
          ["Temp", `${tempC}°C`, ""],
        ],
        r1: m === "a" ? kinFrac : thermFrac,
        r2: (tempC + 78) / 138,
        curve: (x) => 0.88 * (1 - Math.exp(-revRate * x * 10)) + 0.12 * Math.exp(-revRate * x * 10),
        axes: ["Time t", "Thermo Frac"],
        state: `Kin ${(kinFrac * 100).toFixed(0)}% / Therm ${(thermFrac * 100).toFixed(0)}%`,
        title: "Reversibility Dictates Regiochemistry",
        body: "Bulky non-nucleophilic LDA abstracts the sterically accessible α-proton irreversibly at −78 °C.",
        sum: `mode=${m},kin=${(kinFrac * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-mass-spec-isotope-pattern",
    title: "High-Res Mass Spectrometry & Chlorine/Bromine Isotopes",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Mass Spectrometry",
    equation: "M : (M+2) : (M+4)  from Binomial (p + q)^n",
    summary:
      "Predict M, M+2, and M+4 molecular ion cluster intensities for halogenated organic compounds from natural ³⁵Cl/³⁷Cl and ⁷⁹Br/⁸¹Br ratios.",
    keyTakeaway:
      "A 3:1 M:M+2 peak signals one chlorine, whereas an equal 1:1 M:M+2 doublet unmistakably identifies one bromine atom.",
    scene: "wave_optics",
    c1: ["Chlorine Count n_Cl", 0, 4, 1, "atoms", 2],
    c2: ["Bromine Count n_Br", 0, 3, 1, "atoms", 0],
    calc: (nCl, nBr) => {
      let dist = [1];
      const convolve = (a: number[], p0: number, p2: number) => {
        const res = new Array(a.length + 1).fill(0);
        for (let i = 0; i < a.length; i++) {
          res[i] += a[i] * p0;
          res[i + 1] += a[i] * p2;
        }
        return res;
      };
      for (let i = 0; i < nCl; i++) dist = convolve(dist, 0.7577, 0.2423);
      for (let i = 0; i < nBr; i++) dist = convolve(dist, 0.5069, 0.4931);
      const maxV = Math.max(...dist);
      const norm = dist.map((v) => (v / maxV) * 100);
      return {
        m: [
          ["M Peak", `${(norm[0] ?? 100).toFixed(1)}%`, ""],
          ["M+2 Peak", `${(norm[1] ?? 0).toFixed(1)}%`, ""],
          ["M+4 Peak", `${(norm[2] ?? 0).toFixed(1)}%`, ""],
          ["Halogens", `${nCl} Cl, ${nBr} Br`, ""],
        ],
        r1: (norm[1] ?? 0) / 100,
        r2: (nCl + nBr) / 7,
        curve: (x) => {
          const idx = Math.min(norm.length - 1, Math.floor(x * norm.length));
          return norm[idx] ?? 0;
        },
        axes: ["M + 2k", "Rel. Int %"],
        state: `M:${(norm[0] ?? 100).toFixed(0)} · M+2:${(norm[1] ?? 0).toFixed(0)} · M+4:${(norm[2] ?? 0).toFixed(0)}`,
        title: "Binomial Isotope Fingerprinting",
        body: "Two chlorines yield the classic 9:6:1 pattern across M, M+2, and M+4.",
        sum: `Cl=${nCl},Br=${nBr}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-2d-cosy-hsqc-nmr-correlation",
    title: "2D NMR Correlation (COSY & HSQC) Cross-Peak Mapping",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "NMR Spectroscopy",
    equation: "COSY: ¹H–¹H (³J)  ·  HSQC: ¹H–¹³C (¹J ≈ 140 Hz)",
    summary:
      "Distinguish direct one-bond ¹H–¹³C attachments from vicinal scalar J-coupling networks across a 2D frequency map.",
    keyTakeaway:
      "Off-diagonal COSY cross-peaks connect adjacent spin-coupled protons, assembling entire carbon-skeleton fragments unambiguously.",
    scene: "cartesian_plot",
    c1: ["Proton δ_H Shift", 1.0, 9.0, 0.2, "ppm", 4.2],
    c2: ["Carbon δ_C Shift", 10, 175, 5, "ppm", 64],
    mode: ["HSQC (1-Bond C–H)", "COSY (Vicinal H–H)"],
    calc: (dH, dC, _, m) => {
      const j1CH = dH > 6.5 ? 162 : dH > 3.5 ? 144 : 126;
      const hybrid = dH > 6.5 ? "sp² Aromatic/Alkene" : dH > 3.2 ? "sp³ α-Heteroatom" : "sp³ Alkyl";
      return {
        m: [
          ["¹H Shift", dH.toFixed(2), "ppm"],
          ["¹³C Shift", dC.toFixed(0), "ppm"],
          ["¹J_CH Coupling", `${j1CH}`, "Hz"],
          ["Environment", hybrid, ""],
        ],
        r1: dH / 9,
        r2: dC / 175,
        curve: (x) =>
          m === "a"
            ? Math.exp(-Math.pow((x - dH / 10) * 14, 2))
            : Math.exp(-Math.pow((x - 0.5) * 10, 2)),
        axes: ["F2 (¹H ppm)", "Cross Peak"],
        state: `${m === "a" ? "HSQC" : "COSY"} @ (${dH.toFixed(1)}, ${dC})`,
        title: "Multi-Dimensional Spin Topology",
        body: "Higher s-character in sp² C–H bonds raises ¹J_CH from ~125 Hz up to ~160 Hz (or ~250 Hz for sp alkynes).",
        sum: `dH=${dH},dC=${dC}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-suzuki-pd-catalytic-cycle",
    title: "Pd(0) Suzuki–Miyaura Cross-Coupling Catalytic Cycle",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Organometallic Catalysis",
    equation: "Ar–Br + Ar′–B(OH)₂ —[Pd⁰/Base]→ Ar–Ar′",
    summary:
      "Follow turnover frequency across oxidative addition, base-assisted transmetallation, and reductive elimination.",
    keyTakeaway:
      "Electron-rich bulky phosphine ligands accelerate oxidative addition of aryl halides while promoting fast reductive elimination.",
    scene: "reaction_vessel",
    c1: ["Catalyst Loading", 0.1, 5.0, 0.1, "mol %", 1.0],
    c2: ["Ligand Cone θ", 130, 195, 5, "deg", 170],
    calc: (loadPct, coneDeg) => {
      const maxTON = 100 / loadPct;
      const stericBoost = Math.exp(-Math.pow((coneDeg - 172) / 22, 2));
      const tof = 45 * stericBoost * (1 + loadPct * 0.2);
      return {
        m: [
          ["Max TON", maxTON.toFixed(0), "turnovers"],
          ["Est. TOF", tof.toFixed(1), "h⁻¹"],
          ["Rel. Activity", `${(stericBoost * 100).toFixed(0)}%`, ""],
          ["Pd Oxidation", "Pd(0) ↔ Pd(II)", "cycle"],
        ],
        r1: stericBoost,
        r2: loadPct / 5,
        curve: (x) => Math.exp(-Math.pow((130 + x * 65 - 172) / 22, 2)),
        axes: ["Cone Angle θ", "Rel. Rate"],
        state: `TON=${maxTON.toFixed(0)} · TOF=${tof.toFixed(0)}/h`,
        title: "Steric–Electronic Ligand Balance",
        body: "Bulky monodentate ligands stabilize coordinatively unsaturated 12e⁻ PdL species that rapidly insert into C–X bonds.",
        sum: `load=${loadPct},cone=${coneDeg}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-michaelis-inhibitor-lineweaver",
    title: "Competitive vs. Uncompetitive Enzyme Inhibition",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Bio-Organic Kinetics",
    equation: "v = V_max [S] / (α K_m + α′ [S])",
    summary:
      "Separate competitive, noncompetitive, and uncompetitive inhibitors by inspecting apparent K_m and V_max shifts.",
    keyTakeaway:
      "Competitive inhibitors raise apparent K_m without changing V_max; excess substrate [S] outcompetes them completely.",
    scene: "cell_enzyme",
    c1: ["Inhibitor [I]/K_i", 0, 5.0, 0.2, "", 1.5],
    c2: ["Substrate [S]/K_m", 0.2, 8.0, 0.2, "", 2.0],
    mode: ["Competitive (α = 1+[I]/K_i)", "Uncompetitive (α′ = 1+[I]/K_i)"],
    calc: (iRatio, sRatio, _, m) => {
      const alpha = m === "a" ? 1 + iRatio : 1;
      const alphaP = m === "b" ? 1 + iRatio : 1;
      const vFrac = sRatio / (alpha + alphaP * sRatio);
      return {
        m: [
          ["Rate v / V_max", `${(vFrac * 100).toFixed(1)}%`, ""],
          ["App. K_m / K_m", (alpha / alphaP).toFixed(2), ""],
          ["App. V_max / V_max", (1 / alphaP).toFixed(2), ""],
          ["Type", m === "a" ? "Competitive" : "Uncompetitive", ""],
        ],
        r1: vFrac,
        r2: iRatio / 5,
        curve: (x) => (x * 8) / (alpha + alphaP * x * 8),
        axes: ["[S] / K_m", "v / V_max"],
        state: `v=${(vFrac * 100).toFixed(0)}% V_max`,
        title: "Allosteric vs. Active-Site Binding",
        body: "Uncompetitive inhibitors bind only the ES complex, lowering both apparent V_max and K_m proportionally.",
        sum: `mode=${m},v=${vFrac.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-xps-binding-energy-chemical-shift",
    title: "X-Ray Photoelectron Spectroscopy (XPS) Chemical Shifts",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Surface Analysis",
    equation: "E_B = hν − E_K − φ_spec",
    summary:
      "Identify oxidation states and electronegative functional groups on surfaces via core-electron 1s/2p binding energy shifts.",
    keyTakeaway:
      "Higher positive oxidation state withdraws valence electron density, tightening nuclear pull and shifting core XPS peaks upward.",
    scene: "wave_optics",
    c1: ["Oxidation Shift Δq", 0, 6, 0.25, "+e", 2.0],
    c2: ["X-Ray Source hν", 1253.6, 1486.6, 233, "eV", 1486.6],
    calc: (dq, hv) => {
      const eb0 = 284.8;
      const eb = eb0 + dq * 1.35;
      const ek = hv - eb - 4.5;
      return {
        m: [
          ["Binding E_B", eb.toFixed(1), "eV"],
          ["Kinetic E_K", ek.toFixed(1), "eV"],
          ["Chem. Shift", `+${(eb - eb0).toFixed(1)}`, "eV"],
          ["C 1s Analog", dq < 1 ? "C–C / C–H" : dq < 3 ? "C–O / C=O" : "CF₃ / CO₃²⁻", ""],
        ],
        r1: dq / 6,
        r2: (eb - 284.8) / 8.5,
        curve: (x) =>
          Math.exp(-Math.pow((x - 0.2) * 18, 2)) +
          0.8 * Math.exp(-Math.pow((x - (0.2 + dq * 0.1)) * 18, 2)),
        axes: ["Binding E_B", "XPS Counts"],
        state: `E_B=${eb.toFixed(1)} eV (+${(eb - eb0).toFixed(1)} eV)`,
        title: "Core-Level Oxidation Probe",
        body: "Because photoelectrons escape only from the top 5–10 nm without inelastic scattering, XPS is strictly surface-sensitive.",
        sum: `EB=${eb.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-supercritical-co2-compressibility",
    title: "Supercritical Fluid Compressibility & Peng–Robinson EOS",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Chemical Engineering",
    equation: "Z = P V_m / R T  ·  T > T_c, P > P_c",
    summary:
      "Examine non-ideal compressibility factor Z across reduced pressure P_r and reduced temperature T_r in supercritical extraction.",
    keyTakeaway:
      "Near the critical point (T_r ≈ 1, P_r ≈ 1), slight temperature changes swing fluid density dramatically for green CO₂ extraction.",
    scene: "gas_phase",
    c1: ["Reduced Pressure P_r", 0.2, 6.0, 0.1, "", 1.5],
    c2: ["Reduced Temp T_r", 0.9, 2.5, 0.05, "", 1.1],
    calc: (Pr, Tr) => {
      const Z = Math.max(0.22, 1 - (0.42 * Pr) / Math.pow(Tr, 2.2) + (0.08 * Pr * Pr) / Tr);
      const sc = Tr > 1 && Pr > 1;
      return {
        m: [
          ["Compressibility Z", Z.toFixed(3), ""],
          ["State", sc ? "Supercritical Fluid" : Tr > 1 ? "Superheated Gas" : "Subcritical", ""],
          ["Density Boost", (Pr / (Z * Tr)).toFixed(2), "×ρ_c"],
          ["P_r / T_r", `${Pr.toFixed(1)} / ${Tr.toFixed(2)}`, ""],
        ],
        r1: Math.min(1, Z / 1.5),
        r2: Pr / 6,
        curve: (x) => {
          const p = 0.2 + x * 5.8;
          return Math.max(0.22, 1 - (0.42 * p) / Math.pow(Tr, 2.2) + (0.08 * p * p) / Tr);
        },
        axes: ["Reduced P_r", "Factor Z"],
        state: `Z=${Z.toFixed(2)} (${sc ? "Supercritical" : "Subcritical"})`,
        title: "Corresponding States Deviation",
        body: "At low pressure attractive forces pull Z below 1, while at ultra-high pressure molecular volume exclusion pushes Z > 1.",
        sum: `Pr=${Pr},Z=${Z.toFixed(2)}`,
      };
    },
  }),

  // ── INORGANIC COORDINATION, CRYSTALLOGRAPHY & BIOINORGANIC (16) ─────────────
  buildScaleSpec({
    id: "chem-uni-tanabe-sugano-d-splitting",
    title: "Crystal Field Δ₀, Pairing Energy P & High/Low Spin",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Inorganic Chemistry",
    equation: "CFSE = (−0.4 n_t2g + 0.6 n_eg) Δ₀ + n_pair P",
    summary:
      "Predict high-spin paramagnetic vs. low-spin diamagnetic octahedral d⁶–d⁷ complexes as ligand field Δ₀ crosses pairing energy P.",
    keyTakeaway:
      "Strong-field ligands (CN⁻, CO) make Δ₀ > P, forcing electrons to pair in lower t₂g orbitals and shrinking ionic radius.",
    scene: "energy_orbital",
    c1: ["Splitting Δ₀", 8000, 34000, 500, "cm⁻¹", 18000],
    c2: ["Pairing Energy P", 12000, 26000, 500, "cm⁻¹", 17500],
    calc: (delta0, P) => {
      const lowSpin = delta0 > P;
      const cfseHS = -0.4 * delta0;
      const cfseLS = -2.4 * delta0 + 2 * P;
      const unpaired = lowSpin ? 0 : 4;
      const muB = Math.sqrt(unpaired * (unpaired + 2));
      return {
        m: [
          ["Spin State (d⁶)", lowSpin ? "Low-Spin (t₂g⁶)" : "High-Spin (t₂g⁴eg²)", ""],
          ["Unpaired e⁻", `${unpaired}`, ""],
          ["Magnetic μ_eff", muB.toFixed(2), "μ_B"],
          ["Stab. Gain", (Math.abs(cfseLS - cfseHS) / 83.6).toFixed(1), "kJ/mol"],
        ],
        r1: delta0 / 34000,
        r2: lowSpin ? 0.2 : 0.9,
        curve: (x) => {
          const d = 8000 + x * 26000;
          return d > P ? 0 : 4.9;
        },
        axes: ["Δ₀ (cm⁻¹)", "μ_eff (μ_B)"],
        state: `${lowSpin ? "Low-Spin (μ=0)" : "High-Spin (μ=4.90)"}`,
        title: "Spectrochemical Spin Crossover",
        body: "Spin-crossover Fe(II) complexes sitting near Δ₀ ≈ P switch magnetism reversibly with temperature or light.",
        sum: `d0=${delta0},spin=${lowSpin ? "LS" : "HS"}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-jahn-teller-distortion",
    title: "Jahn–Teller Tetragonal Distortion in d⁹ Copper(II)",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Coordination Chemistry",
    equation: "ΔE_JT = ½ δ_z − ½ δ_xy",
    summary:
      "Quantify axial z-out bond elongation in Cu²⁺ octahedral complexes that lifts e_g orbital degeneracy.",
    keyTakeaway:
      "Elongating two axial ligands lowers d_z² energy while raising d_x²−y², stabilizing d⁹ complexes geometrically and splitting optical bands.",
    scene: "energy_orbital",
    c1: ["Axial Stretch Δr_z", 0, 0.5, 0.02, "Å", 0.24],
    c2: ["Base Δ₀", 10000, 18000, 500, "cm⁻¹", 12500],
    calc: (drz, d0) => {
      const splitEg = drz * d0 * 1.1;
      const stabKj = (0.5 * splitEg) / 83.6;
      return {
        m: [
          ["e_g Splitting", splitEg.toFixed(0), "cm⁻¹"],
          ["JT Stabilization", stabKj.toFixed(1), "kJ/mol"],
          ["Axial / Eq. Ratio", (1 + drz / 2.0).toFixed(2), ""],
          ["Symmetry", drz > 0.02 ? "D₄h Elongated" : "O_h Octahedral", ""],
        ],
        r1: drz / 0.5,
        r2: splitEg / 10000,
        curve: (x) => (x * 0.5 * d0 * 1.1) / 83.6,
        axes: ["Axial Δr_z (Å)", "JT Gain (kJ)"],
        state: `Δe_g=${splitEg.toFixed(0)} cm⁻¹ (${stabKj.toFixed(1)} kJ/mol)`,
        title: "Degeneracy-Driven Symmetry Breaking",
        body: "Cu(H₂O)₆²⁺ never sits as a regular octahedron: four short equatorial waters and two long axial waters appear in crystal structures.",
        sum: `drz=${drz},stab=${stabKj.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-18-electron-organometallic-rule",
    title: "18-Electron Rule & Metal Carbonyl π-Backbonding",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Organometallic Chemistry",
    equation: "VEC = Valence(M) + 2·L + X − q",
    summary:
      "Count valence electrons around transition-metal centers and watch CO stretching ν_CO shift downward with π-backbonding.",
    keyTakeaway:
      "Electron-rich low-valent metals push d-electron density into CO π* antibonding orbitals, strengthening M–C and lowering ν_CO.",
    scene: "energy_orbital",
    c1: ["Group Number (M)", 4, 10, 1, "d-block", 6],
    c2: ["CO Ligands", 2, 6, 1, "ligands", 6],
    c3: ["Net Charge q", -2, 2, 1, "", 0],
    calc: (grp, nCO, q) => {
      const vec = grp + 2 * nCO - q;
      const nuCO = 2143 - (10 - grp + 2) * 35 + q * 85;
      return {
        m: [
          ["Valence e⁻ Count", `${vec}`, "e⁻"],
          [
            "Status",
            vec === 18 ? "18e⁻ Closed Shell" : vec < 18 ? "Unsaturated" : "Hypervalent",
            "",
          ],
          ["IR ν(CO)", `${nuCO.toFixed(0)}`, "cm⁻¹"],
          ["Free CO Ref.", "2143", "cm⁻¹"],
        ],
        r1: Math.min(1, vec / 20),
        r2: (2200 - nuCO) / 500,
        curve: (x) => 2143 - (10 - (4 + x * 6) + 2) * 35 + q * 85,
        axes: ["Metal Group", "ν_CO (cm⁻¹)"],
        state: `${vec}e⁻ · ν_CO=${nuCO.toFixed(0)} cm⁻¹`,
        title: "Dewar–Chatt–Duncanson Synergy",
        body: "Comparing Cr(CO)₆ (2000 cm⁻¹) vs. [V(CO)₆]⁻ (1860 cm⁻¹) demonstrates anionic π-backbonding weakening the C≡O bond.",
        sum: `vec=${vec},nuCO=${nuCO}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-frost-latimer-redox-diagrams",
    title: "Frost Oxidation-State Diagrams & Disproportionation",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Inorganic Redox",
    equation: "n E° = ΔG° / (−F)  ·  Slope = E°(couple)",
    summary:
      "Evaluate thermodynamic stability across oxidation states on a Frost free-energy plot to spot disproportionation.",
    keyTakeaway:
      "Any species lying above the chord connecting its two neighboring oxidation states is unstable toward spontaneous disproportionation.",
    scene: "cartesian_plot",
    c1: ["Oxidation State n", 0, 7, 1, "", 4],
    c2: ["pH Condition", 0, 14, 1, "pH", 0],
    calc: (n, pH) => {
      const vals = [0, 0.5, -1.18, -0.3, -1.2, -1.0, -0.5, -0.4];
      const base = vals[Math.min(7, n)] ?? 0;
      const phShift = -0.0591 * pH * n * 0.5;
      const nE = base + phShift;
      const disp = n === 3 || n === 6;
      return {
        m: [
          ["Volt-Equiv nE°", nE.toFixed(2), "V"],
          ["Oxidation State", `+${n}`, "Mn(n)"],
          ["Stability", disp ? "Disproportionates" : "Thermodyn. Sink", ""],
          ["pH", `${pH}`, ""],
        ],
        r1: Math.min(1, Math.max(0.05, (nE + 4) / 6)),
        r2: n / 7,
        curve: (x) => {
          const idx = Math.min(7, Math.round(x * 7));
          return (vals[idx] ?? 0) - 0.03 * pH * idx;
        },
        axes: ["Ox. State n", "nE° (V)"],
        state: `Mn(+${n}): nE°=${nE.toFixed(2)} V`,
        title: "Convexity Equals Stability",
        body: "In acid, Mn²⁺ sits at the deepest Frost energy trough, explaining why permanganate oxidizes substrates all the way down to Mn²⁺.",
        sum: `n=${n},nE=${nE.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-madelung-ionic-lattice-stability",
    title: "Born–Landé Lattice Energy & Madelung Structure Constant",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Solid State Chemistry",
    equation: "U₀ = − (N_A M z⁺ z⁻ e²)/(4π ε₀ r₀) · (1 − 1/n)",
    summary:
      "Compare NaCl, CsCl, and ZnS Madelung constants and Born repulsion exponents to compute ionic crystal lattice enthalpy.",
    keyTakeaway:
      "Doubly charged Mg²⁺O²⁻ lattices pack nearly four times the lattice energy of Na⁺Cl⁻, raising melting point from 801 °C to 2852 °C.",
    scene: "geometry_measure",
    c1: ["Bond Dist r₀", 1.8, 3.6, 0.05, "Å", 2.82],
    c2: ["Charge |z⁺z⁻|", 1, 4, 1, "", 1],
    mode: ["Rock Salt (M=1.748)", "CsCl (M=1.763)"],
    calc: (rA, zProd, _, m) => {
      const M = m === "a" ? 1.7476 : 1.7627;
      const n = 9.0;
      const U = ((1389.35 * M * zProd) / rA) * (1 - 1 / n);
      return {
        m: [
          ["Lattice |U₀|", U.toFixed(0), "kJ/mol"],
          ["Madelung M", M.toFixed(4), ""],
          ["r₀ Distance", rA.toFixed(2), "Å"],
          ["Coord. Num", m === "a" ? "6 : 6" : "8 : 8", ""],
        ],
        r1: Math.min(1, U / 4500),
        r2: zProd / 4,
        curve: (x) => ((1389.35 * M * zProd) / (1.8 + x * 1.8)) * (1 - 1 / n),
        axes: ["r₀ (Å)", "|U₀| kJ/mol"],
        state: `|U₀|=${U.toFixed(0)} kJ/mol`,
        title: "Electrostatic Geometry Summation",
        body: "Alternating attractive and repulsive shells converge slowly to the purely geometric Madelung constant M.",
        sum: `U=${U.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-bragg-ewald-reciprocal-lattice",
    title: "Reciprocal Lattice & Miller Index d-Spacing Calculator",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Crystallography",
    equation: "1 / d_hkl² = (h² + k² + l²) / a²  ·  2 d sin θ = n λ",
    summary:
      "Compute cubic Miller plane spacing d_hkl, allowed FCC/BCC systematic absences, and Bragg diffraction peaks.",
    keyTakeaway:
      "Face-centered cubic crystals forbid mixed parity (h,k,l) reflections because destructive interference cancels half-cell waves.",
    scene: "geometry_measure",
    c1: ["Lattice Param a", 3.0, 6.5, 0.1, "Å", 4.08],
    c2: ["Sum h²+k²+l²", 1, 12, 1, "", 3],
    mode: ["FCC (All Even/Odd)", "BCC (h+k+l Even)"],
    calc: (aA, sSq, _, m) => {
      const d = aA / Math.sqrt(sSq);
      const lam = 1.5406;
      const sinT = Math.min(0.98, lam / (2 * d));
      const twoTheta = (2 * Math.asin(sinT) * 180) / Math.PI;
      const fccAllowed = [3, 4, 8, 11, 12].includes(sSq);
      const bccAllowed = [2, 4, 6, 8, 10, 12].includes(sSq);
      const ok = m === "a" ? fccAllowed : bccAllowed;
      return {
        m: [
          ["Spacing d_hkl", d.toFixed(3), "Å"],
          ["2θ Peak", twoTheta.toFixed(2), "°"],
          ["Selection Rule", ok ? "Allowed Peak" : "Systematic Absence", ""],
          ["h²+k²+l²", `${sSq}`, ""],
        ],
        r1: twoTheta / 140,
        r2: d / 5,
        curve: (x) => Math.exp(-Math.pow((x - twoTheta / 140) * 18, 2)) * (ok ? 1 : 0.08),
        axes: ["2θ Angle", "Diffraction"],
        state: `d=${d.toFixed(2)} Å · 2θ=${twoTheta.toFixed(1)}° (${ok ? "Allowed" : "Forbidden"})`,
        title: "Structure Factor Extinctions",
        body: "Tracking the sequence of allowed h²+k²+l² integers identifies FCC (3,4,8,11) versus BCC (2,4,6,8) immediately.",
        sum: `s=${sSq},2t=${twoTheta.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-kohlrausch-electrolyte-conductance",
    title: "Kohlrausch Law & Ostwald Weak Electrolyte Dilution",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Electrochemistry",
    equation: "Λ_m = Λ°_m − K √c  ·  K_a = c α² / (1 − α)",
    summary:
      "Contrast strong electrolyte √c ion-drag suppression against sharp weak-acid dissociation rise upon infinite dilution.",
    keyTakeaway:
      "At extreme dilution weak acids ionize nearly 100%, yet Ostwald’s law lets us extract K_a cleanly from molar conductance ratios.",
    scene: "reaction_vessel",
    c1: ["Concentration c", 0.001, 0.2, 0.004, "M", 0.02],
    c2: ["pK_a (Weak Acid)", 2.0, 6.0, 0.2, "", 4.76],
    calc: (c, pKa) => {
      const Ka = Math.pow(10, -pKa);
      const alpha = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / (2 * c);
      const lam0 = 390.7;
      const lamWeak = alpha * lam0;
      const lamStrong = lam0 - 110 * Math.sqrt(c);
      return {
        m: [
          ["Weak α Dissoc.", `${(alpha * 100).toFixed(2)}%`, ""],
          ["Weak Λ_m", lamWeak.toFixed(1), "S·cm²/mol"],
          ["Strong Λ_m", lamStrong.toFixed(1), "S·cm²/mol"],
          ["√c", Math.sqrt(c).toFixed(3), "M^½"],
        ],
        r1: alpha,
        r2: lamWeak / lam0,
        curve: (x) => {
          const conc = Math.pow(0.03 + x * 0.4, 2);
          const a = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * conc)) / (2 * conc);
          return a * lam0;
        },
        axes: ["√c", "Weak Λ_m"],
        state: `α=${(alpha * 100).toFixed(1)}% · Λ=${lamWeak.toFixed(1)}`,
        title: "Strong vs. Weak Ion Mobility",
        body: "Free H⁺ protons conduct anomalously fast via Grotthuss proton hopping along hydrogen-bonded water chains.",
        sum: `c=${c},alpha=${alpha.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-chelate-entropic-stability",
    title: "The Chelate Effect: ΔS° Gain in Multidentate Coordination",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Coordination Chemistry",
    equation: "[M(H₂O)₆]²⁺ + 3 en → [M(en)₃]²⁺ + 6 H₂O  (Δn = +3 mol)",
    summary:
      "Quantify the thermodynamic free-energy boost when chelating ligands liberate bound solvent molecules into bulk solution.",
    keyTakeaway:
      "Replacing 6 monodentate waters with 3 bidentate ethylenediamine ligands triples free-particle entropy ΔS°, boosting K_f by ~10⁸.",
    scene: "reaction_vessel",
    c1: ["Chelate Denticity", 1, 6, 1, "donor sites", 2],
    c2: ["Temp T", 273, 373, 5, "K", 298],
    calc: (dent, T) => {
      const freedMols = dent === 1 ? 0 : dent - 1;
      const dS_J = freedMols * 65;
      const tdS_kJ = (T * dS_J) / 1000;
      const logKf = 4.5 + tdS_kJ / 5.71;
      return {
        m: [
          ["Net Δn Released", `+${freedMols}`, "mol/ligand"],
          ["Entropy Gain TΔS°", tdS_kJ.toFixed(1), "kJ/mol"],
          ["log₁₀ β Stability", logKf.toFixed(1), ""],
          ["Complex Type", dent === 6 ? "Hexadentate EDTA" : `${dent}-dentate`, ""],
        ],
        r1: freedMols / 5,
        r2: logKf / 25,
        curve: (x) => 4.5 + (T * (x * 5) * 65) / 1000 / 5.71,
        axes: ["Released Waters", "log K_f"],
        state: `TΔS°=+${tdS_kJ.toFixed(1)} kJ/mol · log K≈${logKf.toFixed(1)}`,
        title: "Entropic Liberation of Solvent",
        body: "EDTA⁶⁻ wraps all 6 coordination sites with a single molecule, liberating 5 waters and locking heavy metals tightly.",
        sum: `dent=${dent},logK=${logKf.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-mossbauer-isomer-shift-fe",
    title: "Mössbauer Spectroscopy: Iron Oxidation & Spin Diagnostics",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Bioinorganic Chemistry",
    equation: "δ_IS ∝ |ψ_s(0)|²_abs − |ψ_s(0)|²_src  ·  ΔE_Q",
    summary:
      "Resolve heme and iron-sulfur active sites via recoilless gamma-ray nuclear isomer shift δ and quadrupole splitting ΔE_Q.",
    keyTakeaway:
      "Shielding by extra 3d electrons lowers s-electron density at the ⁵⁷Fe nucleus, giving Fe(II) a characteristically higher δ than Fe(III).",
    scene: "wave_optics",
    c1: ["Velocity Scan v", -4.0, 4.0, 0.2, "mm/s", 0.9],
    c2: ["Quadrupole ΔE_Q", 0.2, 3.2, 0.1, "mm/s", 2.2],
    mode: ["Fe(II) High-Spin (δ=1.1)", "Fe(III) Low-Spin (δ=0.2)"],
    calc: (v, dEq, _, m) => {
      const delta = m === "a" ? 1.1 : 0.22;
      const p1 = delta - dEq / 2;
      const p2 = delta + dEq / 2;
      const abs =
        1 -
        0.55 * (1 / (1 + Math.pow((v - p1) / 0.22, 2)) + 1 / (1 + Math.pow((v - p2) / 0.22, 2)));
      return {
        m: [
          ["Isomer Shift δ", delta.toFixed(2), "mm/s"],
          ["Quadrupole ΔE_Q", dEq.toFixed(2), "mm/s"],
          ["Transmission", `${(abs * 100).toFixed(1)}%`, ""],
          ["Species", m === "a" ? "Fe²⁺ (d⁶)" : "Fe³⁺ (d⁵)", ""],
        ],
        r1: 1 - abs,
        r2: dEq / 3.2,
        curve: (x) => {
          const vv = -3 + x * 6;
          return (
            1 -
            0.55 *
              (1 / (1 + Math.pow((vv - p1) / 0.25, 2)) + 1 / (1 + Math.pow((vv - p2) / 0.25, 2)))
          );
        },
        axes: ["v (mm/s)", "γ Transm."],
        state: `δ=${delta} · ΔE_Q=${dEq.toFixed(1)} mm/s`,
        title: "Doppler-Modulated Nuclear Resonance",
        body: "Mars rovers used miniaturized Mössbauer spectrometers to identify iron minerals proving ancient liquid water.",
        sum: `mode=${m},dEq=${dEq}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-marcus-electron-transfer",
    title: "Marcus Electron Transfer Theory & Inverted Region",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Physical Chemistry",
    equation: "ΔG‡ = (λ + ΔG°)² / (4λ)",
    summary:
      "Observe why strongly exergonic electron transfers (−ΔG° > λ) paradoxically slow down in the Marcus inverted region.",
    keyTakeaway:
      "Maximum transfer rate peaks barrierlessly when driving force matches reorganization energy (−ΔG° = λ), vital for natural photosynthesis.",
    scene: "energy_orbital",
    c1: ["Driving Force −ΔG°", 0, 2.4, 0.05, "eV", 1.1],
    c2: ["Reorg. Energy λ", 0.3, 1.8, 0.05, "eV", 1.0],
    calc: (negDG, lam) => {
      const dgStar = Math.pow(lam - negDG, 2) / (4 * lam);
      const kRel = Math.exp(-dgStar / 0.0257);
      const inverted = negDG > lam;
      return {
        m: [
          ["Barrier ΔG‡", dgStar.toFixed(3), "eV"],
          ["Rel. Rate log₁₀k", Math.log10(Math.max(1e-12, kRel)).toFixed(2), ""],
          ["Regime", inverted ? "Marcus Inverted" : "Normal Region", ""],
          ["Peak Condition", `λ = ${lam.toFixed(2)} eV`, ""],
        ],
        r1: Math.min(1, Math.max(0.05, kRel)),
        r2: negDG / 2.4,
        curve: (x) => {
          const f = x * 2.4;
          return Math.exp(-Math.pow(lam - f, 2) / (4 * lam * 0.08));
        },
        axes: ["−ΔG° (eV)", "k_ET rel"],
        state: `${inverted ? "Inverted Region" : "Normal"} · ΔG‡=${dgStar.toFixed(2)} eV`,
        title: "Parabolic Free-Energy Surfaces",
        body: "In photosynthetic reaction centers, charge recombination falls in the inverted region, keeping solar energy trapped efficiently.",
        sum: `dG=${negDG},lam=${lam}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-fick-second-law-diffusion",
    title: "Fick’s Second Law: Non-Steady Concentration Profiles",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Transport Phenomena",
    equation: "C(x, t) = C₀ erfc[x / (2√(D t))]",
    summary:
      "Track dopant or solute penetration front advancing into a solid or gel over time t and diffusivity D.",
    keyTakeaway:
      "Case-hardening steel and doping silicon wafers scale penetration depth with the square root √(D t).",
    scene: "thermo_fluid",
    c1: ["Diffusion Time t", 10, 3600, 30, "s", 600],
    c2: ["Diffusivity log₁₀(D)", -14, -9, 0.25, "m²/s", -11],
    calc: (t, logD) => {
      const D = Math.pow(10, logD);
      const charLenUm = 2 * Math.sqrt(D * t) * 1e6;
      const flux = Math.sqrt(D / (Math.PI * t)) * 1e6;
      return {
        m: [
          [
            "Penetration 2√Dt",
            charLenUm > 1000 ? `${(charLenUm / 1000).toFixed(2)} mm` : `${charLenUm.toFixed(1)} μm`,
            "",
          ],
          ["Surface Flux", flux.toFixed(2), "μm/s·C₀"],
          ["Diffusivity D", D.toExponential(1), "m²/s"],
          ["Time t", `${t}`, "s"],
        ],
        r1: Math.min(1, charLenUm / 500),
        r2: t / 3600,
        curve: (x) => Math.exp(-Math.pow(x * 3, 2)),
        axes: ["Depth x / 2√Dt", "C / C₀"],
        state: `Depth ≈ ${charLenUm.toFixed(1)} μm`,
        title: "Error-Function Concentration Tail",
        body: "Because temperature enters D exponentially via Arrhenius scaling, furnace heating controls solid-state diffusion sharply.",
        sum: `len=${charLenUm.toFixed(1)}um`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-heterogeneous-thiele-modulus",
    title: "Porous Catalyst Pellet Thiele Modulus & Effectiveness η",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Reaction Engineering",
    equation: "η = (3 / φ²) · (φ coth φ − 1)  ·  φ = R √(k / D_eff)",
    summary:
      "Balance intrinsic catalytic reaction speed against internal pore diffusion inside porous industrial pellets.",
    keyTakeaway:
      "When Thiele modulus φ ≫ 1, reactants are consumed in the outer shell before reaching the pellet core, wasting catalyst interior.",
    scene: "reaction_vessel",
    c1: ["Thiele Modulus φ", 0.2, 15.0, 0.2, "", 3.5],
    c2: ["Pellet Radius R", 0.5, 6.0, 0.25, "mm", 2.0],
    calc: (phi, Rmm) => {
      const eta = phi < 0.05 ? 1 : (3 / (phi * phi)) * (phi / Math.tanh(phi) - 1);
      const regime =
        phi < 0.6 ? "Reaction Limited" : phi > 4 ? "Pore-Diff Limited" : "Intermediate";
      return {
        m: [
          ["Effectiveness η", `${(eta * 100).toFixed(1)}%`, ""],
          ["Thiele φ", phi.toFixed(1), ""],
          ["Regime", regime, ""],
          ["Pellet R", Rmm.toFixed(1), "mm"],
        ],
        r1: eta,
        r2: phi / 15,
        curve: (x) => {
          const p = 0.2 + x * 14.8;
          return (3 / (p * p)) * (p / Math.tanh(p) - 1);
        },
        axes: ["Thiele φ", "Effectiveness η"],
        state: `η=${(eta * 100).toFixed(1)}% (${regime})`,
        title: "Diffusion–Reaction Trade-Off",
        body: "Extruding catalysts into hollow rings or trilobes cuts effective diffusion path R without causing excessive packed-bed pressure drop.",
        sum: `phi=${phi},eta=${(eta * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-cstr-vs-pfr-reactor",
    title: "Continuous Stirred Tank (CSTR) vs. Plug Flow (PFR) Conversion",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Reaction Engineering",
    equation: "X_CSTR = Da / (1 + Da)  ·  X_PFR = 1 − exp(−Da)",
    summary:
      "Compare chemical reactor conversion efficiency X across Damköhler number Da = k τ for mixed vs. tubular reactors.",
    keyTakeaway:
      "For positive-order kinetics, a Plug Flow Reactor always achieves higher conversion than a single CSTR of identical volume.",
    scene: "reaction_vessel",
    c1: ["Damköhler Da = kτ", 0.1, 8.0, 0.1, "", 2.5],
    c2: ["CSTR Stages N", 1, 10, 1, "tanks", 2],
    calc: (Da, N) => {
      const xCstr1 = Da / (1 + Da);
      const xPfr = 1 - Math.exp(-Da);
      const xSeries = 1 - 1 / Math.pow(1 + Da / N, N);
      return {
        m: [
          ["PFR Conv. X", `${(xPfr * 100).toFixed(1)}%`, ""],
          ["1-CSTR Conv.", `${(xCstr1 * 100).toFixed(1)}%`, ""],
          [`${N}-CSTR Series`, `${(xSeries * 100).toFixed(1)}%`, ""],
          ["Damköhler Da", Da.toFixed(1), ""],
        ],
        r1: xPfr,
        r2: xCstr1,
        curve: (x) => 1 - Math.exp(-(0.1 + x * 7.9)),
        axes: ["Da = kτ", "X_PFR"],
        state: `PFR ${(xPfr * 100).toFixed(0)}% vs CSTR ${(xCstr1 * 100).toFixed(0)}%`,
        title: "Residence-Time Distribution Impact",
        body: "Immediate back-mixing inside a CSTR dilutes reactant concentration down to the low outlet concentration.",
        sum: `Da=${Da},PFR=${(xPfr * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-fenske-fractional-stages",
    title: "McCabe–Thiele & Fenske Minimum Distillation Plates",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Separation Engineering",
    equation: "N_min = ln[(x_D/(1−x_D)) · ((1−x_B)/x_B)] / ln α",
    summary:
      "Determine minimum theoretical equilibrium trays required to purify volatile mixtures by relative volatility α.",
    keyTakeaway:
      "When relative volatility α approaches 1.05 (close-boiling isomers), required distillation column height explodes past 100 stages.",
    scene: "reaction_vessel",
    c1: ["Volatility α", 1.1, 4.0, 0.05, "", 2.1],
    c2: ["Top Purity x_D", 0.85, 0.998, 0.005, "", 0.98],
    calc: (alpha, xD) => {
      const xB = 0.02;
      const nMin = Math.log((xD / (1 - xD)) * ((1 - xB) / xB)) / Math.log(alpha);
      const rMin = 1 / (alpha - 1);
      return {
        m: [
          ["Min Plates N_min", nMin.toFixed(1), "stages"],
          ["Est. Real (2×)", Math.ceil(nMin * 2).toString(), "trays"],
          ["Min Reflux R_min", rMin.toFixed(2), ""],
          ["Purity x_D", `${(xD * 100).toFixed(1)}%`, ""],
        ],
        r1: Math.min(1, nMin / 60),
        r2: (alpha - 1.1) / 2.9,
        curve: (x) => Math.log((xD / (1 - xD)) * ((1 - xB) / xB)) / Math.log(1.15 + x * 2.85),
        axes: ["Volatility α", "N_min Stages"],
        state: `N_min=${nMin.toFixed(1)} · R_min=${rMin.toFixed(2)}`,
        title: "Vapor–Liquid Equilibrium Staging",
        body: "Operating at higher reflux ratio trades extra reboiler steam energy for fewer physical column trays.",
        sum: `alpha=${alpha},Nmin=${nMin.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-photoelectrochemical-band-edge",
    title: "Semiconductor Photocatalyst Band-Edge Water Splitting",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Materials Electrochemistry",
    equation: "E_g ≥ 1.23 eV + η_OER + η_HER  ·  λ_edge = 1240 / E_g",
    summary:
      "Evaluate semiconductor bandgap alignment against hydrogen evolution (0 V) and oxygen evolution (+1.23 V) redox potentials.",
    keyTakeaway:
      "TiO₂ (3.2 eV) spans both water redox potentials cleanly yet absorbs only UV light; narrowing E_g boosts solar photon capture.",
    scene: "energy_orbital",
    c1: ["Bandgap E_g", 1.4, 3.6, 0.1, "eV", 2.4],
    c2: ["Overpot. Loss η", 0.2, 1.0, 0.05, "V", 0.55],
    calc: (Eg, loss) => {
      const req = 1.23 + loss;
      const capable = Eg >= req;
      const lamNm = 1240 / Eg;
      const solarPct = Math.max(2, Math.min(48, (3.8 - Eg) * 20));
      return {
        m: [
          ["Cutoff λ_edge", lamNm.toFixed(0), "nm"],
          ["Required Gap", req.toFixed(2), "eV"],
          ["Water Split", capable ? "Thermodyn. Allowed" : "Insufficient Voltage", ""],
          ["AM1.5G Capture", `${solarPct.toFixed(0)}%`, "photons"],
        ],
        r1: solarPct / 50,
        r2: Eg / 3.6,
        curve: (x) => Math.max(0, (3.8 - (1.4 + x * 2.2)) * 20),
        axes: ["Bandgap E_g", "Solar Capture %"],
        state: `E_g=${Eg.toFixed(1)} eV (${lamNm.toFixed(0)}nm) · ${capable ? "Active" : "Too Narrow"}`,
        title: "Solar-to-Hydrogen Band Gap Window",
        body: "The optimal single-absorber water-splitting bandgap sits around 2.0–2.2 eV in the visible spectrum.",
        sum: `Eg=${Eg},ok=${capable}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-cyclic-voltammetry-randles-sevcik",
    title: "Cyclic Voltammetry & Randles–Ševčík Scan-Rate Scaling",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Electroanalytical",
    equation: "i_p = 2.69×10⁵ n^(3/2) A D^(1/2) C ν^(1/2)",
    summary:
      "Distinguish diffusion-controlled redox couples (i_p ∝ √ν) from surface-adsorbed redox films (i_p ∝ ν) in cyclic voltammetry.",
    keyTakeaway:
      "Reversible one-electron cyclic voltammograms always maintain an ideal peak-to-peak separation ΔE_p ≈ 59 mV at 298 K.",
    scene: "circuit_field",
    c1: ["Scan Rate ν", 10, 500, 10, "mV/s", 100],
    c2: ["Diffusivity D (×10⁻⁶)", 1, 20, 1, "cm²/s", 7],
    calc: (nuMv, d6) => {
      const nu = nuMv / 1000;
      const D = d6 * 1e-6;
      const ipUa = 2.69e5 * 0.07 * Math.sqrt(D) * 1e-6 * Math.sqrt(nu) * 1e6;
      const dEpMv = 59.1 + Math.sqrt(nuMv) * 0.4;
      return {
        m: [
          ["Peak Current i_p", ipUa.toFixed(2), "μA"],
          ["Peak Split ΔE_p", dEpMv.toFixed(1), "mV"],
          ["Scan Rate ν", `${nuMv}`, "mV/s"],
          ["√ν Scaling", Math.sqrt(nu).toFixed(3), "√(V/s)"],
        ],
        r1: Math.min(1, ipUa / 60),
        r2: nuMv / 500,
        curve: (x) => 2.69e5 * 0.07 * Math.sqrt(D) * 1e-6 * Math.sqrt((10 + x * 490) / 1000) * 1e6,
        axes: ["Scan Rate ν", "Peak i_p (μA)"],
        state: `i_p=${ipUa.toFixed(1)} μA · ΔE_p=${dEpMv.toFixed(0)} mV`,
        title: "Reversible Nernstian Peak Split",
        body: "When ΔE_p widens far past 59/n mV at higher scan speeds, sluggish heterogeneous electron transfer becomes rate-limiting.",
        sum: `nu=${nuMv},ip=${ipUa.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "chem-uni-step-growth-carothers-degree",
    title: "Carothers Step-Growth Polymerization & Gel Point",
    discipline: "Chemistry",
    level: "University / Open",
    subfield: "Polymer Chemistry",
    equation: "X̄_n = 1 / (1 − p)  (Stoichiometric r = 1)",
    summary:
      "See why condensation polyesters and nylons demand >99% functional-group conversion p to build high molecular weight chains.",
    keyTakeaway:
      "At 95% monomer conversion, Carothers degree of polymerization reaches only X̄_n = 20—demanding 99.5%+ conversion for engineering plastics.",
    scene: "reaction_vessel",
    c1: ["Conversion p %", 50, 99.5, 0.5, "%", 96.0],
    c2: ["Stoich. Ratio r", 0.9, 1.0, 0.01, "", 1.0],
    calc: (pPct, r) => {
      const p = pPct / 100;
      const xn = (1 + r) / Math.max(0.004, 1 + r - 2 * r * p);
      const mwKda = (xn * 192) / 1000;
      return {
        m: [
          ["Degree X̄_n", xn.toFixed(1), "units"],
          ["Number Avg M_n", mwKda.toFixed(1), "kDa"],
          ["PDI (1 + p)", (1 + p).toFixed(2), ""],
          ["Conversion p", `${pPct.toFixed(1)}%`, ""],
        ],
        r1: Math.min(1, xn / 200),
        r2: p,
        curve: (x) => {
          const pv = 0.5 + x * 0.49;
          return 1 / (1 - pv);
        },
        axes: ["Conversion p", "Chain Length X̄_n"],
        state: `X̄_n=${xn.toFixed(0)} (${mwKda.toFixed(1)} kDa)`,
        title: "Extreme Conversion Sensitivity",
        body: "Adding even 2% excess diacid (r = 0.98) caps molecular weight cleanly to control melt viscosity during nylon spinning.",
        sum: `p=${pPct},Xn=${xn.toFixed(0)}`,
      };
    },
  }),
];
