import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CirclePiCircumferenceSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CirclePiCircumferenceSim({ onSaveObservation }: CirclePiCircumferenceSimProps) {
  const topic = TOPIC_MAP["circle-pi-circumference"];
  const [radius, setRadius] = useState(3.0);
  const [unrollPct, setUnrollPct] = useState(100);

  const calc = useMemo(() => {
    const diameter = 2 * radius;
    const circumference = 2 * Math.PI * radius;
    const area = Math.PI * radius * radius;
    const ratioCD = circumference / diameter;
    return { diameter, circumference, area, ratioCD };
  }, [radius]);

  const metrics: MetricSnapshot[] = [
    { label: "Diameter (d = 2r)", value: calc.diameter.toFixed(2), unit: "units" },
    { label: "Circumference (C)", value: calc.circumference.toFixed(2), unit: "units" },
    { label: "Area (A = πr²)", value: calc.area.toFixed(2), unit: "sq u" },
    { label: "Ratio C / d", value: calc.ratioCD.toFixed(4), unit: "(π)" },
  ];

  const rPx = 18 + radius * 7.5;
  const unrolledPx = (calc.circumference / (2 * Math.PI * 6)) * 390 * (unrollPct / 100);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRadius(3.0);
        setUnrollPct(100);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Circle unrolling circumference along a number line"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Radius r = {radius.toFixed(1)} · C = 2πr = {calc.circumference.toFixed(2)} · Area =
              πr² = {calc.area.toFixed(2)}
            </text>

            {/* Rolling Circle */}
            <circle
              cx={90 + unrolledPx}
              cy={145 - rPx}
              r={rPx}
              fill="rgba(56, 189, 248, 0.2)"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            {/* Radius Vector */}
            <line
              x1={90 + unrolledPx}
              y1={145 - rPx}
              x2={90 + unrolledPx + rPx * Math.cos((unrollPct / 100) * Math.PI * 2 + Math.PI / 2)}
              y2={145 - rPx + rPx * Math.sin((unrollPct / 100) * Math.PI * 2 + Math.PI / 2)}
              stroke="#F59E0B"
              strokeWidth="2.2"
            />
            <circle cx={90 + unrolledPx} cy={145 - rPx} r="3.5" fill="#F59E0B" />
            <text
              x={90 + unrolledPx}
              y={136 - rPx * 2}
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              r = {radius.toFixed(1)}
            </text>

            {/* Ground Number Line & Unrolled Circumference Ribbon */}
            <line x1="65" y1="145" x2="515" y2="145" stroke="#475569" strokeWidth="1.5" />
            <line
              x1="90"
              y1="145"
              x2={90 + unrolledPx}
              y2="145"
              stroke="#10B981"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Diameter Tick Markers along ground (1d, 2d, 3d, πd) */}
            {[1, 2, 3].map((k) => {
              const dx = 90 + ((k * calc.diameter) / (2 * Math.PI * 6)) * 390;
              return (
                <g key={k}>
                  <line x1={dx} y1="140" x2={dx} y2="156" stroke="#94A3B8" strokeWidth="1.2" />
                  <text
                    x={dx}
                    y="168"
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono"
                  >
                    {k}d
                  </text>
                </g>
              );
            })}
            <text
              x={90 + unrolledPx}
              y="184"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono font-semibold"
            >
              {unrollPct === 100
                ? `π · d = ${calc.circumference.toFixed(2)}`
                : `${((unrollPct / 100) * calc.circumference).toFixed(2)}`}
            </text>

            {/* Area Sector Grid Demonstration */}
            <g transform="translate(80, 205)">
              <text x="0" y="0" className="fill-slate-300 text-[10px] font-mono">
                Pie Sectors Rearranged → Rectangle (Base ≈ πr, Height = r) ⇒ Area = πr² ={" "}
                {calc.area.toFixed(2)}
              </text>
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points={`${i * 20},14 ${i * 20 + 20},14 ${i * 20 + 10},44`}
                  fill={i % 2 === 0 ? "rgba(56, 189, 248, 0.55)" : "rgba(245, 158, 11, 0.55)"}
                  stroke="#0F172A"
                  strokeWidth="0.8"
                />
              ))}
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Linear C (2πr) vs. Quadratic Area (πr²) Scaling
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">C/d = π ≈ 3.1416</span>
          </div>
          <svg viewBox="0 0 500 96" className="w-full h-24 block">
            <line x1="36" y1="80" x2="480" y2="80" stroke="var(--border)" strokeWidth="1.2" />
            <path
              d={Array.from({ length: 25 })
                .map((_, i) => {
                  const r = 1 + (i / 24) * 5;
                  const x = 36 + ((r - 1) / 5) * 444;
                  const y = 80 - ((2 * Math.PI * r) / 120) * 70;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.2"
            />
            <path
              d={Array.from({ length: 25 })
                .map((_, i) => {
                  const r = 1 + (i / 24) * 5;
                  const x = 36 + ((r - 1) / 5) * 444;
                  const y = 80 - ((Math.PI * r * r) / 120) * 70;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <circle
              cx={36 + ((radius - 1) / 5) * 444}
              cy={80 - (calc.area / 120) * 70}
              r="4.5"
              fill="#F59E0B"
            />
            <text x="44" y="18" className="fill-sky-600 dark:fill-sky-400 text-[9px] font-mono">
              Area = πr²
            </text>
            <text
              x="44"
              y="32"
              className="fill-emerald-600 dark:fill-emerald-400 text-[9px] font-mono"
            >
              Circumference = 2πr
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Circle Radius (r)</span>
              <span className="font-mono text-[var(--foreground)]">{radius.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={6.0}
              step={0.2}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Roll &amp; Unwrap Progress
              </span>
              <span className="font-mono text-[var(--foreground)]">{unrollPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={unrollPct}
              onChange={(e) => setUnrollPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why C / d Always Equals π"
      dynamicInsightBody={`No matter how large you make radius r (${radius.toFixed(1)} units), one full roll spans ${calc.circumference.toFixed(2)} units—always π ≈ 3.1416 times the diameter (${calc.diameter.toFixed(2)}).`}
      observationSummary={`Circle: r=${radius.toFixed(1)}, d=${calc.diameter.toFixed(2)}, C=${calc.circumference.toFixed(2)}, A=${calc.area.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
