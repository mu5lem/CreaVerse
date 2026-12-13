import { buildScaleSpec, CompactSpecInput } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

const ITEMS: CompactSpecInput[] = [
  // ================= MATRIC / HIGH SCHOOL (Remaining 10 of +20 Physics) =================
  {
    id: "phy-hs-density-hydrometer",
    title: "Hydrometer Depth & Battery Electrolyte",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Fluid Statics",
    equation: "ρ_fluid · h_sub = const",
    summary:
      "Float a weighted hydrometer across oils, water, and sulfuric acid to read specific gravity.",
    keyTakeaway:
      "Denser liquids require less displaced depth to balance the fixed hydrometer weight.",
    scene: "thermo_fluid",
    c1: ["Specific Gravity", 0.8, 1.35, 0.02, "SG", 1.15],
    c2: ["Fluid Temp", 5, 45, 5, "°C", 20],
    calc: (sg, temp) => {
      const depth = 10 / sg;
      const charge = Math.max(0, Math.min(100, ((sg - 1.1) / 0.18) * 100));
      return {
        m: [
          ["Specific Gravity", sg.toFixed(2), "SG"],
          ["Submerged Stem", depth.toFixed(1), "cm"],
          ["Pb-Acid Charge", `${charge.toFixed(0)}%`, "state"],
          ["Temp", `${temp}`, "°C"],
        ],
        r1: Math.min(1, depth / 13),
        r2: charge / 100,
        curve: (x) => 10 / (0.8 + x * 0.55),
        axes: ["Specific Gravity", "Depth (cm)"],
        state: `SG = ${sg.toFixed(2)} · Stem submerged ${depth.toFixed(1)} cm`,
        title: charge > 75 ? "Charged Battery Electrolyte" : "Aqueous Fluid Equilibrium",
        body: `Higher density floats the hydrometer higher.`,
        sum: `SG=${sg} -> depth=${depth.toFixed(1)}cm`,
      };
    },
  },
  {
    id: "phy-hs-car-braking-distance",
    title: "Thinking vs. Braking Stopping Distance",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Motion & Safety",
    equation: "d = v t_react + v² / (2 μ g)",
    summary:
      "Test how highway speed, driver reaction delay, and rain friction govern total stopping distance.",
    keyTakeaway:
      "Braking distance scales quadratically with velocity (v²), quadrupling when speed doubles.",
    scene: "kinematics_motion",
    c1: ["Car Speed (v)", 10, 40, 2, "m/s", 25],
    c2: ["Reaction Time", 0.4, 2.0, 0.1, "s", 0.8],
    mode: ["Dry Asphalt (μ=0.8)", "Wet Rain (μ=0.35)"],
    calc: (v, tr, _v, mode) => {
      const mu = mode === "a" ? 0.8 : 0.35;
      const dt = v * tr;
      const db = (v * v) / (2 * mu * 9.81);
      return {
        m: [
          ["Total Stop", (dt + db).toFixed(1), "m"],
          ["Thinking Dist", dt.toFixed(1), "m"],
          ["Braking Dist", db.toFixed(1), "m"],
          ["Speed", (v * 3.6).toFixed(0), "km/h"],
        ],
        r1: Math.min(1, (dt + db) / 300),
        r2: db / (dt + db),
        curve: (x) => {
          const sv = 10 + x * 30;
          return sv * tr + (sv * sv) / (2 * mu * 9.81);
        },
        axes: ["Speed (m/s)", "Stop Distance (m)"],
        state: `${(v * 3.6).toFixed(0)} km/h stops in ${(dt + db).toFixed(1)} m`,
        title: mode === "b" ? "Wet Road Doubles Skidding" : "Quadratic Braking Curve",
        body: `Reaction adds ${dt.toFixed(1)} m before brakes engage.`,
        sum: `v=${v}m/s, μ=${mu} -> ${(dt + db).toFixed(1)}m`,
      };
    },
  },
  {
    id: "phy-hs-manometer-u-tube",
    title: "U-Tube Gas Pressure Manometer",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Fluid Pressure",
    equation: "P_gas = P_atm + ρ g Δh",
    summary: "Balance trapped gas pressure against water or mercury columns inside a glass U-tube.",
    keyTakeaway: "Absolute pressure equals atmospheric pressure plus hydrostatic column ρgΔh.",
    scene: "thermo_fluid",
    c1: ["Gauge Pressure", -20, 60, 2, "kPa", 25],
    c2: ["Liquid Density", 1.0, 13.6, 0.2, "g/cm³", 1.0],
    calc: (pg, rho) => {
      const dh = ((pg * 1000) / (rho * 1000 * 9.81)) * 100;
      return {
        m: [
          ["Abs. Pressure", (101.3 + pg).toFixed(1), "kPa"],
          ["Column Δh", dh.toFixed(1), "cm"],
          ["Gauge P", `${pg >= 0 ? "+" : ""}${pg}`, "kPa"],
          ["Fluid", rho > 10 ? "Mercury" : "Water", "tube"],
        ],
        r1: Math.min(1, Math.abs(dh) / 600),
        r2: (101.3 + pg) / 170,
        curve: (x) => (((-20 + x * 80) * 1000) / (rho * 1000 * 9.81)) * 100,
        axes: ["Gauge P (kPa)", "Δh (cm)"],
        state: `P_abs = ${(101.3 + pg).toFixed(1)} kPa · Δh = ${dh.toFixed(1)} cm`,
        title: pg >= 0 ? "Positive Pressure Pushes Open Arm Up" : "Partial Vacuum",
        body: `Denser mercury compresses Δh over 13× smaller than water.`,
        sum: `Pg=${pg}kPa -> dh=${dh.toFixed(1)}cm`,
      };
    },
  },
  {
    id: "phy-hs-bouncing-ball-cor",
    title: "Restitution & Inelastic Bounce Decay",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Collisions",
    equation: "e = √(h_next / h_prev)",
    summary:
      "Drop sports balls with adjustable coefficient of restitution e to track exponential bounce decay.",
    keyTakeaway: "Each rebound retains fraction e² of previous gravitational energy.",
    scene: "kinematics_motion",
    c1: ["Drop Height (h₀)", 1, 10, 0.5, "m", 4],
    c2: ["Restitution (e)", 0.3, 0.95, 0.05, "", 0.8],
    calc: (h0, e) => {
      const h1 = h0 * e * e;
      return {
        m: [
          ["1st Rebound", h1.toFixed(2), "m"],
          ["3rd Rebound", (h0 * Math.pow(e, 6)).toFixed(2), "m"],
          ["Energy Lost", `${((1 - e * e) * 100).toFixed(0)}%`, "/ bounce"],
          ["Impact v", Math.sqrt(2 * 9.81 * h0).toFixed(1), "m/s"],
        ],
        r1: h1 / h0,
        r2: e,
        curve: (x) => h0 * Math.pow(e, 2 * Math.round(x * 8)),
        axes: ["Bounce #", "Height (m)"],
        state: `e=${e.toFixed(2)} → 1st bounce ${h1.toFixed(2)} m`,
        title: e > 0.85 ? "Near-Elastic Bounce" : "Damped Decay",
        body: `${(e * e * 100).toFixed(0)}% mechanical energy survives each impact.`,
        sum: `h0=${h0}, e=${e} -> h1=${h1.toFixed(2)}m`,
      };
    },
  },
  {
    id: "phy-hs-step-up-down-transformer",
    title: "High-Voltage Power Line Loss Reduction",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electromagnetism",
    equation: "P_loss = (P / V)² R_cable",
    summary:
      "Step grid voltage from 11 kV to 400 kV to crush I²R resistive heating losses across long transmission cables.",
    keyTakeaway:
      "Multiplying voltage by 10 slashes current 10× and reduces cable heating losses by 100×.",
    scene: "circuit_field",
    c1: ["Grid Voltage", 11, 400, 11, "kV", 132],
    c2: ["Line Resistance", 1, 20, 1, "Ω", 8],
    calc: (kv, r) => {
      const I = 10e6 / (kv * 1000);
      const lossKw = (I * I * r) / 1000;
      const eff = Math.max(0, 100 - (lossKw / 10000) * 100);
      return {
        m: [
          ["Current", I.toFixed(1), "A"],
          ["Heat Loss", lossKw.toFixed(0), "kW"],
          ["Efficiency", eff.toFixed(1), "%"],
          ["Grid kV", `${kv}`, "kV"],
        ],
        r1: eff / 100,
        r2: Math.min(1, I / 900),
        curve: (x) => Math.min(5000, (Math.pow(10e6 / ((11 + x * 389) * 1000), 2) * r) / 1000),
        axes: ["Grid kV", "Loss (kW)"],
        state: `${kv} kV (${I.toFixed(0)} A) → ${eff.toFixed(1)}% grid efficiency`,
        title: eff > 95 ? "Efficient HV Grid" : "Heavy Low-V Heating",
        body: `Transmitting 10 MW at ${kv} kV keeps losses to ${lossKw.toFixed(0)} kW.`,
        sum: `V=${kv}kV -> Loss=${lossKw.toFixed(0)}kW`,
      };
    },
  },
  {
    id: "phy-hs-doppler-siren-shift",
    title: "Ambulance Siren Doppler Shift",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Sound Waves",
    equation: "f_obs = f₀ v / (v ∓ v_s)",
    summary: "Compare approaching vs. receding siren pitch shifts on a stationary listener.",
    keyTakeaway:
      "Approaching waves bunch closer together (higher pitch); receding waves stretch apart (lower pitch).",
    scene: "wave_optics",
    c1: ["Vehicle Speed", 0, 50, 2, "m/s", 25],
    c2: ["Siren Pitch f₀", 300, 1000, 25, "Hz", 600],
    mode: ["Approaching", "Receding"],
    calc: (vs, f0, _v, mode) => {
      const f = mode === "a" ? (f0 * 343) / (343 - vs) : (f0 * 343) / (343 + vs);
      return {
        m: [
          ["Heard Freq", f.toFixed(1), "Hz"],
          ["Shift Δf", `${f - f0 >= 0 ? "+" : ""}${(f - f0).toFixed(1)}`, "Hz"],
          ["Speed", (vs * 3.6).toFixed(0), "km/h"],
          ["Dir", mode === "a" ? "Closer" : "Away", ""],
        ],
        r1: Math.min(1, f / 1200),
        r2: vs / 50,
        curve: (x) => (f0 * 343) / (mode === "a" ? 343 - x * 50 : 343 + x * 50),
        axes: ["Speed (m/s)", "Freq (Hz)"],
        state: `${mode === "a" ? "Approaching" : "Receding"} → ${f.toFixed(1)} Hz`,
        title: mode === "a" ? "Compressed Approaching Waves" : "Stretched Receding Waves",
        body: `Pitch shifts by ${(f - f0).toFixed(1)} Hz.`,
        sum: `vs=${vs} -> f=${f.toFixed(1)}Hz`,
      };
    },
  },
  {
    id: "phy-hs-thermal-efficiency-engine",
    title: "Heat Engine Efficiency & Exhaust Loss",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Energy",
    equation: "η = W_out / Q_in × 100%",
    summary:
      "Compare petrol, diesel, and electric drivetrains from fuel input to useful mechanical work.",
    keyTakeaway:
      "Thermal combustion engines reject most input energy as heat; EVs convert over 85% directly to motion.",
    scene: "thermo_fluid",
    c1: ["Fuel Energy", 100, 1000, 50, "MJ", 400],
    c2: ["Efficiency η", 20, 92, 2, "%", 32],
    calc: (qin, eff) => {
      const w = (qin * eff) / 100;
      return {
        m: [
          ["Useful Work", w.toFixed(0), "MJ"],
          ["Waste Heat", (qin - w).toFixed(0), "MJ"],
          ["Efficiency", `${eff}%`, ""],
          ["Input Q", `${qin}`, "MJ"],
        ],
        r1: eff / 100,
        r2: (qin - w) / qin,
        curve: (x) => (qin * (20 + x * 72)) / 100,
        axes: ["Efficiency %", "Work (MJ)"],
        state: `${eff}% → ${w.toFixed(0)} MJ work · ${(qin - w).toFixed(0)} MJ heat`,
        title: eff > 70 ? "High-Efficiency EV Motor" : "Combustion Thermal Waste",
        body: `${(qin - w).toFixed(0)} MJ warms exhaust and cooling fluid.`,
        sum: `Qin=${qin}, η=${eff}% -> W=${w.toFixed(0)}MJ`,
      };
    },
  },
  {
    id: "phy-hs-terminal-velocity-parachute",
    title: "Skydiver Drag & Parachute Opening",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Forces",
    equation: "v_t = √(2mg / (ρ C_d A))",
    summary: "Compare streamlined freefall speed against open canopy terminal descent.",
    keyTakeaway:
      "Opening a wide canopy raises air drag immediately, dropping terminal landing speed safely.",
    scene: "kinematics_motion",
    c1: ["Mass", 50, 110, 5, "kg", 75],
    c2: ["Canopy Area", 1, 35, 1, "m²", 20],
    mode: ["Parachute Open", "Freefall Tucked"],
    calc: (m, a, _v, mode) => {
      const area = mode === "a" ? Math.max(8, a) : 0.7;
      const vt = Math.sqrt((2 * m * 9.81) / (1.225 * 1.3 * area));
      return {
        m: [
          ["Terminal Speed", vt.toFixed(1), "m/s"],
          ["Landing km/h", (vt * 3.6).toFixed(0), "km/h"],
          ["Area", area.toFixed(1), "m²"],
          ["Weight", (m * 9.81).toFixed(0), "N"],
        ],
        r1: Math.min(1, vt / 65),
        r2: area / 35,
        curve: (x) => Math.sqrt((2 * m * 9.81) / (1.225 * 1.3 * (0.7 + x * 34))),
        axes: ["Area (m²)", "v_t (m/s)"],
        state: `${mode === "a" ? "Canopy" : "Freefall"} → ${vt.toFixed(1)} m/s`,
        title: vt < 7 ? "Safe Touchdown Speed" : "High-Speed Freefall",
        body: `Upward drag balances ${(m * 9.81).toFixed(0)} N weight.`,
        sum: `m=${m}, A=${area} -> vt=${vt.toFixed(1)}m/s`,
      };
    },
  },
  {
    id: "phy-hs-meter-rule-moments",
    title: "Uniform Meter Rule Torque Balance",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Moments",
    equation: "Σ τ_CW = Σ τ_CCW",
    summary: "Balance a 100 g meter ruler on an off-center pivot using a counterweight.",
    keyTakeaway:
      "A uniform ruler’s own weight acts through its 50 cm midpoint whenever the fulcrum shifts off-center.",
    scene: "kinematics_motion",
    c1: ["Fulcrum Mark", 15, 45, 1, "cm", 30],
    c2: ["Mass (m)", 50, 300, 10, "g", 120],
    calc: (piv, m) => {
      const arm = (100 * (50 - piv)) / m;
      const mark = piv - arm;
      const ok = mark >= 0;
      return {
        m: [
          ["Place Mass At", ok ? `${mark.toFixed(1)} cm` : "Off Stick", "mark"],
          ["CG Lever Arm", `${50 - piv}`, "cm"],
          ["Mass Lever", arm.toFixed(1), "cm"],
          ["State", ok ? "BALANCED" : "TOO LIGHT", ""],
        ],
        r1: piv / 50,
        r2: Math.min(1, arm / 35),
        curve: (x) => piv - (100 * (50 - piv)) / (50 + x * 250),
        axes: ["Mass (g)", "Mark (cm)"],
        state: ok ? `Hang ${m}g at ${mark.toFixed(1)} cm mark` : "Insufficient mass",
        title: ok ? "Moments Balanced" : "Increase Mass or Shift Pivot",
        body: `100g × ${50 - piv}cm = ${m}g × ${arm.toFixed(1)}cm.`,
        sum: `piv=${piv}, m=${m} -> ${mark.toFixed(1)}cm`,
      };
    },
  },
  {
    id: "phy-hs-ray-mirror-focal",
    title: "Concave & Convex Mirror Equation",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Optics",
    equation: "1/f = 1/d_o + 1/d_i",
    summary:
      "Slide a candle toward curved spherical mirrors to inspect real inverted vs. virtual upright images.",
    keyTakeaway: "Inside focal distance f, concave mirrors form magnified upright virtual images.",
    scene: "wave_optics",
    c1: ["Object Dist (d₀)", 5, 60, 1, "cm", 25],
    c2: ["Focal |f|", 8, 25, 1, "cm", 12],
    mode: ["Concave (+f)", "Convex (−f)"],
    calc: (doC, fMag, _v, mode) => {
      const f = mode === "a" ? fMag : -fMag;
      const dn = 1 / f - 1 / doC;
      const di = Math.abs(dn) < 0.001 ? 999 : 1 / dn;
      const m = -di / doC;
      return {
        m: [
          ["Image dᵢ", Math.abs(di) > 400 ? "∞" : di.toFixed(1), "cm"],
          ["Mag", Math.abs(m) > 20 ? "∞" : `${m.toFixed(2)}×`, ""],
          ["Type", di > 0 ? "REAL" : "VIRTUAL", "optics"],
          ["Focal f", `${f}`, "cm"],
        ],
        r1: doC / 60,
        r2: Math.min(1, Math.abs(di) / 60),
        curve: (x) => {
          const d = 5 + x * 55;
          const den = 1 / f - 1 / d;
          return Math.max(-50, Math.min(60, Math.abs(den) < 0.01 ? 60 : 1 / den));
        },
        axes: ["d₀ (cm)", "dᵢ (cm)"],
        state:
          di > 0 ? `Real image at ${di.toFixed(1)} cm` : `Virtual upright image (${m.toFixed(2)}×)`,
        title: di > 0 ? "Real Inverted Projection" : "Virtual Upright View",
        body: `1/${f} = 1/${doC} + 1/dᵢ.`,
        sum: `do=${doC}, f=${f} -> di=${di.toFixed(1)}`,
      };
    },
  },

  // ================= FSC / ICS · A-LEVEL / AP (+20 Physics) =================
  {
    id: "phy-ap-doppler-relativity-em",
    title: "Relativistic Doppler Redshift z",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativity",
    equation: "1 + z = √((1 + β) / (1 − β))",
    summary: "Shift visible light across relativistic approach and recession velocities β = v/c.",
    keyTakeaway:
      "Relativistic time dilation makes transverse/longitudinal light shifts depend symmetrically on β.",
    scene: "wave_optics",
    c1: ["Velocity β (v/c)", -0.8, 0.8, 0.05, "c", 0.35],
    c2: ["Rest λ₀", 400, 680, 10, "nm", 500],
    calc: (b, l0) => {
      const zp1 = Math.sqrt((1 + b) / (1 - b));
      const obs = l0 * zp1;
      return {
        m: [
          ["Observed λ", obs.toFixed(0), "nm"],
          ["Redshift z", (zp1 - 1).toFixed(3), ""],
          ["β (v/c)", b.toFixed(2), "c"],
          ["Shift", b >= 0 ? "Redshift" : "Blueshift", ""],
        ],
        r1: Math.min(1, (obs - 200) / 1400),
        r2: (b + 0.8) / 1.6,
        curve: (x) => l0 * Math.sqrt((1 + (-0.8 + x * 1.6)) / (1 - (-0.8 + x * 1.6))),
        axes: ["β (-0.8..+0.8)", "Observed λ"],
        state: `β=${b.toFixed(2)}c → ${obs.toFixed(0)} nm (z=${(zp1 - 1).toFixed(2)})`,
        title: b >= 0 ? "Cosmological/Relativistic Redshift" : "Blueshift",
        body: `1 + z = ${zp1.toFixed(3)}.`,
        sum: `β=${b} -> λ=${obs.toFixed(0)}nm`,
      };
    },
  },
  {
    id: "phy-ap-de-broglie-electron",
    title: "de Broglie Electron Diffraction",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Physics",
    equation: "λ = h / √(2 m_e e V)",
    summary:
      "Accelerate electrons through high voltage to shrink matter wavelength onto crystal spacing.",
    keyTakeaway:
      "Higher accelerating potential raises momentum and shrinks de Broglie wavelength to picometers.",
    scene: "wave_optics",
    c1: ["Anode Voltage", 50, 5000, 50, "V", 1200],
    c2: ["Lattice d", 0.1, 0.4, 0.02, "nm", 0.21],
    calc: (V, d) => {
      const lam = 1.226 / Math.sqrt(V);
      const r = lam / (2 * d);
      return {
        m: [
          ["de Broglie λ", lam.toFixed(4), "nm"],
          ["Bragg θ", r <= 1 ? (Math.asin(r) * 57.3).toFixed(1) : "N/A", r <= 1 ? "°" : ""],
          ["Speed", (Math.sqrt(2 * 1.7588e11 * V) / 1e6).toFixed(1), "×10⁶ m/s"],
          ["V", `${V}`, "V"],
        ],
        r1: Math.min(1, lam / 0.18),
        r2: V / 5000,
        curve: (x) => 1.226 / Math.sqrt(50 + x * 4950),
        axes: ["Voltage (V)", "λ (nm)"],
        state: `${V} V → λ = ${lam.toFixed(4)} nm`,
        title: "Matter Wave Interference",
        body: `Electrons diffract off atomic planes when λ ≤ 2d.`,
        sum: `V=${V}V -> λ=${lam.toFixed(4)}nm`,
      };
    },
  },
  {
    id: "phy-ap-hall-effect-probe",
    title: "Hall Voltage & Carrier Density Probe",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "V_H = B I / (n e t)",
    summary:
      "Measure transverse Hall voltage across semiconductors vs. copper strips inside magnetic fields.",
    keyTakeaway:
      "Lower charge-carrier concentration n in semiconductors produces large measurable Hall voltages.",
    scene: "circuit_field",
    c1: ["Field B", 0.05, 1.5, 0.05, "T", 0.4],
    c2: ["Current (mA)", 5, 100, 5, "mA", 30],
    mode: ["Semiconductor", "Copper Strip"],
    calc: (B, iMa, _v, mode) => {
      const n = mode === "a" ? 1e22 : 8.5e28;
      const vh = ((B * (iMa * 1e-3)) / (n * 1.602e-19 * 0.001)) * 1000;
      return {
        m: [
          ["Hall V_H", vh < 0.01 ? vh.toExponential(2) : vh.toFixed(2), "mV"],
          ["Field B", B.toFixed(2), "T"],
          ["Probe", mode === "a" ? "Semiconductor" : "Copper", ""],
          ["n", mode === "a" ? "10²²" : "8.5×10²⁸", "m⁻³"],
        ],
        r1: Math.min(1, vh / 50),
        r2: B / 1.5,
        curve: (x) => ((x * 1.5 * iMa * 1e-3) / (n * 1.602e-19 * 0.001)) * 1000,
        axes: ["Field B (T)", "V_H (mV)"],
        state: `V_H = ${vh < 0.01 ? vh.toExponential(2) : vh.toFixed(2)} mV`,
        title: mode === "a" ? "Clear Hall Sensor Signal" : "Micro-Voltage Metal Hall Effect",
        body: `Lorentz force builds transverse voltage.`,
        sum: `B=${B}T -> VH=${vh.toFixed(2)}mV`,
      };
    },
  },
  {
    id: "phy-ap-biot-savart-helmholtz",
    title: "Helmholtz Coils Uniform B-Field",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Magnetostatics",
    equation: "B = (4/5)^(3/2) μ₀ N I / R",
    summary:
      "Space twin circular coils at separation R to create an ultra-uniform central magnetic region.",
    keyTakeaway: "At separation d = R, field gradients vanish smoothly across the center.",
    scene: "circuit_field",
    c1: ["Current (I)", 0.5, 6.0, 0.25, "A", 2.5],
    c2: ["Radius (R)", 5, 25, 1, "cm", 12],
    c3: ["Turns (N)", 50, 300, 10, "turns", 150],
    calc: (I, rCm, N) => {
      const rM = rCm / 100;
      const bMt = ((Math.pow(4 / 5, 1.5) * 4e-7 * Math.PI * N * I) / rM) * 1000;
      return {
        m: [
          ["Center B", bMt.toFixed(2), "mT"],
          ["Spacing", `${rCm}`, "cm (=R)"],
          ["Radius", `${rCm}`, "cm"],
          ["Turns", `${N}`, ""],
        ],
        r1: Math.min(1, bMt / 15),
        r2: I / 6,
        curve: (x) => {
          const z = (x - 0.5) * 2 * rM;
          return (
            2e-7 *
            Math.PI *
            N *
            I *
            (Math.pow(rM, 2) / Math.pow(rM * rM + Math.pow(z + rM / 2, 2), 1.5) +
              Math.pow(rM, 2) / Math.pow(rM * rM + Math.pow(z - rM / 2, 2), 1.5)) *
            1000
          );
        },
        axes: ["Axis z (-R..R)", "B (mT)"],
        state: `Center B = ${bMt.toFixed(2)} mT uniform plateau`,
        title: "Zero-Gradient Uniform Zone",
        body: `Spacing d = R cancels first & second axial derivatives.`,
        sum: `I=${I}A, R=${rCm}cm -> ${bMt.toFixed(2)}mT`,
      };
    },
  },
  {
    id: "phy-ap-thin-film-interference",
    title: "Thin Soap Film Iridescence",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Wave Optics",
    equation: "2 n t = (m + ½) λ",
    summary: "Vary soap wall thickness t (nm) to predict reflected iridescent interference colors.",
    keyTakeaway:
      "Phase flip at the outer reflection shifts constructive interference by half a wavelength.",
    scene: "wave_optics",
    c1: ["Thickness (t)", 40, 600, 10, "nm", 210],
    c2: ["Index (n)", 1.25, 1.5, 0.05, "", 1.33],
    calc: (t, n) => {
      const l2 = (2 * n * t) / 1.5;
      const l1 = (2 * n * t) / 0.5;
      const dom = l2 >= 380 && l2 <= 740 ? l2 : l1;
      const col =
        dom < 450
          ? "Violet/Blue"
          : dom < 520
            ? "Cyan/Green"
            : dom < 590
              ? "Yellow"
              : dom < 660
                ? "Red/Orange"
                : "IR";
      return {
        m: [
          ["Peak λ", dom.toFixed(0), "nm"],
          ["Color", col, "band"],
          ["Thickness", `${t}`, "nm"],
          ["2nt", (2 * n * t).toFixed(0), "nm"],
        ],
        r1: t / 600,
        r2: Math.min(1, Math.max(0.05, (dom - 350) / 400)),
        curve: (x) =>
          Math.pow(Math.sin((Math.PI * 2 * n * t) / (380 + x * 340) + Math.PI / 2), 2) * 100,
        axes: ["λ (380–720 nm)", "Refl %"],
        state: `t = ${t} nm → ${dom.toFixed(0)} nm (${col})`,
        title: col,
        body: `Constructive peak satisfies 2nt = (m + ½)λ.`,
        sum: `t=${t}nm -> ${col}`,
      };
    },
  },
  {
    id: "phy-ap-brewster-angle-polarize",
    title: "Brewster’s Angle Polarization",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Optics",
    equation: "tan(θ_B) = n₂ / n₁",
    summary:
      "Sweep incident angle to extinguish p-polarized reflected glare completely at Brewster’s angle.",
    keyTakeaway: "At Brewster’s angle, reflected and refracted rays form an exact 90° angle.",
    scene: "wave_optics",
    c1: ["Incident θ", 10, 85, 1, "°", 56],
    c2: ["Index n₂", 1.33, 2.4, 0.03, "", 1.5],
    calc: (th, n2) => {
      const thB = Math.atan(n2) * 57.3;
      const r1 = th * 0.01745;
      const r2 = Math.asin(Math.sin(r1) / n2);
      const rp = Math.pow(Math.tan(r1 - r2) / Math.max(1e-4, Math.tan(r1 + r2)), 2) * 100;
      return {
        m: [
          ["Brewster θ_B", thB.toFixed(1), "°"],
          ["p-Glare %", rp.toFixed(2), "%"],
          ["θ₁ + θ₂", ((r1 + r2) * 57.3).toFixed(1), "°"],
          ["n₂", n2.toFixed(2), ""],
        ],
        r1: Math.min(1, rp / 40),
        r2: th / 85,
        ang: th,
        curve: (x) => {
          const a1 = (10 + x * 75) * 0.01745;
          const a2 = Math.asin(Math.sin(a1) / n2);
          return Math.min(
            100,
            Math.pow(Math.tan(a1 - a2) / Math.max(1e-4, Math.tan(a1 + a2)), 2) * 100,
          );
        },
        axes: ["Angle (°)", "p-Refl %"],
        state: `θ_B = ${thB.toFixed(1)}° · p-glare = ${rp.toFixed(2)}%`,
        title: Math.abs(th - thB) < 2 ? "Zero p-Glare (Brewster!)" : "Partial Glare",
        body: `Polarizing sunglasses block horizontal s-glare.`,
        sum: `θ=${th}° -> Rp=${rp.toFixed(2)}%`,
      };
    },
  },
  {
    id: "phy-ap-damped-driven-resonance",
    title: "Damped Driven Harmonic Resonance",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Oscillations",
    equation: "A = (F₀/m) / √((ω₀²−ω²)² + (bω/m)²)",
    summary:
      "Sweep driving frequency ratio ω/ω₀ across damping ratios ζ to explore resonance Q-factor.",
    keyTakeaway: "Lightly damped systems amplify violently near natural frequency ω₀.",
    scene: "kinematics_motion",
    c1: ["Freq Ratio ω/ω₀", 0.2, 2.0, 0.05, "×", 1.0],
    c2: ["Damping ζ", 0.05, 0.6, 0.05, "", 0.15],
    calc: (rf, z) => {
      const amp = 1 / Math.sqrt(Math.pow(1 - rf * rf, 2) + Math.pow(2 * z * rf, 2));
      return {
        m: [
          ["Amp Gain", amp.toFixed(2), "×"],
          ["Q Factor", (1 / (2 * z)).toFixed(1), ""],
          ["ω / ω₀", rf.toFixed(2), ""],
          ["ζ", z.toFixed(2), ""],
        ],
        r1: Math.min(1, amp / 8),
        r2: rf / 2,
        curve: (x) => {
          const r = 0.2 + x * 1.8;
          return 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * z * r, 2));
        },
        axes: ["ω / ω₀", "Gain"],
        state: `Gain = ${amp.toFixed(2)}× (Q = ${(1 / (2 * z)).toFixed(1)})`,
        title: amp > 3 ? "Resonance Peak" : "Off-Resonance",
        body: `Damping limits peak amplitude safely.`,
        sum: `r=${rf}, ζ=${z} -> Gain=${amp.toFixed(2)}`,
      };
    },
  },
  {
    id: "phy-ap-kinetic-gas-rms-speed",
    title: "Maxwell–Boltzmann Gas RMS Speed",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Kinetic Theory",
    equation: "v_rms = √(3 R T / M)",
    summary: "Compare H₂, He, N₂, and CO₂ speed distributions across temperature.",
    keyTakeaway:
      "Lighter gases move far faster at the same temperature because average ½mv² depends solely on T.",
    scene: "thermo_fluid",
    c1: ["Temp (T)", 100, 1000, 25, "K", 300],
    c2: ["Molar Mass", 2, 44, 2, "g/mol", 28],
    calc: (T, M) => {
      const mk = M / 1000;
      const v = Math.sqrt((3 * 8.314 * T) / mk);
      return {
        m: [
          ["v_rms", v.toFixed(0), "m/s"],
          ["v_most_prob", Math.sqrt((2 * 8.314 * T) / mk).toFixed(0), "m/s"],
          ["KE / mol", ((1.5 * 8.314 * T) / 1000).toFixed(2), "kJ"],
          ["M", `${M}`, "g/mol"],
        ],
        r1: Math.min(1, v / 3000),
        r2: T / 1000,
        curve: (x) => {
          const s = x * 2500;
          return s * s * Math.exp(-(mk / (2 * 8.314 * T)) * s * s) * 1e-4;
        },
        axes: ["Speed (m/s)", "Fraction"],
        state: `M=${M} @ ${T} K → v_rms = ${v.toFixed(0)} m/s`,
        title: "Maxwell Speed Tail",
        body: `Mean kinetic energy depends purely on T.`,
        sum: `T=${T}, M=${M} -> v=${v.toFixed(0)}`,
      };
    },
  },
  {
    id: "phy-ap-heisenberg-slit-uncertainty",
    title: "Heisenberg Position–Momentum Slit Limit",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Mechanics",
    equation: "Δy · Δp_y ≥ ħ / 2",
    summary: "Narrow slit Δy to watch transverse quantum momentum spread Δp_y flare outward.",
    keyTakeaway: "Localizing position more tightly inherently broadens momentum uncertainty.",
    scene: "wave_optics",
    c1: ["Slit Δy", 0.5, 10, 0.5, "µm", 2.0],
    c2: ["Wavelength λ", 400, 700, 20, "nm", 540],
    calc: (s, lam) => {
      const th = Math.asin(Math.min(1, (lam * 1e-9) / (s * 1e-6))) * 57.3;
      return {
        m: [
          ["Cone θ", th.toFixed(2), "°"],
          ["Slit Δy", s.toFixed(1), "µm"],
          ["Δp/p", `${(Math.sin(th * 0.01745) * 100).toFixed(1)}%`, ""],
          ["λ", `${lam}`, "nm"],
        ],
        r1: Math.min(1, th / 45),
        r2: 1 - s / 10.5,
        ang: th,
        curve: (x) => Math.asin(Math.min(1, (lam * 1e-9) / ((0.5 + x * 9.5) * 1e-6))) * 57.3,
        axes: ["Slit (µm)", "Spread θ (°)"],
        state: `Δy = ${s} µm → θ = ±${th.toFixed(1)}°`,
        title: "Fourier Uncertainty Relation",
        body: `Tighter Δy spreads wavevectors wider.`,
        sum: `dy=${s} -> θ=${th.toFixed(2)}°`,
      };
    },
  },
  {
    id: "phy-ap-poynting-laser-pressure",
    title: "Radiation Pressure & Solar Sails",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "P_rad = 2I / c (Mirror)",
    summary:
      "Compare reflective mirror solar sails vs. black photon absorbers under sunlight intensity I.",
    keyTakeaway:
      "Perfectly reflecting photons double momentum transfer compared to complete absorption.",
    scene: "wave_optics",
    c1: ["Intensity (I)", 100, 10000, 100, "W/m²", 1361],
    c2: ["Sail Area", 10, 1000, 10, "m²", 200],
    mode: ["Mirror (2I/c)", "Black (I/c)"],
    calc: (I, A, _v, mode) => {
      const f = mode === "a" ? 2 : 1;
      const pUpa = ((f * I) / 2.998e8) * 1e6;
      const mN = pUpa * A * 1e-3;
      return {
        m: [
          ["Rad. Pressure", pUpa.toFixed(2), "µPa"],
          ["Thrust Force", mN.toFixed(2), "mN"],
          ["Area", `${A}`, "m²"],
          ["Mode", mode === "a" ? "Mirror 2×" : "Absorb 1×", ""],
        ],
        r1: Math.min(1, mN / 60),
        r2: I / 10000,
        curve: (x) => ((f * (100 + x * 9900)) / 2.998e8) * 1e6 * A * 1e-3,
        axes: ["Intensity", "Thrust (mN)"],
        state: `${I} W/m² → ${mN.toFixed(2)} mN thrust`,
        title: "Fuel-Free Photon Propulsion",
        body: `Continuous photon pressure builds vast interplanetary Δv.`,
        sum: `I=${I} -> F=${mN.toFixed(2)}mN`,
      };
    },
  },
  {
    id: "phy-ap-lorentz-mass-spectrometer",
    title: "Mass Spectrometer Isotope Radius",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Particle Physics",
    equation: "r = √(2 m V / q) / B",
    summary:
      "Steer accelerated ions into uniform magnetic fields to separate isotopes by circular path radius.",
    keyTakeaway:
      "Heavier isotopes curve in wider circles (r ∝ √m), hitting distinct detector strips.",
    scene: "circuit_field",
    c1: ["Field B", 0.1, 1.0, 0.05, "T", 0.35],
    c2: ["Ion Mass", 12, 40, 2, "u", 22],
    c3: ["Accel V", 500, 5000, 250, "V", 2000],
    calc: (B, mU, V) => {
      const m = mU * 1.6605e-27;
      const rCm = (Math.sqrt((2 * m * V) / 1.602e-19) / B) * 100;
      return {
        m: [
          ["Radius r", rCm.toFixed(2), "cm"],
          ["Diameter", (2 * rCm).toFixed(1), "cm"],
          ["Mass", `${mU}`, "u"],
          ["B", B.toFixed(2), "T"],
        ],
        r1: Math.min(1, rCm / 40),
        r2: B,
        curve: (x) => (Math.sqrt((2 * (12 + x * 28) * 1.6605e-27 * V) / 1.602e-19) / B) * 100,
        axes: ["Mass (u)", "Radius (cm)"],
        state: `${mU} u hits r = ${rCm.toFixed(2)} cm`,
        title: "Magnetic Isotope Separation",
        body: `Centripetal Lorentz force separates masses cleanly.`,
        sum: `m=${mU}u -> r=${rCm.toFixed(2)}cm`,
      };
    },
  },
  {
    id: "phy-ap-magnetic-hysteresis-core",
    title: "Ferromagnetic B–H Hysteresis Loop",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Solid State",
    equation: "Core Loss / Cycle ∝ Loop Area",
    summary:
      "Contrast narrow soft transformer steel loops with wide hard permanent magnet hysteresis loops.",
    keyTakeaway:
      "Soft iron minimizes AC hysteresis core heat, whereas hard steel retains high residual flux.",
    scene: "circuit_field",
    c1: ["Drive Field H", 50, 500, 25, "A/m", 300],
    c2: ["AC Freq", 25, 400, 25, "Hz", 50],
    mode: ["Soft Iron Core", "Hard Steel Magnet"],
    calc: (H, f, _v, mode) => {
      const hc = mode === "a" ? 25 : 220;
      const bMax = 1.45 * Math.tanh(H / 160);
      const loss = (hc * bMax * f) / 6000;
      return {
        m: [
          ["Peak Flux B", bMax.toFixed(2), "T"],
          ["Coercivity", `${hc}`, "A/m"],
          ["Core Heat", loss.toFixed(2), "W/kg"],
          ["Core", mode === "a" ? "Soft" : "Hard", ""],
        ],
        r1: bMax / 1.5,
        r2: Math.min(1, loss / 20),
        curve: (x) => Math.tanh(((x * 2 - 1) * H - hc * 0.4) / 140) * 1.45,
        axes: ["Field H", "Flux B (T)"],
        state: `Core loss = ${loss.toFixed(2)} W/kg at ${f} Hz`,
        title: mode === "a" ? "Low-Loss Transformer Loop" : "High-Retentivity Magnet Loop",
        body: `Domain flipping dissipates heat proportional to area.`,
        sum: `f=${f}Hz -> ${loss.toFixed(2)}W/kg`,
      };
    },
  },
  {
    id: "phy-ap-moment-of-inertia-roll",
    title: "Rotational Race: Sphere vs. Hoop",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Rotational Dynamics",
    equation: "a = g sin(θ) / (1 + c)",
    summary:
      "Race solid spheres (c=0.4) against hollow hoops (c=1.0) down a ramp regardless of mass or radius.",
    keyTakeaway:
      "Objects with smaller inertia factor c put more energy into linear speed and always win.",
    scene: "kinematics_motion",
    c1: ["Ramp Angle", 5, 45, 1, "°", 20],
    c2: ["Length (L)", 1, 10, 0.5, "m", 4],
    mode: ["Solid Sphere (0.4)", "Hollow Hoop (1.0)"],
    calc: (th, L, _v, mode) => {
      const c = mode === "a" ? 0.4 : 1.0;
      const a = (9.81 * Math.sin(th * 0.01745)) / (1 + c);
      const v = Math.sqrt(2 * a * L);
      return {
        m: [
          ["Accel a", a.toFixed(2), "m/s²"],
          ["Bottom v", v.toFixed(2), "m/s"],
          ["Time", Math.sqrt((2 * L) / a).toFixed(2), "s"],
          ["c = I/mr²", c.toFixed(1), ""],
        ],
        r1: Math.min(1, a / 6),
        r2: v / 9,
        ang: th,
        curve: (x) => (9.81 * Math.sin((5 + x * 40) * 0.01745)) / (1 + c),
        axes: ["Angle (°)", "Accel (m/s²)"],
        state: `${mode === "a" ? "Sphere" : "Hoop"} exits at ${v.toFixed(2)} m/s`,
        title: mode === "a" ? "Solid Sphere Wins!" : "Rim Inertia Slows Hoop",
        body: `Independent of total mass M and radius R.`,
        sum: `θ=${th}° -> v=${v.toFixed(2)}m/s`,
      };
    },
  },
  {
    id: "phy-ap-laminar-poiseuille-flow",
    title: "Poiseuille’s Law r⁴ Fluid Flow",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Fluid Dynamics",
    equation: "Q = π ΔP r⁴ / (8 η L)",
    summary:
      "Explore extreme fourth-power flow sensitivity in blood vessels and microfluidic pipes.",
    keyTakeaway:
      "Halving pipe radius reduces laminar volume flow by 16-fold unless pressure surges.",
    scene: "thermo_fluid",
    c1: ["Radius (r)", 1.0, 5.0, 0.2, "mm", 3.0],
    c2: ["Pressure ΔP", 10, 100, 5, "mmHg", 40],
    c3: ["Viscosity η", 1, 6, 0.5, "mPa·s", 3.5],
    calc: (rMm, dp, eta) => {
      const q = ((Math.PI * (dp * 133.3) * Math.pow(rMm * 1e-3, 4)) / (8 * eta * 1e-3 * 0.1)) * 1e6;
      return {
        m: [
          ["Flow Q", q.toFixed(1), "mL/s"],
          ["Law", "∝ r⁴", "quartic"],
          ["Radius", rMm.toFixed(1), "mm"],
          ["η", eta.toFixed(1), "mPa·s"],
        ],
        r1: Math.min(1, q / 800),
        r2: rMm / 5,
        curve: (x) =>
          ((Math.PI * dp * 133.3 * Math.pow((1 + x * 4) * 1e-3, 4)) / (8 * eta * 1e-3 * 0.1)) * 1e6,
        axes: ["Radius (mm)", "Flow (mL/s)"],
        state: `r=${rMm.toFixed(1)} mm → Q = ${q.toFixed(1)} mL/s`,
        title: "Extreme r⁴ Vessel Sensitivity",
        body: `Small arterial narrowing slashes flow dramatically.`,
        sum: `r=${rMm}mm -> Q=${q.toFixed(1)}mL/s`,
      };
    },
  },
  {
    id: "phy-ap-x-ray-bremss-duane-hunt",
    title: "X-Ray Bremsstrahlung Cutoff λ_min",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Atomic Physics",
    equation: "λ_min = h c / (e V)",
    summary: "Raise X-ray tube voltage kV to shift continuous spectrum cutoff λ_min shorter.",
    keyTakeaway:
      "Minimum X-ray wavelength depends solely on anode voltage V, never on filament current.",
    scene: "wave_optics",
    c1: ["Voltage (kV)", 20, 120, 5, "kV", 60],
    c2: ["Current (mA)", 5, 100, 5, "mA", 40],
    calc: (kv, ma) => {
      const lm = 1239.8 / kv;
      return {
        m: [
          ["Cutoff λ_min", lm.toFixed(1), "pm"],
          ["Max keV", `${kv}`, "keV"],
          ["Power", `${kv * ma}`, "W"],
          ["mA", `${ma}`, "mA"],
        ],
        r1: kv / 120,
        r2: ma / 100,
        curve: (x) => {
          const l = 10 + x * 80;
          return l < lm ? 0 : ((ma * (l - lm)) / (l * l)) * 20;
        },
        axes: ["Wavelength (pm)", "Intensity"],
        state: `${kv} kV → λ_min = ${lm.toFixed(1)} pm`,
        title: "Duane–Hunt Cutoff Law",
        body: `Single-collision electron stop gives max energy photon.`,
        sum: `V=${kv}kV -> lmin=${lm.toFixed(1)}pm`,
      };
    },
  },
  {
    id: "phy-ap-diode-half-full-rectifier",
    title: "AC Bridge Rectifier & Capacitor Smoothing",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electronics (ICS)",
    equation: "V_ripple ≈ I / (f_ripple C)",
    summary: "Compare half-wave vs. full-wave diode bridges with smoothing capacitor C.",
    keyTakeaway:
      "Full-wave rectification doubles ripple frequency to 100 Hz, halving DC voltage droop.",
    scene: "circuit_field",
    c1: ["Capacitor (C)", 10, 1000, 20, "µF", 220],
    c2: ["Peak AC V", 6, 24, 1, "V", 12],
    mode: ["Full-Wave (100Hz)", "Half-Wave (50Hz)"],
    calc: (cUf, vPk, _v, mode) => {
      const fr = mode === "a" ? 100 : 50;
      const rip = Math.min(vPk - 0.7, 0.08 / (fr * cUf * 1e-6));
      const vdc = Math.max(0, vPk - (mode === "a" ? 1.4 : 0.7) - rip / 2);
      return {
        m: [
          ["Mean DC", vdc.toFixed(2), "V"],
          ["Ripple V_pp", rip.toFixed(2), "V"],
          ["Freq", `${fr}`, "Hz"],
          ["Cap", `${cUf}`, "µF"],
        ],
        r1: vdc / vPk,
        r2: rip / vPk,
        curve: (x) => Math.max(vdc - rip * 0.5, Math.abs(Math.sin(x * Math.PI * 2)) * (vPk - 1.2)),
        axes: ["Cycle", "Voltage (V)"],
        state: `${vdc.toFixed(2)} V DC (±${(rip / 2).toFixed(2)} V ripple)`,
        title: rip < 0.8 ? "Smooth Filtered DC" : "High Ripple",
        body: `Larger capacitor stores charge between AC peaks.`,
        sum: `C=${cUf}uF -> Vdc=${vdc.toFixed(2)}V`,
      };
    },
  },
  {
    id: "phy-ap-stephan-boltzmann-thermal-rad",
    title: "Stefan–Boltzmann T⁴ Radiation Law",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Thermodynamics",
    equation: "P = ε σ A T⁴",
    summary: "Heat a filament from 400 K to 3200 K to observe fourth-power radiative glow.",
    keyTakeaway: "Doubling Kelvin temperature increases radiated electromagnetic power 16-fold.",
    scene: "thermo_fluid",
    c1: ["Temp (K)", 400, 3200, 50, "K", 2400],
    c2: ["Emissivity ε", 0.1, 1.0, 0.05, "", 0.45],
    calc: (T, eps) => {
      const pw = eps * 5.6704e-8 * 1e-4 * Math.pow(T, 4);
      return {
        m: [
          ["Power / cm²", pw.toFixed(1), "W/cm²"],
          ["Peak λ", (2898 / T).toFixed(2), "µm"],
          ["Temp", `${T}`, "K"],
          ["Glow", T > 1800 ? "White/Gold" : T > 900 ? "Red" : "IR", ""],
        ],
        r1: Math.min(1, pw / 400),
        r2: T / 3200,
        curve: (x) => eps * 5.6704e-8 * 1e-4 * Math.pow(400 + x * 2800, 4),
        axes: ["Temp (K)", "Power (W/cm²)"],
        state: `${T} K → ${pw.toFixed(1)} W/cm²`,
        title: "T⁴ Radiative Scaling",
        body: `Peak shifts blueward per Wien’s Law.`,
        sum: `T=${T}K -> ${pw.toFixed(1)}W`,
      };
    },
  },
  {
    id: "phy-ap-faraday-eddy-braking",
    title: "Eddy Current Magnetic Disk Braking",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "τ_brake ∝ B² σ ω",
    summary:
      "Compare solid copper disks vs. slotted anti-eddy sheets passing through strong magnetic poles.",
    keyTakeaway: "Slotting a conductor breaks eddy current loops, slashing braking drag and heat.",
    scene: "circuit_field",
    c1: ["Field B", 0, 1.2, 0.05, "T", 0.6],
    c2: ["Spin ω", 10, 100, 5, "rad/s", 50],
    mode: ["Solid Copper", "Slotted Sheet"],
    calc: (B, w, _v, mode) => {
      const k = mode === "a" ? 1.0 : 0.14;
      const tau = 0.045 * B * B * w * k;
      return {
        m: [
          ["Brake Torque", tau.toFixed(3), "N·m"],
          ["Field B", B.toFixed(2), "T"],
          ["Spin", `${w}`, "rad/s"],
          ["Sheet", mode === "a" ? "Solid" : "Slotted", ""],
        ],
        r1: Math.min(1, tau / 3.5),
        r2: w / 100,
        curve: (x) => 0.045 * Math.pow(x * 1.2, 2) * w * k,
        axes: ["Field B (T)", "Torque (N·m)"],
        state: `τ = ${tau.toFixed(3)} N·m (${mode === "a" ? "Solid" : "Slotted"})`,
        title:
          mode === "a" ? "Strong Contactless Eddy Braking" : "Slotted Core Cuts Eddy Loops 86%",
        body: `Lenz’s law opposes relative field flux cutting.`,
        sum: `B=${B} -> τ=${tau.toFixed(3)}Nm`,
      };
    },
  },
  {
    id: "phy-ap-carnot-heat-pump-cop",
    title: "Carnot Heat Pump & Refrigerator COP",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Thermodynamics",
    equation: "COP_H = T_H / (T_H − T_C)",
    summary: "Pump thermal energy between cold outdoor air and warm indoor rooms across ΔT.",
    keyTakeaway:
      "Heat pumps deliver more Watts of heat than electric input (COP > 1) by relocating outdoor heat.",
    scene: "thermo_fluid",
    c1: ["Cold T_C", -15, 20, 1, "°C", 2],
    c2: ["Warm T_H", 20, 50, 1, "°C", 24],
    mode: ["Heat Pump", "Refrigerator"],
    calc: (tcC, thC, _v, mode) => {
      const tc = tcC + 273.15;
      const th = Math.max(tc + 2, thC + 273.15);
      const cop = mode === "a" ? th / (th - tc) : tc / (th - tc);
      return {
        m: [
          ["Ideal COP", cop.toFixed(2), "×"],
          ["Heat / 1kW", cop.toFixed(2), "kW"],
          ["Lift ΔT", (th - tc).toFixed(0), "K"],
          ["Mode", mode === "a" ? "Heater" : "Fridge", ""],
        ],
        r1: Math.min(1, cop / 16),
        r2: (th - tc) / 65,
        curve: (x) => (mode === "a" ? th : tc) / (4 + x * 56),
        axes: ["Lift ΔT (K)", "COP"],
        state: `ΔT=${(th - tc).toFixed(0)}K → COP = ${cop.toFixed(2)}`,
        title: `COP = ${cop.toFixed(2)}`,
        body: `Smaller ΔT yields high thermal transfer efficiency.`,
        sum: `dT=${th - tc}K -> COP=${cop.toFixed(2)}`,
      };
    },
  },
  {
    id: "phy-ap-angular-momentum-skater",
    title: "Ice Skater Spin & L = I ω Conservation",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Rotational Mechanics",
    equation: "I₁ ω₁ = I₂ ω₂",
    summary: "Pull extended arms inward to shrink moment of inertia I and accelerate spin rate ω.",
    keyTakeaway:
      "Conserving angular momentum L while cutting I boosts spin ω and rotational kinetic energy ½Lω.",
    scene: "kinematics_motion",
    c1: ["Arm Radius Ratio", 0.25, 1.0, 0.05, "×", 0.45],
    c2: ["Initial ω₀", 1, 6, 0.5, "rad/s", 2.5],
    calc: (r, w0) => {
      const ir = 0.2 + 0.8 * r * r;
      const w = w0 / ir;
      return {
        m: [
          ["New ω", w.toFixed(2), "rad/s"],
          ["Turns / s", (w / 6.283).toFixed(2), "Hz"],
          ["Inertia %", `${(ir * 100).toFixed(0)}%`, "I₀"],
          ["KE Gain", `${(w / w0).toFixed(2)}×`, ""],
        ],
        r1: Math.min(1, w / 25),
        r2: r,
        curve: (x) => w0 / (0.2 + 0.8 * Math.pow(0.25 + x * 0.75, 2)),
        axes: ["Arm Ratio", "Spin ω"],
        state: `ω = ${w.toFixed(2)} rad/s (${(w / w0).toFixed(1)}× KE)`,
        title: "Conserved L = Iω",
        body: `Inward muscular pull adds kinetic energy.`,
        sum: `r=${r} -> w=${w.toFixed(2)}`,
      };
    },
  },
];

export const PHYSICS_SCALE_B: ScaleLabSpec[] = ITEMS.map(buildScaleSpec);
