import { buildScaleSpec, CompactSpecInput } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

const ITEMS: CompactSpecInput[] = [
  // ================= MIDDLE SCHOOL (+20 Chemistry) =================
  {
    id: "chem-ms-rust-barrier-protect",
    title: "Iron Rusting Conditions & Barrier Coating",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Chemical Change",
    equation: "4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O",
    summary:
      "Expose iron nails to dry air, boiled oil-sealed water, or salty wet air to identify both rusting requirements.",
    keyTakeaway:
      "Iron rusts rapidly only when BOTH water AND oxygen are present; salt speeds up electron transfer.",
    scene: "reaction_vessel",
    c1: ["Humidity / Salt %", 0, 100, 5, "%", 70],
    c2: ["Exposure Days", 1, 30, 1, "days", 14],
    mode: ["Bare Iron Nail", "Oil-Sealed / Painted"],
    calc: (hum, days, _v, mode) => {
      const rate = mode === "a" ? (hum / 100) * 1.4 : 0.03;
      const rustPct = Math.min(100, rate * days * 2.5);
      return {
        m: [
          ["Rust Coverage", `${rustPct.toFixed(0)}%`, "Fe₂O₃"],
          ["Moisture", `${hum}%`, ""],
          ["Exposure", `${days}`, "days"],
          ["Protection", mode === "a" ? "None" : "Barrier", "coat"],
        ],
        r1: rustPct / 100,
        r2: hum / 100,
        curve: (x) => Math.min(100, rate * (1 + x * 29) * 2.5),
        axes: ["Days", "Rust %"],
        state: `${rustPct.toFixed(0)}% rust after ${days} days (${mode === "a" ? "Bare" : "Coated"})`,
        title: mode === "a" ? "Water + O₂ Drives Corrosion" : "Paint/Oil Blocks O₂ & Water",
        body: `Sealed barrier drops corrosion by over 95%.`,
        sum: `hum=${hum}%, d=${days} -> ${rustPct.toFixed(0)}%`,
        color: "#EA580C",
      };
    },
  },
  {
    id: "chem-ms-vinegar-baking-soda",
    title: "Baking Soda + Vinegar CO₂ Gas Inflation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Acids & Bases",
    equation: "NaHCO₃ + CH₃COOH → CO₂↑ + H₂O + NaCH₃COO",
    summary:
      "React spoonfuls of baking soda in vinegar to inflate a balloon and check which reactant limits total gas.",
    keyTakeaway:
      "When one reactant runs out, excess of the second reagent cannot produce extra CO₂ gas bubbles.",
    scene: "reaction_vessel",
    c1: ["Baking Soda", 2, 24, 2, "g", 10],
    c2: ["Vinegar Volume", 20, 200, 10, "mL", 100],
    calc: (sodaG, vinMl) => {
      const molSoda = sodaG / 84;
      const molAcid = (vinMl / 1000) * 0.83;
      const molCo2 = Math.min(molSoda, molAcid);
      const volL = molCo2 * 24.0;
      const lim = molSoda < molAcid ? "Baking Soda" : "Vinegar";
      return {
        m: [
          ["CO₂ Balloon Vol", volL.toFixed(2), "L"],
          ["Moles CO₂", molCo2.toFixed(3), "mol"],
          ["Limiting Reagent", lim, ""],
          ["Balloon Dia", `${(Math.cbrt(volL) * 14).toFixed(1)}`, "cm"],
        ],
        r1: Math.min(1, volL / 4.5),
        r2: molSoda / 0.3,
        curve: (x) => Math.min((2 + x * 22) / 84, molAcid) * 24,
        axes: ["Baking Soda (g)", "CO₂ (L)"],
        state: `${volL.toFixed(2)} L CO₂ produced · Limited by ${lim}`,
        title: `Limiting Reactant: ${lim}`,
        body: `Gas volume plateaus once all acetic acid or bicarbonate finishes reacting.`,
        sum: `soda=${sodaG}g, vin=${vinMl}mL -> ${volL.toFixed(2)}L`,
      };
    },
  },
  {
    id: "chem-ms-red-cabbage-indicator",
    title: "Red Cabbage Natural pH Color Spectrum",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Acids & Alkalis",
    equation: "Anthocyanin shifts Pink → Violet → Blue → Yellow",
    summary:
      "Drop lemon juice, milk, pure water, soap, and bleach into purple cabbage extract to read household pH.",
    keyTakeaway:
      "Natural anthocyanin pigments turn pink-red in acids (pH < 7), violet at neutral 7, and teal-yellow in bases.",
    scene: "reaction_vessel",
    c1: ["Solution pH", 1, 14, 0.5, "pH", 7.0],
    c2: ["Drops Indicator", 2, 20, 2, "drops", 8],
    calc: (ph, drops) => {
      const col =
        ph < 3.5
          ? "Crimson Red"
          : ph < 6.5
            ? "Magenta-Violet"
            : ph < 7.8
              ? "Deep Purple"
              : ph < 11
                ? "Teal Blue"
                : "Lime Yellow";
      const hex =
        ph < 3.5
          ? "#E11D48"
          : ph < 6.5
            ? "#A855F7"
            : ph < 7.8
              ? "#6366F1"
              : ph < 11
                ? "#0D9488"
                : "#CA8A04";
      return {
        m: [
          ["Solution pH", ph.toFixed(1), "pH"],
          ["Indicator Color", col, "anthocyanin"],
          ["Category", ph < 6.8 ? "ACID" : ph > 7.2 ? "ALKALI" : "NEUTRAL", ""],
          ["Drops", `${drops}`, ""],
        ],
        r1: drops / 20,
        r2: ph / 14,
        curve: (x) => Math.abs(1 + x * 13 - 7),
        axes: ["pH (1–14)", "Acidity/Alkalinity"],
        state: `pH ${ph.toFixed(1)} → ${col}`,
        title: col,
        body: `${ph < 7 ? "Acidic H⁺ ions" : ph > 7 ? "Basic OH⁻ ions" : "Neutral H₂O"} shift pigment conjugation.`,
        sum: `pH=${ph} -> ${col}`,
        color: hex,
      };
    },
  },
  {
    id: "chem-ms-sugar-temp-dissolve",
    title: "Sugar vs. Salt Solubility with Temperature",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Solutions",
    equation: "Max Solute (g / 100 mL Water)",
    summary:
      "Stir sucrose or table salt into cold vs. hot beakers to compare solubility growth curves.",
    keyTakeaway:
      "Warm water boosts sugar solubility dramatically, whereas NaCl solubility changes very slightly.",
    scene: "gas_phase",
    c1: ["Water Temp", 10, 90, 5, "°C", 45],
    c2: ["Solute Added", 20, 400, 10, "g/100mL", 180],
    mode: ["Sucrose (Sugar)", "Table Salt (NaCl)"],
    calc: (t, added, _v, mode) => {
      const maxG = mode === "a" ? 175 + 2.6 * t : 35.5 + 0.04 * t;
      const dissolved = Math.min(added, maxG);
      const excess = Math.max(0, added - maxG);
      return {
        m: [
          ["Max Soluble", maxG.toFixed(1), "g/100mL"],
          ["Dissolved", dissolved.toFixed(1), "g"],
          ["Settled Solid", excess.toFixed(1), "g"],
          ["State", excess > 0 ? "SATURATED" : "UNSATURATED", ""],
        ],
        r1: Math.min(1, dissolved / maxG),
        r2: t / 90,
        curve: (x) => (mode === "a" ? 175 + 2.6 * (10 + x * 80) : 35.5 + 0.04 * (10 + x * 80)),
        axes: ["Temp (°C)", "Max Solute (g)"],
        state:
          excess > 0
            ? `Saturated! ${excess.toFixed(0)} g crystal settles`
            : `All ${added} g dissolves cleanly`,
        title: excess > 0 ? "Saturation Limit Reached" : "Clear Unsaturated Solution",
        body: `At ${t}°C, limit is ${maxG.toFixed(1)} g per 100 mL water.`,
        sum: `T=${t}°C, ${mode === "a" ? "Sugar" : "Salt"} -> max ${maxG.toFixed(0)}g`,
      };
    },
  },
  {
    id: "chem-ms-water-electrolysis-intro",
    title: "Water Splitting Gas Ratio (2 H₂ : 1 O₂)",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Electrochemistry",
    equation: "2H₂O(l) → 2H₂(g) + O₂(g)",
    summary:
      "Pass DC electricity through acidified water and compare collected hydrogen vs. oxygen test-tube gas heights.",
    keyTakeaway:
      "Water formula H₂O directly guarantees twice as much hydrogen gas volume at the cathode as oxygen at the anode.",
    scene: "reaction_vessel",
    c1: ["Battery Voltage", 3, 12, 1, "V", 9],
    c2: ["Run Time", 10, 120, 10, "s", 60],
    calc: (v, sec) => {
      const o2Ml = (v - 1.5) * sec * 0.05;
      const h2Ml = o2Ml * 2;
      return {
        m: [
          ["H₂ Cathode Vol", h2Ml.toFixed(1), "mL"],
          ["O₂ Anode Vol", o2Ml.toFixed(1), "mL"],
          ["Gas Ratio", "2 : 1", "H₂:O₂"],
          ["Voltage", `${v}`, "V"],
        ],
        r1: Math.min(1, h2Ml / 120),
        r2: Math.min(1, o2Ml / 60),
        curve: (x) => (v - 1.5) * (10 + x * 110) * 0.1,
        axes: ["Time (s)", "Total Gas (mL)"],
        state: `Cathode H₂ = ${h2Ml.toFixed(1)} mL vs Anode O₂ = ${o2Ml.toFixed(1)} mL`,
        title: "Exact 2:1 Molecular Ratio Visualized",
        body: `2 moles H₂ form per 1 mole O₂, proving H₂O composition.`,
        sum: `V=${v}V, t=${sec}s -> H2=${h2Ml.toFixed(1)}mL`,
      };
    },
  },
  {
    id: "chem-ms-magnetic-sand-iron-sep",
    title: "Mixture Separation: Magnet, Sieve & Filter",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Separation Techniques",
    equation: "Physical Properties Isolate Mixture Parts",
    summary:
      "Separate iron filings, sand, and dissolved salt sequentially using magnetism, water dissolution, and filtration.",
    keyTakeaway:
      "Every component keeps its original physical properties in a mixture—magnetism pulls iron, water dissolves salt, and filter paper traps sand.",
    scene: "reaction_vessel",
    c1: ["Iron Filings %", 5, 50, 5, "%", 25],
    c2: ["Dissolved Salt %", 5, 45, 5, "%", 20],
    mode: ["Magnet First (Clean)", "Add Water First (Messy)"],
    calc: (fe, salt, _v, mode) => {
      const sand = 100 - fe - salt;
      const purity = mode === "a" ? 99 : 76;
      return {
        m: [
          ["Iron Recovered", `${fe}%`, "magnet"],
          ["Sand Filtered", `${sand}%`, "residue"],
          ["Salt Evaporated", `${salt}%`, "filtrate"],
          ["Purity", `${purity}%`, "method"],
        ],
        r1: purity / 100,
        r2: sand / 90,
        curve: (x) => (mode === "a" ? 99 : 65 + x * 20),
        axes: ["Step Progress", "Purity %"],
        state: `Separated ${fe}% Fe + ${sand}% sand + ${salt}% salt (${purity}% purity)`,
        title: mode === "a" ? "Optimal Sequential Separation" : "Wet Iron Clumps Trap Sand",
        body: `Dry magnetic extraction first yields nearly 100% pure separation.`,
        sum: `Fe=${fe}%, Salt=${salt}% -> Purity=${purity}%`,
      };
    },
  },
  {
    id: "chem-ms-limewater-co2-test",
    title: "Limewater Milky Test for CO₂ Breath",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Gas Tests",
    equation: "Ca(OH)₂(aq) + CO₂(g) → CaCO₃(s)↓ + H₂O",
    summary:
      "Bubble exhaled breath into clear calcium hydroxide (limewater) to precipitate milky white chalk clouds.",
    keyTakeaway:
      "Exhaled air contains ~4% CO₂, turning clear limewater milky via insoluble calcium carbonate formation.",
    scene: "reaction_vessel",
    c1: ["Breath Flow Time", 2, 40, 2, "s", 15],
    c2: ["CO₂ % in Gas", 0.04, 8.0, 0.5, "%", 4.0],
    calc: (sec, pct) => {
      const chalkMg = Math.min(120, sec * pct * 0.7);
      const cloudy = Math.min(100, chalkMg * 0.9);
      return {
        m: [
          ["Turbidity (Milkiness)", `${cloudy.toFixed(0)}%`, "CaCO₃"],
          ["Precipitate Mass", chalkMg.toFixed(1), "mg"],
          ["CO₂ Conc.", `${pct.toFixed(1)}%`, "gas"],
          ["Time", `${sec}`, "s"],
        ],
        r1: cloudy / 100,
        r2: pct / 8,
        curve: (x) => Math.min(100, (2 + x * 38) * pct * 0.63),
        axes: ["Bubbling (s)", "Cloudiness %"],
        state:
          cloudy > 25
            ? `Milky CaCO₃ precipitate (${cloudy.toFixed(0)}%)!`
            : "Nearly clear (low CO₂)",
        title: cloudy > 25 ? "Positive CO₂ Test (Milky Chalk)" : "Trace Ambient Air CO₂",
        body: `Room air (0.04% CO₂) barely clouds limewater compared to 4% exhaled breath.`,
        sum: `CO2=${pct}%, t=${sec}s -> ${cloudy.toFixed(0)}%`,
        color: "#E2E8F0",
      };
    },
  },
  {
    id: "chem-ms-sublimation-dry-ice",
    title: "Sublimation of Dry Ice & Iodine Crystals",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "States of Matter",
    equation: "CO₂(s) → CO₂(g)  (Skips Liquid at 1 atm)",
    summary:
      "Warm solid dry ice (CO₂) or iodine crystals at 1 atm to watch direct solid-to-gas phase transition.",
    keyTakeaway:
      "Sublimation skips melting into liquid whenever triple-point pressure lies above room atmospheric pressure.",
    scene: "gas_phase",
    c1: ["Room Temp", -90, 50, 5, "°C", 20],
    c2: ["Chamber Pressure", 0.5, 6.0, 0.25, "atm", 1.0],
    calc: (t, p) => {
      const liquidPossible = p >= 5.11;
      const rate = Math.max(0, (t + 78.5) * 0.8);
      return {
        m: [
          ["Chamber P", p.toFixed(2), "atm"],
          ["Temp", `${t}`, "°C"],
          ["Pathway", liquidPossible ? "Melts to Liquid CO₂" : "Sublimes Solid→Gas", "phase"],
          ["Gas Rate", rate.toFixed(0), "mL/s"],
        ],
        r1: Math.min(1, rate / 100),
        r2: p / 6,
        curve: (x) => Math.max(0, (-90 + x * 140 + 78.5) * 0.8),
        axes: ["Temp (°C)", "Sublimation Rate"],
        state: liquidPossible
          ? "Above 5.1 atm: Liquid CO₂ forms!"
          : `At ${p.toFixed(1)} atm: Direct solid → gas sublimation`,
        title: liquidPossible ? "Above Triple Point Pressure" : "Direct Sublimation Regime",
        body: `CO₂ triple point is 5.11 atm, so dry ice never melts on an open lab bench.`,
        sum: `T=${t}°C, P=${p}atm -> ${liquidPossible ? "Liquid" : "Sublimes"}`,
      };
    },
  },
  {
    id: "chem-ms-rusting-galvanize-zinc",
    title: "Sacrificial Zinc Galvanizing Protection",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Metals & Corrosion",
    equation: "Zn oxidizes preferentially to protect Fe",
    summary:
      "Scratch an iron plate coated in zinc (galvanized) vs. tin to see why scratched zinc still protects exposed steel.",
    keyTakeaway:
      "More reactive zinc acts as a sacrificial anode donating electrons to iron even across a scratch.",
    scene: "reaction_vessel",
    c1: ["Scratch Exposure Days", 5, 60, 5, "days", 25],
    c2: ["Salt Spray Level", 1, 10, 1, "scale", 6],
    mode: ["Zinc Coated (Galvanized)", "Tin Can Coated (Scratched)"],
    calc: (days, salt, _v, mode) => {
      const ironRust =
        mode === "a" ? Math.max(0, (days - 40) * 0.2) : Math.min(100, days * salt * 0.35);
      return {
        m: [
          ["Iron Rust %", `${ironRust.toFixed(0)}%`, "damage"],
          ["Coating", mode === "a" ? "Sacrificial Zn" : "Barrier Sn", ""],
          ["Salt Level", `${salt}/10`, ""],
          ["Status", ironRust < 10 ? "PROTECTED" : "RUSTING", "hull"],
        ],
        r1: ironRust / 100,
        r2: days / 60,
        curve: (x) =>
          mode === "a"
            ? Math.max(0, (5 + x * 55 - 40) * 0.2)
            : Math.min(100, (5 + x * 55) * salt * 0.35),
        axes: ["Days", "Iron Rust %"],
        state: `${mode === "a" ? "Galvanized steel protected" : "Scratched tin accelerates iron rust"}: ${ironRust.toFixed(0)}%`,
        title: mode === "a" ? "Zinc Sacrifices Itself First" : "Scratched Tin Speeds Iron Rust",
        body: `Zn is higher on the reactivity series than Fe, whereas Sn is lower.`,
        sum: `${mode === "a" ? "Zn" : "Sn"}, d=${days} -> rust ${ironRust.toFixed(0)}%`,
      };
    },
  },
  {
    id: "chem-ms-crystal-seed-cooling",
    title: "Slow vs. Fast Cooling Crystal Size",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Crystallization",
    equation: "Slow Cooling → Few Nuclei → Large Crystals",
    summary:
      "Cool hot saturated alum or copper sulfate solutions quickly in ice vs. slowly overnight to grow crystal sizes.",
    keyTakeaway:
      "Slow cooling lets ions diffuse patiently onto existing lattice seeds, forming large geometric crystals.",
    scene: "energy_orbital",
    c1: ["Cooling Time", 2, 48, 2, "hrs", 24],
    c2: ["Initial Saturation", 60, 100, 5, "%", 90],
    calc: (hrs, sat) => {
      const sizeMm = hrs * 0.45 * (sat / 80);
      return {
        m: [
          ["Crystal Size", sizeMm.toFixed(1), "mm"],
          ["Cooling Span", `${hrs}`, "hrs"],
          ["Nucleation Sites", `${Math.max(2, Math.round(120 / hrs))}`, "seeds"],
          ["Saturation", `${sat}%`, ""],
        ],
        r1: Math.min(1, sizeMm / 28),
        r2: hrs / 48,
        curve: (x) => (2 + x * 46) * 0.45 * (sat / 80),
        axes: ["Cool Time (hrs)", "Crystal (mm)"],
        state: `${hrs} hr cooling grows ${sizeMm.toFixed(1)} mm single crystals`,
        title: hrs > 18 ? "Large Slow-Grown Facets" : "Tiny Rapid-Freeze Microcrystals",
        body: `Rapid ice quenching triggers dozens of tiny seeds simultaneously.`,
        sum: `cool=${hrs}h -> ${sizeMm.toFixed(1)}mm`,
      };
    },
  },
  {
    id: "chem-ms-surface-area-tablet",
    title: "Crushed Powder vs. Whole Tablet Fizz Rate",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Reaction Speed",
    equation: "Smaller Pieces → Larger Exposed Surface Area",
    summary:
      "Drop whole, quartered, or finely powdered fizzing antacid tablets into water to time reaction completion.",
    keyTakeaway:
      "Grinding a solid multiplies surface area exposed to water collisions, finishing the reaction much faster.",
    scene: "reaction_vessel",
    c1: ["Particle Size (Pieces)", 1, 64, 1, "cuts", 16],
    c2: ["Water Temp", 10, 60, 5, "°C", 25],
    calc: (pieces, temp) => {
      const areaFactor = Math.cbrt(pieces);
      const timeSec = Math.max(3, (65 / areaFactor) * Math.pow(0.85, (temp - 20) / 5));
      return {
        m: [
          ["Finish Time", timeSec.toFixed(1), "s"],
          ["Surface Boost", `${areaFactor.toFixed(2)}×`, "area"],
          ["Division", `${pieces}×`, "pieces"],
          ["Temp", `${temp}`, "°C"],
        ],
        r1: Math.min(1, areaFactor / 4),
        r2: Math.min(1, 65 / timeSec / 4),
        curve: (x) => Math.max(3, (65 / Math.cbrt(1 + x * 63)) * Math.pow(0.85, (temp - 20) / 5)),
        axes: ["Subdivision", "Time (s)"],
        state: `${pieces} pieces (${areaFactor.toFixed(1)}× area) finishes in ${timeSec.toFixed(1)} s`,
        title: "Surface Area Accelerates Collisions",
        body: `Total gas stays identical, only reaction speed surges.`,
        sum: `pieces=${pieces}, T=${temp}°C -> ${timeSec.toFixed(1)}s`,
      };
    },
  },
  {
    id: "chem-ms-soil-ph-liming",
    title: "Soil pH Testing & Agricultural Liming",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Environmental Chemistry",
    equation: "CaCO₃ + 2H⁺(soil) → Ca²⁺ + H₂O + CO₂",
    summary:
      "Measure acidic farm soil pH and spread crushed limestone doses to reach optimal crop nutrient uptake (pH 6.5).",
    keyTakeaway:
      "Adding basic calcium carbonate neutralizes excess soil acidity toward optimal pH 6.2–7.0.",
    scene: "reaction_vessel",
    c1: ["Initial Soil pH", 4.0, 7.5, 0.2, "pH", 4.8],
    c2: ["Limestone Added", 0, 10, 0.5, "tons/ha", 3.5],
    calc: (ph0, lime) => {
      const finalPh = Math.min(7.8, ph0 + lime * 0.42);
      const yieldPct = Math.max(30, 100 - Math.pow(finalPh - 6.6, 2) * 24);
      return {
        m: [
          ["Treated pH", finalPh.toFixed(2), "pH"],
          ["Crop Uptake", `${yieldPct.toFixed(0)}%`, "nutrients"],
          ["Lime Dose", lime.toFixed(1), "t/ha"],
          ["Start pH", ph0.toFixed(1), ""],
        ],
        r1: finalPh / 8,
        r2: yieldPct / 100,
        curve: (x) => Math.min(7.8, ph0 + x * 10 * 0.42),
        axes: ["Lime (t/ha)", "Soil pH"],
        state: `pH ${ph0.toFixed(1)} → ${finalPh.toFixed(2)} (${yieldPct.toFixed(0)}% crop nutrient availability)`,
        title: yieldPct > 90 ? "Optimal Soil pH Reached" : "Needs Neutralization Adjustment",
        body: `Limestone buffers toxic Al³⁺ acidity.`,
        sum: `ph0=${ph0}, lime=${lime} -> ph=${finalPh.toFixed(2)}`,
      };
    },
  },
  {
    id: "chem-ms-candle-wax-mass-conservation",
    title: "Closed Flask Candle Burn & Mass Conservation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Conservation of Mass",
    equation: "Σ Mass(Reactants + O₂) = Σ Mass(CO₂ + H₂O)",
    summary:
      "Burn a candle inside a sealed glass jar on a digital balance vs. an open tray to resolve where lost wax goes.",
    keyTakeaway:
      "Wax does not vanish—inside a sealed jar capturing escaping CO₂ and H₂O vapor, total scale mass reads unchanged.",
    scene: "reaction_vessel",
    c1: ["Wax Burned", 0.5, 5.0, 0.5, "g", 2.0],
    c2: ["Jar Air Mass", 150, 300, 10, "g", 220],
    mode: ["Sealed Flask (Closed)", "Open Scale (Gas Escapes)"],
    calc: (wax, jar, _v, mode) => {
      const gasFormed = wax * 4.5;
      const scaleChange = mode === "a" ? 0 : -wax;
      return {
        m: [
          ["Scale ΔMass", `${scaleChange === 0 ? "0.00" : scaleChange.toFixed(2)}`, "g"],
          ["Wax Consumed", `${wax.toFixed(1)}`, "g"],
          ["CO₂ + H₂O Gas", gasFormed.toFixed(1), "g"],
          ["System", mode === "a" ? "Sealed" : "Open", "balance"],
        ],
        r1: wax / 5,
        r2: mode === "a" ? 0.5 : 0.1,
        curve: (x) => (mode === "a" ? jar : jar - x * wax),
        axes: ["Burn Time", "Scale Mass (g)"],
        state:
          mode === "a"
            ? `Sealed scale Δm = 0.00 g (${gasFormed.toFixed(1)} g gases trapped)`
            : `Open scale drops −${wax.toFixed(1)} g as gas escapes`,
        title:
          mode === "a" ? "Lavoisier Mass Conservation Verified" : "Escaping Gases Fool Open Scales",
        body: `Burning 1 g paraffin combines with ~3.5 g O₂ to yield ~4.5 g CO₂ + H₂O.`,
        sum: `${mode === "a" ? "Closed" : "Open"}, wax=${wax}g -> dm=${scaleChange}g`,
      };
    },
  },
  {
    id: "chem-ms-atom-count-balance",
    title: "Atom Counting & Simple Equation Balancing",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Chemical Equations",
    equation: "2 H₂ + O₂ → 2 H₂O  (Atoms Conserved)",
    summary:
      "Dial stoichiometric multipliers on hydrogen and oxygen molecules to match product H₂O atoms cleanly.",
    keyTakeaway:
      "Balanced equations preserve the exact atom count of every element without altering chemical subscripts.",
    scene: "energy_orbital",
    c1: ["H₂ Molecules", 1, 6, 1, "mol", 2],
    c2: ["O₂ Molecules", 1, 4, 1, "mol", 1],
    calc: (h2, o2) => {
      const madeH2O = Math.min(h2, o2 * 2);
      const exact = h2 === o2 * 2;
      return {
        m: [
          ["H₂O Formed", `${madeH2O}`, "molecules"],
          ["H Atoms In/Out", `${h2 * 2} / ${madeH2O * 2}`, "atoms"],
          ["O Atoms In/Out", `${o2 * 2} / ${madeH2O}`, "atoms"],
          ["Balance", exact ? "PERFECT MATCH" : "EXCESS LEFT", ""],
        ],
        r1: Math.min(1, madeH2O / 6),
        r2: exact ? 1 : 0.4,
        curve: (x) => Math.min(1 + Math.round(x * 5), o2 * 2),
        axes: ["H₂ Input", "H₂O Yield"],
        state: `${h2} H₂ + ${o2} O₂ → ${madeH2O} H₂O (${exact ? "Balanced!" : "Excess atoms remain"})`,
        title: exact
          ? "Exact 2:1 Hydrogen-to-Oxygen Ratio"
          : "Adjust Multipliers to Eliminate Leftovers",
        body: `Total H and O atoms are conserved across the reaction arrow.`,
        sum: `${h2}H2 + ${o2}O2 -> ${madeH2O}H2O`,
      };
    },
  },
  {
    id: "chem-ms-distill-saltwater-purity",
    title: "Desalination Solar Still Condensation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Purification",
    equation: "Brine Evap → Pure H₂O Condensation",
    summary:
      "Heat brackish saltwater under a sloped glass lid to collect pure freshwater while concentrated salt remains behind.",
    keyTakeaway:
      "Dissolved ionic salts are non-volatile and stay behind in the basin while pure water vapor condenses cleanly.",
    scene: "reaction_vessel",
    c1: ["Basin Heating Temp", 30, 95, 5, "°C", 65],
    c2: ["Feed Salinity", 10, 60, 5, "g/L", 35],
    calc: (temp, sal) => {
      const yieldMlHr = Math.pow(temp / 45, 2.2) * 140 * (1 - sal / 400);
      return {
        m: [
          ["Freshwater Yield", yieldMlHr.toFixed(0), "mL/hr"],
          ["Distillate Salt", "0.0", "g/L (Pure)"],
          ["Basin Brine", `${sal}`, "g/L"],
          ["Basin Temp", `${temp}`, "°C"],
        ],
        r1: Math.min(1, yieldMlHr / 600),
        r2: temp / 95,
        curve: (x) => Math.pow((30 + x * 65) / 45, 2.2) * 140,
        axes: ["Basin Temp (°C)", "Yield (mL/hr)"],
        state: `${temp}°C yields ${yieldMlHr.toFixed(0)} mL/hr pure drinking water`,
        title: "Solar Distillation Removes 100% Salt",
        body: `Vapor leaves heavy Na⁺ and Cl⁻ ions behind.`,
        sum: `T=${temp}°C -> ${yieldMlHr.toFixed(0)}mL/hr`,
      };
    },
  },
  {
    id: "chem-ms-flame-test-colors",
    title: "Metal Salt Flame Color Identifier",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Atomic Emission",
    equation: "Electron Relaxation Emits Element λ",
    summary:
      "Introduce sodium, potassium, copper, or strontium salts into a Bunsen burner flame to read signature emission wavelengths.",
    keyTakeaway:
      "Each metal ion emits a unique characteristic flame wavelength used in fireworks and forensic identification.",
    scene: "energy_orbital",
    c1: ["Metal Selector (1–4)", 1, 4, 1, "salt", 2],
    c2: ["Salt Concentration", 10, 100, 10, "%", 75],
    calc: (idx, conc) => {
      const metals = [
        { name: "Sodium (Na⁺)", lam: 589, col: "Bright Yellow", hex: "#FACC15" },
        { name: "Copper (Cu²⁺)", lam: 515, col: "Emerald Green", hex: "#10B981" },
        { name: "Potassium (K⁺)", lam: 405, col: "Lilac Violet", hex: "#A855F7" },
        { name: "Strontium (Sr²⁺)", lam: 650, col: "Crimson Red", hex: "#EF4444" },
      ];
      const m = metals[Math.min(3, Math.max(0, Math.round(idx) - 1))];
      return {
        m: [
          ["Metal Ion", m.name, ""],
          ["Flame Color", m.col, ""],
          ["Peak Wavelength", `${m.lam}`, "nm"],
          ["Intensity", `${conc}%`, ""],
        ],
        r1: conc / 100,
        r2: (m.lam - 380) / 320,
        curve: (x) => Math.exp(-Math.pow((380 + x * 320 - m.lam) / 22, 2)) * conc,
        axes: ["Wavelength (nm)", "Intensity"],
        state: `${m.name} → ${m.col} (${m.lam} nm)`,
        title: `${m.name}: ${m.col} Flame`,
        body: `Heat excites outer electrons; jumping back emits ${m.lam} nm photons.`,
        sum: `${m.name} -> ${m.lam}nm`,
        color: m.hex,
      };
    },
  },
  {
    id: "chem-ms-polymer-slime-crosslink",
    title: "Polymer Cross-Linking & Borax Slime",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Polymers",
    equation: "PVA Chains + Borate Ions → 3D Gel Network",
    summary:
      "Add borate cross-linker drops to liquid PVA glue chains to shift viscosity from runny fluid to bouncy elastomer.",
    keyTakeaway:
      "Cross-links tie long flexible polymer strands together into a springy semi-solid network.",
    scene: "reaction_vessel",
    c1: ["Cross-Linker Drops", 0, 30, 2, "drops", 12],
    c2: ["PVA Glue Conc.", 20, 100, 10, "%", 60],
    calc: (drops, glue) => {
      const crossPct = Math.min(100, (drops / 25) * 100);
      const texture = drops < 5 ? "Runny Syrup" : drops < 18 ? "Stretchy Slime" : "Stiff Putty";
      return {
        m: [
          ["Cross-Linking", `${crossPct.toFixed(0)}%`, "bridges"],
          ["Texture", texture, "polymer"],
          ["Relative Viscosity", `${(1 + drops * (glue / 20)).toFixed(0)}×`, ""],
          ["Drops", `${drops}`, ""],
        ],
        r1: crossPct / 100,
        r2: glue / 100,
        curve: (x) => 1 + x * 30 * (glue / 20),
        axes: ["Cross-Linker Drops", "Viscosity"],
        state: `${crossPct.toFixed(0)}% bridged → ${texture}`,
        title: texture,
        body: `More borate bridges lock sliding PVA chains together.`,
        sum: `drops=${drops} -> ${texture}`,
      };
    },
  },
  {
    id: "chem-ms-soap-micelle-grease",
    title: "How Soap Emulsifies Oil & Grease",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Everyday Chemistry",
    equation: "Hydrophobic Tail + Hydrophilic Head → Micelle",
    summary:
      "Add detergent soap molecules to oil droplets in water to form rinseable emulsion micelles.",
    keyTakeaway:
      "Soap tails bury into nonpolar oil droplets while negatively charged heads face outward to dissolve cleanly in water.",
    scene: "reaction_vessel",
    c1: ["Soap Added", 0, 100, 5, "drops", 55],
    c2: ["Water Agitation", 10, 100, 10, "%", 60],
    calc: (soap, ag) => {
      const clean = Math.min(100, soap * 0.75 + ag * 0.25);
      return {
        m: [
          ["Grease Removed", `${clean.toFixed(0)}%`, "emulsified"],
          ["Micelle Count", `${Math.round(soap * 12)}`, "clusters"],
          ["Water Clarity", clean > 70 ? "EMULSION" : "OIL SLICK", ""],
          ["Soap", `${soap}`, "drops"],
        ],
        r1: clean / 100,
        r2: soap / 100,
        curve: (x) => Math.min(100, x * 100 * 0.75 + ag * 0.25),
        axes: ["Soap Concentration", "Grease Lifted %"],
        state: `${clean.toFixed(0)}% oil lifted into water-soluble micelles`,
        title: clean > 70 ? "Micelles Wash Grease Away" : "Oil & Water Still Separate",
        body: `Amphiphilic soap bridges polar water and nonpolar grease.`,
        sum: `soap=${soap} -> ${clean.toFixed(0)}% clean`,
      };
    },
  },
  {
    id: "chem-ms-dry-cell-lemon-battery",
    title: "Copper–Zinc Fruit Lemon Cell Voltage",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Electrochemistry Intro",
    equation: "Zn → Zn²⁺ + 2e⁻  (Citric Electrolyte)",
    summary:
      "Stick zinc and copper strips into acidic fruit lemons in series to light up a 2.1 V LED.",
    keyTakeaway:
      "Connecting dissimilar reactive metals in citrus acid yields ~0.95 V per fruit; wiring in series adds voltage.",
    scene: "circuit_field",
    c1: ["Lemons in Series", 1, 5, 1, "cells", 3],
    c2: ["Fruit Acidity", 1, 5, 1, "level", 3],
    calc: (n, acid) => {
      const v = n * (0.85 + acid * 0.04);
      const ledOn = v >= 2.0;
      return {
        m: [
          ["Total Voltage", v.toFixed(2), "V"],
          ["LED Glow (≥2V)", ledOn ? "LIT BRIGHT" : "TOO LOW", "LED"],
          ["Cell Count", `${n}`, "lemons"],
          ["Zn/Cu Pair", "0.95 V", "/ cell"],
        ],
        r1: Math.min(1, v / 5),
        r2: acid / 5,
        curve: (x) => (1 + Math.round(x * 4)) * (0.85 + acid * 0.04),
        axes: ["Lemon Cells", "Voltage (V)"],
        state: `${n} lemon(s) → ${v.toFixed(2)} V (${ledOn ? "LED ON!" : "Add more lemons"})`,
        title: ledOn ? "Fruit Battery Powers LED" : "Below LED Forward Threshold",
        body: `Electrons flow from reactive zinc nail through wire to copper penny.`,
        sum: `n=${n} -> ${v.toFixed(2)}V`,
        color: ledOn ? "#10B981" : "#94A3B8",
      };
    },
  },
  {
    id: "chem-ms-catalyst-peroxide-foam",
    title: "Elephant Toothpaste Catalyst Speedup",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Catalysis",
    equation: "2 H₂O₂(aq) —[MnO₂ / KI]→ 2 H₂O + O₂↑",
    summary:
      "Add manganese dioxide or yeast catalyst to hydrogen peroxide to trigger rapid foamy oxygen release without consuming catalyst.",
    keyTakeaway:
      "Catalysts dramatically accelerate reaction speed via lower-energy pathways and remain chemically unchanged at the end.",
    scene: "reaction_vessel",
    c1: ["Peroxide H₂O₂ %", 3, 30, 3, "%", 12],
    c2: ["Catalyst Dose", 0, 10, 1, "g", 4],
    calc: (h2o2, cat) => {
      const rate = cat === 0 ? h2o2 * 0.1 : h2o2 * (1 + cat * 2.5);
      return {
        m: [
          ["O₂ Foam Rate", rate.toFixed(0), "mL/s"],
          ["Catalyst Left", `${cat.toFixed(1)} g`, "unchanged"],
          ["Peroxide %", `${h2o2}%`, ""],
          ["Status", cat === 0 ? "VERY SLOW" : "RAPID FOAM", ""],
        ],
        r1: Math.min(1, rate / 450),
        r2: h2o2 / 30,
        curve: (x) => (x * 10 === 0 ? h2o2 * 0.1 : h2o2 * (1 + x * 25)),
        axes: ["Catalyst (g)", "O₂ Rate (mL/s)"],
        state:
          cat === 0
            ? "Uncatalyzed H₂O₂ bubbles barely"
            : `Rapid ${rate.toFixed(0)} mL/s O₂ plume (${cat} g catalyst intact)`,
        title:
          cat === 0 ? "High Activation Barrier Uncatalyzed" : "Catalyst Lowers Barrier & Survives",
        body: `100% of the catalyst can be filtered and reused.`,
        sum: `H2O2=${h2o2}%, cat=${cat}g -> ${rate.toFixed(0)}mL/s`,
      };
    },
  },

  // ================= MATRIC / HIGH SCHOOL (First 10 of +20 Chemistry) =================
  {
    id: "chem-hs-avogadro-molar-gas",
    title: "Avogadro’s Law & Molar Gas Volume (24 L)",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Stoichiometry",
    equation: "n = V / 24.0 dm³  (RTP)",
    summary:
      "Compare equal volumes of H₂, CH₄, and CO₂ gases at room temperature and pressure to verify equal molecule counts.",
    keyTakeaway:
      "Equal volumes of any gas at the same temperature and pressure contain the exact same number of moles and molecules.",
    scene: "gas_phase",
    c1: ["Gas Volume", 2, 48, 2, "dm³", 24],
    c2: ["Gas Molar Mass", 2, 44, 2, "g/mol", 28],
    calc: (vol, mm) => {
      const moles = vol / 24;
      return {
        m: [
          ["Moles Gas (n)", moles.toFixed(2), "mol"],
          ["Sample Mass", (moles * mm).toFixed(1), "g"],
          ["Molecules", `${moles.toFixed(2)} × N_A`, ""],
          ["Molar Vol", "24.0", "dm³/mol"],
        ],
        r1: vol / 48,
        r2: (moles * mm) / 90,
        curve: (x) => ((2 + x * 46) / 24) * mm,
        axes: ["Volume (dm³)", "Mass (g)"],
        state: `${vol} dm³ = ${moles.toFixed(2)} mol (${(moles * mm).toFixed(1)} g)`,
        title: "Equal Volumes = Equal Moles",
        body: `1 mol of light H₂ (2 g) and heavy CO₂ (44 g) both fill 24.0 dm³ at RTP.`,
        sum: `V=${vol}L, M=${mm} -> ${moles.toFixed(2)}mol`,
      };
    },
  },
  {
    id: "chem-hs-le-chatelier-no2-n2o4",
    title: "N₂O₄ ⇌ 2 NO₂ Equilibrium Color Shift",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Equilibrium",
    equation: "N₂O₄ (colorless) ⇌ 2 NO₂ (brown)  ΔH > 0",
    summary:
      "Warm or compress a sealed syringe of brown nitrogen dioxide to watch equilibrium shift by gas moles and ΔH.",
    keyTakeaway:
      "Compressing favors fewer gas moles (colorless N₂O₄), while heating shifts toward endothermic brown NO₂.",
    scene: "gas_phase",
    c1: ["Syringe Temp", 0, 90, 5, "°C", 25],
    c2: ["Pressure", 0.5, 4.0, 0.25, "atm", 1.0],
    calc: (T, P) => {
      const no2Frac = Math.min(0.95, Math.max(0.08, (0.35 + T * 0.0065) / Math.sqrt(P)));
      return {
        m: [
          ["Brown NO₂ %", `${(no2Frac * 100).toFixed(0)}%`, "gas"],
          ["Colorless N₂O₄", `${((1 - no2Frac) * 100).toFixed(0)}%`, "gas"],
          ["Temp", `${T}`, "°C"],
          ["Pressure", P.toFixed(2), "atm"],
        ],
        r1: no2Frac,
        r2: P / 4,
        curve: (x) => Math.min(95, ((0.35 + x * 90 * 0.0065) / Math.sqrt(P)) * 100),
        axes: ["Temp (°C)", "NO₂ %"],
        state: `${(no2Frac * 100).toFixed(0)}% dark brown NO₂ at ${T}°C, ${P.toFixed(1)} atm`,
        title: no2Frac > 0.5 ? "Endothermic Shift → Dark Brown NO₂" : "High-P Pale N₂O₄ Dimer",
        body: `2 mol NO₂ → 1 mol N₂O₄ shrinks volume under compression.`,
        sum: `T=${T}°C, P=${P}atm -> NO2 ${(no2Frac * 100).toFixed(0)}%`,
        color: "#92400E",
      };
    },
  },
  {
    id: "chem-hs-electroplating-spoon",
    title: "Silver & Copper Electroplating Faraday Mass",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Electrolysis",
    equation: "m = (I · t · M) / (z · F)",
    summary:
      "Plate pure copper or silver onto a steel spoon cathode by controlling DC current and plating minutes.",
    keyTakeaway:
      "Deposited metal mass grows linearly with total charge Q = I·t passed through the electrolytic bath.",
    scene: "reaction_vessel",
    c1: ["DC Current (I)", 0.5, 5.0, 0.5, "A", 2.0],
    c2: ["Time", 5, 60, 5, "min", 20],
    mode: ["Copper Plate (Cu²⁺)", "Silver Plate (Ag⁺)"],
    calc: (I, min, _v, mode) => {
      const eqMass = mode === "a" ? 63.55 / 2 : 107.87;
      const g = (I * min * 60 * eqMass) / 96485;
      return {
        m: [
          ["Plated Mass", g.toFixed(2), "g"],
          ["Charge (Q)", `${(I * min * 60).toFixed(0)}`, "C"],
          ["Metal", mode === "a" ? "Copper" : "Silver", "cathode"],
          ["Time", `${min}`, "min"],
        ],
        r1: Math.min(1, g / 15),
        r2: I / 5,
        curve: (x) => (I * (5 + x * 55) * 60 * eqMass) / 96485,
        axes: ["Time (min)", "Mass (g)"],
        state: `Deposited ${g.toFixed(2)} g onto cathode spoon`,
        title: "Faraday Electrolysis Mass Law",
        body: `The object to plate always connects as the negative cathode.`,
        sum: `I=${I}A, t=${min}m -> ${g.toFixed(2)}g`,
      };
    },
  },
  {
    id: "chem-hs-empirical-formula-burn",
    title: "Magnesium Oxide Empirical Formula Experiment",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Formula Calculation",
    equation: "n(Mg) : n(O) = (m_Mg/24.3) : (m_O/16.0)",
    summary:
      "Heat weighed magnesium ribbon inside a crucible to determine oxygen mass gained and deduce formula MgO.",
    keyTakeaway:
      "Mass difference after complete combustion reveals exact molar ratio of combined oxygen atoms.",
    scene: "reaction_vessel",
    c1: ["Magnesium Ribbon", 0.5, 4.8, 0.3, "g", 2.43],
    c2: ["Combustion %", 60, 100, 5, "%", 100],
    calc: (mMg, pct) => {
      const mO = mMg * (16 / 24.3) * (pct / 100);
      const ratio = mMg / 24.3 / Math.max(0.001, mO / 16);
      return {
        m: [
          ["Final MgO Mass", (mMg + mO).toFixed(2), "g"],
          ["Oxygen Gained", mO.toFixed(2), "g"],
          ["Molar Ratio Mg:O", `${ratio.toFixed(2)}:1`, ""],
          ["Complete %", `${pct}%`, ""],
        ],
        r1: pct / 100,
        r2: mMg / 4.8,
        curve: (x) => mMg + mMg * (16 / 24.3) * (0.6 + x * 0.4),
        axes: ["Burn %", "Crucible Mass (g)"],
        state: `Mg=${mMg.toFixed(2)}g + O=${mO.toFixed(2)}g → Ratio ${ratio.toFixed(2)}:1 (MgO)`,
        title: pct === 100 ? "Exact 1:1 Empirical Formula MgO" : "Incomplete Oxidation",
        body: `Heating to constant mass ensures all Mg reacts with O₂.`,
        sum: `Mg=${mMg}g -> MgO ratio ${ratio.toFixed(2)}:1`,
      };
    },
  },
  {
    id: "chem-hs-cracking-alkane-petrol",
    title: "Catalytic Cracking of Long Alkanes",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Organic Petrochemistry",
    equation: "C_n H_{2n+2} → Shorter Alkane + Alkene(s)",
    summary:
      "Thermally crack heavy diesel oil chains over hot alumina catalyst into high-demand petrol alkanes and ethene.",
    keyTakeaway:
      "Cracking preserves every carbon and hydrogen atom while introducing valuable C=C double-bond alkenes.",
    scene: "energy_orbital",
    c1: ["Feedstock Carbon (n)", 10, 20, 1, "C_n", 14],
    c2: ["Reactor Temp", 350, 750, 25, "°C", 550],
    calc: (cFeed, temp) => {
      const cAlk = Math.max(4, Math.round(cFeed * (0.7 - (temp - 350) / 1400)));
      const cEthene = cFeed - cAlk;
      return {
        m: [
          ["Feedstock", `C${cFeed}H${2 * cFeed + 2}`, "alkane"],
          ["Petrol Alkane", `C${cAlk}H${2 * cAlk + 2}`, "fuel"],
          ["Alkene Coproduct", `C${cEthene}H${2 * cEthene}`, "C=C"],
          ["Temp", `${temp}`, "°C"],
        ],
        r1: (temp - 350) / 400,
        r2: cEthene / 14,
        curve: (x) => Math.max(2, cFeed - Math.round(cFeed * (0.7 - x * 0.28))),
        axes: ["Cracking Temp", "Alkene Carbons"],
        state: `C${cFeed}H${2 * cFeed + 2} → C${cAlk}H${2 * cAlk + 2} + C${cEthene}H${2 * cEthene}`,
        title: "Atoms Balanced Across Cracking",
        body: `Hotter reactors crack chains deeper into smaller C=C plastic monomers.`,
        sum: `C${cFeed} @ ${temp}°C -> C${cAlk} + C${cEthene}`,
      };
    },
  },
  {
    id: "chem-hs-water-purification-chlorine",
    title: "Municipal Water Treatment & Alum Coagulation",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Applied Water Chemistry",
    equation: "Sediment → Alum Coagulate → Sand Filter → Cl₂",
    summary:
      "Dose raw muddy river water with alum coagulant and sand filtration to drop turbidity below drinking limits.",
    keyTakeaway:
      "Al³⁺ ions neutralize negatively charged clay colloids so suspended mud clumps together and settles.",
    scene: "reaction_vessel",
    c1: ["Alum Coagulant", 0, 50, 5, "mg/L", 25],
    c2: ["Raw Mud Turbidity", 20, 200, 10, "NTU", 120],
    calc: (alum, ntu) => {
      const clearNtu = Math.max(0.5, ntu * Math.exp(-alum / 12));
      return {
        m: [
          ["Treated Turbidity", clearNtu.toFixed(1), "NTU"],
          ["WHO Goal (<1 NTU)", clearNtu <= 1.5 ? "SAFE CLEAR" : "CLOUDY", "water"],
          ["Alum Dose", `${alum}`, "mg/L"],
          ["Mud Removed", `${((1 - clearNtu / ntu) * 100).toFixed(1)}%`, ""],
        ],
        r1: 1 - Math.min(1, clearNtu / ntu),
        r2: alum / 50,
        curve: (x) => Math.max(0.5, ntu * Math.exp(-(x * 50) / 12)),
        axes: ["Alum Dose", "Turbidity (NTU)"],
        state: `${ntu} NTU → ${clearNtu.toFixed(1)} NTU after alum + sand filter`,
        title: clearNtu <= 1.5 ? "Potable Clarity Achieved" : "Increase Coagulant",
        body: `Chlorine disinfection follows filtration to neutralize microbes.`,
        sum: `alum=${alum}mg/L -> ${clearNtu.toFixed(1)}NTU`,
      };
    },
  },
  {
    id: "chem-hs-redox-oxidation-numbers",
    title: "Redox Electron Transfer & Oxidation States",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Redox Reactions",
    equation: "OIL RIG: Oxidation Is Loss · Reduction Is Gain",
    summary:
      "Inspect electron transfer between Fe²⁺/Fe³⁺ and halogens to track simultaneous oxidation state shifts.",
    keyTakeaway:
      "Every electron lost by the reducing agent must be gained by the oxidizing agent simultaneously.",
    scene: "energy_orbital",
    c1: ["MnO₄⁻ Oxidizer Added", 0, 10, 0.5, "mmol", 4],
    c2: ["Fe²⁺ Reductant Start", 10, 50, 5, "mmol", 25],
    calc: (mno4, fe2) => {
      const feOxidized = Math.min(fe2, mno4 * 5);
      const pct = (feOxidized / fe2) * 100;
      return {
        m: [
          ["Fe³⁺ Produced", feOxidized.toFixed(1), "mmol"],
          ["Fe²⁺ Left", (fe2 - feOxidized).toFixed(1), "mmol"],
          ["Oxidation %", `${pct.toFixed(0)}%`, ""],
          ["Ratio", "1 MnO₄⁻ : 5 Fe²⁺", "e⁻"],
        ],
        r1: pct / 100,
        r2: mno4 / 10,
        curve: (x) => Math.min(fe2, x * 10 * 5),
        axes: ["MnO₄⁻ Added", "Fe³⁺ Formed"],
        state: `Mn(+7 → +2) oxidizes ${feOxidized.toFixed(1)} mmol Fe²⁺ → Fe³⁺`,
        title:
          pct >= 99
            ? "Purple Permanganate Endpoint Reached"
            : "MnO₄⁻ Turns Colorless as Fe²⁺ Reacts",
        body: `Each Mn atom accepts 5 electrons from five Fe²⁺ ions.`,
        sum: `MnO4=${mno4} -> Fe3+=${feOxidized.toFixed(1)}mmol`,
        color: pct >= 99 ? "#A855F7" : "#38BDF8",
      };
    },
  },
  {
    id: "chem-hs-soap-vs-detergent-hard",
    title: "Hard Water Ca²⁺ Scum vs. Synthetic Detergent",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Water Chemistry",
    equation: "2 C₁₇H₃₅COO⁻ + Ca²⁺ → Soap Scum↓",
    summary:
      "Compare lather height of natural soap vs. sulfonate detergents across soft and Ca²⁺/Mg²⁺ hard water.",
    keyTakeaway:
      "Calcium and magnesium ions precipitate natural fatty soap into grey scum, whereas sulfonate detergents keep foaming.",
    scene: "reaction_vessel",
    c1: ["Water Hardness Ca²⁺", 0, 300, 15, "ppm", 165],
    c2: ["Cleanser Volume", 5, 30, 5, "mL", 15],
    mode: ["Natural Soap", "Synthetic Detergent"],
    calc: (ca, ml, _v, mode) => {
      const lather = mode === "a" ? Math.max(0, ml * 1.4 - ca * 0.08) : ml * 1.5;
      return {
        m: [
          ["Foam Height", lather.toFixed(1), "cm"],
          ["Hardness", `${ca}`, "ppm CaCO₃"],
          ["Type", mode === "a" ? "Natural Soap" : "Detergent", ""],
          ["Scum Risk", mode === "a" && ca > 100 ? "HIGH SCUM" : "NONE", ""],
        ],
        r1: Math.min(1, lather / 45),
        r2: ca / 300,
        curve: (x) => (mode === "a" ? Math.max(0, ml * 1.4 - x * 300 * 0.08) : ml * 1.5),
        axes: ["Ca²⁺ (ppm)", "Lather (cm)"],
        state: `${ca} ppm Ca²⁺ → ${lather.toFixed(1)} cm foam (${mode === "a" ? "Soap" : "Detergent"})`,
        title: mode === "a" && ca > 100 ? "Hard Water Kills Soap Lather" : "Rich Lather Maintained",
        body: `Sulfonate headgroups remain soluble even with high Ca²⁺.`,
        sum: `Ca=${ca}ppm, ${mode === "a" ? "Soap" : "Det"} -> ${lather.toFixed(1)}cm`,
      };
    },
  },
  {
    id: "chem-hs-contact-process-h2so4",
    title: "Contact Process SO₂ → SO₃ Equilibrium",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Industrial Chemistry",
    equation: "2 SO₂ + O₂ ⇌ 2 SO₃  (V₂O₅, 450°C, 2 atm)",
    summary: "Optimize temperature and V₂O₅ catalysis in sulfuric acid manufacturing.",
    keyTakeaway:
      "450°C + V₂O₅ achieves fast 99% equilibrium conversion at low 2 atm pressure without expensive high-pressure compressors.",
    scene: "reaction_vessel",
    c1: ["Reactor Temp", 300, 700, 25, "°C", 450],
    c2: ["Pressure", 1, 10, 1, "atm", 2],
    calc: (T, P) => {
      const yieldPct = Math.min(99.5, Math.max(40, (108 - (T - 300) * 0.08) * (0.94 + P * 0.008)));
      return {
        m: [
          ["SO₃ Yield", `${yieldPct.toFixed(1)}%`, "conv."],
          ["Temp", `${T}`, "°C"],
          ["Pressure", `${P}`, "atm"],
          ["Catalyst", "V₂O₅", "vanadium"],
        ],
        r1: yieldPct / 100,
        r2: (T - 300) / 400,
        curve: (x) => Math.min(99.5, (108 - x * 400 * 0.08) * (0.94 + P * 0.008)),
        axes: ["Temp (300–700°C)", "SO₃ Yield %"],
        state: `450°C optimal compromise: ${yieldPct.toFixed(1)}% SO₃ yield`,
        title: "Industrial Compromise (450°C, 2 atm)",
        body: `Even 1–2 atm suffices for >98% conversion over V₂O₅.`,
        sum: `T=${T}°C, P=${P} -> ${yieldPct.toFixed(1)}%`,
      };
    },
  },
  {
    id: "chem-hs-polymerization-ethene",
    title: "Addition Polymerization of Ethene Monomers",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Polymers",
    equation: "n CH₂=CH₂ → −(CH₂−CH₂)_n−",
    summary:
      "Link double-bond ethene monomers into saturated poly(ethene) chains of varying chain length n and density.",
    keyTakeaway:
      "Opening one π bond per monomer links thousands of small gas molecules into solid plastics.",
    scene: "energy_orbital",
    c1: ["Chain Length (n)", 100, 5000, 200, "units", 1200],
    c2: ["Pressure", 50, 2000, 50, "atm", 200],
    calc: (n, p) => {
      const mw = n * 28.05;
      const hdpe = p < 300;
      return {
        m: [
          ["Polymer Mass", (mw / 1000).toFixed(1), "kDa"],
          ["Repeat Units", `${n}`, "n"],
          ["Melt Temp", `${hdpe ? 132 : 112}`, "°C"],
          ["Grade", hdpe ? "HDPE (Linear)" : "LDPE (Branched)", ""],
        ],
        r1: n / 5000,
        r2: p / 2000,
        curve: (x) => ((100 + x * 4900) * 28.05) / 1000,
        axes: ["Units (n)", "Mol Mass (kDa)"],
        state: `n=${n} → ${(mw / 1000).toFixed(1)} kDa (${hdpe ? "Rigid HDPE" : "Flexible LDPE"})`,
        title: hdpe ? "Linear High-Density Poly(ethene)" : "Branched Low-Density Poly(ethene)",
        body: `Longer chains entangle tightly, increasing strength and melting temperature.`,
        sum: `n=${n}, P=${p} -> ${(mw / 1000).toFixed(1)}kDa`,
      };
    },
  },
];

export const CHEMISTRY_SCALE_A: ScaleLabSpec[] = ITEMS.map(buildScaleSpec);
