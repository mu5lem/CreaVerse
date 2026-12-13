import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const ASTRONOMY_SCALE_A: ScaleLabSpec[] = [
  // ── MIDDLE SCHOOL (20) ───────────────────────────────────────────────────────
  buildScaleSpec({
    id: "astro-ms-planet-year-orbit",
    title: "Solar Distance vs Planet Year",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Solar System",
    equation: "T_{yr} = d_{AU}^{1.5}",
    summary: "Move a planet farther from the Sun and measure how many Earth years one orbit takes.",
    keyTakeaway: "Outer planets travel slower along much wider orbits, lengthening their years.",
    scene: "orbital_gravity",
    c1: ["Distance d", 0.4, 10.0, 0.2, "AU", 1.5],
    c2: ["Star Mass", 0.5, 2.0, 0.1, "M_sun", 1.0],
    calc: (d, m) => {
      const T = Math.sqrt(Math.pow(d, 3) / m);
      const speed = 29.8 * Math.sqrt(m / d);
      return {
        m: [
          ["Orbital Year", T.toFixed(2), "Earth yr"],
          ["Orbit Speed", speed.toFixed(1), "km/s"],
          ["Sunlight Flux", (100 / (d * d)).toFixed(0), "% Earth"],
          ["Zone", d < 0.7 ? "Hot Inner" : d > 1.7 ? "Cold Outer" : "Habitable", ""],
        ],
        r1: Math.min(1, d / 10),
        r2: Math.min(1, speed / 48),
        curve: (x) => Math.sqrt(Math.pow(0.4 + x * 9.6, 3)) / 32,
        axes: ["Dist AU", "Year (yr)"],
        state: `Year = ${T.toFixed(2)} yr`,
        title: "Kepler Distance-Period Pattern",
        body: "Sunlight drops with inverse square of distance while years lengthen steeply.",
        sum: `T=${T.toFixed(2)}yr`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-axial-tilt-seasons",
    title: "Axial Tilt & Seasonal Sunlight",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth & Sun",
    equation: "I_{noon} = I_0 \\cos(|\\phi - \\delta|)",
    summary:
      "Change Earth axial tilt and month to see why June brings summer in northern latitudes.",
    keyTakeaway:
      "Seasons come from sunlight angle and day length caused by axial tilt—not Sun distance.",
    scene: "orbital_gravity",
    c1: ["Axial Tilt", 0, 45, 1, "°", 23.5],
    c2: ["Latitude", 0, 75, 5, "°N", 35],
    mode: ["June Solstice", "Dec Solstice"],
    calc: (tilt, lat, _, m) => {
      const dec = m === "a" ? tilt : -tilt;
      const alt = Math.max(0, 90 - Math.abs(lat - dec));
      const flux = Math.sin((alt * Math.PI) / 180) * 100;
      const dayHr = Math.min(24, Math.max(0, 12 + (dec / 23.5) * (lat / 66.5) * 6));
      return {
        m: [
          ["Noon Sun Alt", alt.toFixed(1), "°"],
          ["Beam Density", flux.toFixed(0), "%"],
          ["Daylight", dayHr.toFixed(1), "hr"],
          ["Season", m === "a" ? "N Summer" : "N Winter", ""],
        ],
        r1: alt / 90,
        r2: dayHr / 24,
        ang: alt,
        curve: (x) => Math.max(0, Math.sin(((90 - Math.abs(x * 75 - dec)) * Math.PI) / 180)),
        axes: ["Latitude", "Sun Flux"],
        state: `Sun Alt ${alt.toFixed(0)}°`,
        title: "Concentrated vs Spread Beams",
        body: "High summer sun hits nearly straight down, packing solar warmth per square meter.",
        sum: `Alt=${alt.toFixed(0)}°`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-moon-phases-wheel",
    title: "Lunar Phase & Illumination Angle",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Earth-Moon",
    equation: "f = \\frac{1 - \\cos\\phi}{2}",
    summary:
      "Orbit the Moon around Earth and track sunlit crescent, quarter, gibbous, and full disk share.",
    keyTakeaway:
      "Half of the Moon is always sunlit; phases show how much of that lit side faces Earth.",
    scene: "orbital_gravity",
    c1: ["Orbit Day", 0, 29.5, 0.5, "d", 7.5],
    c2: ["Observer Lat", 0, 60, 5, "°", 30],
    calc: (day) => {
      const phase = (day / 29.5) * 360;
      const illum = ((1 - Math.cos((phase * Math.PI) / 180)) / 2) * 100;
      const name =
        illum < 4
          ? "New"
          : illum > 96
            ? "Full"
            : Math.abs(illum - 50) < 8
              ? "Quarter"
              : illum < 50
                ? "Crescent"
                : "Gibbous";
      return {
        m: [
          ["Lit Fraction", illum.toFixed(0), "%"],
          ["Phase Name", name, ""],
          ["Sun-Moon Angle", phase.toFixed(0), "°"],
          ["Cycle", `${day}/29.5`, "d"],
        ],
        r1: illum / 100,
        r2: day / 29.5,
        ang: phase,
        curve: (x) => (1 - Math.cos(x * Math.PI * 2)) / 2,
        axes: ["Cycle Day", "Lit %"],
        state: `${name} (${illum.toFixed(0)}% lit)`,
        title: "Synodic Viewing Geometry",
        body: "A 29.5-day synodic cycle returns to New Moon relative to the moving Earth-Sun line.",
        sum: `${name}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-solar-lunar-eclipse",
    title: "Eclipse Umbra & Orbital Inclination",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Eclipses",
    equation: "\\text{Eclipse if } |\\beta| < 1.5^\\circ",
    summary:
      "Align Sun, Moon, and Earth nodes to trigger total solar umbra vs missed partial alignment.",
    keyTakeaway:
      "Eclipses happen only when Full or New Moon crosses near Earth orbital ecliptic plane.",
    scene: "orbital_gravity",
    c1: ["Node Offset", 0, 5.0, 0.25, "°", 0.5],
    c2: ["Moon Dist", 363, 405, 3, "Mm", 384],
    calc: (off, dist) => {
      const appRatio = 384 / dist;
      const hit =
        off < 0.9
          ? appRatio >= 1.0
            ? "Total Eclipse"
            : "Annular Ring"
          : off < 1.8
            ? "Partial"
            : "Miss (No Eclipse)";
      const cov = Math.max(0, Math.min(100, (1.8 - off) * 65));
      return {
        m: [
          ["Event Type", hit, ""],
          ["Sun Covered", cov.toFixed(0), "%"],
          ["Moon App Size", (0.52 * appRatio).toFixed(2), "°"],
          ["Max Umbra", Math.max(0, (cov / 100) * 7.5).toFixed(1), "min"],
        ],
        r1: cov / 100,
        r2: (405 - dist) / 42,
        curve: (x) => Math.max(0, 1 - x * 2.2),
        axes: ["Node Offset", "Coverage"],
        state: hit,
        title: "Apparent Angular Coincidence",
        body: "When the Moon sits near apogee (~405 Mm), it appears slightly too small for totality.",
        sum: hit,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-spring-neap-tides",
    title: "Spring vs Neap Ocean Tides",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Gravity & Tides",
    equation: "h_{tide} = h_M + h_S\\cos(2\\theta)",
    summary:
      "Combine Lunar and Solar tidal bulges across Moon orbit angles to track high tide height.",
    keyTakeaway: "Full and New Moons add Solar pull onto Lunar pull for extreme Spring tides.",
    scene: "orbital_gravity",
    c1: ["Sun-Moon Angle", 0, 180, 10, "°", 0],
    c2: ["Moon Proximity", 0.9, 1.1, 0.02, "x", 1.0],
    calc: (ang, prox) => {
      const mTide = 1.1 * prox,
        sTide = 0.5;
      const tot = Math.sqrt(
        mTide * mTide + sTide * sTide + 2 * mTide * sTide * Math.cos((2 * ang * Math.PI) / 180),
      );
      const kind = tot > 1.35 ? "Spring Tide" : tot < 0.85 ? "Neap Tide" : "Moderate";
      return {
        m: [
          ["Tide Range", tot.toFixed(2), "m"],
          ["Tide Type", kind, ""],
          ["Moon Share", mTide.toFixed(2), "m"],
          ["Sun Share", sTide.toFixed(2), "m"],
        ],
        r1: tot / 1.8,
        r2: ang / 180,
        ang,
        curve: (x) =>
          Math.sqrt(mTide * mTide + sTide * sTide + 2 * mTide * sTide * Math.cos(x * Math.PI * 2)) /
          1.8,
        axes: ["Angle", "Tide m"],
        state: `${kind} (${tot.toFixed(2)} m)`,
        title: "Vector Tidal Bulge",
        body: "At 90° quarter moons, solar and lunar gravity stretch oceans at right angles, muting tides.",
        sum: `${kind}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-light-travel-time",
    title: "Cosmic Light-Speed Delay Calculator",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Cosmic Scale",
    equation: "t = \\frac{d}{c}",
    summary:
      "Measure how many minutes or years starlight and radio signals take across the cosmos.",
    keyTakeaway: "Looking deep into space automatically means looking backward in cosmic history.",
    scene: "stellar_cosmos",
    c1: ["Distance (log AU)", 0, 6, 0.25, "log10 AU", 1.5],
    c2: ["Signal Speed %c", 10, 100, 10, "%c", 100],
    calc: (logAu, pct) => {
      const au = Math.pow(10, logAu);
      const sec = (au * 499) / (pct / 100);
      const label =
        sec < 3600
          ? (sec / 60).toFixed(1) + " min"
          : sec < 86400 * 30
            ? (sec / 3600).toFixed(1) + " hr"
            : (sec / (86400 * 365.25)).toFixed(2) + " yr";
      return {
        m: [
          ["Distance", au > 1000 ? (au / 1000).toFixed(1) + "k AU" : au.toFixed(1) + " AU", ""],
          ["Travel Delay", label, ""],
          ["Light-Years", (au / 63241).toFixed(3), "ly"],
          ["Speed", (pct * 3000).toFixed(0), "km/s"],
        ],
        r1: logAu / 6,
        r2: pct / 100,
        curve: (x) => x,
        axes: ["Log Dist", "Log Time"],
        state: `Delay = ${label}`,
        title: "Finite Speed of Light",
        body: "Sunlight takes 8.3 minutes to reach Earth and over 4 hours to reach Neptune.",
        sum: `${label}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-planet-surface-gravity",
    title: "Planetary Weight & Jump Height",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Gravity",
    equation: "g = \\frac{GM}{R^2},\\;h \\propto \\frac{1}{g}",
    summary: "Compare your weight and vertical jump height on Moon, Mars, Earth, and Jupiter.",
    keyTakeaway: "Surface gravity depends on both planet mass and radius squared.",
    scene: "orbital_gravity",
    c1: ["Planet Mass", 0.01, 3.0, 0.05, "M_E", 0.38],
    c2: ["Planet Radius", 0.25, 2.0, 0.05, "R_E", 0.53],
    calc: (m, r) => {
      const gRel = m / (r * r);
      const gMs2 = gRel * 9.81;
      const jumpCm = Math.min(400, 45 / Math.max(0.1, gRel));
      return {
        m: [
          ["Surface g", gMs2.toFixed(2), "m/s²"],
          ["Weight (60kg)", (60 * gRel).toFixed(1), "kg-eq"],
          ["Jump Height", jumpCm.toFixed(0), "cm"],
          ["Rel Gravity", gRel.toFixed(2), "g"],
        ],
        r1: Math.min(1, gRel / 2.6),
        r2: Math.min(1, jumpCm / 300),
        curve: (x) => Math.min(1, 1 / (Math.pow(0.25 + x * 1.75, 2) * 4)),
        axes: ["Radius", "Gravity"],
        state: `g=${gMs2.toFixed(1)} m/s²`,
        title: "Inverse-Square World Weight",
        body: "Compact rocky cores have higher surface gravity than puffed gas envelopes.",
        sum: `g=${gRel.toFixed(2)}g`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-star-color-temperature",
    title: "Star Color & Surface Heat Thermometer",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Stars",
    equation: "\\lambda_{peak} = \\frac{2.9\\times 10^6\\text{ nm}\\cdot\\text{K}}{T}",
    summary:
      "Dial stellar photosphere temperature to shift star hue from cool red dwarfs to fierce blue giants.",
    keyTakeaway: "Counterintuitively, blue stars burn far hotter than red stars.",
    scene: "stellar_cosmos",
    c1: ["Surface Temp", 2800, 28000, 400, "K", 5800],
    c2: ["Star Radius", 0.4, 3.0, 0.1, "R_sun", 1.0],
    calc: (T, R) => {
      const lam = 2.898e6 / T;
      const lum = Math.pow(R, 2) * Math.pow(T / 5778, 4);
      const hue =
        T < 3800
          ? "Red M-Star"
          : T < 5200
            ? "Orange K"
            : T < 6500
              ? "Yellow G (Sun)"
              : T < 10000
                ? "White A/F"
                : "Blue O/B";
      const hex = T < 4000 ? "#f87171" : T < 6200 ? "#fbbf24" : T < 9500 ? "#e2e8f0" : "#60a5fa";
      return {
        m: [
          ["Color Class", hue, ""],
          ["Peak Lambda", lam.toFixed(0), "nm"],
          ["Luminosity", lum > 100 ? lum.toFixed(0) : lum.toFixed(2), "L_sun"],
          ["Temp K", `${T}`, "K"],
        ],
        r1: T / 28000,
        r2: Math.min(1, Math.log10(lum + 1) / 4),
        curve: (x) => (2800 + x * 25200) / 28000,
        axes: ["Range", "Temp"],
        state: `${hue} (${T} K)`,
        title: "Thermal Light Color",
        body: "Shorter energetic blue photons dominate hotter stellar atmospheres.",
        sum: `${hue}`,
        color: hex,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-greenhouse-planet-temp",
    title: "Planetary Greenhouse Blanket",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Atmospheres",
    equation: "T_{surf} = T_{eq} + \\Delta T_{GH}",
    summary: "Compare airless Moon, thin Mars, Earth, and runaway CO2 Venus surface temperatures.",
    keyTakeaway:
      "Atmosphere greenhouse gases trap outgoing infrared heat, warming habitable worlds.",
    scene: "stellar_cosmos",
    c1: ["CO2 Greenhouse", 0, 100, 5, "bar-eq", 15],
    c2: ["Ice Albedo %", 5, 75, 5, "%", 30],
    calc: (gh, alb) => {
      const teq = 278 * Math.pow(1 - alb / 100, 0.25) - 273;
      const tSurf = teq + gh * 4.4;
      return {
        m: [
          ["Surface Temp", tSurf.toFixed(0), "°C"],
          ["No-Air Temp", teq.toFixed(0), "°C"],
          ["Greenhouse +", "+" + (gh * 4.4).toFixed(0), "°C"],
          ["Water State", tSurf < 0 ? "Frozen Ice" : tSurf < 100 ? "Liquid!" : "Boiled Steam", ""],
        ],
        r1: Math.min(1, Math.max(0, (tSurf + 50) / 500)),
        r2: gh / 100,
        curve: (x) => Math.min(1, (teq + x * 440 + 50) / 500),
        axes: ["CO2 Blanket", "Temp °C"],
        state: `Surface ${tSurf.toFixed(0)}°C`,
        title: "Infrared Trapping",
        body: "Earth stays ~33°C warmer than bare rock thanks to trace water vapor and CO2.",
        sum: `T=${tSurf.toFixed(0)}°C`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-crater-meteor-impact",
    title: "Meteoroid Kinetic Crater Simulation",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Solar System Impacts",
    equation: "D_{crater} \\propto E_k^{1/3.4}",
    summary:
      "Drop space rocks of varying diameter and speed onto lunar regolith to size the crater.",
    keyTakeaway: "Impact speed dominates crater size because kinetic energy squares velocity.",
    scene: "orbital_gravity",
    c1: ["Impactor Diam", 5, 100, 5, "m", 25],
    c2: ["Impact Speed", 10, 60, 2, "km/s", 22],
    calc: (d, v) => {
      const massKg = (4 / 3) * Math.PI * Math.pow(d / 2, 3) * 3000;
      const eMt = (0.5 * massKg * Math.pow(v * 1000, 2)) / 4.184e15;
      const diamM = 18 * d * Math.pow(v / 20, 0.58);
      return {
        m: [
          ["Crater Diam", diamM.toFixed(0), "m"],
          ["Energy (TNT)", eMt < 1 ? (eMt * 1000).toFixed(1) + " kt" : eMt.toFixed(1) + " Mt", ""],
          ["Rim Depth", (diamM * 0.2).toFixed(0), "m"],
          ["Scale", `${(diamM / d).toFixed(1)}x`, "rock"],
        ],
        r1: Math.min(1, diamM / 3200),
        r2: v / 60,
        curve: (x) => Math.pow(0.1 + x * 0.9, 0.58),
        axes: ["Speed", "Crater D"],
        state: `Crater = ${diamM.toFixed(0)} m`,
        title: "Hypervelocity Excavation",
        body: "Space rocks strike faster than sound in rock, blasting bowls 15-20x wider than themselves.",
        sum: `D=${diamM.toFixed(0)}m`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-rocket-staging-delta-v",
    title: "Multistage Rocket Gravity Climb",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Spaceflight",
    equation: "v_{orbit} \\approx 7.8\\text{ km/s (LEO)}",
    summary: "Drop empty fuel tanks mid-flight to push payload smoothly to orbital velocity.",
    keyTakeaway: "Shedding heavy empty tanks keeps rockets from hauling dead metal into orbit.",
    scene: "orbital_gravity",
    c1: ["Propellant %", 50, 92, 2, "%", 82],
    c2: ["Exhaust Speed", 2.0, 4.5, 0.1, "km/s", 3.4],
    mode: ["Single Stage", "2-Stage Drop"],
    calc: (prop, ve, _, m) => {
      const mf = 1 - prop / 100;
      const mult = m === "b" ? 1.35 : 1.0;
      const dv = ve * Math.log(1 / mf) * mult;
      return {
        m: [
          ["Final Speed", dv.toFixed(2), "km/s"],
          ["LEO Target", "7.80", "km/s"],
          ["Stage Bonus", m === "b" ? "+35%" : "0%", ""],
          ["Orbit Reached?", dv >= 7.8 ? "Yes (LEO)" : "Suborbital", ""],
        ],
        r1: Math.min(1, dv / 11),
        r2: prop / 92,
        curve: (x) => Math.min(1, (ve * Math.log(1 / (1 - (0.5 + x * 0.42))) * mult) / 11),
        axes: ["Fuel %", "Speed"],
        state: `${dv.toFixed(2)} km/s`,
        title: "Dropping Dead Tank Weight",
        body: "Two-stage separation unlocks orbital speeds without impossible structural lightness.",
        sum: `dv=${dv.toFixed(1)}km/s`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-telescope-aperture-light",
    title: "Telescope Mirror Light Gathering",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Optics & Tools",
    equation: "Power \\propto D_{mirror}^2",
    summary: "Double telescope lens diameter to gather four times more faint starlight photons.",
    keyTakeaway: "Telescopes are light buckets first; magnification is secondary to aperture size.",
    scene: "stellar_cosmos",
    c1: ["Mirror Diam", 5, 100, 5, "cm", 20],
    c2: ["Eyepiece Focal", 5, 40, 1, "mm", 15],
    calc: (dCm, epMm) => {
      const vsEye = Math.pow((dCm * 10) / 7, 2);
      const mag = 1000 / epMm;
      const resArc = 11.6 / dCm;
      return {
        m: [
          ["Light vs Eye", Math.round(vsEye).toLocaleString(), "x"],
          ["Magnification", mag.toFixed(0), "x"],
          ["Sharpness", resArc.toFixed(2), "arcsec"],
          ["Max Faint Mag", (6 + 5 * Math.log10((dCm * 10) / 7)).toFixed(1), "mag"],
        ],
        r1: Math.min(1, Math.log10(vsEye) / 4.5),
        r2: mag / 200,
        curve: (x) => Math.pow(x, 2),
        axes: ["Diameter", "Light Area"],
        state: `${Math.round(vsEye)}x eye light`,
        title: "Square Aperture Advantage",
        body: "Wide space mirrors resolve close binary stars that smaller scopes blur together.",
        sum: `${Math.round(vsEye)}x`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-outer-gas-giants-density",
    title: "Planet Density: Sink or Float in Water",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Planetary Bulk",
    equation: "\\rho = \\frac{M}{\\frac{4}{3}\\pi R^3}",
    summary:
      "Compare dense iron-silicate terrestrial planets against fluffy Saturn hydrogen-helium gas giants.",
    keyTakeaway: "Saturn average density of 0.69 g/cm³ is lighter than liquid water.",
    scene: "orbital_gravity",
    c1: ["Rock/Iron Core %", 5, 95, 5, "%", 70],
    c2: ["H2 Gas Envelope", 0, 100, 5, "%", 20],
    calc: (rock, gas) => {
      const rho = (0.5 + rock * 0.055) / (1 + gas * 0.045);
      return {
        m: [
          ["Bulk Density", rho.toFixed(2), "g/cm³"],
          ["vs Water (1.0)", rho < 1 ? "Floats!" : "Sinks", ""],
          ["World Class", rho > 3.5 ? "Rocky Iron" : rho > 1.5 ? "Ice Giant" : "Gas Giant", ""],
          ["Rock %", `${rock}`, "%"],
        ],
        r1: Math.min(1, rho / 6),
        r2: gas / 100,
        curve: (x) => Math.min(1, (0.5 + x * 5.5) / 6),
        axes: ["Core %", "Density"],
        state: `${rho.toFixed(2)} g/cm³`,
        title: "Composition From Bulk Density",
        body: "Gas giants trap vast low-density hydrogen shells around smaller heavy cores.",
        sum: `rho=${rho.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-aurora-magnetosphere",
    title: "Solar Wind & Aurora Magnetosphere",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Space Weather",
    equation: "r_{MP} \\propto \\left(\\frac{B^2}{\\rho v^2}\\right)^{1/6}",
    summary:
      "Push solar storm gusts against Earth magnetic shield to see polar auroral ovals expand equatorward.",
    keyTakeaway:
      "Magnetic dipole lines funnel charged solar particles safely toward the polar ovals.",
    scene: "stellar_cosmos",
    c1: ["Solar Wind Speed", 300, 1200, 50, "km/s", 450],
    c2: ["Magnet Field", 0.3, 2.0, 0.1, "B_E", 1.0],
    calc: (v, b) => {
      const standOff = 10.5 * Math.pow(b / (v / 450), 1 / 3);
      const auroraLat = Math.max(42, 72 - ((v - 300) * 0.025) / b);
      return {
        m: [
          ["Shield Boundary", standOff.toFixed(1), "R_Earth"],
          ["Aurora Edge", auroraLat.toFixed(0), "° lat"],
          ["Kp Storm Index", Math.min(9, Math.round((v - 250) / 110)).toString(), "Kp"],
          ["Atmosphere", b < 0.4 ? "Stripping Risk" : "Shielded", ""],
        ],
        r1: Math.min(1, standOff / 16),
        r2: auroraLat / 75,
        curve: (x) => Math.max(0.1, 1 - x * 0.55),
        axes: ["Solar Gust", "Shield R"],
        state: `Aurora down to ${auroraLat.toFixed(0)}°`,
        title: "Magnetic Polar Funnel",
        body: "Oxygen glows green and nitrogen violet when fast electrons strike upper air.",
        sum: `Lat=${auroraLat.toFixed(0)}°`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-goldilocks-habitable-zone",
    title: "Circumstellar Habitable Zone Finder",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Exoplanets",
    equation: "d_{HZ} = \\sqrt{L / L_{sun}}\\text{ AU}",
    summary: "Find liquid-water orbital ring distances around dim red dwarfs vs bright hot stars.",
    keyTakeaway:
      "Red dwarfs pack habitable planets tightly inward; hot blue stars push them far out.",
    scene: "orbital_gravity",
    c1: ["Star Luminosity", 0.05, 10.0, 0.25, "L_sun", 1.0],
    c2: ["Planet Orbit", 0.2, 4.0, 0.1, "AU", 1.0],
    calc: (L, d) => {
      const inner = 0.95 * Math.sqrt(L),
        outer = 1.37 * Math.sqrt(L);
      const zone =
        d < inner ? "Too Hot (Venus)" : d > outer ? "Frozen (Mars)" : "Liquid Water Zone!";
      return {
        m: [
          ["Inner Edge", inner.toFixed(2), "AU"],
          ["Outer Edge", outer.toFixed(2), "AU"],
          ["Planet Temp Est", (278 * Math.pow(L / (d * d), 0.25) - 255).toFixed(0), "°C"],
          ["Habit State", zone, ""],
        ],
        r1: Math.min(1, d / 4),
        r2: Math.min(1, outer / 4.5),
        curve: (x) => Math.sqrt(0.05 + x * 9.95) / 3.2,
        axes: ["Luminosity", "HZ Dist"],
        state: zone,
        title: "Goldilocks Liquid Band",
        body: "Luminosity scales square-root-wise into comfortable orbital radius.",
        sum: zone,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-zodiac-ecliptic-motion",
    title: "Earth Orbit & Night Sky Shift",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Observing",
    equation: "\\Delta\\lambda_{day} \\approx 0.986^\\circ / \\text{day}",
    summary: "Rotate Earth around the Sun month by month to watch midnight constellations shift.",
    keyTakeaway: "Orion dominates winter midnights while Scorpius rises high on summer nights.",
    scene: "orbital_gravity",
    c1: ["Month of Year", 1, 12, 1, "mo", 1],
    c2: ["Hour Past Sunset", 1, 8, 1, "hr", 4],
    calc: (mo, hr) => {
      const eclipticLon = (mo - 1) * 30;
      const raHr = (mo * 2 + 6 + hr) % 24;
      const season =
        mo >= 3 && mo <= 5
          ? "Spring"
          : mo >= 6 && mo <= 8
            ? "Summer"
            : mo >= 9 && mo <= 11
              ? "Autumn"
              : "Winter";
      return {
        m: [
          ["Orbit Longitude", `${eclipticLon}`, "°"],
          ["Meridian RA", `${raHr}h`, "RA"],
          ["Night Shift", `${mo * 30}°`, "shift"],
          ["Sky Season", season, ""],
        ],
        r1: mo / 12,
        r2: hr / 8,
        ang: eclipticLon,
        curve: (x) => x,
        axes: ["Month", "Orbit °"],
        state: `Month ${mo} (${season} sky)`,
        title: "Annual Sidereal Drift",
        body: "Stars rise roughly 4 minutes earlier every evening as Earth advances ~1° per day.",
        sum: `${season} sky`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-voyager-outer-distances",
    title: "Solar System Scale & Probe Cruise",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Exploration",
    equation: "t_{trip} = \\frac{d_{km}}{v_{probe}}",
    summary:
      "Clock Voyager-speed spacecraft cruise times to Jupiter, Saturn, Neptune, and Oort edge.",
    keyTakeaway: "Outer planets lie vastly farther apart than the cramped inner rocky worlds.",
    scene: "orbital_gravity",
    c1: ["Target AU", 1.5, 40, 1, "AU", 9.5],
    c2: ["Probe Speed", 10, 45, 2, "km/s", 17],
    calc: (au, v) => {
      const yrs = ((au - 1) * 1.496e8) / (v * 3.154e7);
      return {
        m: [
          ["Cruise Time", Math.max(0.1, yrs).toFixed(1), "years"],
          ["Target Dist", au.toFixed(1), "AU"],
          ["Radio One-Way", (au * 8.3).toFixed(0), "min"],
          [
            "World Near",
            au < 3 ? "Mars/Belt" : au < 7 ? "Jupiter" : au < 12 ? "Saturn" : "Kuiper/Ice",
            "",
          ],
        ],
        r1: au / 40,
        r2: v / 45,
        curve: (x) => (1.5 + x * 38.5 - 1) / 39,
        axes: ["Target AU", "Flight Yrs"],
        state: `${Math.max(0.1, yrs).toFixed(1)} yr flight`,
        title: "Vast Outer Gaps",
        body: "Pluto at ~40 AU sits more than four times farther out than ringed Saturn.",
        sum: `${yrs.toFixed(1)}yr`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-solar-eclipse-shadows",
    title: "Earthshine & Lunar Eclipse Copper Glow",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Optics in Space",
    equation: "\\text{Red bend} > \\text{Blue scatter}",
    summary:
      "See why Earth atmosphere refracts sunset red light onto the eclipsed Moon instead of black darkness.",
    keyTakeaway: "Dusty atmospheres deepen blood-moon copper color via Rayleigh blue scattering.",
    scene: "stellar_cosmos",
    c1: ["Atmos Dust/Ash", 5, 100, 5, "%", 35],
    c2: ["Umbra Depth", 0.1, 1.0, 0.05, "center", 0.8],
    calc: (dust, depth) => {
      const redShare = Math.min(98, 55 + dust * 0.4);
      const bright = Math.max(2, (100 - dust * 0.7) * (1.2 - depth * 0.5));
      return {
        m: [
          ["Red/Copper %", redShare.toFixed(0), "%"],
          ["Glow Bright", bright.toFixed(0), "%"],
          ["Blue Scattered", (100 - redShare * 0.9).toFixed(0), "%"],
          ["Color Shade", dust > 65 ? "Dark Brick" : "Bright Copper", ""],
        ],
        r1: redShare / 100,
        r2: bright / 100,
        curve: (x) => 1 - x * 0.7,
        axes: ["Dust", "Brightness"],
        state: `${dust > 65 ? "Dark brick" : "Copper"} moon`,
        title: "Ring of All Sunsets",
        body: "Viewed from the Moon during totality, Earth appears encircled by a glowing red sunset ring.",
        sum: `Red=${redShare.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-binary-eclipsing-dip",
    title: "Exoplanet Transit Dimming Dip",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Exoplanets",
    equation: "\\Delta F = \\left(\\frac{R_p}{R_*}\\right)^2",
    summary:
      "Measure tiny starlight brightness dips when a giant Jupiter or small Earth crosses in front of its star.",
    keyTakeaway:
      "Transit depth measures planet-to-star radius ratio squared even when the planet is invisible.",
    scene: "stellar_cosmos",
    c1: ["Planet Radius", 1, 14, 0.5, "R_Earth", 11],
    c2: ["Star Radius", 0.4, 2.0, 0.1, "R_sun", 1.0],
    calc: (rpE, rs) => {
      const ratio = (rpE * 0.00915) / rs;
      const dipPct = ratio * ratio * 100;
      return {
        m: [
          ["Star Dimming", dipPct.toFixed(3), "%"],
          ["Radius Ratio", ratio.toFixed(3), "Rp/R*"],
          ["Depth (ppm)", (dipPct * 10000).toFixed(0), "ppm"],
          ["Class", rpE > 6 ? "Gas Giant" : rpE > 2 ? "Mini-Neptune" : "Rocky Earth", ""],
        ],
        r1: Math.min(1, dipPct / 3),
        r2: rpE / 14,
        curve: (x) => (Math.abs(x - 0.5) < 0.18 ? 1 - Math.min(0.6, dipPct * 0.25) : 1),
        axes: ["Transit Phase", "Star Flux"],
        state: `Dip = ${dipPct.toFixed(3)}%`,
        title: "Kepler Transit Photometry",
        body: "Earth-sized planets dim a Sun-like star by less than 0.01%—requiring space telescopes.",
        sum: `Dip=${dipPct.toFixed(3)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-ms-galaxy-types-hubble",
    title: "Galaxy Morphology & Star Formation",
    discipline: "Astronomy",
    level: "Middle School",
    subfield: "Galaxies",
    equation: "SFR \\propto M_{gas}^{1.4}",
    summary:
      "Dial cold hydrogen gas reserves to compare dusty blue spirals against red-gold gas-poor ellipticals.",
    keyTakeaway:
      "Spirals teem with cold gas fueling hot blue young stars; ellipticals hold older yellow/red stars.",
    scene: "stellar_cosmos",
    c1: ["Cold Gas Share", 2, 45, 2, "%", 22],
    c2: ["Disk Spin", 10, 100, 5, "%", 75],
    calc: (gas, spin) => {
      const sfr = Math.pow(gas / 10, 1.4) * 2.2;
      const type =
        spin < 35 && gas < 10 ? "Elliptical E" : spin > 60 ? "Spiral Sc" : "Lenticular S0";
      return {
        m: [
          ["Galaxy Class", type, ""],
          ["New Stars/yr", sfr.toFixed(1), "M_sun/yr"],
          ["Blue Young %", Math.min(80, gas * 1.7).toFixed(0), "%"],
          ["Arm Contrast", spin.toFixed(0), "%"],
        ],
        r1: gas / 45,
        r2: spin / 100,
        curve: (x) => Math.pow((2 + x * 43) / 10, 1.4) / 9,
        axes: ["Gas %", "Star Birth"],
        state: `${type} (${sfr.toFixed(1)}/yr)`,
        title: "Hubble Sequence Gas Supply",
        body: "Galaxy mergers often exhaust gas in bursts, leaving smooth spheroidal ellipticals.",
        sum: `${type}`,
      };
    },
  }),

  // ── MATRIC / HIGH SCHOOL (10) ────────────────────────────────────────────────
  buildScaleSpec({
    id: "astro-hs-kepler-3rd-binary",
    title: "Kepler Third Law & Stellar Mass",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Orbital Mechanics",
    equation: "M_1 + M_2 = \\frac{a^3}{P^2}",
    summary:
      "Weigh distant binary star pairs directly from orbital separation AU and period in years.",
    keyTakeaway:
      "Newton form of Kepler Third Law turns orbital dance into our sharpest stellar scale.",
    scene: "orbital_gravity",
    c1: ["Separation a", 0.5, 10, 0.25, "AU", 4.0],
    c2: ["Period P", 0.5, 20, 0.25, "yr", 5.0],
    calc: (a, P) => {
      const mTot = Math.pow(a, 3) / (P * P);
      return {
        m: [
          ["Total Mass", mTot.toFixed(2), "M_sun"],
          ["a^3 Value", Math.pow(a, 3).toFixed(1), "AU³"],
          ["P^2 Value", (P * P).toFixed(1), "yr²"],
          ["Orb Speed", ((2 * Math.PI * a * 4.74) / P).toFixed(1), "km/s"],
        ],
        r1: Math.min(1, mTot / 15),
        r2: a / 10,
        curve: (x) => Math.min(1, Math.pow(0.5 + x * 9.5, 3) / (P * P) / 15),
        axes: ["Sep AU", "Mass"],
        state: `M_tot = ${mTot.toFixed(2)} M_sun`,
        title: "Weighing Stars via Orbits",
        body: "Tight fast orbits betray massive stars pulling hard on their partners.",
        sum: `M=${mTot.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-stellar-parallax-pc",
    title: "Trigonometric Parallax Distance",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Cosmic Distance",
    equation: "d_{pc} = \\frac{1}{p_{arcsec}}",
    summary:
      "Measure tiny annual sky wobble across Earth orbit baseline to lock nearby star distances.",
    keyTakeaway: "Smaller parallax angles belong to more distant stars.",
    scene: "orbital_gravity",
    c1: ["Parallax p", 0.02, 0.8, 0.02, "arcsec", 0.24],
    c2: ["Baseline AU", 1, 2, 0.5, "AU", 1],
    calc: (p, base) => {
      const pc = base / p;
      const ly = pc * 3.2616;
      return {
        m: [
          ["Distance pc", pc.toFixed(2), "pc"],
          ["Light-Years", ly.toFixed(1), "ly"],
          ["Angle p", p.toFixed(2), '"'],
          ["Gaia Measurable", pc < 10000 ? "Yes" : "Limit", ""],
        ],
        r1: Math.min(1, ly / 180),
        r2: p / 0.8,
        curve: (x) => Math.min(1, 1 / (0.02 + x * 0.78) / 50),
        axes: ["Parallax p", "Dist pc"],
        state: `d=${pc.toFixed(1)} pc (${ly.toFixed(1)} ly)`,
        title: "Geometric Distance Anchor",
        body: "Space missions like Gaia boost parallax precision to map across our Milky Way.",
        sum: `${pc.toFixed(1)}pc`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-inverse-square-magnitude",
    title: "Apparent vs Absolute Brightness",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Photometry",
    equation: "m - M = 5\\log_{10}(d_{pc} / 10)",
    summary:
      "Move a standard 100-W-equivalent star farther out to watch flux drop and magnitude rise.",
    keyTakeaway: "In stellar magnitude scales, larger numbers mean fainter stars.",
    scene: "stellar_cosmos",
    c1: ["Distance d", 2, 500, 10, "pc", 40],
    c2: ["Absolute M", -2, 8, 0.5, "mag", 4.8],
    calc: (d, M) => {
      const m = M + 5 * Math.log10(d / 10);
      const flux = Math.pow(10 / d, 2);
      return {
        m: [
          ["Apparent m", m.toFixed(2), "mag"],
          ["Rel Flux (10pc)", flux.toFixed(3), "x"],
          ["Dist Modulus", (m - M).toFixed(2), "mag"],
          ["Naked Eye?", m <= 6.0 ? "Visible" : "Scope Needed", ""],
        ],
        r1: Math.min(1, (m + 2) / 18),
        r2: Math.min(1, flux),
        curve: (x) => Math.min(1, Math.pow(10 / (2 + x * 100), 2)),
        axes: ["Dist pc", "Flux"],
        state: `m = ${m.toFixed(2)} mag`,
        title: "Distance Modulus Ladder",
        body: "Comparing true absolute M against measured apparent m yields distance immediately.",
        sum: `m=${m.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-escape-velocity-planet",
    title: "Planetary Escape Speed & Atmosphere Retention",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Astrodynamics",
    equation: "v_{esc} = \\sqrt{\\frac{2GM}{R}}",
    summary:
      "Test whether lightweight hydrogen or heavy nitrogen gas thermal speeds exceed escape speed.",
    keyTakeaway: "Small warm worlds leak light hydrogen while retaining heavy nitrogen or CO2.",
    scene: "orbital_gravity",
    c1: ["World Mass", 0.05, 5.0, 0.05, "M_E", 1.0],
    c2: ["World Radius", 0.3, 2.5, 0.05, "R_E", 1.0],
    calc: (m, r) => {
      const vEsc = 11.19 * Math.sqrt(m / r);
      const holdH2 = vEsc > 16;
      const holdN2 = vEsc > 4.2;
      return {
        m: [
          ["Escape Speed", vEsc.toFixed(2), "km/s"],
          ["Circular LEO", (vEsc / 1.414).toFixed(2), "km/s"],
          ["H2 Retained?", holdH2 ? "Yes" : "Escapes", ""],
          ["N2 Retained?", holdN2 ? "Yes" : "Escapes", ""],
        ],
        r1: Math.min(1, vEsc / 25),
        r2: m / 5,
        curve: (x) => Math.min(1, (11.19 * Math.sqrt((0.05 + x * 4.95) / r)) / 25),
        axes: ["Mass", "v_esc"],
        state: `v_esc = ${vEsc.toFixed(2)} km/s`,
        title: "Jeans Atmospheric Escape",
        body: "Moon lacks air because thermal gas speeds easily top its tiny 2.4 km/s escape gate.",
        sum: `v=${vEsc.toFixed(1)}km/s`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-doppler-redshift-galaxy",
    title: "Cosmological Doppler Redshift",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Spectroscopy",
    equation: "z = \\frac{\\lambda_{obs} - \\lambda_0}{\\lambda_0} \\approx \\frac{v}{c}",
    summary:
      "Shift the 656.3 nm Hydrogen-alpha absorption line toward red to measure receding velocity.",
    keyTakeaway: "Distant galaxies show systematic redshift proportional to recessional velocity.",
    scene: "stellar_cosmos",
    c1: ["Galaxy Speed", -3000, 30000, 500, "km/s", 9000],
    c2: ["Rest Lambda", 486, 656, 5, "nm", 656],
    calc: (v, lam0) => {
      const z = v / 299792;
      const obs = lam0 * (1 + z);
      const distMpc = Math.max(0, v / 70);
      return {
        m: [
          ["Observed Wave", obs.toFixed(1), "nm"],
          ["Redshift z", z.toFixed(4), ""],
          ["Hubble Dist", distMpc.toFixed(0), "Mpc"],
          ["Shift", v > 0 ? "Redshifted" : "Blueshifted", ""],
        ],
        r1: (v + 3000) / 33000,
        r2: obs / 750,
        curve: (x) => x,
        axes: ["Velocity", "Shift z"],
        state: `${obs.toFixed(1)} nm (z=${z.toFixed(3)})`,
        title: "Spectral Barcode Motion",
        body: "Andromeda approaches us (blueshift), while distant clusters recede via Hubble expansion.",
        sum: `z=${z.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-hr-diagram-main-seq",
    title: "Main-Sequence Mass-Luminosity Law",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Stellar Physics",
    equation: "L \\propto M^{3.5},\\;t_{MS} \\propto M^{-2.5}",
    summary:
      "Explore why massive O-stars shine tens of thousands times brighter yet burn out in mere millions of years.",
    keyTakeaway: "High-mass stars burn nuclear fuel wastefully fast, dying young in supernovae.",
    scene: "stellar_cosmos",
    c1: ["Star Mass", 0.2, 20.0, 0.2, "M_sun", 2.0],
    c2: ["Core He Fraction", 0, 95, 5, "%", 35],
    calc: (M) => {
      const L = Math.pow(M, 3.5);
      const lifeGyr = 10 * Math.pow(M, -2.5);
      const lifeLabel =
        lifeGyr < 0.05 ? (lifeGyr * 1000).toFixed(1) + " Myr" : lifeGyr.toFixed(2) + " Gyr";
      return {
        m: [
          ["Luminosity", L > 1000 ? (L / 1000).toFixed(1) + "k" : L.toFixed(2), "L_sun"],
          ["MS Lifetime", lifeLabel, ""],
          ["End Fate", M > 8 ? "Supernova/NS" : "White Dwarf", ""],
          ["Core Temp", (15 * Math.pow(M, 0.5)).toFixed(0), "MK"],
        ],
        r1: Math.min(1, Math.log10(L + 1) / 5),
        r2: Math.min(1, M / 20),
        curve: (x) => Math.pow(x, 3.5),
        axes: ["Mass", "Luminosity"],
        state: `L=${L.toFixed(1)} L_sun, t=${lifeLabel}`,
        title: "Steep Mass-Luminosity Power",
        body: "Tiny red dwarfs sip fuel slowly enough to outlive the present age of the universe.",
        sum: `t=${lifeLabel}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-solar-e-mc2-fusion",
    title: "Proton-Proton Mass Deficit Fusion",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Nuclear Astro",
    equation: "E = \\Delta m \\cdot c^2",
    summary:
      "Convert 0.7% fused core hydrogen mass into steady radiant luminosity sustaining the Sun.",
    keyTakeaway:
      "Four protons weigh 0.7% more than one Helium-4 nucleus—powering stars for billions of years.",
    scene: "stellar_cosmos",
    c1: ["Fused H/sec", 100, 1000, 25, "Mt/s", 600],
    c2: ["Efficiency %", 0.5, 0.9, 0.05, "%", 0.7],
    calc: (mtH, eff) => {
      const dmKg = mtH * 1e9 * (eff / 100);
      const powerW = dmKg * 9e16;
      return {
        m: [
          ["Mass Lost dm", (dmKg / 1e9).toFixed(2), "Mt/s"],
          ["Luminosity", (powerW / 1e26).toFixed(2) + "e26", "W"],
          ["vs Sun Lum", (powerW / 3.83e26).toFixed(2), "L_sun"],
          ["He4 Formed", (mtH * (1 - eff / 100)).toFixed(0), "Mt/s"],
        ],
        r1: Math.min(1, powerW / 7e26),
        r2: eff / 0.9,
        curve: (x) => x,
        axes: ["Fused Mass", "Power"],
        state: `L=${(powerW / 3.83e26).toFixed(2)} L_sun`,
        title: "Einstein Mass-Energy Furnace",
        body: "The Sun sheds over 4 million tons of pure mass every second into starlight.",
        sum: `L=${(powerW / 3.83e26).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-radioactive-meteorite-age",
    title: "Meteorite Uranium-Lead Chronometer",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Cosmochemistry",
    equation: "N(t) = N_0 (1/2)^{t / t_{1/2}}",
    summary:
      "Measure parent-to-daughter isotope ratios in chondrite meteorites to date the 4.56 Gyr Solar System.",
    keyTakeaway:
      "Exponential radioisotope clocks date rock solidification accurately to millions of years.",
    scene: "stellar_cosmos",
    c1: ["Age Elapsed", 0.5, 6.0, 0.1, "Gyr", 4.56],
    c2: ["Half-Life t1/2", 0.7, 4.5, 0.1, "Gyr", 4.47],
    calc: (age, hl) => {
      const parentPct = Math.pow(0.5, age / hl) * 100;
      const daughterPct = 100 - parentPct;
      return {
        m: [
          ["Parent Left", parentPct.toFixed(1), "%"],
          ["Daughter Lead", daughterPct.toFixed(1), "%"],
          ["Half-Lives", (age / hl).toFixed(2), "cycles"],
          ["D / P Ratio", (daughterPct / parentPct).toFixed(2), ""],
        ],
        r1: parentPct / 100,
        r2: daughterPct / 100,
        curve: (x) => Math.pow(0.5, (x * 6) / hl),
        axes: ["Gyr", "Parent %"],
        state: `${parentPct.toFixed(1)}% Parent left`,
        title: "Isotopic Radiometric Clock",
        body: "Comparing multiple decay chains cross-checks against lead leakage.",
        sum: `D/P=${(daughterPct / parentPct).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-geo-orbit-altitude",
    title: "Geostationary Satellite Altitude Lock",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Spacecraft",
    equation: "T = 2\\pi\\sqrt{\\frac{(R_E + h)^3}{GM_E}} = 24\\text{ hr}",
    summary:
      "Dial satellite orbital altitude to match Earth 23.93-hour sidereal spin for fixed sky dishes.",
    keyTakeaway: "At 35,786 km above the equator, orbital period matches Earth rotation cleanly.",
    scene: "orbital_gravity",
    c1: ["Altitude h", 400, 42000, 500, "km", 35800],
    c2: ["Payload Mass", 500, 5000, 250, "kg", 2000],
    calc: (h) => {
      const rKm = 6371 + h;
      const tHr = (2 * Math.PI * Math.sqrt(Math.pow(rKm * 1000, 3) / 3.986e14)) / 3600;
      const vKmS = Math.sqrt(3.986e5 / rKm);
      return {
        m: [
          ["Orbit Period", tHr.toFixed(2), "hr"],
          ["Orbit Speed", vKmS.toFixed(2), "km/s"],
          ["Signal Ping", ((2 * h) / 300).toFixed(0), "ms RTT"],
          [
            "Lock Status",
            Math.abs(tHr - 23.93) < 0.4
              ? "GEOSTATIONARY!"
              : tHr < 23.93
                ? "Overtakes Spin"
                : "Lags Spin",
            "",
          ],
        ],
        r1: Math.min(1, tHr / 30),
        r2: h / 42000,
        curve: (x) =>
          Math.min(
            1,
            (2 * Math.PI * Math.sqrt(Math.pow((6371 + x * 42000) * 1000, 3) / 3.986e14)) /
              (3600 * 30),
          ),
        axes: ["Alt km", "Period hr"],
        state: `T = ${tHr.toFixed(2)} hr`,
        title: "Synchronous Clarke Belt",
        body: "Notice orbit period depends entirely on radius—not satellite payload mass.",
        sum: `T=${tHr.toFixed(2)}h`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-hs-milkyway-rotation-curve",
    title: "Flat Galaxy Rotation & Dark Matter",
    discipline: "Astronomy",
    level: "Matric / High School",
    subfield: "Galactic Dynamics",
    equation: "v(r) = \\sqrt{\\frac{G(M_{lum} + M_{DM})}{r}}",
    summary:
      "Compare falling Keplerian disk expectations against flat outer velocities revealing dark matter halos.",
    keyTakeaway:
      "Outer galaxy stars orbit far too fast unless an unseen extended mass halo binds them.",
    scene: "orbital_gravity",
    c1: ["Galactic Radius", 2, 30, 1, "kpc", 15],
    c2: ["Dark Halo Share", 0, 100, 5, "%", 85],
    calc: (r, dm) => {
      const vKep = 240 * Math.sqrt(4 / Math.max(4, r));
      const vFlat = 225;
      const vObs = vKep + (dm / 100) * (vFlat - vKep);
      return {
        m: [
          ["Observed Speed", vObs.toFixed(0), "km/s"],
          ["Kepler Expected", vKep.toFixed(0), "km/s"],
          ["Missing Pull", (vObs - vKep).toFixed(0), "km/s"],
          ["Dark Halo", dm > 50 ? "Dominant" : "Minor", ""],
        ],
        r1: vObs / 260,
        r2: vKep / 260,
        curve: (x) => {
          const rad = 2 + x * 28;
          const vk = 240 * Math.sqrt(4 / Math.max(4, rad));
          return (vk + (dm / 100) * (225 - vk)) / 260;
        },
        axes: ["Radius kpc", "v (km/s)"],
        state: `v=${vObs.toFixed(0)} vs Kep ${vKep.toFixed(0)}`,
        title: "Vera Rubin Halo Signature",
        body: "Without dark matter, outer spiral arms would fling outward into intergalactic space.",
        sum: `v=${vObs.toFixed(0)}`,
      };
    },
  }),
];
