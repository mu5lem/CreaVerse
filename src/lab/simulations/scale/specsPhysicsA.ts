import { buildScaleSpec, CompactSpecInput } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

const ITEMS: CompactSpecInput[] = [
  // ================= MIDDLE SCHOOL (+20 Physics) =================
  {
    id: "phy-ms-wheel-axle",
    title: "Wheel and Axle Mechanical Advantage",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Simple Machines",
    equation: "MA = R_wheel / r_axle",
    summary:
      "Compare outer wheel radius against axle radius to lift water buckets with minimal turning effort.",
    keyTakeaway:
      "A larger wheel rim relative to the axle reduces required hand force while increasing turning distance.",
    scene: "kinematics_motion",
    c1: ["Wheel Radius", 12, 60, 2, "cm", 36],
    c2: ["Axle Radius", 3, 15, 1, "cm", 6],
    c3: ["Bucket Load", 40, 300, 10, "N", 120],
    calc: (R, r, load) => {
      const ma = R / r;
      const effort = load / ma;
      return {
        m: [
          ["Advantage (MA)", ma.toFixed(2), "×"],
          ["Hand Effort", effort.toFixed(1), "N"],
          ["Bucket Load", `${load}`, "N"],
          ["Turn Ratio", `${ma.toFixed(1)}:1`, "arc"],
        ],
        r1: Math.min(1, ma / 12),
        r2: effort / 150,
        ang: Math.min(60, ma * 5),
        curve: (x) => (load / (12 + x * 48)) * r,
        axes: ["Wheel R (cm)", "Effort (N)"],
        state: `MA = ${ma.toFixed(1)}× · ${effort.toFixed(1)} N lifts ${load} N`,
        title: `Force Multiplied ${ma.toFixed(1)}×`,
        body: `Turning the ${R} cm wheel needs only ${effort.toFixed(1)} N of effort.`,
        sum: `R=${R}, r=${r} -> MA=${ma.toFixed(2)}`,
      };
    },
  },
  {
    id: "phy-ms-inclined-wedge",
    title: "Wedge & Chisel Splitting Force",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Simple Machines",
    equation: "IMA = L_slope / t_back",
    summary: "Adjust blade length and thickness to see how thin wedges split wood cleanly.",
    keyTakeaway:
      "Long, thin wedges spread input work over greater travel distance, multiplying outward splitting force.",
    scene: "kinematics_motion",
    c1: ["Blade Length", 8, 30, 1, "cm", 18],
    c2: ["Back Thickness", 2, 10, 0.5, "cm", 4],
    c3: ["Hammer Force", 50, 250, 10, "N", 120],
    calc: (L, t, f) => {
      const ima = L / t;
      const split = f * ima;
      return {
        m: [
          ["Ideal MA", ima.toFixed(2), "×"],
          ["Split Force", split.toFixed(0), "N"],
          ["Input Hammer", `${f}`, "N"],
          ["Tip Angle", (2 * Math.atan(t / (2 * L)) * 57.3).toFixed(1), "°"],
        ],
        r1: Math.min(1, ima / 10),
        r2: Math.min(1, split / 1500),
        ang: Math.atan(t / L) * 57.3,
        curve: (x) => f * (L / (2 + x * 8)),
        axes: ["Thickness (cm)", "Split Force (N)"],
        state: `${t} cm blade generates ${split.toFixed(0)} N splitting force`,
        title: "Thin Blades Multiply Splitting Force",
        body: `Halving thickness doubles mechanical advantage to ${ima.toFixed(1)}×.`,
        sum: `L=${L}, t=${t} -> ${split.toFixed(0)}N`,
      };
    },
  },
  {
    id: "phy-ms-screw-pitch",
    title: "Screw Thread Pitch & Jack Lift",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Simple Machines",
    equation: "IMA = 2π r_handle / pitch",
    summary:
      "Turn a screw jack with variable handle length and thread pitch to hoist heavy crates.",
    keyTakeaway:
      "Finer screw pitch trades more handle rotations for tremendous upward lifting force.",
    scene: "kinematics_motion",
    c1: ["Handle Length", 10, 45, 1, "cm", 24],
    c2: ["Thread Pitch", 1, 8, 0.5, "mm", 3],
    c3: ["Hand Push", 20, 100, 5, "N", 40],
    calc: (r, pMm, f) => {
      const ima = (2 * Math.PI * r) / (pMm / 10);
      const maxLoad = f * ima * 0.7;
      return {
        m: [
          ["Ideal MA", ima.toFixed(0), "×"],
          ["Max Lift (70%)", maxLoad.toFixed(0), "N"],
          ["Turn Path", (2 * Math.PI * r).toFixed(1), "cm"],
          ["Pitch", `${pMm}`, "mm"],
        ],
        r1: Math.min(1, ima / 400),
        r2: Math.min(1, maxLoad / 12000),
        curve: (x) => f * ((2 * Math.PI * r) / ((1 + x * 7) / 10)) * 0.7,
        axes: ["Pitch (mm)", "Load (N)"],
        state: `1 turn rises ${pMm} mm · Lifts ${maxLoad.toFixed(0)} N`,
        title: "Wrapped Inclined Plane",
        body: `Each handle turn covers ${(2 * Math.PI * r).toFixed(1)} cm to lift just ${pMm} mm.`,
        sum: `r=${r}, pitch=${pMm} -> ${maxLoad.toFixed(0)}N`,
      };
    },
  },
  {
    id: "phy-ms-echo-sonar",
    title: "Echo & Underwater Sonar Distance",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Sound & Waves",
    equation: "d = (v · t_echo) / 2",
    summary: "Measure round-trip sound pulses off a cliff or ocean seabed to find exact distance.",
    keyTakeaway:
      "Acoustic pulses travel to the target and back, so reflector distance equals half the total path.",
    scene: "wave_optics",
    c1: ["Echo Time", 0.1, 4.0, 0.1, "s", 1.2],
    c2: ["Medium Temp", 0, 40, 2, "°C", 20],
    mode: ["Air (343 m/s)", "Seawater (1500 m/s)"],
    calc: (t, temp, _v, mode) => {
      const v = mode === "a" ? 331 + 0.6 * temp : 1450 + 2.5 * temp;
      const d = (v * t) / 2;
      return {
        m: [
          ["Distance (d)", d.toFixed(1), "m"],
          ["Wave Speed", v.toFixed(0), "m/s"],
          ["Echo Time", t.toFixed(1), "s"],
          ["Mode", mode === "a" ? "Air" : "Sea", "medium"],
        ],
        r1: Math.min(1, d / (mode === "a" ? 700 : 3000)),
        r2: v / 1600,
        curve: (x) => (v * (0.1 + x * 3.9)) / 2,
        axes: ["Echo Time (s)", "Distance (m)"],
        state: `Round-trip ${t.toFixed(1)} s → Target ${d.toFixed(1)} m away`,
        title: mode === "a" ? "Cliff Echo Ranging" : "Ocean Sonar Depth",
        body: `d = ${v.toFixed(0)} × ${t.toFixed(1)} / 2 = ${d.toFixed(1)} m.`,
        sum: `t=${t}s -> d=${d.toFixed(1)}m`,
      };
    },
  },
  {
    id: "phy-ms-periscope-mirrors",
    title: "45° Mirror Periscope Alignment",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Optics",
    equation: "θ_i = θ_r = 45°",
    summary:
      "Tilt top and bottom mirrors inside a periscope tube to steer light cleanly over barriers.",
    keyTakeaway:
      "Parallel 45° mirrors turn horizontal rays straight down and horizontally back out upright.",
    scene: "wave_optics",
    c1: ["Top Mirror Angle", 30, 60, 1, "°", 45],
    c2: ["Tube Height", 40, 160, 10, "cm", 100],
    calc: (ang, h) => {
      const dev = (ang - 45) * 2;
      const ok = Math.abs(ang - 45) <= 2;
      return {
        m: [
          ["Mirror Angle", `${ang}`, "°"],
          ["Exit Deviation", `${dev >= 0 ? "+" : ""}${dev}`, "°"],
          ["Tube Height", `${h}`, "cm"],
          ["View", ok ? "CLEAR" : "CLIPPED", "align"],
        ],
        r1: (ang - 30) / 30,
        r2: h / 160,
        ang,
        curve: (x) => Math.max(0, 100 - Math.abs(30 + x * 30 - 45) * 6),
        axes: ["Mirror (°)", "Clarity %"],
        state: ok ? "Aligned at 45°!" : `Beam tilted ${dev}° off axis`,
        title: ok ? "Parallel Reflection Path Clear" : "Adjust Mirror Toward 45°",
        body: `Total deflection equals 2×${ang}° = ${2 * ang}°.`,
        sum: `ang=${ang}° -> dev=${dev}°`,
      };
    },
  },
  {
    id: "phy-ms-hydraulic-syringe",
    title: "Pascal Syringe Hydraulic Press",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Fluid Pressure",
    equation: "F₂ = F₁ · (A₂ / A₁)",
    summary: "Push a narrow fluid syringe to lift heavier loads on a wider connected syringe.",
    keyTakeaway:
      "Enclosed liquids transmit pressure undiminished, multiplying lift force by piston area ratio.",
    scene: "thermo_fluid",
    c1: ["Input Force", 5, 60, 1, "N", 15],
    c2: ["Area Ratio", 2, 16, 1, "×", 8],
    calc: (f1, r) => {
      const f2 = f1 * r;
      const pk = (f1 / 2) * 10;
      return {
        m: [
          ["Output Lift", f2.toFixed(0), "N"],
          ["Fluid Pressure", pk.toFixed(1), "kPa"],
          ["Area Gain", `${r}:1`, "ratio"],
          ["Input Push", `${f1}`, "N"],
        ],
        r1: f1 / 60,
        r2: f2 / 960,
        curve: (x) => f1 * (2 + x * 14),
        axes: ["Area Gain", "Lift (N)"],
        state: `${pk.toFixed(1)} kPa yields ${f2.toFixed(0)} N output`,
        title: "Pascal Force Multiplication",
        body: `Pushing ${f1} N onto ${r}× area lifts ${f2.toFixed(0)} N.`,
        sum: `F1=${f1}N, ratio=${r} -> ${f2}N`,
      };
    },
  },
  {
    id: "phy-ms-barometer-altitude",
    title: "Mountain Altitude & Air Pressure",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Atmosphere",
    equation: "P ≈ P₀ exp(−h / 8.5 km)",
    summary:
      "Climb from sea level to high mountain peaks while reading barometric pressure and water boiling point.",
    keyTakeaway:
      "Less overlying atmosphere at high elevation lowers air pressure and reduces boiling temperature.",
    scene: "thermo_fluid",
    c1: ["Altitude (h)", 0, 9000, 250, "m", 2500],
    c2: ["Sea-Level P₀", 980, 1030, 5, "hPa", 1013],
    calc: (h, p0) => {
      const p = p0 * Math.exp(-h / 8500);
      const boil = 100 - h / 300;
      return {
        m: [
          ["Air Pressure", p.toFixed(0), "hPa"],
          ["Mercury Height", (p * 0.75).toFixed(0), "mmHg"],
          ["Water Boils At", boil.toFixed(1), "°C"],
          ["Air Density", `${((p / 1013) * 100).toFixed(0)}%`, "sea"],
        ],
        r1: h / 9000,
        r2: p / 1030,
        curve: (x) => p0 * Math.exp(-(x * 9000) / 8500),
        axes: ["Altitude (m)", "Pressure (hPa)"],
        state: `${h} m → ${p.toFixed(0)} hPa · Boils at ${boil.toFixed(1)}°C`,
        title: h > 4000 ? "Thin Mountain Air" : "Dense Lower Air",
        body: `Pressure falls to ${((p / 1013) * 100).toFixed(0)}% of sea level.`,
        sum: `h=${h}m -> P=${p.toFixed(0)}hPa`,
      };
    },
  },
  {
    id: "phy-ms-magnet-poles",
    title: "Bar Magnet Attraction & Repulsion",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Magnetism",
    equation: "F ∝ 1 / d²",
    summary: "Flip magnet pole pairs and alter separation distance to track magnetic force decay.",
    keyTakeaway:
      "Opposite poles attract and like poles repel, with force dropping sharply as separation doubles.",
    scene: "circuit_field",
    c1: ["Pole Gap (d)", 1, 10, 0.5, "cm", 3],
    c2: ["Magnet Strength", 1, 5, 0.5, "×", 3],
    mode: ["N ↔ S (Attract)", "N ↔ N (Repel)"],
    calc: (d, s, _v, mode) => {
      const f = (s * 45) / (d * d);
      return {
        m: [
          ["Force", f.toFixed(2), mode === "a" ? "N Attract" : "N Repel"],
          ["Gap (d)", d.toFixed(1), "cm"],
          ["Polarity", mode === "a" ? "Opposite" : "Like", "poles"],
          ["Strength", `${s}×`, "bar"],
        ],
        r1: Math.min(1, f / 200),
        r2: 1 - d / 11,
        curve: (x) => (s * 45) / Math.pow(1 + x * 9, 2),
        axes: ["Gap (cm)", "Force (N)"],
        state: `${mode === "a" ? "Attract" : "Repel"} ${f.toFixed(2)} N at ${d} cm`,
        title: mode === "a" ? "Opposite Poles Pull" : "Like Poles Push Apart",
        body: `Doubling distance cuts magnetic force 4×.`,
        sum: `d=${d}cm -> ${f.toFixed(2)}N`,
      };
    },
  },
  {
    id: "phy-ms-conduction-rods",
    title: "Thermal Conduction Along Metal Rods",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Heat Transfer",
    equation: "Heat Rate ∝ k ΔT / L",
    summary:
      "Heat copper vs. steel rods to watch wax pins drop sequentially along good conductors.",
    keyTakeaway: "Metals with free electrons conduct heat far faster than steel or non-metals.",
    scene: "thermo_fluid",
    c1: ["Flame Temp", 60, 260, 10, "°C", 160],
    c2: ["Heating Time", 5, 90, 5, "s", 35],
    mode: ["Copper (k=385)", "Steel (k=50)"],
    calc: (temp, t, _v, mode) => {
      const k = mode === "a" ? 385 : 50;
      const dist = Math.min(25, Math.sqrt(k * t * (temp / 150)) * 0.25);
      const pins = Math.min(5, Math.floor(dist / 4.5));
      return {
        m: [
          ["Heat Travel", dist.toFixed(1), "cm"],
          ["Wax Pins Dropped", `${pins} / 5`, "pins"],
          ["Conductivity", `${k}`, "W/m·K"],
          ["Flame", `${temp}`, "°C"],
        ],
        r1: dist / 25,
        r2: temp / 260,
        curve: (x) => Math.min(25, Math.sqrt(k * (5 + x * 85) * (temp / 150)) * 0.25),
        axes: ["Time (s)", "Travel (cm)"],
        state: `${mode === "a" ? "Copper" : "Steel"}: ${dist.toFixed(1)} cm (${pins}/5 pins)`,
        title: mode === "a" ? "Rapid Copper Conduction" : "Slower Steel Conduction",
        body: `Copper transfers thermal vibrations nearly 8× faster than steel.`,
        sum: `${mode === "a" ? "Cu" : "Fe"} @ ${t}s -> ${pins}/5`,
      };
    },
  },
  {
    id: "phy-ms-solar-oven-mirror",
    title: "Parabolic Solar Cooker Concentrator",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Optics & Energy",
    equation: "P = η · I · π r²",
    summary: "Resize a reflective solar dish to concentrate sunlight onto a black cooking pot.",
    keyTakeaway: "Doubling dish diameter captures 4× the sunlight area onto one focal spot.",
    scene: "wave_optics",
    c1: ["Dish Diameter", 0.4, 1.8, 0.1, "m", 1.0],
    c2: ["Sunlight", 300, 1050, 50, "W/m²", 800],
    calc: (d, irr) => {
      const area = Math.PI * (d / 2) * (d / 2);
      const p = 0.72 * irr * area;
      const potT = Math.min(240, 25 + p * 0.19);
      return {
        m: [
          ["Focal Power", p.toFixed(0), "W"],
          ["Pot Temp", potT.toFixed(0), "°C"],
          ["Capture Area", area.toFixed(2), "m²"],
          ["Sun", `${irr}`, "W/m²"],
        ],
        r1: Math.min(1, p / 1900),
        r2: d / 1.8,
        curve: (x) => 0.72 * irr * Math.PI * Math.pow((0.4 + x * 1.4) / 2, 2),
        axes: ["Dish Diameter (m)", "Power (W)"],
        state: `${p.toFixed(0)} W focused → Pot ~${potT.toFixed(0)}°C`,
        title: potT >= 100 ? "Boiling Temperature Reached" : "Warming Solar Pot",
        body: `Reflector focuses ${area.toFixed(2)} m² of rays onto the pot.`,
        sum: `D=${d}m -> ${p.toFixed(0)}W`,
      };
    },
  },
  {
    id: "phy-ms-fuse-overload",
    title: "Electrical Fuse & Overload Safety",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Household Circuits",
    equation: "I_tot = P_tot / V ≤ I_fuse",
    summary:
      "Add appliances onto one socket strip to watch excessive current melt an undersized safety fuse.",
    keyTakeaway:
      "Parallel appliances draw additive current; a fuse melts before wall wires can catch fire.",
    scene: "circuit_field",
    c1: ["Heater Load", 0, 2200, 200, "W", 1200],
    c2: ["Extra Kettle", 0, 1800, 200, "W", 600],
    c3: ["Fuse Rating", 5, 20, 1, "A", 10],
    calc: (p1, p2, fuse) => {
      const i = (p1 + p2) / 220;
      const blown = i > fuse;
      return {
        m: [
          ["Total Current", i.toFixed(2), "A"],
          ["Fuse Limit", `${fuse}`, "A"],
          ["Load %", `${((i / fuse) * 100).toFixed(0)}%`, "rating"],
          ["Status", blown ? "BLOWN" : "SAFE", "fuse"],
        ],
        r1: i / 20,
        r2: Math.min(1, i / fuse),
        curve: (x) => (p1 + x * 1800) / 220,
        axes: ["Extra Load (W)", "Current (A)"],
        state: blown
          ? `OVERLOAD! ${i.toFixed(1)} A > ${fuse} A`
          : `Safe: ${i.toFixed(1)} A ≤ ${fuse} A`,
        title: blown ? "Fuse Melted to Break Circuit" : "Within Safe Current Rating",
        body: `${p1 + p2} W draws ${i.toFixed(2)} A on 220 V mains.`,
        sum: `${p1 + p2}W -> ${i.toFixed(2)}A (${blown ? "BLOWN" : "OK"})`,
        color: blown ? "#EF4444" : "#10B981",
      };
    },
  },
  {
    id: "phy-ms-battery-series-parallel",
    title: "Dry Cells in Series vs. Parallel",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Circuits",
    equation: "Series: V = N·1.5V · Parallel: V = 1.5V",
    summary:
      "Connect 1.5 V cells in series for higher brightness or in parallel for extended battery life.",
    keyTakeaway:
      "Series cells multiply voltage; parallel cells hold 1.5 V steady while sharing drain current.",
    scene: "circuit_field",
    c1: ["Number of Cells", 1, 6, 1, "cells", 3],
    c2: ["Bulb Resistance", 3, 15, 1, "Ω", 6],
    mode: ["Series Pack", "Parallel Pack"],
    calc: (n, r, _v, mode) => {
      const v = mode === "a" ? 1.5 * n : 1.5;
      const cur = v / r;
      const hrs = mode === "a" ? 2 / cur : (2 * n) / cur;
      return {
        m: [
          ["Pack Voltage", v.toFixed(1), "V"],
          ["Current", cur.toFixed(2), "A"],
          ["Bulb Power", (v * cur).toFixed(2), "W"],
          ["Run Time", hrs.toFixed(1), "hrs"],
        ],
        r1: v / 9,
        r2: Math.min(1, hrs / 25),
        curve: (x) => (mode === "a" ? (1.5 * (1 + Math.round(x * 5))) / r : 1.5 / r),
        axes: ["Cells", "Current (A)"],
        state: `${n} cells ${mode === "a" ? "series" : "parallel"}: ${v.toFixed(1)} V · ${hrs.toFixed(1)} hrs`,
        title: mode === "a" ? "Brighter Series Output" : "Long-Life Parallel Output",
        body: `Voltage is ${v.toFixed(1)} V driving ${cur.toFixed(2)} A through ${r} Ω.`,
        sum: `N=${n}, ${mode === "a" ? "Ser" : "Par"} -> ${v}V`,
      };
    },
  },
  {
    id: "phy-ms-pitch-string-length",
    title: "Guitar String Length, Tension & Pitch",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Sound & Music",
    equation: "f ∝ √T / L",
    summary:
      "Shorten vibrating guitar string length or increase peg tension to raise sound frequency.",
    keyTakeaway: "Shorter, tighter strings vibrate faster and produce higher musical pitch.",
    scene: "wave_optics",
    c1: ["String Length", 20, 80, 2, "cm", 50],
    c2: ["Tension (T)", 20, 140, 5, "N", 65],
    calc: (L, T) => {
      const f = (1200 / L) * Math.sqrt(T / 60);
      return {
        m: [
          ["Frequency", f.toFixed(0), "Hz"],
          ["Length", `${L}`, "cm"],
          ["Tension", `${T}`, "N"],
          ["Register", f > 350 ? "High" : "Low", "pitch"],
        ],
        r1: Math.min(1, f / 900),
        r2: L / 80,
        curve: (x) => (1200 / (20 + x * 60)) * Math.sqrt(T / 60),
        axes: ["Length (cm)", "Pitch (Hz)"],
        state: `L = ${L} cm, T = ${T} N → ${f.toFixed(0)} Hz`,
        title: "Frequency Rises as Length Shrinks",
        body: `Fretting at ${L} cm shifts fundamental vibration to ${f.toFixed(0)} Hz.`,
        sum: `L=${L}cm -> ${f.toFixed(0)}Hz`,
      };
    },
  },
  {
    id: "phy-ms-center-gravity-balance",
    title: "Center of Gravity & Stability Tipping",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Stability",
    equation: "Topples when CoG passes base edge",
    summary:
      "Vary center-of-gravity height and base width to test why wide low objects resist tipping.",
    keyTakeaway: "Lower center of gravity and wider support bases maximize critical tipping angle.",
    scene: "kinematics_motion",
    c1: ["CoG Height", 10, 60, 2, "cm", 30],
    c2: ["Base Half-Width", 5, 30, 1, "cm", 18],
    c3: ["Tilt Angle", 0, 45, 1, "°", 15],
    calc: (h, b, tilt) => {
      const crit = Math.atan(b / h) * 57.2958;
      const ok = tilt < crit;
      return {
        m: [
          ["Tip Limit", crit.toFixed(1), "°"],
          ["Current Tilt", `${tilt}`, "°"],
          ["Margin", (crit - tilt).toFixed(1), "°"],
          ["State", ok ? "STABLE" : "TOPPLES", "balance"],
        ],
        r1: tilt / 45,
        r2: Math.min(1, crit / 60),
        ang: tilt,
        curve: (x) => Math.atan(b / (10 + x * 50)) * 57.2958,
        axes: ["Height (cm)", "Tip Limit (°)"],
        state: ok
          ? `Upright (limit ${crit.toFixed(1)}°)`
          : `Topples! ${tilt}° > ${crit.toFixed(1)}°`,
        title: ok ? "Center Line Stays Inside Base" : "Crossed Support Edge",
        body: `Critical tip angle is arctan(${b}/${h}) = ${crit.toFixed(1)}°.`,
        sum: `crit=${crit.toFixed(1)}°, tilt=${tilt}°`,
        color: ok ? "#10B981" : "#EF4444",
      };
    },
  },
  {
    id: "phy-ms-wind-turbine-blades",
    title: "Wind Turbine Blade Power & Speed",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Renewable Energy",
    equation: "P = ½ ρ A v³",
    summary:
      "Vary wind speed and rotor blade radius to watch generated power rise with speed cubed.",
    keyTakeaway: "Doubling wind velocity multiplies turbine power output eight-fold (2³ = 8).",
    scene: "kinematics_motion",
    c1: ["Wind Speed", 2, 18, 0.5, "m/s", 9],
    c2: ["Blade Radius", 2, 12, 0.5, "m", 6],
    calc: (v, r) => {
      const area = Math.PI * r * r;
      const kw = (0.5 * 1.225 * area * v * v * v * 0.35) / 1000;
      return {
        m: [
          ["Power Output", kw.toFixed(2), "kW"],
          ["Swept Area", area.toFixed(1), "m²"],
          ["Wind Speed", v.toFixed(1), "m/s"],
          ["Scaling", "∝ v³", "cubic"],
        ],
        r1: v / 18,
        r2: Math.min(1, kw / 150),
        curve: (x) => (0.5 * 1.225 * area * Math.pow(2 + x * 16, 3) * 0.35) / 1000,
        axes: ["Wind (m/s)", "Output (kW)"],
        state: `${v} m/s wind on ${r} m rotor → ${kw.toFixed(1)} kW`,
        title: "Cubic Wind Speed Power Gain",
        body: `Blade area ${area.toFixed(1)} m² captures ${kw.toFixed(2)} kW electrically.`,
        sum: `v=${v}m/s -> ${kw.toFixed(2)}kW`,
      };
    },
  },
  {
    id: "phy-ms-thermos-flask-insulation",
    title: "Vacuum Flask vs. Mug Cooling",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Heat Insulation",
    equation: "Vacuum Stops Conduction & Convection",
    summary:
      "Track hot tea temperature over 2 hours in a silvered vacuum thermos vs. an open ceramic mug.",
    keyTakeaway:
      "Vacuum blocks air conduction/convection while silver walls reflect infrared radiation back.",
    scene: "thermo_fluid",
    c1: ["Elapsed Time", 5, 120, 5, "min", 45],
    c2: ["Room Temp", 5, 35, 1, "°C", 20],
    mode: ["Vacuum Flask", "Open Mug"],
    calc: (t, tr, _v, mode) => {
      const k = mode === "a" ? 0.004 : 0.032;
      const temp = tr + (90 - tr) * Math.exp(-k * t);
      return {
        m: [
          ["Tea Temp", temp.toFixed(1), "°C"],
          ["Heat Drop", (90 - temp).toFixed(1), "°C"],
          ["Container", mode === "a" ? "Vacuum" : "Mug", "vessel"],
          ["Time", `${t}`, "min"],
        ],
        r1: (temp - tr) / 80,
        r2: t / 120,
        curve: (x) => tr + (90 - tr) * Math.exp(-k * (x * 120)),
        axes: ["Time (min)", "Temp (°C)"],
        state: `${t} min → ${temp.toFixed(1)}°C (${mode === "a" ? "Thermos" : "Mug"})`,
        title: mode === "a" ? "All 3 Heat Loss Paths Blocked" : "Rapid Cooling in Open Air",
        body: `After ${t} min from 90°C, temperature reads ${temp.toFixed(1)}°C.`,
        sum: `${mode === "a" ? "Flask" : "Mug"} @ ${t}m -> ${temp.toFixed(1)}°C`,
      };
    },
  },
  {
    id: "phy-ms-refraction-coin-pool",
    title: "Apparent Depth & Coin Under Water",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Optics",
    equation: "d_app = d_real / n",
    summary:
      "Observe why pools and coins under water or glass appear shallower than their true depth.",
    keyTakeaway:
      "Light rays bend away from the normal exiting water, raising the perceived virtual image.",
    scene: "wave_optics",
    c1: ["True Depth", 20, 200, 10, "cm", 120],
    c2: ["Refractive Index n", 1.2, 2.0, 0.05, "", 1.33],
    calc: (d, n) => {
      const app = d / n;
      return {
        m: [
          ["Apparent Depth", app.toFixed(1), "cm"],
          ["Upward Shift", (d - app).toFixed(1), "cm"],
          ["Real Depth", `${d}`, "cm"],
          ["Index n", n.toFixed(2), ""],
        ],
        r1: app / 200,
        r2: d / 200,
        ang: 35 / n,
        curve: (x) => d / (1 + x),
        axes: ["Index n", "Apparent Depth"],
        state: `Real ${d} cm looks ${app.toFixed(1)} cm deep (n=${n.toFixed(2)})`,
        title: "Refraction Lifts Apparent Position",
        body: `Water (n=1.33) makes ${d} cm look like ${(d / 1.33).toFixed(1)} cm.`,
        sum: `d=${d}, n=${n} -> app=${app.toFixed(1)}cm`,
      };
    },
  },
  {
    id: "phy-ms-rain-gauge-density",
    title: "Liquid Layers & Floating Density Column",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Density",
    equation: "ρ = m / V",
    summary:
      "Drop test blocks into layered oil (0.85), water (1.0), and syrup (1.38) to watch sorting by density.",
    keyTakeaway: "Materials sink through lighter liquids and float atop denser layers.",
    scene: "thermo_fluid",
    c1: ["Block Density", 0.4, 2.8, 0.1, "g/cm³", 0.9],
    c2: ["Block Volume", 10, 80, 5, "cm³", 30],
    calc: (rho, v) => {
      const m = rho * v;
      const layer =
        rho < 0.85
          ? "Top of Oil"
          : rho < 1.0
            ? "Oil/Water Interface"
            : rho < 1.38
              ? "Water/Syrup Interface"
              : "Tank Bottom";
      return {
        m: [
          ["Mass", m.toFixed(1), "g"],
          ["Density", rho.toFixed(2), "g/cm³"],
          ["Stops At", layer, "layer"],
          ["Volume", `${v}`, "cm³"],
        ],
        r1: rho / 2.8,
        r2: v / 80,
        curve: (x) => (0.4 + x * 2.4) * v,
        axes: ["Density", "Mass (g)"],
        state: `ρ = ${rho.toFixed(2)} g/cm³ settles at ${layer}`,
        title: layer,
        body: `Object mass ${m.toFixed(1)} g finds equilibrium where density matches layer.`,
        sum: `rho=${rho} -> ${layer}`,
      };
    },
  },
  {
    id: "phy-ms-static-balloon-electro",
    title: "Gold-Leaf Electroscope Deflection",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Electrostatics",
    equation: "Like Charges Spread & Repel Leaves",
    summary:
      "Bring charged rods near a metal cap to watch gold foil leaves spread apart via electrostatic repulsion.",
    keyTakeaway:
      "Like charges on both thin leaves repel mutually in proportion to net transferred charge.",
    scene: "circuit_field",
    c1: ["Rod Charge", 0, 20, 1, "µC", 10],
    c2: ["Approach Gap", 2, 15, 0.5, "cm", 5],
    calc: (q, gap) => {
      const ang = Math.min(72, (q * 18) / gap);
      return {
        m: [
          ["Leaf Angle", ang.toFixed(1), "°"],
          ["Charge Q", `${q}`, "µC"],
          ["Gap", `${gap}`, "cm"],
          ["Leaves", ang > 5 ? "OPEN" : "FLAT", "foil"],
        ],
        r1: ang / 72,
        r2: q / 20,
        ang,
        curve: (x) => Math.min(72, (q * 18) / (2 + x * 13)),
        axes: ["Gap (cm)", "Leaf Angle (°)"],
        state: `Leaves open ${ang.toFixed(1)}° under ${q} µC`,
        title: "Electrostatic Leaf Repulsion",
        body: `Closer distance induces stronger charge separation.`,
        sum: `Q=${q}uC -> ${ang.toFixed(1)}°`,
      };
    },
  },
  {
    id: "phy-ms-bicycle-gear-ratios",
    title: "Bicycle Chain Gears & Road Speed",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Machines",
    equation: "Gear Ratio = Teeth_front / Teeth_rear",
    summary:
      "Switch front and rear gear teeth to compare hill-climbing torque vs. flat-road top speed.",
    keyTakeaway:
      "Smaller front and larger rear sprockets multiply pedal force for climbing steep hills.",
    scene: "kinematics_motion",
    c1: ["Front Teeth", 24, 54, 2, "T", 42],
    c2: ["Rear Teeth", 11, 34, 1, "T", 18],
    c3: ["Cadence", 40, 110, 5, "RPM", 75],
    calc: (fr, rr, rpm) => {
      const ratio = fr / rr;
      const kmh = (rpm * ratio * 2.1 * 60) / 1000;
      return {
        m: [
          ["Gear Ratio", ratio.toFixed(2), ":1"],
          ["Bike Speed", kmh.toFixed(1), "km/h"],
          ["Wheel RPM", (rpm * ratio).toFixed(0), "RPM"],
          ["Mode", ratio < 1.5 ? "Climb" : "Cruise", "gear"],
        ],
        r1: Math.min(1, kmh / 50),
        r2: ratio / 4,
        curve: (x) => (rpm * (fr / (11 + x * 23)) * 2.1 * 60) / 1000,
        axes: ["Rear Sprocket", "Speed (km/h)"],
        state: `${fr}T/${rr}T (${ratio.toFixed(2)}:1) → ${kmh.toFixed(1)} km/h`,
        title: ratio < 1.5 ? "High-Torque Climb Gear" : "High-Speed Flat Gear",
        body: `Wheel completes ${ratio.toFixed(2)} turns per pedal crank.`,
        sum: `${fr}/${rr} -> ${kmh.toFixed(1)}km/h`,
      };
    },
  },

  // ================= MATRIC / HIGH SCHOOL (First 10 of +20 Physics) =================
  {
    id: "phy-hs-snell-tir-prism",
    title: "Critical Angle & Total Internal Reflection",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Optics",
    equation: "sin(θ_c) = 1 / n",
    summary:
      "Sweep angle inside glass or diamond to discover the exact critical angle for fiber-optic reflection.",
    keyTakeaway:
      "Beyond critical angle θ_c, 100% of light reflects back internally inside the denser medium.",
    scene: "wave_optics",
    c1: ["Incident Angle", 10, 80, 1, "°", 44],
    c2: ["Core Index (n)", 1.33, 2.42, 0.02, "", 1.5],
    calc: (th, n) => {
      const crit = Math.asin(Math.min(1, 1 / n)) * 57.2958;
      const tir = th >= crit;
      return {
        m: [
          ["Critical θ_c", crit.toFixed(1), "°"],
          ["Incident θ", `${th}`, "°"],
          ["Outcome", tir ? "100% TIR" : "Refracts", "ray"],
          ["Index n", n.toFixed(2), ""],
        ],
        r1: th / 90,
        r2: crit / 90,
        ang: th,
        curve: (x) => Math.asin(1 / (1.33 + x * 1.09)) * 57.2958,
        axes: ["Index n", "θ_c (°)"],
        state: tir
          ? `TIR! ${th}° ≥ θ_c (${crit.toFixed(1)}°)`
          : `Escapes air (${th}° < ${crit.toFixed(1)}°)`,
        title: tir ? "Total Internal Reflection Active" : "Refracting Through Interface",
        body: `θ_c = arcsin(1/${n.toFixed(2)}) = ${crit.toFixed(1)}°.`,
        sum: `θ=${th}°, n=${n} -> TIR:${tir}`,
        color: tir ? "#F59E0B" : "#38BDF8",
      };
    },
  },
  {
    id: "phy-hs-latent-heat-steam",
    title: "Latent Heat Curve (Ice → Steam)",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Thermal Physics",
    equation: "Q = mcΔT + mL_f + mL_v",
    summary:
      "Add steady heat to 1 kg ice from −20°C across 0°C melting and 100°C boiling plateaus.",
    keyTakeaway:
      "Temperature stays flat during melting and boiling while latent energy breaks intermolecular bonds.",
    scene: "thermo_fluid",
    c1: ["Added Heat", 0, 3100, 25, "kJ", 550],
    c2: ["Ice Mass", 0.5, 2.0, 0.25, "kg", 1.0],
    calc: (q, m) => {
      const qp = q / m;
      const t =
        qp < 42
          ? -20 + qp / 2.1
          : qp < 376
            ? 0
            : qp < 794
              ? (qp - 376) / 4.184
              : qp < 3054
                ? 100
                : 100 + (qp - 3054) / 2;
      const ph =
        qp < 42
          ? "Ice"
          : qp < 376
            ? "Melting (0°C)"
            : qp < 794
              ? "Liquid Water"
              : qp < 3054
                ? "Boiling (100°C)"
                : "Steam";
      return {
        m: [
          ["Temperature", t.toFixed(1), "°C"],
          ["Phase", ph, "state"],
          ["Q / kg", qp.toFixed(0), "kJ/kg"],
          ["Mass", m.toFixed(2), "kg"],
        ],
        r1: Math.max(0.05, (t + 20) / 140),
        r2: Math.min(1, qp / 3100),
        curve: (x) => {
          const v = x * 3100;
          return v < 42
            ? -20 + v / 2.1
            : v < 376
              ? 0
              : v < 794
                ? (v - 376) / 4.184
                : v < 3054
                  ? 100
                  : 100 + (v - 3054) / 2;
        },
        axes: ["Heat Input", "Temp (°C)"],
        state: `${ph} at ${t.toFixed(1)}°C`,
        title: ph,
        body: `Vaporizing water consumes 2260 kJ/kg at constant 100°C.`,
        sum: `Q=${q}kJ -> ${ph}`,
      };
    },
  },
  {
    id: "phy-hs-satellite-circular-speed",
    title: "Satellite Orbital Speed & Altitude",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Gravitation",
    equation: "v = √(GM / r)",
    summary:
      "Raise satellite altitude from Low Earth Orbit out to Geostationary height to compare speed and period.",
    keyTakeaway:
      "Higher orbits experience weaker gravity and move slower with much longer orbital periods.",
    scene: "kinematics_motion",
    c1: ["Altitude (h)", 200, 36000, 200, "km", 400],
    c2: ["Payload Mass", 100, 5000, 100, "kg", 1000],
    calc: (h, mass) => {
      const r = (6371 + h) * 1000;
      const v = Math.sqrt(3.986e14 / r) / 1000;
      const perMin = (2 * Math.PI * r) / (v * 1000 * 60);
      return {
        m: [
          ["Orbital Speed", v.toFixed(2), "km/s"],
          [
            "Period",
            perMin > 120 ? (perMin / 60).toFixed(1) : perMin.toFixed(0),
            perMin > 120 ? "hrs" : "min",
          ],
          ["Altitude", `${h}`, "km"],
          ["Mass", `${mass}`, "kg (indep.)"],
        ],
        r1: h / 36000,
        r2: v / 8,
        curve: (x) => Math.sqrt(3.986e14 / ((6371 + x * 36000) * 1000)) / 1000,
        axes: ["Altitude (km)", "Speed (km/s)"],
        state: `h=${h} km → v=${v.toFixed(2)} km/s`,
        title: h > 35000 ? "Near-Geostationary Orbit" : "Low/Med Orbit",
        body: `Orbital speed drops smoothly as orbital radius increases.`,
        sum: `h=${h}km -> ${v.toFixed(2)}km/s`,
      };
    },
  },
  {
    id: "phy-hs-capacitor-energy-charge",
    title: "Parallel-Plate Capacitor Energy Storage",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electrostatics",
    equation: "E = ½ C V²",
    summary:
      "Change voltage, plate gap, and dielectric filler to observe quadratic energy storage in electric fields.",
    keyTakeaway: "Doubling capacitor voltage quadruples stored energy at fixed capacitance.",
    scene: "circuit_field",
    c1: ["Voltage (V)", 5, 100, 5, "V", 24],
    c2: ["Plate Gap (d)", 1, 10, 0.5, "mm", 2],
    mode: ["Air (κ=1)", "Ceramic (κ=6)"],
    calc: (V, d, _v, mode) => {
      const k = mode === "a" ? 1 : 6;
      const cPf = (8.854 * k * 200) / d;
      const uNj = (0.5 * cPf * V * V) / 1000;
      return {
        m: [
          ["Capacitance", cPf.toFixed(0), "pF"],
          ["Energy", uNj.toFixed(1), "nJ"],
          ["Field E", (V / d).toFixed(1), "kV/m"],
          ["Dielectric", `κ=${k}`, "spacer"],
        ],
        r1: Math.min(1, cPf / 6000),
        r2: V / 100,
        curve: (x) => (0.5 * cPf * Math.pow(x * 100, 2)) / 1000,
        axes: ["Voltage (V)", "Energy (nJ)"],
        state: `C = ${cPf.toFixed(0)} pF · U = ${uNj.toFixed(1)} nJ`,
        title: "Quadratic ½CV² Energy Law",
        body: `Dielectric boosts capacitance ${k}×.`,
        sum: `V=${V}V, C=${cPf.toFixed(0)}pF`,
      };
    },
  },
  {
    id: "phy-hs-kirchhoff-series-div",
    title: "Potential Divider & Light Sensor Circuit",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electricity",
    equation: "V_out = V_in · R₂ / (R₁ + R₂)",
    summary:
      "Vary ambient brightness on an LDR potential divider to switch automatic night lighting.",
    keyTakeaway:
      "Darkness raises LDR resistance sharply, pulling output node voltage up toward supply rail.",
    scene: "circuit_field",
    c1: ["Light Level", 10, 100, 5, "%", 35],
    c2: ["Fixed R₁", 1, 20, 1, "kΩ", 5],
    c3: ["Supply V_in", 5, 12, 1, "V", 9],
    calc: (lux, r1, vin) => {
      const rLdr = 1 + Math.pow((100 - lux) / 18, 2);
      const vOut = (vin * rLdr) / (r1 + rLdr);
      return {
        m: [
          ["V_out", vOut.toFixed(2), "V"],
          ["LDR R₂", rLdr.toFixed(1), "kΩ"],
          ["Lamp", vOut > vin * 0.55 ? "ON" : "OFF", "relay"],
          ["V_in", `${vin}`, "V"],
        ],
        r1: vOut / vin,
        r2: lux / 100,
        curve: (x) => {
          const rl = 1 + Math.pow((100 - (10 + x * 90)) / 18, 2);
          return (vin * rl) / (r1 + rl);
        },
        axes: ["Light %", "V_out (V)"],
        state: `LDR=${rLdr.toFixed(1)} kΩ → V_out=${vOut.toFixed(2)} V`,
        title: vOut > vin * 0.55 ? "Night Lamp Triggered" : "Daylight Standby",
        body: `Voltage divides proportionally across R₁ and R_LDR.`,
        sum: `Lux=${lux}% -> Vout=${vOut.toFixed(2)}V`,
      };
    },
  },
  {
    id: "phy-hs-projectile-range-max",
    title: "Complementary Projectile Angles",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Kinematics",
    equation: "R = v₀² sin(2θ) / g",
    summary:
      "Prove how complementary launch angles θ and 90°−θ land at identical horizontal ranges.",
    keyTakeaway:
      "Pairs like 30° and 60° yield identical range R because sin(2θ) is symmetric around 45°.",
    scene: "kinematics_motion",
    c1: ["Angle θ", 10, 80, 1, "°", 35],
    c2: ["Speed v₀", 10, 50, 2, "m/s", 28],
    calc: (ang, v0) => {
      const rad = ang * 0.017453;
      const R = (v0 * v0 * Math.sin(2 * rad)) / 9.81;
      const H = Math.pow(v0 * Math.sin(rad), 2) / (2 * 9.81);
      return {
        m: [
          ["Range", R.toFixed(1), "m"],
          ["Max Height", H.toFixed(1), "m"],
          ["Same-Range θ", `${90 - ang}`, "°"],
          ["Flight Time", ((2 * v0 * Math.sin(rad)) / 9.81).toFixed(2), "s"],
        ],
        r1: Math.min(1, R / 260),
        r2: Math.min(1, H / 130),
        ang,
        curve: (x) => (v0 * v0 * Math.sin(2 * (10 + x * 70) * 0.017453)) / 9.81,
        axes: ["Angle (°)", "Range (m)"],
        state: `${ang}° & ${90 - ang}° both land at ${R.toFixed(1)} m`,
        title: ang === 45 ? "45° Maximum Range" : `Matches ${90 - ang}° Complement`,
        body: `Low ${ang}° flies faster horizontally; high ${90 - ang}° stays aloft longer.`,
        sum: `θ=${ang}° -> R=${R.toFixed(1)}m`,
      };
    },
  },
  {
    id: "phy-hs-echo-ultrasound-medical",
    title: "Medical Ultrasound Organ Ranging",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Medical Waves",
    equation: "d = ½ c Δt",
    summary:
      "Test coupling gel vs. air gap in medical ultrasound pulse-echo imaging of soft organs.",
    keyTakeaway:
      "Coupling gel removes air impedance mismatch so ultrasound enters soft tissue instead of bouncing off skin.",
    scene: "wave_optics",
    c1: ["Echo Delay", 20, 200, 10, "µs", 80],
    c2: ["Frequency", 1, 10, 0.5, "MHz", 3],
    mode: ["Coupling Gel", "No Gel (Air)"],
    calc: (us, fMhz, _v, mode) => {
      const dCm = (1540 * us * 1e-6 * 100) / 2;
      const tr = mode === "a" ? 98 : 0.1;
      return {
        m: [
          ["Organ Depth", dCm.toFixed(2), "cm"],
          ["Transmitted", `${tr}%`, "energy"],
          ["Wavelength", (1.54 / fMhz).toFixed(2), "mm"],
          ["Status", mode === "a" ? "CLEAR" : "BLOCKED", "scan"],
        ],
        r1: dCm / 16,
        r2: tr / 100,
        curve: (x) => (1540 * (20 + x * 180) * 1e-6 * 100) / 2,
        axes: ["Delay (µs)", "Depth (cm)"],
        state: `${us} µs → ${dCm.toFixed(2)} cm depth (${tr}% coupled)`,
        title: mode === "a" ? "Impedance Matched Scan" : "Air Blocks 99.9% Signal",
        body: `Higher frequency improves spatial resolution to ${(1.54 / fMhz).toFixed(2)} mm.`,
        sum: `dt=${us}us -> ${dCm.toFixed(2)}cm`,
      };
    },
  },
  {
    id: "phy-hs-dc-motor-commutator",
    title: "DC Electric Motor Split-Ring Torque",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electromagnetism",
    equation: "τ = N B I A sin(θ)",
    summary:
      "Scale current, coil turns, and magnet strength to spin a split-ring DC motor armature.",
    keyTakeaway:
      "The split-ring commutator reverses coil current every 180° to keep rotation continuous.",
    scene: "circuit_field",
    c1: ["Current (I)", 0.5, 8, 0.5, "A", 3.5],
    c2: ["Turns (N)", 20, 200, 10, "turns", 80],
    c3: ["Field B", 0.1, 1.0, 0.05, "T", 0.4],
    calc: (I, N, B) => {
      const tau = N * B * I * 15;
      const rpm = Math.round(I * B * 950);
      return {
        m: [
          ["Peak Torque", tau.toFixed(1), "mN·m"],
          ["Motor Speed", `${rpm}`, "RPM"],
          ["Amp-Turns", (N * I).toFixed(0), "A·t"],
          ["Field B", B.toFixed(2), "T"],
        ],
        r1: Math.min(1, tau / 1800),
        r2: Math.min(1, rpm / 6000),
        curve: (x) => tau * Math.abs(Math.sin(x * Math.PI * 2)),
        axes: ["Angle (0–360°)", "Torque (mN·m)"],
        state: `τ_max = ${tau.toFixed(1)} mN·m · ${rpm} RPM`,
        title: "Split-Ring Unidirectional Torque",
        body: `Commutator flips current polarity every half revolution.`,
        sum: `I=${I}A, N=${N} -> ${rpm}RPM`,
      };
    },
  },
  {
    id: "phy-hs-radiation-shielding",
    title: "Nuclear Gamma & Beta Shielding",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Nuclear Physics",
    equation: "I = I₀ e^(−μ x)",
    summary:
      "Insert lead and aluminum barriers in front of beta or gamma beams to plot exponential attenuation.",
    keyTakeaway: "High-Z dense lead absorbers attenuate penetrating gamma photons exponentially.",
    scene: "wave_optics",
    c1: ["Shield Thickness", 0, 50, 2, "mm", 12],
    c2: ["Source Activity", 100, 1000, 50, "cps", 500],
    mode: ["Gamma (γ)", "Beta (β)"],
    calc: (xMm, act, _v, mode) => {
      const mu = mode === "a" ? 0.065 : 0.85;
      const cnt = act * Math.exp(-mu * xMm);
      const pct = (cnt / act) * 100;
      return {
        m: [
          ["Counts Passed", cnt.toFixed(0), "cps"],
          ["Transmission", `${pct.toFixed(1)}%`, ""],
          ["Thickness", `${xMm}`, "mm"],
          ["Source", mode === "a" ? "Gamma" : "Beta", "beam"],
        ],
        r1: pct / 100,
        r2: xMm / 50,
        curve: (x) => act * Math.exp(-mu * (x * 50)),
        axes: ["Thickness (mm)", "Counts (cps)"],
        state: `${pct.toFixed(1)}% passes ${xMm} mm shield`,
        title: pct < 5 ? "Beam Safely Blocked (<5%)" : "Partial Penetration",
        body: `Remaining count = ${cnt.toFixed(0)} cps out of ${act} cps.`,
        sum: `x=${xMm}mm -> ${pct.toFixed(1)}%`,
      };
    },
  },
  {
    id: "phy-hs-newton-cooling-rate",
    title: "Newton’s Law of Cooling Curve",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Thermal Physics",
    equation: "dT/dt = −k (T − T_env)",
    summary: "Measure hot liquid cooling speed against room temperature excess ΔT.",
    keyTakeaway:
      "Objects cool fastest initially when the temperature gap above room air is greatest.",
    scene: "thermo_fluid",
    c1: ["Start Temp T₀", 40, 100, 2, "°C", 85],
    c2: ["Time Elapsed", 0, 30, 1, "min", 10],
    c3: ["Room Temp", 10, 30, 2, "°C", 20],
    calc: (t0, t, tr) => {
      const k = 0.08;
      const now = tr + (t0 - tr) * Math.exp(-k * t);
      return {
        m: [
          ["Object Temp", now.toFixed(1), "°C"],
          ["Cooling Rate", (k * (now - tr)).toFixed(2), "°C/min"],
          ["Excess ΔT", (now - tr).toFixed(1), "°C"],
          ["Half-Cool", (Math.log(2) / k).toFixed(1), "min"],
        ],
        r1: (now - tr) / 80,
        r2: t / 30,
        curve: (x) => tr + (t0 - tr) * Math.exp(-k * (x * 30)),
        axes: ["Time (min)", "Temp (°C)"],
        state: `${t} min → ${now.toFixed(1)}°C`,
        title: "Exponential Cooling Approach",
        body: `Slope slows linearly as T nears ambient ${tr}°C.`,
        sum: `T0=${t0} @ ${t}m -> ${now.toFixed(1)}°C`,
      };
    },
  },
];

export const PHYSICS_SCALE_A: ScaleLabSpec[] = ITEMS.map(buildScaleSpec);
