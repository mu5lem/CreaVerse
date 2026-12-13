import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const ASTRONOMY_SCALE_B: ScaleLabSpec[] = [
  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "astro-hs-coronal-xray-flare",
    title: "Solar Magnetic Reconnection & Coronal Mass",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Solar Physics",
    equation: "E_{mag} = \\frac{B^2}{8\\pi}V",
    summary:
      "Twist active sunspot magnetic flux tubes until snapping releases CME plasma toward Earth.",
    keyTakeaway: "Sunspot magnetic energy increases quadratically with field strength B.",
    scene: "stellar_cosmos",
    c1: ["Sunspot Field B", 500, 4000, 100, "G", 2200],
    c2: ["Loop Volume", 1, 10, 0.5, "x10^28 cm3", 4],
    calc: (b, v) => {
      const e24J = Math.pow(b / 1000, 2) * v * 4;
      const cmeHrs = Math.max(14, 72 - b / 70);
      const flare = e24J > 80 ? "X-Class!" : e24J > 20 ? "M-Class" : "C-Class";
      return {
        m: [
          ["Flare Energy", e24J.toFixed(1) + "e24", "J"],
          ["Flare Class", flare, ""],
          ["Earth Arrival", cmeHrs.toFixed(0), "hr"],
          ["Field B", `${b}`, "G"],
        ],
        r1: Math.min(1, e24J / 220),
        r2: b / 4000,
        curve: (x) => Math.pow(x, 2),
        axes: ["Field B", "Energy"],
        state: `${flare} (${cmeHrs.toFixed(0)}h transit)`,
        title: "B² Magnetic Reconnection",
        body: "X-class flares accelerate energetic protons toward Earth poles within hours.",
        sum: `${flare}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-asteroid-belt-resonance",
    title: "Kirkwood Resonance Gap Scatter",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Orbital Dynamics",
    equation: "\\frac{P_{ast}}{P_J} = \\frac{p}{q}",
    summary:
      "Place test asteroids across 2.0–4.0 AU to trigger Jupiter orbital kicks at 3:1 or 2:1 resonances.",
    keyTakeaway: "Repeated periodic tugs at integer period ratios clear empty Kirkwood gaps.",
    scene: "orbital_gravity",
    c1: ["Belt Radius a", 2.1, 3.8, 0.05, "AU", 2.5],
    c2: ["Eccentricity Gain", 0.02, 0.35, 0.02, "e", 0.15],
    calc: (a) => {
      const pYr = Math.pow(a, 1.5);
      const ratio = 11.86 / pYr;
      const near31 = Math.abs(ratio - 3.0) < 0.15;
      const near21 = Math.abs(ratio - 2.0) < 0.12;
      const unstable = near31 || near21;
      return {
        m: [
          ["Jup/Ast Ratio", ratio.toFixed(2), ":1"],
          ["Ast Period", pYr.toFixed(2), "yr"],
          ["Gap Zone?", unstable ? "Kirkwood Kick!" : "Stable Belt", ""],
          ["Belt AU", a.toFixed(2), "AU"],
        ],
        r1: (a - 2.1) / 1.7,
        r2: unstable ? 0.92 : 0.35,
        curve: (x) => {
          const r = 2.1 + x * 1.7;
          const k = 11.86 / Math.pow(r, 1.5);
          return Math.min(
            1,
            0.25 +
              0.7 *
                (Math.exp(-Math.pow((k - 3) / 0.12, 2)) + Math.exp(-Math.pow((k - 2) / 0.1, 2))),
          );
        },
        axes: ["Belt AU", "Chaos"],
        state: unstable ? "Resonance Gap Kick" : "Stable orbit",
        title: "Mean-Motion Perturbation",
        body: "Each 3:1 orbit aligns at the exact same azimuth, pumping asteroid eccentricity into Mars.",
        sum: `${ratio.toFixed(2)}:1`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-rayleigh-sky-extinction",
    title: "Atmospheric Extinction & Reddening",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Observational Astro",
    equation: "I = I_0 e^{-\\tau_0 \\sec z}",
    summary:
      "Lower a star toward the horizon to measure airmass sec(z) and preferential blue scattering.",
    keyTakeaway: "Low-horizon stars shine through many airmasses, dimming blue wavelengths first.",
    scene: "stellar_cosmos",
    c1: ["Altitude Angle", 5, 90, 5, "°", 30],
    c2: ["Wavelength", 400, 700, 25, "nm", 450],
    calc: (alt, nm) => {
      const airmass = 1 / Math.sin((alt * Math.PI) / 180);
      const tau = 0.18 * Math.pow(550 / nm, 4);
      const trans = Math.exp(-tau * Math.min(12, airmass)) * 100;
      return {
        m: [
          ["Transmission", trans.toFixed(1), "%"],
          ["Airmass", Math.min(12, airmass).toFixed(2), "X"],
          ["Opt Depth tau", tau.toFixed(3), ""],
          ["Quality", airmass < 1.5 ? "Photometric" : "Reddened", ""],
        ],
        r1: trans / 100,
        r2: Math.min(1, airmass / 8),
        curve: (x) => Math.exp(-tau / Math.sin(((5 + x * 85) * Math.PI) / 180)),
        axes: ["Alt °", "Trans %"],
        state: `${trans.toFixed(0)}% passes (${airmass.toFixed(1)} AM)`,
        title: "Bouguer Airmass Extinction",
        body: "Shorter 400 nm blue waves scatter lambda^-4 faster than 650 nm red light.",
        sum: `AM=${airmass.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-saturn-ring-roche",
    title: "Tidal Disruption & Planetary Rings",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planetary Rings",
    equation: "d_{Roche} \\approx 2.44 R_p (\\rho_p/\\rho_m)^{1/3}",
    summary:
      "Bring an icy moon closer to gas giant Saturn until tidal shear rips it into a ring belt.",
    keyTakeaway:
      "Inside the Roche limit, planetary gravity gradient overpowers a moon self-gravity.",
    scene: "orbital_gravity",
    c1: ["Moon Orbit", 1.4, 4.0, 0.1, "R_Sat", 2.1],
    c2: ["Ice Density", 0.5, 3.0, 0.1, "g/cm³", 1.1],
    calc: (d, rhoM) => {
      const roche = 2.44 * Math.pow(0.69 / rhoM, 1 / 3);
      const intact = d > roche;
      return {
        m: [
          ["Roche Limit", roche.toFixed(2), "R_Sat"],
          ["Orbit Radius", d.toFixed(2), "R_Sat"],
          ["Outcome", intact ? "Intact Moon" : "Ring Belt!", ""],
          ["Safety Ratio", (d / roche).toFixed(2), "x"],
        ],
        r1: d / 4,
        r2: roche / 4,
        curve: (x) => Math.min(1, (2.44 * Math.pow(0.69 / (0.5 + x * 2.5), 1 / 3)) / 4),
        axes: ["Moon Rho", "Roche R"],
        state: intact ? "Stable Moon" : "Torn into Rings",
        title: "Tidal Force Threshold",
        body: "Dense iron-rock moons survive closer in than loosely packed icy rubble piles.",
        sum: intact ? "Moon" : "Rings",
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-lunar-laser-recession",
    title: "Tidal Friction & Moon Recession",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Angular Momentum",
    equation: "L_{Earth} + L_{Moon} = \\text{const}",
    summary:
      "Track how Earth tidal drag slows Earth day length while boosting the Moon 3.8 cm/yr outward.",
    keyTakeaway: "Total Earth-Moon angular momentum is conserved as tides transfer spin to orbit.",
    scene: "orbital_gravity",
    c1: ["Time Step (Gyr)", -1.5, 2.0, 0.1, "Gyr", 0.0],
    c2: ["Tidal Drag", 0.5, 2.0, 0.1, "x", 1.0],
    calc: (gyr, drag) => {
      const distKm = Math.max(250000, 384400 + gyr * 38000 * drag);
      const dayHr = Math.max(14, 24 + gyr * 4.2 * drag);
      return {
        m: [
          ["Moon Distance", (distKm / 1000).toFixed(1), "Mm"],
          ["Earth Day", dayHr.toFixed(2), "hr"],
          ["App Size", ((384400 / distKm) * 0.52).toFixed(2), "°"],
          ["Eclipse Mode", distKm > 405000 ? "Annular Only" : "Total Possible", ""],
        ],
        r1: distKm / 480000,
        r2: dayHr / 34,
        curve: (x) => (250000 + x * 230000) / 480000,
        axes: ["Epoch", "Moon Dist"],
        state: `Day=${dayHr.toFixed(1)}h, d=${(distKm / 1000).toFixed(0)}Mm`,
        title: "Secular Tidal Torque",
        body: "Coral growth bands prove Devonian days lasted only ~22 hours 400 Myr ago.",
        sum: `Day=${dayHr.toFixed(1)}h`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-radio-interferometry-vlbi",
    title: "Radio Array Angular Resolution",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Radio Astronomy",
    equation: "\\theta = 1.22 \\frac{\\lambda}{B_{baseline}}",
    summary:
      "Link dishes across continents at millimeter wavelengths to achieve micro-arcsecond black hole sharpness.",
    keyTakeaway:
      "Interferometer sharpness depends on maximum baseline separation B, not single dish diameter.",
    scene: "stellar_cosmos",
    c1: ["Baseline B", 10, 10000, 100, "km", 3000],
    c2: ["Radio Freq", 5, 230, 5, "GHz", 100],
    calc: (bKm, ghz) => {
      const lamMm = 300 / ghz;
      const rad = (1.22 * (lamMm / 1000)) / (bKm * 1000);
      const mas = rad * 206264806;
      return {
        m: [
          ["Resolution", mas < 1 ? (mas * 1000).toFixed(1) + " uas" : mas.toFixed(2) + " mas", ""],
          ["Wavelength", lamMm.toFixed(2), "mm"],
          ["Baseline", `${bKm}`, "km"],
          ["EHT Horizon?", mas < 0.05 ? "Resolves M87*!" : "Galaxy Core", ""],
        ],
        r1: Math.min(1, bKm / 10000),
        r2: ghz / 230,
        curve: (x) => Math.max(0.03, 1 / (1 + x * 18)),
        axes: ["Baseline", "Blur theta"],
        state: `${mas < 1 ? (mas * 1000).toFixed(0) + " uas" : mas.toFixed(1) + " mas"}`,
        title: "Aperture Synthesis Imaging",
        body: "Event Horizon Telescope pairs Earth-wide atomic clocks to synthesize an Earth-sized lens.",
        sum: `${mas.toFixed(2)}mas`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-comet-perihelion-tail",
    title: "Halley Comet Solar Tail Dynamics",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Small Bodies",
    equation: "v(r) = \\sqrt{\\mu\\left(\\frac{2}{r} - \\frac{1}{a}\\right)}",
    summary:
      "Trace a high-eccentricity comet racing fastest at solar perihelion while flaring ion and dust tails.",
    keyTakeaway:
      "Comet ion tails always point straight away from the Sun regardless of comet travel direction.",
    scene: "orbital_gravity",
    c1: ["Solar Dist r", 0.5, 10, 0.25, "AU", 1.2],
    c2: ["Semi-Major a", 5, 25, 1, "AU", 17.8],
    calc: (r, a) => {
      const v = 29.8 * Math.sqrt(Math.max(0.01, 2 / r - 1 / a));
      const outgas = Math.max(0, 100 / Math.pow(r, 2.2));
      return {
        m: [
          ["Orbital Speed", v.toFixed(1), "km/s"],
          ["Sublimation", Math.min(999, outgas).toFixed(0), "rel"],
          ["Tail State", r < 2.5 ? "Bright Coma+Tail" : "Frozen Nucleus", ""],
          ["Helio Dist", r.toFixed(2), "AU"],
        ],
        r1: Math.min(1, v / 60),
        r2: Math.min(1, outgas / 250),
        curve: (x) =>
          Math.min(1, (29.8 * Math.sqrt(Math.max(0.01, 2 / (0.5 + x * 9.5) - 1 / a))) / 60),
        axes: ["Dist AU", "Speed"],
        state: `v = ${v.toFixed(1)} km/s`,
        title: "Vis-Viva Speed Whip",
        body: "Comets linger frozen for decades in the dark outer belt before racing briefly past Earth.",
        sum: `v=${v.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-supernova-standard-candle",
    title: "Type Ia Supernova Cosmic Distance",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Cosmology",
    equation: "d_L = 10^{(m - (-19.3) + 5)/5}\\text{ pc}",
    summary:
      "Use uniform -19.3 absolute magnitude Type Ia explosions to map gigaparsec galaxy distances.",
    keyTakeaway:
      "White dwarf collapse at the uniform Chandrasekhar mass yields a calibrated standard candle.",
    scene: "stellar_cosmos",
    c1: ["Peak App Mag m", 10.0, 25.0, 0.5, "mag", 16.5],
    c2: ["Host Dust Av", 0.0, 1.5, 0.1, "mag", 0.2],
    calc: (m, av) => {
      const mCorr = m - av;
      const mpc = Math.pow(10, (mCorr + 19.3 - 25) / 5);
      const vRec = Math.min(250000, mpc * 70);
      return {
        m: [
          [
            "Luminosity Dist",
            mpc > 1000 ? (mpc / 1000).toFixed(2) + " Gpc" : mpc.toFixed(1) + " Mpc",
            "",
          ],
          ["Recession Est", (vRec / 1000).toFixed(1) + "k", "km/s"],
          ["Corr Mag", mCorr.toFixed(1), "mag"],
          ["Candle Abs M", "-19.3", "mag"],
        ],
        r1: Math.min(1, (m - 10) / 15),
        r2: av / 1.5,
        curve: (x) => Math.min(1, Math.pow(10, (10 + x * 15 + 19.3 - 25) / 5) / 4000),
        axes: ["App Mag", "Gpc"],
        state: `d_L = ${mpc > 1000 ? (mpc / 1000).toFixed(2) + " Gpc" : mpc.toFixed(0) + " Mpc"}`,
        title: "Standardizable Candle Calibration",
        body: "Comparing brightness vs redshift uncovered accelerating dark energy expansion.",
        sum: `${mpc.toFixed(0)}Mpc`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-space-elevator-geostationary",
    title: "Libration & Gravity Gradient Torque",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Attitude Dynamics",
    equation: "\\Delta g \\approx \\frac{2GM}{r^3} L",
    summary:
      "Measure tidal stretch across elongated spacecraft and moons pointing passively toward their planet.",
    keyTakeaway:
      "Gravity falls slightly faster on the far end than the near end, locking tidal faces.",
    scene: "orbital_gravity",
    c1: ["Orbit Radius r", 1.2, 10, 0.2, "R_E", 2.0],
    c2: ["Boom Length L", 10, 500, 10, "m", 150],
    calc: (r, L) => {
      const dg = (2 * 9.81 * L) / (Math.pow(r, 3) * 6.371e6);
      return {
        m: [
          ["Tidal Delta g", (dg * 1e6).toFixed(2), "um/s²"],
          ["Torque Trend", "Nadir Lock", ""],
          ["Boom Length", `${L}`, "m"],
          ["Orbit R", r.toFixed(1), "R_E"],
        ],
        r1: Math.min(1, (dg * 1e6) / 600),
        r2: L / 500,
        curve: (x) => Math.min(1, 1 / Math.pow(1.2 + x * 8.8, 3)),
        axes: ["Radius", "Tidal Grad"],
        state: `dg=${(dg * 1e6).toFixed(1)} um/s²`,
        title: "1/r³ Tidal Locking Force",
        body: "This inverse-cube gradient explains why our Moon always shows the same near side.",
        sum: `dg=${(dg * 1e6).toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-exoplanet-snowline-frost",
    title: "Protoplanetary Frost Line Chemistry",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Planet Formation",
    equation: "T_{disk}(r) \\propto L_*^{1/4} r^{-1/2}",
    summary:
      "Locate the 170 K water-ice snowline separating small inner rocky planets from massive outer gas cores.",
    keyTakeaway:
      "Beyond the frost line, frozen water ice triples solid mass available to build giant planet cores.",
    scene: "orbital_gravity",
    c1: ["Disk Radius r", 0.3, 8.0, 0.2, "AU", 2.7],
    c2: ["Young Star Lum", 0.2, 4.0, 0.2, "L_sun", 1.0],
    calc: (r, L) => {
      const T = (280 * Math.pow(L, 0.25)) / Math.sqrt(r);
      const snowAU = Math.pow(280 / 170, 2) * Math.sqrt(L);
      return {
        m: [
          ["Disk Temp", T.toFixed(0), "K"],
          ["Snow Line", snowAU.toFixed(2), "AU"],
          ["Zone Cond", T < 170 ? "Ice Solid (+Gas)" : "Dry Silicate Rock", ""],
          ["Planet Bias", T < 170 ? "Gas/Ice Giant" : "Terrestrial", ""],
        ],
        r1: Math.min(1, T / 600),
        r2: Math.min(1, snowAU / 6),
        curve: (x) => Math.min(1, (280 * Math.pow(L, 0.25)) / Math.sqrt(0.3 + x * 7.7) / 600),
        axes: ["Radius AU", "Temp K"],
        state: `Snowline = ${snowAU.toFixed(2)} AU`,
        title: "Condensation Sequence",
        body: "Silicates condense near the star while volatile water freezes only past ~2.7 AU.",
        sum: `Snow=${snowAU.toFixed(2)}AU`,
      };
    },
  }),

  // ── FSc / ICS · A-LEVEL / AP (20) ────────────────────────────────────────────
  buildScaleSpec({
    id: "astro-ap-schwarzschild-event-horizon",
    title: "Schwarzschild Radius & Tidal Spaghettification",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "General Relativity",
    equation: "R_s = \\frac{2GM}{c^2}",
    summary:
      "Contrast event horizon radius and horizon tidal stretch between stellar vs supermassive black holes.",
    keyTakeaway:
      "Horizon tidal stress shrinks as 1 / M²—so supermassive black holes allow safe horizon crossing.",
    scene: "orbital_gravity",
    c1: ["BH Mass (log M_sun)", 0.5, 9.0, 0.5, "log M", 1.0],
    c2: ["Probe Height", 1.1, 10.0, 0.2, "Rs", 2.0],
    calc: (logM, hRs) => {
      const M = Math.pow(10, logM);
      const rsKm = 2.95 * M;
      const tidalG = 1e10 / (M * M * Math.pow(hRs, 3));
      return {
        m: [
          [
            "Event Horizon Rs",
            rsKm > 1e6 ? (rsKm / 1e6).toFixed(2) + "M km" : rsKm.toFixed(1) + " km",
            "",
          ],
          ["2m Tidal G", tidalG > 1e4 ? tidalG.toExponential(1) : tidalG.toFixed(2), "g"],
          ["Time Dilate", Math.sqrt(1 - 1 / hRs).toFixed(3), "dt/dinf"],
          ["Class", logM > 5 ? "SMBH (Gentle)" : "Stellar (Fierce)", ""],
        ],
        r1: logM / 9,
        r2: Math.sqrt(1 - 1 / hRs),
        curve: (x) => Math.sqrt(1 - 1 / (1.05 + x * 8.95)),
        axes: ["Radius / Rs", "Clock Rate"],
        state: `Rs = ${rsKm > 1e6 ? (rsKm / 1e6).toFixed(1) + "M km" : rsKm.toFixed(1) + " km"}`,
        title: "Horizon Geometry & Clock Slowing",
        body: "Clocks freeze asymptotically at r = Rs while photon redshift diverges toward infinity.",
        sum: `Rs=${rsKm.toExponential(1)}km`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-hubble-friedmann-age",
    title: "Hubble Constant & Universe Age Estimator",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Cosmology",
    equation: "t_H = \\frac{1}{H_0},\\;v = H_0 d",
    summary: "Vary Hubble parameter H0 to resolve cosmic expansion age and resolve tension bounds.",
    keyTakeaway:
      "Faster present expansion implies the universe reached its current scale in slightly less time.",
    scene: "stellar_cosmos",
    c1: ["Hubble H0", 60, 80, 0.5, "km/s/Mpc", 70],
    c2: ["Dark Energy OmL", 0.0, 0.75, 0.05, "", 0.69],
    calc: (h0, omL) => {
      const thGyr = 977.8 / h0;
      const age = thGyr * (0.67 + omL * 0.42);
      const crit = (3 * Math.pow(h0 / 3.086e19, 2)) / (8 * Math.PI * 6.674e-11);
      return {
        m: [
          ["Hubble Time 1/H0", thGyr.toFixed(2), "Gyr"],
          ["Lambda-Age", age.toFixed(2), "Gyr"],
          ["Crit Density", (crit * 1e27).toFixed(2) + "e-27", "kg/m³"],
          ["Hubble Radius", (14.4 * (70 / h0)).toFixed(1), "Gly"],
        ],
        r1: (age - 8) / 10,
        r2: (h0 - 60) / 20,
        curve: (x) => Math.min(1, ((977.8 / (60 + x * 20)) * (0.67 + omL * 0.42) - 8) / 10),
        axes: ["H0", "Age Gyr"],
        state: `Age = ${age.toFixed(2)} Gyr`,
        title: "Friedmann Cosmic Clock",
        body: "Cosmological constant acceleration lengthens cosmic age back in agreement with ancient stars.",
        sum: `Age=${age.toFixed(2)}Gyr`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-orbital-hohmann-budget",
    title: "Hohmann Interplanetary Delta-V Budget",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Astrodynamics",
    equation: "\\Delta v = \\Delta v_1 + \\Delta v_2",
    summary:
      "Compute twin transfer burns launching from 1 AU Earth orbit out to target planetary semi-major axis.",
    keyTakeaway:
      "Two tangent elliptical impulses minimize propellant cost between circular coplanar orbits.",
    scene: "orbital_gravity",
    c1: ["Target Orbit r2", 0.7, 9.5, 0.2, "AU", 1.52],
    c2: ["Dep Mass Ratio", 0.2, 0.8, 0.05, "mf", 0.5],
    calc: (r2) => {
      const r1 = 1.0,
        v1 = 29.78,
        v2 = 29.78 / Math.sqrt(r2);
      const dv1 = Math.abs(v1 * (Math.sqrt((2 * r2) / (r1 + r2)) - 1));
      const dv2 = Math.abs(v2 * (1 - Math.sqrt((2 * r1) / (r1 + r2))));
      const tofMo = 6 * Math.pow((r1 + r2) / 2, 1.5);
      return {
        m: [
          ["Total Delta-V", (dv1 + dv2).toFixed(2), "km/s"],
          ["Depart Burn dv1", dv1.toFixed(2), "km/s"],
          ["Arrive Burn dv2", dv2.toFixed(2), "km/s"],
          ["One-Way Flight", tofMo.toFixed(1), "months"],
        ],
        r1: Math.min(1, (dv1 + dv2) / 18),
        r2: Math.min(1, tofMo / 75),
        curve: (x) => Math.min(1, (0.5 + x * 4.5) / 5),
        axes: ["Target AU", "Delta-V"],
        state: `dv = ${(dv1 + dv2).toFixed(2)} km/s (${tofMo.toFixed(0)}m)`,
        title: "Minimum-Energy Transfer Ellipse",
        body: "Mars transfer takes ~8.5 months each way; Jupiter takes nearly 2.7 years.",
        sum: `dv=${(dv1 + dv2).toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-jeans-cloud-collapse",
    title: "Jeans Mass Molecular Cloud Collapse",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Star Formation",
    equation: "M_J \\propto T^{3/2} \\rho^{-1/2}",
    summary:
      "Cool and compress giant molecular gas cores until gravity overwhelms thermal gas pressure.",
    keyTakeaway:
      "Cold dense pockets collapse first, fragmenting giant nebulae into open star clusters.",
    scene: "stellar_cosmos",
    c1: ["Cloud Temp T", 8, 120, 4, "K", 20],
    c2: ["Density n_H2", 100, 10000, 200, "/cm³", 2000],
    calc: (T, n) => {
      const mJ = (18 * Math.pow(T / 10, 1.5)) / Math.sqrt(n / 1000);
      const tffMyr = 1.1 / Math.sqrt(n / 1000);
      return {
        m: [
          ["Jeans Mass M_J", mJ.toFixed(1), "M_sun"],
          ["Free-Fall Time", tffMyr.toFixed(2), "Myr"],
          ["Pressure State", mJ < 25 ? "Collapsing!" : "Supported", ""],
          ["Gas Temp", `${T}`, "K"],
        ],
        r1: Math.min(1, mJ / 150),
        r2: Math.min(1, n / 10000),
        curve: (x) =>
          Math.min(1, (18 * Math.pow((8 + x * 112) / 10, 1.5)) / Math.sqrt(n / 1000) / 150),
        axes: ["Temp K", "Jeans Mass"],
        state: `M_J = ${mJ.toFixed(1)} M_sun`,
        title: "Thermal vs Self-Gravity Duel",
        body: "Dust radiation cools collapsing cores so fragmentation builds sun-sized protostars.",
        sum: `MJ=${mJ.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-eddington-luminosity-limit",
    title: "Eddington Radiation Luminosity Cap",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "High-Energy Astro",
    equation: "L_{Edd} \\approx 3.2\\times 10^4 (M / M_{sun})\\,L_{sun}",
    summary:
      "Balance inward gravitational pull against outward radiation pressure on ionized electron plasma.",
    keyTakeaway:
      "Above Eddington brightness, photon pressure blows off outer stellar envelopes and quasar disks.",
    scene: "stellar_cosmos",
    c1: ["Mass (log M_sun)", 0.5, 8.0, 0.5, "log M", 2.0],
    c2: ["Accretion L / Ledd", 0.1, 1.5, 0.05, "ratio", 0.6],
    calc: (logM, rat) => {
      const M = Math.pow(10, logM);
      const lEdd = 3.2e4 * M;
      const mdot = (lEdd * rat * 3.83e26) / (0.1 * 9e16) / 6.3e22;
      return {
        m: [
          ["Eddington Cap", lEdd.toExponential(2), "L_sun"],
          ["Active Lum", (lEdd * rat).toExponential(2), "L_sun"],
          ["Accretion Rate", mdot.toExponential(1), "M_sun/yr"],
          ["Feedback", rat > 1.0 ? "Radiation Wind!" : "Bound Disk", ""],
        ],
        r1: Math.min(1, rat / 1.5),
        r2: logM / 8,
        curve: (x) => Math.min(1, x * 1.1),
        axes: ["Mass", "L_Edd"],
        state: rat > 1 ? "Super-Eddington Outflow" : `${(rat * 100).toFixed(0)}% Ledd`,
        title: "Thomson Scattering Balance",
        body: "Quasar feedback caps black hole growth rate by blowing away surrounding cold gas.",
        sum: `Ledd=${lEdd.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-chandrasekhar-degeneracy",
    title: "Electron Degeneracy White Dwarf Limit",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Compact Objects",
    equation: "R_{WD} \\propto M^{-1/3},\\;M_{Ch} \\approx 1.44\\,M_{sun}",
    summary:
      "Pile mass onto a carbon-oxygen white dwarf and watch quantum degeneracy shrink its radius until collapse.",
    keyTakeaway:
      "Counterintuitively, heavier white dwarfs squeeze SMALLER before detonating at 1.44 solar masses.",
    scene: "stellar_cosmos",
    c1: ["WD Mass", 0.4, 1.43, 0.03, "M_sun", 0.9],
    c2: ["Core Temp", 1, 50, 2, "MK", 12],
    calc: (m) => {
      const rEarth = Math.max(
        0.15,
        (0.9 * Math.pow(Math.max(0.01, 1 - Math.pow(m / 1.44, 4 / 3)), 0.5)) / Math.pow(m, 1 / 3),
      );
      const dens = (m * 2e33) / ((4 / 3) * Math.PI * Math.pow(rEarth * 6.37e8, 3));
      return {
        m: [
          ["WD Radius", rEarth.toFixed(2), "R_Earth"],
          ["Mean Density", (dens / 1e6).toFixed(2), "t/cm³"],
          ["Chandra Ratio", ((m / 1.44) * 100).toFixed(0), "%"],
          ["Fate", m > 1.38 ? "Type Ia Ignition!" : "Stable WD", ""],
        ],
        r1: rEarth / 1.5,
        r2: m / 1.44,
        curve: (x) => {
          const mm = 0.4 + x * 1.02;
          return Math.max(
            0.05,
            (0.9 * Math.pow(Math.max(0.01, 1 - Math.pow(mm / 1.44, 4 / 3)), 0.5)) /
              Math.pow(mm, 1 / 3) /
              1.5,
          );
        },
        axes: ["Mass M_sun", "Radius R_E"],
        state: `R=${rEarth.toFixed(2)} R_E (${m.toFixed(2)} M_sun)`,
        title: "Relativistic Fermi Pressure",
        body: "Near 1.44 M_sun, electrons approach light speed and can no longer stiffen against gravity.",
        sum: `R=${rEarth.toFixed(2)}RE`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-exoplanet-radial-velocity",
    title: "Radial Velocity Wobble & Planet Mass",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Exoplanet Detection",
    equation: "K \\propto M_p \\sin i \\cdot P^{-1/3} M_*^{-2/3}",
    summary:
      "Infer invisible exoplanet mass from tiny meters-per-second stellar Doppler wobble amplitudes.",
    keyTakeaway:
      "Close-in Hot Jupiters yank stars by tens of m/s while Earth tugs the Sun at just 9 cm/s.",
    scene: "orbital_gravity",
    c1: ["Planet Mass", 1, 600, 10, "M_Earth", 318],
    c2: ["Orbit Period", 2, 400, 10, "days", 30],
    calc: (mpE, P) => {
      const mJup = mpE / 317.8;
      const K = 203 * ((mJup / 1047) * 1047) * Math.pow(P / 365.25, -1 / 3) * 0.14;
      const kReal = 28.4 * mJup * Math.pow(365.25 / P, 1 / 3);
      return {
        m: [
          ["Star Wobble K", kReal.toFixed(2), "m/s"],
          ["M_p (Jup)", mJup.toFixed(2), "M_J"],
          ["Period", `${P}`, "days"],
          ["Detectable?", kReal > 1.0 ? "Spectrograph Easy" : "Extreme Precision", ""],
        ],
        r1: Math.min(1, kReal / 120),
        r2: mpE / 600,
        curve: (x) => 0.5 + 0.45 * Math.sin(x * Math.PI * 2),
        axes: ["Orbit Phase", "RV Shift"],
        state: `K = ${kReal.toFixed(1)} m/s`,
        title: "Barycentric Doppler Reflex",
        body: "Edge-on inclinations yield true mass while tilted orbits reveal lower mass bounds M sin(i).",
        sum: `K=${kReal.toFixed(1)}m/s`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-pulsar-magnetic-spindown",
    title: "Millisecond Pulsar Magnetic Braking",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Neutron Stars",
    equation: "\\tau_{char} = \\frac{P}{2\\dot{P}}",
    summary:
      "Infer neutron star surface dipole magnetic field and characteristic age from spin period P and braking P-dot.",
    keyTakeaway:
      "Young crab-like pulsars slow rapidly with tera-gauss fields; spun-up millisecond pulsars tick steadily for Gyr.",
    scene: "stellar_cosmos",
    c1: ["Spin Period P", 0.005, 2.0, 0.02, "s", 0.033],
    c2: ["Log P-dot (-15)", -5, 3, 0.5, "log", 2.0],
    calc: (P, logPd) => {
      const pdot = Math.pow(10, logPd - 15);
      const tauYr = P / (2 * pdot * 3.154e7);
      const b12G = 3.2e7 * Math.sqrt(P * pdot);
      return {
        m: [
          ["Magnetic B", b12G.toFixed(2) + "e12", "G"],
          [
            "Spin Age",
            tauYr > 1e6 ? (tauYr / 1e6).toFixed(1) + " Myr" : tauYr.toFixed(0) + " yr",
            "",
          ],
          ["Spin Freq", (1 / P).toFixed(1), "Hz"],
          ["Type", P < 0.03 ? "Millisecond" : "Canonical", ""],
        ],
        r1: Math.min(1, Math.log10(tauYr + 1) / 9),
        r2: Math.min(1, b12G / 20),
        curve: (x) => 0.5 + 0.48 * Math.pow(Math.cos(x * Math.PI * 4), 12),
        axes: ["Phase", "Radio Pulse"],
        state: `${(1 / P).toFixed(0)} Hz | B=${b12G.toFixed(1)}e12G`,
        title: "Dipole Electromagnetic Braking",
        body: "Magnetic dipole waves sap rotational kinetic energy cleanly along light-cone beams.",
        sum: `Age=${tauYr.toExponential(1)}y`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-gravitational-einstein-ring",
    title: "Gravitational Lensing Einstein Radius",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativistic Optics",
    equation: "\\theta_E = \\sqrt{\\frac{4GM}{c^2} \\frac{D_{LS}}{D_L D_S}}",
    summary:
      "Align a background quasar behind a massive foreground galaxy to bend light into luminous arcs and Einstein rings.",
    keyTakeaway:
      "Lensing angle depends on total dark + baryonic mass inside the ring—weighing invisible matter directly.",
    scene: "orbital_gravity",
    c1: ["Lens Mass (10^12)", 0.2, 10.0, 0.2, "T M_sun", 2.0],
    c2: ["Lens Redshift Ratio", 0.2, 0.8, 0.05, "x", 0.5],
    calc: (mT, ratio) => {
      const thetaArc = 1.45 * Math.sqrt((mT * (1 - ratio)) / ratio);
      const mag = 1 + 2.5 / Math.max(0.2, 1 - ratio * 0.5);
      return {
        m: [
          ["Einstein Radius", thetaArc.toFixed(2), "arcsec"],
          ["Flux Boost", mag.toFixed(1), "x"],
          ["Total Mass", `${mT.toFixed(1)}e12`, "M_sun"],
          ["Image Shape", ratio > 0.4 && ratio < 0.6 ? "Full Ring!" : "Double Arc", ""],
        ],
        r1: Math.min(1, thetaArc / 5),
        r2: ratio,
        curve: (x) => Math.min(1, (1.45 * Math.sqrt(((0.2 + x * 9.8) * (1 - ratio)) / ratio)) / 5),
        axes: ["Lens Mass", 'Ring "'],
        state: `theta_E = ${thetaArc.toFixed(2)}"`,
        title: "Spacetime Curvature Magnifier",
        body: "Galaxy clusters act as natural cosmic telescopes magnifying distant early-universe galaxies.",
        sum: `rE=${thetaArc.toFixed(2)}"`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-cmb-wein-redshift",
    title: "CMB Thermal Cooling & Epoch Temperature",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Early Universe",
    equation: "T_{CMB}(z) = 2.725(1 + z)\\text{ K}",
    summary:
      "Dial cosmological redshift back to Recombination (z=1100) to track cosmic blackbody cooling.",
    keyTakeaway:
      "Universe expansion stretches photon wavelengths proportionally, cooling a 3000 K plasma to 2.725 K.",
    scene: "stellar_cosmos",
    c1: ["Redshift z", 0, 1100, 25, "z", 10],
    c2: ["Band Peak Focus", 1, 3, 1, "mode", 2],
    calc: (z) => {
      const T = 2.725 * (1 + z);
      const lamMm = 2.898 / T;
      return {
        m: [
          ["CMB Temp T", T.toFixed(1), "K"],
          [
            "Peak Lambda",
            lamMm < 0.01 ? (lamMm * 1000).toFixed(1) + " um" : lamMm.toFixed(3) + " mm",
            "",
          ],
          ["Scale Factor a", (1 / (1 + z)).toFixed(4), ""],
          ["Epoch", z > 1000 ? "Recombination" : z > 6 ? "Cosmic Dawn" : "Modern", ""],
        ],
        r1: Math.min(1, T / 3000),
        r2: z / 1100,
        curve: (x) => (2.725 * (1 + x * 1100)) / 3005,
        axes: ["Redshift z", "Temp K"],
        state: `T = ${T.toFixed(1)} K at z=${z}`,
        title: "Adiabatic Photon Expansion",
        body: "At z=1100, neutral hydrogen first formed, releasing the free-streaming microwave glow.",
        sum: `T=${T.toFixed(0)}K`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-gw-chirp-binary-inspiral",
    title: "Gravitational Wave Binary Chirp",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "GW Astrophysics",
    equation: "f_{GW} \\propto M_{chirp}^{-5/8}(t_c - t)^{-3/8}",
    summary:
      "Follow two orbiting black holes radiating quadrupole ripples faster and louder into merger chirp.",
    keyTakeaway:
      "Inspiral waveform rising frequency and amplitude directly encode the binary chirp mass.",
    scene: "orbital_gravity",
    c1: ["Chirp Mass", 5, 60, 2, "M_sun", 28],
    c2: ["Time to Merger", 0.05, 1.0, 0.05, "s", 0.25],
    calc: (mc, dt) => {
      const freq = 150 * Math.pow(30 / mc, 5 / 8) * Math.pow(0.1 / dt, 3 / 8);
      const strain = (mc / 30) * Math.pow(0.1 / dt, 1 / 4) * 1.1e-21;
      return {
        m: [
          ["GW Freq", freq.toFixed(0), "Hz"],
          ["Strain h", strain.toExponential(2), ""],
          ["ISCO Cap", (4400 / (mc * 2)).toFixed(0), "Hz"],
          ["Phase", dt < 0.1 ? "Chirp Peak!" : "Inspiral", ""],
        ],
        r1: Math.min(1, freq / 350),
        r2: Math.min(1, strain / 3e-21),
        curve: (x) => 0.5 + 0.45 * Math.pow(0.15 + x * 0.85, 2) * Math.sin(x * x * 28),
        axes: ["Time", "Strain h"],
        state: `f=${freq.toFixed(0)} Hz, h=${strain.toExponential(1)}`,
        title: "LIGO Quadrupole Inspiral",
        body: "Heavier black hole pairs merge at lower audio chirp frequencies before ringdown.",
        sum: `f=${freq.toFixed(0)}Hz`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-roche-lobe-accretion",
    title: "Semi-Detached Binary Mass Transfer",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Binary Evolution",
    equation: "\\frac{R_L}{a} \\approx 0.462\\left(\\frac{q}{1+q}\\right)^{1/3}",
    summary:
      "Swell a donor giant star past inner Lagrange point L1 to stream matter onto a compact companion.",
    keyTakeaway:
      "When a red giant expands past its Roche lobe teardrop, hydrogen spills onto its partner.",
    scene: "orbital_gravity",
    c1: ["Mass Ratio q=M1/M2", 0.2, 3.0, 0.1, "q", 0.8],
    c2: ["Star Fill %", 40, 120, 5, "% RL", 95],
    calc: (q, fill) => {
      const rlRatio =
        (0.49 * Math.pow(q, 2 / 3)) / (0.6 * Math.pow(q, 2 / 3) + Math.log(1 + Math.pow(q, 1 / 3)));
      const overflow = fill > 100;
      return {
        m: [
          ["Roche Radius", rlRatio.toFixed(3), "a"],
          ["Lobe Fill", `${fill}`, "%"],
          ["Transfer Mode", overflow ? "L1 Accretion Stream!" : "Detached", ""],
          ["L1 Flux", overflow ? ((fill - 100) * 1.4).toFixed(1) + "e-8" : "0", "Ms/yr"],
        ],
        r1: fill / 120,
        r2: rlRatio / 0.6,
        curve: (x) =>
          (0.49 * Math.pow(0.2 + x * 2.8, 2 / 3)) /
          (0.6 * Math.pow(0.2 + x * 2.8, 2 / 3) + Math.log(1 + Math.pow(0.2 + x * 2.8, 1 / 3))),
        axes: ["Mass Ratio q", "R_L / a"],
        state: overflow ? "L1 Overflow Active" : "Detached binary",
        title: "Eggleton Roche Geometry",
        body: "Rapid mass overflow can turn the less massive star into a millisecond pulsar spin-up partner.",
        sum: overflow ? "Overflow" : "Detached",
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-saha-ionization-spectral",
    title: "Saha Thermal Ionization Spectral Line",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Stellar Spectra",
    equation: "\\frac{n_{II}}{n_I} \\propto \\frac{T^{3/2}}{P_e}e^{-\\chi_I / kT}",
    summary:
      "Track why Hydrogen Balmer lines peak in A-type 9500 K stars and fade in both cool M and hot O stars.",
    keyTakeaway:
      "O-type stars strip hydrogen of its single electron, extinguishing neutral Balmer absorption.",
    scene: "stellar_cosmos",
    c1: ["Photosphere T", 4000, 25000, 500, "K", 9500],
    c2: ["Electron Press", 0.2, 5.0, 0.2, "Pa", 1.0],
    calc: (T, pe) => {
      const ionFrac = 1 / (1 + pe * Math.exp(120000 / T - 12.6));
      const exc = Math.exp(-Math.pow((T - 9500) / 2800, 2));
      const balmer = (1 - ionFrac * 0.85) * exc;
      return {
        m: [
          ["H Ionized %", (ionFrac * 100).toFixed(1), "%"],
          ["Balmer Strength", (balmer * 100).toFixed(0), "%"],
          ["Peak Star Class", T > 18000 ? "O/B (HeII)" : T > 7500 ? "A (Max H)" : "G/K/M", ""],
          ["Press Pe", pe.toFixed(1), "Pa"],
        ],
        r1: ionFrac,
        r2: balmer,
        curve: (x) => {
          const temp = 4000 + x * 21000;
          const f = 1 / (1 + pe * Math.exp(120000 / temp - 12.6));
          return (1 - f * 0.85) * Math.exp(-Math.pow((temp - 9500) / 2800, 2));
        },
        axes: ["Temp K", "Balmer Line"],
        state: `Ion=${(ionFrac * 100).toFixed(0)}%, Balmer=${(balmer * 100).toFixed(0)}%`,
        title: "Payne-Gaposchkin Spectral Proof",
        body: "Cecilia Payne used Saha equations to prove stars share uniform hydrogen composition despite different spectra.",
        sum: `Balmer=${(balmer * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-lagrange-halo-stability",
    title: "Sun-Earth L1/L2 Halo Orbit Force Balance",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "3-Body Astrodynamics",
    equation: "\\frac{GM_S}{r^2} \\pm \\frac{GM_E}{(r-R)^2} = \\omega^2 r",
    summary:
      "Find the ~1.5 million km Hill sphere balance point where JWST co-orbits Earth yearly.",
    keyTakeaway:
      "Earth gravity assists Sun gravity at L2 so a spacecraft keeps pace with Earth despite orbiting slightly farther.",
    scene: "orbital_gravity",
    c1: ["Planet Mass", 0.1, 5.0, 0.1, "M_Earth", 1.0],
    c2: ["Orbit Dist a", 0.5, 5.0, 0.1, "AU", 1.0],
    calc: (mE, aAU) => {
      const rHill = aAU * 1.496e8 * Math.pow((mE * 3e-6) / 3, 1 / 3);
      const l2Mm = rHill / 1e3;
      return {
        m: [
          ["Sun-Earth L2", (l2Mm / 1000).toFixed(2), "M km"],
          ["Hill Radius", (rHill / 1e6).toFixed(2), "M km"],
          ["Orbit Period", (Math.pow(aAU, 1.5) * 365.25).toFixed(0), "days"],
          ["Stationkeep", "Halo ~23 dV/yr", "m/s"],
        ],
        r1: Math.min(1, l2Mm / 8000),
        r2: mE / 5,
        curve: (x) => Math.min(1, Math.pow(0.1 + x * 4.9, 1 / 3) / 1.8),
        axes: ["Mass M_E", "Hill R"],
        state: `L2 = ${(l2Mm / 1000).toFixed(2)} M km`,
        title: "Co-Rotating Saddle Equilibrium",
        body: "Saddle-shaped potentials at L1 and L2 require small thruster nudges every few weeks.",
        sum: `L2=${(l2Mm / 1000).toFixed(2)}Mkm`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-synchrotron-relativistic-jet",
    title: "Relativistic Doppler Jet Beaming",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Active Galaxies",
    equation: "\\delta = \\frac{1}{\\gamma(1 - \\beta\\cos\\theta)},\\;F_{obs} \\propto \\delta^3",
    summary:
      "Aim an AGN blazar plasma jet near Earth line-of-sight to trigger extreme relativistic flux boosting.",
    keyTakeaway:
      "Approaching relativistic jets shine hundreds of times brighter than receding counter-jets.",
    scene: "stellar_cosmos",
    c1: ["Jet Lorentz gamma", 2, 20, 1, "gamma", 8],
    c2: ["View Angle theta", 2, 60, 2, "°", 10],
    calc: (gam, deg) => {
      const beta = Math.sqrt(1 - 1 / (gam * gam));
      const rad = (deg * Math.PI) / 180;
      const dopp = 1 / (gam * (1 - beta * Math.cos(rad)));
      const boost = Math.pow(dopp, 3);
      const vApp = (beta * Math.sin(rad)) / (1 - beta * Math.cos(rad));
      return {
        m: [
          ["Doppler delta", dopp.toFixed(2), ""],
          ["Flux Boost d³", boost > 100 ? boost.toFixed(0) : boost.toFixed(1), "x"],
          ["Apparent Speed", vApp.toFixed(2), "c (illusory)"],
          ["Class", deg < 12 ? "Blazar Beam!" : "Radio Galaxy", ""],
        ],
        r1: Math.min(1, Math.log10(boost + 1) / 3.5),
        r2: Math.min(1, vApp / 15),
        curve: (x) =>
          Math.min(
            1,
            Math.pow(1 / (gam * (1 - beta * Math.cos(((2 + x * 58) * Math.PI) / 180))), 3) / 500,
          ),
        axes: ["Angle °", "Flux Boost"],
        state: `${boost.toFixed(0)}x beam | ${vApp.toFixed(1)}c app`,
        title: "Superluminal Illusion & Beaming",
        body: "Photons emitted later have a shorter trip to Earth, creating apparent >c transverse motion.",
        sum: `${vApp.toFixed(1)}c`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-cepheid-leavitt-law",
    title: "Cepheid Period-Luminosity Cosmic Rung",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Distance Ladder",
    equation: "M_V = -2.81\\log_{10}(P_{days}) - 1.43",
    summary:
      "Clock classical Cepheid pulsation periods to calibrate intergalactic distances out to 30 Mpc.",
    keyTakeaway:
      "Slowly pulsating luminous Cepheids anchor the entire extragalactic Hubble distance ladder.",
    scene: "stellar_cosmos",
    c1: ["Pulse Period P", 2, 60, 1, "days", 15],
    c2: ["Apparent m_V", 14, 24, 0.5, "mag", 19.5],
    calc: (P, mV) => {
      const Mv = -2.81 * Math.log10(P) - 1.43;
      const mpc = Math.pow(10, (mV - Mv - 25) / 5);
      return {
        m: [
          ["True Abs M_V", Mv.toFixed(2), "mag"],
          ["Luminosity", Math.round(Math.pow(10, 0.4 * (4.83 - Mv))).toLocaleString(), "L_sun"],
          ["Galaxy Dist", mpc.toFixed(2), "Mpc"],
          ["Period P", `${P}`, "days"],
        ],
        r1: Math.min(1, Math.abs(Mv) / 7),
        r2: Math.min(1, mpc / 35),
        curve: (x) => 0.5 + 0.4 * Math.sin(x * Math.PI * 2 - 0.8 * Math.sin(x * Math.PI * 2)),
        axes: ["Phase", "Light Curve"],
        state: `M_V=${Mv.toFixed(2)} -> ${mpc.toFixed(1)} Mpc`,
        title: "Leavitt Standard Candle",
        body: "Henrietta Leavitt discovered the period-luminosity slope inside the Small Magellanic Cloud.",
        sum: `${mpc.toFixed(1)}Mpc`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-exoplanet-transmission-spec",
    title: "Exoplanet Atmosphere Scale Height",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "JWST Spectra",
    equation: "H = \\frac{k_B T}{\\mu m_H g}",
    summary:
      "Compare puffy low-mean-weight H2/He gas giant atmospheres vs heavy compact N2/CO2 rocky skies.",
    keyTakeaway:
      "Light hydrogen atmospheres puff tall scale heights, yielding bold JWST transmission dips.",
    scene: "stellar_cosmos",
    c1: ["Mean Mol Weight", 2.3, 44.0, 0.5, "u", 2.3],
    c2: ["Eq Temp T", 250, 2000, 50, "K", 1000],
    calc: (mu, T) => {
      const Hkm = (1.38e-23 * T) / (mu * 1.66e-27 * 9.81) / 1000;
      const sigPpm = (Hkm / 70000) * 2000;
      return {
        m: [
          ["Scale Height H", Hkm.toFixed(0), "km"],
          ["JWST Signal", sigPpm.toFixed(0), "ppm"],
          ["Sky Type", mu < 5 ? "H2/He Gas Giant" : mu < 20 ? "Steam/H2O" : "CO2/N2 Rocky", ""],
          ["Temp K", `${T}`, "K"],
        ],
        r1: Math.min(1, Hkm / 750),
        r2: mu / 44,
        curve: (x) => Math.min(1, (1.38e-23 * T) / ((2.3 + x * 41.7) * 1.66e-27 * 9.81 * 750000)),
        axes: ["Mol Mass mu", "Scale H"],
        state: `H = ${Hkm.toFixed(0)} km`,
        title: "Barometric Spectroscopy Depth",
        body: "Warm hydrogen atmospheres extend hundreds of km per e-folding pressure drop.",
        sum: `H=${Hkm.toFixed(0)}km`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-oort-galactic-shear",
    title: "Milky Way Differential Disk Rotation",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Galactic Structure",
    equation: "A = \\frac{1}{2}\\left(\\frac{V_0}{R_0} - \\frac{dV}{dR}\\right)",
    summary:
      "Measure local Oort shear constants A and B from nearby star radial velocities around the Sun.",
    keyTakeaway:
      "Inner Galactic stars overtake the Sun while outer stars lag behind in differential shear.",
    scene: "orbital_gravity",
    c1: ["Solar V_0", 180, 260, 5, "km/s", 220],
    c2: ["Galactocentric R0", 6.5, 9.5, 0.25, "kpc", 8.2],
    calc: (v0, r0) => {
      const oortA = 0.5 * (v0 / r0);
      const oortB = -oortA;
      const sunOrbMyr = (2 * Math.PI * r0 * 3.086e16) / (v0 * 3.154e13);
      return {
        m: [
          ["Oort Constant A", oortA.toFixed(1), "km/s/kpc"],
          ["Oort Constant B", oortB.toFixed(1), "km/s/kpc"],
          ["Galactic Year", sunOrbMyr.toFixed(0), "Myr"],
          [
            "Local Density",
            (4 * Math.PI * 6.67e-11 > 0 ? (v0 / r0) * 0.004 : 0).toFixed(2),
            "M_s/pc³",
          ],
        ],
        r1: oortA / 22,
        r2: sunOrbMyr / 300,
        curve: (x) => 0.5 + 0.45 * Math.sin(x * Math.PI * 4),
        axes: ["Gal Lon l", "Rad Vel"],
        state: `Gal Year = ${sunOrbMyr.toFixed(0)} Myr`,
        title: "Double-Sine Galactic Shear",
        body: "Flat rotation curve gives equal and opposite Oort constants A ≈ -B.",
        sum: `Year=${sunOrbMyr.toFixed(0)}Myr`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-primordial-bbn-helium",
    title: "Big Bang Nucleosynthesis n/p Freeze-Out",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Early Cosmology",
    equation: "Y_p \\approx \\frac{2(n/p)}{1 + (n/p)}",
    summary:
      "Follow weak-force neutron freeze-out ratio ~1/7 turning directly into ~25% primordial Helium-4.",
    keyTakeaway:
      "Three minutes after the Big Bang, nearly every surviving neutron bound into Helium-4.",
    scene: "stellar_cosmos",
    c1: ["Freeze n/p Ratio", 0.1, 0.22, 0.005, "", 0.143],
    c2: ["Baryon Eta (e-10)", 3.0, 9.0, 0.5, "", 6.1],
    calc: (np, eta) => {
      const yp = ((2 * np) / (1 + np)) * 100;
      const dH = 2.5e-5 * Math.pow(6.1 / eta, 1.6);
      return {
        m: [
          ["Primordial He4 Yp", yp.toFixed(1), "% mass"],
          ["Deuterium D/H", (dH * 1e5).toFixed(2) + "e-5", ""],
          ["Hydrogen Share", (100 - yp).toFixed(1), "% mass"],
          ["Baryon Match", Math.abs(eta - 6.1) < 0.7 ? "Planck Exact!" : "Off-Eta", ""],
        ],
        r1: yp / 40,
        r2: eta / 9,
        curve: (x) => (2 * (0.1 + x * 0.12)) / (1 + (0.1 + x * 0.12)),
        axes: ["n/p Ratio", "He4 Mass %"],
        state: `He4 = ${yp.toFixed(1)}% (D/H=${(dH * 1e5).toFixed(1)}e-5)`,
        title: "Cosmic Oven Mass Fraction",
        body: "Trace leftover Deuterium sensitively pins down total cosmic ordinary baryon density.",
        sum: `Yp=${yp.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ap-kerr-frame-dragging",
    title: "Rotating Kerr Black Hole ISCO",
    discipline: "Astronomy",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Relativity",
    equation: "r_{ISCO}(a^*=1) = \\frac{1}{2}R_s \\text{ (prograde)}",
    summary:
      "Spin up black hole Kerr parameter a* to drag innermost stable orbits inward and boost disk efficiency.",
    keyTakeaway:
      "Maximal prograde spin extracts up to 42% of infalling rest-mass energy as X-rays.",
    scene: "orbital_gravity",
    c1: ["Kerr Spin a*", -0.95, 0.99, 0.05, "", 0.9],
    c2: ["Disk Mass Flux", 0.1, 2.0, 0.1, "M_E", 0.5],
    calc: (spin) => {
      const iscoRg = spin >= 0 ? 6 - 4.7 * Math.pow(spin, 1.4) : 6 + 3 * Math.abs(spin);
      const eff = (1 - Math.sqrt(1 - 2 / (3 * iscoRg))) * 100;
      return {
        m: [
          ["ISCO Orbit", iscoRg.toFixed(2), "GM/c²"],
          ["Disk Efficiency", eff.toFixed(1), "% mc²"],
          ["Spin Sense", spin >= 0 ? "Prograde" : "Retrograde", ""],
          ["Horizon r+", (1 + Math.sqrt(1 - spin * spin)).toFixed(2), "GM/c²"],
        ],
        r1: iscoRg / 9,
        r2: eff / 45,
        curve: (x) => {
          const s = -0.95 + x * 1.94;
          const r = s >= 0 ? 6 - 4.7 * Math.pow(s, 1.4) : 6 + 3 * Math.abs(s);
          return (1 - Math.sqrt(1 - 2 / (3 * r))) / 0.45;
        },
        axes: ["Spin a*", "Efficiency"],
        state: `ISCO=${iscoRg.toFixed(2)} Rg (${eff.toFixed(1)}% eff)`,
        title: "Ergosphere Frame Dragging",
        body: "Prograde accretion disks spiral much closer before plunging across the event horizon.",
        sum: `eff=${eff.toFixed(1)}%`,
      };
    },
  }),
];
