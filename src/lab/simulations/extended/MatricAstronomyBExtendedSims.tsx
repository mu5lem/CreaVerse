import React, { useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 10. Tidal Heating & Subsurface Oceans (Io & Europa)
export function TidalHeatingIoEuropaSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["tidal-heating-io-europa"];
  const [eccentricity, setEccentricity] = useState(0.009);
  const [moon, setMoon] = useState<"io" | "europa">("europa");

  const heatFactor = Math.round((eccentricity / 0.009) * (moon === "io" ? 100 : 38));

  const metrics: MetricSnapshot[] = [
    {
      label: "Galilean Moon",
      value: moon === "io" ? "Io (Volcanic)" : "Europa (Ice Ocean)",
      unit: undefined,
    },
    { label: "Orbital Eccentricity (e)", value: eccentricity.toFixed(3), unit: "Laplace 4:2:1" },
    { label: "Tidal Heating Power", value: `${heatFactor}`, unit: "TW Index" },
    {
      label: "Geological State",
      value:
        moon === "io"
          ? "400+ Active Volcanoes"
          : heatFactor > 20
            ? "Liquid Water Ocean"
            : "Frozen Solid",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setEccentricity(0.009);
        setMoon("europa");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Jupiter tidal flexing of Io and Europa"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {moon.toUpperCase()} · Eccentricity e = {eccentricity.toFixed(3)} · Internal Flex Heat
              = {heatFactor} TW Index
            </text>
            <circle cx="110" cy="144" r="54" fill="#EA580C" fillOpacity="0.85" />
            <text
              x="110"
              y="148"
              textAnchor="middle"
              className="fill-amber-100 text-[12px] font-mono font-bold"
            >
              JUPITER
            </text>
            <ellipse
              cx="390"
              cy="144"
              rx={52 + eccentricity * 700}
              ry={52 - eccentricity * 450}
              fill={moon === "io" ? "#F59E0B" : "#38BDF8"}
              fillOpacity="0.72"
              stroke={moon === "io" ? "#FDE047" : "#BAE6FD"}
              strokeWidth="4"
            />
            <text
              x="390"
              y="232"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {moon === "europa"
                ? "Tidal friction melts water ice beneath crust far outside Sun habitable zone!"
                : "Silicate mantle melts into global magma ocean!"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Laplace Resonance: 4 Io orbits = 2 Europa orbits = 1 Ganymede orbit</span>
          <span>Heating ∝ e² / a⁵</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Select Moon"
            value={moon}
            onChange={setMoon}
            options={[
              { id: "io", label: "Io (Rock + Lava)" },
              { id: "europa", label: "Europa (Ice + Ocean)" },
            ]}
          />
          <RangeControl
            label="Forced Eccentricity (e)"
            valueDisplay={eccentricity.toFixed(3)}
            min={0.001}
            max={0.02}
            step={0.002}
            value={eccentricity}
            onChange={setEccentricity}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Gravity Replaces Sunlight to Melt Subsurface Oceans"
      dynamicInsightBody="At 5.2 AU sunlight is 27× dimmer than on Earth, yet periodic tidal squeezing from Jupiter keeps Europa's hidden global ocean liquid."
      observationSummary={`${moon}, e=${eccentricity} -> Heat=${heatFactor}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 11. Lagrange Points L1–L5 & JWST Halo Orbit
export function LagrangePointsJwstSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["lagrange-points-jwst"];
  const [point, setPoint] = useState<"L1" | "L2" | "L3" | "L4" | "L5">("L2");

  const INFO = {
    L1: { pos: [330, 144], stable: "Unstable Saddle (SOHO Solar Monitor)" },
    L2: { pos: [440, 144], stable: "Unstable Saddle (JWST & Gaia — Sunlit Solar Shield)" },
    L3: { pos: [80, 144], stable: "Unstable (Hidden Behind Sun)" },
    L4: { pos: [290, 56], stable: "Stable Gravity Peak (Trojan Asteroids)" },
    L5: { pos: [290, 232], stable: "Stable Gravity Peak (Trojan Asteroids)" },
  } as const;
  const info = INFO[point];

  const metrics: MetricSnapshot[] = [
    { label: "Lagrange Point", value: point, unit: "Three-Body Equilibrium" },
    {
      label: "Stability Type",
      value: point === "L4" || point === "L5" ? "Coriolis-Stable" : "Needs Station-Keeping",
      unit: undefined,
    },
    { label: "Orbital Period", value: "1.00 yr", unit: "Co-rotates with Earth" },
    { label: "Famous Mission", value: info.stable, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPoint("L2")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Sun-Earth five Lagrange equilibrium points"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {point}: {info.stable}
            </text>
            <circle cx="215" cy="144" r="24" fill="#F59E0B" />
            <circle cx="385" cy="144" r="10" fill="#38BDF8" />
            {(["L1", "L2", "L3", "L4", "L5"] as const).map((k) => {
              const [cx, cy] = INFO[k].pos;
              const active = k === point;
              return (
                <g key={k}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={active ? 11 : 6}
                    fill={active ? "#10B981" : "#64748B"}
                  />
                  <text
                    x={cx}
                    y={cy - 14}
                    textAnchor="middle"
                    className="fill-slate-200 text-[10.5px] font-mono font-bold"
                  >
                    {k}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>L2 sits 1.5 million km beyond Earth away from Sun</span>
          <span>Sun, Earth &amp; Moon always stay behind JWST’s 5-layer sunshield!</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Inspect Lagrange Point"
          value={point}
          onChange={setPoint}
          columns={3}
          options={[
            { id: "L1", label: "L1" },
            { id: "L2", label: "L2 (JWST)" },
            { id: "L3", label: "L3" },
            { id: "L4", label: "L4" },
            { id: "L5", label: "L5" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`${point} Co-Rotation Physics`}
      dynamicInsightBody="At all five Lagrange points, the combined Sun+Earth gravitational pull provides exactly the centripetal force needed to orbit with Earth in 365.25 days."
      observationSummary={`Selected ${point} -> ${info.stable}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 12. Hohmann Transfer Orbits (Earth → Mars)
export function HohmannTransferMarsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["hohmann-transfer-mars"];
  const [targetAu, setTargetAu] = useState(1.52);

  const aTrans = (1 + targetAu) / 2;
  const transitMonths = Math.pow(aTrans, 1.5) * 6;
  const deltaV = Math.round((Math.sqrt(2 / 1 - 1 / aTrans) - 1) * 29.78 * 100) / 100;

  const metrics: MetricSnapshot[] = [
    { label: "Target Orbit Radius", value: `${targetAu.toFixed(2)}`, unit: "AU" },
    { label: "Transfer Semi-Major (a)", value: `${aTrans.toFixed(2)}`, unit: "AU" },
    { label: "One-Way Transit Time", value: `${transitMonths.toFixed(1)}`, unit: "months" },
    { label: "Departure Δv Burn", value: `${deltaV.toFixed(2)}`, unit: "km/s above Earth" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setTargetAu(1.52)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Hohmann transfer ellipse from Earth 1 AU to target planet"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Hohmann Ellipse (1.0 AU → {targetAu.toFixed(2)} AU) · Transit ={" "}
              {transitMonths.toFixed(1)} mo · Δv₁ = {deltaV.toFixed(2)} km/s
            </text>
            <circle cx="290" cy="144" r="14" fill="#F59E0B" />
            <circle cx="290" cy="144" r="46" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
            <circle
              cx="290"
              cy="144"
              r={46 * targetAu}
              fill="none"
              stroke="#F43F5E"
              strokeWidth="1.5"
            />
            <ellipse
              cx={290 - (46 * (targetAu - 1)) / 2}
              cy="144"
              rx={46 * aTrans}
              ry={46 * Math.sqrt(targetAu)}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.4"
              strokeDasharray="6 4"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Half-period T/2 = 0.5 × a_trans^(3/2) yr</span>
          <span>Launch windows open when Mars leads Earth by ~44°</span>
        </div>
      }
      controls={
        <RangeControl
          label="Target Planet Orbit (AU)"
          valueDisplay={`${targetAu.toFixed(2)} AU`}
          min={1.2}
          max={2.3}
          step={0.08}
          value={targetAu}
          onChange={setTargetAu}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Most Fuel-Efficient Two-Burn Interplanetary Path"
      dynamicInsightBody={`Burning ${deltaV.toFixed(2)} km/s tangentially at perihelion stretches Earth's circular orbit into an ellipse grazing ${targetAu.toFixed(2)} AU after ${transitMonths.toFixed(1)} months.`}
      observationSummary={`Target=${targetAu}AU -> Transit=${transitMonths.toFixed(1)}mo, dV=${deltaV}km/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 13. Planetary Albedo & Radiative Equilibrium Temp
export function AlbedoPlanetaryEquilibriumSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["albedo-planetary-equilibrium"];
  const [albedo, setAlbedo] = useState(0.3);
  const [distAu, setDistAu] = useState(1.0);

  const solarFlux = 1361 / (distAu * distAu);
  const sigma = 5.670374e-8;
  const tEqK = Math.pow(((1 - albedo) * solarFlux) / (4 * sigma), 0.25);
  const tEqC = tEqK - 273.15;

  const metrics: MetricSnapshot[] = [
    {
      label: "Bond Albedo (A)",
      value: albedo.toFixed(2),
      unit: `${Math.round(albedo * 100)}% reflected`,
    },
    { label: "Orbit Distance", value: `${distAu.toFixed(2)}`, unit: "AU" },
    { label: "Solar Constant (S)", value: `${solarFlux.toFixed(0)}`, unit: "W/m²" },
    { label: "No-Greenhouse T_eq", value: `${tEqK.toFixed(0)} K`, unit: `${tEqC.toFixed(1)} °C` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAlbedo(0.3);
        setDistAu(1.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Planetary albedo reflection vs infrared emission balance"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              A = {albedo.toFixed(2)}, d = {distAu.toFixed(2)} AU → T_eq = {tEqK.toFixed(0)} K (
              {tEqC.toFixed(1)} °C)
            </text>
            <circle
              cx="290"
              cy="148"
              r="56"
              fill={`rgba(148,163,184,${0.25 + albedo * 0.7})`}
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <line x1="70" y1="120" x2="225" y2="140" stroke="#FDE047" strokeWidth="4" />
            <line x1="225" y1="140" x2="90" y2="90" stroke="#FDE047" strokeWidth={1 + albedo * 5} />
            <text x="115" y="76" className="fill-amber-300 text-[10.5px] font-mono">
              Reflected {Math.round(albedo * 100)}%
            </text>
            <text
              x="290"
              y="236"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono font-semibold"
            >
              Radiative Equilibrium T_eq = {tEqC.toFixed(1)} °C (Earth +33°C greenhouse → +15°C)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>T_eq = [(1−A)S / (4σ)]^(1/4)</span>
          <span>Ice-albedo feedback amplifies cooling when snow cover expands</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Bond Albedo (A)"
            valueDisplay={albedo.toFixed(2)}
            min={0.05}
            max={0.85}
            step={0.05}
            value={albedo}
            onChange={setAlbedo}
          />
          <RangeControl
            label="Distance From Sun"
            valueDisplay={`${distAu.toFixed(2)} AU`}
            min={0.7}
            max={2.0}
            step={0.05}
            value={distAu}
            onChange={setDistAu}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Venus Would Be Cooler Than Earth Without Its CO₂ Blanket"
      dynamicInsightBody={`Bright sulfuric clouds give Venus high albedo (~0.76), giving it a frigid bare equilibrium temperature, before 92 bar CO₂ traps +500 K greenhouse warmth.`}
      observationSummary={`A=${albedo}, d=${distAu}AU -> Teq=${tEqK.toFixed(0)}K (${tEqC.toFixed(1)}C)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 14. Meteor Showers & Comet Debris Streams
export function MeteorShowerRadiantSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["meteor-shower-radiant"];
  const [shower, setShower] = useState<"perseids" | "geminids" | "leonids">("perseids");

  const DATA = {
    perseids: { month: "August 12", parent: "Comet Swift–Tuttle", speed: 59, zhr: 100 },
    geminids: { month: "December 14", parent: "Asteroid 3200 Phaethon", speed: 35, zhr: 120 },
    leonids: { month: "November 17", parent: "Comet Tempel–Tuttle", speed: 71, zhr: 20 },
  };
  const info = DATA[shower];

  const metrics: MetricSnapshot[] = [
    { label: "Annual Peak", value: info.month, unit: undefined },
    { label: "Parent Body", value: info.parent, unit: undefined },
    { label: "Entry Speed", value: `${info.speed}`, unit: "km/s" },
    { label: "Peak Rate (ZHR)", value: `${info.zhr}`, unit: "meteors / hr" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setShower("perseids")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Meteor shower perspective radiant streaks"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {shower.toUpperCase()} · Peak {info.month} · Parent: {info.parent} · {info.speed} km/s
            </text>
            <circle cx="290" cy="116" r="7" fill="#F59E0B" />
            {[0, 35, 75, 130, 175, 225, 290, 330].map((deg, idx) => {
              const r = (deg * Math.PI) / 180;
              return (
                <line
                  key={idx}
                  x1={290 + Math.cos(r) * 35}
                  y1={116 + Math.sin(r) * 35}
                  x2={290 + Math.cos(r) * 145}
                  y2={116 + Math.sin(r) * 145}
                  stroke="#38BDF8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}
            <text
              x="290"
              y="254"
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              Parallel comet dust streaks converge toward one constellation Radiant via perspective!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Showers repeat on fixed calendar dates as Earth crosses debris nodes</span>
          <span>Meteors vaporize by ram-pressure heating at ~80–100 km altitude</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Select Meteor Shower"
          value={shower}
          onChange={setShower}
          columns={3}
          options={[
            { id: "perseids", label: "Perseids (Aug)" },
            { id: "geminids", label: "Geminids (Dec)" },
            { id: "leonids", label: "Leonids (Nov)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Perspective Creates the Constellation Radiant"
      dynamicInsightBody={`Sand-grain debris left by ${info.parent} travels along parallel orbits—just like driving through falling snow makes flakes fan outward from one point ahead.`}
      observationSummary={`${shower} (${info.parent}) -> ${info.speed}km/s, ZHR=${info.zhr}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 15. Solar Core Proton-Proton Fusion Chain
export function SolarFusionPpChainSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["solar-fusion-pp-chain"];
  const [stepNum, setStepNum] = useState(3);

  const STEPS = [
    "Step 1: p + p → ²H (deuterium) + e⁺ + ν_e",
    "Step 2: ²H + p → ³He + γ (gamma ray)",
    "Step 3: ³He + ³He → ⁴He + 2p + 26.7 MeV",
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Core Temperature", value: "1.5 × 10⁷", unit: "K" },
    { label: "Net Input → Output", value: "4 ¹H → ¹⁴He", unit: "+ 2e⁺ + 2ν_e + γ" },
    { label: "Mass Converted (Δm)", value: "0.7%", unit: "≈ 4.3M tons/sec" },
    { label: "Energy Released", value: "26.7", unit: "MeV / He nucleus" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setStepNum(3)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Solar proton-proton fusion chain reaction"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {STEPS[stepNum - 1]}
            </text>
            {[0, 1, 2].map((idx) => (
              <g key={idx}>
                <rect
                  x={36 + idx * 176}
                  y="88"
                  width="154"
                  height="90"
                  rx="10"
                  fill={idx < stepNum ? "rgba(245,158,11,0.18)" : "#0F172A"}
                  stroke={idx < stepNum ? "#F59E0B" : "#334155"}
                  strokeWidth="2"
                />
                <text
                  x={113 + idx * 176}
                  y="128"
                  textAnchor="middle"
                  className="fill-amber-200 text-[12px] font-mono font-bold"
                >
                  {idx === 0 ? "p + p → ²H" : idx === 1 ? "²H + p → ³He" : "³He + ³He → ⁴He"}
                </text>
                <text
                  x={113 + idx * 176}
                  y="150"
                  textAnchor="middle"
                  className="fill-sky-300 text-[10.5px] font-mono"
                >
                  {idx === 0 ? "+ e⁺ + ν_e" : idx === 1 ? "+ γ photon" : "+ 2p + 26.7 MeV"}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>E = Δm c² turns 0.7% of fused hydrogen mass into sunshine</span>
          <span>Solar neutrinos escape the core in 2 seconds flat!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Highlight PP-I Chain Stage"
          valueDisplay={`Stage ${stepNum} / 3`}
          min={1}
          max={3}
          step={1}
          value={stepNum}
          onChange={setStepNum}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Quantum Tunneling Powers the Sun Gently for 10 Billion Years"
      dynamicInsightBody="Core protons lack classical energy to cross Coulomb repulsion directly—quantum tunneling lets them fuse slowly enough to shine stably for billions of years."
      observationSummary={`PP chain stage ${stepNum} -> 26.7 MeV / 4He`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 16. Telescope Diffraction Limit: Optical vs Radio Dishes
export function RadioVsOpticalDishSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["radio-vs-optical-dish"];
  const [diameterM, setDiameterM] = useState(10);
  const [band, setBand] = useState<"optical" | "radio">("optical");

  const lambdaM = band === "optical" ? 550e-9 : 0.21;
  const thetaArcsec = (1.22 * lambdaM * 206265) / diameterM;

  const metrics: MetricSnapshot[] = [
    { label: "Aperture Diameter (D)", value: `${diameterM}`, unit: "m" },
    { label: "Wavelength (λ)", value: band === "optical" ? "550 nm" : "21 cm", unit: undefined },
    {
      label: "Angular Resolution (θ)",
      value: thetaArcsec < 0.1 ? thetaArcsec.toFixed(4) : thetaArcsec.toFixed(1),
      unit: "arcsec",
    },
    {
      label: "Collecting Area",
      value: `${(Math.PI * (diameterM / 2) ** 2).toFixed(1)}`,
      unit: "m²",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setDiameterM(10);
        setBand("optical");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Rayleigh angular resolution of telescope dishes"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              θ = 1.22 λ / D · D = {diameterM} m ·{" "}
              {band === "optical" ? "Optical (550 nm)" : "Radio HI (21 cm)"} → θ ={" "}
              {thetaArcsec < 0.1 ? thetaArcsec.toFixed(4) : thetaArcsec.toFixed(1)}″
            </text>
            <circle
              cx="240"
              cy="144"
              r={Math.min(54, Math.max(10, Math.log10(thetaArcsec + 1) * 18))}
              fill="#38BDF8"
              fillOpacity="0.6"
            />
            <circle
              cx="340"
              cy="144"
              r={Math.min(54, Math.max(10, Math.log10(thetaArcsec + 1) * 18))}
              fill="#F59E0B"
              fillOpacity="0.6"
            />
            <text
              x="290"
              y="238"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {band === "radio"
                ? "Radio λ is ~380,000× longer → single dish is blurry without interferometry!"
                : "Optical λ resolves crisp binary stars cleanly!"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Rayleigh Criterion: Smaller θ = sharper angular detail</span>
          <span>Arrays (ALMA, EHT) synthesize Earth-sized D</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Waveband"
            value={band}
            onChange={setBand}
            options={[
              { id: "optical", label: "Visible (550 nm)" },
              { id: "radio", label: "Radio HI (21 cm)" },
            ]}
          />
          <RangeControl
            label="Dish / Mirror Diameter (D)"
            valueDisplay={`${diameterM} m`}
            min={1}
            max={100}
            step={1}
            value={diameterM}
            onChange={setDiameterM}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Radio Telescopes Need Huge Dishes or Baseline Arrays"
      dynamicInsightBody={`At 21 cm radio wavelengths, even a ${diameterM} m dish blurs to ${thetaArcsec.toFixed(1)}″—requiring linked interferometer baselines to beat single optical mirrors.`}
      observationSummary={`${band}, D=${diameterM}m -> theta=${thetaArcsec.toFixed(3)} arcsec`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 17. Supernova Remnants & Cosmic Element Forge
export function SupernovaRemnantsElementsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["supernova-remnants-elements"];
  const [massSolar, setMassSolar] = useState(15);

  const fate =
    massSolar < 8
      ? "Planetary Nebula + White Dwarf"
      : massSolar < 25
        ? "Core-Collapse Supernova + Neutron Star"
        : "Hypernova + Black Hole";
  const shellTemp =
    massSolar < 8 ? "Carbon–Oxygen Core (No Fe)" : "Si → Fe Onion Shell → r-process Au/U";

  const metrics: MetricSnapshot[] = [
    { label: "Initial Stellar Mass", value: `${massSolar}`, unit: "M_☉" },
    { label: "Final Remnant", value: fate, unit: undefined },
    { label: "Nucleosynthesis Limit", value: shellTemp, unit: undefined },
    {
      label: "Element Origin",
      value: massSolar >= 8 ? "C, O, Si, Fe, Au, U" : "He, C, N Dispersed",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setMassSolar(15)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Supernova onion shell fusion layers and remnant"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              M = {massSolar} M_☉ → {fate} · {shellTemp}
            </text>
            {[74, 58, 42, 26, 12].map((r, i) => (
              <circle
                key={i}
                cx="290"
                cy="144"
                r={r}
                fill="none"
                stroke={["#38BDF8", "#10B981", "#F59E0B", "#EA580C", "#F43F5E"][i]}
                strokeWidth="5"
              />
            ))}
            <text
              x="290"
              y="246"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              {massSolar >= 8
                ? "Iron core cannot fuse exothermically → 0.1 s collapse → supernova shock!"
                : "Low mass stops at Carbon/Oxygen → gentle outer shell puff"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Every Fe, Cu, I, and Au atom in Earth formed in stellar explosions</span>
          <span>8 M_☉ divides White Dwarfs from Core-Collapse Supernovae</span>
        </div>
      }
      controls={
        <RangeControl
          label="Zero-Age Stellar Mass"
          valueDisplay={`${massSolar} M_☉`}
          min={1}
          max={40}
          step={1}
          value={massSolar}
          onChange={setMassSolar}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        massSolar >= 8
          ? "Iron Catastrophe Triggers Core Collapse"
          : "Gentle Planetary Nebula Shedding"
      }
      dynamicInsightBody={
        massSolar >= 8
          ? `A ${massSolar} M_☉ star fuses shells up to iron; because fusing iron absorbs energy instead of releasing it, the core implodes and rebounds to seed heavy elements.`
          : `At ${massSolar} M_☉ (< 8 M_☉), gravity never ignites carbon fusion—leaving a glowing planetary nebula around a carbon-oxygen white dwarf.`
      }
      observationSummary={`M=${massSolar} Msun -> ${fate}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
