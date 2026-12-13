import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const BIOLOGY_SCALE_A: ScaleLabSpec[] = [
  // ── MIDDLE SCHOOL (20) ───────────────────────────────────────────────────────
  buildScaleSpec({
    id: "bio-ms-chloroplast-light",
    title: "Chloroplast Bubble Counter",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Botany",
    equation: "O_2 \\propto I \\cdot [CO_2]",
    summary:
      "Measure oxygen bubble production from aquatic Elodea under varying lamp intensity and dissolved carbon dioxide.",
    keyTakeaway: "Light intensity and CO2 jointly control photosynthesis rate until saturation.",
    scene: "cell_enzyme",
    c1: ["Lamp Intensity", 10, 100, 5, "%", 65],
    c2: ["Dissolved CO2", 1, 10, 1, "mM", 5],
    calc: (i, co2) => {
      const rate = Math.min(48, (i * 0.45 * co2) / (co2 + 3.2));
      return {
        m: [
          ["O2 Bubbles/min", rate.toFixed(1), "bpm"],
          ["Glucose Output", (rate * 0.16).toFixed(2), "mg/h"],
          ["Limiting Factor", i < 40 ? "Light" : co2 < 4 ? "CO2" : "Enzyme", ""],
          ["ATP Yield", (rate * 2.4).toFixed(0), "u"],
        ],
        r1: rate / 48,
        r2: i / 100,
        curve: (x) => (x * 100 * 0.45 * co2) / ((co2 + 3.2) * 48),
        axes: ["Light %", "Rate"],
        state: `${rate.toFixed(1)} bubbles/min`,
        title: "Photosynthesis Saturation",
        body: "Bubbles plateau once light saturates chlorophyll.",
        sum: `Bubbles=${rate.toFixed(1)}/min`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-osmosis-potato",
    title: "Potato Slice Osmosis Experiment",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Cell Transport",
    equation: "\\Delta m \\propto C_{cell} - C_{bath}",
    summary:
      "Track water gain or plasmolysis mass loss in potato strips across sucrose bath concentrations.",
    keyTakeaway: "Water moves across semi-permeable membranes toward higher solute concentration.",
    scene: "cell_enzyme",
    c1: ["Bath Sucrose", 0, 1.0, 0.05, "M", 0.5],
    c2: ["Soak Time", 10, 60, 5, "min", 30],
    calc: (suc, t) => {
      const diff = 0.35 - suc;
      const pct = diff * 42 * (t / 60);
      return {
        m: [
          ["Mass Change", (pct >= 0 ? "+" : "") + pct.toFixed(1), "%"],
          ["Cell State", Math.abs(diff) < 0.06 ? "Isotonic" : diff > 0 ? "Turgid" : "Flaccid", ""],
          ["Osmotic Flux", (diff * 18).toFixed(1), "uL/m"],
          ["Internal Conc", "0.35", "M"],
        ],
        r1: (pct + 28) / 50,
        r2: t / 60,
        curve: (x) => 0.5 + (0.35 - x) * 0.6,
        axes: ["Sucrose", "Mass"],
        state: pct >= 0 ? "Water enters cell" : "Water leaves cell",
        title: "Tonicity Balance",
        body: "At 0.35 M bath concentration, net water flux drops to zero.",
        sum: `dM=${pct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-seed-germination",
    title: "Seed Germination Trigger",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Growth",
    equation: "G = f(T_{soil}, W_{moisture})",
    summary: "Simulate bean sprouting percentage across soil moisture and ambient warmth.",
    keyTakeaway: "Seeds require optimal moisture and warmth to activate amylase enzymes.",
    scene: "genetics_eco",
    c1: ["Soil Temp", 4, 42, 1, "°C", 24],
    c2: ["Moisture", 5, 100, 5, "%", 65],
    calc: (T, w) => {
      const tF = Math.exp(-Math.pow((T - 25) / 9, 2));
      const wF = Math.exp(-Math.pow((w - 68) / 28, 2));
      const germ = 96 * tF * wF;
      return {
        m: [
          ["Germination", germ.toFixed(0), "%"],
          ["Sprout Day", (2 + (100 - germ) / 15).toFixed(1), "d"],
          ["Radicle Length", (germ * 0.45).toFixed(1), "mm"],
          ["Status", germ > 70 ? "Vigorous" : "Dormant", ""],
        ],
        r1: germ / 100,
        r2: w / 100,
        curve: (x) => Math.exp(-Math.pow((x * 42 - 25) / 9, 2)),
        axes: ["Temp", "Germ %"],
        state: `${germ.toFixed(0)}% sprouted`,
        title: "Warmth & Moisture Window",
        body: "Cold soils stall enzymes while waterlogged soils starve oxygen.",
        sum: `Germ=${germ.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-lung-spirometer",
    title: "Vital Capacity Spirometer",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Human Biology",
    equation: "V_E = f_{breath} \\cdot V_{tidal}",
    summary: "Explore how exercise effort boosts breathing rate and tidal lung volume.",
    keyTakeaway: "Minute ventilation rises through both deeper breaths and faster frequency.",
    scene: "organ_flow",
    c1: ["Activity Level", 1, 10, 1, "MET", 4],
    c2: ["Lung Fitness", 0.7, 1.4, 0.05, "x", 1.0],
    calc: (act, fit) => {
      const tidal = (0.45 + act * 0.19) * fit;
      const bpm = 12 + act * 2.6;
      const ve = tidal * bpm;
      return {
        m: [
          ["Tidal Volume", tidal.toFixed(2), "L"],
          ["Breaths/min", bpm.toFixed(0), "bpm"],
          ["Ventilation", ve.toFixed(1), "L/min"],
          ["O2 Uptake", (ve * 0.048).toFixed(2), "L/m"],
        ],
        r1: ve / 85,
        r2: tidal / 3.2,
        curve: (x) => ((0.45 + x * 1.9) * (12 + x * 26)) / 85,
        axes: ["Effort", "L/min"],
        state: `VE=${ve.toFixed(1)} L/min`,
        title: "Exercise Ventilation",
        body: "Active muscle respiration drives steeper carbon dioxide clearance.",
        sum: `VE=${ve.toFixed(1)} L/m`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-reflex-reaction",
    title: "Ruler Drop Reflex Timer",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Nervous System",
    equation: "t = \\sqrt{2d/g} + t_{synapse}",
    summary: "Measure neural processing latency from sensory eye signal to motor finger catch.",
    keyTakeaway: "Alertness and distraction alter central neural processing delay.",
    scene: "organ_flow",
    c1: ["Nerve Speed", 40, 110, 5, "m/s", 75],
    c2: ["Distraction", 0, 100, 5, "%", 15],
    calc: (v, d) => {
      const tMs = 135 + (80 / v) * 25 + d * 1.8;
      const dropCm = 0.5 * 981 * Math.pow(tMs / 1000, 2);
      return {
        m: [
          ["Reaction Time", tMs.toFixed(0), "ms"],
          ["Ruler Drop", dropCm.toFixed(1), "cm"],
          ["Pathway", "1.4", "m"],
          ["Focus Score", (100 - d).toFixed(0), "%"],
        ],
        r1: tMs / 380,
        r2: (100 - d) / 100,
        curve: (x) => (135 + x * 180) / 380,
        axes: ["Distract", "Delay"],
        state: `${tMs.toFixed(0)} ms reflex`,
        title: "Neural Processing Cost",
        body: "Divided attention lengthens synaptic decision delay in the cortex.",
        sum: `t=${tMs.toFixed(0)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-skeleton-lever",
    title: "Biceps Hinge Lever",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Anatomy",
    equation: "F_{muscle} \\cdot r_m = W \\cdot r_L",
    summary: "Calculate biceps tendon tension needed to curl a dumbbell held in the hand.",
    keyTakeaway: "The forearm acts as a Class 3 lever favoring speed and range over force.",
    scene: "organ_flow",
    c1: ["Dumbbell Mass", 1, 20, 0.5, "kg", 6],
    c2: ["Arm Length", 25, 42, 1, "cm", 34],
    calc: (m, L) => {
      const fBiceps = (m * 9.81 * L) / 4.5;
      const ma = 4.5 / L;
      return {
        m: [
          ["Biceps Force", fBiceps.toFixed(0), "N"],
          ["Load Weight", (m * 9.81).toFixed(1), "N"],
          ["Mech Adv", ma.toFixed(2), ""],
          ["Joint Load", (fBiceps - m * 9.81).toFixed(0), "N"],
        ],
        r1: fBiceps / 1900,
        r2: L / 45,
        curve: (x) => (x * 20 * 9.81 * L) / (4.5 * 1900),
        axes: ["Mass", "Tension"],
        state: `Fb=${fBiceps.toFixed(0)} N`,
        title: "Class-3 Muscle Lever",
        body: "Short tendon insertion requires large muscle tension for fast hand swings.",
        sum: `Fb=${fBiceps.toFixed(0)}N`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-amylase-starch",
    title: "Saliva Amylase Digestion",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Digestion",
    equation: "Starch \\xrightarrow{Amylase} Maltose",
    summary:
      "Watch blue-black iodine color clear as salivary amylase breaks starch into sugar across temperatures.",
    keyTakeaway: "Human digestive enzymes work fastest near 37 °C and denature above 55 °C.",
    scene: "cell_enzyme",
    c1: ["Bath Temp", 10, 75, 1, "°C", 37],
    c2: ["Enzyme Drops", 1, 10, 1, "drops", 5],
    calc: (T, drops) => {
      const act = T > 60 ? 0.05 : Math.exp(-Math.pow((T - 37) / 14, 2));
      const rate = act * drops * 10;
      const clearMin = Math.max(0.5, 25 / Math.max(0.5, rate));
      return {
        m: [
          ["Activity", (act * 100).toFixed(0), "%"],
          ["Iodine Clear", clearMin.toFixed(1), "min"],
          ["Sugar Yield", rate.toFixed(1), "mg/m"],
          ["State", T > 55 ? "Denatured" : "Active", ""],
        ],
        r1: act,
        r2: drops / 10,
        curve: (x) => {
          const t = 10 + x * 65;
          return t > 60 ? 0.04 : Math.exp(-Math.pow((t - 37) / 14, 2));
        },
        axes: ["Temp °C", "Activity"],
        state: T > 55 ? "Enzyme denatured" : `${(act * 100).toFixed(0)}% active`,
        title: "Thermal Optimum",
        body: "Hydrogen bonds unravel past 55 °C, permanently disabling active sites.",
        sum: `Act=${(act * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-heart-pulse-exercise",
    title: "Recovery Heart Rate Monitor",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Circulation",
    equation: "CO = HR \\cdot SV",
    summary: "Track post-sprint heart rate recovery toward resting baseline.",
    keyTakeaway: "Physically conditioned hearts pump higher stroke volume and recover faster.",
    scene: "organ_flow",
    c1: ["Sprint Intensity", 1, 10, 1, "lv", 7],
    c2: ["Recovery Time", 0, 10, 0.5, "min", 2],
    calc: (lvl, t) => {
      const peak = 80 + lvl * 11;
      const hr = 68 + (peak - 68) * Math.exp(-0.38 * t);
      const co = (hr * 72) / 1000;
      return {
        m: [
          ["Heart Rate", hr.toFixed(0), "bpm"],
          ["Cardiac Out", co.toFixed(1), "L/min"],
          ["Peak Rate", peak.toFixed(0), "bpm"],
          ["Zone", hr > 140 ? "Anaerobic" : hr > 105 ? "Aerobic" : "Rest", ""],
        ],
        r1: hr / 200,
        r2: Math.exp(-0.38 * t),
        curve: (x) => (68 + (peak - 68) * Math.exp(-3.8 * x)) / 200,
        axes: ["Time", "BPM"],
        state: `${hr.toFixed(0)} bpm`,
        title: "Exponential Recovery",
        body: "Parasympathetic signals slow the pacemaker exponentially after exercise.",
        sum: `HR=${hr.toFixed(0)}bpm`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-predator-prey-pond",
    title: "Pond Tadpole & Heron Balance",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Ecology",
    equation: "N_t = rN - aNP",
    summary: "Test how algae food supply and heron predation shift frog pond population.",
    keyTakeaway: "Excess predators crash prey stocks, causing predator numbers to follow down.",
    scene: "genetics_eco",
    c1: ["Pond Algae", 20, 200, 10, "kg", 100],
    c2: ["Heron Count", 1, 20, 1, "birds", 6],
    calc: (alg, birds) => {
      const tadpoles = Math.max(0, alg * 4.5 - birds * 22);
      const balance = tadpoles / Math.max(1, birds);
      return {
        m: [
          ["Tadpoles", tadpoles.toFixed(0), "ind"],
          ["Herons", birds.toFixed(0), "birds"],
          ["Prey/Pred", balance.toFixed(1), ""],
          ["Health", tadpoles > 80 ? "Stable" : "Overgrazed", ""],
        ],
        r1: tadpoles / 850,
        r2: birds / 20,
        curve: (x) => Math.max(0, (alg * 4.5 - x * 20 * 22) / 850),
        axes: ["Herons", "Tadpoles"],
        state: `${tadpoles.toFixed(0)} tadpoles`,
        title: "Trophic Carrying Capacity",
        body: "Algae sets ceiling carrying capacity while predators regulate peak density.",
        sum: `Prey=${tadpoles.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-ear-decibel-cochlea",
    title: "Cochlea Hair Cell Stress",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Sensory Organs",
    equation: "Risk \\propto 10^{(dB-85)/10} \\cdot t",
    summary: "Examine safe listening durations across headphone decibel levels.",
    keyTakeaway:
      "Every +10 dB increase demands roughly 10x shorter exposure to protect hair cells.",
    scene: "organ_flow",
    c1: ["Sound Level", 50, 115, 1, "dB", 82],
    c2: ["Listening Time", 0.5, 8, 0.5, "hr", 2],
    calc: (db, hr) => {
      const safeHr = Math.min(24, 8 * Math.pow(2, (85 - db) / 3));
      const dose = (hr / safeHr) * 100;
      return {
        m: [
          ["Safe Limit", safeHr.toFixed(2), "hr"],
          ["Daily Dose", Math.min(999, dose).toFixed(0), "%"],
          ["Pressure", Math.pow(10, (db - 94) / 20).toFixed(2), "Pa"],
          ["Status", dose > 100 ? "Fatigue Risk" : "Safe", ""],
        ],
        r1: (db - 50) / 65,
        r2: Math.min(1, dose / 100),
        curve: (x) => Math.min(1, (8 * Math.pow(2, (85 - (50 + x * 65)) / 3)) / 24),
        axes: ["dB", "Safe Hr"],
        state: dose > 100 ? "Over daily noise dose" : "Within safe limit",
        title: "Cochlear Dose-Response",
        body: "Logarithmic decibels amplify stereocilia shear forces rapidly.",
        sum: `Dose=${dose.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-compost-decomposers",
    title: "Compost Decomposer Heat",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Microbiology",
    equation: "Rate \\propto C{:}N\\text{ ratio}",
    summary: "Optimize green nitrogen and brown carbon scraps to heat bacterial composters.",
    keyTakeaway: "A 30:1 carbon-to-nitrogen mix drives thermophilic decomposition.",
    scene: "genetics_eco",
    c1: ["Green Scraps", 10, 80, 5, "%", 35],
    c2: ["Aeration Turns", 0, 7, 1, "/wk", 3],
    calc: (g, aer) => {
      const cn = 60 - g * 0.65;
      const opt = Math.exp(-Math.pow((cn - 30) / 14, 2)) * (0.4 + 0.6 * (aer / 7));
      const temp = 22 + opt * 43;
      return {
        m: [
          ["Pile Temp", temp.toFixed(1), "°C"],
          ["C:N Ratio", cn.toFixed(0) + ":1", ""],
          ["Decay Speed", (opt * 100).toFixed(0), "%"],
          ["Phase", temp > 48 ? "Thermophilic" : "Mesophilic", ""],
        ],
        r1: (temp - 20) / 50,
        r2: opt,
        curve: (x) => Math.exp(-Math.pow((60 - x * 60 - 30) / 14, 2)),
        axes: ["Greens", "Activity"],
        state: `Temp=${temp.toFixed(1)}°C`,
        title: "Microbial Thermogenesis",
        body: "Aerobic bacteria release respiratory heat as they digest balanced C:N.",
        sum: `T=${temp.toFixed(1)}°C`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-soil-water-retention",
    title: "Soil Porosity & Drainage",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Ecology",
    equation: "Retention = f(Clay, Sand)",
    summary: "Measure water draining vs held inside sandy, loamy, and clay soils.",
    keyTakeaway: "Loam balances aeration drainage with moisture retention for roots.",
    scene: "genetics_eco",
    c1: ["Clay Fraction", 5, 85, 5, "%", 30],
    c2: ["Rainfall Input", 20, 120, 5, "mL", 60],
    calc: (clay, rain) => {
      const held = rain * Math.min(0.9, 0.18 + clay * 0.0085);
      const drained = rain - held;
      return {
        m: [
          ["Water Held", held.toFixed(1), "mL"],
          ["Drained", drained.toFixed(1), "mL"],
          ["Pore Air", Math.max(5, 55 - clay * 0.55).toFixed(0), "%"],
          ["Soil Class", clay > 55 ? "Clay" : clay < 20 ? "Sand" : "Loam", ""],
        ],
        r1: held / 120,
        r2: drained / 120,
        curve: (x) => 0.18 + x * 0.72,
        axes: ["Clay %", "Held"],
        state: `Held ${held.toFixed(0)} mL`,
        title: "Capillary Pore Holding",
        body: "Fine clay particles trap water tightly, whereas coarse sand drains rapidly.",
        sum: `Held=${held.toFixed(0)}mL`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-bird-beak-adaptation",
    title: "Finch Beak Seed Selection",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Adaptation",
    equation: "Survival \\propto \\text{Match}(Beak, Seed)",
    summary: "See how drought shifting soft seeds to hard nuts selects deeper finch beaks.",
    keyTakeaway: "Natural selection shifts trait averages when food hardness changes.",
    scene: "genetics_eco",
    c1: ["Seed Hardness", 1, 10, 1, "lv", 6],
    c2: ["Generations", 1, 20, 1, "gen", 8],
    calc: (hard, gen) => {
      const target = 6 + hard * 0.9;
      const depth = 9 + (target - 9) * (1 - Math.exp(-0.2 * gen));
      return {
        m: [
          ["Mean Beak", depth.toFixed(1), "mm"],
          ["Target Size", target.toFixed(1), "mm"],
          ["Crack Rate", Math.min(98, 100 - Math.abs(target - depth) * 14).toFixed(0), "%"],
          ["Trend", target > 9 ? "Deeper" : "Slender", ""],
        ],
        r1: depth / 16,
        r2: gen / 20,
        curve: (x) => (9 + (target - 9) * (1 - Math.exp(-4 * x))) / 16,
        axes: ["Gen", "Beak mm"],
        state: `Beak=${depth.toFixed(1)} mm`,
        title: "Directional Selection",
        body: "Harder seeds favor deep-beaked survivors passing on sturdy alleles.",
        sum: `Beak=${depth.toFixed(1)}mm`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-skin-sweat-cooling",
    title: "Sweat Evaporation Thermoregulation",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Homeostasis",
    equation: "Q_{cool} \\propto \\dot{m}_{sweat}(1 - RH)",
    summary: "Examine how high humidity blocks evaporative sweat cooling during fever or running.",
    keyTakeaway: "Dry air maximizes latent heat removal from skin; humid air slows cooling.",
    scene: "organ_flow",
    c1: ["Humidity (RH)", 15, 98, 2, "%", 45],
    c2: ["Exercise Heat", 100, 600, 20, "W", 300],
    calc: (rh, heat) => {
      const cool = (1 - rh / 105) * 480;
      const core = 37 + Math.max(0, (heat - cool) * 0.008);
      return {
        m: [
          ["Core Temp", core.toFixed(2), "°C"],
          ["Sweat Cool", cool.toFixed(0), "W"],
          ["Heat Strain", core > 38.5 ? "High" : "Normal", ""],
          ["Evap Eff", (100 - rh).toFixed(0), "%"],
        ],
        r1: cool / 500,
        r2: (core - 36.5) / 4,
        curve: (x) => (1 - x) * 0.95,
        axes: ["Humidity", "Cooling"],
        state: `Core ${core.toFixed(1)}°C`,
        title: "Humidity & Heat Stress",
        body: "Near 100% humidity, sweat drips rather than evaporating latent heat.",
        sum: `Core=${core.toFixed(1)}°C`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-cell-sa-volume-ratio",
    title: "Cell Surface-Area-to-Volume",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Cell Geometry",
    equation: "SA/V = 6/L",
    summary: "Compare why tiny cells diffuse nutrients faster per unit volume than giant cubes.",
    keyTakeaway: "As cell size doubles, volume grows 8x while surface area grows only 4x.",
    scene: "cell_enzyme",
    c1: ["Cell Width L", 1, 10, 0.5, "mm", 2],
    c2: ["Dye Time", 1, 20, 1, "min", 10],
    calc: (L, t) => {
      const ratio = 6 / L;
      const pen = Math.min(100, ((Math.sqrt(t) * 0.85) / (L / 2)) * 100);
      return {
        m: [
          ["SA : Vol", ratio.toFixed(2), ":1"],
          ["Surface Area", (6 * L * L).toFixed(0), "mm²"],
          ["Volume", Math.pow(L, 3).toFixed(0), "mm³"],
          ["Dyed Core", pen.toFixed(0), "%"],
        ],
        r1: Math.min(1, ratio / 6),
        r2: pen / 100,
        curve: (x) => 1 / (1 + x * 9),
        axes: ["Width L", "SA/V"],
        state: `SA/V = ${ratio.toFixed(2)}`,
        title: "Why Cells Divide Small",
        body: "Small cells retain high membrane area per cytoplasm volume for fast transport.",
        sum: `SA/V=${ratio.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-mold-bread-growth",
    title: "Rhizopus Mold Colony Spread",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Fungi",
    equation: "A(t) = A_0 e^{kt}",
    summary: "Monitor bread mold area growth across refrigerator vs warm pantry storage.",
    keyTakeaway: "Chilling food slows fungal spore germination and enzyme metabolism.",
    scene: "genetics_eco",
    c1: ["Storage Temp", 4, 35, 1, "°C", 24],
    c2: ["Days Elapsed", 1, 10, 0.5, "d", 5],
    calc: (T, d) => {
      const k = 0.04 + Math.max(0, (T - 4) * 0.015);
      const area = Math.min(100, 1.5 * Math.exp(k * d));
      return {
        m: [
          ["Mold Cover", area.toFixed(1), "%"],
          ["Growth k", k.toFixed(3), "/d"],
          ["Hyphae", area > 50 ? "Dense" : "Spreading", ""],
          ["Shelf Life", Math.max(1, 2.5 / k).toFixed(0), "d"],
        ],
        r1: area / 100,
        r2: T / 35,
        curve: (x) => Math.min(1, 0.015 * Math.exp(k * x * 10)),
        axes: ["Days", "Area %"],
        state: `${area.toFixed(1)}% covered`,
        title: "Cold Chain Preservation",
        body: "Warm, humid rooms accelerate fungal exponential hyphal spread.",
        sum: `Area=${area.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-vaccine-herd-barrier",
    title: "Herd Immunity Firewall",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Immunology",
    equation: "R_{eff} = R_0 (1 - p)",
    summary: "See how community vaccination percentage halts chain transmission of a virus.",
    keyTakeaway: "Once R_eff drops below 1.0, outbreaks shrink instead of multiplying.",
    scene: "genetics_eco",
    c1: ["Vaccinated %", 0, 95, 5, "%", 70],
    c2: ["Contagious R0", 1.5, 8.0, 0.5, "R0", 4.0],
    calc: (vac, r0) => {
      const reff = r0 * (1 - vac / 100);
      const thresh = (1 - 1 / r0) * 100;
      return {
        m: [
          ["R_eff", reff.toFixed(2), ""],
          ["Herd Goal", thresh.toFixed(0), "%"],
          ["Status", reff < 1 ? "Contained" : "Spreading", ""],
          ["Protected", vac.toFixed(0), "%"],
        ],
        r1: Math.min(1, reff / 5),
        r2: vac / 100,
        curve: (x) => Math.min(1, (r0 * (1 - x)) / 6),
        axes: ["Vacc %", "R_eff"],
        state: reff < 1 ? "Outbreak halted" : `R_eff=${reff.toFixed(2)}`,
        title: "Transmission Threshold",
        body: "Immune hosts break infection bridges shielding vulnerable neighbors.",
        sum: `Reff=${reff.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-root-gravitropism",
    title: "Auxin Root Bending Curve",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Hormones",
    equation: "\\theta(t) = 90^\\circ(1 - e^{-kt})",
    summary:
      "Track how auxin redistributes on a tilted seedling, curling roots down and shoots up.",
    keyTakeaway: "High auxin slows bottom root cells while stimulating bottom stem cells.",
    scene: "cell_enzyme",
    c1: ["Auxin Level", 10, 100, 5, "%", 65],
    c2: ["Hours Tilted", 1, 24, 1, "hr", 8],
    calc: (aux, hr) => {
      const k = 0.0022 * aux;
      const deg = 90 * (1 - Math.exp(-k * hr));
      return {
        m: [
          ["Root Bend", deg.toFixed(1), "°"],
          ["Shoot Bend", (deg * 0.92).toFixed(1), "°"],
          ["Lower Auxin", (50 + aux * 0.35).toFixed(0), "%"],
          ["Response", deg > 70 ? "Aligned" : "Curving", ""],
        ],
        r1: deg / 90,
        r2: aux / 100,
        ang: deg,
        curve: (x) => 1 - Math.exp(-k * x * 24),
        axes: ["Hours", "Bend °"],
        state: `Bent ${deg.toFixed(0)}°`,
        title: "Differential Elongation",
        body: "Statoliths trigger sideways auxin pooling along the lower side.",
        sum: `Bend=${deg.toFixed(0)}°`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-bone-mineral-density",
    title: "Bone Calcium vs Vinegar Test",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Skeletal System",
    equation: "Stiffness \\propto Mineral\\%",
    summary: "Compare flexible demineralized collagen bone against rigid calcium-rich bone.",
    keyTakeaway:
      "Calcium minerals provide stiffness while collagen provides shock-resistant toughness.",
    scene: "organ_flow",
    c1: ["Mineral %", 10, 75, 5, "%", 65],
    c2: ["Bending Load", 10, 100, 5, "N", 45],
    calc: (min, load) => {
      const flex = (load / Math.max(12, min)) * 18;
      return {
        m: [
          ["Bend Angle", Math.min(60, flex).toFixed(1), "°"],
          ["Collagen %", (100 - min).toFixed(0), "%"],
          ["Strength", (min * 1.4).toFixed(0), "MPa"],
          ["Feel", min < 30 ? "Rubbery" : "Rigid", ""],
        ],
        r1: min / 80,
        r2: Math.min(1, flex / 60),
        ang: Math.min(45, flex),
        curve: (x) => 1 / (0.2 + x),
        axes: ["Mineral", "Flex"],
        state: min < 30 ? "Rubbery collagen" : "Strong mineralized bone",
        title: "Composite Bone Matrix",
        body: "Acid strips calcium phosphate, leaving bendable protein fibers behind.",
        sum: `Flex=${flex.toFixed(1)}°`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ms-aquatic-eutrophication",
    title: "Fertilizer Runoff Algal Bloom",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Water Ecology",
    equation: "DO \\downarrow\\;\\text{as }BOD \\uparrow",
    summary: "Watch nitrate runoff trigger algal overgrowth and drop dissolved oxygen for fish.",
    keyTakeaway: "Decomposing dead algae consumes dissolved oxygen, creating hypoxic dead zones.",
    scene: "genetics_eco",
    c1: ["Nitrate Runoff", 0, 50, 2, "ppm", 18],
    c2: ["Water Temp", 10, 32, 1, "°C", 22],
    calc: (n, T) => {
      const algae = Math.min(100, n * 2.1);
      const DO = Math.max(0.8, 12.2 - T * 0.16 - n * 0.14);
      return {
        m: [
          ["Dissolved O2", DO.toFixed(1), "mg/L"],
          ["Algae Bloom", algae.toFixed(0), "%"],
          ["Fish Habitat", DO > 5 ? "Healthy" : "Hypoxic", ""],
          ["Clarity", (100 - algae * 0.8).toFixed(0), "%"],
        ],
        r1: DO / 12,
        r2: algae / 100,
        curve: (x) => Math.max(0.05, (12.2 - T * 0.16 - x * 7) / 12),
        axes: ["Nitrate", "O2 mg/L"],
        state: `DO=${DO.toFixed(1)} mg/L`,
        title: "Eutrophication Cascade",
        body: "Decomposer bacteria multiply after blooms die, suffocating aquatic fauna.",
        sum: `DO=${DO.toFixed(1)}`,
      };
    },
  }),

  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "bio-hs-mitosis-index",
    title: "Onion Root Mitotic Index",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Cell Division",
    equation: "MI = \\frac{Dividing}{Total} \\times 100\\%",
    summary: "Count cells across interphase, prophase, metaphase, anaphase, and telophase stages.",
    keyTakeaway: "Cells spend most of the cycle in interphase preparing DNA before mitosis.",
    scene: "cell_enzyme",
    c1: ["Auxin Boost", 0, 100, 5, "%", 40],
    c2: ["Sample Cells", 50, 300, 25, "cells", 150],
    calc: (boost, tot) => {
      const mi = 8 + boost * 0.24;
      const div = Math.round((mi / 100) * tot);
      return {
        m: [
          ["Mitotic Index", mi.toFixed(1), "%"],
          ["Dividing", `${div}`, "cells"],
          ["Interphase", `${tot - div}`, "cells"],
          ["Metaphase Est", Math.round(div * 0.22).toString(), "cells"],
        ],
        r1: mi / 35,
        r2: tot / 300,
        curve: (x) => (8 + x * 24) / 35,
        axes: ["Boost", "MI %"],
        state: `MI = ${mi.toFixed(1)}%`,
        title: "Cell Cycle Proportion",
        body: "Rapidly growing meristem tips exhibit elevated mitotic indices.",
        sum: `MI=${mi.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-abo-blood-cross",
    title: "ABO & Rh Blood Typing Cross",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Genetics",
    equation: "I^A, I^B \\text{ codominant over } i",
    summary: "Predict offspring ABO group probabilities and agglutination compatibility.",
    keyTakeaway: "Multiple alleles and codominance let AB parents carry both antigens.",
    scene: "genetics_eco",
    c1: ["Parent 1 Type", 1, 4, 1, "code", 2],
    c2: ["Parent 2 Type", 1, 4, 1, "code", 3],
    mode: ["Heterozygous", "Homozygous"],
    calc: (p1, p2, _, m) => {
      const names = ["O", "A", "B", "AB"];
      const g1 = names[p1 - 1],
        g2 = names[p2 - 1];
      const oProb =
        g1 === "O" && g2 === "O" ? 100 : m === "b" || g1 === "AB" || g2 === "AB" ? 0 : 25;
      return {
        m: [
          ["Parent Cross", `${g1} x ${g2}`, ""],
          ["P(Type O)", `${oProb}%`, ""],
          [
            "P(Type AB)",
            g1 === "AB" || g2 === "AB"
              ? "25-50%"
              : g1 !== "O" && g2 !== "O" && g1 !== g2
                ? "25%"
                : "0%",
            "",
          ],
          ["Codominance", "IA & IB", ""],
        ],
        r1: p1 / 4,
        r2: p2 / 4,
        curve: (x) => x * 0.5 + 0.25,
        axes: ["Cross", "Variety"],
        state: `Cross ${g1} x ${g2}`,
        title: "Codominant Inheritance",
        body: "Heterozygous IA i x IB i parents can yield all four blood phenotypes.",
        sum: `${g1}x${g2}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-xylem-potometer",
    title: "Potometer Transpiration Pull",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Plant Physiology",
    equation: "J_{transp} \\propto \\text{VPD} \\cdot Wind",
    summary: "Track meniscus speed in a capillary potometer as wind and humidity change.",
    keyTakeaway: "Dry air and breeze thin the boundary layer, speeding xylem cohesion pull.",
    scene: "cell_enzyme",
    c1: ["Fan Speed", 0, 10, 0.5, "m/s", 3.5],
    c2: ["Humidity", 20, 95, 5, "%", 50],
    calc: (wind, rh) => {
      const pull = (1 - rh / 105) * (1.2 + wind * 0.65);
      return {
        m: [
          ["Meniscus Move", pull.toFixed(2), "mm/m"],
          ["Water Loss", (pull * 0.42).toFixed(2), "mL/h"],
          ["Stomata", rh < 30 ? "Closing" : "Open", ""],
          ["Tension", (pull * 0.18).toFixed(2), "MPa"],
        ],
        r1: Math.min(1, pull / 7),
        r2: wind / 10,
        curve: (x) => ((1 - rh / 105) * (1.2 + x * 6.5)) / 7,
        axes: ["Wind", "Pull"],
        state: `${pull.toFixed(2)} mm/min`,
        title: "Cohesion-Tension Stream",
        body: "Evaporation at mesophyll walls pulls unbroken water columns upward.",
        sum: `Rate=${pull.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-nephron-filtration",
    title: "Glomerular Filtration (GFR)",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Excretion",
    equation: "NFP = P_{GC} - (P_{BC} + \\pi_{GC})",
    summary:
      "Compute net filtration pressure across the Bowman capsule under blood pressure shifts.",
    keyTakeaway: "Afferent arteriole pressure must exceed capsular and oncotic resistance.",
    scene: "organ_flow",
    c1: ["Capillary P_GC", 35, 75, 1, "mmHg", 55],
    c2: ["Plasma Oncotic", 20, 38, 1, "mmHg", 30],
    calc: (pgc, onc) => {
      const nfp = Math.max(0, pgc - 15 - onc);
      const gfr = nfp * 12.5;
      return {
        m: [
          ["Net Pressure", nfp.toFixed(0), "mmHg"],
          ["GFR", gfr.toFixed(0), "mL/min"],
          ["Capsular P", "15", "mmHg"],
          ["Status", gfr < 60 ? "Low GFR" : "Normal", ""],
        ],
        r1: Math.min(1, gfr / 220),
        r2: nfp / 30,
        curve: (x) => Math.max(0, (35 + x * 40 - 15 - onc) / 30),
        axes: ["P_GC", "GFR"],
        state: `GFR=${gfr.toFixed(0)} mL/min`,
        title: "Starling Filtration Balance",
        body: "Blood proteins pull water back, stabilizing filtrate rate.",
        sum: `NFP=${nfp.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-insulin-glucose-loop",
    title: "Blood Glucose Homeostasis",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Endocrine",
    equation: "G_{blood} \\to \\text{Pancreas }\\beta / \\alpha",
    summary: "Simulate post-meal blood sugar spikes and insulin uptake back to 90 mg/dL.",
    keyTakeaway: "Negative feedback switches between insulin storage and glucagon release.",
    scene: "organ_flow",
    c1: ["Meal Carbs", 10, 120, 5, "g", 65],
    c2: ["Insulin Sensitivity", 20, 100, 5, "%", 85],
    calc: (carbs, sens) => {
      const peak = 90 + carbs * (1.2 - sens * 0.0045);
      const twoHr = 90 + Math.max(0, (peak - 90) * (1 - sens / 115));
      return {
        m: [
          ["Peak Glucose", peak.toFixed(0), "mg/dL"],
          ["2-Hr Glucose", twoHr.toFixed(0), "mg/dL"],
          ["Insulin Pulse", (carbs * 0.6).toFixed(0), "uU/mL"],
          ["Control", twoHr < 140 ? "Normal" : "Impaired", ""],
        ],
        r1: (peak - 70) / 170,
        r2: sens / 100,
        curve: (x) =>
          (90 + (peak - 90) * Math.sin(Math.min(Math.PI, x * Math.PI)) * (1 - x * 0.3)) / 240,
        axes: ["Time", "Glucose"],
        state: `Peak ${peak.toFixed(0)} mg/dL`,
        title: "Hormonal Negative Feedback",
        body: "Beta cells secrete insulin so muscle and liver cells open GLUT4 channels.",
        sum: `2h=${twoHr.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-pedigree-sex-linked",
    title: "X-Linked Carrier Pedigree",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Human Genetics",
    equation: "P(X^a Y) = 0.5 \\text{ from Carrier}",
    summary: "Model X-linked recessive trait inheritance probabilities for sons and daughters.",
    keyTakeaway: "Fathers pass Y chromosomes to sons, so mothers determine sons X-linked traits.",
    scene: "genetics_eco",
    c1: ["Mother Carrier %", 0, 100, 50, "%", 50],
    c2: ["Father Affected", 0, 1, 1, "flag", 0],
    calc: (mom, dad) => {
      const mProb = mom / 100;
      const sonAff = mProb * 50;
      const dauAff = dad === 1 ? mProb * 50 : 0;
      const dauCar = dad === 1 ? (1 - mProb) * 100 + mProb * 50 : mProb * 50;
      return {
        m: [
          ["Son Affected", sonAff.toFixed(0), "%"],
          ["Daughter Aff", dauAff.toFixed(0), "%"],
          ["Dau Carrier", dauCar.toFixed(0), "%"],
          ["Rule", "No Male-Male", ""],
        ],
        r1: sonAff / 100,
        r2: dauCar / 100,
        curve: (x) => x * 0.5,
        axes: ["Mom Risk", "Son %"],
        state: `Son risk ${sonAff.toFixed(0)}%`,
        title: "Hemizygous Male Inheritance",
        body: "Males carry only one X chromosome, unmasking recessive alleles.",
        sum: `Son=${sonAff.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-antibiotic-kirby-bauer",
    title: "Kirby-Bauer Inhibition Zone",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Microbiology",
    equation: "D_{halo} \\propto \\ln(Dose / MIC)",
    summary: "Measure clear bacterial inhibition ring around antibiotic paper discs.",
    keyTakeaway:
      "Sensitive strains form wide clear halos while resistant colonies grow close to the disc.",
    scene: "cell_enzyme",
    c1: ["Disc Dose", 5, 60, 5, "ug", 30],
    c2: ["Resistance MIC", 2, 30, 2, "ug", 6],
    calc: (dose, mic) => {
      const ratio = dose / mic;
      const zone = Math.max(6, 12 + 8.5 * Math.log(Math.max(1, ratio)));
      return {
        m: [
          ["Zone Diameter", zone.toFixed(1), "mm"],
          ["Dose / MIC", ratio.toFixed(1), "x"],
          [
            "Susceptibility",
            zone > 20 ? "Sensitive" : zone > 14 ? "Intermediate" : "Resistant",
            "",
          ],
          ["Disc Core", "6.0", "mm"],
        ],
        r1: Math.min(1, zone / 40),
        r2: mic / 30,
        curve: (x) => Math.min(1, (12 + 8.5 * Math.log(Math.max(1, (5 + x * 55) / mic))) / 40),
        axes: ["Dose", "Zone"],
        state: `Halo = ${zone.toFixed(1)} mm`,
        title: "Agar Diffusion Sensitivity",
        body: "Antibiotic concentration drops radially; growth stops where conc exceeds MIC.",
        sum: `Halo=${zone.toFixed(1)}mm`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-yeast-anaerobic-co2",
    title: "Yeast Fermentation Respirometer",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Cellular Respiration",
    equation: "C_6H_{12}O_6 \\to 2C_2H_5OH + 2CO_2",
    summary: "Measure anaerobic CO2 gas evolution from baker yeast across glucose levels.",
    keyTakeaway: "Without oxygen, yeast ferments sugar cleanly into ethanol and CO2 gas.",
    scene: "cell_enzyme",
    c1: ["Glucose %", 0.5, 10, 0.5, "%", 4],
    c2: ["Warmth", 15, 45, 1, "°C", 32],
    calc: (glu, T) => {
      const tFac = Math.exp(-Math.pow((T - 35) / 10, 2));
      const ml = (glu / (glu + 2.2)) * 28 * tFac;
      return {
        m: [
          ["CO2 Rate", ml.toFixed(1), "mL/10m"],
          ["Ethanol Gain", (ml * 0.045).toFixed(2), "%"],
          ["ATP/Glucose", "2", "ATP"],
          ["Thermal", (tFac * 100).toFixed(0), "%"],
        ],
        r1: ml / 26,
        r2: tFac,
        curve: (x) => ((x * 10) / (x * 10 + 2.2)) * tFac,
        axes: ["Glucose", "CO2"],
        state: `${ml.toFixed(1)} mL CO2`,
        title: "Glycolysis Fermentation",
        body: "Fermentation recycles NAD+ anaerobically at lower ATP yield than aerobic.",
        sum: `CO2=${ml.toFixed(1)}mL`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-trophic-pyramid-energy",
    title: "Ecological 10% Energy Pyramid",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Ecosystems",
    equation: "E_n = E_1 \\cdot \\eta^{n-1}",
    summary: "Compare total biomass and energy remaining at top carnivores vs primary producers.",
    keyTakeaway: "Roughly 90% of energy dissipates as metabolic heat at every trophic transfer.",
    scene: "genetics_eco",
    c1: ["Producer NPP", 1000, 20000, 500, "kcal", 10000],
    c2: ["Transfer Eff", 5, 20, 1, "%", 10],
    calc: (e1, eff) => {
      const r = eff / 100;
      const e2 = e1 * r,
        e3 = e2 * r,
        e4 = e3 * r;
      return {
        m: [
          ["Herbivores", e2.toFixed(0), "kcal"],
          ["2° Carnivore", e3.toFixed(1), "kcal"],
          ["Apex Level", e4.toFixed(2), "kcal"],
          ["Max Levels", e4 > 5 ? "4-5" : "3", ""],
        ],
        r1: Math.min(1, e3 / 500),
        r2: eff / 20,
        curve: (x) => Math.pow(r, x * 3),
        axes: ["Level", "Energy"],
        state: `Apex=${e4.toFixed(1)} kcal`,
        title: "Second Law Food Chains",
        body: "Low transfer efficiency limits viable food chains to four or five steps.",
        sum: `Apex=${e4.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-eye-lens-accommodation",
    title: "Ciliary Accommodation & Presbyopia",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Sensory Biology",
    equation: "P_{eye} = \\frac{1}{d_o} + \\frac{1}{d_i}",
    summary:
      "Adjust reading distance and observe lens optical power needed to focus sharply on the retina.",
    keyTakeaway: "Ciliary muscles thicken the crystalline lens for close objects.",
    scene: "organ_flow",
    c1: ["Object Dist", 10, 200, 5, "cm", 25],
    c2: ["Age Flex", 15, 75, 5, "yr", 25],
    calc: (dCm, age) => {
      const reqP = 58.8 + 100 / dCm;
      const maxP = 58.8 + Math.max(1, 14 - age * 0.21);
      const blur = Math.max(0, reqP - maxP);
      return {
        m: [
          ["Needed Power", reqP.toFixed(1), "D"],
          ["Max Lens P", maxP.toFixed(1), "D"],
          ["Blur Gap", blur.toFixed(1), "D"],
          ["Sharp?", blur < 0.2 ? "In Focus" : "Needs +Lens", ""],
        ],
        r1: Math.min(1, (reqP - 58) / 12),
        r2: Math.min(1, maxP / 72),
        curve: (x) => Math.min(1, 100 / (10 + x * 190) / 10),
        axes: ["Distance", "Diopters"],
        state: blur < 0.2 ? "Sharp retinal image" : "Hyperopic blur",
        title: "Ciliary Lens Bulging",
        body: "Stiffening lenses with age increase the near point, requiring reading glasses.",
        sum: `P=${reqP.toFixed(1)}D`,
      };
    },
  }),
];
