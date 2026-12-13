import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Apparent Retrograde Motion of Mars
export function RetrogradeMotionEpicyclesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["retrograde-motion-epicycles"];
  const [day, setDay] = useState(180);

  const thetaE = (day / 365.25) * 2 * Math.PI;
  const thetaM = (day / 687) * 2 * Math.PI;
  const ex = Math.cos(thetaE);
  const ey = Math.sin(thetaE);
  const mx = 1.52 * Math.cos(thetaM);
  const my = 1.52 * Math.sin(thetaM);
  const losDeg = (Math.atan2(my - ey, mx - ex) * 180) / Math.PI;
  const relAng = Math.abs(
    ((((thetaE - thetaM) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI,
  );
  const isRetro = relAng < 0.45;

  const metrics: MetricSnapshot[] = [
    { label: "Elapsed Days", value: `${day}`, unit: "days" },
    { label: "Sky Sightline Angle", value: `${losDeg.toFixed(1)}°`, unit: "against stars" },
    { label: "Orbital Speed", value: "29.8 vs 24.1", unit: "km/s (Earth faster)" },
    {
      label: "Apparent Motion",
      value: isRetro ? "RETROGRADE (Westward)" : "Prograde (Eastward)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setDay(180)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Earth overtaking Mars causing apparent retrograde loop"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Day {day} ·{" "}
              {isRetro ? "RETROGRADE LOOP (Earth Overtakes Mars!)" : "Prograde Eastward Drift"} ·
              Sightline {losDeg.toFixed(1)}°
            </text>
            <circle cx="290" cy="144" r="14" fill="#F59E0B" />
            <circle
              cx="290"
              cy="144"
              r="52"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle
              cx="290"
              cy="144"
              r="82"
              fill="none"
              stroke="#F43F5E"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line
              x1={290 + ex * 52}
              y1={144 + ey * 52}
              x2={290 + mx * 54}
              y2={144 + my * 54}
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx={290 + ex * 52} cy={144 + ey * 52} r="7" fill="#38BDF8" />
            <circle cx={290 + mx * 54} cy={144 + my * 54} r="6" fill="#F43F5E" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Copernican Explanation: Inner Earth laps outer Mars every 780 days</span>
          <span>No epicycles needed!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Orbital Timeline"
          valueDisplay={`Day ${day}`}
          min={0}
          max={760}
          step={10}
          value={day}
          onChange={setDay}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        isRetro ? "Earth Overtaking Mars Reverses Sky Track" : "Normal Prograde Motion"
      }
      dynamicInsightBody="Just like passing a slower car on a highway makes it appear to drift backward against distant mountains, Earth lapping Mars reverses Mars's sky longitude near opposition."
      observationSummary={`Day=${day} -> LOS=${losDeg.toFixed(1)}°, ${isRetro ? "Retrograde" : "Prograde"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Solar Cycle, Sunspots & Coronal Mass Ejections
export function SolarFlaresSunspotCycleSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["solar-flares-sunspot-cycle"];
  const [cycleYear, setCycleYear] = useState(5.5);

  const activity = Math.sin((cycleYear / 11) * Math.PI);
  const sunspotNum = Math.round(12 + 165 * Math.pow(activity, 1.4));
  const cmeRisk = sunspotNum > 110 ? "SEVERE (G4 Aurora)" : sunspotNum > 55 ? "MODERATE" : "QUIET";

  const metrics: MetricSnapshot[] = [
    { label: "11-Year Cycle Year", value: `${cycleYear.toFixed(1)}`, unit: "/ 11.0 yr" },
    { label: "Sunspot Count", value: `${sunspotNum}`, unit: "spots" },
    { label: "Storm / Aurora Risk", value: cmeRisk, unit: undefined },
    { label: "Sunspot Core Temp", value: "3,800", unit: "K (vs 5,800 K photosphere)" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setCycleYear(5.5)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Solar magnetic sunspots and flare loop"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Year {cycleYear.toFixed(1)} of 11-Year Cycle · {sunspotNum} Sunspots · Storm Risk:{" "}
              {cmeRisk}
            </text>
            <circle cx="290" cy="146" r="88" fill="#F59E0B" fillOpacity="0.88" />
            {Array.from({ length: Math.min(18, Math.max(1, Math.round(sunspotNum / 10))) }).map(
              (_, i) => (
                <circle
                  key={i}
                  cx={230 + (i % 6) * 24}
                  cy={112 + Math.floor(i / 6) * 28}
                  r="5"
                  fill="#1E1B4B"
                />
              ),
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Magnetic knots suppress convection → cooler darker ~3,800 K umbra</span>
          <span>Reconnection launches X-ray flares &amp; CMEs</span>
        </div>
      }
      controls={
        <RangeControl
          label="11-Year Solar Cycle Phase"
          valueDisplay={`Year ${cycleYear.toFixed(1)}`}
          min={0}
          max={11}
          step={0.5}
          value={cycleYear}
          onChange={setCycleYear}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Tangled Magnetic Flux Drives Space Weather"
      dynamicInsightBody={`At solar cycle year ${cycleYear.toFixed(1)}, intense differential-rotation magnetic loops create ${sunspotNum} sunspots and ${cmeRisk.toLowerCase()} geomagnetic storm alerts.`}
      observationSummary={`Year=${cycleYear} -> Sunspots=${sunspotNum} (${cmeRisk})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Stellar Parallax & the Parsec Ruler
export function ParallaxDistanceParsecSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["parallax-distance-parsec"];
  const [parallaxArcsec, setParallaxArcsec] = useState(0.5);

  const distPc = 1 / parallaxArcsec;
  const distLy = distPc * 3.26156;

  const metrics: MetricSnapshot[] = [
    { label: "Parallax Angle (p)", value: `${parallaxArcsec.toFixed(2)}″`, unit: "arcseconds" },
    { label: "Distance (d = 1/p)", value: `${distPc.toFixed(2)}`, unit: "parsecs (pc)" },
    { label: "Distance in Light-Years", value: `${distLy.toFixed(2)}`, unit: "ly" },
    { label: "Baseline", value: "1.0 AU", unit: "Earth Sun-Orbit" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setParallaxArcsec(0.5)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Triangulation of nearby star via 6-month parallax baseline"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              p = {parallaxArcsec.toFixed(2)}″ → d = 1 / {parallaxArcsec.toFixed(2)} ={" "}
              {distPc.toFixed(2)} pc ({distLy.toFixed(2)} ly)
            </text>
            <circle cx="96" cy="86" r="9" fill="#38BDF8" />
            <circle cx="96" cy="204" r="9" fill="#38BDF8" />
            <circle cx="96" cy="145" r="14" fill="#F59E0B" />
            <line x1="96" y1="86" x2="96" y2="204" stroke="#64748B" strokeWidth="2" />
            {/* Nearby star positioned closer for larger parallax */}
            <circle cx={490 - parallaxArcsec * 250} cy="145" r="8" fill="#10B981" />
            <line
              x1="96"
              y1="86"
              x2={490 - parallaxArcsec * 250}
              y2="145"
              stroke="#10B981"
              strokeWidth="1.8"
            />
            <line
              x1="96"
              y1="204"
              x2={490 - parallaxArcsec * 250}
              y2="145"
              stroke="#10B981"
              strokeWidth="1.8"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Definition: 1 parsec = distance yielding p = 1.00 arcsecond</span>
          <span>1 pc ≈ 3.26 light-years ≈ 206,265 AU</span>
        </div>
      }
      controls={
        <RangeControl
          label="Measured Parallax Angle (p)"
          valueDisplay={`${parallaxArcsec.toFixed(2)}″`}
          min={0.05}
          max={1.0}
          step={0.05}
          value={parallaxArcsec}
          onChange={setParallaxArcsec}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Smaller Shift Means Farther Star"
      dynamicInsightBody={`Measuring a ${parallaxArcsec.toFixed(2)}″ half-year wobble across Earth's 2 AU baseline places the star at ${distPc.toFixed(2)} parsecs (${distLy.toFixed(2)} light-years).`}
      observationSummary={`p=${parallaxArcsec} arcsec -> d=${distPc.toFixed(2)}pc (${distLy.toFixed(2)}ly)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Eclipsing Binary Star Light Curves
export function BinaryStarLightCurvesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["binary-star-light-curves"];
  const [phase, setPhase] = useState(0.5);

  const dipPrimary = Math.exp(-Math.pow((phase - 0.5) / 0.08, 2)) * 42;
  const dipSecondary =
    Math.exp(-Math.pow((phase - 0.15) / 0.08, 2)) * 18 +
    Math.exp(-Math.pow((phase - 0.85) / 0.08, 2)) * 18;
  const fluxPct = Math.max(40, 100 - dipPrimary - dipSecondary);

  const metrics: MetricSnapshot[] = [
    { label: "Orbital Phase", value: `${phase.toFixed(2)}`, unit: "cycles" },
    { label: "Observed Flux", value: `${fluxPct.toFixed(1)}%`, unit: "normal = 100%" },
    { label: "Primary Eclipse Dip", value: "−42%", unit: "Cooler star in front" },
    { label: "Secondary Dip", value: "−18%", unit: "Hot star eclipses cool" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPhase(0.5)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Eclipsing binary light curve with primary and secondary dips"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Eclipsing Binary Flux = {fluxPct.toFixed(1)}% · Primary Dip When Cool Companion Blocks
              Hot Primary
            </text>
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={Array.from({ length: 101 })
                .map((_, i) => {
                  const ph = i / 100;
                  const d1 = Math.exp(-Math.pow((ph - 0.5) / 0.08, 2)) * 42;
                  const d2 =
                    Math.exp(-Math.pow((ph - 0.15) / 0.08, 2)) * 18 +
                    Math.exp(-Math.pow((ph - 0.85) / 0.08, 2)) * 18;
                  return `${50 + ph * 480},${78 + (d1 + d2) * 2.5}`;
                })
                .join(" ")}
            />
            <circle cx={50 + phase * 480} cy={78 + (100 - fluxPct) * 2.5} r="6" fill="#F59E0B" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Primary dip depth gauges star surface temperature ratio</span>
          <span>Period + Doppler shift directly yield both star masses</span>
        </div>
      }
      controls={
        <RangeControl
          label="Orbital Phase"
          valueDisplay={phase.toFixed(2)}
          min={0}
          max={1}
          step={0.02}
          value={phase}
          onChange={setPhase}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Deeper Dip Occurs When Hot Star Is Blocked"
      dynamicInsightBody="Even though both stars block equal geometric area during aligned eclipses, hiding the hotter brighter primary drops total observed brightness dramatically deeper."
      observationSummary={`Phase=${phase} -> Flux=${fluxPct.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Planetary Rings & the Roche Tidal Limit
export function PlanetaryRingsRocheLimitSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["planetary-rings-roche-limit"];
  const [orbitR, setOrbitR] = useState(2.1);

  const rocheLimit = 2.44;
  const shredded = orbitR < rocheLimit;

  const metrics: MetricSnapshot[] = [
    { label: "Orbit Distance", value: `${orbitR.toFixed(2)}`, unit: "R_planet" },
    { label: "Roche Limit", value: `${rocheLimit.toFixed(2)}`, unit: "R_planet" },
    { label: "Body Fate", value: shredded ? "TORN INTO RINGS" : "INTACT MOON", unit: undefined },
    {
      label: "Tidal Force vs Gravity",
      value: shredded ? "Tidal > Self-Gravity" : "Gravity Wins",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setOrbitR(2.1)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Roche limit ring disruption zone around ringed planet"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Orbit = {orbitR.toFixed(2)} R_p vs Roche Limit = {rocheLimit} R_p →{" "}
              {shredded ? "SHREDDED RING SYSTEM" : "STABLE SPHERICAL MOON"}
            </text>
            <circle cx="290" cy="144" r="34" fill="#F59E0B" />
            <circle
              cx="290"
              cy="144"
              r="82"
              fill="none"
              stroke="#F43F5E"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            {shredded ? (
              <circle
                cx="290"
                cy="144"
                r={orbitR * 34}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="7"
                strokeDasharray="4 3"
              />
            ) : (
              <circle cx={290 + orbitR * 34} cy="144" r="10" fill="#CBD5E1" />
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Fluid Roche Limit d_R ≈ 2.44 R_p (ρ_p / ρ_m)^(1/3)</span>
          <span>Saturn’s bright rings sit squarely inside its Roche zone</span>
        </div>
      }
      controls={
        <RangeControl
          label="Orbital Radius (R_planet)"
          valueDisplay={`${orbitR.toFixed(2)} R_p`}
          min={1.3}
          max={3.6}
          step={0.1}
          value={orbitR}
          onChange={setOrbitR}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        shredded ? "Tidal Stretching Prevents Moon Accretion" : "Self-Gravity Holds Moon Spherical"
      }
      dynamicInsightBody={
        shredded
          ? `Inside ${rocheLimit} R_p, the planet pulls much harder on the near side of an icy satellite than its center—shattering it into rings.`
          : `Beyond ${rocheLimit} R_p, the moon's own mutual gravity binds rubble into an intact spherical body.`
      }
      observationSummary={`Orbit=${orbitR}Rp -> ${shredded ? "Rings" : "Intact Moon"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Planetary Escape Speed & Atmospheric Retention
export function EscapeSpeedAtmosphereSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["escape-speed-atmosphere"];
  const [body, setBody] = useState<"moon" | "mars" | "earth" | "jupiter">("mars");

  const BODIES = {
    moon: { vEsc: 2.38, retain: "Airless (H₂, N₂, O₂, CO₂ all escape)" },
    mars: { vEsc: 5.03, retain: "Thin CO₂ Retained; H₂/He & Water Escaped" },
    earth: { vEsc: 11.19, retain: "N₂, O₂, H₂O Retained; H₂/He Escape" },
    jupiter: { vEsc: 59.5, retain: "All Gases Including H₂ & He Retained" },
  };
  const info = BODIES[body];

  const metrics: MetricSnapshot[] = [
    { label: "Body", value: body.toUpperCase(), unit: undefined },
    { label: "Escape Velocity (v_esc)", value: `${info.vEsc}`, unit: "km/s" },
    { label: "Criterion (Jeans)", value: "Retain if v_esc > 6 v_rms", unit: undefined },
    { label: "Atmosphere Outcome", value: info.retain, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setBody("mars")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Planetary escape speed versus gas molecule speed"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {body.toUpperCase()} · v_esc = {info.vEsc} km/s · {info.retain}
            </text>
            <rect
              x="64"
              y="108"
              width={Math.min(440, info.vEsc * 7.2)}
              height="36"
              rx="6"
              fill="#38BDF8"
            />
            <text x="64" y="96" className="fill-sky-300 text-[12px] font-mono font-semibold">
              Escape Speed = {info.vEsc} km/s
            </text>
            <line
              x1={64 + 6 * 1.9 * 7.2}
              y1="168"
              x2={64 + 6 * 1.9 * 7.2}
              y2="220"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <text x={72 + 6 * 1.9 * 7.2} y="198" className="fill-amber-300 text-[11px] font-mono">
              6 × v_rms(H₂) threshold (~11.4 km/s)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Light molecules (H₂, He) zip faster at equal temperature</span>
          <span>v_esc = √(2GM / R)</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Select World"
          value={body}
          onChange={setBody}
          options={[
            { id: "moon", label: "Moon (2.38 km/s)" },
            { id: "mars", label: "Mars (5.03 km/s)" },
            { id: "earth", label: "Earth (11.2 km/s)" },
            { id: "jupiter", label: "Jupiter (59.5 km/s)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Why Mars Lost Water While Jupiter Kept Hydrogen"
      dynamicInsightBody={`Lightweight H₂ molecules move fast enough to leak off ${body === "jupiter" ? "Earth and Mars, yet Jupiter (59.5 km/s) traps every gas." : `${body} over geological time.`}`}
      observationSummary={`${body} (v_esc=${info.vEsc} km/s) -> ${info.retain}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Asteroid Belt & Jupiter Kirkwood Gaps
export function AsteroidsKirkwoodGapsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["asteroids-kirkwood-gaps"];
  const [jupiterKick, setJupiterKick] = useState(75);

  const gaps = [
    { ratio: "3:1", au: 2.5, x: 185 },
    { ratio: "5:2", au: 2.82, x: 295 },
    { ratio: "7:3", au: 2.95, x: 350 },
    { ratio: "2:1", au: 3.28, x: 470 },
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Main Belt Range", value: "2.1 – 3.3", unit: "AU" },
    { label: "Jupiter Orbit", value: "5.20", unit: "AU (11.86 yr)" },
    { label: "Major Gap Ratios", value: "3:1, 5:2, 2:1", unit: "Resonances" },
    {
      label: "Eccentricity Kick",
      value: jupiterKick > 40 ? "Ejected / Scattered" : "Weak Perturbation",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setJupiterKick(75)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Asteroid belt population histogram showing Kirkwood gaps"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Asteroid Semi-Major Axis Distribution (2.0–3.5 AU) · Kirkwood Resonance Gaps
            </text>
            {Array.from({ length: 42 }).map((_, i) => {
              const x = 58 + i * 11.2;
              const inGap = gaps.some((g) => Math.abs(x - g.x) < 11);
              const h = inGap ? Math.max(6, 95 - jupiterKick) : 95 + ((i * 19) % 40);
              return (
                <rect
                  key={i}
                  x={x}
                  y={220 - h}
                  width="8"
                  height={h}
                  fill={inGap ? "#F43F5E" : "#38BDF8"}
                  rx="2"
                />
              );
            })}
            {gaps.map((g) => (
              <text
                key={g.ratio}
                x={g.x}
                y="242"
                textAnchor="middle"
                className="fill-rose-300 text-[10px] font-mono"
              >
                {g.ratio}
              </text>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>3:1 Gap at 2.50 AU: 3 asteroid orbits = 1 Jupiter orbit</span>
          <span>Repeated periodic tugs fling gap asteroids toward Mars &amp; Earth!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Jupiter Tidal Resonance Strength"
          valueDisplay={`${jupiterKick}%`}
          min={0}
          max={100}
          step={5}
          value={jupiterKick}
          onChange={setJupiterKick}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Gravitational Resonances Carve Empty Lanes Like Playground Swings"
      dynamicInsightBody="Pushing an asteroid at the exact same orbital spot every 2 or 3 revolutions pumps its eccentricity until Mars or Earth scatters it out of the belt."
      observationSummary={`Resonance=${jupiterKick}% -> 3:1, 5:2, 2:1 gaps carved`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. Stellar Magnitudes & Inverse-Square Flux Scale
export function StellarMagnitudesFluxSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["stellar-magnitudes-flux"];
  const [m1, setM1] = useState(1.0);
  const [m2, setM2] = useState(6.0);

  const deltaM = m2 - m1;
  const fluxRatio = Math.pow(10, 0.4 * deltaM);

  const metrics: MetricSnapshot[] = [
    { label: "Star A Magnitude (m₁)", value: `${m1.toFixed(1)}`, unit: undefined },
    { label: "Star B Magnitude (m₂)", value: `${m2.toFixed(1)}`, unit: undefined },
    { label: "Δm = m₂ − m₁", value: `${deltaM.toFixed(1)}`, unit: "mag" },
    { label: "Brightness Ratio (F₁/F₂)", value: `${fluxRatio.toFixed(1)}×`, unit: "100^(Δm/5)" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setM1(1.0);
        setM2(6.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Pogson stellar magnitude brightness scale"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Pogson Rule: Δm = 5 → Exact 100× Flux · Star A is {fluxRatio.toFixed(1)}× brighter
              than Star B
            </text>
            <circle cx="170" cy="144" r={Math.max(8, Math.min(62, 34 - m1 * 3.5))} fill="#F59E0B" />
            <text
              x="170"
              y="226"
              textAnchor="middle"
              className="fill-amber-300 text-[12px] font-mono"
            >
              Star A (m = {m1.toFixed(1)})
            </text>
            <circle cx="410" cy="144" r={Math.max(5, Math.min(62, 34 - m2 * 3.5))} fill="#38BDF8" />
            <text
              x="410"
              y="226"
              textAnchor="middle"
              className="fill-sky-300 text-[12px] font-mono"
            >
              Star B (m = {m2.toFixed(1)})
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Lower / negative magnitude = BRIGHTER star (Sun ≈ −26.7, Sirius ≈ −1.46)</span>
          <span>1 mag step ≈ 2.512× brightness</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Star A Magnitude (m₁)"
            valueDisplay={m1.toFixed(1)}
            min={-2}
            max={8}
            step={0.5}
            value={m1}
            onChange={setM1}
          />
          <RangeControl
            label="Star B Magnitude (m₂)"
            valueDisplay={m2.toFixed(1)}
            min={0}
            max={10}
            step={0.5}
            value={m2}
            onChange={setM2}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Logarithmic Eye Response Explains the Backward Magnitude Scale"
      dynamicInsightBody={`A ${deltaM.toFixed(1)}-magnitude difference corresponds to a ${fluxRatio.toFixed(1)}× photon flux ratio because human vision perceives brightness logarithmically.`}
      observationSummary={`m1=${m1}, m2=${m2} -> Flux ratio=${fluxRatio.toFixed(1)}x`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. OBAFGKM Spectral Classes & Wien Color Temperature
export function SpectralClassesObafgkmSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["spectral-classes-obafgkm"];
  const [cls, setCls] = useState<"O" | "B" | "A" | "F" | "G" | "K" | "M">("G");

  const CLASSES = {
    O: { temp: 38000, color: "#60A5FA", lines: "Ionized He⁺" },
    B: { temp: 18000, color: "#93C5FD", lines: "Neutral He & H" },
    A: { temp: 9500, color: "#E0F2FE", lines: "Strongest Hydrogen Balmer" },
    F: { temp: 6800, color: "#FEF9C3", lines: "H + Weak Ca⁺" },
    G: { temp: 5800, color: "#FDE047", lines: "Ionized Calcium + Fe (Sun)" },
    K: { temp: 4300, color: "#FB923C", lines: "Neutral Metals + CH" },
    M: { temp: 3100, color: "#F87171", lines: "TiO Molecular Bands" },
  };
  const info = CLASSES[cls];

  const metrics: MetricSnapshot[] = [
    { label: "Spectral Class", value: `Type ${cls}`, unit: "O B A F G K M" },
    { label: "Photosphere Temp", value: `${info.temp.toLocaleString()}`, unit: "K" },
    { label: "Peak Wavelength (Wien)", value: `${Math.round(2.898e6 / info.temp)}`, unit: "nm" },
    { label: "Key Absorption Lines", value: info.lines, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setCls("G")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="OBAFGKM star spectral temperature and absorption bar"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Class {cls} · T = {info.temp.toLocaleString()} K · {info.lines}
            </text>
            <circle cx="290" cy="126" r="54" fill={info.color} />
            <rect x="64" y="204" width="452" height="32" rx="4" fill="url(#specGrad)" />
            <defs>
              <linearGradient id="specGrad" x1="0" x2="1">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="35%" stopColor="#38BDF8" />
                <stop offset="60%" stopColor="#22C55E" />
                <stop offset="80%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>
            <line x1="150" y1="204" x2="150" y2="236" stroke="#090F1D" strokeWidth="3" />
            <line x1="280" y1="204" x2="280" y2="236" stroke="#090F1D" strokeWidth="3" />
            <line x1="420" y1="204" x2="420" y2="236" stroke="#090F1D" strokeWidth="3" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Hot O/B stars glow blue-white; cool M dwarfs glow deep red</span>
          <span>Sun is a G2V main-sequence star at 5,778 K</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Spectral Class"
          value={cls}
          onChange={setCls}
          columns={4}
          options={[
            { id: "O", label: "O" },
            { id: "B", label: "B" },
            { id: "A", label: "A" },
            { id: "F", label: "F" },
            { id: "G", label: "G (Sun)" },
            { id: "K", label: "K" },
            { id: "M", label: "M" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`Class ${cls} Spectral Signature`}
      dynamicInsightBody={`At ${info.temp.toLocaleString()} K, atoms ionize and excite to different energy levels, making ${info.lines} absorption troughs stand out prominently.`}
      observationSummary={`Class=${cls} (${info.temp}K) -> ${info.lines}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
