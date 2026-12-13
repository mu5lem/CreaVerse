import { ScienceTopicMeta } from "../types/science";

export const EXTENDED_SCIENCE_TOPICS: ScienceTopicMeta[] = [
  // ======================== MIDDLE SCHOOL (+40 → 100 TOTAL) ========================
  // Physics (+5 → 20)
  {
    id: "thermal-expansion-bimetallic",
    title: "Thermal Expansion & Bimetallic Thermostat",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Thermal Physics",
    equation: "ΔL = α L₀ ΔT",
    summary:
      "Heat a brass–steel bimetallic strip to watch brass expand faster than steel, bending the strip cleanly to trip a thermostat switch.",
    keyTakeaway:
      "Because different metals have different linear expansion coefficients α, bonding two strips together turns heat directly into predictable bending.",
  },
  {
    id: "shadow-formation-pinhole",
    title: "Pinhole Camera, Shadows & Rectilinear Light",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Geometrical Optics",
    equation: "h_i / h_o = d_i / d_o",
    summary:
      "Trace straight-line light rays from a candle through an adjustable aperture to inspect inverted pinhole projection and umbra/penumbra shadows.",
    keyTakeaway:
      "Light travels in straight lines; rays from the top of an object pass through the tiny pinhole and land on the bottom of the screen, inverting the image.",
  },
  {
    id: "energy-transformations-pendulum",
    title: "Energy Transformations & Sankey Efficiency Flow",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Energy & Efficiency",
    equation: "η = (E_useful / E_input) × 100%",
    summary:
      "Compare incandescent bulbs, LED lamps, solar panels, and electric motors through proportional Sankey energy flow ribbons.",
    keyTakeaway:
      "Energy is never created or destroyed—only converted between useful output forms and dissipated waste thermal energy.",
  },
  {
    id: "convection-sea-land-breeze",
    title: "Sea Breeze & Land Breeze Convection Cells",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Thermal Convection",
    equation: "Warm Low-Density Air Rises · Cool Air Replaces",
    summary:
      "Toggle Day vs. Night along a sunlit coastline to observe how land heats and cools faster than sea water, reversing coastal wind loops.",
    keyTakeaway:
      "By day, warm rising air over hot sand pulls in a cool sea breeze; by night, warmer ocean water drives a reverse land breeze.",
  },
  {
    id: "electric-bell-relay",
    title: "Electric Bell & Solenoid Interrupter Circuit",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Electromagnetism",
    equation: "Closed Loop → Magnet Pulls Armature → Circuit Breaks",
    summary:
      "Press the push-switch to watch current magnetize the iron core, snap the striker onto the gong, break its own contact screw, and repeat.",
    keyTakeaway:
      "An electric bell is a self-resetting make-and-break electromagnetic oscillator driven by alternating attraction and spring return.",
  },

  // Chemistry (+10 → 20)
  {
    id: "element-compound-mixture-lab",
    title: "Elements, Compounds & Mixtures Particle Bench",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Classification of Matter",
    equation: "Element (1 Atom Type) · Compound (Fixed Ratio) · Mixture",
    summary:
      "Compare pure hydrogen/oxygen elements, chemically bonded H₂O molecules, and physically separable mixtures at the particle level.",
    keyTakeaway:
      "Compounds bond atoms in fixed stoichiometric ratios with new properties, whereas mixtures blend substances physically in any ratio.",
  },
  {
    id: "chromatography-ink-separation",
    title: "Paper Chromatography & R_f Ink Separation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Analytical Separation",
    equation: "R_f = d_pigment / d_solvent",
    summary:
      "Advance solvent up filter paper to separate black, green, and purple marker inks into component dyes and measure exact R_f retention factors.",
    keyTakeaway:
      "Dyes more soluble in the mobile solvent climb higher up the stationary paper, giving each pure pigment a reproducible R_f fingerprint.",
  },
  {
    id: "evaporation-crystallization",
    title: "Solubility Curves, Saturation & Crystal Growth",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Solutions & Crystals",
    equation: "Solubility = g solute / 100 g H₂O",
    summary:
      "Dissolve copper sulfate or potassium nitrate across changing temperatures and watch supersaturated excess precipitate into faceted crystals on cooling.",
    keyTakeaway:
      "Warming water increases most solid solubilities; cooling a hot saturated solution forces ordered salt crystals out of solution.",
  },
  {
    id: "metals-vs-nonmetals-lab",
    title: "Metals vs. Non-Metals: Conductivity & Malleability",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Material Properties",
    equation: "Metallic Sea of Electrons → High σ & κ",
    summary:
      "Test copper, iron, sulfur, and carbon samples in a bulb circuit, thermal heat bar, and hammer impact rig to classify metals vs. non-metals.",
    keyTakeaway:
      "Delocalized electrons let metals conduct electricity and bend into sheets without shattering, unlike brittle non-metals.",
  },
  {
    id: "air-composition-oxygen-candle",
    title: "Composition of Air & Oxygen Candle Jar Experiment",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Atmospheric Chemistry",
    equation: "78% N₂ · 21% O₂ · 1% Ar & CO₂",
    summary:
      "Place an inverted glass cylinder over a burning candle in water to observe oxygen consumption and the ~21% water level rise.",
    keyTakeaway:
      "As combustion consumes the roughly one-fifth oxygen fraction of trapped air, atmospheric pressure pushes water up ~21% of the jar height.",
  },
  {
    id: "reversible-irreversible-changes",
    title: "Reversible vs. Irreversible Changes Experiment",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Matter & Reactions",
    equation: "Physical State Change ⇌  ·  New Chemical Product →",
    summary:
      "Contrast ice melting and wax solidification against baking soda + vinegar effervescence and wood charring into ash.",
    keyTakeaway:
      "Reversible physical changes alter shape or state without breaking molecules, whereas irreversible reactions forge brand-new chemical substances.",
  },
  {
    id: "water-hardness-soap-lather",
    title: "Hard vs. Soft Water & Soap Lather Experiment",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Water Chemistry",
    equation: "Ca²⁺ + 2 Soap⁻ → Ca(Soap)₂↓ Scum",
    summary:
      "Titrate liquid soap drops into soft, temporary-hard, and permanent-hard water samples to measure Ca²⁺/Mg²⁺ scum formation before rich lather appears.",
    keyTakeaway:
      "Dissolved calcium and magnesium ions tie up soap molecules as insoluble grey scum until excess soap builds stable foam.",
  },
  {
    id: "neutralization-antacid-stomach",
    title: "Indigestion Antacid & Neutralization Drops",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Acids & Bases",
    equation: "2 HCl + Mg(OH)₂ → MgCl₂ + 2 H₂O",
    summary:
      "Add antacid tablets dropwise to acidic stomach fluid (pH 1.5) while monitoring indicator color and pH rise to neutral pH 7.",
    keyTakeaway:
      "Mild alkaline antacids safely neutralize excess stomach hydrochloric acid into harmless salt and water.",
  },
  {
    id: "alloy-structure-strength",
    title: "Alloys vs. Pure Metals Atomic Slip-Plane Model",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Materials Science",
    equation: "Impurity Atoms Disrupt Uniform Layer Sliding",
    summary:
      "Apply shear force to pure copper/iron atom rows versus brass (Cu+Zn) and steel (Fe+C) lattices to see why different-sized atoms block slip.",
    keyTakeaway:
      "Distorting neat atomic layers with differently sized solute atoms locks crystal planes against sliding, making alloys much harder than pure metals.",
  },
  {
    id: "fossil-fuels-fractional-intro",
    title: "Crude Oil Fractional Distillation Tower",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Hydrocarbons",
    equation: "Short Chains (Low BP) Rise · Heavy Bitumen Sinks",
    summary:
      "Feed heated crude oil into a tall fractionating column and inspect where refinery gas, petrol, kerosene, diesel, and bitumen condense by boiling point.",
    keyTakeaway:
      "Smaller hydrocarbon molecules have weaker intermolecular forces and lower boiling points, rising to cool upper trays before condensing.",
  },

  // Biology (+8 → 20)
  {
    id: "flower-pollination-fertilization",
    title: "Flower Anatomy, Pollination & Seed Formation",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Reproduction",
    equation: "Pollen (n) + Ovule (n) → Zygote → Seed & Fruit",
    summary:
      "Trace pollen grain transfer from anther to sticky stigma, pollen tube growth down the style, and ovule fertilization into a developing seed.",
    keyTakeaway:
      "After pollination lands pollen on the stigma, fertilization inside the ovary turns each ovule into a seed while the ovary swells into a fruit.",
  },
  {
    id: "vertebrae-invertebrate-key",
    title: "Dichotomous Key & Vertebrate Classification",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Biodiversity & Taxonomy",
    equation: "Backbone · Body Temp · Skin · Respiration",
    summary:
      "Step through binary branching biological questions (warm-blooded, feathers, scales, gills) to classify unknown specimens accurately.",
    keyTakeaway:
      "Dichotomous keys split organisms into mutually exclusive trait pairs until a single vertebrate or invertebrate group remains.",
  },
  {
    id: "human-teeth-plaque-decay",
    title: "Human Teeth Types & Sugar Acid Enamel Decay",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Human Nutrition",
    equation: "Sugar + Plaque Bacteria → Acid (pH < 5.5) → Decay",
    summary:
      "Inspect incisors, canines, premolars, and molars, then adjust sugar snacks and fluoride brushing to track plaque pH and enamel demineralization.",
    keyTakeaway:
      "Oral bacteria ferment sugary residue into acids below critical pH 5.5, dissolving calcium phosphate enamel unless neutralized or brushed away.",
  },
  {
    id: "microbes-yeast-fermentation",
    title: "Yeast Respiration & Bread Dough CO₂ Balloon",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Microbiology",
    equation: "C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂↑",
    summary:
      "Vary warm water temperature and sugar supply in yeast flasks to inflate the CO₂ capture balloon and locate optimal enzyme temperature.",
    keyTakeaway:
      "Yeast respires anaerobically to inflate bread dough with CO₂ bubbles—speeding up around 35–38°C before enzymes denature above 55°C.",
  },
  {
    id: "human-eye-pupil-reflex",
    title: "Pupil Reflex, Iris Adaptation & Light Intensity",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Sensory Biology",
    equation: "Circular Muscles Contract (Bright) · Radial Contract (Dim)",
    summary:
      "Sweep ambient lux brightness from moonlight to midday glare to animate antagonistic circular and radial iris muscles regulating retinal light.",
    keyTakeaway:
      "In bright light, circular iris muscles contract to shrink the pupil and protect the retina; in dim light, radial muscles dilate it.",
  },
  {
    id: "leaf-stomata-transpiration",
    title: "Leaf Cross-Section, Guard Cells & Stomata",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Physiology",
    equation: "Turgid Guard Cells → Open Pore (CO₂ In, H₂O Out)",
    summary:
      "Toggle sunlight and soil water availability to watch bean-shaped guard cells swell open or wilt shut inside a spongy leaf cross-section.",
    keyTakeaway:
      "Stomata open during daylight to admit CO₂ for photosynthesis, but guard cells close during drought to prevent lethal wilting.",
  },
  {
    id: "ecosystem-adaptations-biomes",
    title: "Desert, Arctic & Rainforest Adaptation Model",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Ecology & Adaptation",
    equation: "SA : V Ratio Controls Heat Gain & Loss",
    summary:
      "Compare Arctic fox, desert fennec fox, and cactus traits across biomes to quantify how ear size, fur, and leaf spines balance heat and water.",
    keyTakeaway:
      "Cold-climate animals minimize surface-area-to-volume ratio to conserve heat, while desert species maximize ears and thin leaves to shed heat.",
  },
  {
    id: "food-chain-bioaccumulation",
    title: "Biomagnification & Trophic Toxin Pyramid",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Environmental Biology",
    equation: "Concentration_top ≈ Concentration_base × k^levels",
    summary:
      "Introduce persistent microplastics or DDT into plankton and trace concentration multiplying across minnows, trout, and osprey eagles.",
    keyTakeaway:
      "Non-biodegradable toxins cannot be excreted efficiently, so each predator concentrates all the toxin eaten by thousands of prey below it.",
  },

  // Mathematics (+7 → 20)
  {
    id: "decimals-place-value-grid",
    title: "Decimal Place Value, Tenths & Hundredths Grids",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Number & Place Value",
    equation: "a.bc = a + b/10 + c/100",
    summary:
      "Shade 10×10 unit hundredth grids and slide a decimal marker along a zoomed number line to compare, add, and round decimals visually.",
    keyTakeaway:
      "Each place shift right divides value by 10: ten hundredths fill one tenth column, and ten tenths fill one whole unit square.",
  },
  {
    id: "percentage-discount-tax-bars",
    title: "Percentages, Discounts & Markup Bar Models",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Proportional Arithmetic",
    equation: "Final = Base × (1 − d/100) × (1 + t/100)",
    summary:
      "Apply percentage discounts followed by sales tax on visual stacked price bars to uncover why a 20% cut plus 20% rise does not return to 100%.",
    keyTakeaway:
      "Successive percentages multiply sequentially on the current value, so a discount then equal-percent markup always ends slightly lower.",
  },
  {
    id: "order-of-operations-pemdas",
    title: "PEMDAS / BODMAS Expression Tree Evaluator",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Pre-Algebra",
    equation: "Brackets → Orders → ÷ × → + −",
    summary:
      "Evaluate arithmetic expressions step-by-step with brackets toggled on/off to see how precedence completely reshapes the final number.",
    keyTakeaway:
      "Multiplication and exponents bind tighter than addition; moving parentheses rewires the evaluation tree and changes the result.",
  },
  {
    id: "symmetry-rotational-tessellation",
    title: "Line Symmetry, Rotational Order & Tessellations",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Geometry & Patterns",
    equation: "Interior Angle = (n−2)×180° / n  ·  360° mod θ = 0",
    summary:
      "Rotate regular polygons (triangles through octagons) to count reflection axes, rotational symmetry order, and test gapless floor tessellation.",
    keyTakeaway:
      "Only triangles (60°), squares (90°), and hexagons (120°) divide 360° evenly and tile a flat plane without gaps or overlaps.",
  },
  {
    id: "pie-charts-bar-histograms",
    title: "Pie Charts, Sector Angles & Bar Graphs",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Data Handling",
    equation: "Sector Angle θ = (Category / Total) × 360°",
    summary:
      "Edit four category counts in real time to watch proportional pie sector degrees and side-by-side bar heights recalculate instantaneously.",
    keyTakeaway:
      "A pie chart maps fractions of a whole into 360°, whereas a bar graph compares absolute quantities side by side.",
  },
  {
    id: "triangle-angles-inequality",
    title: "Triangle Angle Sum (180°) & Side Inequality",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Euclidean Geometry",
    equation: "α + β + γ = 180°  ·  a + b > c",
    summary:
      "Adjust side lengths a, b, and c to test when sticks snap into a closed triangle versus failing the Triangle Inequality Theorem.",
    keyTakeaway:
      "Three sides form a triangle if and only if the sum of the two shorter lengths strictly exceeds the longest side.",
  },
  {
    id: "unit-rates-speed-pricing",
    title: "Unit Rates, Best-Buy Ratios & Double Number Lines",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Ratios & Rates",
    equation: "Unit Rate = Quantity A / 1 Unit B",
    summary:
      "Compare Pack A vs. Pack B along aligned double number lines to identify the better unit price or faster speed per single hour.",
    keyTakeaway:
      "Dividing both quantities down to 1 unit exposes which option is truly cheaper or faster regardless of package size.",
  },

  // Astronomy (+10 → 20)
  {
    id: "constellations-circumpolar-sky",
    title: "Star Trails, Polaris & Circumpolar Sky",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Observational Astronomy",
    equation: "Altitude(Polaris) ≈ Observer Latitude φ",
    summary:
      "Change observer latitude from the Equator to the North Pole and sweep hours of the night to see circumpolar stars wheel around Polaris.",
    keyTakeaway:
      "Earth’s rotation makes stars trace concentric circular trails around the North Celestial Pole, whose height above the horizon equals your latitude.",
  },
  {
    id: "comets-asteroids-meteors",
    title: "Comet Ion & Dust Tails Around the Sun",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Small Solar System Bodies",
    equation: "Ion Tail Points Directly Anti-Solar Always",
    summary:
      "Orbit an icy comet on a stretched ellipse toward perihelion to watch sublimation sprout a blue straight plasma tail and curved white dust tail.",
    keyTakeaway:
      "A comet’s tail does not trail behind its path—solar wind blasts its glowing gas tail straight away from the Sun even as it departs!",
  },
  {
    id: "mars-rovers-gravity-weight",
    title: "Weight vs. Mass Across Planets & Moons",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Gravity",
    equation: "Weight W = m · g_planet  (Mass m is Constant)",
    summary:
      "Place a 60 kg astronaut or rover onto Earth, Moon, Mars, Jupiter, and Pluto to compare spring scale Newtons and vertical jump heights.",
    keyTakeaway:
      "Your mass in kilograms stays identical anywhere in the cosmos, while your weight in Newtons scales linearly with local surface gravity.",
  },
  {
    id: "sundial-solar-noon-shadow",
    title: "Sundial Shadows, Solar Noon & Sun Altitude",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Solar Geometry",
    equation: "Shadow L = h_gnomon / tan(α_sun)",
    summary:
      "Sweep hour of day from sunrise to sunset and toggle Summer vs. Winter sun altitude to track shadow compass direction and length.",
    keyTakeaway:
      "Shadows point opposite the Sun—longest at dawn and dusk, and shortest due north (in the Northern Hemisphere) at local solar noon.",
  },
  {
    id: "earth-atmosphere-aurora",
    title: "Atmospheric Layers & Aurora Borealis",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Atmospheres",
    equation: "Troposphere → Stratosphere → Mesosphere → Thermosphere",
    summary:
      "Ascend a weather balloon and rocket from sea level to 400 km to inspect pressure drop, ozone shielding, meteor burn-up, and solar-wind auroras.",
    keyTakeaway:
      "Earth’s magnetic field funnels charged solar wind particles toward polar thermospheres, exciting green oxygen and violet nitrogen auroral glows.",
  },
  {
    id: "moon-craters-impact-energy",
    title: "Impact Craters: Asteroid Speed & Kinetic Energy",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Geology",
    equation: "KE = ½ m v²  ·  D_crater ∝ KE^(1/3.4)",
    summary:
      "Launch rocky or iron impactors of varying diameter and speed onto lunar regolith to measure excavated crater bowl width, rim height, and rays.",
    keyTakeaway:
      "Doubling asteroid speed quadruples kinetic energy, blasting wide circular craters and bright ejecta blankets across airless moons.",
  },
  {
    id: "space-telescopes-wavelengths",
    title: "Optical, Infrared & Radio Space Telescopes",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Astronomical Instrumentation",
    equation: "Atmospheric Opacity Blocks X-Rays & Far-IR",
    summary:
      "Switch between Visible, Infrared (JWST), and X-Ray (Chandra) bands to see which wavelengths penetrate Earth’s atmosphere versus requiring orbit.",
    keyTakeaway:
      "Visible and radio waves reach ground telescopes easily, but UV, X-ray, and infrared telescopes must fly in space above water vapor and ozone.",
  },
  {
    id: "day-night-timezones-longitude",
    title: "Earth Rotation, Day/Night Terminator & Time Zones",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Timekeeping",
    equation: "360° / 24 hours = 15° Longitude per Hour",
    summary:
      "Rotate Earth relative to sunlight rays and compare local clock hours across London (0°), Islamabad (+75°E), Tokyo (+135°E), and New York (−75°W).",
    keyTakeaway:
      "Earth spins 15° eastward every hour, so cities further east greet sunrise and solar noon earlier than western time zones.",
  },
  {
    id: "inner-rocky-vs-gas-giants",
    title: "Rocky Terrestrial Planets vs. Gas & Ice Giants",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Solar System Formation",
    equation: "Frost Line (~2.7 AU) Separates Rock from Volatile Ice",
    summary:
      "Inspect interior cross-sections, bulk densities, and moon counts across Mercury, Earth, Jupiter, and Neptune relative to the solar frost line.",
    keyTakeaway:
      "Inside the warm frost line only rock and metal condensed into small dense worlds; beyond it, abundant ice grew massive gas-giant cores.",
  },
  {
    id: "artificial-satellites-leo-geo",
    title: "LEO, GPS (MEO) & Geostationary Satellites",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Orbital Spaceflight",
    equation: "T_GEO = 24 h at Altitude 35,786 km",
    summary:
      "Compare ISS Low Earth Orbit (90 min), GPS Medium Orbit (12 h), and Geostationary Weather Satellites hovering fixed above one equator spot.",
    keyTakeaway:
      "Lower satellites race around Earth in ~90 minutes, whereas at 35,786 km a satellite’s 24-hour period locks it stationary over a single longitude.",
  },

  // ======================== MATRIC / HIGH SCHOOL (+40 → 100 TOTAL) ========================
  // Physics (+2 → 20)
  {
    id: "center-of-mass-toppling",
    title: "Center of Mass, Stability & Tipping Angle",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Static Equilibrium",
    equation: "Stable if Plumb Line Falls Inside Base · tan θ_crit = b / (2h)",
    summary:
      "Tilt a truck or block of adjustable height and base width to watch the Center of Gravity plumb vector cross the pivot edge and trigger toppling.",
    keyTakeaway:
      "Lowering the center of mass and widening the support base dramatically increases the critical tilt angle before gravity creates an overturning torque.",
  },
  {
    id: "total-internal-reflection-fiber",
    title: "Total Internal Reflection & Optical Fiber Core",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Wave Optics",
    equation: "sin θ_c = n₂ / n₁  (n₁ > n₂)",
    summary:
      "Steer a laser inside a dense glass core (n₁) toward lower-index cladding (n₂) to locate the critical angle and bounce signals down a bent fiber.",
    keyTakeaway:
      "When light in a denser medium hits a boundary steeper than critical angle θ_c, 100% reflects back inside with virtually zero signal loss.",
  },

  // Chemistry (+8 → 20)
  {
    id: "electronic-configuration-shells",
    title: "Bohr Shell Filling (2, 8, 8) & Valency Builder",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Atomic Structure",
    equation: "Max Capacity = 2n²  ·  Octet Stability",
    summary:
      "Dial atomic number Z = 1..20 (H to Ca) to populate K, L, M, N electron shells, inspect valence electrons, and predict cation/anion valency.",
    keyTakeaway:
      "Elements in the same periodic group share identical outer valence electron counts, dictating whether they lose, gain, or share electrons.",
  },
  {
    id: "titration-volumetric-flask",
    title: "Volumetric Titration Burette & Endpoint Practical",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Stoichiometry Practical",
    equation: "M₁ V₁ / n₁ = M₂ V₂ / n₂",
    summary:
      "Dispense standardized NaOH from a graduated burette into an HCl flask with phenolphthalein indicator to pinpoint the pale-pink equivalence volume.",
    keyTakeaway:
      "At the exact equivalence point, moles of added OH⁻ equal initial moles of H⁺, turning phenolphthalein faintly pink with a single drop.",
  },
  {
    id: "enthalpy-endo-exothermic",
    title: "Exothermic vs. Endothermic Enthalpy Profiles",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Thermochemistry",
    equation: "ΔH = H_products − H_reactants",
    summary:
      "Compare heat-releasing combustion/neutralization (ΔH < 0) against heat-absorbing thermal decomposition (ΔH > 0) and catalyze activation barrier Eₐ.",
    keyTakeaway:
      "A catalyst lowers the activation energy hill Eₐ without shifting ΔH, speeding both forward and reverse reactions equally.",
  },
  {
    id: "reactivity-series-displacement",
    title: "Metal Reactivity Series & Displacement Bench",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Redox Reactions",
    equation: "Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)",
    summary:
      "Dip strips of Mg, Zn, Fe, or Cu into aqueous metal sulfate solutions to observe real-time copper plating, solution color fade, and reactivity order.",
    keyTakeaway:
      "A more reactive metal readily donates electrons to displace a less reactive metal ion from its aqueous salt solution.",
  },
  {
    id: "esters-carboxylic-alcohols",
    title: "Esterification & Fragrance Synthesis Experiment",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Organic Chemistry",
    equation: "RCOOH + R′OH ⇌ RCOOR′ + H₂O (H₂SO₄ cat.)",
    summary:
      "Pair carboxylic acids (methanoic, ethanoic, butanoic) with alcohols (methanol, ethanol, pentanol) to assemble sweet-smelling fruit esters and water.",
    keyTakeaway:
      "Condensation between a carboxylic acid (–COOH) and an alcohol (–OH) forms an ester linkage (–COO–) with a characteristic fruity aroma.",
  },
  {
    id: "fractional-distillation-petro",
    title: "Hydrocarbon Cracking & Alkene Yield Experiment",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Petrochemicals",
    equation: "C₁₀H₂₂ → C₈H₁₈ + C₂H₄ (Ethene)",
    summary:
      "Crack heavy long-chain paraffin alkanes over hot porous Al₂O₃ catalyst to produce shorter high-demand petrol alkanes and unsaturated ethene.",
    keyTakeaway:
      "Thermal catalytic cracking splits surplus heavy fractions into shorter useful fuels plus reactive alkenes for polymer plastics.",
  },
  {
    id: "salts-precipitation-solubility",
    title: "Ionic Precipitation & Net Ionic Equations",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Aqueous Ions",
    equation: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓",
    summary:
      "Mix cation solutions (Ag⁺, Ba²⁺, Pb²⁺, Cu²⁺) with halide/sulfate/hydroxide reagents to watch characteristic precipitates settle out while spectator ions remain.",
    keyTakeaway:
      "Insoluble ionic lattices precipitate immediately whenever opposing ions collide strongly enough to overcome hydration shells.",
  },
  {
    id: "haber-process-yield-control",
    title: "Industrial Haber Process Ammonia Optimizer",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Industrial Chemistry",
    equation: "N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)  ΔH = −92 kJ/mol",
    summary:
      "Balance reactor temperature (300–600°C) and pressure (50–400 atm) to navigate the industrial trade-off between high equilibrium yield and fast reaction rate.",
    keyTakeaway:
      "Because the forward synthesis is exothermic and reduces gas moles (4 → 2), ~450°C and 200 atm with an iron catalyst optimizes daily ammonia output.",
  },

  // Biology (+7 → 20)
  {
    id: "human-brain-lobes-homeostasis",
    title: "Thermoregulation & Negative Feedback Loop",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Homeostasis",
    equation: "Hypothalamus Setpoint = 37.0°C",
    summary:
      "Shift ambient temperature from freezing (−5°C) to desert heat (44°C) to watch skin arterioles vasodilate/vasoconstrict, sweat glands fire, and muscles shiver.",
    keyTakeaway:
      "Negative feedback opposes deviations from 37°C: vasodilation and sweating shed excess heat, while vasoconstriction and shivering conserve warmth.",
  },
  {
    id: "hormones-insulin-glucagon",
    title: "Blood Glucose Homeostasis: Insulin & Glucagon",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Endocrine System",
    equation: "High Glucose → Insulin → Glycogen  ·  Low → Glucagon",
    summary:
      "Trigger a high-carb meal or intense sprint and watch pancreatic α/β islets secrete glucagon or insulin to stabilize blood glucose near 90 mg/dL.",
    keyTakeaway:
      "Insulin tells liver and muscle cells to store excess glucose as insoluble glycogen; glucagon reverses the storage when blood sugar drops.",
  },
  {
    id: "nitrogen-fixation-symbiosis",
    title: "Root Nodules, Rhizobium & Soil Nitrogen Fixation",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Microbial Symbiosis",
    equation: "N₂ + 8 H⁺ + 8 e⁻ → 2 NH₃ + H₂",
    summary:
      "Adjust soil aeration and legume–Rhizobium symbiosis to trace atmospheric N₂ conversion into ammonium, nitrites, and plant-ready nitrates.",
    keyTakeaway:
      "Plants cannot break the triple N≡N bond directly; symbiotic Rhizobium bacteria inside legume root nodules fix nitrogen in exchange for sugars.",
  },
  {
    id: "heart-valves-ecg-pulse-hs",
    title: "Double Circulation & Exercise Pulse Recovery",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Circulatory Physiology",
    equation: "Pulmonary Circuit (Low P) + Systemic Circuit (High P)",
    summary:
      "Compare oxygenated and deoxygenated blood flow through the four chambers and test how fitness level speeds post-sprint heart rate recovery.",
    keyTakeaway:
      "Double circulation pumps blood twice per cycle: gently to delicate lung capillaries and forcefully from the thick left ventricle to the entire body.",
  },
  {
    id: "respiration-aerobic-anaerobic",
    title: "Aerobic vs. Anaerobic Oxygen Debt Simulator",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Cellular Respiration",
    equation: "Aerobic: 32–36 ATP  ·  Lactic Fermentation: 2 ATP",
    summary:
      "Ramp muscle sprint intensity past VO₂ max to track rising lactic acid buildup and watch post-exercise heavy breathing repay the oxygen debt.",
    keyTakeaway:
      "During maximal sprinting, anaerobic glycolysis supplies rapid emergency ATP alongside lactic acid, which the liver later oxidizes using extra O₂.",
  },
  {
    id: "ecology-quadrat-sampling",
    title: "Field Quadrat Sampling & Biodiversity Index",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Field Ecology",
    equation: "N_est = Mean Count/m² × Total Area  ·  D = 1 − ∑(n/N)²",
    summary:
      "Toss random 1 m² quadrats across a meadow grid to estimate total wildflower population and compute Simpson’s biodiversity index D.",
    keyTakeaway:
      "Random quadrat sampling avoids observer bias and estimates large habitat populations accurately once enough sample squares are averaged.",
  },
  {
    id: "cloning-selective-breeding",
    title: "Selective Breeding vs. Somatic Cell Cloning",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Applied Genetics",
    equation: "Selective Cross = Genetic Mix · SCNT = 100% Nuclear Copy",
    summary:
      "Compare multi-generation selective trait breeding against nuclear transfer cloning (enucleated egg + donor diploid nucleus → surrogate mother).",
    keyTakeaway:
      "Selective breeding gradually shifts allele frequencies across generations, whereas nuclear transfer cloning yields a genetically identical offspring immediately.",
  },

  // Mathematics (+6 → 20)
  {
    id: "trigonometric-graphs-phase",
    title: "Trig Waves: Amplitude, Period & Phase Shift",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Trigonometry",
    equation: "y = A sin(B(x − C)) + D",
    summary:
      "Adjust amplitude A, frequency B, horizontal phase shift C, and midline D to fit transformed sine waves against the parent sin(x) reference.",
    keyTakeaway:
      "Doubling frequency B halves wave period T = 2π/B, while C shifts the wave horizontally and D lifts its vertical equilibrium axis.",
  },
  {
    id: "coordinate-midpoints-circles",
    title: "Circle Equations, Tangents & Perpendicular Radii",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Coordinate Geometry",
    equation: "(x − h)² + (y − k)² = r²  ·  m_tan · m_rad = −1",
    summary:
      "Move circle center (h, k), radius r, and tangency angle to inspect the exact Cartesian circle equation and perpendicular tangent line.",
    keyTakeaway:
      "Any tangent line touches a circle at exactly one point and meets the radius to that point at a strict 90° angle (slopes are negative reciprocals).",
  },
  {
    id: "rational-functions-asymptotes",
    title: "Rational Functions, Poles & Asymptotes",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Algebraic Functions",
    equation: "f(x) = (a x + b) / (x − p) + k",
    summary:
      "Shift vertical pole x = p and horizontal asymptote y = k to explore hyperbola branches, domain restrictions, and reciprocal behavior near division by zero.",
    keyTakeaway:
      "Setting the denominator to zero locates vertical asymptotes where |f(x)| explodes toward ±∞, while large |x| reveals the horizontal asymptote.",
  },
  {
    id: "cumulative-frequency-boxplots",
    title: "Cumulative Frequency Ogive & Box-and-Whisker Plots",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Descriptive Statistics",
    equation: "IQR = Q₃ − Q₁  ·  Median = Q₂ (50th %ile)",
    summary:
      "Reshape exam score spread to watch the S-shaped cumulative frequency ogive update median Q₂, quartiles Q₁/Q₃, and box-plot whiskers live.",
    keyTakeaway:
      "The Interquartile Range (Q₃ − Q₁) captures the middle 50% of data without being distorted by extreme outlier scores.",
  },
  {
    id: "matrices-2x2-cramer-matric",
    title: "2×2 Matrix Inverse & Cramer's Rule Solver",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Matrices & Determinants",
    equation: "x = D_x / D  ·  y = D_y / D  (D = ad − bc)",
    summary:
      "Tune coefficients of two simultaneous linear equations to watch determinants D, D_x, D_y solve the intersection—or go singular when parallel (D = 0).",
    keyTakeaway:
      "When matrix determinant D = ad − bc is zero, the two lines are parallel or identical and no unique inverse matrix A⁻¹ exists.",
  },
  {
    id: "similar-triangles-truss-heights",
    title: "Similar Triangles & Indirect Height Measurement",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Similarity & Proportion",
    equation: "H_tower / S_tower = h_pole / s_pole",
    summary:
      "Measure a tall building or cliff height indirectly using sun-shadow ratios or a mirror sighting clinometer via Angle–Angle triangle similarity.",
    keyTakeaway:
      "Matching two angles guarantees proportional corresponding sides, allowing ground observers to measure towering structures without climbing them.",
  },

  // Astronomy (+17 → 20)
  {
    id: "retrograde-motion-epicycles",
    title: "Apparent Mars Retrograde Motion (Overtake)",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Kinematics",
    equation: "Earth Passes Outer Mars Every 780 Days",
    summary:
      "Watch Earth race around its inner orbit and overtake slower outer Mars, projecting an apparent backward loop across background zodiac stars.",
    keyTakeaway:
      "Retrograde loops do not mean Mars reverses direction in space—they are a perspective illusion caused when fast inner Earth laps slower Mars.",
  },
  {
    id: "solar-flares-sunspot-cycle",
    title: "11-Year Sunspot Cycle & Magnetic Butterfly Plot",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Solar Physics",
    equation: "Sunspot Cycle ≈ 11 Years · Maunder Butterfly Migration",
    summary:
      "Scrub across an 11-year solar cycle to watch cool magnetic sunspots migrate from mid-latitudes toward the solar equator and trigger coronal flares.",
    keyTakeaway:
      "Differential rotation twists the Sun’s magnetic field lines until loops burst through the photosphere as sunspot pairs and flares.",
  },
  {
    id: "parallax-distance-parsec",
    title: "Stellar Parallax & the Parsec Cosmic Ruler",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Astrometry",
    equation: "d (parsecs) = 1 / p (arcseconds)  (1 pc = 3.26 ly)",
    summary:
      "Orbit Earth 1 AU left and right of the Sun to measure the tiny angular shift p of a nearby star against distant background galaxies.",
    keyTakeaway:
      "A star located 1 parsec away shifts by 1 arcsecond across Earth’s 1 AU orbital baseline; farther stars show proportionally tinier parallax angles.",
  },
  {
    id: "binary-star-light-curves",
    title: "Eclipsing Binary Stars & Light Curves",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Stellar Astrophysics",
    equation: "Deep Primary Dip (Hot Star Blocked) · Shallow Secondary Dip",
    summary:
      "Orbit a bright hot star and dimmer orange companion edge-on to record alternating primary and secondary brightness dips in real time.",
    keyTakeaway:
      "The ratio of primary to secondary eclipse depths reveals the surface temperatures of both stars, while eclipse durations measure their radii.",
  },
  {
    id: "planetary-rings-roche-limit",
    title: "Saturn's Rings, Cassini Gap & Orbital Resonance",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Rings",
    equation: "2:1 Resonance with Moon Mimas Clears Cassini Division",
    summary:
      "Compare inner ring ice speed versus outer ring speed and trigger Mimas’s 2:1 gravitational tugs to clear a sharp dark gap in the ring disk.",
    keyTakeaway:
      "Ring particles orbiting twice for every single Mimas orbit receive repeated rhythmic tugs that sweep the Cassini Division clean.",
  },
  {
    id: "escape-speed-atmosphere",
    title: "Escape Speed vs. Planetary Atmosphere Retention",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Atmospheres",
    equation: "Retained if v_esc > 6 · v_rms  (v_rms = √(3kT/m))",
    summary:
      "Test Moon, Mars, Earth, and Jupiter temperatures and masses against H₂, He, N₂, and CO₂ molecular speeds to predict which gases escape to space.",
    keyTakeaway:
      "Lightweight hydrogen molecules race far faster than heavy CO₂ at the same temperature, escaping small rocky worlds while remaining trapped on gas giants.",
  },
  {
    id: "asteroids-kirkwood-gaps",
    title: "Asteroid Belt & Jupiter Kirkwood Resonance Gaps",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Orbital Dynamics",
    equation: "T_ast / T_Jup = 1/3, 2/5, 1/2",
    summary:
      "Inspect asteroid semi-major axes between 2.0 and 3.5 AU to observe deep population gaps carved at exact 3:1, 5:2, and 2:1 resonances with Jupiter.",
    keyTakeaway:
      "Asteroids locked in integer period ratios with massive Jupiter suffer repeated eccentricity kicks that fling them toward the inner planets.",
  },
  {
    id: "stellar-magnitudes-flux",
    title: "Apparent vs. Absolute Magnitude & Inverse-Square Flux",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Photometry",
    equation: "m − M = 5 log₁₀(d / 10 pc)  ·  F ∝ 1 / d²",
    summary:
      "Move a standard star from 10 pc out to 100 pc to watch photon flux fall as 1/d² and apparent magnitude numerical value climb dimmer by +5.",
    keyTakeaway:
      "Moving a star 10× farther cuts apparent brightness 100-fold and raises its apparent magnitude number by exactly +5 magnitudes.",
  },
  {
    id: "spectral-classes-obafgkm",
    title: "Stellar Spectral Classes (OBAFGKM) & Balmer Lines",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Stellar Spectroscopy",
    equation: "O (30,000 K) → G (5,800 K) → M (3,000 K)",
    summary:
      "Step across star classes O, B, A, F, G, K, M to watch blackbody star color shift blue→white→red while hydrogen Balmer and metal absorption lines wax and wane.",
    keyTakeaway:
      "A-type stars (~9,500 K) show the deepest hydrogen Balmer lines because cooler stars leave electrons in n=1 while hotter O stars ionize hydrogen completely.",
  },
  {
    id: "tidal-heating-io-europa",
    title: "Tidal Heating on Io & Europa's Subsurface Ocean",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Geophysics",
    equation: "Laplace 4:2:1 Resonance Flexes Interior Rock",
    summary:
      "Increase orbital eccentricity around giant Jupiter to stretch and compress Io’s mantle each orbit, igniting silicate volcanism and melting Europa’s ocean.",
    keyTakeaway:
      "Varying tidal gravity along an eccentric orbit continuously kneads icy/rocky moons, generating immense internal heat far from the Sun.",
  },
  {
    id: "lagrange-points-jwst",
    title: "Sun–Earth Lagrange Points (L1–L5) & JWST Halo",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "3-Body Astrodynamics",
    equation: "Gravity + Centrifugal Balance in Rotating Frame",
    summary:
      "Explore all five Lagrange equilibrium islands around Earth—positioning SOHO at L1, JWST in Sun-shielded shadow at L2, and Trojan stability at L4/L5.",
    keyTakeaway:
      "At L2 (1.5 million km behind Earth), combined solar and Earth pull accelerates JWST just enough to match Earth’s 365-day orbit permanently.",
  },
  {
    id: "hohmann-transfer-mars",
    title: "Hohmann Elliptical Transfer Orbit to Mars",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Spacecraft Astrodynamics",
    equation: "a_trans = (r₁ + r₂)/2  ·  T_trip = ½ T_ellipse",
    summary:
      "Launch a probe from 1 AU Earth when Mars sits at the exact 44° lead angle to ride a fuel-minimum semi-ellipse tangent to both planetary orbits.",
    keyTakeaway:
      "A Hohmann transfer uses just two brief engine burns—leaving Earth’s orbit at perihelion and circularizing into Mars’s orbit at aphelion 8.5 months later.",
  },
  {
    id: "albedo-planetary-equilibrium",
    title: "Planetary Albedo & Radiative Equilibrium Temp",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Climate Physics",
    equation: "T_eq = T_☉ √(R_☉ / 2d) · (1 − A)^(1/4)",
    summary:
      "Adjust orbital distance d and surface reflectivity albedo A (icy snowball vs. dark basalt ocean) to compute radiative equilibrium temperature.",
    keyTakeaway:
      "Bright ice reflects sunlight (high albedo A), cooling a planet dramatically; dark oceans absorb solar heat, raising equilibrium temperature.",
  },
  {
    id: "meteor-shower-radiant",
    title: "Meteor Showers & Comet Debris Intersections",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Solar System Debris",
    equation: "Parallel Dust Tracks Converge at Perspective Radiant",
    summary:
      "Steer Earth across an ancient comet’s dusty debris ribbon to watch parallel meteoroids streak outward from a single sky radiant constellation.",
    keyTakeaway:
      "Annual meteor showers repeat on fixed calendar dates whenever Earth slices through the leftover particle stream of a periodic comet.",
  },
  {
    id: "solar-fusion-pp-chain",
    title: "Solar Core Proton–Proton Fusion Chain",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Nuclear Astrophysics",
    equation: "4 ¹H → ⁴He + 2 e⁺ + 2 ν_e + 26.7 MeV",
    summary:
      "Step through the three nuclear fusion reactions inside the 15-million-K solar core converting four protons into Helium-4 plus gamma-ray energy.",
    keyTakeaway:
      "Every second the Sun fuses ~600 million tons of hydrogen into helium, turning 0.7% of mass defect directly into sunlight via E = mc².",
  },
  {
    id: "radio-vs-optical-dish",
    title: "Telescope Aperture & Diffraction Resolution Limit",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Observational Optics",
    equation: "θ_min = 1.22 λ / D",
    summary:
      "Vary dish diameter D and observing wavelength λ to test when two closely spaced binary stars merge into one blurred Airy disk or resolve cleanly.",
    keyTakeaway:
      "Because radio waves are ~100,000× longer than visible light, radio observatories need vast dishes or interferometers to match optical sharpness.",
  },
  {
    id: "supernova-remnants-elements",
    title: "Onion-Shell Massive Star Fusion & Supernova",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Nucleosynthesis",
    equation: "H → He → C → Ne → O → Si → Fe (Core Collapse)",
    summary:
      "Peel back the concentric fusion shells of a 20-solar-mass supergiant and trigger iron-core collapse that seeds carbon, oxygen, and gold into space.",
    keyTakeaway:
      "Fusion stops releasing energy at Iron-56; when the inert iron core exceeds ~1.4 solar masses, collapse rebounds into a supernova forging heavy elements.",
  },

  // ======================== FSC / ICS · A-LEVEL / AP (+40 → 100 TOTAL) ========================
  // Physics (+4 → 20)
  {
    id: "gauss-electric-flux-spheres",
    title: "Gauss's Law, Electric Flux & Charged Shell Field",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "Φ_E = ∮ E·dA = Q_enclosed / ε₀",
    summary:
      "Expand a concentric spherical Gaussian surface inside and outside a charged conducting shell to verify zero internal field and 1/r² exterior decay.",
    keyTakeaway:
      "Electric flux depends strictly on net enclosed charge—zero everywhere inside a hollow charged conductor regardless of shell charge.",
  },
  {
    id: "gravitation-potential-wells",
    title: "Gravitational Field Strength & Potential Wells",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Gravitation",
    equation: "g(r) = −GM / r²  ·  φ(r) = −GM / r",
    summary:
      "Trace negative gravitational potential wells φ(r) between Earth and Moon and inspect the neutral Lagrange saddle point where opposing g vectors cancel.",
    keyTakeaway:
      "Gravitational potential φ is always negative relative to infinity; field strength g equals the negative radial slope −dφ/dr of the potential funnel.",
  },
  {
    id: "polarization-malus-law",
    title: "Polarized Light & Malus's Law Analyzer Bench",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Physical Optics",
    equation: "I = I₀ cos² θ  (3-Polarizer Insertion Paradox)",
    summary:
      "Rotate an analyzer angle θ relative to a vertical polarizer—and insert a 45° middle polarizer between crossed 0°/90° filters to restore 12.5% light!",
    keyTakeaway:
      "Adding a 45° intermediate polarizer between crossed 90° polarizers rotates the polarization vector component-by-component, letting light pass again.",
  },
  {
    id: "compton-scattering-xrays",
    title: "Compton Scattering & Photon Wavelength Shift",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Modern & Quantum Physics",
    equation: "Δλ = (h / m_e c)(1 − cos θ)",
    summary:
      "Scatter high-energy X-ray photons off stationary target electrons across angles 0°–180° to verify particle-like momentum transfer and Compton shift Δλ.",
    keyTakeaway:
      "Scattered X-rays lose energy to the recoiling electron and emerge at longer wavelength—maximum shift 2λ_C = 4.85 pm in a 180° head-on bounce.",
  },

  // Chemistry (+7 → 20)
  {
    id: "arrhenius-activation-energy",
    title: "Arrhenius Plot & Activation Energy (Eₐ)",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Chemical Kinetics",
    equation: "ln k = ln A − (Eₐ / R)(1 / T)",
    summary:
      "Tune activation barrier Eₐ and temperature T to compare Maxwell–Boltzmann reactive tail fractions and extract −Eₐ/R slope from the Arrhenius line.",
    keyTakeaway:
      "Lowering activation energy Eₐ or raising temperature T exponentially grows the fraction of collisions surpassing the energy threshold.",
  },
  {
    id: "ksp-solubility-common-ion",
    title: "Solubility Product K_sp & Common-Ion Effect",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Ionic Equilibria",
    equation: "K_sp = [Ag⁺][Cl⁻]  (Q > K_sp → Precipitate)",
    summary:
      "Add common-ion NaCl into a saturated AgCl or PbI₂ solution to watch Le Chatelier’s principle suppress molar solubility and precipitate fresh solid.",
    keyTakeaway:
      "Because K_sp stays constant at fixed temperature, raising [Cl⁻] via a common-ion salt forces [Ag⁺] down proportionally via precipitation.",
  },
  {
    id: "transition-metals-crystal-field",
    title: "Transition Metal d-Orbital Splitting & Color",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Coordination Chemistry",
    equation: "Δ_oct = h c / λ_absorbed  (t₂g ↔ e_g)",
    summary:
      "Swap ligands along the spectrochemical series (I⁻ < H₂O < NH₃ < CN⁻) on Ti³⁺/Cu²⁺ octahedral complexes to shift Δ_oct and observed complementary color.",
    keyTakeaway:
      "Strong-field ligands widen the d–d energy gap Δ_oct, absorbing shorter blue-violet photons and transmitting complementary yellow-orange colors.",
  },
  {
    id: "benzene-electrophilic-aromatic",
    title: "Benzene Resonance Delocalization vs. Cyclohexatriene",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Aromatic Organic Chemistry",
    equation: "Resonance Stabilization = 152 kJ/mol",
    summary:
      "Compare hypothetical alternating C=C cyclohexatriene hydrogenation enthalpy (−360 kJ/mol) against real benzene (−208 kJ/mol) and its delocalized π ring.",
    keyTakeaway:
      "Delocalizing six π electrons symmetrically across all six carbons stabilizes benzene by 152 kJ/mol, favoring substitution over addition.",
  },
  {
    id: "stereochemistry-enantiomers-optical",
    title: "Chiral Centers, Enantiomers & Polarimeter Rotation",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Stereochemistry",
    equation: "[α] = α_obs / (l · c)  ·  Enantiomeric Excess (ee)",
    summary:
      "Vary the mixture ratio between (+)-dextrorotatory and (−)-levorotatory enantiomers inside a polarimeter tube to watch net plane-polarized rotation vanish at 50:50.",
    keyTakeaway:
      "Mirror-image R and S enantiomers rotate polarized light by equal magnitudes in opposite directions, cancelling cleanly to zero in a racemic mixture.",
  },
  {
    id: "hess-cycle-calorimetry-fsc",
    title: "Hess's Law Enthalpy Cycles & Bond Energies",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Thermochemistry",
    equation: "ΔH_rxn = ∑ΔH_c(reactants) − ∑ΔH_c(products)",
    summary:
      "Construct indirect thermodynamic triangles using combustion or formation arrows to verify path independence between reactants and products.",
    keyTakeaway:
      "Because enthalpy H is a state function, total ΔH depends solely on initial and final states—never on the intermediate chemical pathway taken.",
  },
  {
    id: "raoult-vapor-pressure-azeotrope",
    title: "Raoult's Law & Boiling-Point Composition Diagram",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Phase Equilibria",
    equation: "P_total = x_A P_A° + x_B P_B°",
    summary:
      "Step fractional vapor–liquid equilibrium plates on a benzene–toluene P–x / T–x diagram to see vapor always enriched in the more volatile component.",
    keyTakeaway:
      "Successive condensation–vaporization stages climb the phase lens toward pure lower-boiling component unless a constant-boiling azeotrope forms.",
  },

  // Biology (+10 → 20)
  {
    id: "hardy-weinberg-selection-ap",
    title: "Population Genetics: Drift, Bottleneck & Selection",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Evolutionary Genetics",
    equation: "p(t+1) Random Drift vs. Directional Selection s",
    summary:
      "Simulate small versus large populations across 40 generations to watch random genetic drift fix or lose alleles rapidly compared to natural selection.",
    keyTakeaway:
      "Genetic drift causes huge unpredictable allele swings in tiny bottleneck populations even without natural selection favoring either trait.",
  },
  {
    id: "synaptic-transmission-neuro",
    title: "Chemical Synapse, Ca²⁺ Vesicles & EPSP/IPSP",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Neurobiology",
    equation: "AP → Ca²⁺ Influx → Exocytosis → Postsynaptic Integration",
    summary:
      "Fire excitatory (glutamate/Na⁺) and inhibitory (GABA/Cl⁻) inputs across a synaptic cleft to observe vesicle fusion and axon hillock threshold summation.",
    keyTakeaway:
      "A postsynaptic neuron fires an action potential only when spatial and temporal summation of EPSPs and IPSPs lifts the axon hillock past −55 mV.",
  },
  {
    id: "muscle-sarcomere-sliding",
    title: "Sarcomere Sliding Filament & Cross-Bridge Cycle",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Musculoskeletal Physiology",
    equation: "Ca²⁺ Uncovers Actin · ATP Cock & Detach Myosin",
    summary:
      "Toggle cytosolic Ca²⁺ and ATP levels to slide thin actin filaments past thick myosin heads, shrinking the H-zone and I-band while the A-band stays constant.",
    keyTakeaway:
      "Individual actin and myosin filaments never shorten—contraction pulls thin filaments inward, requiring fresh ATP to detach myosin heads.",
  },
  {
    id: "dna-operon-epigenetics",
    title: "Epigenetics: Histone Acetylation & Methylation",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Eukaryotic Gene Control",
    equation: "HAT Acetylation → Euchromatin · Methylation → Heterochromatin",
    summary:
      "Add acetyl groups to histone tails to loosen tightly wound nucleosomes into open euchromatin so RNA Polymerase II can transcribe genes without altering DNA.",
    keyTakeaway:
      "Epigenetic tags switch transcription on or off by physically opening or locking chromatin accessibility without mutating the underlying base sequence.",
  },
  {
    id: "chi-square-genetics-ap",
    title: "Chi-Square (χ²) Mendelian Goodness-of-Fit Model",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "AP Biostatistics",
    equation: "χ² = ∑ (O − E)² / E  (Critical α = 0.05)",
    summary:
      "Enter observed F₂ dihybrid fruit-fly offspring counts against expected 9:3:3:1 ratios to compute χ², degrees of freedom, and null-hypothesis verdict.",
    keyTakeaway:
      "If calculated χ² exceeds the critical table threshold (7.82 for df = 3), random chance alone cannot explain the deviation—hinting at gene linkage or selection.",
  },
  {
    id: "phylogenetic-cladogram-ap",
    title: "Phylogenetic Cladogram & Molecular Clock Model",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Evolution & Systematics",
    equation: "Shared Derived Traits (Synapomorphies) Minimize Steps",
    summary:
      "Compare cytochrome-c amino acid differences and morphological synapomorphies across five taxa to construct the most parsimonious evolutionary tree.",
    keyTakeaway:
      "Maximum parsimony favors the cladogram requiring the fewest independent trait mutations, grouping species by shared derived characters.",
  },
  {
    id: "menstrual-hormone-feedback",
    title: "Ovarian–Pituitary Cycle: FSH, LH & Progesterone",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Reproductive Endocrinology",
    equation: "Day 14 Estrogen Peak → Positive Feedback LH Surge",
    summary:
      "Scrub Day 1 through Day 28 of the cycle to watch pituitary FSH/LH, ovarian estrogen/progesterone, follicle maturation, ovulation, and uterine lining sync.",
    keyTakeaway:
      "Sustained high estrogen before Day 14 flips feedback from negative to positive, triggering the sharp LH surge that ruptures the follicle at ovulation.",
  },
  {
    id: "photosynthesis-c3-c4-cam",
    title: "C3, C4 & CAM Photosynthesis vs. Photorespiration",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Plant Biochemistry",
    equation: "RuBisCO (C3) vs. Spatial C4 / Temporal CAM PEP-Case",
    summary:
      "Raise leaf temperature and aridity to compare C3 photorespiration losses against C4 bundle-sheath CO₂ pumping and nocturnal CAM stomatal opening.",
    keyTakeaway:
      "C4 and CAM plants pre-fix CO₂ with oxygen-blind PEP carboxylase, feeding concentrated CO₂ to RuBisCO so hot dry leaves waste far less ATP.",
  },
  {
    id: "kidney-loop-of-henle-adh",
    title: "Countercurrent Multiplier & ADH Osmoregulation",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Renal Physiology",
    equation: "Cortex 300 mOsm/L → Medulla 1200 mOsm/L",
    summary:
      "Toggle hydration and ADH (vasopressin) levels to insert aquaporin-2 channels in the collecting duct and recover concentrated water down the medullary gradient.",
    keyTakeaway:
      "The Loop of Henle builds a steep salty medulla (1200 mOsm/L) so ADH-opened aquaporins can passively reabsorb water and produce concentrated urine.",
  },
  {
    id: "signal-transduction-gpcr",
    title: "GPCR Second Messenger & Kinase Amplification",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Cell Signaling",
    equation: "1 Ligand → G-Protein → cAMP → 10⁶ Glucose-1-P",
    summary:
      "Trigger epinephrine binding to a membrane GPCR to watch adenylyl cyclase spike cAMP and cascade PKA phosphorylation into massive glycogen breakdown.",
    keyTakeaway:
      "Multi-step phosphorylation cascades amplify a single extracellular hormone molecule into millions of activated intracellular enzyme products.",
  },

  // Mathematics (+6 → 20)
  {
    id: "partial-derivatives-gradients",
    title: "Multivariable Contours, Partials & Gradient Vector",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Multivariable Calculus",
    equation: "∇f = (∂f/∂x, ∂f/∂y) ⊥ Level Curves",
    summary:
      "Move point (x₀, y₀) across contour hills and saddles to inspect partial slices ∂f/∂x, ∂f/∂y and verify that gradient ∇f always points steepest uphill.",
    keyTakeaway:
      "The gradient vector ∇f always sits strictly perpendicular to level contour curves and points in the direction of maximum directional derivative.",
  },
  {
    id: "integration-by-parts-volumes",
    title: "Solids of Revolution: Disk & Washer Volumes",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Integral Calculus",
    equation: "V = π ∫_a^b ([R(x)]² − [r(x)]²) dx",
    summary:
      "Spin profiles like √x, x², or 1/x around the x-axis and slice them into n thin circular disks/washers to converge toward exact 3D volume.",
    keyTakeaway:
      "Revolving any non-negative curve around an axis stacks cylindrical disks of volume π r² dx whose Riemann sum converges to the definite integral.",
  },
  {
    id: "parametric-polar-roses",
    title: "Polar Roses, Cardioids & Parametric Lissajous",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Parametric & Polar Curves",
    equation: "r = a cos(n θ)  ·  (x, y) = (sin(p t), sin(q t))",
    summary:
      "Vary rose petal frequency n (even → 2n petals, odd → n petals) and Lissajous frequency ratio p:q to sweep symmetric curves across polar axes.",
    keyTakeaway:
      "In r = a cos(nθ), odd n retraces the same n petals twice over 0..2π, whereas even n generates 2n distinct non-overlapping petals.",
  },
  {
    id: "hypothesis-testing-pvalues",
    title: "Hypothesis Testing, α Significance & p-Values",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "AP Inferential Statistics",
    equation: "z = (x̄ − μ₀) / (σ/√n)  ·  Reject H₀ if p < α",
    summary:
      "Adjust sample mean x̄, sample size n, and α threshold (0.01/0.05/0.10) to compare Null H₀ vs. Alternative H₁ distributions and Type I/II error areas.",
    keyTakeaway:
      "The p-value measures how unlikely your observed sample statistic is assuming H₀ is true; larger samples n sharpen test power dramatically.",
  },
  {
    id: "markov-chains-steady-state",
    title: "Markov Chains, State Graphs & Steady-State Matrix",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Linear Stochastic Algebra",
    equation: "v_{k+1} = v_k P  ·  π P = π",
    summary:
      "Tune transition probabilities between Sunny and Rainy (or Market Share A/B) states and step iterations k = 0..25 to watch vectors lock onto equilibrium π.",
    keyTakeaway:
      "Regardless of the starting distribution v₀, a regular ergodic Markov chain converges monotonically to a unique stationary eigenvector π.",
  },
  {
    id: "binary-search-trees-ics",
    title: "Binary Search Tree & Logarithmic Search (ICS)",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "ICS Computer Science",
    equation: "Left < Node < Right  ·  O(log₂ n) Comparisons",
    summary:
      "Search target keys through a balanced Binary Search Tree to watch half the remaining subtree vanish at every branch compared to linear scan.",
    keyTakeaway:
      "Each BST node comparison halves the remaining search space, finding any key among 1,000,000 sorted records in at most ~20 comparisons.",
  },

  // Astronomy (+13 → 20)
  {
    id: "gravitational-lensing-einstein",
    title: "Gravitational Lensing & Einstein Ring Geometry",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "General Relativity",
    equation: "θ_E = √[(4GM / c²) · D_LS / (D_L D_S)]",
    summary:
      "Offset a distant quasar behind a massive foreground galaxy cluster to watch bent spacetime stretch the background light into twin arcs or a full Einstein ring.",
    keyTakeaway:
      "Exact source–lens–observer alignment produces a circular Einstein ring whose angular radius measures total foreground mass—including dark matter.",
  },
  {
    id: "doppler-spectroscopy-exoplanets",
    title: "Radial Velocity Wobble & Exoplanet Mass",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Exoplanet Detection",
    equation: "K ∝ M_p sin i / √a_p",
    summary:
      "Orbit a massive Hot Jupiter close to a host star to measure sinusoidal stellar blueshift/redshift wobble and deduce unseen planet mass M_p sin i.",
    keyTakeaway:
      "Star and planet orbit their shared barycenter; massive short-period planets induce dramatic meters-per-second radial velocity swings in starlight.",
  },
  {
    id: "chandrasekhar-white-dwarf",
    title: "Electron Degeneracy & Chandrasekhar Limit (1.44 M☉)",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Compact Stars",
    equation: "M_Ch ≈ 1.44 M_☉  ·  R_WD ∝ M^(-1/3)",
    summary:
      "Pile mass onto a carbon–oxygen white dwarf to observe quantum electron degeneracy shrink the star smaller—until crossing 1.44 M☉ triggers collapse.",
    keyTakeaway:
      "Unlike ordinary stars, white dwarfs shrink as they gain mass; beyond 1.44 solar masses even relativistic electron degeneracy fails to halt collapse.",
  },
  {
    id: "pulsar-lighthouse-spindown",
    title: "Millisecond Pulsar Magnetic Lighthouse & Beam",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "High-Energy Astrophysics",
    equation: "I₁ R₁² ω₁ = I₂ R₂² ω₂  ·  B ∝ √(P Ṗ)",
    summary:
      "Rotate an oblique-dipole neutron star so its radio beams sweep past Earth like a lighthouse, tracking pulse period P and magnetic braking spindown.",
    keyTakeaway:
      "Core collapse conserves angular momentum (Iω), spinning a 20 km neutron star hundreds of times per second while compressing magnetic fields to ~10⁸ Tesla.",
  },
  {
    id: "cmb-blackbody-anisotropy",
    title: "Cosmic Microwave Background & Acoustic Power Peaks",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Precision Cosmology",
    equation: "T_CMB = 2.7255 K  ·  First Acoustic Peak l ≈ 220",
    summary:
      "Explore the ultra-smooth 2.725 K CMB spectrum and tune baryon/dark-matter density to shift the 1° angular sound-horizon peak in cosmic power spectra.",
    keyTakeaway:
      "The angular size (~1°) of the first CMB acoustic peak measures spatial geometry—confirming our universe is geometrically flat to high precision.",
  },
  {
    id: "accretion-disk-eddington",
    title: "Black Hole Accretion Disk & Eddington Limit",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativistic Accretion",
    equation: "L_Edd = 4π G M m_p c / σ_T ≈ 1.26×10³¹ (M/M_☉) W",
    summary:
      "Increase mass inflow onto a supermassive black hole until outward photon radiation pressure balances inward gravity at the Eddington luminosity cap.",
    keyTakeaway:
      "Friction inside swirling accretion disks converts up to ~10–40% of rest mass into blazing X-rays—far more efficient than nuclear fusion.",
  },
  {
    id: "jeans-instability-star-birth",
    title: "Jeans Mass Instability & Protostellar Collapse",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Star Formation",
    equation: "M_J ∝ T^(3/2) ρ^(−1/2)",
    summary:
      "Cool and compress a giant molecular cloud until self-gravity overwhelms internal thermal gas pressure (M > M_J), triggering free-fall star birth.",
    keyTakeaway:
      "Cold dense cores have low Jeans mass, allowing giant molecular clouds to fragment into clusters of newborn protostars.",
  },
  {
    id: "supernova-type1a-dark-energy",
    title: "Type Ia Supernovae & Accelerating Dark Energy",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Observational Cosmology",
    equation: "Ω_M ≈ 0.31 · Ω_Λ ≈ 0.69  (q₀ < 0 Accelerating)",
    summary:
      "Compare distant Type Ia standard-candle magnitudes against matter-only vs. ΛCDM dark-energy cosmological models across redshift z = 0..1.5.",
    keyTakeaway:
      "High-redshift Type Ia supernovae appear ~25% dimmer than a decelerating matter-only cosmos predicts—proving dark energy Ω_Λ accelerates expansion.",
  },
  {
    id: "roche-lobe-mass-transfer",
    title: "Close Binary Roche Lobes & L₁ Mass Overflow",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Binary Evolution",
    equation: "Overflow Through Inner Lagrange Point L₁",
    summary:
      "Expand an evolving donor star until its outer envelope fills its teardrop Roche lobe and streams gas through L₁ into a compact companion accretion disk.",
    keyTakeaway:
      "Binary mass transfer through L₁ dramatically alters both stars’ lifetimes—rejuvenating companions and feeding X-ray binaries and Type Ia supernovae.",
  },
  {
    id: "synchrotron-jet-relativistic",
    title: "Relativistic Beaming & AGN Blazar Jets",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "High-Energy Astrophysics",
    equation: "δ = 1 / [γ (1 − β cos θ)]  ·  Flux ∝ δ⁴",
    summary:
      "Aim a near-lightspeed plasma jet (β = 0.90–0.99c) toward Earth to see relativistic Doppler beaming make the approaching jet outshine its counter-jet 100-fold.",
    keyTakeaway:
      "Relativistic aberration focuses jet radiation into a narrow forward cone of half-angle ~1/γ, causing head-on blazars to blaze enormously brighter.",
  },
  {
    id: "galactic-parallax-cepheids",
    title: "Cepheid Period–Luminosity Cosmic Distance Ladder",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Extragalactic Distances",
    equation: "M_V = −2.81 log₁₀(P_days) − 1.43  (Leavitt Law)",
    summary:
      "Measure the pulsation period P (days) of a Cepheid variable star in a distant spiral galaxy to unlock its true luminosity and calculate megaparsec distance.",
    keyTakeaway:
      "Henrietta Leavitt’s Period–Luminosity relation turns pulsating Cepheid stars into calibrated standard candles bridging nearby stars to distant galaxies.",
  },
  {
    id: "kerr-black-hole-ergosphere",
    title: "Kerr Rotating Black Hole, Ergosphere & ISCO",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "General Relativity",
    equation: "r_ISCO = 6M (Spin 0) → 1M (Max Prograde Spin a→M)",
    summary:
      "Spin up dimensionless Kerr parameter a/M from 0 (Schwarzschild) to 0.998 to watch the oblate ergosphere bulge and prograde inner stable orbit shrink inward.",
    keyTakeaway:
      "Rapid black hole spin drags spacetime around with it, allowing stable accretion orbits much closer to the event horizon and powering Penrose energy extraction.",
  },
  {
    id: "cosmic-nucleosynthesis-bbn",
    title: "Big Bang Nucleosynthesis: Primordial D, ⁴He & ⁷Li",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Early Universe Physics",
    equation: "n/p ≈ 1/7 Freeze-Out → Y_p ≈ 25% ⁴He by Mass",
    summary:
      "Adjust baryon-to-photon ratio η₁₀ across the first 3–20 minutes after the Big Bang to trace primordial Hydrogen (~75%), Helium-4 (~25%), and trace Deuterium.",
    keyTakeaway:
      "A 1:7 neutron-to-proton ratio frozen out at 1 second combined almost completely into Helium-4 nuclei, locking in the universe’s 25% primordial helium mass.",
  },
];
