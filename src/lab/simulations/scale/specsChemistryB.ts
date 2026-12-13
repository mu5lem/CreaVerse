import { buildScaleSpec, CompactSpecInput } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

const ITEMS: CompactSpecInput[] = [
  // ================= MATRIC / HIGH SCHOOL (Remaining 10 of +20 Chemistry) =================
  {
    id: "chem-hs-blast-furnace-iron",
    title: "Blast Furnace Iron Extraction Zones",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Metallurgy",
    equation: "Fe₂O₃ + 3CO → 2Fe + 3CO₂",
    summary:
      "Inspect coke combustion, CO reduction, and limestone slag removal across temperature zones inside a blast furnace.",
    keyTakeaway:
      "Carbon monoxide reduces hematite iron ore while limestone removes sandy silica impurities as molten slag.",
    scene: "reaction_vessel",
    c1: ["Furnace Height Zone", 200, 1900, 100, "°C", 1100],
    c2: ["Ore Feed Rate", 10, 80, 5, "t/hr", 40],
    calc: (temp, feed) => {
      const feYield = feed * 0.62 * (temp > 700 ? 1 : 0.25);
      const zone =
        temp < 600
          ? "Upper Ore Pre-Heat"
          : temp < 1100
            ? "Reduction Zone (Fe₂O₃→Fe)"
            : "Hearth Melting (Pig Iron)";
      return {
        m: [
          ["Pig Iron Yield", feYield.toFixed(1), "t/hr"],
          ["Furnace Temp", `${temp}`, "°C"],
          ["Slag Byproduct", (feed * 0.22).toFixed(1), "t/hr"],
          ["Zone", zone, ""],
        ],
        r1: temp / 1900,
        r2: feed / 80,
        curve: (x) => feed * 0.62 * (200 + x * 1700 > 700 ? 1 : 0.25),
        axes: ["Temp (°C)", "Iron (t/hr)"],
        state: `${temp}°C · ${zone} → ${feYield.toFixed(1)} t/hr molten iron`,
        title: zone,
        body: `Above 700°C CO reduces Fe₂O₃ cleanly; CaO + SiO₂ → CaSiO₃ slag floats on molten iron.`,
        sum: `T=${temp}°C -> Fe=${feYield.toFixed(1)}t/hr`,
        color: "#EF4444",
      };
    },
  },
  {
    id: "chem-hs-catalytic-converter-exhaust",
    title: "Car Catalytic Converter Redox Purification",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Environmental Chemistry",
    equation: "2CO + 2NO → 2CO₂ + N₂",
    summary:
      "Warm up a platinum-rhodium honeycomb converter to scrub toxic CO and nitrogen oxides from engine exhaust.",
    keyTakeaway:
      "Above 300°C light-off temperature, precious metal catalysts simultaneously oxidize CO and reduce NOₓ into harmless N₂ + CO₂.",
    scene: "gas_phase",
    c1: ["Converter Temp", 50, 550, 25, "°C", 375],
    c2: ["Engine Load (CO+NO)", 10, 100, 10, "%", 50],
    calc: (temp, load) => {
      const conv = Math.min(99, 100 / (1 + Math.exp(-(temp - 260) / 35)));
      return {
        m: [
          ["Toxicity Removed", `${conv.toFixed(1)}%`, "CO & NO"],
          ["Light-Off Status", temp >= 300 ? "ACTIVE" : "COLD START", "Pt/Rh"],
          ["Clean N₂+CO₂", `${conv.toFixed(0)}%`, "exhaust"],
          ["Load", `${load}%`, ""],
        ],
        r1: conv / 100,
        r2: temp / 550,
        curve: (x) => 100 / (1 + Math.exp(-(50 + x * 500 - 260) / 35)),
        axes: ["Temp (°C)", "Conversion %"],
        state: `${temp}°C → ${conv.toFixed(1)}% CO & NOₓ neutralized`,
        title: temp >= 300 ? "Honeycomb Catalyst Active" : "Cold-Start Pre-Warm Phase",
        body: `Simultaneous redox eliminates unburned fuel, CO, and acid-rain NO gases.`,
        sum: `T=${temp}°C -> ${conv.toFixed(1)}% clean`,
      };
    },
  },
  {
    id: "chem-hs-alloy-brass-steel-lattice",
    title: "Why Steel & Brass Alloys Resist Slipping",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Materials Chemistry",
    equation: "Different Atom Radii Disrupt Metallic Layers",
    summary:
      "Compare pure malleable iron against carbon-doped steel under shear stress to visualize atomic plane locking.",
    keyTakeaway:
      "Adding differently sized carbon or zinc atoms distorts regular metal layers so planes resist sliding, boosting hardness.",
    scene: "energy_orbital",
    c1: ["Carbon / Solute %", 0, 2.0, 0.1, "%", 0.8],
    c2: ["Applied Stress", 100, 800, 25, "MPa", 400],
    calc: (cPct, stress) => {
      const yieldStr = 210 + cPct * 320;
      const bends = stress > yieldStr;
      return {
        m: [
          ["Yield Strength", yieldStr.toFixed(0), "MPa"],
          ["Carbon Content", `${cPct.toFixed(1)}%`, "alloy"],
          ["Applied Stress", `${stress}`, "MPa"],
          ["Outcome", bends ? "PLASTIC SLIP" : "HOLDS RIGID", ""],
        ],
        r1: Math.min(1, yieldStr / 900),
        r2: stress / 800,
        curve: (x) => 210 + x * 2.0 * 320,
        axes: ["Carbon %", "Strength (MPa)"],
        state: `${cPct.toFixed(1)}% alloy → Yield ${yieldStr.toFixed(0)} MPa (${bends ? "Deforms" : "Rigid"})`,
        title: cPct > 0.2 ? "Interstitial Atoms Lock Layers" : "Soft Pure Iron Layers Slide",
        body: `Small carbon atoms wedge between iron lattice sites, resisting dislocation slip.`,
        sum: `C=${cPct}% -> Yield=${yieldStr.toFixed(0)}MPa`,
      };
    },
  },
  {
    id: "chem-hs-acid-rain-marble-erosion",
    title: "Acid Rain Corrosion on Marble Monuments",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Environmental Chemistry",
    equation: "CaCO₃(s) + H₂SO₄(aq) → CaSO₄ + H₂O + CO₂↑",
    summary:
      "Expose limestone/marble heritage stone to normal rain (pH 5.6) vs. SO₂-polluted acid rain (pH 3.5).",
    keyTakeaway:
      "Dissolved sulfuric and nitric acids convert insoluble calcium carbonate statues into soluble salts and CO₂ gas.",
    scene: "reaction_vessel",
    c1: ["Rain Acidity (pH)", 2.5, 6.0, 0.2, "pH", 3.8],
    c2: ["Exposure Years", 5, 100, 5, "yrs", 40],
    calc: (ph, yrs) => {
      const lossMm = Math.pow(10, 5.6 - ph) * 0.015 * yrs;
      return {
        m: [
          ["Surface Eroded", lossMm.toFixed(1), "mm"],
          ["Rain pH", ph.toFixed(1), "pH"],
          ["Acidity vs 5.6", `${Math.pow(10, 5.6 - ph).toFixed(0)}×`, "H⁺"],
          ["Years", `${yrs}`, "yrs"],
        ],
        r1: Math.min(1, lossMm / 40),
        r2: (6 - ph) / 3.5,
        curve: (x) => Math.pow(10, 5.6 - (2.5 + x * 3.5)) * 0.015 * yrs,
        axes: ["Rain pH", "Erosion (mm)"],
        state: `pH ${ph.toFixed(1)} erodes ${lossMm.toFixed(1)} mm over ${yrs} years`,
        title: ph < 4.5 ? "Severe Acid Rain Dissolution" : "Mild Natural Weathering",
        body: `Every 1.0 pH drop multiplies H⁺ attack 10-fold.`,
        sum: `pH=${ph}, yrs=${yrs} -> ${lossMm.toFixed(1)}mm`,
      };
    },
  },
  {
    id: "chem-hs-fermentation-ethanol-yeast",
    title: "Anaerobic Yeast Fermentation of Glucose",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Organic Chemistry",
    equation: "C₆H₁₂O₆ —[Zymase, 35°C]→ 2 C₂H₅OH + 2 CO₂",
    summary:
      "Optimize fermentation bath temperature to maximize bioethanol yield without killing yeast enzymes above 45°C.",
    keyTakeaway:
      "Living yeast enzymes peak near 35–37°C and denature rapidly above 45°C, halting ethanol production.",
    scene: "reaction_vessel",
    c1: ["Bath Temp", 10, 60, 2, "°C", 36],
    c2: ["Initial Glucose", 50, 300, 25, "g", 180],
    calc: (T, g) => {
      const eff = T > 48 ? 0.05 : Math.exp(-Math.pow((T - 36) / 11, 2));
      const ethG = g * (92 / 180) * eff;
      return {
        m: [
          ["Ethanol Yield", ethG.toFixed(1), "g"],
          ["CO₂ Evolved", (g * (88 / 180) * eff).toFixed(1), "g"],
          ["Enzyme Rate", `${(eff * 100).toFixed(0)}%`, "yeast"],
          ["Temp", `${T}`, "°C"],
        ],
        r1: eff,
        r2: T / 60,
        curve: (x) => Math.exp(-Math.pow((10 + x * 50 - 36) / 11, 2)) * 100,
        axes: ["Temp (°C)", "Yeast Activity %"],
        state: `${T}°C → ${ethG.toFixed(1)} g ethanol (${(eff * 100).toFixed(0)}% activity)`,
        title: T > 45 ? "Yeast Enzymes Denatured!" : "Optimal Anaerobic Brewing",
        body: `Airlock keeps oxygen out so ethanol doesn’t oxidize to vinegar.`,
        sum: `T=${T}°C -> EtOH=${ethG.toFixed(1)}g`,
      };
    },
  },
  {
    id: "chem-hs-halogens-displacement-color",
    title: "Halogen Group VII Displacement Trends",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Periodic Table",
    equation: "Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂ (Orange)",
    summary:
      "Mix Cl₂, Br₂, or I₂ water with halide salt solutions to predict redox reactivity down Group 17.",
    keyTakeaway:
      "Stronger oxidizing halogens higher in Group 17 displace less reactive halides lower down, shifting solution color.",
    scene: "reaction_vessel",
    c1: ["Halogen Added (1:Cl₂ 2:Br₂ 3:I₂)", 1, 3, 1, "X₂", 1],
    c2: ["Halide Salt (1:Cl⁻ 2:Br⁻ 3:I⁻)", 1, 3, 1, "Y⁻", 3],
    calc: (hal, salt) => {
      const hNames = ["Cl₂", "Br₂", "I₂"];
      const sNames = ["Cl⁻", "Br⁻", "I⁻"];
      const reacts = hal < salt;
      const color = reacts ? (salt === 2 ? "Orange Br₂" : "Brown I₂") : "No Reaction";
      return {
        m: [
          ["Halogen In", hNames[hal - 1], "oxidizer"],
          ["Halide Target", sNames[salt - 1], "ion"],
          ["Displaces?", reacts ? "YES" : "NO", ""],
          ["Final Color", color, "solution"],
        ],
        r1: reacts ? 0.9 : 0.25,
        r2: (4 - hal) / 3,
        curve: (x) => Math.max(0, 100 - x * 45),
        axes: ["Group VII Down", "Reactivity"],
        state: `${hNames[hal - 1]} + ${sNames[salt - 1]} → ${reacts ? `Displaces! (${color})` : "No displacement"}`,
        title: reacts ? "Higher Halogen Oxidizes Lower Halide" : "No Displacement Down Group",
        body: `Smaller Cl atoms attract an extra electron closer to the nucleus than Br or I.`,
        sum: `${hNames[hal - 1]}+${sNames[salt - 1]} -> ${color}`,
        color: reacts ? (salt === 2 ? "#EA580C" : "#78350F") : "#64748B",
      };
    },
  },
  {
    id: "chem-hs-water-of-crystallization",
    title: "Hydrated Copper(II) Sulfate Heating",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Salts & Hydrates",
    equation: "CuSO₄·5H₂O (Blue) ⇌ CuSO₄ (White) + 5H₂O",
    summary:
      "Heat blue hydrated copper(II) sulfate crystals to drive off water of crystallization, then add drops back reversibly.",
    keyTakeaway:
      "Reversible hydration switches crystal color cleanly between anhydrous white and hydrated blue without destroying the ionic salt.",
    scene: "reaction_vessel",
    c1: ["Hydration % (0=White, 100=Blue)", 0, 100, 5, "%", 100],
    c2: ["Sample Mass (Anhydrous)", 5, 25, 5, "g", 16],
    calc: (hyd, mBase) => {
      const waterMass = mBase * (90 / 159.6) * (hyd / 100);
      return {
        m: [
          ["Crystal Mass", (mBase + waterMass).toFixed(2), "g"],
          ["Trapped Water", waterMass.toFixed(2), "g"],
          ["Color", hyd > 60 ? "Deep Blue" : hyd > 15 ? "Pale Cyan" : "Anhydrous White", ""],
          ["Formula Ratio", `1 : ${((5 * hyd) / 100).toFixed(1)}`, "CuSO₄:H₂O"],
        ],
        r1: hyd / 100,
        r2: waterMass / 15,
        curve: (x) => mBase + mBase * (90 / 159.6) * x,
        axes: ["Hydration %", "Mass (g)"],
        state: `${hyd}% hydrated (${(mBase + waterMass).toFixed(1)} g)`,
        title: hyd < 15 ? "Anhydrous White Powder" : "Hydrated Blue Crystals",
        body: `Anhydrous white CuSO₄ acts as a reliable chemical moisture test.`,
        sum: `hyd=${hyd}% -> mass=${(mBase + waterMass).toFixed(1)}g`,
        color: hyd > 40 ? "#0284C7" : "#CBD5E1",
      };
    },
  },
  {
    id: "chem-hs-flame-alkali-metals-water",
    title: "Group I Alkali Metals (Li, Na, K) in Water",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Periodic Trends",
    equation: "2 M(s) + 2 H₂O(l) → 2 MOH(aq) + H₂(g)↑",
    summary:
      "Drop Lithium, Sodium, or Potassium onto water to compare exothermic fizzing vigor and alkaline phenolphthalein color.",
    keyTakeaway:
      "Reactivity surges down Group 1 because larger atomic radius shields the outer valence electron, making ionization easier.",
    scene: "reaction_vessel",
    c1: ["Metal (1:Li, 2:Na, 3:K)", 1, 3, 1, "metal", 2],
    c2: ["Metal Mass", 0.2, 2.0, 0.2, "g", 0.6],
    calc: (idx, m) => {
      const metals = [
        { sym: "Li", ar: 6.94, label: "Steady Fizz", flame: "Crimson" },
        { sym: "Na", ar: 23.0, label: "Melts into Ball", flame: "Yellow" },
        { sym: "K", ar: 39.1, label: "Ignites Lilac Flame", flame: "Lilac" },
      ];
      const mt = metals[Math.min(2, Math.max(0, Math.round(idx) - 1))];
      const h2L = (m / mt.ar) * 0.5 * 24;
      return {
        m: [
          ["Metal", mt.sym, "Group I"],
          ["Observation", mt.label, ""],
          ["H₂ Evolved", h2L.toFixed(2), "L"],
          ["Flame", mt.flame, ""],
        ],
        r1: idx / 3,
        r2: Math.min(1, h2L / 2),
        curve: (x) => 30 + x * 70,
        axes: ["Down Group I", "Vigor"],
        state: `${mt.sym} + H₂O → ${mt.label} (${mt.flame})`,
        title: `${mt.sym}: ${mt.label}`,
        body: `Leaves alkaline ${mt.sym}OH turning water purple-pink in indicator.`,
        sum: `${mt.sym} -> ${mt.label}`,
        color: idx === 3 ? "#A855F7" : "#F59E0B",
      };
    },
  },
  {
    id: "chem-hs-paper-chromatography-amino",
    title: "Two-Solvent Rf Identification & Purity Check",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Analytical Chemistry",
    equation: "R_f = Distance_spot / Distance_solvent",
    summary:
      "Elute food dyes or amino acids to inspect single-spot purity vs. multi-spot impure mixtures via exact R_f values.",
    keyTakeaway:
      "Pure substances show exactly one distinct spot with fixed R_f in a chosen solvent; mixtures split into multiple spots.",
    scene: "reaction_vessel",
    c1: ["Solvent Front Run", 4, 16, 1, "cm", 12],
    c2: ["Dye Solubility Factor", 0.15, 0.9, 0.05, "", 0.65],
    calc: (front, rf) => {
      const spotCm = front * rf;
      return {
        m: [
          ["R_f Value", rf.toFixed(2), "ratio"],
          ["Spot Travel", spotCm.toFixed(1), "cm"],
          ["Solvent Front", `${front}`, "cm"],
          ["Rule", "R_f ≤ 1.00", "constant"],
        ],
        r1: rf,
        r2: front / 16,
        curve: (x) => (4 + x * 12) * rf,
        axes: ["Front (cm)", "Spot Travel (cm)"],
        state: `Spot ${spotCm.toFixed(1)} cm / Front ${front} cm → R_f = ${rf.toFixed(2)}`,
        title: "Fixed R_f Molecular Fingerprint",
        body: `Pencil baseline never dissolves in solvent unlike ink.`,
        sum: `front=${front}, spot=${spotCm.toFixed(1)} -> Rf=${rf.toFixed(2)}`,
      };
    },
  },
  {
    id: "chem-hs-ester-banana-flavor",
    title: "Esterification Synthesis & Fragrance Equilibrium",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Organic Synthesis",
    equation: "Carboxylic Acid + Alcohol ⇌ Ester + Water",
    summary:
      "Reflux ethanol and ethanoic acid with H₂SO₄ catalyst while removing water to drive sweet-smelling ester yield upward.",
    keyTakeaway:
      "Concentrated H₂SO₄ acts both as acid catalyst and dehydrating agent pulling equilibrium forward.",
    scene: "reaction_vessel",
    c1: ["Acid : Alcohol Ratio", 1, 5, 0.5, ":1", 2],
    c2: ["Water Removal %", 0, 90, 10, "%", 40],
    calc: (ratio, rem) => {
      const yieldPct = Math.min(96, 67 + (ratio - 1) * 5 + rem * 0.2);
      return {
        m: [
          ["Ester Yield", `${yieldPct.toFixed(1)}%`, "sweet aroma"],
          ["Excess Alcohol", `${ratio}:1`, "ratio"],
          ["H₂O Removed", `${rem}%`, "Le Chatelier"],
          ["Catalyst", "H₂SO₄", "conc."],
        ],
        r1: yieldPct / 100,
        r2: ratio / 5,
        curve: (x) => Math.min(96, 67 + x * 4 * 5 + rem * 0.2),
        axes: ["Alcohol Ratio", "Ester Yield %"],
        state: `Yield = ${yieldPct.toFixed(1)}% ethyl ethanoate`,
        title: "Le Chatelier Boosts Ester Yield",
        body: `Excess alcohol or water trapping breaks the 67% equilibrium ceiling.`,
        sum: `ratio=${ratio}, rem=${rem}% -> ${yieldPct.toFixed(1)}%`,
      };
    },
  },

  // ================= FSC / ICS · A-LEVEL / AP (+20 Chemistry) =================
  {
    id: "chem-ap-nernst-cell-conc",
    title: "Nernst Equation & Concentration Cells",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electrochemistry",
    equation: "E = E° − (0.0592 / n) log₁₀([Zn²⁺] / [Cu²⁺])",
    summary:
      "Shift Zn²⁺ anode vs. Cu²⁺ cathode molarities far from 1.0 M to measure live non-standard cell voltage at 298 K.",
    keyTakeaway:
      "Diluting product [Zn²⁺] or concentrating reactant [Cu²⁺] increases driving cell potential above E° = 1.10 V.",
    scene: "reaction_vessel",
    c1: ["Cathode [Cu²⁺]", 0.01, 2.0, 0.05, "M", 1.0],
    c2: ["Anode [Zn²⁺]", 0.01, 2.0, 0.05, "M", 0.1],
    calc: (cu, zn) => {
      const e = 1.1 - (0.0592 / 2) * Math.log10(zn / cu);
      return {
        m: [
          ["Cell Potential E", e.toFixed(3), "V"],
          ["Standard E°", "1.100", "V"],
          ["Ratio Q", (zn / cu).toFixed(2), "[Zn]/[Cu]"],
          ["ΔG", (-2 * 96.485 * e).toFixed(1), "kJ/mol"],
        ],
        r1: Math.min(1, e / 1.3),
        r2: cu / 2,
        curve: (x) => 1.1 - 0.0296 * Math.log10((0.01 + x * 1.99) / cu),
        axes: ["[Zn²⁺] (M)", "Cell Voltage (V)"],
        state: `Q = ${(zn / cu).toFixed(2)} → E = ${e.toFixed(3)} V`,
        title: e > 1.1 ? "Reactant-Rich Boost (>1.10 V)" : "Nernst Voltage Droop",
        body: `As battery runs, [Zn²⁺] climbs and [Cu²⁺] drops until E reaches 0.00 V.`,
        sum: `Cu=${cu}, Zn=${zn} -> E=${e.toFixed(3)}V`,
      };
    },
  },
  {
    id: "chem-ap-kp-kc-gas-relation",
    title: "Relating Kp and Kc Across Gas Moles Δn",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Chemical Equilibrium",
    equation: "K_p = K_c (R T)^Δn",
    summary:
      "Adjust reaction temperature and molar gas change Δn = n_prod − n_react to convert between Kc and Kp.",
    keyTakeaway:
      "Kp equals Kc ONLY when total gas moles remain identical across the reaction arrow (Δn = 0).",
    scene: "gas_phase",
    c1: ["Δn (Gas Moles)", -2, 2, 1, "mol", -2],
    c2: ["Temperature (T)", 250, 900, 25, "K", 500],
    c3: ["Given Kc", 0.1, 10, 0.2, "", 1.5],
    calc: (dn, T, kc) => {
      const rt = 0.08206 * T;
      const kp = kc * Math.pow(rt, dn);
      return {
        m: [
          ["Calculated Kp", kp < 0.01 || kp > 1000 ? kp.toExponential(2) : kp.toFixed(3), ""],
          ["Given Kc", kc.toFixed(2), ""],
          ["(RT)^Δn", Math.pow(rt, dn).toExponential(2), "factor"],
          ["Δn", `${dn}`, "mol"],
        ],
        r1: (dn + 2) / 4,
        r2: T / 900,
        curve: (x) => kc * Math.pow(0.08206 * (250 + x * 650), dn),
        axes: ["Temp (K)", "Kp"],
        state: `Δn=${dn}, T=${T} K → Kp = ${kp < 0.01 || kp > 1000 ? kp.toExponential(2) : kp.toFixed(3)}`,
        title: dn === 0 ? "Kp = Kc Exactly (Δn = 0)" : "Pressure–Molarity Conversion Factor",
        body: `Uses gas constant R = 0.08206 L·atm/(mol·K).`,
        sum: `dn=${dn}, T=${T}K -> Kp=${kp.toExponential(2)}`,
      };
    },
  },
  {
    id: "chem-ap-reaction-order-half-life",
    title: "Zero, 1st & 2nd Order Reaction Half-Life",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Chemical Kinetics",
    equation: "1st Order: t½ = ln(2)/k (Constant!)",
    summary:
      "Contrast how half-life stays rock-constant for 1st-order decay, shrinks for 0th-order, and lengthens for 2nd-order.",
    keyTakeaway:
      "Only first-order kinetics maintain identical successive half-lives regardless of remaining reactant concentration.",
    scene: "reaction_vessel",
    c1: ["Elapsed Time", 0, 60, 2, "s", 18],
    c2: ["Order (0, 1, or 2)", 0, 2, 1, "order", 1],
    calc: (t, ord) => {
      const c =
        ord === 0
          ? Math.max(0, 100 - 2.5 * t)
          : ord === 1
            ? 100 * Math.exp(-0.045 * t)
            : 100 / (1 + 0.06 * t);
      return {
        m: [
          ["Remaining [A]", `${c.toFixed(1)}%`, ""],
          ["Order", `${ord}`, "rate law"],
          ["t½ Behavior", ord === 1 ? "Constant" : ord === 0 ? "Shrinks" : "Doubles", ""],
          ["Time", `${t}`, "s"],
        ],
        r1: c / 100,
        r2: t / 60,
        curve: (x) => {
          const s = x * 60;
          return ord === 0
            ? Math.max(0, 100 - 2.5 * s)
            : ord === 1
              ? 100 * Math.exp(-0.045 * s)
              : 100 / (1 + 0.06 * s);
        },
        axes: ["Time (s)", "[A] %"],
        state: `Order ${ord} @ ${t} s: [A] = ${c.toFixed(1)}%`,
        title:
          ord === 1
            ? "First-Order Constant Half-Life"
            : ord === 0
              ? "Zero-Order Linear Drop"
              : "Second-Order Slowing Tail",
        body: `Straight-line plot distinguishes reaction order unambiguously.`,
        sum: `order=${ord}, t=${t}s -> ${c.toFixed(1)}%`,
      };
    },
  },
  {
    id: "chem-ap-michaelis-enzyme-kinetics-chem",
    title: "Steady-State Michaelis–Menten Saturation",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Catalytic Kinetics",
    equation: "v₀ = V_max [S] / (K_m + [S])",
    summary:
      "Saturate catalyst active sites from 1st-order linear slope into 0th-order V_max plateau.",
    keyTakeaway:
      "When substrate far exceeds K_m, every catalytic site stays occupied and rate saturates at V_max.",
    scene: "reaction_vessel",
    c1: ["Substrate [S]", 1, 100, 3, "mM", 20],
    c2: ["Michaelis K_m", 2, 40, 2, "mM", 15],
    calc: (s, km) => {
      const rate = (100 * s) / (km + s);
      return {
        m: [
          ["Rate (v/Vmax)", `${rate.toFixed(1)}%`, ""],
          ["Substrate [S]", `${s}`, "mM"],
          ["K_m", `${km}`, "mM"],
          ["Regime", s < km * 0.5 ? "~1st Order" : s > km * 4 ? "~0th Order" : "Mixed", ""],
        ],
        r1: rate / 100,
        r2: s / 100,
        curve: (x) => (100 * (1 + x * 99)) / (km + 1 + x * 99),
        axes: ["[S] (mM)", "% V_max"],
        state: `[S]=${s} mM, K_m=${km} mM → ${rate.toFixed(1)}% V_max`,
        title: "Active-Site Saturation Curve",
        body: `At [S] = K_m, catalyst runs at exactly 50% of maximum speed.`,
        sum: `S=${s}, Km=${km} -> ${rate.toFixed(1)}%`,
      };
    },
  },
  {
    id: "chem-ap-periodic-effective-nuclear",
    title: "Slater’s Shielding & Effective Nuclear Z_eff",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Atomic Structure",
    equation: "Z_eff = Z − σ_shielding",
    summary:
      "Step across Period 2 elements (Li → Ne) to track rising Z_eff pulling valence shells inward and lifting ionization energy.",
    keyTakeaway:
      "Adding electrons to the same shell shields poorly (~0.35 each), so Z_eff rises steadily across every period.",
    scene: "energy_orbital",
    c1: ["Atomic Number Z (3–10)", 3, 10, 1, "Z", 6],
    c2: ["Valence Orbital Scale", 1, 5, 1, "shell", 2],
    calc: (Z) => {
      const names = ["Li", "Be", "B", "C", "N", "O", "F", "Ne"];
      const el = names[Math.min(7, Math.max(0, Math.round(Z) - 3))];
      const sigma = 2 * 0.85 + (Z - 3) * 0.35;
      const zeff = Z - sigma;
      const radiusPm = 152 - (Z - 3) * 12;
      return {
        m: [
          ["Element", `${el} (Z=${Z})`, "Period 2"],
          ["Effective Z_eff", zeff.toFixed(2), ""],
          ["Shielding σ", sigma.toFixed(2), ""],
          ["Atomic Radius", `${radiusPm}`, "pm"],
        ],
        r1: zeff / 6,
        r2: radiusPm / 160,
        curve: (x) => 3 + x * 7 - (2 * 0.85 + x * 7 * 0.35),
        axes: ["Z (3..10)", "Z_eff"],
        state: `${el} (Z=${Z}): Z_eff = ${zeff.toFixed(2)} · Radius ≈ ${radiusPm} pm`,
        title: `${el}: Period 2 Contraction`,
        body: `Stronger net nuclear pull contracts the atom from Li (152 pm) to F (64 pm).`,
        sum: `Z=${Z} (${el}) -> Zeff=${zeff.toFixed(2)}`,
      };
    },
  },
  {
    id: "chem-ap-molecular-orbital-bond-order",
    title: "MO Diagram Bond Order & Paramagnetism",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Bonding",
    equation: "Bond Order = ½ (n_bonding − n_antibonding)",
    summary:
      "Fill bonding σ/π and antibonding σ*/π* molecular orbitals for B₂, C₂, N₂, O₂, F₂, and Ne₂.",
    keyTakeaway:
      "MO theory explains why O₂ has bond order 2 AND two unpaired π* electrons making liquid oxygen paramagnetic!",
    scene: "energy_orbital",
    c1: ["Valence Electrons (6–16)", 6, 16, 2, "e⁻", 12],
    c2: ["Field Magnet Test", 0, 10, 1, "T", 5],
    calc: (ve) => {
      const specs: Record<number, [string, number, string]> = {
        6: ["B₂", 1, "Paramagnetic (2e⁻)"],
        8: ["C₂", 2, "Diamagnetic"],
        10: ["N₂", 3, "Diamagnetic (Triple)"],
        12: ["O₂", 2, "Paramagnetic (2e⁻!)"],
        14: ["F₂", 1, "Diamagnetic"],
        16: ["Ne₂", 0, "Unstable (BO=0)"],
      };
      const [mol, bo, mag] = specs[ve] ?? ["O₂", 2, "Paramagnetic"];
      return {
        m: [
          ["Diatomic", mol, `${ve} val e⁻`],
          ["Bond Order", `${bo}`, "bonds"],
          ["Magnetism", mag, "MO spin"],
          ["Stability", bo > 0 ? "BOUND" : "DISSOCIATES", ""],
        ],
        r1: bo / 3,
        r2: ve / 16,
        curve: (x) => {
          const e = 6 + Math.round(x * 5) * 2;
          return specs[e]?.[1] ?? 1;
        },
        axes: ["Valence e⁻", "Bond Order"],
        state: `${mol}: Bond Order = ${bo} (${mag})`,
        title: `${mol}: ${mag}`,
        body: `Antibonding π* electrons explain O₂ paramagnetism where Lewis structures fail.`,
        sum: `${mol} -> BO=${bo}, ${mag}`,
      };
    },
  },
  {
    id: "chem-ap-henderson-buffer-capacity",
    title: "Buffer Capacity Against Added Strong Acid/Base",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Acids & Bases",
    equation: "pH = pK_a + log₁₀([A⁻] / [HA])",
    summary:
      "Challenge an acetic acid / acetate buffer with HCl or NaOH drops to watch pH hold steady until capacity breaks.",
    keyTakeaway:
      "Concentrated 1:1 conjugate acid/base buffers absorb huge H⁺/OH⁻ shocks near pH ≈ pK_a before collapsing.",
    scene: "reaction_vessel",
    c1: ["Buffer Concentration", 0.05, 0.5, 0.05, "M", 0.25],
    c2: ["Strong Base/Acid Δ", -0.2, 0.2, 0.02, "mol/L", 0.04],
    calc: (c, delta) => {
      const ha = Math.max(0.002, c - delta);
      const a = Math.max(0.002, c + delta);
      const ph = 4.76 + Math.log10(a / ha);
      return {
        m: [
          ["Buffer pH", ph.toFixed(2), "pH"],
          ["[A⁻] / [HA]", (a / ha).toFixed(2), "ratio"],
          ["Capacity Left", `${Math.max(0, 100 - (Math.abs(delta) / c) * 100).toFixed(0)}%`, ""],
          ["Buffer pK_a", "4.76", "acetate"],
        ],
        r1: ph / 12,
        r2: Math.min(1, Math.abs(delta) / c),
        curve: (x) => {
          const d = -c * 0.9 + x * 1.8 * c;
          return 4.76 + Math.log10(Math.max(0.005, c + d) / Math.max(0.005, c - d));
        },
        axes: ["Added Base", "pH"],
        state: `pH = ${ph.toFixed(2)} ([A⁻]/[HA] = ${(a / ha).toFixed(2)})`,
        title:
          Math.abs(ph - 4.76) < 1 ? "Flat Buffer Resistance Zone" : "Buffer Capacity Exhausted!",
        body: `Higher molarity buffer absorbs larger Δ before pH swings.`,
        sum: `C=${c}M, d=${delta} -> pH=${ph.toFixed(2)}`,
      };
    },
  },
  {
    id: "chem-ap-kinetics-arrhenius-plot",
    title: "Arrhenius Slope ln(k) vs. 1/T",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Reaction Kinetics",
    equation: "ln(k) = ln(A) − E_a / (R T)",
    summary:
      "Measure rate constant k across temperatures to extract exact activation barrier E_a from the linear slope −E_a/R.",
    keyTakeaway:
      "Lower activation energy E_a flattens the Arrhenius slope and accelerates reactions markedly at ambient temperatures.",
    scene: "energy_orbital",
    c1: ["Activation E_a", 25, 110, 5, "kJ/mol", 55],
    c2: ["Temperature (T)", 270, 450, 10, "K", 320],
    calc: (ea, T) => {
      const k = 1e8 * Math.exp(-(ea * 1000) / (8.314 * T));
      return {
        m: [
          ["Rate k", k.toExponential(2), "s⁻¹"],
          ["ln(k)", Math.log(k).toFixed(2), ""],
          ["Temp (T)", `${T}`, "K"],
          ["Slope −Ea/R", ((-ea * 1000) / 8.314).toFixed(0), "K"],
        ],
        r1: Math.min(1, k / 5),
        r2: (T - 270) / 180,
        curve: (x) => Math.log(1e8) - (ea * 1000) / (8.314 * (270 + x * 180)),
        axes: ["Temp (270–450 K)", "ln(k)"],
        state: `E_a=${ea} kJ/mol, ${T} K → k = ${k.toExponential(2)} s⁻¹`,
        title: "Linear ln(k) vs 1/T Extraction",
        body: `10 K heating roughly doubles rate near E_a ≈ 55 kJ/mol.`,
        sum: `Ea=${ea}, T=${T}K -> k=${k.toExponential(2)}`,
      };
    },
  },
  {
    id: "chem-ap-van-der-waals-real-gas",
    title: "Ideal vs. van der Waals Real Gas Z Factor",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "States of Matter",
    equation: "(P + a n²/V²)(V − n b) = n R T",
    summary:
      "Compress CO₂ or CH₄ to hundreds of atmospheres to observe negative attraction dips vs. positive volume repulsion (Z = PV/RT).",
    keyTakeaway:
      "At moderate high pressures, intermolecular attractions pull Z < 1; at extreme pressures, finite molecule volume pushes Z > 1.",
    scene: "gas_phase",
    c1: ["Pressure (P)", 1, 500, 15, "atm", 120],
    c2: ["Temp (T)", 220, 600, 20, "K", 310],
    calc: (P, T) => {
      const z = 1 - (0.38 * P) / (T * (1 + P / 350)) + (0.042 * P) / T;
      return {
        m: [
          ["Compressibility Z", z.toFixed(3), "PV/RT"],
          ["Deviation", `${((z - 1) * 100).toFixed(1)}%`, "from ideal"],
          ["Dominates", z < 1 ? "Attractions (a)" : "Excluded Vol (b)", ""],
          ["Pressure", `${P}`, "atm"],
        ],
        r1: Math.min(1, z / 1.5),
        r2: P / 500,
        curve: (x) => {
          const p = 1 + x * 499;
          return 1 - (0.38 * p) / (T * (1 + p / 350)) + (0.042 * p) / T;
        },
        axes: ["Pressure (atm)", "Z Factor"],
        state: `${P} atm, ${T} K → Z = ${z.toFixed(3)}`,
        title: z < 1 ? "Intermolecular Attractions Dip Z < 1" : "Molecular Volume Pushes Z > 1",
        body: `Ideal gases follow Z = 1.000 flat across all pressures.`,
        sum: `P=${P}atm, T=${T}K -> Z=${z.toFixed(3)}`,
      };
    },
  },
  {
    id: "chem-ap-diprotic-acid-titration",
    title: "Diprotic Acid Two-Equivalence Titration Curve",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Acid–Base Equilibria",
    equation: "H₂A → HA⁻ (pKa₁) → A²⁻ (pKa₂)",
    summary:
      "Titrate diprotic oxalic or carbonic acid with NaOH past both equivalence jumps and both half-equivalence buffer zones.",
    keyTakeaway:
      "A diprotic titration displays two distinct vertical pH equivalence jumps and two flat buffer regions at pK_a1 and pK_a2.",
    scene: "reaction_vessel",
    c1: ["NaOH Added", 0, 50, 1, "mL", 25],
    c2: ["pKa₂ − pKa₁ Gap", 2.0, 5.0, 0.5, "pH", 3.5],
    calc: (ml, gap) => {
      const pka1 = 2.5;
      const pka2 = 2.5 + gap;
      const ph =
        ml < 19
          ? pka1 + Math.log10(Math.max(0.05, ml) / Math.max(0.5, 20 - ml))
          : ml < 21
            ? (pka1 + pka2) / 2
            : ml < 39
              ? pka2 + Math.log10(Math.max(0.05, ml - 20) / Math.max(0.5, 40 - ml))
              : 11.8 + Math.log10(Math.max(0.1, ml - 39));
      return {
        m: [
          ["Measured pH", ph.toFixed(2), "pH"],
          ["1st Eq. Vol", "20.0", "mL"],
          ["2nd Eq. Vol", "40.0", "mL"],
          ["pKa₁ / pKa₂", `${pka1} / ${pka2.toFixed(1)}`, ""],
        ],
        r1: Math.min(1, ph / 14),
        r2: ml / 50,
        curve: (x) => {
          const v = x * 50;
          return v < 19
            ? pka1 + Math.log10(Math.max(0.05, v) / Math.max(0.5, 20 - v))
            : v < 21
              ? (pka1 + pka2) / 2
              : v < 39
                ? pka2 + Math.log10(Math.max(0.05, v - 20) / Math.max(0.5, 40 - v))
                : 11.8 + Math.log10(Math.max(0.1, v - 39));
        },
        axes: ["NaOH (0–50 mL)", "pH"],
        state: `${ml} mL NaOH → pH ${ph.toFixed(2)}`,
        title: "Dual Buffer & Equivalence Steps",
        body: `At 10 mL pH = pKa₁ (${pka1}); at 30 mL pH = pKa₂ (${pka2.toFixed(1)}).`,
        sum: `NaOH=${ml}mL -> pH=${ph.toFixed(2)}`,
      };
    },
  },
  {
    id: "chem-ap-aldol-ketone-tautomer",
    title: "Keto–Enol Tautomerism & Carbonyl Stability",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Organic Mechanisms",
    equation: "R−C(=O)−CH₃ ⇌ R−C(OH)=CH₂",
    summary:
      "Compare keto vs. enol equilibrium populations across simple ketones and conjugated 1,3-diketones.",
    keyTakeaway:
      "Normal ketones favor the stronger C=O keto form >99%, whereas intramolecular H-bonding stabilizes enols strongly in 1,3-diketones.",
    scene: "energy_orbital",
    c1: ["Conjugation Stab.", 0, 100, 10, "%", 75],
    c2: ["Solvent Polarity", 10, 100, 10, "%", 40],
    calc: (stab, pol) => {
      const enolPct = Math.min(92, Math.max(0.01, stab * 0.95 * (1.2 - pol / 180)));
      return {
        m: [
          ["Enol Form %", enolPct.toFixed(1), "%"],
          ["Keto Form %", (100 - enolPct).toFixed(1), "%"],
          ["H-Bond Ring", stab > 50 ? "6-Mem Chelate" : "None", ""],
          ["Solvent Polar", `${pol}%`, ""],
        ],
        r1: enolPct / 100,
        r2: stab / 100,
        curve: (x) => Math.min(92, x * 100 * 0.95 * (1.2 - pol / 180)),
        axes: ["Stabilization", "Enol %"],
        state: `${enolPct.toFixed(1)}% Enol / ${(100 - enolPct).toFixed(1)}% Keto`,
        title: enolPct > 50 ? "Chelated 6-Ring Stabilizes Enol" : "Keto C=O Predominates",
        body: `Rapid proton shift differs fundamentally from static resonance structures.`,
        sum: `stab=${stab}% -> Enol=${enolPct.toFixed(1)}%`,
      };
    },
  },
  {
    id: "chem-ap-carboxylic-ester-amides",
    title: "Acyl Derivative Reactivity Ladder",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Organic Synthesis",
    equation: "RCOCl > (RCO)₂O > RCOOR′ > RCONR₂",
    summary:
      "Test nucleophilic acyl substitution speed across acid chlorides, anhydrides, esters, and amides.",
    keyTakeaway:
      "Better leaving groups and weaker resonance donation make acyl chlorides react explosively faster than amides.",
    scene: "reaction_vessel",
    c1: ["Derivative (1:Cl 2:Anhyd 3:Ester 4:Amide)", 1, 4, 1, "class", 1],
    c2: ["Reaction Temp", 20, 90, 5, "°C", 25],
    calc: (cls, T) => {
      const names = ["Acyl Chloride", "Acid Anhydride", "Ester", "Amide"];
      const relSpeeds = [100, 45, 8, 1];
      const sp = relSpeeds[cls - 1] * Math.pow(1.4, (T - 25) / 15);
      return {
        m: [
          ["Acyl Class", names[cls - 1], ""],
          ["Relative Rate", sp.toFixed(0), "units"],
          ["Leaving Group", ["Cl⁻", "RCOO⁻", "RO⁻", "NH₂⁻"][cls - 1], ""],
          ["Temp", `${T}`, "°C"],
        ],
        r1: Math.min(1, sp / 200),
        r2: (5 - cls) / 4,
        curve: (x) => relSpeeds[Math.min(3, Math.floor(x * 3.99))],
        axes: ["Acyl Class (1–4)", "Rate"],
        state: `${names[cls - 1]} at ${T}°C → relative rate ${sp.toFixed(0)}`,
        title: `${names[cls - 1]} Reactivity`,
        body: `Weaker base leaving group = faster nucleophilic acyl substitution.`,
        sum: `${names[cls - 1]} -> rate=${sp.toFixed(0)}`,
      };
    },
  },
  {
    id: "chem-ap-beer-lambert-uvvis",
    title: "Beer–Lambert Law & Cu²⁺ Colorimetry",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Spectroscopy",
    equation: "A = ε · b · c",
    summary:
      "Shine red 650 nm light through blue copper(II) sulfate cuvettes to measure linear absorbance vs. concentration.",
    keyTakeaway:
      "Absorbance is strictly linear with molarity c up to A ≈ 1.2, letting chemists measure unknown concentrations cleanly.",
    scene: "wave_optics",
    c1: ["[Cu²⁺] Molarity", 0.02, 0.25, 0.01, "M", 0.12],
    c2: ["Cuvette Path (b)", 0.5, 2.0, 0.25, "cm", 1.0],
    calc: (c, b) => {
      const abs = 5.4 * b * c;
      const transPct = Math.pow(10, -abs) * 100;
      return {
        m: [
          ["Absorbance (A)", abs.toFixed(3), "AU"],
          ["Transmittance %", `${transPct.toFixed(1)}%`, ""],
          ["[Cu²⁺]", c.toFixed(2), "M"],
          ["Path (b)", b.toFixed(2), "cm"],
        ],
        r1: Math.min(1, abs / 2.2),
        r2: transPct / 100,
        curve: (x) => 5.4 * b * (0.02 + x * 0.23),
        axes: ["[Cu²⁺] (M)", "Absorbance A"],
        state: `A = ${abs.toFixed(3)} · ${transPct.toFixed(1)}% light exits cuvette`,
        title: "Linear Beer–Lambert Calibration",
        body: `T = 10^(−A) drops exponentially while A climbs linearly.`,
        sum: `c=${c}M -> A=${abs.toFixed(3)}`,
        color: "#0EA5E9",
      };
    },
  },
  {
    id: "chem-ap-osmolality-vanthoff",
    title: "van ’t Hoff Factor i & Osmotic Pressure",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Solutions",
    equation: "Π = i M R T",
    summary:
      "Compare glucose (i=1), NaCl (i=2), and CaCl₂ (i=3) osmotic pressures across semipermeable membranes.",
    keyTakeaway:
      "Dissociating ionic electrolytes generate i× more solute particles per mole, multiplying osmotic pressure proportionately.",
    scene: "reaction_vessel",
    c1: ["Solute Molarity (M)", 0.05, 0.5, 0.05, "M", 0.2],
    c2: ["van ’t Hoff i (1, 2, 3)", 1, 3, 1, "ions", 2],
    calc: (M, i) => {
      const piAtm = i * M * 0.08206 * 298;
      return {
        m: [
          ["Osmotic P (Π)", piAtm.toFixed(2), "atm"],
          ["Particle Conc.", (i * M).toFixed(2), "Osm/L"],
          ["Factor i", `${i}`, ["Glucose", "NaCl", "CaCl₂"][i - 1]],
          ["Molarity", M.toFixed(2), "M"],
        ],
        r1: Math.min(1, piAtm / 36),
        r2: i / 3,
        curve: (x) => i * (0.05 + x * 0.45) * 0.08206 * 298,
        axes: ["Molarity (M)", "Π (atm)"],
        state: `${["Glucose", "NaCl", "CaCl₂"][i - 1]} (${M} M) → Π = ${piAtm.toFixed(2)} atm`,
        title: "Colligative Ion Multiplication",
        body: `Membranes respond to total dissolved particle count, not chemical formula.`,
        sum: `M=${M}, i=${i} -> Pi=${piAtm.toFixed(2)}atm`,
      };
    },
  },
  {
    id: "chem-ap-grignard-carbonyl-add",
    title: "Grignard Synthesis: 1°, 2°, 3° Alcohols",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Organic Synthesis",
    equation: "R−MgBr + C=O → Alkoxide —[H₃O⁺]→ Alcohol",
    summary:
      "React methylmagnesium bromide with formaldehyde, ethanal, or acetone under anhydrous ether to selectively synthesize alcohol classes.",
    keyTakeaway:
      "Formaldehyde gives 1° alcohol, other aldehydes give 2°, and ketones give 3° alcohols while strictly requiring moisture-free ether.",
    scene: "reaction_vessel",
    c1: ["Carbonyl (1:HCHO 2:RCHO 3:Ketone)", 1, 3, 1, "type", 2],
    c2: ["Trace Water Impurities", 0, 100, 10, "%", 0],
    calc: (typ, h2o) => {
      const yields = Math.max(0, 92 - h2o * 0.92);
      const cls = ["1° Alcohol", "2° Alcohol", "3° Alcohol"][typ - 1];
      return {
        m: [
          ["Target Product", cls, ""],
          ["Isolated Yield", `${yields.toFixed(0)}%`, ""],
          ["H₂O Quench Loss", `${(h2o * 0.92).toFixed(0)}%`, "alkane waste"],
          ["Solvent", "Dry THF/Et₂O", ""],
        ],
        r1: yields / 100,
        r2: typ / 3,
        curve: (x) => Math.max(0, 92 - x * 92),
        axes: ["Moisture %", "Yield %"],
        state: `${cls} yield = ${yields.toFixed(0)}%`,
        title: h2o > 20 ? "Water Protolyses Grignard!" : `Clean C–C Coupling → ${cls}`,
        body: `Any H₂O protonates R⁻MgBr⁺ prematurely into useless alkane.`,
        sum: `type=${cls}, h2o=${h2o}% -> ${yields.toFixed(0)}%`,
      };
    },
  },
  {
    id: "chem-ap-clausius-clapeyron-vp",
    title: "Clausius–Clapeyron Vapor Pressure Curve",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Physical Chemistry",
    equation: "ln(P₂/P₁) = −(ΔH_vap / R)(1/T₂ − 1/T₁)",
    summary:
      "Raise liquid temperature to track exponential vapor pressure rise up to atmospheric boiling point.",
    keyTakeaway:
      "Boiling begins when liquid equilibrium vapor pressure reaches surrounding external pressure.",
    scene: "gas_phase",
    c1: ["Liquid Temp", 20, 110, 5, "°C", 75],
    c2: ["ΔH_vap", 25, 48, 2, "kJ/mol", 40.7],
    calc: (tC, dh) => {
      const T = tC + 273.15;
      const pAtm = Math.exp(((-dh * 1000) / 8.314) * (1 / T - 1 / 373.15));
      return {
        m: [
          ["Vapor Pressure", (pAtm * 101.3).toFixed(1), "kPa"],
          ["Atm Ratio", pAtm.toFixed(2), "atm"],
          ["Temp", `${tC}`, "°C"],
          ["ΔH_vap", dh.toFixed(1), "kJ/mol"],
        ],
        r1: Math.min(1, pAtm / 1.5),
        r2: (tC - 20) / 90,
        curve: (x) =>
          Math.exp(((-dh * 1000) / 8.314) * (1 / (293.15 + x * 90) - 1 / 373.15)) * 101.3,
        axes: ["Temp (20–110°C)", "VP (kPa)"],
        state: `${tC}°C → P_vap = ${(pAtm * 101.3).toFixed(1)} kPa`,
        title: pAtm >= 1 ? "At or Above Boiling Point" : "Sub-Boiling Evaporation",
        body: `Weaker intermolecular ΔH_vap yields higher vapor pressure at room temperature.`,
        sum: `T=${tC}°C -> VP=${(pAtm * 101.3).toFixed(1)}kPa`,
      };
    },
  },
  {
    id: "chem-ap-polyprotic-amino-zwitterion",
    title: "Amino Acid Zwitterion Isoelectric Point pI",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biochemistry / FSc",
    equation: "pI = ½ (pK_a1 + pK_a2)",
    summary:
      "Sweep bath pH across glycine from +1 cation through neutral dipolar zwitterion to −1 anion for electrophoresis migration.",
    keyTakeaway:
      "At exact isoelectric pH = pI, net electric charge is zero and amino acids stall motionless in electrophoresis.",
    scene: "energy_orbital",
    c1: ["Buffer pH", 1.0, 12.0, 0.2, "pH", 6.0],
    c2: ["Side Group Shift", 0, 2, 0.5, "Δ", 0],
    calc: (ph, sh) => {
      const pI = 6.0 + sh;
      const netQ = ph < 2.34 ? 1 : ph > 9.6 ? -1 : (pI - ph) / 4;
      const form = netQ > 0.25 ? "Cation (+)" : netQ < -0.25 ? "Anion (−)" : "Zwitterion (±0)";
      return {
        m: [
          ["Dominant Form", form, ""],
          ["Isoelectric pI", pI.toFixed(1), "pH"],
          ["Net Charge", netQ >= 0 ? `+${netQ.toFixed(2)}` : netQ.toFixed(2), "e"],
          ["Gel Drift", netQ > 0.15 ? "→ Cathode" : netQ < -0.15 ? "→ Anode" : "Stationary", ""],
        ],
        r1: (netQ + 1) / 2,
        r2: ph / 12,
        curve: (x) => {
          const p = 1 + x * 11;
          return 1 / (1 + Math.pow(10, p - 2.34)) - 1 / (1 + Math.pow(10, 9.6 + sh - p));
        },
        axes: ["pH (1–12)", "Net Charge"],
        state: `pH ${ph.toFixed(1)} → ${form} (pI = ${pI.toFixed(1)})`,
        title: form,
        body: `Zwitterion dominates between carboxylic pKa₁ (2.3) and amine pKa₂ (9.6).`,
        sum: `pH=${ph} -> ${form}`,
      };
    },
  },
  {
    id: "chem-ap-crystal-lattice-energy-charge",
    title: "Ionic Lattice Energy: Charge vs. Radius",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Chemical Bonding",
    equation: "U_lattice ∝ (q₁ · q₂) / (r₊ + r₋)",
    summary:
      "Compare NaCl (+1/−1) vs. MgO (+2/−2) Coulombic attraction and melting point resistance.",
    keyTakeaway:
      "Doubling both ion charges multiplies lattice energy ~4×, explaining why MgO melts at 2852°C vs. NaCl’s 801°C.",
    scene: "energy_orbital",
    c1: ["Cation × Anion |q₁q₂|", 1, 4, 1, "prod", 4],
    c2: ["Ion Separation r₀", 200, 350, 10, "pm", 210],
    calc: (qq, rPm) => {
      const latKj = (1.389e5 * qq * 1.748 * 0.88) / rPm;
      return {
        m: [
          ["Lattice Energy", latKj.toFixed(0), "kJ/mol"],
          ["Charge Product", `${qq}`, "|q₁q₂|"],
          ["Bond Length", `${rPm}`, "pm"],
          ["Est. Melt Pt", `${Math.round(latKj * 0.72)}`, "°C"],
        ],
        r1: Math.min(1, latKj / 4500),
        r2: qq / 4,
        curve: (x) => (1.389e5 * qq * 1.748 * 0.88) / (200 + x * 150),
        axes: ["Ion Spacing (pm)", "Lattice E"],
        state: `|q₁q₂|=${qq}, r₀=${rPm} pm → U = ${latKj.toFixed(0)} kJ/mol`,
        title: qq >= 4 ? "Ceramic Refractory MgO Strength" : "Standard Alkali Halide Lattice",
        body: `Electrostatic charge product dominates over small ionic size tweaks.`,
        sum: `qq=${qq}, r=${rPm} -> U=${latKj.toFixed(0)}kJ`,
      };
    },
  },
  {
    id: "chem-ap-snell-polarimetry-racemic",
    title: "Optical Polarimetry & Enantiomeric Excess %ee",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Stereochemistry",
    equation: "%ee = ([α]_obs / [α]_pure) × 100%",
    summary:
      "Measure polarized light rotation through mixtures of (+)- and (−)-enantiomers vs. optically inactive 50:50 racemates.",
    keyTakeaway:
      "A 50:50 racemic mixture cancels clockwise and counter-clockwise rotations to exact 0.0° net optical activity.",
    scene: "wave_optics",
    c1: ["(+)-Enantiomer %", 0, 100, 5, "%", 75],
    c2: ["Sample Tube Path", 1, 3, 0.5, "dm", 1],
    calc: (posPct, dm) => {
      const ee = Math.abs(posPct - (100 - posPct));
      const obsDeg = ((posPct - 50) / 50) * 42 * dm;
      return {
        m: [
          ["Observed [α]", `${obsDeg >= 0 ? "+" : ""}${obsDeg.toFixed(1)}`, "°"],
          ["Enantiomer Excess", `${ee}%`, "ee"],
          ["Composition", `${posPct}% (+) / ${100 - posPct}% (−)`, ""],
          ["Mixture", ee === 0 ? "RACEMIC (0°)" : "OPTICALLY ACTIVE", ""],
        ],
        r1: ee / 100,
        r2: posPct / 100,
        ang: obsDeg,
        curve: (x) => ((x * 100 - 50) / 50) * 42 * dm,
        axes: ["%(+) Enantiomer", "Rotation (°)"],
        state: `${posPct}% (+) → α = ${obsDeg >= 0 ? "+" : ""}${obsDeg.toFixed(1)}° (${ee}% ee)`,
        title: ee === 0 ? "Racemic Mixture Cancels Net Spin" : "Chiral Rotation Measured",
        body: `Pure single enantiomers rotate light maximally (±42°).`,
        sum: `pos=${posPct}% -> α=${obsDeg.toFixed(1)}°`,
      };
    },
  },
  {
    id: "chem-ap-nuclear-binding-mass-defect",
    title: "Nuclear Mass Defect & E = Δm c² Binding",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Nuclear Chemistry",
    equation: "ΔE = (Z m_p + N m_n − m_nuc) c²",
    summary:
      "Compare assembled helium-4, carbon-12, and iron-56 nuclei against free protons and neutrons to compute mass defect energy.",
    keyTakeaway:
      "A tiny missing fraction of nucleon mass converts directly into massive binding energy peaking near ⁵⁶Fe.",
    scene: "energy_orbital",
    c1: ["Mass Number A", 4, 238, 4, "nucleons", 56],
    c2: ["Binding Mode", 1, 2, 1, "curve", 1],
    calc: (A) => {
      const bePerNuc = A < 56 ? 8.8 - 6 * Math.exp(-A / 14) : 8.8 - (A - 56) * 0.0068;
      const totalMev = A * bePerNuc;
      return {
        m: [
          ["BE / Nucleon", bePerNuc.toFixed(2), "MeV"],
          ["Total Binding E", totalMev.toFixed(0), "MeV"],
          ["Mass Defect Δm", (totalMev / 931.5).toFixed(3), "u"],
          ["Nucleons A", `${A}`, ""],
        ],
        r1: bePerNuc / 9.2,
        r2: A / 238,
        curve: (x) => {
          const a = 4 + x * 234;
          return a < 56 ? 8.8 - 6 * Math.exp(-a / 14) : 8.8 - (a - 56) * 0.0068;
        },
        axes: ["Mass A", "BE/A (MeV)"],
        state: `A=${A}: ${bePerNuc.toFixed(2)} MeV/nucleon (Total ${totalMev.toFixed(0)} MeV)`,
        title:
          Math.abs(A - 56) < 12
            ? "Iron-56 Peak Nuclear Stability"
            : A < 56
              ? "Fusion Releases Energy Toward Fe"
              : "Fission Releases Energy Toward Fe",
        body: `Both fusing light nuclei and splitting uranium move toward higher binding stability.`,
        sum: `A=${A} -> BE/A=${bePerNuc.toFixed(2)}MeV`,
      };
    },
  },
];

export const CHEMISTRY_SCALE_B: ScaleLabSpec[] = ITEMS.map(buildScaleSpec);
