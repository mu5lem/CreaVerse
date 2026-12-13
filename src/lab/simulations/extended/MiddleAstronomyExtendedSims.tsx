import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Constellations, Polaris & Circumpolar Sky
export function ConstellationsCircumpolarSkySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["constellations-circumpolar-sky"];
  const [latitudeDeg, setLatitudeDeg] = useState(34);
  const [siderealHour, setSiderealHour] = useState(4);

  const rotDeg = siderealHour * 15;
  const polarisY = 215 - (latitudeDeg / 90) * 145;

  const metrics: MetricSnapshot[] = [
    { label: "Observer Latitude", value: `${latitudeDeg}°N`, unit: undefined },
    { label: "Polaris Altitude", value: `${latitudeDeg}°`, unit: "above North horizon" },
    { label: "Sky Rotation", value: `${rotDeg}°`, unit: `${siderealHour}h × 15°/h` },
    { label: "Circumpolar Zone", value: `Dec ≥ ${90 - latitudeDeg}°`, unit: "Never sets" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLatitudeDeg(34);
        setSiderealHour(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Circumpolar star trails around Polaris"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Northern Sky · Polaris Altitude = {latitudeDeg}° · Elapsed Night = {siderealHour} hrs
            </text>
            <line x1="40" y1="224" x2="540" y2="224" stroke="#475569" strokeWidth="2" />
            <text
              x="290"
              y="242"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Northern Horizon (0°)
            </text>
            <circle cx="290" cy={polarisY} r="4.5" fill="#FBBF24" />
            <text x="300" y={polarisY + 4} className="fill-amber-300 text-[10px] font-mono">
              Polaris ({latitudeDeg}°)
            </text>
            {[35, 62].map((r) => (
              <g key={r}>
                <circle
                  cx="290"
                  cy={polarisY}
                  r={r}
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={290 + r * Math.cos((-rotDeg * Math.PI) / 180)}
                  cy={polarisY + r * Math.sin((-rotDeg * Math.PI) / 180)}
                  r="3.5"
                  fill="#E0F2FE"
                />
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Polaris stays fixed near the North Celestial Pole because Earth’s rotation axis aims
          directly at it.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Observer Latitude (°N)"
            valueDisplay={`${latitudeDeg}°N`}
            min={0}
            max={90}
            step={2}
            value={latitudeDeg}
            onChange={setLatitudeDeg}
          />
          <RangeControl
            label="Night Elapsed (Hours)"
            valueDisplay={`${siderealHour} hrs`}
            min={0}
            max={24}
            step={1}
            value={siderealHour}
            onChange={setSiderealHour}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Polaris Sits ${latitudeDeg}° Above Your Horizon`}
      dynamicInsightBody="Walk north toward the pole and Polaris climbs higher overhead; at the Equator (0°) it touches the horizon."
      observationSummary={`Lat=${latitudeDeg}N, hour=${siderealHour} -> Polaris=${latitudeDeg}°`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Comet Ion & Dust Tails
export function CometsAsteroidsMeteorsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["comets-asteroids-meteors"];
  const [orbitDeg, setOrbitDeg] = useState(35);
  const rad = (orbitDeg * Math.PI) / 180;
  const cx = 230 + 160 * Math.cos(rad);
  const cy = 145 + 78 * Math.sin(rad);
  const sunX = 165;
  const sunY = 145;
  const dx = cx - sunX;
  const dy = cy - sunY;
  const distPx = Math.max(25, Math.hypot(dx, dy));
  const distAu = distPx / 120;
  const tailLen = Math.min(115, 70 / Math.max(0.4, distAu));
  const ux = dx / distPx;
  const uy = dy / distPx;

  const metrics: MetricSnapshot[] = [
    { label: "Sun Distance", value: distAu.toFixed(2), unit: "AU" },
    { label: "Tail Length", value: `${(tailLen / 10).toFixed(1)}`, unit: "million km" },
    { label: "Ion Tail Aim", value: "Anti-Solar", unit: "Solar wind" },
    {
      label: "Coma Activity",
      value: distAu < 1.3 ? "Sublimating High" : "Faint Cold",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setOrbitDeg(35)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Elliptical comet orbit showing anti-solar ion tail"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Comet Orbit · Distance = {distAu.toFixed(2)} AU · Ion Tail Always Points Away From Sun
            </text>
            <ellipse
              cx="230"
              cy="145"
              rx="160"
              ry="78"
              fill="none"
              stroke="#475569"
              strokeDasharray="4 4"
            />
            <circle cx={sunX} cy={sunY} r="18" fill="#F59E0B" />
            <line
              x1={cx}
              y1={cy}
              x2={cx + ux * tailLen}
              y2={cy + uy * tailLen}
              stroke="#38BDF8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            <circle cx={cx} cy={cy} r="7" fill="#E0F2FE" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Solar wind pushes ionized gas straight outward from the Sun, even when the comet moves
          away from perihelion.
        </div>
      }
      controls={
        <RangeControl
          label="Comet Orbit Angle"
          valueDisplay={`${orbitDeg}°`}
          min={0}
          max={360}
          step={5}
          value={orbitDeg}
          onChange={setOrbitDeg}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`At ${distAu.toFixed(2)} AU From the Sun`}
      dynamicInsightBody="Sublimation surges near perihelion, blasting a bright straight blue plasma tail directly opposite the Sun."
      observationSummary={`Orbit=${orbitDeg}° -> r=${distAu.toFixed(2)} AU, tail=${(tailLen / 10).toFixed(1)}M km`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Weight vs Mass Across Worlds
export function MarsRoversGravityWeightSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["mars-rovers-gravity-weight"];
  const [massKg, setMassKg] = useState(60);
  const [world, setWorld] = useState<"moon" | "mars" | "earth" | "jupiter">("mars");
  const WORLDS = {
    moon: { name: "Moon", g: 1.62 },
    mars: { name: "Mars", g: 3.72 },
    earth: { name: "Earth", g: 9.81 },
    jupiter: { name: "Jupiter (Cloud Top)", g: 24.79 },
  };
  const info = WORLDS[world];
  const weightN = massKg * info.g;

  const metrics: MetricSnapshot[] = [
    { label: "Mass (Invariant)", value: `${massKg}`, unit: "kg" },
    { label: "Surface Gravity (g)", value: info.g.toFixed(2), unit: "m/s²" },
    { label: "Weight Force (W=mg)", value: weightN.toFixed(0), unit: "N" },
    { label: "Jump Height Ratio", value: `${(9.81 / info.g).toFixed(1)}×`, unit: "vs Earth" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMassKg(60);
        setWorld("mars");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Weight force vs constant mass across planets"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.name} · Constant Mass = {massKg} kg · Weight W = {weightN.toFixed(0)} N
            </text>
            <rect
              x="230"
              y="88"
              width="120"
              height="72"
              rx="10"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="128"
              textAnchor="middle"
              className="fill-slate-100 text-[14px] font-mono font-bold"
            >
              {massKg} kg
            </text>
            <line
              x1="290"
              y1="160"
              x2="290"
              y2={168 + Math.min(82, weightN / 20)}
              stroke="#F59E0B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <text x="306" y="218" className="fill-amber-300 text-[12px] font-mono font-semibold">
              W = {weightN.toFixed(0)} N
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Mass measures matter (kg) and never changes; weight is gravitational force (W = mg in
          Newtons).
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Destination World"
            value={world}
            onChange={setWorld}
            options={[
              { id: "moon", label: "Moon (1.62)" },
              { id: "mars", label: "Mars (3.72)" },
              { id: "earth", label: "Earth (9.81)" },
              { id: "jupiter", label: "Jupiter (24.8)" },
            ]}
          />
          <RangeControl
            label="Astronaut / Rover Mass"
            valueDisplay={`${massKg} kg`}
            min={20}
            max={150}
            step={5}
            value={massKg}
            onChange={setMassKg}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.name}: Weight = ${weightN.toFixed(0)} N`}
      dynamicInsightBody={`Even though mass remains ${massKg} kg everywhere, ${info.name}'s gravity (${info.g} m/s²) produces ${weightN.toFixed(0)} N on a spring scale.`}
      observationSummary={`${info.name}, m=${massKg}kg -> W=${weightN.toFixed(0)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Sundial Shadows & Solar Noon
export function SundialSolarNoonShadowSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["sundial-solar-noon-shadow"];
  const [hour, setHour] = useState(10);
  const [season, setSeason] = useState<"summer" | "winter">("summer");

  const maxAlt = season === "summer" ? 75 : 32;
  const sunAlt = Math.max(8, maxAlt * Math.cos(((hour - 12) / 6) * (Math.PI / 2)));
  const shadowM = 1.0 / Math.tan((sunAlt * Math.PI) / 180);

  const metrics: MetricSnapshot[] = [
    {
      label: "Local Solar Time",
      value: `${hour}:00`,
      unit: hour === 12 ? "Solar Noon" : hour < 12 ? "Morning" : "Afternoon",
    },
    { label: "Sun Altitude (α)", value: `${sunAlt.toFixed(1)}°`, unit: season },
    { label: "1m Pole Shadow", value: shadowM.toFixed(2), unit: "m" },
    {
      label: "Shadow Points",
      value: hour < 12 ? "West / NW" : hour === 12 ? "Due North" : "East / NE",
      unit: undefined,
    },
  ];

  const sunX = 80 + ((hour - 7) / 10) * 420;
  const sunY = 200 - (sunAlt / 80) * 140;
  const shEnd = 290 + (hour - 12) * 32;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setHour(10);
        setSeason("summer");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Sundial gnomon shadow length vs solar hour"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {hour}:00 Solar Time · Sun Altitude = {sunAlt.toFixed(1)}° → Shadow ={" "}
              {shadowM.toFixed(2)} m
            </text>
            <circle cx={sunX} cy={sunY} r="16" fill="#F59E0B" />
            <line x1="40" y1="224" x2="540" y2="224" stroke="#475569" strokeWidth="2" />
            <line
              x1="290"
              y1="224"
              x2="290"
              y2="156"
              stroke="#E2E8F0"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="290"
              y1="224"
              x2={shEnd}
              y2="224"
              stroke="#0F172A"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          At solar noon (12:00), the Sun reaches peak altitude and casts the day’s shortest shadow.
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Season"
            value={season}
            onChange={setSeason}
            options={[
              { id: "summer", label: "Summer Sun (High)" },
              { id: "winter", label: "Winter Sun (Low)" },
            ]}
          />
          <RangeControl
            label="Hour of Day"
            valueDisplay={`${hour}:00`}
            min={7}
            max={17}
            step={1}
            value={hour}
            onChange={setHour}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Shadow Length: ${shadowM.toFixed(2)} m at ${hour}:00`}
      dynamicInsightBody={`Because shadow L = h / tan(α), low ${season} morning sun stretches long shadows while high noon shrinks them.`}
      observationSummary={`${season}, ${hour}:00 -> alt=${sunAlt.toFixed(1)}°, shadow=${shadowM.toFixed(2)}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Atmospheric Layers & Aurora Borealis
export function EarthAtmosphereAuroraSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["earth-atmosphere-aurora"];
  const [altKm, setAltKm] = useState(110);
  const layer =
    altKm < 12
      ? "Troposphere (Weather & Clouds)"
      : altKm < 50
        ? "Stratosphere (Ozone Layer)"
        : altKm < 85
          ? "Mesosphere (Meteors Burn)"
          : "Thermosphere (Aurora & ISS)";

  const pressurePct = 100 * Math.exp(-altKm / 8.5);
  const metrics: MetricSnapshot[] = [
    { label: "Altitude", value: `${altKm}`, unit: "km" },
    { label: "Atmospheric Layer", value: layer.split(" ")[0], unit: undefined },
    {
      label: "Air Pressure",
      value: pressurePct < 0.01 ? "<0.01%" : `${pressurePct.toFixed(1)}%`,
      unit: "sea level",
    },
    { label: "Key Phenomenon", value: layer.match(/\((.*?)\)/)?.[1] ?? "", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setAltKm(110)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Atmosphere altitude profile and aurora thermosphere"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Altitude: {altKm} km · {layer}
            </text>
            {[
              {
                name: "Thermosphere (85–400 km · Aurora)",
                y: 42,
                h: 64,
                color: "rgba(16,185,129,0.22)",
              },
              {
                name: "Mesosphere (50–85 km · Meteors)",
                y: 106,
                h: 46,
                color: "rgba(139,92,246,0.2)",
              },
              {
                name: "Stratosphere (12–50 km · Ozone)",
                y: 152,
                h: 48,
                color: "rgba(56,189,248,0.22)",
              },
              {
                name: "Troposphere (0–12 km · Weather)",
                y: 200,
                h: 48,
                color: "rgba(245,158,11,0.2)",
              },
            ].map((l) => (
              <g key={l.name}>
                <rect x="40" y={l.y} width="500" height={l.h} fill={l.color} stroke="#334155" />
                <text
                  x="54"
                  y={l.y + l.h / 2 + 4}
                  className="fill-slate-200 text-[10.5px] font-mono"
                >
                  {l.name}
                </text>
              </g>
            ))}
            <circle
              cx="480"
              cy={244 - Math.min(200, altKm * 0.5)}
              r="7"
              fill="#F59E0B"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          ~75% of all atmospheric gas mass sits inside the bottom 12 km Troposphere.
        </div>
      }
      controls={
        <RangeControl
          label="Probe Altitude"
          valueDisplay={`${altKm} km`}
          min={0}
          max={400}
          step={5}
          value={altKm}
          onChange={setAltKm}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={layer}
      dynamicInsightBody={`At ${altKm} km altitude, atmospheric pressure drops to ${pressurePct < 0.01 ? "<0.01" : pressurePct.toFixed(1)}% of sea level.`}
      observationSummary={`Alt=${altKm}km -> ${layer}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Impact Craters & Kinetic Energy
export function MoonCratersImpactEnergySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["moon-craters-impact-energy"];
  const [diameterM, setDiameterM] = useState(40);
  const [speedKms, setSpeedKms] = useState(18);

  const massKg = (4 / 3) * Math.PI * Math.pow(diameterM / 2, 3) * 3000;
  const keJ = 0.5 * massKg * Math.pow(speedKms * 1000, 2);
  const craterM = Math.round(diameterM * Math.pow(speedKms, 0.55) * 3.8);

  const metrics: MetricSnapshot[] = [
    { label: "Impactor Size", value: `${diameterM}`, unit: "m" },
    { label: "Impact Speed", value: `${speedKms}`, unit: "km/s" },
    { label: "Kinetic Energy", value: `${(keJ / 1e15).toFixed(2)}`, unit: "PJ (×10¹⁵ J)" },
    { label: "Crater Diameter", value: `${craterM}`, unit: "m wide" },
  ];

  const bowlW = Math.min(360, craterM * 0.45);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setDiameterM(40);
        setSpeedKms(18);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Lunar impact crater bowl width vs kinetic energy"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Impact Crater Bowl · Energy = {(keJ / 1e15).toFixed(2)} PJ → Crater = {craterM} m
            </text>
            <path
              d={`M 40 190 L ${290 - bowlW / 2} 190 Q 290 ${190 + bowlW * 0.25} ${290 + bowlW / 2} 190 L 540 190 L 540 250 L 40 250 Z`}
              fill="#334155"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <circle cx="290" cy="96" r={6 + diameterM * 0.22} fill="#F59E0B" />
            <line
              x1="290"
              y1="112"
              x2="290"
              y2="176"
              stroke="#F59E0B"
              strokeDasharray="4 3"
              strokeWidth="2"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Airless worlds like the Moon and Mercury preserve craters for billions of years with no
          wind or rain erosion.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Asteroid Diameter"
            valueDisplay={`${diameterM} m`}
            min={10}
            max={100}
            step={5}
            value={diameterM}
            onChange={setDiameterM}
          />
          <RangeControl
            label="Impact Speed"
            valueDisplay={`${speedKms} km/s`}
            min={5}
            max={35}
            step={1}
            value={speedKms}
            onChange={setSpeedKms}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Crater Bowl: ${craterM} m Across`}
      dynamicInsightBody={`Because kinetic energy scales with v² (${speedKms}²), fast asteroids excavate craters ~10–20× wider than the rock itself.`}
      observationSummary={`D=${diameterM}m, v=${speedKms}km/s -> Crater=${craterM}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Optical, Infrared & Radio Space Telescopes
export function SpaceTelescopesWavelengthsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["space-telescopes-wavelengths"];
  const [band, setBand] = useState<"radio" | "optical" | "ir" | "xray">("ir");
  const BANDS = {
    radio: {
      label: "Radio (ALMA / VLA)",
      reachesGround: true,
      alt: "Ground Dish",
      reveal: "Cold H₂ gas, pulsars & cosmic jets",
    },
    optical: {
      label: "Visible (Hubble / Ground)",
      reachesGround: true,
      alt: "Mountain / LEO",
      reveal: "Starlight, spiral disks & planetary surfaces",
    },
    ir: {
      label: "Infrared (JWST at L2)",
      reachesGround: false,
      alt: "Space Required (Blocked by H₂O)",
      reveal: "Dust-hidden baby stars & redshifted early galaxies",
    },
    xray: {
      label: "X-Ray (Chandra)",
      reachesGround: false,
      alt: "Space Required (Blocked by O₂/N₂)",
      reveal: "Million-degree black hole accretion disks",
    },
  };
  const info = BANDS[band];
  const metrics: MetricSnapshot[] = [
    { label: "Wave Band", value: band.toUpperCase(), unit: undefined },
    {
      label: "Atmosphere",
      value: info.reachesGround ? "TRANSPARENT" : "OPAQUE (Blocked)",
      unit: undefined,
    },
    { label: "Observatory Site", value: info.alt.split(" ")[0], unit: undefined },
    { label: "Best Target", value: info.reveal.split(" ").slice(0, 2).join(" "), unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setBand("ir")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Atmospheric opacity to electromagnetic bands"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.label} · {info.alt}
            </text>
            <rect
              x="40"
              y="135"
              width="500"
              height="58"
              fill="rgba(56,189,248,0.18)"
              stroke="#38BDF8"
            />
            <text x="52" y="168" className="fill-sky-300 text-[11px] font-mono">
              Earth Atmosphere Layer
            </text>
            <line
              x1="290"
              y1="42"
              x2="290"
              y2={info.reachesGround ? 236 : 138}
              stroke={info.reachesGround ? "#10B981" : "#F43F5E"}
              strokeWidth="5"
              strokeDasharray="5 3"
            />
            <text
              x="290"
              y="256"
              textAnchor="middle"
              className={`text-[11px] font-mono font-bold ${info.reachesGround ? "fill-emerald-300" : "fill-rose-300"}`}
            >
              {info.reachesGround
                ? "Passes Cleanly to Ground Telescopes"
                : "Absorbed High in Air — Must Launch Space Telescope!"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Reveals: {info.reveal}.
        </div>
      }
      controls={
        <ModeToggle
          label="Electromagnetic Band"
          value={band}
          onChange={setBand}
          options={[
            { id: "radio", label: "Radio" },
            { id: "optical", label: "Visible" },
            { id: "ir", label: "Infrared" },
            { id: "xray", label: "X-Ray" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={info.label}
      dynamicInsightBody={info.reveal}
      observationSummary={`${band} -> ${info.reachesGround ? "Ground" : "Space Required"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. Day/Night Terminator & Time Zones
export function DayNightTimezonesLongitudeSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["day-night-timezones-longitude"];
  const [utcHour, setUtcHour] = useState(7);

  const fmt = (offset: number) => {
    const h = (utcHour + offset + 24) % 24;
    return `${String(h).padStart(2, "0")}:00`;
  };

  const metrics: MetricSnapshot[] = [
    { label: "London (0° UTC)", value: fmt(0), unit: undefined },
    { label: "Islamabad (+75°E)", value: fmt(5), unit: "UTC+5" },
    { label: "Tokyo (+135°E)", value: fmt(9), unit: "UTC+9" },
    { label: "New York (−75°W)", value: fmt(-5), unit: "UTC−5" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setUtcHour(7)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Earth rotation time zones across longitude"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              360° / 24 h = 15° Longitude per Time Zone · UTC = {fmt(0)}
            </text>
            {[
              { city: "New York (−75°W)", off: -5, x: 95 },
              { city: "London (0°)", off: 0, x: 225 },
              { city: "Islamabad (+75°E)", off: 5, x: 355 },
              { city: "Tokyo (+135°E)", off: 9, x: 485 },
            ].map((c) => {
              const hr = (utcHour + c.off + 24) % 24;
              const isDay = hr >= 6 && hr < 18;
              return (
                <g key={c.city}>
                  <circle
                    cx={c.x}
                    cy="140"
                    r="46"
                    fill={isDay ? "rgba(251,191,36,0.22)" : "#1E293B"}
                    stroke={isDay ? "#F59E0B" : "#38BDF8"}
                    strokeWidth="2.5"
                  />
                  <text
                    x={c.x}
                    y="136"
                    textAnchor="middle"
                    className="fill-slate-100 text-[14px] font-mono font-bold"
                  >
                    {fmt(c.off)}
                  </text>
                  <text
                    x={c.x}
                    y="156"
                    textAnchor="middle"
                    className="fill-slate-300 text-[10px] font-mono"
                  >
                    {isDay ? "Daylight" : "Night"}
                  </text>
                  <text
                    x={c.x}
                    y="210"
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {c.city}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Eastward cities always sit ahead in local clock hours because Earth rotates West → East.
        </div>
      }
      controls={
        <RangeControl
          label="UTC Reference Hour (London)"
          valueDisplay={fmt(0)}
          min={0}
          max={23}
          step={1}
          value={utcHour}
          onChange={setUtcHour}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`Global Clocks at ${fmt(0)} UTC`}
      dynamicInsightBody={`At ${fmt(0)} in London, Islamabad (+75°E = +5h) is at ${fmt(5)} while New York (−75°W = −5h) sits at ${fmt(-5)}.`}
      observationSummary={`UTC=${fmt(0)} -> ISB=${fmt(5)}, NYC=${fmt(-5)}, TYO=${fmt(9)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. Rocky Terrestrial vs Gas Giants & Frost Line
export function InnerRockyVsGasGiantsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["inner-rocky-vs-gas-giants"];
  const [planet, setPlanet] = useState<"earth" | "mars" | "jupiter" | "neptune">("jupiter");
  const PLANETS = {
    earth: {
      name: "Earth (1.0 AU)",
      type: "Rocky Terrestrial",
      density: 5.51,
      moons: 1,
      comp: "Silicate Mantle + Iron Core (Inside Frost Line)",
    },
    mars: {
      name: "Mars (1.5 AU)",
      type: "Rocky Terrestrial",
      density: 3.93,
      moons: 2,
      comp: "Basalt Crust + Iron-Sulfide Core",
    },
    jupiter: {
      name: "Jupiter (5.2 AU)",
      type: "Gas Giant",
      density: 1.33,
      moons: 95,
      comp: "Hydrogen/Helium + Metallic H₂ Mantle (Beyond Frost Line)",
    },
    neptune: {
      name: "Neptune (30.1 AU)",
      type: "Ice Giant",
      density: 1.64,
      moons: 16,
      comp: "Water/Ammonia/Methane Superionic Ice Mantle",
    },
  };
  const info = PLANETS[planet];
  const metrics: MetricSnapshot[] = [
    { label: "Class", value: info.type, unit: undefined },
    { label: "Bulk Density", value: info.density.toFixed(2), unit: "g/cm³" },
    { label: "Known Moons", value: `${info.moons}`, unit: "moons" },
    {
      label: "Frost Line Side",
      value: planet === "earth" || planet === "mars" ? "Inside (<2.7 AU)" : "Outside (>2.7 AU)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPlanet("jupiter")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Planetary interior cross-section comparison"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.name} · {info.type} · ρ = {info.density} g/cm³
            </text>
            <circle
              cx="290"
              cy="146"
              r={planet === "jupiter" ? 84 : planet === "neptune" ? 62 : 44}
              fill={
                planet === "jupiter"
                  ? "rgba(245,158,11,0.28)"
                  : planet === "neptune"
                    ? "rgba(56,189,248,0.28)"
                    : "rgba(16,185,129,0.28)"
              }
              stroke="#E2E8F0"
              strokeWidth="2"
            />
            <circle cx="290" cy="146" r="18" fill="#94A3B8" />
            <text
              x="290"
              y="250"
              textAnchor="middle"
              className="fill-slate-300 text-[10.5px] font-mono"
            >
              {info.comp}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Small dense inner worlds formed from rock &amp; metal; giant outer worlds swept up
          abundant ice and hydrogen.
        </div>
      }
      controls={
        <ModeToggle
          label="Inspect Planet"
          value={planet}
          onChange={setPlanet}
          options={[
            { id: "earth", label: "Earth" },
            { id: "mars", label: "Mars" },
            { id: "jupiter", label: "Jupiter" },
            { id: "neptune", label: "Neptune" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={info.name}
      dynamicInsightBody={info.comp}
      observationSummary={`${info.name} -> ${info.type}, density=${info.density} g/cm3`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 10. Artificial Satellites: LEO, MEO & GEO
export function ArtificialSatellitesLeoGeoSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["artificial-satellites-leo-geo"];
  const [regime, setRegime] = useState<"leo" | "meo" | "geo">("geo");
  const ORBITS = {
    leo: {
      name: "Low Earth Orbit (ISS / Starlink)",
      altKm: 420,
      periodHrs: 1.55,
      speedKms: 7.66,
      use: "Astronaut station & crisp Earth imaging",
    },
    meo: {
      name: "Medium Orbit (GPS Navigation)",
      altKm: 20200,
      periodHrs: 12.0,
      speedKms: 3.87,
      use: "Global Positioning tri-lateration timing",
    },
    geo: {
      name: "Geostationary Orbit (Weather / TV)",
      altKm: 35786,
      periodHrs: 24.0,
      speedKms: 3.07,
      use: "Hovers stationary above one equator spot",
    },
  };
  const info = ORBITS[regime];
  const metrics: MetricSnapshot[] = [
    { label: "Altitude", value: info.altKm.toLocaleString(), unit: "km" },
    { label: "Orbital Period", value: info.periodHrs.toFixed(2), unit: "hours" },
    { label: "Orbital Speed", value: info.speedKms.toFixed(2), unit: "km/s" },
    { label: "Mission Type", value: regime.toUpperCase(), unit: undefined },
  ];

  const rPx = regime === "leo" ? 48 : regime === "meo" ? 78 : 108;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setRegime("geo")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Satellite orbit regimes LEO MEO GEO"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.name} · Alt = {info.altKm.toLocaleString()} km · T = {info.periodHrs} h
            </text>
            <circle cx="290" cy="146" r="24" fill="#0284C7" stroke="#7DD3FC" strokeWidth="2" />
            <circle
              cx="290"
              cy="146"
              r={rPx}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <rect x={290 + rPx - 6} y="140" width="12" height="12" fill="#10B981" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">{info.use}.</div>
      }
      controls={
        <ModeToggle
          label="Satellite Orbit Regime"
          value={regime}
          onChange={setRegime}
          columns={3}
          options={[
            { id: "leo", label: "LEO (420 km)" },
            { id: "meo", label: "GPS (20,200 km)" },
            { id: "geo", label: "GEO (35,786 km)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={info.name}
      dynamicInsightBody={info.use}
      observationSummary={`${regime.toUpperCase()} -> Alt=${info.altKm}km, T=${info.periodHrs}h, v=${info.speedKms}km/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
