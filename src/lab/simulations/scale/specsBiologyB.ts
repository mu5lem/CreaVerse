import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const BIOLOGY_SCALE_B: ScaleLabSpec[] = [
  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "bio-hs-quadrat-density",
    title: "Field Quadrat Biodiversity",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Field Ecology",
    equation: "D = 1 - \\sum (n_i / N)^2",
    summary:
      "Estimate Simpson biodiversity index and total meadow species abundance from sample quadrats.",
    keyTakeaway: "Evenness across species boosts Simpson diversity alongside species count.",
    scene: "genetics_eco",
    c1: ["Dominant Share", 20, 95, 5, "%", 45],
    c2: ["Quadrats Counted", 4, 25, 1, "plots", 10],
    calc: (dom, q) => {
      const p1 = dom / 100;
      const pOther = (1 - p1) / 3;
      const D = 1 - (p1 * p1 + 3 * pOther * pOther);
      const err = 24 / Math.sqrt(q);
      return {
        m: [
          ["Simpson D", D.toFixed(3), ""],
          ["Est Margin", "±" + err.toFixed(1), "%"],
          ["Evenness", ((D / 0.75) * 100).toFixed(0), "%"],
          ["Diversity", D > 0.6 ? "High" : "Skewed", ""],
        ],
        r1: D / 0.8,
        r2: q / 25,
        curve: (x) => {
          const p = 0.2 + x * 0.75;
          return 1 - (p * p + 3 * Math.pow((1 - p) / 3, 2));
        },
        axes: ["Dominance", "Simpson D"],
        state: `Simpson D=${D.toFixed(2)}`,
        title: "Evenness & Richness",
        body: "When one invasive species dominates, biodiversity index collapses.",
        sum: `D=${D.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-dialysis-visking",
    title: "Visking Dialysis Tube Diffusion",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Membranes",
    equation: "J = -D \\frac{dC}{dx}",
    summary: "Test glucose and iodine pore size selectivity across a semi-permeable membrane.",
    keyTakeaway:
      "Small glucose and iodine molecules diffuse through pores while bulky starch stays trapped.",
    scene: "cell_enzyme",
    c1: ["Internal Glucose", 1, 20, 1, "%", 10],
    c2: ["Bath Temp", 10, 50, 2, "°C", 25],
    calc: (glu, T) => {
      const flux = glu * 0.14 * (1 + (T - 20) * 0.025);
      return {
        m: [
          ["Glucose Flux", flux.toFixed(2), "mg/m"],
          ["Starch Leak", "0.00", "mg/m"],
          ["Pore Limit", "14", "kDa"],
          ["Warm Boost", ((1 + (T - 20) * 0.025) * 100).toFixed(0), "%"],
        ],
        r1: Math.min(1, flux / 4.5),
        r2: T / 50,
        curve: (x) => (x * 20 * 0.14) / 4.5,
        axes: ["Glucose %", "Flux"],
        state: `${flux.toFixed(2)} mg/min`,
        title: "Fick Molecular Sieving",
        body: "Higher thermal energy and steeper concentration gradients speed solute diffusion.",
        sum: `Flux=${flux.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-alveoli-gas-exchange",
    title: "Alveolar Oxygen Diffusion Gradient",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Respiration",
    equation: "\\dot{V} = \\frac{A \\cdot D \\cdot \\Delta P}{T}",
    summary: "Explore how surface area, wall thickness, and altitude PO2 affect blood oxygenation.",
    keyTakeaway:
      "Thin single-cell alveolar walls maximize Fick diffusion into pulmonary capillaries.",
    scene: "organ_flow",
    c1: ["Alveolar PO2", 45, 160, 5, "mmHg", 104],
    c2: ["Wall Thick", 0.5, 4.0, 0.2, "um", 0.7],
    calc: (po2, th) => {
      const flux = ((po2 - 40) * 0.85) / th;
      const sat = Math.min(
        99.5,
        (100 * Math.pow(po2, 2.7)) / (Math.pow(27, 2.7) + Math.pow(po2, 2.7)),
      );
      return {
        m: [
          ["O2 Diffusion", Math.max(0, flux).toFixed(1), "rel"],
          ["Hb Sat %", sat.toFixed(1), "%"],
          ["Delta P", Math.max(0, po2 - 40).toFixed(0), "mmHg"],
          ["Status", sat > 92 ? "Well O2" : "Hypoxic", ""],
        ],
        r1: sat / 100,
        r2: Math.min(1, flux / 110),
        curve: (x) => {
          const p = 20 + x * 120;
          return Math.pow(p, 2.7) / (Math.pow(27, 2.7) + Math.pow(p, 2.7));
        },
        axes: ["PO2", "Hb %"],
        state: `SpO2 = ${sat.toFixed(1)}%`,
        title: "Sigmoidal Hemoglobin Load",
        body: "Cooperative binding keeps hemoglobin >90% loaded down to moderate altitude.",
        sum: `SpO2=${sat.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-leaf-palisade-light",
    title: "Sun vs Shade Leaf Anatomy",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Plant Histology",
    equation: "A_{net} = A_{max}(1 - e^{-kI}) - R",
    summary:
      "Compare CO2 assimilation and light compensation point in thin shade vs thick sun leaves.",
    keyTakeaway:
      "Shade leaves minimize dark respiration so they gain net sugar in dim understories.",
    scene: "cell_enzyme",
    c1: ["PPFD Light", 20, 1500, 30, "umol", 600],
    c2: ["Palisade Layers", 1, 3, 1, "layers", 2],
    calc: (ppfd, lay) => {
      const amax = 10 + lay * 8;
      const resp = 0.8 + lay * 0.65;
      const net = amax * (1 - Math.exp(-0.0024 * ppfd)) - resp;
      return {
        m: [
          ["Net CO2 Fix", net.toFixed(1), "umol/m2s"],
          ["Dark Resp", resp.toFixed(1), "umol/m2s"],
          ["A_max", amax.toFixed(0), "umol"],
          ["State", net > 0 ? "Net Sugar+" : "Below Comp", ""],
        ],
        r1: Math.max(0, net / 32),
        r2: ppfd / 1500,
        curve: (x) => Math.max(0, (amax * (1 - Math.exp(-0.0024 * x * 1500)) - resp) / 32),
        axes: ["PPFD", "Net CO2"],
        state: `Net=${net.toFixed(1)}`,
        title: "Light Compensation Tradeoff",
        body: "Extra palisade chloroplasts raise high-light capacity but cost respiratory upkeep.",
        sum: `Net=${net.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-nitrogen-cycle-nitrification",
    title: "Soil Nitrification & Root Uptake",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Biogeochemistry",
    equation: "NH_4^+ \\to NO_2^- \\to NO_3^-",
    summary:
      "Model how Nitrosomonas and Nitrobacter convert ammonia fertilizer into absorbable nitrates.",
    keyTakeaway:
      "Aerated neutral soil drives nitrification, whereas waterlogging triggers denitrification loss.",
    scene: "genetics_eco",
    c1: ["Soil O2 %", 5, 100, 5, "%", 75],
    c2: ["Soil pH", 4.5, 8.5, 0.2, "pH", 6.8],
    calc: (o2, ph) => {
      const phFac = Math.exp(-Math.pow((ph - 7.0) / 1.4, 2));
      const nit = (o2 / 100) * phFac * 92;
      return {
        m: [
          ["Nitrate Yield", nit.toFixed(0), "kg/ha"],
          ["Nitrifiers", (phFac * 100).toFixed(0), "%"],
          ["N2 Gas Loss", ((100 - o2) * 0.45).toFixed(0), "%"],
          ["Fertility", nit > 55 ? "Optimal" : "Stalled", ""],
        ],
        r1: nit / 95,
        r2: phFac,
        curve: (x) => Math.exp(-Math.pow((4.5 + x * 4 - 7.0) / 1.4, 2)),
        axes: ["Soil pH", "Activity"],
        state: `Nitrate=${nit.toFixed(0)}`,
        title: "Microbial Nitrogen Oxidation",
        body: "Obligate aerobes stall in acidic or anoxic flooded soils.",
        sum: `NO3=${nit.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-mendel-dihybrid-9331",
    title: "Dihybrid 9:3:3:1 Linkage Deviation",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Classical Genetics",
    equation: "RF = \\frac{\\text{Recombinants}}{Total} \\times 100\\%",
    summary:
      "Adjust chromosomal map distance to see F2 phenotypes shift from independent 9:3:3:1 to linked.",
    keyTakeaway: "Genes close together on the same chromosome fail to assort independently.",
    scene: "genetics_eco",
    c1: ["Map Distance", 2, 50, 2, "cM", 50],
    c2: ["Progeny Count", 160, 1600, 160, "n", 800],
    calc: (cm, n) => {
      const rf = cm / 100;
      const doubleDom = Math.round(n * (0.5 + 0.0625 * (rf * 2)));
      const rec = Math.round(n * (0.0625 * (rf * 2)));
      return {
        m: [
          ["Recomb Freq", cm.toFixed(0), "%"],
          ["Double Dom", doubleDom.toString(), "ind"],
          ["Single Traits", (2 * rec).toString(), "ind"],
          ["Assortment", cm >= 48 ? "Independent" : "Linked", ""],
        ],
        r1: cm / 50,
        r2: doubleDom / n,
        curve: (x) => 0.5 - x * 0.4,
        axes: ["cM Dist", "Linkage"],
        state: cm >= 48 ? "Classic 9:3:3:1" : `${cm} cM linked`,
        title: "Crossing-Over & Linkage",
        body: "At 50 cM, crossover probability mimics independent assortment.",
        sum: `RF=${cm}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-stomata-guard-cell",
    title: "Guard Cell Turgor & Aperture",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Plant Anatomy",
    equation: "Aperture \\propto K^+_{influx} - ABA",
    summary: "Balance potassium pumping and ABA drought hormone to control stomatal pore width.",
    keyTakeaway: "Potassium accumulation pulls water into guard cells, bowing walls open for CO2.",
    scene: "cell_enzyme",
    c1: ["Blue Light K+", 0, 100, 5, "%", 75],
    c2: ["ABA Drought", 0, 100, 5, "%", 15],
    calc: (k, aba) => {
      const pore = Math.max(0.2, k * 0.14 * (1 - aba / 110));
      return {
        m: [
          ["Pore Width", pore.toFixed(1), "um"],
          ["CO2 Intake", (pore * 2.2).toFixed(1), "umol"],
          ["Guard Turgor", ((pore / 14) * 100).toFixed(0), "%"],
          ["State", pore < 2 ? "Conserving H2O" : "Gas Exchange", ""],
        ],
        r1: pore / 14,
        r2: k / 100,
        curve: (x) => Math.max(0.02, (k * 0.14 * (1 - x * 0.9)) / 14),
        axes: ["ABA Signal", "Pore"],
        state: `Pore=${pore.toFixed(1)} um`,
        title: "Osmotic Stomatal Gate",
        body: "Water stress triggers abscisic acid, flushing K+ out to seal pores.",
        sum: `Pore=${pore.toFixed(1)}um`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-immune-antibody-titer",
    title: "Primary vs Secondary IgG Response",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Immunology",
    equation: "Titer_{2^\\circ} \\gg Titer_{1^\\circ}",
    summary:
      "Compare slow primary antibody build-up against rapid secondary memory B-cell response.",
    keyTakeaway:
      "Memory lymphocytes slash lag phase and elevate IgG affinity 10-fold on re-exposure.",
    scene: "organ_flow",
    c1: ["Day Post-Ag", 1, 28, 1, "day", 8],
    c2: ["Memory Cells", 0, 100, 10, "%", 80],
    calc: (d, mem) => {
      const prim = 12 * Math.exp(-Math.pow((d - 14) / 5, 2));
      const sec = (mem / 100) * 95 * Math.exp(-Math.pow((d - 6) / 4.5, 2));
      const total = Math.max(prim, sec);
      return {
        m: [
          ["IgG Titer", total.toFixed(0), "U/mL"],
          ["Primary Est", prim.toFixed(1), "U/mL"],
          ["Secondary Boost", sec.toFixed(0), "U/mL"],
          ["Lag Phase", mem > 50 ? "2 days" : "7 days", ""],
        ],
        r1: total / 100,
        r2: d / 28,
        curve: (x) => {
          const day = 1 + x * 27;
          return (
            Math.max(
              12 * Math.exp(-Math.pow((day - 14) / 5, 2)),
              (mem / 100) * 95 * Math.exp(-Math.pow((day - 6) / 4.5, 2)),
            ) / 100
          );
        },
        axes: ["Day", "IgG Titer"],
        state: `Titer=${total.toFixed(0)} U/mL`,
        title: "Clonal Memory Amplification",
        body: "Booster shots pre-arm memory B cells so pathogens are neutralized fast.",
        sum: `IgG=${total.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-lactose-tolerance-enzyme",
    title: "Lactase Hydrolysis Kinetics",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Biochemistry",
    equation: "Lactose + H_2O \\xrightarrow{Lactase} Glu + Gal",
    summary: "Measure sweet glucose production as lactase enzyme digests milk sugar.",
    keyTakeaway: "Immobilized lactase beads produce lactose-free milk continuously without waste.",
    scene: "cell_enzyme",
    c1: ["Milk Flow Rate", 1, 10, 0.5, "mL/m", 3],
    c2: ["Lactase Load", 10, 100, 5, "mg", 50],
    calc: (flow, enz) => {
      const conv = 100 * (1 - Math.exp((-0.085 * enz) / flow));
      return {
        m: [
          ["Conversion", conv.toFixed(1), "%"],
          ["Glucose Made", (conv * 0.25).toFixed(1), "g/L"],
          ["Milk Residue", (100 - conv).toFixed(1), "%"],
          ["Quality", conv > 90 ? "Lactose-Free" : "Partial", ""],
        ],
        r1: conv / 100,
        r2: enz / 100,
        curve: (x) => 1 - Math.exp((-0.085 * (10 + x * 90)) / flow),
        axes: ["Enzyme", "Conv %"],
        state: `${conv.toFixed(0)}% digested`,
        title: "Column Contact Time",
        body: "Slower milk flow gives immobilized beads longer contact per molecule.",
        sum: `Conv=${conv.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-hs-blood-pressure-arteriole",
    title: "Poiseuille Vascular Resistance",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Cardiovascular",
    equation: "R \\propto \\frac{\\eta L}{r^4}",
    summary:
      "Discover how even tiny 15% arteriole plaque narrowing quadruples blood flow resistance.",
    keyTakeaway: "Resistance scales inversely with the fourth power of vessel radius.",
    scene: "organ_flow",
    c1: ["Vessel Radius", 0.4, 1.5, 0.05, "mm", 1.0],
    c2: ["Blood Viscosity", 2.5, 5.5, 0.2, "cP", 3.5],
    calc: (r, visc) => {
      const res = visc / 3.5 / Math.pow(r, 4);
      const flow = 100 / res;
      return {
        m: [
          ["Resistance R", res.toFixed(2), "rel"],
          ["Flow Q", Math.min(400, flow).toFixed(0), "%"],
          ["Radius^4 Factor", Math.pow(r, 4).toFixed(2), ""],
          ["Load", res > 2.5 ? "Hypertensive" : "Normal", ""],
        ],
        r1: Math.min(1, flow / 180),
        r2: Math.min(1, res / 6),
        curve: (x) => Math.min(1, 1 / (Math.pow(0.4 + x * 1.1, 4) * 6)),
        axes: ["Radius", "Resistance"],
        state: `R=${res.toFixed(2)}x`,
        title: "Fourth-Power Flow Law",
        body: "Halving lumen radius boosts vascular resistance sixteen-fold.",
        sum: `R=${res.toFixed(2)}x`,
      };
    },
  }),

  // ── FSc / ICS · A-LEVEL / AP (20) ────────────────────────────────────────────
  buildScaleSpec({
    id: "bio-ap-michaelis-menten",
    title: "Michaelis-Menten Enzyme Kinetics",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Enzymology",
    equation: "v = \\frac{V_{max}[S]}{K_m + [S]}",
    summary: "Determine Vmax and Km by varying substrate concentration and competitive inhibitor.",
    keyTakeaway: "Competitive inhibitors raise apparent Km without lowering true Vmax.",
    scene: "cell_enzyme",
    c1: ["Substrate [S]", 0.5, 50, 0.5, "mM", 8],
    c2: ["V_max", 20, 120, 5, "uM/s", 80],
    c3: ["Inhibitor [I]", 0, 20, 1, "mM", 0],
    calc: (s, vmax, inh) => {
      const kmApp = 6 * (1 + inh / 5);
      const v = (vmax * s) / (kmApp + s);
      return {
        m: [
          ["Reaction v", v.toFixed(1), "uM/s"],
          ["Apparent Km", kmApp.toFixed(1), "mM"],
          ["Saturation", ((v / vmax) * 100).toFixed(0), "%"],
          ["1/v Intercept", (1 / vmax).toFixed(3), "s/uM"],
        ],
        r1: v / 120,
        r2: kmApp / 30,
        curve: (x) => (vmax * (x * 50)) / ((kmApp + x * 50) * 120),
        axes: ["[S] mM", "Velocity"],
        state: `v=${v.toFixed(1)} uM/s`,
        title: "Competitive Inhibition Shift",
        body: "High substrate outcompetes inhibitor to restore Vmax asymptote.",
        sum: `v=${v.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-nernst-resting-potential",
    title: "Goldman-Nernst Membrane Potential",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Neurobiology",
    equation: "E_K = \\frac{61.5}{z}\\log_{10}\\frac{[K^+]_o}{[K^+]_i}",
    summary: "Compute neuronal resting equilibrium potentials as extracellular potassium rises.",
    keyTakeaway: "Hyperkalemia depolarizes resting potential closer to action potential threshold.",
    scene: "organ_flow",
    c1: ["Ext [K+]o", 2, 30, 0.5, "mM", 4.5],
    c2: ["Na+/K+ Perm Ratio", 0.01, 0.2, 0.01, "pNa", 0.04],
    calc: (ko, pna) => {
      const ek = 61.5 * Math.log10(ko / 140);
      const vm = 61.5 * Math.log10((ko + pna * 145) / (140 + pna * 15));
      return {
        m: [
          ["Membrane Vm", vm.toFixed(1), "mV"],
          ["Nernst E_K", ek.toFixed(1), "mV"],
          ["Threshold Gap", (-55 - vm).toFixed(1), "mV"],
          ["Excitability", vm > -58 ? "Hyperactive" : "Stable", ""],
        ],
        r1: (vm + 95) / 80,
        r2: pna / 0.2,
        curve: (x) => (61.5 * Math.log10((2 + x * 28 + pna * 145) / (140 + pna * 15)) + 95) / 80,
        axes: ["[K+]o", "Vm mV"],
        state: `Vm = ${vm.toFixed(1)} mV`,
        title: "GHK Ionic Permeability",
        body: "At rest, K+ leak dominates; opening Na+ gates flips Vm toward +60 mV.",
        sum: `Vm=${vm.toFixed(1)}mV`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-water-potential-plant",
    title: "Plant Water Potential (Psi)",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Plant Transport",
    equation: "\\Psi = \\Psi_s + \\Psi_p,\\;\\Psi_s = -iCRT",
    summary: "Calculate solute and turgor pressure potentials to predict direction of root uptake.",
    keyTakeaway: "Water always moves from higher (less negative) to lower water potential.",
    scene: "cell_enzyme",
    c1: ["Cell Molarity", 0.05, 0.8, 0.05, "M", 0.3],
    c2: ["Wall Turgor Psi_p", 0, 1.0, 0.05, "MPa", 0.45],
    calc: (M, psip) => {
      const psis = (-1 * M * 0.008314 * 298 * 1000) / 1000;
      const psiS = -M * 2.48;
      const psi = psiS + psip;
      const soil = -0.15;
      return {
        m: [
          ["Total Psi", psi.toFixed(2), "MPa"],
          ["Solute Psi_s", psiS.toFixed(2), "MPa"],
          ["vs Soil (-0.15)", psi < soil ? "Water In" : "Water Out", ""],
          ["Delta Psi", (soil - psi).toFixed(2), "MPa"],
        ],
        r1: Math.min(1, Math.abs(psi) / 2),
        r2: psip,
        curve: (x) => Math.max(0.05, 0.9 - x * 0.8),
        axes: ["Molarity", "Psi"],
        state: `Psi=${psi.toFixed(2)} MPa`,
        title: "Osmotic & Turgor Sum",
        body: "Rigid cell walls build positive pressure potential that balances solute pull.",
        sum: `Psi=${psi.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-pcr-dna-amplification",
    title: "PCR Exponential DNA Amplification",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biotechnology",
    equation: "N = N_0 (1 + E)^n",
    summary: "Track target DNA copy amplification across PCR thermal cycles and primer efficiency.",
    keyTakeaway:
      "Thirty cycles near 100% efficiency turn single templates into over a billion copies.",
    scene: "genetics_eco",
    c1: ["PCR Cycles n", 5, 35, 1, "cycles", 25],
    c2: ["Cycle Efficiency", 0.7, 1.0, 0.02, "E", 0.96],
    calc: (n, eff) => {
      const copies = Math.pow(1 + eff, n);
      const ct = Math.log(1e6) / Math.log(1 + eff);
      return {
        m: [
          [
            "DNA Copies",
            copies > 1e6 ? (copies / 1e6).toFixed(2) + "M" : copies.toFixed(0),
            "copies",
          ],
          ["Log10 Fold", Math.log10(copies).toFixed(2), "log"],
          ["Est Ct (1e6)", ct.toFixed(1), "cyc"],
          ["Taq Phase", n > 30 ? "Plateau" : "Exponential", ""],
        ],
        r1: Math.min(1, Math.log10(copies) / 10.5),
        r2: eff,
        curve: (x) => Math.min(1, (x * 35 * Math.log10(1 + eff)) / 10.5),
        axes: ["Cycle", "Log Copies"],
        state: `10^${Math.log10(copies).toFixed(1)}x`,
        title: "Thermal Cycler Doubling",
        body: "Lower annealing efficiency shifts Ct threshold cycles noticeably later.",
        sum: `10^${Math.log10(copies).toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-gel-electrophoresis",
    title: "Agarose DNA Gel Migration",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Molecular Biology",
    equation: "d \\propto V \\cdot t \\cdot \\log^{-1}(bp)",
    summary:
      "Separate DNA restriction fragments by base-pair length and agarose gel concentration.",
    keyTakeaway:
      "Shorter DNA fragments weave through agarose pores faster toward the positive anode.",
    scene: "genetics_eco",
    c1: ["Fragment bp", 100, 10000, 100, "bp", 1200],
    c2: ["Agarose %", 0.6, 2.5, 0.1, "%", 1.2],
    calc: (bp, gel) => {
      const dist = Math.max(0.5, (11 - Math.log10(bp) * 2.4) / Math.sqrt(gel));
      return {
        m: [
          ["Band Travel", dist.toFixed(2), "cm"],
          ["Size Log", Math.log10(bp).toFixed(2), "log bp"],
          ["Resolution", gel > 1.5 ? "Small bp" : "Large bp", ""],
          ["Polarity", "To Anode (+)", ""],
        ],
        r1: Math.min(1, dist / 9),
        r2: gel / 2.5,
        curve: (x) =>
          Math.max(0.05, (11 - Math.log10(100 + x * 9900) * 2.4) / (9 * Math.sqrt(gel))),
        axes: ["Length bp", "Travel cm"],
        state: `${dist.toFixed(1)} cm band`,
        title: "Sieving Mobility Law",
        body: "Dense 2% gels sharpen small PCR fragments while 0.7% resolves large plasmids.",
        sum: `d=${dist.toFixed(1)}cm`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-bohr-shift-hemoglobin",
    title: "Hemoglobin Bohr & Fetal O2 Shift",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Gas Transport",
    equation: "P_{50} \\uparrow \\text{ as } pH \\downarrow",
    summary:
      "Shift oxygen dissociation curves via blood pH, CO2 acidity, and fetal hemoglobin mode.",
    keyTakeaway:
      "Acidic active tissues shift the curve right, unloading extra O2 where needed most.",
    scene: "organ_flow",
    c1: ["Tissue pH", 7.0, 7.6, 0.05, "pH", 7.4],
    c2: ["Local PO2", 15, 100, 5, "mmHg", 40],
    mode: ["Adult HbA", "Fetal HbF"],
    calc: (ph, po2, _, m) => {
      const baseP50 = m === "b" ? 19 : 27;
      const p50 = baseP50 * Math.pow(10, 0.48 * (7.4 - ph));
      const sat = (100 * Math.pow(po2, 2.7)) / (Math.pow(p50, 2.7) + Math.pow(po2, 2.7));
      return {
        m: [
          ["Hb Sat %", sat.toFixed(1), "%"],
          ["P50 Affinity", p50.toFixed(1), "mmHg"],
          ["Unloaded O2", (98 - sat).toFixed(1), "%"],
          ["Type", m === "b" ? "Fetal HbF" : "Adult HbA", ""],
        ],
        r1: sat / 100,
        r2: p50 / 45,
        curve: (x) => {
          const p = x * 100;
          return Math.pow(p, 2.7) / (Math.pow(p50, 2.7) + Math.pow(p, 2.7));
        },
        axes: ["PO2", "Sat %"],
        state: `P50=${p50.toFixed(1)} mmHg`,
        title: "Allosteric Bohr Effect",
        body: "Lactic acid and dissolved CO2 stabilize taut deoxy-hemoglobin to release O2.",
        sum: `Sat=${sat.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-logistic-carrying-capacity",
    title: "Logistic Growth & Carrying Capacity",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Population Ecology",
    equation: "\\frac{dN}{dt} = rN\\left(1 - \\frac{N}{K}\\right)",
    summary: "Find maximum sustainable yield harvest point at half carrying capacity K/2.",
    keyTakeaway:
      "Population growth rate dN/dt peaks at N = K/2 before density resistance slows it.",
    scene: "genetics_eco",
    c1: ["Population N", 20, 1000, 20, "ind", 400],
    c2: ["Carrying Cap K", 400, 1200, 50, "ind", 800],
    c3: ["Intrinsic r", 0.1, 1.0, 0.05, "/yr", 0.4],
    calc: (N, K, r) => {
      const dndt = r * N * (1 - N / K);
      return {
        m: [
          ["Growth dN/dt", dndt.toFixed(1), "/yr"],
          ["Max Yield N*", (K / 2).toFixed(0), "ind"],
          ["N / K Ratio", ((N / K) * 100).toFixed(0), "%"],
          ["Phase", N > K ? "Overshoot" : N < K / 2 ? "Accelerating" : "Slowing", ""],
        ],
        r1: Math.max(0, dndt / 250),
        r2: Math.min(1, N / K),
        curve: (x) => Math.max(0, 4 * x * (1 - x)),
        axes: ["N / K", "dN/dt"],
        state: `dN/dt = ${dndt.toFixed(1)}`,
        title: "Density-Dependent Regulation",
        body: "Above carrying capacity K, competition flips dN/dt negative.",
        sum: `dN/dt=${dndt.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-atp-synthase-chemiosmosis",
    title: "Mitochondrial Chemiosmotic PMF",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Bioenergetics",
    equation: "\\Delta p = \\Delta\\Psi - 59\\Delta pH",
    summary:
      "Compute proton-motive force and ATP synthesis under normal vs DNP-uncoupled membranes.",
    keyTakeaway:
      "Uncouplers leak protons as heat, collapsing ATP output while oxygen uptake spikes.",
    scene: "cell_enzyme",
    c1: ["Delta Psi", 80, 180, 5, "mV", 145],
    c2: ["Delta pH", 0.2, 1.6, 0.1, "pH", 0.9],
    mode: ["Coupled OXPHOS", "DNP Uncoupler"],
    calc: (psi, dph, _, m) => {
      const pmf = (m === "b" ? 0.35 : 1) * (psi + 59 * dph);
      const atp = Math.max(0, pmf / 7.5);
      return {
        m: [
          ["Proton Force", pmf.toFixed(0), "mV"],
          ["ATP / NADH", (atp / 12).toFixed(2), "ATP"],
          ["Heat Output", m === "b" ? "High (Leak)" : "Basal", ""],
          ["Gradient", pmf > 150 ? "Charged" : "Depleted", ""],
        ],
        r1: pmf / 260,
        r2: dph / 1.6,
        curve: (x) => ((m === "b" ? 0.35 : 1) * (80 + x * 100 + 59 * dph)) / 260,
        axes: ["Delta Psi", "PMF"],
        state: `PMF=${pmf.toFixed(0)} mV`,
        title: "Rotor ATP Synthesis",
        body: "Protons flow down electrochemical voltage through FoF1 rotor stalks.",
        sum: `PMF=${pmf.toFixed(0)}mV`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-hill-reaction-dcpep",
    title: "Chloroplast Hill Reaction & DCPIP",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Photosynthesis",
    equation: "DCPIP_{ox}\\text{ (blue)} + 2e^- \\to DCPIP_{red}\\text{ (clear)}",
    summary:
      "Track spectrophotometer absorbance drop as Photosystem II electrons reduce blue DCPIP dye.",
    keyTakeaway:
      "DCMU herbicide blocks plastoquinone electron transfer, halting DCPIP decolorization.",
    scene: "cell_enzyme",
    c1: ["Illumination", 0, 100, 5, "%", 70],
    c2: ["Assay Time", 1, 15, 1, "min", 6],
    mode: ["Active Thylakoids", "DCMU Blocked"],
    calc: (light, t, _, m) => {
      const rate = m === "b" ? 0.01 : 0.0038 * light;
      const abs = Math.max(0.05, 1.2 * Math.exp(-rate * t));
      return {
        m: [
          ["Absorbance 600nm", abs.toFixed(2), "AU"],
          ["Reduced DCPIP", (((1.2 - abs) / 1.2) * 100).toFixed(0), "%"],
          ["e- Flow Rate", (rate * 100).toFixed(1), "u/m"],
          ["PSII Status", m === "b" ? "Blocked" : "Active", ""],
        ],
        r1: 1 - abs / 1.2,
        r2: light / 100,
        curve: (x) => Math.exp(-rate * x * 15),
        axes: ["Time", "Absorbance"],
        state: `A600 = ${abs.toFixed(2)}`,
        title: "Light-Dependent Electron Split",
        body: "Photolysis splits H2O to feed electrons into the thylakoid chain.",
        sum: `Abs=${abs.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-restriction-plasmid-map",
    title: "Restriction Enzyme Plasmid Digest",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Genetic Engineering",
    equation: "kb_{total} = \\sum Fragment_i",
    summary:
      "Deduce circular plasmid cut sites from single EcoRI vs double EcoRI+BamHI digest bands.",
    keyTakeaway:
      "A single cut linearizes a circular plasmid into one band; two cuts yield two fragments.",
    scene: "genetics_eco",
    c1: ["Plasmid Size", 4.0, 12.0, 0.5, "kb", 7.5],
    c2: ["BamHI Offset", 1.0, 6.0, 0.5, "kb", 2.5],
    calc: (tot, cut) => {
      const f1 = Math.min(tot - 0.5, cut);
      const f2 = tot - f1;
      return {
        m: [
          ["Double Cut B1", f1.toFixed(1), "kb"],
          ["Double Cut B2", f2.toFixed(1), "kb"],
          ["Single Cut", tot.toFixed(1), "kb"],
          ["Sum Check", (f1 + f2).toFixed(1), "kb"],
        ],
        r1: f1 / tot,
        r2: f2 / tot,
        curve: (x) => Math.min(1, (0.5 + x * (tot - 1)) / tot),
        axes: ["Cut Site", "Frag 1"],
        state: `Bands: ${f1.toFixed(1)} + ${f2.toFixed(1)} kb`,
        title: "Circular Mapping Logic",
        body: "Fragment sums equal full plasmid length for every enzyme combination.",
        sum: `${f1.toFixed(1)}+${f2.toFixed(1)}kb`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-elisa-antibody-curve",
    title: "ELISA Absorbance Standard Curve",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biotech Assays",
    equation: "OD_{450} \\propto \\frac{[Ag]}{K_d + [Ag]}",
    summary:
      "Quantify viral antigen concentration via enzyme-linked colorimetric plate absorbance.",
    keyTakeaway:
      "Serial dilution anchors unknown patient samples onto the linear calibration region.",
    scene: "cell_enzyme",
    c1: ["Antigen ng/mL", 1, 200, 5, "ng/mL", 45],
    c2: ["Wash Stringency", 1, 5, 1, "washes", 3],
    calc: (ag, wash) => {
      const bg = 0.45 / wash;
      const od = bg + (2.4 * ag) / (35 + ag);
      return {
        m: [
          ["Plate OD450", od.toFixed(2), "AU"],
          ["Background", bg.toFixed(2), "AU"],
          ["Signal/Noise", (od / bg).toFixed(1), "x"],
          ["Result", ag > 10 ? "Positive" : "Equivocal", ""],
        ],
        r1: Math.min(1, od / 2.8),
        r2: bg / 0.45,
        curve: (x) => (bg + (2.4 * x * 200) / (35 + x * 200)) / 2.8,
        axes: ["[Ag]", "OD450"],
        state: `OD450 = ${od.toFixed(2)}`,
        title: "Sandwich Assay Sensitivity",
        body: "Thorough washes suppress nonspecific background binding.",
        sum: `OD=${od.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-bioreactor-chemostat",
    title: "Monod Continuous Bioreactor",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Industrial Biotech",
    equation: "\\mu = \\frac{\\mu_{max} S}{K_s + S}",
    summary: "Balance chemostat dilution rate against Monod bacterial growth to avoid washout.",
    keyTakeaway: "If dilution rate exceeds maximum specific growth rate, cells flush out.",
    scene: "cell_enzyme",
    c1: ["Dilution Rate D", 0.05, 0.9, 0.05, "/hr", 0.35],
    c2: ["Feed Glucose", 2, 20, 1, "g/L", 10],
    calc: (D, sf) => {
      const washout = D >= 0.72;
      const x = washout ? 0 : (sf - (0.8 * D) / Math.max(0.05, 0.75 - D)) * 0.48;
      const bio = Math.max(0, x);
      return {
        m: [
          ["Biomass X", bio.toFixed(2), "g/L"],
          ["Productivity D·X", (D * bio).toFixed(2), "g/Lh"],
          ["Critical D_wash", "0.72", "/hr"],
          ["State", washout ? "Washout!" : "Steady State", ""],
        ],
        r1: Math.min(1, (D * bio) / 2.2),
        r2: D / 0.9,
        curve: (u) => {
          const d = 0.05 + u * 0.85;
          return d >= 0.72 ? 0 : Math.max(0, (d * (sf - (0.8 * d) / (0.75 - d)) * 0.48) / 2.2);
        },
        axes: ["Dilution D", "Output"],
        state: washout ? "Culture washed out" : `Prod=${(D * bio).toFixed(2)}`,
        title: "Peak Bioreactor Yield",
        body: "Maximum harvest lies just below critical washout dilution.",
        sum: `DX=${(D * bio).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-island-biogeography",
    title: "MacArthur-Wilson Island Equilibrium",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Conservation",
    equation: "S^* \\text{ where } I(S) = E(S)",
    summary: "Predict equilibrium species count from island area and distance to mainland.",
    keyTakeaway: "Large, near islands sustain higher species richness than small, remote ones.",
    scene: "genetics_eco",
    c1: ["Island Area", 5, 100, 5, "km²", 50],
    c2: ["Mainland Dist", 10, 300, 10, "km", 80],
    calc: (area, dist) => {
      const sStar = 12 * Math.pow(area, 0.32) * Math.exp(-dist / 350);
      return {
        m: [
          ["Species Eq S*", sStar.toFixed(0), "spp"],
          ["Immigration", (35 * Math.exp(-dist / 220)).toFixed(1), "/yr"],
          ["Extinction", (40 / Math.sqrt(area)).toFixed(1), "/yr"],
          ["Zone", sStar > 25 ? "Rich" : "Vulnerable", ""],
        ],
        r1: Math.min(1, sStar / 55),
        r2: dist / 300,
        curve: (x) => Math.min(1, (12 * Math.pow(5 + x * 95, 0.32) * Math.exp(-dist / 350)) / 55),
        axes: ["Area", "Richness"],
        state: `S* = ${sStar.toFixed(0)} spp`,
        title: "Turnover Equilibrium",
        body: "Reserve corridors mimic shorter distance to rescue shrinking populations.",
        sum: `S*=${sStar.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-respiratory-quotient",
    title: "Substrate Respiratory Quotient (RQ)",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Metabolism",
    equation: "RQ = \\frac{CO_2\\text{ evolved}}{O_2\\text{ consumed}}",
    summary:
      "Identify whether germinating seeds burn carbs (RQ=1.0), lipids (0.7), or anaerobically respire.",
    keyTakeaway: "Hydrogen-rich fats require more oxygen per carbon, lowering RQ to ~0.7.",
    scene: "cell_enzyme",
    c1: ["Lipid Share %", 0, 100, 5, "%", 35],
    c2: ["O2 Supply", 20, 100, 5, "%", 100],
    calc: (lip, o2) => {
      const aeroRQ = (1 - lip / 100) * 1.0 + (lip / 100) * 0.7;
      const rq = aeroRQ * (100 / Math.max(30, o2));
      return {
        m: [
          ["Measured RQ", rq.toFixed(2), ""],
          ["Fuel Mix", lip > 60 ? "Lipid-Rich" : "Carb-Rich", ""],
          ["Anaerobic?", o2 < 50 ? "Fermenting" : "Aerobic", ""],
          ["Energy/g", (17 + lip * 0.21).toFixed(1), "kJ/g"],
        ],
        r1: Math.min(1, rq / 2),
        r2: lip / 100,
        curve: (x) => (1 - x * 0.3) / 1.4,
        axes: ["Lipid %", "RQ"],
        state: `RQ = ${rq.toFixed(2)}`,
        title: "Metabolic Fuel Signature",
        body: "When O2 runs short, ethanol fermentation spikes RQ well above 1.0.",
        sum: `RQ=${rq.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-genetic-drift-bottleneck",
    title: "Population Bottleneck & Allele Drift",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Evolution",
    equation: "\\sigma^2_p = \\frac{p(1-p)}{2N_e}",
    summary:
      "Quantify random loss of heterozygosity across small bottlenecked wildlife populations.",
    keyTakeaway:
      "Small effective population sizes lose neutral genetic variation every generation.",
    scene: "genetics_eco",
    c1: ["Pop Size Ne", 10, 500, 10, "ind", 60],
    c2: ["Generations t", 1, 40, 1, "gen", 12],
    calc: (ne, gen) => {
      const hRem = Math.pow(1 - 1 / (2 * ne), gen) * 100;
      return {
        m: [
          ["Heterozygosity", hRem.toFixed(1), "%"],
          ["Drift/Gen", (100 / (2 * ne)).toFixed(2), "%"],
          ["Fixation Risk", (100 - hRem).toFixed(1), "%"],
          ["Status", hRem < 65 ? "Inbred Risk" : "Diverse", ""],
        ],
        r1: hRem / 100,
        r2: ne / 500,
        curve: (x) => Math.pow(1 - 1 / (2 * ne), x * 40),
        axes: ["Gen", "Heterozygosity"],
        state: `${hRem.toFixed(1)}% H left`,
        title: "Wright-Fisher Bottleneck",
        body: "Restoring census numbers slowly cannot recover lost alleles immediately.",
        sum: `H=${hRem.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-crispr-pam-specificity",
    title: "CRISPR-Cas9 Target Match & Off-Targets",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Gene Editing",
    equation: "P_{random} = 4^{-L_{guide}}",
    summary: "Assess how sgRNA guide length and mismatch tolerance govern off-target genome cuts.",
    keyTakeaway:
      "Longer seed-matched sgRNAs adjacent to NGG PAM sharply reduce off-target cleavage.",
    scene: "genetics_eco",
    c1: ["Guide Length", 12, 24, 1, "nt", 20],
    c2: ["Mismatches", 0, 4, 1, "bp", 0],
    calc: (L, mm) => {
      const effLen = Math.max(8, L - mm * 2.5);
      const hits = 3e9 / Math.pow(4, effLen);
      const cutEff = Math.max(5, 95 - mm * 22);
      return {
        m: [
          ["Est Genome Hits", hits < 0.01 ? "<0.01" : hits.toFixed(2), "sites"],
          ["On-Target Cut", cutEff.toFixed(0), "%"],
          ["PAM Site", "5-NGG-3", ""],
          ["Specificity", hits < 0.2 ? "High" : "Off-Target", ""],
        ],
        r1: cutEff / 100,
        r2: Math.min(1, effLen / 24),
        curve: (x) => Math.min(1, 0.95 - x * 0.8),
        axes: ["Mismatch", "Activity"],
        state: hits < 0.2 ? "Specific cut" : `${hits.toFixed(1)} est sites`,
        title: "PAM-Anchored Cleavage",
        body: "Seed mismatches near the PAM abolish Cas9 R-loop unwinding.",
        sum: `Hits=${hits.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-ecg-cardiac-vector",
    title: "Cardiac Cycle & Wiggers Pressure",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Physiology",
    equation: "MAP \\approx DBP + \\frac{1}{3}(SBP - DBP)",
    summary: "Balance preload, arterial resistance, and heart rate across systole and diastole.",
    keyTakeaway:
      "Mean arterial pressure stays close to diastole because ventricles relax two-thirds of each beat.",
    scene: "organ_flow",
    c1: ["Systolic SBP", 90, 180, 5, "mmHg", 120],
    c2: ["Diastolic DBP", 55, 110, 5, "mmHg", 80],
    calc: (sbp, dbp) => {
      const safeDbp = Math.min(sbp - 15, dbp);
      const map = safeDbp + (sbp - safeDbp) / 3;
      const pp = sbp - safeDbp;
      return {
        m: [
          ["Mean MAP", map.toFixed(0), "mmHg"],
          ["Pulse Pressure", pp.toFixed(0), "mmHg"],
          ["LV Stroke", (pp * 1.75).toFixed(0), "mL"],
          ["Perfuse State", map >= 70 && map <= 105 ? "Optimal" : "Check BP", ""],
        ],
        r1: map / 150,
        r2: pp / 90,
        curve: (x) => (safeDbp + pp * Math.max(0, Math.sin(x * Math.PI * 1.4))) / 180,
        axes: ["Cycle", "Aortic P"],
        state: `MAP=${map.toFixed(0)} mmHg`,
        title: "Arterial Windkessel Elasticity",
        body: "Aortic recoil sustains diastolic organ flow between ventricular contractions.",
        sum: `MAP=${map.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-sir-epidemic-ode",
    title: "Compartmental SIR Epidemic Curve",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Epidemiology",
    equation: "\\frac{dI}{dt} = \\beta S I - \\gamma I",
    summary:
      "Simulate infected peak height and timing as transmission rate beta and recovery gamma shift.",
    keyTakeaway: "Flattening beta delays and lowers the infectious peak below hospital capacity.",
    scene: "genetics_eco",
    c1: ["Contact beta", 0.15, 0.9, 0.05, "/d", 0.45],
    c2: ["Recovery gamma", 0.05, 0.4, 0.02, "/d", 0.14],
    calc: (b, g) => {
      const r0 = b / g;
      const peakI = r0 <= 1 ? 1 : (1 - (1 + Math.log(r0)) / r0) * 100;
      return {
        m: [
          ["Basic R0", r0.toFixed(2), ""],
          ["Peak Infected", peakI.toFixed(1), "% pop"],
          ["Infect Days", (1 / g).toFixed(1), "d"],
          ["Final Attack", Math.min(99, r0 <= 1 ? 2 : (1 - Math.exp(-r0)) * 100).toFixed(0), "%"],
        ],
        r1: Math.min(1, peakI / 60),
        r2: Math.min(1, r0 / 6),
        curve: (x) => Math.max(0.02, (peakI / 60) * Math.sin(Math.pow(x, 0.8) * Math.PI)),
        axes: ["Weeks", "Infected"],
        state: `Peak=${peakI.toFixed(0)}% (R0=${r0.toFixed(1)})`,
        title: "Epidemic Threshold Peak",
        body: "Infections climb whenever susceptible fraction exceeds 1 / R0.",
        sum: `Peak=${peakI.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-allosteric-feedback-pathway",
    title: "Allosteric Feedback Inhibition",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Metabolic Control",
    equation: "Flux = \\frac{V_1}{1 + ([P]/K_i)^h}",
    summary:
      "Model how end-product accumulation shuts down the committed first enzyme via cooperativity.",
    keyTakeaway:
      "Steeper Hill cooperativity creates a crisp metabolic on/off switch preventing waste.",
    scene: "cell_enzyme",
    c1: ["End Product [P]", 0, 10, 0.5, "mM", 2.5],
    c2: ["Hill Coeff h", 1, 5, 1, "sites", 3],
    calc: (p, h) => {
      const flux = 100 / (1 + Math.pow(p / 3.0, h));
      return {
        m: [
          ["Pathway Flux", flux.toFixed(1), "%"],
          ["Enzyme 1 State", flux < 25 ? "Inhibited" : "Active", ""],
          ["Ki Threshold", "3.0", "mM"],
          ["Hill Switch", `n = ${h}`, ""],
        ],
        r1: flux / 100,
        r2: p / 10,
        curve: (x) => 1 / (1 + Math.pow((x * 10) / 3.0, h)),
        axes: ["[Product]", "Flux %"],
        state: `Flux=${flux.toFixed(0)}%`,
        title: "Sigmoidal Metabolic Valve",
        body: "When end product drops below Ki, the committed enzyme springs back.",
        sum: `Flux=${flux.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-ap-action-potential-hodgkin",
    title: "Sodium-Potassium Action Potential",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Neuroscience",
    equation: "I_m = C_m\\frac{dV}{dt} + g_{Na}(V-E_{Na}) + g_K(V-E_K)",
    summary:
      "Trace stimulus voltage crossing -55 mV threshold to fire an all-or-none +35 mV spike.",
    keyTakeaway:
      "Sub-threshold pulses decay passively; suprathreshold pulses trigger regenerative Na+ influx.",
    scene: "organ_flow",
    c1: ["Stimulus Pulses", 5, 40, 1, "mV", 20],
    c2: ["Na+ Channel %", 20, 100, 5, "%", 100],
    calc: (stim, naPct) => {
      const reached = -70 + stim;
      const fires = reached >= -55 && naPct >= 45;
      const peak = fires ? -70 + 105 * (naPct / 100) : reached;
      return {
        m: [
          ["Peak Voltage", peak.toFixed(0), "mV"],
          ["Spike Fired?", fires ? "ALL-OR-NONE" : "Failed", ""],
          ["Threshold", "-55", "mV"],
          ["Refractory", fires ? "2.5 ms" : "None", ""],
        ],
        r1: Math.max(0, (peak + 85) / 130),
        r2: naPct / 100,
        curve: (x) =>
          fires
            ? Math.max(
                0.05,
                0.2 +
                  0.78 * Math.exp(-Math.pow((x - 0.35) / 0.12, 2)) -
                  0.15 * Math.exp(-Math.pow((x - 0.62) / 0.14, 2)),
              )
            : 0.2 + (stim / 40) * 0.15 * Math.exp(-x * 4),
        axes: ["Time ms", "Voltage"],
        state: fires ? `Action spike +${peak.toFixed(0)} mV` : "Subthreshold decay",
        title: "Voltage-Gated Hodgkin Cycle",
        body: "Tetrodotoxin or local anesthetics block Na+ channels, silencing spikes.",
        sum: fires ? "Fired" : "Subthreshold",
      };
    },
  }),
];
