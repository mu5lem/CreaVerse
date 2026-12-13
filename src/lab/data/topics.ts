import { ScienceTopicMeta } from "../types/science";
import { EXTENDED_SCIENCE_TOPICS } from "./topicsExtended";
import { SCALE_TOPICS_META } from "../simulations/scale/topicsScale300";

export const SCIENCE_TOPICS: ScienceTopicMeta[] = [
  // ======================== MIDDLE SCHOOL (60) ========================
  {
    id: "states-of-matter",
    title: "States of Matter & Phase Transitions",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Thermal Physics",
    equation: "Q = m c ΔT  ·  Q = m L",
    summary:
      "Adding thermal energy increases molecular kinetic motion until intermolecular bonds break at melting and boiling plateaus.",
    keyTakeaway:
      "Temperature stays constant during a phase change because added energy goes into breaking intermolecular forces rather than speeding up particles.",
  },
  {
    id: "lever-mechanics",
    title: "Simple Machines: Torque & Levers",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Classical Mechanics",
    equation: "τ = F · d  ·  IMA = d_E / d_L",
    summary:
      "A rigid beam pivoting on a fulcrum trades applied distance for multiplied force whenever clockwise and counter-clockwise torques balance.",
    keyTakeaway:
      "Moving the fulcrum closer to a heavy load lengthens the effort arm, allowing a smaller effort force to lift a larger weight.",
  },
  {
    id: "seasons-phases",
    title: "Axial Tilt, Seasons & Solar Incidence",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "I = I₀ cos(θ_zenith)",
    summary:
      "Earth’s 23.5° axial tilt changes the angle at which sunlight strikes each hemisphere and shifts day length throughout the annual orbit.",
    keyTakeaway:
      "Seasons are driven by axial tilt spreading or concentrating sunlight—not by Earth’s slight orbital distance variation.",
  },
  {
    id: "water-cycle",
    title: "The Water Cycle & Phase Fluxes",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "P_precip = E_evap − ΔS_vapor",
    summary:
      "Solar heating evaporates ocean water into rising vapor that cools, condenses into clouds, precipitates onto land, and returns via runoff.",
    keyTakeaway:
      "Warmer air holds exponentially more water vapor, accelerating both evaporation from oceans and heavy precipitation intensity.",
  },
  {
    id: "lunar-phases",
    title: "Moon Phases & Solar / Lunar Eclipses",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "f_lit = (1 − cos φ) / 2",
    summary:
      "As the Moon orbits Earth every 29.5 days, our viewing angle of its sunlit hemisphere creates phases from New Moon to Full Moon.",
    keyTakeaway:
      "Eclipses only happen when the New or Full Moon crosses the ecliptic plane near a lunar node—otherwise the 5.1° orbital tilt misses the shadow.",
  },
  {
    id: "buoyancy-density",
    title: "Density, Displacement & Buoyancy",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Fluid Mechanics",
    equation: "F_B = ρ_fluid · V_disp · g",
    summary:
      "An immersed object experiences an upward buoyant force equal to the weight of the fluid it pushes aside.",
    keyTakeaway:
      "An object floats whenever its average density is less than the fluid’s density, sinking until displaced fluid weight equals object weight.",
  },
  {
    id: "sound-waves",
    title: "Sound Waves: Pitch & Loudness",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Acoustics",
    equation: "v = f · λ  (≈ 343 m/s)",
    summary:
      "A vibrating cone creates alternating longitudinal compressions and rarefactions in air whose frequency sets pitch and amplitude sets loudness.",
    keyTakeaway:
      "Higher frequency compresses wavelengths closer together (higher pitch), while larger amplitude packs air molecules more densely (louder sound).",
  },
  {
    id: "simple-circuits",
    title: "Series vs. Parallel Circuits",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Electricity",
    equation: "V = I · R  ·  P = V · I",
    summary:
      "Adding bulbs in series splits battery voltage and dims every bulb, while parallel branches give every bulb full voltage.",
    keyTakeaway:
      "Parallel circuits keep each branch at full battery voltage and stay lit even if a single branch breaks.",
  },
  {
    id: "heat-transfer",
    title: "Conduction, Convection & Radiation",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Thermal Energy",
    equation: "q_cond = −k ΔT / L",
    summary:
      "Thermal energy travels by atomic collisions in solids (conduction), buoyant fluid circulation (convection), or infrared electromagnetic waves (radiation).",
    keyTakeaway:
      "Only thermal radiation can cross a vacuum like outer space, whereas conduction and convection require matter.",
  },
  {
    id: "plate-tectonics",
    title: "Plate Tectonics & Crustal Boundaries",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "v_plate ≈ 2–10 cm/yr",
    summary:
      "Mantle convection drives lithospheric plates apart at mid-ocean ridges, together at subduction trenches, and sideways along transform faults.",
    keyTakeaway:
      "Subducting oceanic plates melt water-rich crust deep underground, fueling volcanic arcs and the deepest ocean trenches.",
  },
  {
    id: "photosynthesis-basics",
    title: "Photosynthesis & Leaf Gas Exchange",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Cellular Energetics",
    equation: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂",
    summary:
      "Chloroplasts capture light photons to split water, releasing oxygen gas while fixing carbon dioxide into energy-rich glucose sugars.",
    keyTakeaway:
      "Photosynthesis slows whenever light, carbon dioxide, or temperature becomes the limiting factor—even if the other inputs are abundant.",
  },
  {
    id: "food-web-energy",
    title: "Trophic Pyramids & 10% Energy Rule",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Ecology",
    equation: "E_n = E₀ · ηⁿ  (η ≈ 0.10)",
    summary:
      "Only about 10% of chemical energy at one trophic level becomes biomass at the next; the rest is lost as metabolic heat and waste.",
    keyTakeaway:
      "Because 90% of energy dissipates at every transfer step, ecosystems support far fewer apex predators than plants.",
  },
  {
    id: "cell-osmosis",
    title: "Cell Membranes & Osmosis",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Cell Biology",
    equation: "J_w = L_p (Δπ − ΔP)",
    summary:
      "Water molecules diffuse across a selectively permeable membrane from lower solute concentration toward higher solute concentration.",
    keyTakeaway:
      "In hypertonic solutions cells shrivel from water loss; in hypotonic water animal cells swell while rigid plant cell walls build turgor pressure.",
  },
  {
    id: "atomic-basics",
    title: "Atom Builder: Protons, Neutrons & Electrons",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Atomic Structure",
    equation: "A = Z + N  ·  q = Z − e⁻",
    summary:
      "Proton count (Z) defines the element, neutrons stabilize the nucleus across isotopes, and valence electrons govern net ionic charge.",
    keyTakeaway:
      "Changing protons changes the element itself, changing neutrons makes an isotope, and changing electrons creates a charged ion.",
  },
  {
    id: "rock-cycle",
    title: "The Rock Cycle & Crystal Growth",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "d_crystal ∝ √(t_cool)",
    summary:
      "Magma cooling speed sets igneous crystal size, weathering and compaction forge sedimentary strata, and heat-pressure bands create metamorphic rock.",
    keyTakeaway:
      "Slowly cooling underground magma grows large interlocking granite crystals, while rapid lava quenching freezes into glassy obsidian.",
  },
  {
    id: "magnetic-fields",
    title: "Magnetic Poles & Field Lines",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Magnetism",
    equation: "B(r) ∝ m / r³",
    summary:
      "Bar magnets create invisible dipole fields emerging from North poles and curving into South poles; opposite poles attract while like poles repel.",
    keyTakeaway:
      "Breaking or flipping a magnet reveals magnetic field lines always form closed loops—north and south poles always exist together.",
  },
  {
    id: "pulley-systems",
    title: "Pulleys & Mechanical Advantage",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Simple Machines",
    equation: "F_effort = W / n  ·  d_pull = n · h",
    summary:
      "Adding movable pulleys splits a heavy load across multiple supporting rope strands, reducing required pulling force in exchange for pulling more rope.",
    keyTakeaway:
      "With 4 supporting rope strands, you pull with one-fourth the force—but must pull 4 meters of rope to lift the crate 1 meter.",
  },
  {
    id: "friction-ramps",
    title: "Inclined Planes & Surface Friction",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Forces & Motion",
    equation: "F_net = mg(sin θ − μ_k cos θ)",
    summary:
      "Gravity pulls a block down a ramp while normal-force friction opposes sliding; steeper slopes or slicker surfaces trigger faster acceleration.",
    keyTakeaway:
      "A block remains stationary until the downslope gravity component exceeds static friction (tan θ > μ_s).",
  },
  {
    id: "acid-base-litmus",
    title: "The pH Scale & Natural Indicators",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Acids & Bases",
    equation: "pH + pOH = 14  (25 °C)",
    summary:
      "Acidic solutions release abundant H⁺ ions (pH < 7), neutral water balances H⁺ and OH⁻ at pH 7, and basic solutions hold excess OH⁻ (pH > 7).",
    keyTakeaway:
      "Every step of 1 pH unit represents a tenfold shift in hydrogen ion concentration.",
  },
  {
    id: "mixtures-solutions",
    title: "Solubility, Temperature & Saturation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Solutions",
    equation: "S_max(T) = m_solute / 100 g H₂O",
    summary:
      "Dissolving solid salts or sugar in water reaches a temperature-dependent saturation ceiling beyond which extra crystals settle undissolved.",
    keyTakeaway:
      "Heating water increases kinetic collisions, usually allowing more solid solute to dissolve before saturation.",
  },
  {
    id: "chemical-vs-physical",
    title: "Physical vs. Chemical Changes",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Conservation of Mass",
    equation: "∑ m_reactants = ∑ m_products",
    summary:
      "Physical changes alter phase or spacing without breaking covalent bonds, whereas chemical reactions rearrange atoms into new substances while conserving mass.",
    keyTakeaway:
      "Even when wood burns or iron rusts, the total atom count and mass in a closed container stay strictly identical.",
  },
  {
    id: "human-lungs",
    title: "Breathing & Diaphragm Mechanics",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Respiratory System",
    equation: "P₁ V₁ = P₂ V₂  (Boyle’s Law)",
    summary:
      "Contracting the diaphragm expands chest volume, dropping lung pressure below atmospheric pressure so outside air rushes inward.",
    keyTakeaway:
      "Air is not sucked in by magic—expanding lung volume lowers internal pressure below outside air pressure.",
  },
  {
    id: "heart-circulation",
    title: "Heart Chambers & Double Circulation",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Circulatory System",
    equation: "CO = HR × SV",
    summary:
      "The right heart pumps oxygen-poor blood to the lungs for gas exchange while the muscular left ventricle drives oxygenated blood to the entire body.",
    keyTakeaway:
      "During exercise, both heart rate and stroke volume climb to multiply oxygen delivery to working muscles.",
  },
  {
    id: "solar-system-scale",
    title: "Planetary Orbits & Solar System Scale",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Science",
    equation: "T² = a³  (AU & Earth Years)",
    summary:
      "Inner rocky planets race rapidly around the Sun while distant gas and ice giants travel vast, slow orbits taking decades or centuries.",
    keyTakeaway:
      "Orbital speed drops smoothly with distance from the Sun because solar gravitational pull weakens as 1/r².",
  },
  {
    id: "greenhouse-effect",
    title: "Atmospheric Greenhouse Energy Balance",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Climate",
    equation: "T_eq = [(1−α) S₀ / (4 ε σ)]^(1/4)",
    summary:
      "Visible sunlight passes through the atmosphere to warm Earth, while greenhouse gases absorb and re-radiate outgoing infrared heat.",
    keyTakeaway:
      "Without natural greenhouse gases Earth would freeze around −18 °C; excess CO₂ traps extra infrared energy and raises surface equilibrium.",
  },

  {
    id: "static-electricity",
    title: "Static Electricity & Electroscope Experiment",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Electrostatics",
    equation: "q_net = (n_p − n_e) · e",
    summary:
      "Rubbing insulators transfers surface electrons by friction, causing excess like charges on gold leaves to repel and diverge.",
    keyTakeaway:
      "Only negatively charged electrons transfer during rubbing; equal and opposite charges appear on the rod and cloth.",
  },
  {
    id: "light-reflection-mirrors",
    title: "Plane & Curved Mirror Reflection",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Geometric Optics",
    equation: "θ_i = θ_r",
    summary:
      "Light bounces off polished surfaces with angle of reflection equal to angle of incidence, converging rays in concave mirrors.",
    keyTakeaway:
      "Every light ray obeys θ_i = θ_r relative to the local surface normal—even on curved mirrors.",
  },
  {
    id: "pendulum-time-period",
    title: "Simple Pendulum & Time Period",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Oscillations",
    equation: "T = 2π √(L / g)",
    summary:
      "A suspended bob swings back and forth at a steady period determined by string length and gravity, independent of bob mass.",
    keyTakeaway:
      "Quadrupling the pendulum string length doubles its oscillation time period, whereas changing bob mass leaves period unchanged.",
  },
  {
    id: "filtration-distillation",
    title: "Filtration & Distillation Separation Practical",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Separation Science",
    equation: "T_boil(A) < T_boil(B)",
    summary:
      "Insoluble solids trap on filter paper pores while miscible liquids separate inside a heated distillation condenser by boiling point.",
    keyTakeaway:
      "Filtration separates mixtures by particle size, whereas distillation separates dissolved liquids by boiling-point difference.",
  },
  {
    id: "rusting-combustion",
    title: "Iron Rusting & Oxidation Experiment",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Chemical Reactions",
    equation: "4 Fe + 3 O₂ + x H₂O → 2 Fe₂O₃·xH₂O",
    summary:
      "Iron corrodes into reddish rust only when exposed to both oxygen and moisture; salt speeds electron flow and accelerates rust.",
    keyTakeaway:
      "Blocking either air (with oil) or water (with desiccant) halts iron oxidation completely.",
  },
  {
    id: "digestive-system-enzymes",
    title: "Human Digestion & Enzyme Breakdown",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Human Physiology",
    equation: "Starch → Maltose  ·  Protein → Peptides",
    summary:
      "Each digestive organ maintains its own pH and specialized enzymes—salivary amylase, gastric pepsin, and intestinal lipase—to break down food.",
    keyTakeaway:
      "Pepsin works best in strongly acidic stomach juice (pH 2), while intestinal enzymes activate in alkaline bile.",
  },
  {
    id: "germination-tropism",
    title: "Seed Germination & Plant Tropisms",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Plant Responses",
    equation: "Auxin Gradient → Differential Elongation",
    summary:
      "Seedlings bend shoots toward sunlight (phototropism) and grow roots downward with gravity (gravitropism) guided by auxin redistribution.",
    keyTakeaway:
      "Auxin concentrates on the shaded side of a stem, elongating shaded cells faster so the shoot curves toward light.",
  },
  {
    id: "soil-erosion-layers",
    title: "Soil Horizons & Water Percolation Experiment",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Environmental Science",
    equation: "Permeability ∝ Pore Space",
    summary:
      "Coarse sand drains water rapidly, clay traps moisture in tiny pores, and organic humus loam balances aeration and root retention.",
    keyTakeaway:
      "Vegetation cover and humus slow surface runoff, preventing topsoil erosion while recharging groundwater.",
  },
  {
    id: "tides-gravity",
    title: "Lunar Gravity & Ocean Tides",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "F_tidal ∝ M / r³",
    summary:
      "The Moon pulls Earth’s oceans into twin tidal bulges; aligning Sun and Moon creates extreme spring tides while right angles create neap tides.",
    keyTakeaway:
      "Spring tides occur at both New Moon and Full Moon when solar and lunar tidal bulges reinforce.",
  },
  {
    id: "eclipses-umbra",
    title: "Umbra Shadows & Eclipses Simulation",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Space",
    equation: "Umbra (Total) · Penumbra (Partial)",
    summary:
      "When the Moon passes cleanly between Sun and Earth, its dark central umbra casts a total solar eclipse while outer penumbra yields partial dimming.",
    keyTakeaway: "Eclipses happen only when New or Full Moon aligns with Earth’s ecliptic plane.",
  },
  {
    id: "fractions-ratios-bars",
    title: "Fractions, Percentages & Equivalent Ratios",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Arithmetic & Proportions",
    equation: "a / b = (k·a) / (k·b)  ·  % = (a / b) × 100",
    summary:
      "Compare fraction bars, pie sectors, decimals, and simplified ratios side by side to see how scaling numerator and denominator preserves proportion.",
    keyTakeaway:
      "Multiplying or dividing both parts of a ratio by the same nonzero factor creates equivalent fractions with identical value.",
  },
  {
    id: "pythagorean-theorem-tiles",
    title: "Pythagorean Theorem Visual Area Proof",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Euclidean Geometry",
    equation: "a² + b² = c²",
    summary:
      "Adjust right-triangle legs a and b to verify visually that the square areas built on both legs sum exactly to the hypotenuse square c².",
    keyTakeaway:
      "In any right-angled triangle, the area of the square on the hypotenuse equals the sum of the areas of the squares on the two perpendicular legs.",
  },
  {
    id: "circle-pi-circumference",
    title: "Circle Geometry: π, Circumference & Area",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Mensuration",
    equation: "C = 2πr  ·  A = πr²",
    summary:
      "Unroll a circle’s perimeter along a straight ruler and rearrange sliced sectors into a rectangle to see why π links diameter, circumference, and area.",
    keyTakeaway:
      "Doubling a circle’s radius doubles its circumference (2×) but quadruples its interior area (4×).",
  },
  {
    id: "linear-slope-intercept",
    title: "Linear Equations: Slope & y-Intercept",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Pre-Algebra & Graphing",
    equation: "y = m x + c  ·  m = Δy / Δx",
    summary:
      "Change slope m and y-intercept c on a live Cartesian plane to trace the rise-over-run step triangle and inspect coordinate pairs.",
    keyTakeaway:
      "Slope measures constant rate of change (rise per unit run), while c shifts the entire line vertically without changing its tilt.",
  },
  {
    id: "perimeter-area-polygons",
    title: "Area & Perimeter of Triangles & Trapezoids",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "2D Geometry",
    equation: "A_tri = ½ b h  ·  A_trap = ½(a + b) h",
    summary:
      "Shear a triangle, parallelogram, or trapezoid across constant height h to observe why perpendicular height—not slanted side length—sets area.",
    keyTakeaway:
      "Shearing a polygon parallel to its base changes its perimeter while keeping its enclosed area strictly constant.",
  },
  {
    id: "probability-dice-spinner",
    title: "Experimental vs. Theoretical Probability Model",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Probability",
    equation: "P(E) = favorable / total outcomes",
    summary:
      "Spin multi-sector wheels or roll twin dice hundreds of times to watch empirical frequencies converge toward exact theoretical fractions.",
    keyTakeaway:
      "Small sample trials fluctuate wildly, whereas larger sample sizes steadily approach the theoretical Law of Large Numbers.",
  },
  {
    id: "mean-median-mode-spread",
    title: "Mean, Median, Mode & Outlier Sensitivity",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Descriptive Statistics",
    equation: "x̄ = (∑ x_i) / n",
    summary:
      "Slide a high outlier along a number-line dot plot to compare how the balance-point Mean shifts sharply while the middle Median stays steady.",
    keyTakeaway:
      "The arithmetic mean acts as a physical fulcrum balance point and is strongly pulled by extreme outliers compared to the median.",
  },
  {
    id: "angles-parallel-transversal",
    title: "Parallel Lines & Transversal Angle Pairs",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Angle Geometry",
    equation: "α + β = 180°  (Supplementary)",
    summary:
      "Rotate a transversal cutting two parallel lines to measure corresponding, alternate interior, vertically opposite, and co-interior angles.",
    keyTakeaway:
      "Whenever a straight transversal crosses parallel lines, corresponding and alternate interior angles remain strictly equal.",
  },
  {
    id: "coordinate-transformations",
    title: "2D Coordinate Transformations Model",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Transformational Geometry",
    equation: "T(x, y) = (x + Δx, y + Δy)",
    summary:
      "Translate, reflect across axes, or rotate a triangle by 90° steps in the coordinate plane while tracking vertex coordinates.",
    keyTakeaway:
      "Translations, reflections, and rotations are rigid isometries that preserve side lengths and interior angles.",
  },
  {
    id: "nets-surface-volume",
    title: "3D Nets, Surface Area & Volume Scaling",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "3D Solid Geometry",
    equation: "V = l w h  ·  SA = 2(lw + lh + wh)",
    summary:
      "Unfold a 3D rectangular prism into its flat 2D six-face net while comparing total exterior wrapping area against interior cubic volume.",
    keyTakeaway:
      "Doubling every edge of a box multiplies surface area by 4× and internal volume by 8×.",
  },
  {
    id: "pressure-force-area",
    title: "Pressure, Contact Area & Hydraulic Lift",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Fluid & Solid Pressure",
    equation: "P = F / A  ·  F₁ / A₁ = F₂ / A₂",
    summary:
      "Compare sharp pinpoints against wide snowshoes and multiply small input pushes into heavy vehicle lifts using Pascal’s hydraulic piston.",
    keyTakeaway:
      "Concentrating force onto a tiny area skyrockets pressure, while Pascal’s law multiplies force across wider hydraulic pistons.",
  },
  {
    id: "speed-distance-time-graphs",
    title: "Motion Graphs: Distance–Time & Speed–Time",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Kinematics",
    equation: "v = Δd / Δt  ·  a = Δv / Δt",
    summary:
      "Control a test vehicle through rest, steady cruise, and acceleration phases while watching Distance–Time slopes and Speed–Time areas update live.",
    keyTakeaway:
      "Steeper slope on a Distance–Time graph means faster speed, whereas a horizontal line shows the object is completely stationary.",
  },
  {
    id: "electromagnet-coil-lab",
    title: "Electromagnet Strength & Solenoid Coils",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Electromagnetism",
    equation: "B ∝ N · I / L",
    summary:
      "Wind copper wire turns around a soft iron nail and adjust battery current to test how many steel paperclips the temporary electromagnet lifts.",
    keyTakeaway:
      "Adding coil turns or increasing electric current strengthens the magnetic field inside the iron core—and switching off current drops all clips.",
  },
  {
    id: "color-prism-dispersion",
    title: "Prism Dispersion & Additive RGB Color Mixing",
    discipline: "Physics",
    level: "Middle School",
    subfield: "Optics & Color",
    equation: "n_violet > n_red  ·  R + G + B = White",
    summary:
      "Split white sunlight through a glass prism into its ROYGBIV spectrum and overlap red, green, and blue spotlights to synthesize secondary colors.",
    keyTakeaway:
      "Violet light slows more in glass and bends sharpest through a prism, while mixing red, green, and blue light beams produces pure white.",
  },
  {
    id: "periodic-table-families",
    title: "Interactive Periodic Table & Element Families",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Elements & Classification",
    equation: "Group = Valence e⁻  ·  Period = Shells",
    summary:
      "Explore Alkali Metals, Halogens, Noble Gases, and Metals vs. Non-Metals with live Bohr electron shells, reactivity trends, and physical properties.",
    keyTakeaway:
      "Elements in the same vertical group share identical valence electron counts and therefore display remarkably similar chemical behavior.",
  },
  {
    id: "diffusion-brownian-motion",
    title: "Diffusion & Brownian Particle Motion Simulation",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Kinetic Particle Theory",
    equation: "KE_avg = (3/2) k_B T",
    summary:
      "Release colored dye drops in cold vs. hot beakers and observe microscopic random molecular collisions driving net spread from high to low concentration.",
    keyTakeaway:
      "Higher temperature speeds up invisible particle collisions, causing diffusion to spread dye far faster without any stirring.",
  },
  {
    id: "combustion-fire-triangle",
    title: "The Fire Triangle & Complete vs. Sooty Combustion",
    discipline: "Chemistry",
    level: "Middle School",
    subfield: "Combustion Reactions",
    equation: "CH₄ + 2O₂ → CO₂ + 2H₂O",
    summary:
      "Adjust oxygen air-hole supply, fuel flow, and ignition heat on a Bunsen burner to compare clean blue complete flames against yellow smoky incomplete flames.",
    keyTakeaway:
      "Removing any one leg of the Fire Triangle (Fuel, Oxygen, or Heat) extinguishes fire; starving oxygen leaves carbon soot and toxic CO.",
  },
  {
    id: "plant-vs-animal-cell",
    title: "Plant vs. Animal Cell Organelle Explorer",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Cell Structure",
    equation: "Nucleus · Mitochondria · Chloroplast",
    summary:
      "Switch between Plant and Animal cells and inspect individual organelles to see how mitochondria power ATP, ribosomes build proteins, and chloroplasts harvest light.",
    keyTakeaway:
      "Plant cells uniquely carry rigid cellulose cell walls, large central vacuoles, and chloroplasts alongside shared eukaryotic mitochondria and nuclei.",
  },
  {
    id: "microscope-magnification-lab",
    title: "Compound Microscope & Magnification Bench",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Microscopy Practical",
    equation: "M_total = M_eyepiece × M_objective  ·  M = I / A",
    summary:
      "Rotate objective lenses (4×, 10×, 40×), tune coarse/fine focus knobs, and illuminate onion epidermis or cheek cells with a calibrated eyepiece reticle.",
    keyTakeaway:
      "Increasing objective magnification zooms closer into cellular detail while narrowing the illuminated field of view and depth of focus.",
  },
  {
    id: "human-skeleton-joints",
    title: "Human Arm Lever: Joints & Antagonistic Muscles",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Musculoskeletal System",
    equation: "Biceps Flexes · Triceps Extends",
    summary:
      "Flex and extend a hinged elbow joint lifting dumbbells to observe how muscles pull only by contracting in antagonistic pairs across tendons.",
    keyTakeaway:
      "Because skeletal muscles can pull but never push, joints require opposite pairs—biceps contracting as triceps relaxes—to move bones both ways.",
  },
  {
    id: "carbon-nitrogen-cycles",
    title: "Carbon & Nitrogen Ecosystem Cycles",
    discipline: "Biology",
    level: "Middle School",
    subfield: "Biogeochemical Cycles",
    equation: "N₂ → NH₃ → NO₃⁻  ·  CO₂ ↔ Biomass",
    summary:
      "Adjust fossil emissions, deforestation, and bacterial nitrogen fixation to trace carbon and nitrogen reservoirs across air, plants, soil, and oceans.",
    keyTakeaway:
      "Decomposers and nitrogen-fixing soil bacteria recycle essential elements continuously, while rapid fossil combustion adds excess atmospheric CO₂.",
  },
  {
    id: "earth-layers-seismic",
    title: "Earth's Interior Layers & Seismic Wave Shadows",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Geology",
    equation: "P-waves (Solid+Liquid) · S-waves (Solid Only)",
    summary:
      "Trigger a crustal earthquake and trace longitudinal P-waves and transverse S-waves traveling through the mantle and liquid outer iron core.",
    keyTakeaway:
      "Transverse S-waves cannot travel through liquids, creating a global S-wave shadow zone that proves Earth’s outer core is molten.",
  },
  {
    id: "integers-number-line-ops",
    title: "Integers, Negatives & Number Line Vectors",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Number Systems",
    equation: "a − (−b) = a + b  ·  |x| ≥ 0",
    summary:
      "Visualize adding and subtracting positive and negative integers as directional arrow hops along a number line paired with red/blue zero-pair chips.",
    keyTakeaway:
      "Subtracting a negative number reverses direction twice, making a − (−b) identical to moving right by +b.",
  },
  {
    id: "prime-factor-lcm-gcf",
    title: "Prime Factorization, GCF & LCM Venn Model",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Number Theory",
    equation: "a × b = GCF(a, b) × LCM(a, b)",
    summary:
      "Decompose any two integers into prime factors and watch shared primes collect in the center Venn overlap to compute Greatest Common Factor and Least Common Multiple.",
    keyTakeaway:
      "The center intersection of prime factors gives GCF, while multiplying all prime factors across the Venn union gives LCM.",
  },
  {
    id: "proportions-scale-drawings",
    title: "Unit Rates, Proportions & Blueprint Scale",
    discipline: "Mathematics",
    level: "Middle School",
    subfield: "Proportional Reasoning",
    equation: "y = k x  ·  Scale Area = k²",
    summary:
      "Stretch scale factor k on a blueprint floorplan and synchronized double number line to compare proportional lengths against squared area growth.",
    keyTakeaway:
      "Scaling a drawing’s lengths by factor k scales perimeter by k—but multiplies enclosed area by k².",
  },

  // ======================== MATRIC / HIGH SCHOOL (60) ========================
  {
    id: "projectile-motion",
    title: "Projectile Motion & Kinematics",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "2D Kinematics",
    equation: "y(x) = x tan θ − g x² / (2 v₀² cos² θ)",
    summary:
      "Constant downward gravity accelerates vertical motion while horizontal velocity stays uniform in the absence of air resistance.",
    keyTakeaway:
      "Without air drag, a 45° launch angle maximizes horizontal range on level ground, and vertical velocity momentarily hits zero at the apex.",
  },
  {
    id: "wave-interference",
    title: "Wave Interference & Diffraction",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Optics & Acoustics",
    equation: "Δr = d sin θ = mλ",
    summary:
      "Two coherent wave sources superpose across space, forming alternating bands of constructive reinforcement and destructive cancellation.",
    keyTakeaway:
      "Increasing source separation or shortening wavelength compresses the interference fringes into tighter angular spacing.",
  },
  {
    id: "faraday-induction",
    title: "Electromagnetic Induction & Faraday's Law",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electromagnetism",
    equation: "ℰ = −N (dΦ_B / dt)",
    summary:
      "A changing magnetic flux through a conducting coil induces an electromotive force proportional to the coil turns and the rate of flux change.",
    keyTakeaway:
      "Induced current always generates a magnetic field opposing the change in flux that created it (Lenz’s Law).",
  },
  {
    id: "plant-vascular",
    title: "Plant Vascular Flow (Xylem & Phloem)",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Plant Physiology",
    equation: "6CO₂ + 6H₂O + hν → C₆H₁₂O₆ + 6O₂",
    summary:
      "Transpiration pull lifts water upward through xylem vessels while source-to-sink pressure gradients drive photosynthetic sugars through phloem sieve tubes.",
    keyTakeaway:
      "Stomatal conductance balances CO₂ uptake for photosynthesis against transpirational water loss under dry or high-heat stress.",
  },
  {
    id: "gas-kinetics",
    title: "Gas Laws & Maxwell–Boltzmann Speeds",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Thermodynamics",
    equation: "PV = nRT  ·  v_rms = √(3RT / M)",
    summary:
      "Macroscopic gas pressure arises from elastic molecular collisions with container walls, while temperature sets the breadth of the molecular speed distribution.",
    keyTakeaway:
      "Lighter molecules like Helium move dramatically faster at the same temperature than heavier Argon or Krypton atoms.",
  },
  {
    id: "dna-replication",
    title: "DNA Replication Fork & Thermal Melting",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Molecular Genetics",
    equation: "Tₘ ≈ 69.3 + 0.41(%GC) − 650/L",
    summary:
      "Helicase unwinds the antiparallel duplex so DNA polymerase synthesizes the leading strand continuously and the lagging strand in Okazaki fragments.",
    keyTakeaway:
      "G–C base pairs form three hydrogen bonds versus two in A–T pairs, raising the helix melting temperature as GC content increases.",
  },
  {
    id: "snells-law",
    title: "Refraction, Snell's Law & Total Internal Reflection",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Geometric Optics",
    equation: "n₁ sin θ₁ = n₂ sin θ₂",
    summary:
      "Light bends toward or away from the normal at an optical boundary; past the critical angle in a denser medium, 100% reflects internally.",
    keyTakeaway:
      "Total internal reflection occurs only when light travels from higher index to lower index (n₁ > n₂) beyond θ_c = arcsin(n₂ / n₁).",
  },
  {
    id: "thin-lens-optics",
    title: "Converging & Diverging Thin Lenses",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Geometric Optics",
    equation: "1/f = 1/d_o + 1/d_i  ·  m = −d_i / d_o",
    summary:
      "Tracing parallel, central, and focal principal rays locates real inverted images or virtual upright images formed by curved lenses.",
    keyTakeaway:
      "Placing an object inside a converging lens’s focal point switches the image from real and inverted to magnified, upright, and virtual.",
  },
  {
    id: "ohms-law-power",
    title: "Ohm's Law, Internal Resistance & Power",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "DC Circuits",
    equation: "V_term = ℰ − I r  ·  P_load = I² R",
    summary:
      "Real batteries lose terminal voltage across internal resistance r as current climbs; load power peaks when load resistance matches r.",
    keyTakeaway:
      "Maximum power transfer theorem: a load extracts maximum wattage when R_load equals the source’s internal resistance r.",
  },
  {
    id: "doppler-effect",
    title: "The Doppler Effect & Mach Cones",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Waves & Sound",
    equation: "f_obs = f₀ · v / (v ∓ v_s)",
    summary:
      "A moving emitter bunches wavefronts ahead of it (raising pitch) and stretches them behind (lowering pitch), forming a shock cone past Mach 1.",
    keyTakeaway:
      "At supersonic speeds (v_s > v), wavefronts pile constructively along a Mach cone of half-angle sin α = v / v_s.",
  },
  {
    id: "momentum-collisions",
    title: "1D Elastic & Inelastic Collisions",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Momentum & Impulse",
    equation: "m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′",
    summary:
      "Total linear momentum is conserved in every isolated collision, while the coefficient of restitution governs how much kinetic energy survives.",
    keyTakeaway:
      "In a perfectly inelastic collision (e = 0), colliding carts stick together and lose the maximum kinetic energy allowed by momentum conservation.",
  },
  {
    id: "reaction-rates",
    title: "Collision Theory & Activation Energy",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Chemical Kinetics",
    equation: "k = A exp(−Eₐ / RT)",
    summary:
      "Reacting molecules convert into products only when collision kinetic energy exceeds activation barrier Eₐ; catalysts lower that energy pathway.",
    keyTakeaway:
      "Raising temperature or adding a catalyst dramatically raises the fraction of collisions energetic enough to clear the activation barrier.",
  },
  {
    id: "chemical-equilibrium",
    title: "Le Chatelier's Principle & Equilibrium",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Chemical Equilibrium",
    equation: "N₂O₄(g) ⇌ 2 NO₂(g)  ·  K_c = [NO₂]²/[N₂O₄]",
    summary:
      "At dynamic equilibrium forward and reverse rates match; stressing pressure or temperature shifts concentrations to partially counteract the stress.",
    keyTakeaway:
      "Compressing the N₂O₄/NO₂ mixture shifts equilibrium toward colorless N₂O₄ because it occupies fewer moles of gas.",
  },
  {
    id: "mitosis-meiosis",
    title: "Cell Division: Mitosis & Spindle Mechanics",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Cellular Reproduction",
    equation: "2n (4C) → 2 × 2n (2C)",
    summary:
      "Replicated sister chromatids condense, align along the metaphase plate, and separate via spindle microtubules into two genetically identical nuclei.",
    keyTakeaway:
      "The metaphase spindle checkpoint ensures every kinetochore is attached before separase cleaves cohesin at anaphase.",
  },
  {
    id: "hardy-weinberg",
    title: "Population Genetics & Hardy–Weinberg",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Evolutionary Genetics",
    equation: "p² + 2pq + q² = 1  (p + q = 1)",
    summary:
      "In a large randomly mating population without selection, allele frequencies stay constant; small sizes trigger drift and selection shifts equilibrium.",
    keyTakeaway:
      "Heterozygote frequency (2pq) peaks at 50% when dominant and recessive allele frequencies are equal (p = q = 0.5).",
  },
  {
    id: "uniform-circular-motion",
    title: "Circular Motion & Centripetal Force",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Rotational Mechanics",
    equation: "F_c = m v² / r  ·  a_c = v² / r",
    summary:
      "An inward net force perpendicular to instantaneous velocity continuously bends a moving mass along a circular path without changing its speed.",
    keyTakeaway:
      "Doubling orbital speed quadruples the required centripetal tension force, and cutting the string sends the mass flying tangent to the circle.",
  },
  {
    id: "electrostatics-coulomb",
    title: "Coulomb's Law & Electric Fields",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electrostatics",
    equation: "F = k |q₁ q₂| / r²",
    summary:
      "Stationary electric charges exert inverse-square electrostatic forces—repelling like signs and attracting opposite signs—creating a surrounding vector field.",
    keyTakeaway:
      "Doubling the distance between two point charges reduces electrostatic force to one-quarter of its original strength.",
  },
  {
    id: "half-life-decay",
    title: "Radioactive Decay & Half-Life Kinetics",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Nuclear Physics",
    equation: "N(t) = N₀ (1/2)^(t / t_½)",
    summary:
      "Unstable isotopes decay spontaneously at a constant fractional probability per unit time, halving remaining parent nuclei each half-life.",
    keyTakeaway:
      "Because decay is probabilistic and memoryless, even after three half-lives 12.5% of the original unstable nuclei remain.",
  },
  {
    id: "stoichiometry-limiting",
    title: "Limiting Reactants & Stoichiometry",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Quantitative Chemistry",
    equation: "2 H₂ + O₂ → 2 H₂O",
    summary:
      "Balanced molar coefficients dictate exact reaction ratios; whichever reactant runs out first caps theoretical product yield while excess molecules remain.",
    keyTakeaway:
      "The limiting reactant is determined by comparing moles divided by stoichiometric coefficients—not by initial mass alone.",
  },
  {
    id: "molecular-polarity",
    title: "VSEPR Shapes & Molecular Polarity",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Chemical Bonding",
    equation: "μ_net = ∑ q_i r_i  (Vector Sum)",
    summary:
      "Polar covalent bonds can cancel out in symmetric geometries like CO₂ or CH₄, or add constructively into a net molecular dipole in bent H₂O and trigonal NH₃.",
    keyTakeaway:
      "A molecule with polar bonds is nonpolar overall whenever its 3D symmetry cancels every bond dipole vector to zero.",
  },
  {
    id: "periodic-trends",
    title: "Periodic Trends: Radius & Ionization",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Periodicity",
    equation: "Z_eff ≈ Z − S_core",
    summary:
      "Moving across a period adds protons without a new shell, pulling valence electrons inward and raising ionization energy; descending a group adds shells.",
    keyTakeaway:
      "Noble gases cap each period with peak first ionization energy before dropping sharply at the next alkali metal shell.",
  },
  {
    id: "transcription-translation",
    title: "Central Dogma: mRNA & Translation",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Gene Expression",
    equation: "DNA → mRNA → Polypeptide",
    summary:
      "Ribosomes scan mRNA three nucleotides (one codon) at a time, pairing complementary tRNA anticodons to link specific amino acids into proteins.",
    keyTakeaway:
      "Translation always begins at start codon AUG (Methionine) and terminates cleanly when the ribosome meets UAA, UAG, or UGA.",
  },
  {
    id: "natural-selection",
    title: "Natural Selection & Camouflage Adaptation",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Evolutionary Biology",
    equation: "Δp = p q (w_A − w_a) / w̄",
    summary:
      "When habitat color shifts (such as industrial soot darkening tree bark), differential predation favors better-camouflaged phenotypes over generations.",
    keyTakeaway:
      "Natural selection acts on existing heritable variation—environmental change alters which phenotype survives to reproduce.",
  },
  {
    id: "predator-prey-cycles",
    title: "Lotka–Volterra Predator–Prey Cycles",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Population Ecology",
    equation: "dR/dt = αR − βRF  ·  dF/dt = δRF − γF",
    summary:
      "Abundant prey fuels predator population growth, which then drives prey downward until predators starve and the coupled cycle repeats.",
    keyTakeaway:
      "Predator population peaks consistently lag behind prey population peaks in coupled ecological oscillations.",
  },
  {
    id: "exoplanet-transits",
    title: "Exoplanet Detection: Transit Photometry",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Exoplanet Science",
    equation: "ΔF / F = (R_p / R_★)²",
    summary:
      "When an exoplanet passes directly in front of its host star, astronomers detect a tiny periodic brightness dip proportional to the square of the radius ratio.",
    keyTakeaway:
      "A Jupiter-sized planet dims a Sun-like star by ~1%, whereas an Earth-sized transit causes only a 0.008% brightness dip.",
  },

  {
    id: "vernier-micrometer",
    title: "Vernier Caliper & Screw Gauge Practical",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Measurement & Metrology",
    equation: "L = MSR + (VSR × LC) ± Zero Error",
    summary:
      "Master precision measurement with Vernier calipers (0.01 cm) and micrometer screw gauges (0.01 mm), including positive and negative zero error.",
    keyTakeaway:
      "Subtract positive zero error and add the magnitude of negative zero error to obtain the true specimen dimension.",
  },
  {
    id: "hookes-law-springs",
    title: "Hooke's Law & Spring Constant Experiment",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Elasticity",
    equation: "F = k · Δx  ·  U = ½ k x²",
    summary:
      "Within the elastic limit, helical spring extension scales linearly with hanging load, allowing spring stiffness k to be measured from graph slope.",
    keyTakeaway:
      "The area beneath the linear Force–Extension curve equals the elastic potential energy stored in the stretched spring.",
  },
  {
    id: "archimedes-upthrust",
    title: "Archimedes' Principle & Upthrust Balance",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Fluid Statics",
    equation: "F_b = ρ_fluid · V_sub · g",
    summary:
      "Submerging a solid block into water lowers its apparent weight on a spring balance by the exact weight of fluid displaced into the beaker.",
    keyTakeaway:
      "Buoyant upthrust equals weight in air minus apparent weight when submerged, equaling displaced fluid weight.",
  },
  {
    id: "boyles-charles-laws",
    title: "Boyle's & Charles's Gas Laws Piston",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Gas Behavior",
    equation: "P₁V₁ = P₂V₂ (Const T)  ·  V₁/T₁ = V₂/T₂",
    summary:
      "Compressing a gas at constant temperature inversely multiplies pressure (Boyle), while heating at constant pressure expands volume linearly with Kelvin (Charles).",
    keyTakeaway:
      "Extrapolating Charles’s Law volume line backward intersects zero volume at Absolute Zero (−273.15 °C / 0 K).",
  },
  {
    id: "isotopes-mass-number",
    title: "Isotopes, Atomic Mass & Nuclide Stability",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Atomic Structure",
    equation: "A = Z + N  ·  A_r = ∑ f_i m_i",
    summary:
      "Atoms of the same element share proton count Z but differ in neutron count N, creating stable and radioactive isotopes with distinct mass numbers.",
    keyTakeaway:
      "Chemical properties depend on electrons and proton number Z, whereas nuclear mass and stability depend on neutrons N.",
  },
  {
    id: "ionic-covalent-bonding",
    title: "Ionic vs. Covalent Bond Formation",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Chemical Bonding",
    equation: "ΔEN > 1.7 (Ionic)  ·  ΔEN < 1.7 (Covalent)",
    summary:
      "Large electronegativity gaps cause complete electron transfer into electrostatic ionic lattices, whereas similar atoms share valence pairs covalently.",
    keyTakeaway:
      "Sodium transfers its single 3s¹ electron to chlorine to form Na⁺Cl⁻, while two chlorine atoms share one pair to achieve octets.",
  },
  {
    id: "photosynthesis-limiting",
    title: "Limiting Factors of Photosynthesis Experiment",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Plant Bioenergetics",
    equation: "Rate = min(Light, CO₂, Temp Enzyme Curve)",
    summary:
      "Count oxygen bubbles released by aquatic Elodea as lamp distance, dissolved CO₂, and water temperature vary to pinpoint the rate-limiting factor.",
    keyTakeaway:
      "Once light plateaus, increasing illumination further produces zero extra oxygen until CO₂ concentration or temperature is raised.",
  },
  {
    id: "human-eye-defects",
    title: "Human Eye Optics: Myopia & Hypermetropia",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Sensory Biology",
    equation: "P = 1 / f (Diopters)",
    summary:
      "Short-sighted (myopic) eyes focus distant light in front of the retina; long-sighted (hypermetropic) eyes focus behind until corrected with spectacle lenses.",
    keyTakeaway:
      "Diverging concave lenses correct myopia by spreading rays before the cornea, while converging convex lenses fix hypermetropia.",
  },
  {
    id: "mendelian-punnett",
    title: "Mendelian Genetics & Punnett Crosses",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Classical Genetics",
    equation: "Monohybrid F₂: 3:1 Phenotype · 1:2:1 Genotype",
    summary:
      "Cross parental alleles cleanly in an interactive Punnett square to inspect dominant, recessive, and incomplete-dominance inheritance ratios.",
    keyTakeaway:
      "Crossing two heterozygotes (Aa × Aa) predicts 25% AA, 50% Aa, and 25% aa offspring genotypes.",
  },
  {
    id: "keplers-orbital-periods",
    title: "Solar System & Kepler's Third Law",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Orbits",
    equation: "T² = a³  (AU & Earth Years)",
    summary:
      "Compare inner terrestrial and outer giant planet orbital periods and speeds against semi-major axis distance from the Sun.",
    keyTakeaway:
      "Outer planets orbit both farther from the Sun and much more slowly, causing orbital year length T to grow as a¹·⁵.",
  },
  {
    id: "quadratic-parabola-roots",
    title: "Quadratic Equations, Vertex & Discriminant",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Algebra & Functions",
    equation: "x = (−b ± √(b² − 4ac)) / (2a)",
    summary:
      "Tune coefficients a, b, and c to trace vertex coordinates, axis of symmetry, and when Δ = b² − 4ac yields two, one, or zero real roots.",
    keyTakeaway:
      "The discriminant b² − 4ac determines whether a parabola cuts the x-axis twice (Δ > 0), touches tangentially (Δ = 0), or misses (Δ < 0).",
  },
  {
    id: "unit-circle-trig",
    title: "Unit Circle & Trigonometric Wave Mapping",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Trigonometry",
    equation: "cos²θ + sin²θ = 1  ·  tan θ = sin θ / cos θ",
    summary:
      "Sweep angle θ from 0° to 360° around the unit circle while simultaneously plotting live sin θ and cos θ oscillations.",
    keyTakeaway:
      "Every point (cos θ, sin θ) on the unit circle directly projects its vertical height onto the sine wave and horizontal shadow onto cosine.",
  },
  {
    id: "systems-linear-elimination",
    title: "2×2 Systems of Linear Equations & Determinants",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Matrices & Linear Algebra",
    equation: "a₁x + b₁y = c₁  ·  a₂x + b₂y = c₂",
    summary:
      "Adjust two linear equations to observe unique intersection points, parallel no-solution lines, or coincident infinite solutions.",
    keyTakeaway:
      "When determinant a₁b₂ − a₂b₁ equals zero, the lines share the same slope and never meet at a unique point.",
  },
  {
    id: "exponential-growth-compound",
    title: "Exponential Growth & Compound Interest",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Exponential Functions",
    equation: "A = P(1 + r / n)^(nt)  ·  A_cont = P e^(rt)",
    summary:
      "Compare discrete compounding intervals (annual, monthly, daily) against continuous exponential compounding Pe^(rt) over time.",
    keyTakeaway:
      "Increasing compounding frequency approaches the continuous natural base limit e ≈ 2.71828 rather than growing infinitely.",
  },
  {
    id: "logarithm-inverse-curves",
    title: "Logarithms as Exponential Inverses",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Logarithmic Functions",
    equation: "y = bˣ  ⇔  x = log_b(y)",
    summary:
      "Reflect exponential curves y = bˣ across the diagonal mirror line y = x to inspect logarithmic growth, vertical asymptotes, and domain swaps.",
    keyTakeaway:
      "Every point (x, y) on y = bˣ maps cleanly to (y, x) on y = log_b(x), exchanging horizontal and vertical asymptotes.",
  },
  {
    id: "circle-theorems-chords",
    title: "Circle Theorems: Inscribed Angles & Tangents",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Euclidean Circle Geometry",
    equation: "∠Central = 2 × ∠Inscribed  ·  Thales = 90°",
    summary:
      "Drag circumference points around a chord to verify the central-to-inscribed 2:1 angle theorem and Thales’ diameter right-angle rule.",
    keyTakeaway:
      "Any inscribed angle subtending the same arc measures exactly half the central angle at the circle’s center.",
  },
  {
    id: "arithmetic-geometric-series",
    title: "Arithmetic & Geometric Sequences (AP / GP)",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Sequences & Series",
    equation: "S_n(GP) = a(1 − rⁿ)/(1 − r)  ·  S_∞ = a/(1 − r)",
    summary:
      "Compare linear staircase growth in Arithmetic Progressions with exponential explosion or convergence (|r| < 1) in Geometric Progressions.",
    keyTakeaway:
      "An infinite geometric series converges to a finite sum a/(1 − r) whenever the common ratio satisfies |r| < 1.",
  },
  {
    id: "normal-distribution-zscore",
    title: "Normal Bell Curve, σ & Z-Scores",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Statistics & Probability",
    equation: "z = (x − μ) / σ",
    summary:
      "Shift mean μ, spread σ, and test score x to see live empirical 68–95–99.7% shading and cumulative percentile rank under the Gaussian curve.",
    keyTakeaway:
      "Standardizing any score into a Z-score counts exactly how many standard deviations it lies above or below the mean.",
  },
  {
    id: "permutations-combinations",
    title: "Permutations, Combinations & Pascal Triangle",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Combinatorics",
    equation: "ⁿP_r = n!/(n−r)!  ·  ⁿC_r = n!/[r!(n−r)!]",
    summary:
      "Compare ordered arrangements (ⁿP_r) against unordered selections (ⁿC_r) while highlighting live binomial entries inside Pascal’s Triangle.",
    keyTakeaway:
      "Combinations divide permutations by r! because rearranging the same r chosen items does not create a new subset.",
  },
  {
    id: "sine-cosine-laws",
    title: "Law of Sines & Law of Cosines Triangle Solver",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Oblique Trigonometry",
    equation: "c² = a² + b² − 2ab cos γ  ·  a/sin α = b/sin β",
    summary:
      "Solve any non-right triangle from two sides and their included angle γ while tracking circumradius and triangle area.",
    keyTakeaway:
      "The Law of Cosines generalizes the Pythagorean Theorem to all triangles by adding the −2ab cos γ correction term.",
  },
  {
    id: "work-energy-rollercoaster",
    title: "Conservation of Energy: Roller Coaster Track",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Work & Energy",
    equation: "E_total = ½mv² + mgh + E_thermal",
    summary:
      "Release a coaster cart down adjustable track hills with or without friction to watch Kinetic, Gravitational Potential, and Thermal bar gauges exchange in real time.",
    keyTakeaway:
      "Without friction, mechanical energy KE + PE remains strictly constant, so speed at any height depends only on vertical drop—not path slope.",
  },
  {
    id: "torque-rotational-equilibrium",
    title: "Moments, Center of Mass & Rotational Balance",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Statics & Torque",
    equation: "∑ τ_cw = ∑ τ_ccw  (τ = F · d)",
    summary:
      "Hang adjustable masses along a pivoted meter rule to satisfy both upward force equilibrium and the Principle of Moments.",
    keyTakeaway:
      "A beam stays horizontally balanced only when total clockwise moments equal total counter-clockwise moments around the pivot.",
  },
  {
    id: "transformers-ac-transmission",
    title: "Step-Up / Step-Down Transformers & Power Grid",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Electromagnetism",
    equation: "V_s / V_p = N_s / N_p  ·  P_loss = I² R_line",
    summary:
      "Adjust primary and secondary coil turns in an alternating-flux iron core and inspect why high-voltage stepping slashes resistive transmission line heat.",
    keyTakeaway:
      "Stepping voltage up 10× reduces transmission current by 10×, cutting I²R power line heat waste by 100×.",
  },
  {
    id: "specific-heat-calorimetry",
    title: "Calorimetry & Specific Heat Capacity (Q = mcΔT)",
    discipline: "Physics",
    level: "Matric / High School",
    subfield: "Thermal Physics",
    equation: "m_1 c_1 (T_1 − T_f) = m_2 c_2 (T_f − T_2)",
    summary:
      "Immerse heated copper, iron, or aluminum blocks into an insulated water calorimeter and plot both temperatures converging to thermal equilibrium.",
    keyTakeaway:
      "Water’s unusually high specific heat (4184 J/kg·K) absorbs large thermal energy with far smaller temperature rise than metals.",
  },
  {
    id: "electrolysis-brine-copper",
    title: "Electrolysis Cell & Faraday Mass Deposition",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Electrochemistry",
    equation: "m = (M · I · t) / (z · F)",
    summary:
      "Select molten NaCl, aqueous brine, or CuSO₄ with copper/inert electrodes to trace ion migration, anode oxidation, cathode reduction, and plated mass.",
    keyTakeaway:
      "Cations always migrate to the negative cathode to gain electrons (reduction), while anions oxidize at the positive anode.",
  },
  {
    id: "alkanes-alkenes-isomers",
    title: "Hydrocarbons: Alkanes, Alkenes & Bromine Test",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Organic Chemistry",
    equation: "C_nH_(2n+2) (Alkane)  ·  C_nH_(2n) (Alkene)",
    summary:
      "Build 2–5 carbon saturated alkanes and unsaturated C=C alkenes, switch structural isomers, and test instant bromine-water decolorization.",
    keyTakeaway:
      "Unsaturated alkenes rapidly add bromine across their reactive C=C double bond, decolorizing orange bromine water without UV light.",
  },
  {
    id: "mole-molarity-dilutions",
    title: "The Mole Concept, Molarity & Dilutions Practical",
    discipline: "Chemistry",
    level: "Matric / High School",
    subfield: "Solution Stoichiometry",
    equation: "M = n / V(L)  ·  M₁V₁ = M₂V₂",
    summary:
      "Dissolve weighed solute moles into adjustable flask volumes and add pure solvent to observe concentration dilution and Beer–Lambert tint fade.",
    keyTakeaway:
      "Diluting a solution increases total volume while total dissolved solute moles M₁V₁ remain strictly conserved.",
  },
  {
    id: "reflex-arc-synapse",
    title: "Nervous Reflex Arc & Synaptic Transmission",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Neurobiology",
    equation: "Receptor → Sensory → Relay → Motor → Effector",
    summary:
      "Trigger a heat pinprick stimulus and trace impulse conduction along sensory, spinal relay, and motor neurons—including chemical neurotransmitter vesicles crossing the synapse.",
    keyTakeaway:
      "Spinal reflex arcs bypass conscious brain processing for millisecond protection, using chemical neurotransmitters across synaptic gaps to enforce one-way flow.",
  },
  {
    id: "kidney-nephron-filtration",
    title: "Kidney Nephron Ultrafiltration & ADH Control",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Excretion & Homeostasis",
    equation: "GFR = 125 mL/min  ·  ADH ↑ → Water Reabsorption ↑",
    summary:
      "Trace glomerular pressure filtration, glucose reabsorption in the proximal tubule, and ADH hormone regulation across the collecting duct.",
    keyTakeaway:
      "When blood becomes concentrated during dehydration, rising ADH opens aquaporins in the collecting duct to conserve water.",
  },
  {
    id: "immune-antibody-response",
    title: "Immune Response, Antibodies & Vaccination Curve",
    discipline: "Biology",
    level: "Matric / High School",
    subfield: "Immunology",
    equation: "Memory B-Cells → 100× Faster Secondary IgG",
    summary:
      "Compare antigen–antibody lock-and-key binding and track blood antibody titers after initial vaccination versus second pathogen exposure.",
    keyTakeaway:
      "Memory lymphocytes formed during vaccination trigger a vastly faster, higher-amplitude secondary response before symptoms develop.",
  },
  {
    id: "moon-orbits-libration-roche",
    title: "Roche Limit, Tidal Disruption & Planetary Rings",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Dynamics",
    equation: "d_Roche ≈ 2.44 R_p (ρ_p / ρ_m)^(1/3)",
    summary:
      "Bring an orbiting icy moon closer toward a gas giant until tidal stretching exceeds self-gravity inside the Roche limit and shreds the moon into rings.",
    keyTakeaway:
      "Planetary ring systems like Saturn’s survive inside the Roche limit because tidal shear prevents icy debris from coalescing back into a moon.",
  },
  {
    id: "inequalities-linear-programming",
    title: "Linear Inequalities & Feasible Region Solver",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Linear Programming",
    equation: "Maximize Z = p x + q y  subject to Ax ≤ b",
    summary:
      "Adjust half-plane constraints to carve out the convex feasible polygon, inspect every corner vertex, and slide the objective contour line to the optimal vertex.",
    keyTakeaway:
      "The optimal maximum or minimum of any linear objective function always occurs at a corner vertex of the feasible polygon.",
  },
  {
    id: "polynomial-zeros-endbehavior",
    title: "Polynomial Zeros, Multiplicity & Turning Points",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Higher Algebra",
    equation: "P(x) = a (x − r₁)^m₁ (x − r₂)^m₂",
    summary:
      "Toggle root multiplicities (1, 2, 3) and leading sign a to watch polynomial curves cross linearly, bounce tangentially, or inflect cleanly at x-intercepts.",
    keyTakeaway:
      "Odd-multiplicity roots cross straight through the x-axis, whereas even-multiplicity roots kiss the x-axis tangentially and turn back.",
  },
  {
    id: "set-theory-venn-operations",
    title: "Set Theory, 3-Set Venn Diagrams & De Morgan Laws",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Discrete Mathematics",
    equation: "(A ∪ B)′ = A′ ∩ B′  ·  |A∪B| = |A|+|B|−|A∩B|",
    summary:
      "Evaluate union, intersection, difference, symmetric XOR, and De Morgan complements across live element sets in an interactive Venn workspace.",
    keyTakeaway:
      "De Morgan’s laws convert negated unions into intersections of complements—bridging set algebra directly to digital logic gates.",
  },
  {
    id: "geometric-constructions-loci",
    title: "Compass & Straightedge: Triangle Centers & Loci",
    discipline: "Mathematics",
    level: "Matric / High School",
    subfield: "Euclidean Constructions",
    equation: "Circumcenter · Incenter · Centroid",
    summary:
      "Step through animated compass arcs to construct perpendicular bisectors, angle bisectors, inscribed circle (incircle), and circumscribed circle on any triangle.",
    keyTakeaway:
      "Perpendicular bisectors meet at the Circumcenter equidistant from all vertices, while angle bisectors meet at the Incenter equidistant from all sides.",
  },

  // ======================== FSC / ICS · A-LEVEL / AP (60) ========================
  {
    id: "titration-curve",
    title: "Acid–Base Titration & Buffer Equilibria",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Equilibrium Chemistry",
    equation: "pH = pKₐ + log([A⁻] / [HA])",
    summary:
      "Adding strong base to a weak acid creates a buffered plateau centered at pKₐ before a steep inflection marks stoichiometric equivalence.",
    keyTakeaway:
      "At the half-equivalence point, conjugate base equals weak acid ([A⁻] = [HA]), giving maximum buffer capacity where pH = pKₐ.",
  },
  {
    id: "harmonic-oscillator",
    title: "Damped Harmonic Motion & Resonance",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Oscillations & Waves",
    equation: "m ẍ + c ẋ + k x = F₀ cos(ωt)",
    summary:
      "Restoring spring force and viscous damping govern oscillatory decay while external driving near natural frequency ω₀ = √(k/m) triggers resonance.",
    keyTakeaway:
      "Critical damping returns a system to equilibrium fastest without overshooting, while underdamped systems trace inward phase-space spirals.",
  },
  {
    id: "bohr-effect",
    title: "The Bohr Effect & Hemoglobin Affinity",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Respiratory Physiology",
    equation: "Hb(O₂)₄ + H⁺ ⇌ HbH⁺ + 4O₂",
    summary:
      "Elevated CO₂ and lowered blood pH shift the hemoglobin oxygen dissociation curve rightward, unloading oxygen precisely where tissue metabolism peaks.",
    keyTakeaway:
      "Working muscle produces lactic acid and CO₂, lowering local pH and stabilizing the low-affinity T-state of hemoglobin.",
  },
  {
    id: "enzyme-kinetics",
    title: "Enzyme Kinetics & Inhibition",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biochemistry",
    equation: "v₀ = Vₘₐₓ [S] / (Kₘ + [S])",
    summary:
      "Catalytic reaction velocity saturates hyperbolically as substrate fills active sites; competitive and non-competitive inhibitors alter apparent Kₘ or Vₘₐₓ.",
    keyTakeaway:
      "Competitive inhibitors can be outcompeted at high substrate levels, whereas non-competitive inhibitors permanently lower Vₘₐₓ.",
  },
  {
    id: "orbital-mechanics",
    title: "Orbital Mechanics & Kepler's Laws",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Celestial Dynamics",
    equation: "T² = (4π² / GM) a³",
    summary:
      "An inverse-square gravitational field governs bound elliptical orbits where the radius vector sweeps equal areas in equal intervals of time.",
    keyTakeaway:
      "At periapsis (closest approach), gravitational potential energy converts into kinetic energy, accelerating the orbiting body.",
  },
  {
    id: "atomic-orbitals",
    title: "Atomic Orbitals & Quantum Density",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Structure",
    equation: "P(r) = 4πr² |Rₙₗ(r)|²",
    summary:
      "Hydrogenic wave functions define standing probability clouds characterized by radial and angular nodal surfaces rather than classical trajectories.",
    keyTakeaway:
      "Total nodes equal n − 1, partitioned between l angular nodal planes/cones and (n − l − 1) spherical radial shells.",
  },
  {
    id: "blackbody-spectra",
    title: "Blackbody Radiation & Stellar Spectra",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Astrophysics",
    equation: "λ_max T = 2.898 × 10⁶ nm·K",
    summary:
      "Every heated object emits a continuous Planck spectrum whose peak wavelength shifts blueward and total radiated power scales as the fourth power of temperature.",
    keyTakeaway:
      "Doubling a star’s surface temperature halves its peak wavelength and increases radiated luminosity per unit area sixteenfold.",
  },
  {
    id: "rc-circuit",
    title: "RC Circuit Transient Charging & Discharge",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "V_C(t) = ℰ(1 − e^(−t/RC))  ·  τ = RC",
    summary:
      "Capacitor voltage approaches supply EMF exponentially with characteristic time constant τ = RC while charging current decays symmetrically to zero.",
    keyTakeaway:
      "After one time constant t = τ = RC, a charging capacitor reaches 63.2% of supply voltage; after 5τ it exceeds 99.3%.",
  },
  {
    id: "photoelectric-effect",
    title: "Photoelectric Effect & Stopping Potential",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Physics",
    equation: "K_max = h f − φ = e V_s",
    summary:
      "Single photons above threshold frequency f₀ = φ/h instantaneously eject electrons whose maximum kinetic energy depends strictly on frequency, not intensity.",
    keyTakeaway:
      "Increasing light intensity raises photoelectron current (more photons/s) without raising individual electron stopping voltage V_s.",
  },
  {
    id: "electrochemical-cell",
    title: "Galvanic Cells & The Nernst Equation",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electrochemistry",
    equation: "E_cell = E°_cell − (RT / nF) ln Q",
    summary:
      "Spontaneous redox half-reactions pump electrons from anode to cathode while the salt bridge balances ionic charge; ion concentrations shift voltage.",
    keyTakeaway:
      "Diluting product ions (decreasing Q < 1) makes the Nernst log term positive, boosting cell voltage above standard potential E°.",
  },
  {
    id: "action-potential",
    title: "Neuronal Action Potential & Ion Channels",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Neurophysiology",
    equation: "C_m (dV/dt) = −g_Na(V−E_Na) − g_K(V−E_K)",
    summary:
      "Once depolarization crosses threshold (−55 mV), fast voltage-gated Na⁺ channels open for rapid spike upstroke followed by delayed K⁺ repolarization.",
    keyTakeaway:
      "Na⁺ channel inactivation creates an absolute refractory period ensuring action potentials propagate one-way down an axon.",
  },
  {
    id: "thermodynamic-cycles",
    title: "Carnot Cycle & Ideal Gas P–V Loops",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Thermodynamics",
    equation: "η_Carnot = 1 − T_C / T_H  ·  W = ∮ P dV",
    summary:
      "Alternating isothermal and adiabatic strokes enclose a closed P–V loop whose interior area equals net mechanical work extracted per cycle.",
    keyTakeaway:
      "No real heat engine operating between reservoirs T_H and T_C can exceed the reversible Carnot efficiency limit 1 − T_C / T_H.",
  },
  {
    id: "stellar-hr-diagram",
    title: "Stellar Evolution & The H–R Diagram",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Stellar Astrophysics",
    equation: "L = 4π R² σ T⁴  ·  L ∝ M³·⁵",
    summary:
      "Initial stellar mass dictates main-sequence luminosity, core hydrogen-burning lifetime, and post-main-sequence fate as a white dwarf or supergiant.",
    keyTakeaway:
      "High-mass O/B stars burn millions of times brighter than the Sun yet exhaust core hydrogen in mere millions of years rather than billions.",
  },
  {
    id: "entropy-boltzmann",
    title: "Statistical Mechanics, Microstates & Entropy",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Statistical Thermodynamics",
    equation: "S = k_B ln Ω  ·  Ω = N! / (n!(N−n)!)",
    summary:
      "Gas particles wander randomly into the macrostate with overwhelmingly highest microstate multiplicity Ω, explaining irreversibility without force.",
    keyTakeaway:
      "Spontaneous expansion occurs because the 50/50 partition possesses vastly more accessible microstates than any clustered arrangement.",
  },
  {
    id: "relativity-dilation",
    title: "Special Relativity: Light Clock & Time Dilation",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativistic Physics",
    equation: "Δt = γ Δt₀  ·  γ = 1 / √(1 − v²/c²)",
    summary:
      "Because light speed c is invariant for all inertial observers, a photon bouncing in a moving ship travels a longer diagonal path, slowing proper time.",
    keyTakeaway:
      "As spacecraft speed approaches c, Lorentz factor γ grows without bound, dilating moving clocks and contracting lengths along motion.",
  },
  {
    id: "standing-waves-pipes",
    title: "Standing Waves on Strings & Air Columns",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Wave Superposition",
    equation: "f_n = n v / (2L)  ·  Closed: (2m−1)v / (4L)",
    summary:
      "Counter-propagating waves reflect between fixed or open boundaries to lock into quantized harmonic modes containing stationary nodes and antinodes.",
    keyTakeaway:
      "A pipe closed at one end enforces a displacement node at the cap and an antinode at the open mouth, permitting only odd harmonics.",
  },
  {
    id: "magnetic-lorentz",
    title: "Lorentz Force & Cyclotron Orbits",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electromagnetism",
    equation: "r = m v / (|q| B)  ·  f_c = |q| B / (2πm)",
    summary:
      "A uniform perpendicular magnetic field exerts a centripetal Lorentz force q(v × B) that curves charged particles into circular trajectories without doing work.",
    keyTakeaway:
      "Cyclotron frequency depends strictly on charge-to-mass ratio and magnetic flux density—independent of particle speed.",
  },
  {
    id: "double-slit-quantum",
    title: "Quantum Double-Slit & Wave–Particle Duality",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Mechanics",
    equation: "P(y) = |ψ₁(y) + ψ₂(y)|²",
    summary:
      "Single quanta arrive as localized particle hits yet build up an interference fringe pattern—unless which-path measurement collapses superposition.",
    keyTakeaway:
      "Observing which slit each particle passes through destroys phase coherence, collapsing fringes into two classical bands.",
  },
  {
    id: "gauss-capacitor-dielectric",
    title: "Capacitors, Electric Energy & Dielectrics",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Electrostatics",
    equation: "C = κ ε₀ A / d  ·  U = ½ C V²",
    summary:
      "Inserting an insulating dielectric aligns internal molecular dipoles opposing the applied field, lowering voltage at fixed charge and boosting capacitance by κ.",
    keyTakeaway:
      "Halving plate separation or inserting a high-κ ceramic proportionally multiplies charge capacity per volt.",
  },
  {
    id: "buffer-henderson",
    title: "Buffer Capacity & Henderson–Hasselbalch",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Acid–Base Equilibria",
    equation: "pH = pKₐ + log([A⁻] / [HA])",
    summary:
      "Concentrated conjugate weak acid/base pairs neutralize added H⁺ or OH⁻ ions with minimal pH drift until one buffer component nears exhaustion.",
    keyTakeaway:
      "Buffers work best within ±1 pH unit of pKₐ and resist larger acid/base challenges when total molar concentration is high.",
  },
  {
    id: "gibbs-spontaneity",
    title: "Gibbs Free Energy: ΔH, ΔS & Spontaneity",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Chemical Thermodynamics",
    equation: "ΔG° = ΔH° − T ΔS° = −RT ln K",
    summary:
      "Whether a chemical reaction runs spontaneously (ΔG < 0) depends on the competition between enthalpy change ΔH and temperature-weighted entropy TΔS.",
    keyTakeaway:
      "Endothermic reactions with positive entropy (ΔH > 0, ΔS > 0) switch from non-spontaneous to spontaneous above crossover temperature T = ΔH / ΔS.",
  },
  {
    id: "hybridization-vsepr",
    title: "Orbital Hybridization (sp, sp², sp³)",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Quantum Bonding",
    equation: "sp³: 109.5°  ·  sp²: 120°  ·  sp: 180°",
    summary:
      "Mixing valence 2s and 2p atomic orbitals produces equivalent hybrid lobes oriented for σ bonding while unhybridized p orbitals form π double/triple bonds.",
    keyTakeaway:
      "Greater s-character pulls hybrid electrons closer to the nucleus, shortening bond length and widening bond angle from 109.5° to 180°.",
  },
  {
    id: "calvin-light-reactions",
    title: "Thylakoid Electron Transport & ATP Synthase",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Bioenergetics",
    equation: "2H₂O + 2NADP⁺ + 3ADP + 3Pᵢ → O₂ + 2NADPH + 3ATP",
    summary:
      "Photosystems II and I use absorbed photons to split water and pump protons into the thylakoid lumen, spinning ATP synthase via chemiosmosis.",
    keyTakeaway:
      "Without light or oxidized NADP⁺ electron acceptors, proton pumping stalls and the trans-thylakoid ΔpH gradient collapses.",
  },
  {
    id: "lac-operon",
    title: "Prokaryotic Gene Regulation: The Lac Operon",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Molecular Genetics",
    equation: "Allolactose + Repressor  ·  cAMP + CAP",
    summary:
      "Bacteria conserve energy by transcribing lactose-digesting enzymes strongly only when lactose removes the LacI repressor and low glucose activates CAP-cAMP.",
    keyTakeaway:
      "Full lac operon transcription requires dual logic: lactose present (repressor off) AND glucose absent (CAP activator on).",
  },
  {
    id: "hubble-expansion",
    title: "Hubble's Law & Cosmological Redshift",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Cosmology",
    equation: "v = H₀ d  ·  z = Δλ / λ₀",
    summary:
      "Uniform metric expansion of space stretches photon wavelengths in transit, causing distant galaxies to recede faster with distance across every direction.",
    keyTakeaway:
      "The slope H₀ of the velocity–distance relation gives a direct inverse estimate of the universe’s expansion age t₀ ≈ 1/H₀.",
  },
  {
    id: "wheatstone-meter-bridge",
    title: "Wheatstone & Meter Bridge Practical",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "FSc Electrical Practical",
    equation: "R_x = R · (l₁ / (100 − l₁))",
    summary:
      "Slide the jockey along a uniform 100 cm resistance wire until the center galvanometer reads zero null current to determine unknown resistance.",
    keyTakeaway:
      "At the exact null balance point, zero current flows through the galvanometer so ratio R_x / R equals wire segment ratio l₁ / l₂.",
  },
  {
    id: "youngs-modulus-wire",
    title: "Young's Modulus & Stress–Strain Practical",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Properties of Matter",
    equation: "Y = (F / A) / (ΔL / L₀)",
    summary:
      "Load a suspended steel, copper, or aluminum wire to plot tensile stress against strain up to yield and plastic necking.",
    keyTakeaway:
      "Young’s modulus is an intrinsic material constant equal to the slope of the linear elastic stress–strain line.",
  },
  {
    id: "logic-gates-ics",
    title: "Digital Logic Gates & Boolean Bench (ICS)",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "ICS Computer Logic",
    equation: "AND · OR · NOT · NAND · NOR · XOR",
    summary:
      "Toggle binary inputs A and B through standard IC logic gates to verify Boolean expressions, live circuit current paths, and truth tables.",
    keyTakeaway:
      "NAND and NOR are universal gates capable of constructing every other Boolean logic function.",
  },
  {
    id: "bernoulli-venturi",
    title: "Fluid Continuity & Bernoulli Venturi Tube",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Fluid Dynamics",
    equation: "A₁v₁ = A₂v₂  ·  P + ½ρv² = const",
    summary:
      "As incompressible fluid enters a narrow Venturi throat, speed rises by continuity while static manometer pressure drops accordingly.",
    keyTakeaway:
      "Fast fluid motion in the constricted throat lowers lateral static pressure—the principle behind carburetors and airspeed Pitot tubes.",
  },
  {
    id: "photoionization-spectra",
    title: "Hydrogen Spectrum: Lyman, Balmer & Paschen",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Atomic Spectroscopy",
    equation: "1 / λ = R_H (1/n_f² − 1/n_i²)",
    summary:
      "Trigger quantized electron jumps between Bohr shells n = 1..6 to observe UV, visible Balmer, and IR photon wavelengths.",
    keyTakeaway:
      "Transitions ending at n_f = 2 emit visible Balmer lines (656 nm red Hα down to 410 nm violet), proving quantized energy levels.",
  },
  {
    id: "born-haber-lattice",
    title: "Born–Haber Cycle & Lattice Enthalpy",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Thermochemistry",
    equation: "ΔH_f° = ΔH_sub + IE + ½BD + EA + U_L",
    summary:
      "Trace Hess’s Law stepwise enthalpy changes—atomization, ionization, electron affinity, and massive exothermic lattice formation—for NaCl and MgO.",
    keyTakeaway:
      "Doubly charged Mg²⁺ and O²⁻ ions release nearly five times greater lattice energy than Na⁺Cl⁻ due to stronger Coulomb attraction.",
  },
  {
    id: "colligative-boiling-freezing",
    title: "Colligative Shifts: Boiling & Freezing Points",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Solution Chemistry",
    equation: "ΔT_b = i K_b m  ·  ΔT_f = i K_f m",
    summary:
      "Dissolving non-volatile solutes or dissociating electrolytes (NaCl, CaCl₂) lowers vapor pressure, widening the liquid phase range.",
    keyTakeaway:
      "Because CaCl₂ dissociates into i = 3 ions per formula unit, it depresses freezing point three times more strongly per molal than urea.",
  },
  {
    id: "water-potential-osmometry",
    title: "Plant Water Potential & Plasmolysis (Ψ)",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Plant Physiology",
    equation: "Ψ = Ψ_s + Ψ_p  (Ψ_s = −iCRT)",
    summary:
      "Immerse plant tissue across external sucrose molarities to measure incipient plasmolysis, turgor pressure Ψ_p, and net water flux.",
    keyTakeaway:
      "Water always moves down the water potential gradient from less negative Ψ toward more negative Ψ until equilibrium.",
  },
  {
    id: "gel-electrophoresis-pcr",
    title: "PCR Amplification & Gel Electrophoresis",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biotechnology",
    equation: "Copies = N₀ · 2ⁿ  ·  Migration ∝ 1 / log(bp)",
    summary:
      "Cycle DNA denaturation, annealing, and Taq extension to exponentially amplify target fragments, then resolve band sizes across an agarose gel.",
    keyTakeaway:
      "Shorter DNA fragments weave through agarose pores faster and travel farther toward the positive anode than heavy fragments.",
  },
  {
    id: "escape-velocity-blackhole",
    title: "Escape Velocity & Schwarzschild Radius",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativistic Astrophysics",
    equation: "v_esc = √(2GM / R)  ·  r_s = 2GM / c²",
    summary:
      "Compress stellar mass M into smaller radius R to watch escape velocity surge until v_esc hits c at the black hole event horizon.",
    keyTakeaway:
      "Any object compressed inside its Schwarzschild radius r_s = 2GM/c² requires faster-than-light escape speed and forms an event horizon.",
  },
  {
    id: "derivative-tangent-secant",
    title: "Calculus: Secant Limit & Derivative Tangent",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Differential Calculus",
    equation: "f′(x) = lim(h→0) [f(x+h) − f(x)] / h",
    summary:
      "Shrink step h → 0 to watch a secant chord rotate smoothly into the instantaneous tangent line alongside the synchronized derivative curve f′(x).",
    keyTakeaway:
      "The derivative at a point equals the instantaneous tangent slope—reached smoothly as secant interval h vanishes.",
  },
  {
    id: "riemann-definite-integral",
    title: "Definite Integrals & Riemann Sum Convergence",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Integral Calculus",
    equation: "∫_a^b f(x) dx = lim(n→∞) ∑ f(x_i*) Δx",
    summary:
      "Compare Left, Right, Midpoint, and Trapezoidal partitions as subinterval count n grows toward the exact Fundamental Theorem area.",
    keyTakeaway:
      "As rectangle width Δx = (b − a)/n shrinks, approximation error vanishes and all Riemann rules converge to the exact definite integral.",
  },
  {
    id: "vectors-dot-cross-2d3d",
    title: "Vectors: Dot Product, Angle & Projection",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Vector Algebra",
    equation: "u · v = |u| |v| cos θ  ·  |u × v| = |u| |v| sin θ",
    summary:
      "Rotate two planar vectors to visualize head-to-tail addition, orthogonal scalar projection shadow, and perpendicularity when u · v = 0.",
    keyTakeaway:
      "Dot product measures parallel alignment (zero at 90°), whereas 2D determinant cross magnitude measures spanned parallelogram area.",
  },
  {
    id: "matrices-linear-transforms",
    title: "2×2 Matrices, Determinants & Linear Maps",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Linear Algebra",
    equation: "T(x) = A x  ·  det(A) = ad − bc",
    summary:
      "Deform the unit basis square (î, ĵ) under any 2×2 matrix [a b; c d] to observe rotation, shear, reflection, and area scaling by det(A).",
    keyTakeaway:
      "The determinant ad − bc gives the exact signed area scaling factor of the linear transformation; det(A) = 0 collapses 2D space onto a line.",
  },
  {
    id: "complex-argand-de-moivre",
    title: "Complex Plane (Argand) & De Moivre's Theorem",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Complex Analysis",
    equation: "zⁿ = rⁿ (cos nθ + i sin nθ) = rⁿ e^(inθ)",
    summary:
      "Plot z = a + bi in polar modulus–argument form on the Argand plane and watch raising z to power n multiply angle by n while scaling radius rⁿ.",
    keyTakeaway:
      "Multiplying complex numbers adds their polar angles and multiplies their moduli—turning algebra into pure geometric rotation and scaling.",
  },
  {
    id: "conic-sections-eccentricity",
    title: "Conic Sections & Unified Eccentricity (e)",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Analytic Geometry",
    equation: "r = e d / (1 + e cos θ)  ·  e = c / a",
    summary:
      "Sweep eccentricity e continuously from 0 (circle) through 0 < e < 1 (ellipse) and e = 1 (parabola) into e > 1 (hyperbola) with live foci.",
    keyTakeaway:
      "Every conic section is defined by a single focus-to-directrix distance ratio e: ellipse (e < 1), parabola (e = 1), and hyperbola (e > 1).",
  },
  {
    id: "taylor-maclaurin-series",
    title: "Taylor & Maclaurin Polynomial Expansions",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Infinite Series",
    equation: "f(x) ≈ ∑ [f⁽ⁿ⁾(0) / n!] xⁿ",
    summary:
      "Add higher-degree Maclaurin polynomial terms one by one to watch polynomials hug sin(x), cos(x), or eˣ across widening intervals.",
    keyTakeaway:
      "Matching successively higher derivatives at x = 0 bends a finite polynomial onto smooth transcendental curves across larger neighborhoods.",
  },
  {
    id: "differential-equations-slope",
    title: "Differential Equations: Slope Fields & Euler Method",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Differential Equations",
    equation: "dy/dx = f(x, y)  ·  y_{k+1} = y_k + h f(x_k, y_k)",
    summary:
      "Inspect 2D slope-field tangent arrows for exponential, logistic, and decay ODEs while tracing numerical Euler solution trajectories.",
    keyTakeaway:
      "Every initial condition (x₀, y₀) threads a unique integral curve tangent to the local slope arrows at every point.",
  },
  {
    id: "binomial-poisson-distributions",
    title: "Binomial B(n, p) & Poisson Rare-Event Limit",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Probability Distributions",
    equation: "P(X=k) = ⁿC_k pᵏ (1−p)^(n−k)  ·  λ = n p",
    summary:
      "Compare exact Binomial bar probabilities against the Poisson approximation e^(−λ) λᵏ / k! as trial count n rises and probability p shrinks.",
    keyTakeaway:
      "When n is large and p is small with fixed mean λ = np, the Binomial distribution converges closely to the Poisson law.",
  },
  {
    id: "fourier-harmonic-synthesis",
    title: "Fourier Series & Harmonic Wave Synthesis",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Applied Mathematics",
    equation: "f(x) = ∑ [b_k sin(kx)]",
    summary:
      "Superpose harmonic sine waves (1st through 15th harmonic) to synthesize sharp square, sawtooth, and triangle waves and inspect Gibbs ringing.",
    keyTakeaway:
      "Any periodic waveform can be built by adding pure sine harmonics whose amplitudes decay at higher frequencies.",
  },
  {
    id: "ac-rlc-impedance-resonance",
    title: "AC RLC Series Circuit, Phasors & Resonance",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Alternating Current",
    equation: "Z = √[R² + (X_L − X_C)²]  ·  f₀ = 1 / (2π√LC)",
    summary:
      "Sweep AC source frequency across an R–L–C series bench to watch inductive vs. capacitive phasors cancel at resonance and drive peak current.",
    keyTakeaway:
      "At resonant frequency f₀, X_L equals X_C so reactive voltages cancel, impedance drops strictly to R, and circuit phase angle hits zero.",
  },
  {
    id: "diffraction-grating-spectroscopy",
    title: "Diffraction Grating & Multi-Order Spectra",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Wave Optics",
    equation: "d sin θ = n λ  (n = 0, 1, 2…)",
    summary:
      "Vary laser wavelength and grating line density (lines/mm) to inspect sharp principal maxima positions and check maximum visible diffraction order.",
    keyTakeaway:
      "Higher grating lines/mm shrinks slit spacing d, spreading spectral colors wider and revealing high-resolution wavelength splits.",
  },
  {
    id: "nuclear-fission-fusion-binding",
    title: "Nuclear Binding Energy, Fission & Fusion",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Nuclear & Particle Physics",
    equation: "E = Δm · c²  (Peak at Fe-56 ≈ 8.8 MeV/nucleon)",
    summary:
      "Explore the binding energy per nucleon curve up to Uranium-235 and trigger U-235 neutron fission versus D–T fusion to calculate MeV energy yield.",
    keyTakeaway:
      "Both fusing light nuclei (H → He) and splitting heavy nuclei (U → Kr + Ba) climb toward the Iron-56 stability peak, releasing mass defect energy.",
  },
  {
    id: "projectile-air-drag-terminal",
    title: "Air Drag Trajectory & Terminal Velocity",
    discipline: "Physics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Fluid Drag Mechanics",
    equation: "F_drag = ½ ρ C_d A v²  ·  v_t = √(2mg / ρC_dA)",
    summary:
      "Compare vacuum parabolic trajectories against realistic quadratic air drag curves and trace a falling sphere accelerating smoothly to terminal velocity.",
    keyTakeaway:
      "Air drag destroys trajectory symmetry—steepening the descent leg—and caps falling speed once upward drag balances gravity mg.",
  },
  {
    id: "sn1-sn2-reaction-mechanisms",
    title: "Organic Mechanisms: SN1 vs. SN2 & Chirality",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Organic Reaction Mechanisms",
    equation: "Rate_SN2 = k[RX][Nu]  ·  Rate_SN1 = k[RX]",
    summary:
      "Contrast concerted SN2 backside attack (100% stereochemical Walden inversion) against stepwise SN1 carbocation formation (racemization) with live energy profiles.",
    keyTakeaway:
      "Primary halides favor fast concerted SN2 backside inversion, whereas tertiary carbons stabilize a planar carbocation for stepwise SN1 racemization.",
  },
  {
    id: "spectroscopy-ir-nmr-mass",
    title: "Organic Spectroscopy: IR & ¹H NMR Analyzer",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Analytical Chemistry",
    equation: "ν̃ (cm⁻¹) = (1/2πc)√(k/μ)  ·  n + 1 Splitting",
    summary:
      "Inspect live Infrared functional-group transmittance dips (broad O–H, sharp C=O) and ¹H NMR chemical shift multiplets across classic organic molecules.",
    keyTakeaway:
      "IR peaks identify functional bond types (1715 cm⁻¹ carbonyl, 3300 cm⁻¹ alcohol), while ¹H NMR n+1 splitting maps neighboring protons.",
  },
  {
    id: "crystal-unit-cells-bragg",
    title: "Crystal Unit Cells (SC/BCC/FCC) & Bragg's Law",
    discipline: "Chemistry",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Solid-State Chemistry",
    equation: "n λ = 2 d sin θ  ·  APF(FCC) = 74%",
    summary:
      "Compare Simple Cubic, Body-Centered Cubic, and Face-Centered Cubic lattice packing densities and steer X-ray grazing angles to satisfy Bragg diffraction.",
    keyTakeaway:
      "Face-Centered Cubic packing fills 74% of space with coordination number 12, matching hexagonal close-packed metallic density.",
  },
  {
    id: "cellular-respiration-etc",
    title: "Mitochondrial Respiration, ETC & ATP Yield",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Bioenergetics",
    equation: "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~32 ATP",
    summary:
      "Track NADH/FADH₂ electron transport, oxygen terminal reduction, proton gradient buildup, and toggle cyanide or DNP uncoupler inhibitors on ATP synthase.",
    keyTakeaway:
      "Oxygen is essential solely as the final electron acceptor at Complex IV; without it, the entire ETC backs up and chemiosmotic ATP synthesis halts.",
  },
  {
    id: "cardiac-ecg-pressure-loop",
    title: "Cardiac Cycle, Wiggers Pressure & ECG Trace",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Cardiovascular Physiology",
    equation: "P–QRS–T Electrical → Ventricular Systole",
    summary:
      "Synchronize electrical P-wave, QRS complex, and T-wave events with aortic vs. ventricular pressure curves, valve closures, and S1/S2 heart sounds.",
    keyTakeaway:
      'The QRS electrical spike triggers ventricular contraction, snapping the mitral valve shut (S1 "lub") before pushing open the aortic valve.',
  },
  {
    id: "crispr-recombinant-cloning",
    title: "CRISPR–Cas9 Gene Editing & Repair Pathways",
    discipline: "Biology",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Biotechnology",
    equation: "sgRNA + 5′-NGG-3′ PAM → Cas9 DSB → NHEJ / HDR",
    summary:
      "Scan target DNA for the 5′-NGG-3′ PAM motif, align synthetic guide RNA to trigger a Cas9 double-strand cut, and compare NHEJ knockout vs. HDR template repair.",
    keyTakeaway:
      "Cas9 only cleaves target DNA when both guide-RNA complementarity and an adjacent 5′-NGG-3′ PAM sequence match.",
  },
  {
    id: "cosmic-microwave-dark-matter",
    title: "Galaxy Rotation Curves & Dark Matter Halo",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Extragalactic Astrophysics",
    equation: "v(r) = √(G M(<r) / r)",
    summary:
      "Compare the predicted Keplerian falloff from visible stars alone against observed flat outer galactic orbital velocities embedded in an NFW dark matter halo.",
    keyTakeaway:
      "Flat outer rotation speeds prove galaxies contain vast invisible mass halos extending far beyond their luminous stellar disks.",
  },
  {
    id: "sorting-algorithms-ics",
    title: "Sorting Algorithms & Big-O Bench (ICS)",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "ICS Computer Science",
    equation: "Bubble O(n²)  ·  Merge / Quick O(n log n)",
    summary:
      "Step through live comparisons and swaps for Bubble Sort, Insertion Sort, Merge Sort, and Quick Sort while tracking operation counts against Big-O curves.",
    keyTakeaway:
      "Divide-and-conquer sorting scales as n log n, sorting 1,000 items in ~10,000 steps instead of ~1,000,000 steps for quadratic O(n²) loops.",
  },
  {
    id: "binary-alu-floating-point",
    title: "Binary Registers, Two's Complement & Adder (ICS)",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "ICS Computer Science",
    equation: "−2^(n−1) … +(2^(n−1) − 1)  ·  8-Bit ALU",
    summary:
      "Flip individual bits inside two 8-bit registers, watch full-adder carry bits ripple left, toggle signed Two’s Complement mode, and detect arithmetic overflow.",
    keyTakeaway:
      "In Two’s Complement, negating any integer equals inverting every bit and adding 1, allowing the exact same adder hardware to subtract.",
  },
  {
    id: "eigenvalues-eigenvectors-2d",
    title: "Eigenvalues, Eigenvectors & Invariant Axes",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Linear Algebra",
    equation: "A v = λ v  ·  det(A − λI) = 0",
    summary:
      "Sweep a unit probe vector v around the circle under a symmetric or shear matrix A until output Av aligns strictly parallel to v along real eigenvector directions.",
    keyTakeaway:
      "Eigenvectors are special directions that a matrix transformation only stretches or flips by scalar factor λ without knocking off their span line.",
  },
  {
    id: "probability-bayes-theorem",
    title: "Bayes' Theorem & Diagnostic Testing Matrix",
    discipline: "Mathematics",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Probability & Inference",
    equation: "P(D | +) = [P(+|D)P(D)] / P(+)",
    summary:
      "Adjust population prevalence, test sensitivity, and specificity across a 1,000-person icon population to uncover why rare diseases yield surprising false-positive rates.",
    keyTakeaway:
      "When condition prevalence is very low, even a 95%-accurate screening test produces mostly false positives until a low base rate is updated sequentially.",
  },
  ...EXTENDED_SCIENCE_TOPICS,
  ...SCALE_TOPICS_META,
];

export const TOPIC_MAP = Object.fromEntries(
  SCIENCE_TOPICS.map((topic) => [topic.id, topic]),
) as Record<ScienceTopicMeta["id"], ScienceTopicMeta>;
