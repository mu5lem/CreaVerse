import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface FrictionRampsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SURFACES = [
  { id: "ice", name: "Wet Ice", mu: 0.08, color: "#38BDF8" },
  { id: "wood", name: "Smooth Wood", mu: 0.28, color: "#D97706" },
  { id: "rubber", name: "Rubber Grip", mu: 0.62, color: "#64748B" },
];

export function FrictionRampsSim({ onSaveObservation }: FrictionRampsSimProps) {
  const topic = TOPIC_MAP["friction-ramps"];
  const [angleDeg, setAngleDeg] = useState(26);
  const [surfaceId, setSurfaceId] = useState("wood");
  const [massKg, setMassKg] = useState(5.0);
  const [isPlaying, setIsPlaying] = useState(true);

  const slideRef = useRef(0.08);
  const velRef = useRef(0);
  const [posFrac, setPosFrac] = useState(0.08);

  const surf = useMemo(() => SURFACES.find((s) => s.id === surfaceId) ?? SURFACES[1], [surfaceId]);
  const g = 9.81;
  const rad = (angleDeg * Math.PI) / 180;
  const fgParallel = massKg * g * Math.sin(rad);
  const normalN = massKg * g * Math.cos(rad);
  const maxFrictionN = surf.mu * normalN;
  const slides = fgParallel > maxFrictionN;
  const netForceN = slides ? fgParallel - maxFrictionN : 0;
  const accelMs2 = netForceN / massKg;

  useEffect(() => {
    slideRef.current = 0.1;
    velRef.current = 0;
    setPosFrac(0.1);
  }, [angleDeg, surfaceId, massKg]);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (slides) {
        velRef.current += accelMs2 * dt * 0.12;
        slideRef.current += velRef.current * dt;
        if (slideRef.current > 0.86) {
          slideRef.current = 0.1;
          velRef.current = 0;
        }
        setPosFrac(slideRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [accelMs2, isPlaying, slides]);

  const rampLen = 360;
  const x0 = 130;
  const y0 = 236;
  const topX = x0 + Math.cos(rad) * rampLen;
  const topY = y0 - Math.sin(rad) * rampLen;

  // Block sits along ramp from top (posFrac=0.1) toward bottom (posFrac=0.86)
  const bx = topX - Math.cos(rad) * rampLen * posFrac;
  const by = topY + Math.sin(rad) * rampLen * posFrac;

  const accelCurve = useMemo(() => {
    const pts: string[] = [];
    for (let a = 0; a <= 55; a += 2) {
      const r = (a * Math.PI) / 180;
      const acc = Math.max(0, g * (Math.sin(r) - surf.mu * Math.cos(r)));
      const x = 44 + (a / 55) * 530;
      const y = 132 - (acc / 8.5) * 106;
      pts.push(`${a === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [surf.mu]);

  const criticalDeg = (Math.atan(surf.mu) * 180) / Math.PI;

  const metrics: MetricSnapshot[] = [
    { label: "Ramp Acceleration", value: accelMs2.toFixed(2), unit: "m/s²" },
    { label: "Gravity Downslope", value: fgParallel.toFixed(1), unit: "N" },
    { label: "Friction Opposing", value: Math.min(fgParallel, maxFrictionN).toFixed(1), unit: "N" },
    { label: "Slip Threshold", value: `${criticalDeg.toFixed(1)}°`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setAngleDeg(26);
        setSurfaceId("wood");
        setMassKg(5.0);
        slideRef.current = 0.1;
        velRef.current = 0;
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Inclined plane friction diagram"
          >
            {/* Ramp wedge */}
            <polygon
              points={`${x0},${y0} ${topX},${y0} ${topX},${topY}`}
              fill="#1E293B"
              stroke={surf.color}
              strokeWidth="2.5"
            />
            {/* Block */}
            <g transform={`translate(${bx}, ${by}) rotate(${-angleDeg})`}>
              <rect
                x="-22"
                y="-34"
                width="44"
                height="32"
                rx="4"
                fill="#EA580C"
                stroke="#F8FAFC"
                strokeWidth="1.5"
              />
              <text x="0" y="-14" textAnchor="middle" className="fill-white text-[10px] font-mono">
                {massKg}kg
              </text>
              {/* Downslope gravity arrow */}
              <line
                x1="-22"
                y1="-18"
                x2={-22 - Math.min(58, fgParallel * 1.1)}
                y2="-18"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              {/* Upslope friction arrow */}
              <line
                x1="22"
                y1="-18"
                x2={22 + Math.min(58, Math.min(fgParallel, maxFrictionN) * 1.1)}
                y2="-18"
                stroke="#F43F5E"
                strokeWidth="2.5"
              />
            </g>

            <text x="24" y="28" className="fill-slate-200 text-xs font-mono">
              {slides
                ? `Sliding (a = ${accelMs2.toFixed(2)} m/s²)`
                : `Static Friction Holds (θ ≤ ${criticalDeg.toFixed(1)}°)`}
            </text>
            <text x={x0 + 36} y={y0 - 8} className="fill-amber-300 text-xs font-mono">
              θ = {angleDeg}°
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Downslope Acceleration vs. Ramp Angle ({surf.name}, μ = {surf.mu})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Slips above {criticalDeg.toFixed(1)}°
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Ramp acceleration curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={accelCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={44 + (angleDeg / 55) * 530}
              cy={132 - (accelMs2 / 8.5) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0° (Flat)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              55° Steep
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Ramp Surface (μ)
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {SURFACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSurfaceId(s.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    surfaceId === s.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s.name.split(" ")[1] ?? s.name}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Ramp Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={4}
              max={50}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Block Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{massKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        slides ? `Sliding at ${accelMs2.toFixed(2)} m/s²` : "Held Still by Friction"
      }
      dynamicInsightBody={
        slides
          ? `At ${angleDeg}° on ${surf.name} (μ=${surf.mu}), gravity along the ramp (${fgParallel.toFixed(
              1,
            )} N) overcomes friction (${maxFrictionN.toFixed(1)} N), accelerating the block downward.`
          : `At ${angleDeg}°, downslope gravity (${fgParallel.toFixed(
              1,
            )} N) is too weak to beat ${surf.name}’s friction limit. Tilt past ${criticalDeg.toFixed(1)}° to start sliding.`
      }
      observationSummary={`${surf.name} @ ${angleDeg}° (${massKg}kg) -> a=${accelMs2.toFixed(2)} m/s²`}
      onSaveObservation={onSaveObservation}
    />
  );
}
