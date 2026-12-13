import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Thermal Expansion & Bimetallic Thermostat
export function ThermalExpansionBimetallicSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["thermal-expansion-bimetallic"];
  const [tempC, setTempC] = useState(55);
  const [setpointC, setSetpointC] = useState(65);
  const [l0Mm, setL0Mm] = useState(200);

  const deltaT = tempC - 20;
  const alphaBrass = 19e-6;
  const alphaSteel = 12e-6;
  const dlBrass = alphaBrass * l0Mm * deltaT;
  const dlSteel = alphaSteel * l0Mm * deltaT;
  const bendMm = (dlBrass - dlSteel) * 320;
  const contactClosed = tempC < setpointC;

  const metrics: MetricSnapshot[] = [
    { label: "Strip Temp", value: `${tempC}`, unit: "°C" },
    { label: "Brass ΔL", value: `+${dlBrass.toFixed(3)}`, unit: "mm" },
    { label: "Steel ΔL", value: `+${dlSteel.toFixed(3)}`, unit: "mm" },
    {
      label: "Thermostat Relay",
      value: contactClosed ? "HEATING ON" : "TRIPPED OFF",
      unit: `Set ${setpointC}°C`,
    },
  ];

  const tipY = 148 + Math.max(-55, Math.min(75, bendMm));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTempC(55);
        setSetpointC(65);
        setL0Mm(200);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Bimetallic strip thermostat bending with heat"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Bimetallic Thermostat · Brass (α=19×10⁻⁶/°C) on top of Steel (α=12×10⁻⁶/°C)
            </text>
            <rect
              x="64"
              y="122"
              width="32"
              height="52"
              rx="4"
              fill="#334155"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            {/* Brass top ribbon */}
            <path
              d={`M 96 140 Q 240 140 385 ${tipY - 7}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Steel bottom ribbon */}
            <path
              d={`M 96 149 Q 240 149 385 ${tipY + 2}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Contact Switch */}
            <circle cx="385" cy={tipY - 2} r="6" fill={contactClosed ? "#10B981" : "#F43F5E"} />
            <circle cx="404" cy="148" r="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <line
              x1="411"
              y1="148"
              x2="485"
              y2="148"
              stroke={contactClosed ? "#10B981" : "#475569"}
              strokeWidth="3"
            />
            <rect
              x="485"
              y="124"
              width="66"
              height="48"
              rx="8"
              fill={contactClosed ? "rgba(245,158,11,0.22)" : "#1E293B"}
              stroke={contactClosed ? "#F59E0B" : "#475569"}
              strokeWidth="2"
            />
            <text
              x="518"
              y="152"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono font-semibold"
            >
              {contactClosed ? "HEATER" : "OFF"}
            </text>
            <text
              x="235"
              y="248"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              {tempC > 20
                ? "Brass expands ~58% more than steel → bends downward to break circuit!"
                : "At 20°C reference, strip remains flat and closed."}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Linear Expansion ΔL vs. Temperature
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Differential = {(dlBrass - dlSteel).toFixed(3)} mm
            </span>
          </div>
          <svg
            viewBox="0 0 600 100"
            className="w-full h-24 block"
            role="img"
            aria-label="Brass vs steel expansion bars"
          >
            <text x="16" y="34" className="fill-amber-400 text-[11px] font-mono">
              Brass
            </text>
            <rect
              x="88"
              y="20"
              width={Math.max(6, Math.abs(dlBrass) * 800)}
              height="18"
              rx="4"
              fill="#F59E0B"
            />
            <text
              x={96 + Math.max(6, Math.abs(dlBrass) * 800)}
              y="34"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {dlBrass.toFixed(3)} mm
            </text>
            <text x="16" y="72" className="fill-slate-400 text-[11px] font-mono">
              Steel
            </text>
            <rect
              x="88"
              y="58"
              width={Math.max(6, Math.abs(dlSteel) * 800)}
              height="18"
              rx="4"
              fill="#94A3B8"
            />
            <text
              x={96 + Math.max(6, Math.abs(dlSteel) * 800)}
              y="72"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {dlSteel.toFixed(3)} mm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Strip Temperature"
            valueDisplay={`${tempC} °C`}
            min={0}
            max={120}
            step={2}
            value={tempC}
            onChange={setTempC}
          />
          <RangeControl
            label="Thermostat Cutoff"
            valueDisplay={`${setpointC} °C`}
            min={30}
            max={100}
            step={5}
            value={setpointC}
            onChange={setSetpointC}
          />
          <RangeControl
            label="Initial Length (L₀)"
            valueDisplay={`${l0Mm} mm`}
            min={100}
            max={300}
            step={20}
            value={l0Mm}
            onChange={setL0Mm}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        contactClosed ? "Circuit Closed — Heater Active" : "Cutoff Reached — Strip Bent Open"
      }
      dynamicInsightBody={`At ${tempC}°C (ΔT = ${deltaT >= 0 ? "+" : ""}${deltaT}°C), brass expands ${dlBrass.toFixed(3)} mm vs steel ${dlSteel.toFixed(3)} mm, bending the bimetallic contact tip away once T ≥ ${setpointC}°C.`}
      observationSummary={`T=${tempC}°C, Set=${setpointC}°C -> Brass=${dlBrass.toFixed(3)}mm, Relay=${contactClosed ? "ON" : "OFF"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Pinhole Camera & Shadows
export function ShadowFormationPinholeSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["shadow-formation-pinhole"];
  const [objectDistCm, setObjectDistCm] = useState(30);
  const [screenDistCm, setScreenDistCm] = useState(18);
  const [apertureMm, setApertureMm] = useState(2);

  const objectHeightCm = 12;
  const imageHeightCm = (objectHeightCm * screenDistCm) / objectDistCm;
  const mag = screenDistCm / objectDistCm;

  const pinX = 290;
  const objX = pinX - objectDistCm * 4;
  const scrX = pinX + screenDistCm * 5;
  const objTopY = 140 - 44;
  const objBotY = 140 + 44;
  const imgBotY = 140 + 44 * mag;
  const imgTopY = 140 - 44 * mag;

  const metrics: MetricSnapshot[] = [
    { label: "Image Height (h_i)", value: imageHeightCm.toFixed(1), unit: "cm (Inverted)" },
    {
      label: "Magnification",
      value: `${mag.toFixed(2)}×`,
      unit: mag >= 1 ? "Enlarged" : "Reduced",
    },
    { label: "Aperture Size", value: `${apertureMm}`, unit: "mm" },
    {
      label: "Sharpness",
      value: apertureMm <= 3 ? "Crisp Focus" : "Blurred Overlap",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setObjectDistCm(30);
        setScreenDistCm(18);
        setApertureMm(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Pinhole camera ray tracing diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Rectilinear Light Propagation · d_o = {objectDistCm} cm · d_i = {screenDistCm} cm ·
              Inverted h_i = {imageHeightCm.toFixed(1)} cm
            </text>
            {/* Candle Object */}
            <line
              x1={objX}
              y1={objBotY}
              x2={objX}
              y2={objTopY + 12}
              stroke="#E2E8F0"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <polygon
              points={`${objX},${objTopY} ${objX - 6},${objTopY + 14} ${objX + 6},${objTopY + 14}`}
              fill="#F59E0B"
            />
            {/* Pinhole Screen */}
            <line
              x1={pinX}
              y1="42"
              x2={pinX}
              y2={140 - apertureMm * 2.5}
              stroke="#64748B"
              strokeWidth="6"
            />
            <line
              x1={pinX}
              y1={140 + apertureMm * 2.5}
              x2={pinX}
              y2="238"
              stroke="#64748B"
              strokeWidth="6"
            />
            {/* Viewing Screen */}
            <rect
              x={scrX}
              y="42"
              width="10"
              height="196"
              rx="2"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />
            {/* Crossing Straight Light Rays */}
            <line
              x1={objX}
              y1={objTopY}
              x2={scrX}
              y2={Math.min(234, imgBotY)}
              stroke="#FBBF24"
              strokeWidth="1.8"
            />
            <line
              x1={objX}
              y1={objBotY}
              x2={scrX}
              y2={Math.max(46, imgTopY)}
              stroke="#38BDF8"
              strokeWidth="1.8"
            />
            {/* Inverted Image */}
            <line
              x1={scrX + 5}
              y1={Math.max(48, imgTopY)}
              x2={scrX + 5}
              y2={Math.min(232, imgBotY) - 6}
              stroke="#E2E8F0"
              strokeWidth={3 + apertureMm * 0.7}
              opacity={Math.max(0.35, 1 - apertureMm * 0.08)}
            />
            <circle
              cx={scrX + 5}
              cy={Math.min(232, imgBotY)}
              r={4 + apertureMm * 0.7}
              fill="#F59E0B"
              opacity={Math.max(0.4, 1 - apertureMm * 0.07)}
            />
            <text
              x={objX}
              y="258"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              Candle
            </text>
            <text
              x={pinX}
              y="258"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Pinhole ({apertureMm} mm)
            </text>
            <text
              x={scrX + 5}
              y="258"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              Inverted Image
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex flex-wrap justify-between gap-2">
          <span>
            Ratio Proof: h_i / h_o = {imageHeightCm.toFixed(1)} / {objectHeightCm} ={" "}
            {(imageHeightCm / objectHeightCm).toFixed(2)}
          </span>
          <span>
            d_i / d_o = {screenDistCm} / {objectDistCm} = {mag.toFixed(2)}
          </span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Object Distance (d_o)"
            valueDisplay={`${objectDistCm} cm`}
            min={15}
            max={55}
            step={1}
            value={objectDistCm}
            onChange={setObjectDistCm}
          />
          <RangeControl
            label="Camera Depth (d_i)"
            valueDisplay={`${screenDistCm} cm`}
            min={10}
            max={35}
            step={1}
            value={screenDistCm}
            onChange={setScreenDistCm}
          />
          <RangeControl
            label="Pinhole Diameter"
            valueDisplay={`${apertureMm} mm`}
            min={1}
            max={10}
            step={1}
            value={apertureMm}
            onChange={setApertureMm}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Pinhole Cameras Invert Images Without a Lens"
      dynamicInsightBody={`Rays from the top flame travel straight downward through the ${apertureMm} mm pinhole to hit the lower screen. ${apertureMm > 4 ? "Widening the hole lets overlapping cones blur the image." : "A tight pinhole locks rays to a crisp inverted projection."}`}
      observationSummary={`do=${objectDistCm}cm, di=${screenDistCm}cm, hole=${apertureMm}mm -> hi=${imageHeightCm.toFixed(1)}cm (${mag.toFixed(2)}x)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Energy Transformations & Sankey Efficiency Flow
export function EnergyTransformationsPendulumSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["energy-transformations-pendulum"];
  const [device, setDevice] = useState<"led" | "incandescent" | "motor" | "solar">("led");
  const [inputJ, setInputJ] = useState(100);

  const DEVICES = {
    led: { name: "LED Lamp", outLabel: "Visible Light", wasteLabel: "Waste Heat", eff: 0.78 },
    incandescent: {
      name: "Filament Bulb",
      outLabel: "Visible Light",
      wasteLabel: "Waste Heat",
      eff: 0.12,
    },
    motor: {
      name: "Electric Motor",
      outLabel: "Kinetic Motion",
      wasteLabel: "Friction + Heat",
      eff: 0.84,
    },
    solar: {
      name: "Solar Cell",
      outLabel: "Electrical Energy",
      wasteLabel: "Reflected + Heat",
      eff: 0.22,
    },
  };
  const info = DEVICES[device];
  const usefulJ = inputJ * info.eff;
  const wasteJ = inputJ - usefulJ;

  const metrics: MetricSnapshot[] = [
    { label: "Total Input", value: `${inputJ}`, unit: "J" },
    { label: info.outLabel, value: usefulJ.toFixed(1), unit: "J" },
    { label: info.wasteLabel, value: wasteJ.toFixed(1), unit: "J" },
    { label: "Efficiency (η)", value: `${(info.eff * 100).toFixed(0)}%`, unit: "useful" },
  ];

  const inH = 120;
  const useH = Math.max(12, inH * info.eff);
  const wstH = Math.max(12, inH - useH);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setDevice("led");
        setInputJ(100);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Sankey energy transformation diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Sankey Energy Conservation · {info.name} · {inputJ} J In = {usefulJ.toFixed(1)} J +{" "}
              {wasteJ.toFixed(1)} J
            </text>
            {/* Input Bar */}
            <rect x="44" y="78" width="150" height={inH} rx="6" fill="#38BDF8" fillOpacity="0.82" />
            <text
              x="119"
              y="142"
              textAnchor="middle"
              className="fill-slate-950 text-[12px] font-mono font-bold"
            >
              Input {inputJ} J
            </text>
            {/* Useful Ribbon */}
            <path
              d={`M 194 78 C 290 78, 300 56, 396 56 L 396 ${56 + useH} C 300 ${56 + useH}, 290 ${78 + useH}, 194 ${78 + useH} Z`}
              fill="#10B981"
              fillOpacity="0.82"
            />
            <text
              x="408"
              y={56 + useH / 2 + 4}
              className="fill-emerald-300 text-[11px] font-mono font-semibold"
            >
              {info.outLabel}: {usefulJ.toFixed(1)} J ({(info.eff * 100).toFixed(0)}%)
            </text>
            {/* Waste Ribbon */}
            <path
              d={`M 194 ${78 + useH} C 280 ${78 + useH}, 290 170, 396 170 L 396 ${170 + wstH} C 290 ${170 + wstH}, 280 ${78 + inH}, 194 ${78 + inH} Z`}
              fill="#F43F5E"
              fillOpacity="0.78"
            />
            <text
              x="408"
              y={170 + wstH / 2 + 4}
              className="fill-rose-300 text-[11px] font-mono font-semibold"
            >
              {info.wasteLabel}: {wasteJ.toFixed(1)} J ({((1 - info.eff) * 100).toFixed(0)}%)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Conservation Check: Useful + Waste = {(usefulJ + wasteJ).toFixed(1)} J (100% accounted)
          </span>
          <span>
            LED saves {((0.78 - 0.12) * inputJ).toFixed(0)} J thermal waste vs Filament Bulb
          </span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Energy Converter Device"
            value={device}
            onChange={setDevice}
            options={[
              { id: "led", label: "LED Lamp (78%)" },
              { id: "incandescent", label: "Bulb (12%)" },
              { id: "motor", label: "Motor (84%)" },
              { id: "solar", label: "Solar (22%)" },
            ]}
          />
          <RangeControl
            label="Input Energy (J)"
            valueDisplay={`${inputJ} J`}
            min={50}
            max={500}
            step={25}
            value={inputJ}
            onChange={setInputJ}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.name}: ${(info.eff * 100).toFixed(0)}% Efficient`}
      dynamicInsightBody={`Out of ${inputJ} J supplied, ${usefulJ.toFixed(1)} J converts into ${info.outLabel.toLowerCase()} while ${wasteJ.toFixed(1)} J spreads into ${info.wasteLabel.toLowerCase()}.`}
      observationSummary={`${info.name}, E_in=${inputJ}J -> Useful=${usefulJ.toFixed(1)}J (${(info.eff * 100).toFixed(0)}%)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Sea Breeze & Land Breeze Convection Cells
export function ConvectionSeaLandBreezeSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["convection-sea-land-breeze"];
  const [timeOfDay, setTimeOfDay] = useState<"day" | "night">("day");
  const [sunStrength, setSunStrength] = useState(80);
  const [tick, setTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTick((t) => (t + dt * 0.6) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const landTemp =
    timeOfDay === "day" ? Math.round(22 + sunStrength * 0.22) : Math.round(18 - sunStrength * 0.06);
  const seaTemp = timeOfDay === "day" ? 23 : 22;
  const deltaT = Math.abs(landTemp - seaTemp);
  const windKmh = Math.round(6 + deltaT * 1.6);

  const metrics: MetricSnapshot[] = [
    { label: "Land Surface Temp", value: `${landTemp}`, unit: "°C" },
    { label: "Sea Water Temp", value: `${seaTemp}`, unit: "°C" },
    {
      label: "Coastal Wind",
      value: timeOfDay === "day" ? "Sea → Land" : "Land → Sea",
      unit: `${windKmh} km/h`,
    },
    {
      label: "Rising Air Zone",
      value: timeOfDay === "day" ? "Over Warm Land" : "Over Warm Sea",
      unit: "Low Pressure",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTimeOfDay("day");
        setSunStrength(80);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Coastal convection cell showing sea breeze and land breeze"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {timeOfDay === "day" ? "DAYTIME SEA BREEZE" : "NIGHTTIME LAND BREEZE"} · Land{" "}
              {landTemp}°C vs Sea {seaTemp}°C
            </text>
            {/* Sun or Moon */}
            <circle
              cx="490"
              cy="60"
              r="22"
              fill={timeOfDay === "day" ? "#F59E0B" : "#CBD5E1"}
              fillOpacity="0.88"
            />
            {/* Land Left & Sea Right */}
            <rect
              x="24"
              y="196"
              width="265"
              height="62"
              rx="6"
              fill={timeOfDay === "day" ? "#92400E" : "#451A03"}
            />
            <rect x="289" y="204" width="267" height="54" rx="6" fill="#0369A1" />
            <text
              x="155"
              y="232"
              textAnchor="middle"
              className="fill-amber-200 text-[11px] font-mono font-semibold"
            >
              SANDY LAND ({landTemp}°C)
            </text>
            <text
              x="422"
              y="232"
              textAnchor="middle"
              className="fill-sky-200 text-[11px] font-mono font-semibold"
            >
              OCEAN WATER ({seaTemp}°C)
            </text>
            {/* Convection Loop */}
            <ellipse
              cx="290"
              cy="132"
              rx="165"
              ry="52"
              fill="none"
              stroke={timeOfDay === "day" ? "#38BDF8" : "#F59E0B"}
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            {[0, 0.25, 0.5, 0.75].map((off, idx) => {
              const p = (tick + off) % 1;
              const ang = (timeOfDay === "day" ? 1 : -1) * p * Math.PI * 2;
              const px = 290 + 165 * Math.cos(ang);
              const py = 132 + 52 * Math.sin(ang);
              return (
                <circle key={idx} cx={px} cy={py} r="5.5" fill={py < 132 ? "#F43F5E" : "#38BDF8"} />
              );
            })}
            <text
              x="290"
              y="136"
              textAnchor="middle"
              className="fill-slate-200 text-[11px] font-mono font-semibold"
            >
              {timeOfDay === "day"
                ? "← Cool Sea Breeze Along Beach"
                : "Cool Land Breeze Out to Sea →"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Specific Heat Effect: Land heats/cools ~5× faster than ocean water</span>
          <span>
            ΔT = {deltaT}°C → {windKmh} km/h breeze
          </span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Time of Day"
            value={timeOfDay}
            onChange={setTimeOfDay}
            options={[
              { id: "day", label: "Sunny Day (Sea Breeze)" },
              { id: "night", label: "Clear Night (Land Breeze)" },
            ]}
          />
          <RangeControl
            label="Heating / Cooling Contrast"
            valueDisplay={`${sunStrength}%`}
            min={20}
            max={100}
            step={5}
            value={sunStrength}
            onChange={setSunStrength}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        timeOfDay === "day"
          ? "Warm Land Drives Onshore Sea Breeze"
          : "Warmer Ocean Reverses Breeze Offshore"
      }
      dynamicInsightBody={
        timeOfDay === "day"
          ? `Sunlight warms sand to ${landTemp}°C while sea stays ${seaTemp}°C. Warm air rises over land and cooler dense air glides inland from the ocean.`
          : `At night land radiates heat rapidly down to ${landTemp}°C while ocean retains ${seaTemp}°C. Air rises over the warmer sea, pulling a cool breeze off the beach.`
      }
      observationSummary={`${timeOfDay} -> Land=${landTemp}°C, Sea=${seaTemp}°C, Wind=${windKmh}km/h`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Electric Bell & Solenoid Interrupter Circuit
export function ElectricBellRelaySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["electric-bell-relay"];
  const [switchClosed, setSwitchClosed] = useState(true);
  const [voltage, setVoltage] = useState(9);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!switchClosed) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * (1.8 + voltage * 0.25)) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [switchClosed, voltage]);

  const hammerEngaged = switchClosed && phase < 0.5;
  const strikesPerSec = switchClosed ? Math.round(4 + voltage * 1.2) : 0;

  const metrics: MetricSnapshot[] = [
    { label: "Supply Voltage", value: `${voltage}`, unit: "V" },
    {
      label: "Electromagnet",
      value: hammerEngaged ? "MAGNETIZED" : "DEMAGNETIZED",
      unit: undefined,
    },
    {
      label: "Contact Screw",
      value: hammerEngaged ? "BROKEN (Open)" : "TOUCHING",
      unit: undefined,
    },
    { label: "Ring Rate", value: `${strikesPerSec}`, unit: "strikes/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={switchClosed}
      onTogglePlay={() => setSwitchClosed((s) => !s)}
      onReset={() => {
        setSwitchClosed(true);
        setVoltage(9);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Electric bell electromagnet and make-and-break contact"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Electric Bell Relay ·{" "}
              {switchClosed
                ? hammerEngaged
                  ? "Coil Pulls Hammer → Contact Opens!"
                  : "Spring Returns Armature → Contact Closes"
                : "Push Switch Open (Idle)"}
            </text>
            {/* Gong */}
            <circle cx="445" cy="140" r="44" fill="#334155" stroke="#F59E0B" strokeWidth="3" />
            <text
              x="445"
              y="144"
              textAnchor="middle"
              className="fill-amber-200 text-[11px] font-mono font-semibold"
            >
              GONG
            </text>
            {/* Solenoid Coil */}
            <rect
              x="170"
              y="102"
              width="84"
              height="76"
              rx="8"
              fill={hammerEngaged ? "rgba(56,189,248,0.28)" : "#1E293B"}
              stroke={hammerEngaged ? "#38BDF8" : "#475569"}
              strokeWidth="2.5"
            />
            <text
              x="212"
              y="144"
              textAnchor="middle"
              className="fill-sky-200 text-[11px] font-mono font-semibold"
            >
              {hammerEngaged ? "COIL ON" : "COIL OFF"}
            </text>
            {/* Soft Iron Armature + Hammer */}
            <line
              x1="312"
              y1="215"
              x2={hammerEngaged ? 344 : 312}
              y2="112"
              stroke="#E2E8F0"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx={hammerEngaged ? 396 : 344}
              cy="138"
              r="10"
              fill={hammerEngaged ? "#10B981" : "#94A3B8"}
            />
            {/* Contact Screw */}
            <line
              x1="254"
              y1="212"
              x2="312"
              y2="212"
              stroke={hammerEngaged ? "#F43F5E" : "#10B981"}
              strokeWidth="2.5"
              strokeDasharray={hammerEngaged ? "3 3" : undefined}
            />
            <text
              x="283"
              y="232"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Contact Screw
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Self-Interrupting Cycle: Close Switch → Magnetic Pull → Strike Gong &amp; Break Contact
            → Repeat
          </span>
          <span>{strikesPerSec} Hz</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Push-Button Switch"
            value={switchClosed ? "on" : "off"}
            onChange={(v) => setSwitchClosed(v === "on")}
            options={[
              { id: "on", label: "Hold Bell Button (Ringing)" },
              { id: "off", label: "Release Button (Off)" },
            ]}
          />
          <RangeControl
            label="Battery Voltage"
            valueDisplay={`${voltage} V`}
            min={3}
            max={15}
            step={1}
            value={voltage}
            onChange={setVoltage}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        switchClosed
          ? `Make-and-Break Cycle Running at ${strikesPerSec} Strikes/s`
          : "Switch Open — Circuit Broken"
      }
      dynamicInsightBody="When the armature slams forward to strike the gong, it pulls away from the contact screw—cutting its own current so a spring snaps it right back to start the next ring."
      observationSummary={`Switch=${switchClosed ? "ON" : "OFF"}, V=${voltage}V -> ${strikesPerSec} strikes/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
