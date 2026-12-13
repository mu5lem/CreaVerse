import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PressureForceAreaSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PressureForceAreaSim({ onSaveObservation }: PressureForceAreaSimProps) {
  const topic = TOPIC_MAP["pressure-force-area"];
  const [forceIn, setForceIn] = useState(120);
  const [areaIn, setAreaIn] = useState(4);
  const [areaOut, setAreaOut] = useState(24);

  const calc = useMemo(() => {
    const pressureKPa = (forceIn / areaIn) * 10; // scaled N/cm^2 -> kPa
    const forceOut = forceIn * (areaOut / areaIn);
    const ratio = areaOut / areaIn;
    const strokeInCm = 12;
    const liftOutCm = strokeInCm / ratio;
    return { pressureKPa, forceOut, ratio, strokeInCm, liftOutCm };
  }, [forceIn, areaIn, areaOut]);

  const metrics: MetricSnapshot[] = [
    { label: "Hydraulic Pressure", value: calc.pressureKPa.toFixed(1), unit: "kPa" },
    { label: "Input Push F₁", value: `${forceIn}`, unit: "N" },
    { label: "Output Lift F₂", value: calc.forceOut.toFixed(0), unit: "N" },
    {
      label: "Force Multiplier",
      value: `${calc.ratio.toFixed(1)}×`,
      unit: `lift ${calc.liftOutCm.toFixed(1)}cm`,
    },
  ];

  const leftW = 36 + areaIn * 5;
  const rightW = 55 + areaOut * 3.4;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setForceIn(120);
        setAreaIn(4);
        setAreaOut(24);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Pascal hydraulic press multiplying input force"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Pascal Hydraulic Press · P = {calc.pressureKPa.toFixed(1)} kPa equal throughout
              incompressible fluid
            </text>

            {/* U-tube hydraulic fluid */}
            <path
              d={`M ${135 - leftW / 2} 145 L ${135 - leftW / 2} 240 L ${405 + rightW / 2} 240 L ${405 + rightW / 2} 135`}
              fill="none"
              stroke="#64748B"
              strokeWidth="4"
            />
            <rect
              x={135 - leftW / 2 + 2}
              y="155"
              width={leftW - 4}
              height="83"
              fill="#0284C7"
              fillOpacity="0.45"
            />
            <rect
              x={135 - leftW / 2 + 2}
              y="202"
              width={405 - 135 + rightW / 2 + leftW / 2 - 4}
              height="36"
              fill="#0284C7"
              fillOpacity="0.45"
            />
            <rect
              x={405 - rightW / 2 + 2}
              y="142"
              width={rightW - 4}
              height="96"
              fill="#0284C7"
              fillOpacity="0.45"
            />

            {/* Left Input Piston */}
            <rect
              x={135 - leftW / 2 + 3}
              y="138"
              width={leftW - 6}
              height="17"
              rx="2"
              fill="#F59E0B"
            />
            <line x1="135" y1="68" x2="135" y2="134" stroke="#F59E0B" strokeWidth="4" />
            <polygon points="128,125 142,125 135,137" fill="#F59E0B" />
            <text
              x="135"
              y="56"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono"
            >
              F₁ = {forceIn} N (A₁={areaIn} cm²)
            </text>

            {/* Right Output Piston & Car Weight */}
            <rect
              x={405 - rightW / 2 + 3}
              y="124"
              width={rightW - 6}
              height="18"
              rx="2"
              fill="#10B981"
            />
            <rect
              x={405 - 48}
              y="82"
              width="96"
              height="38"
              rx="6"
              fill="#1E293B"
              stroke="#10B981"
              strokeWidth="1.8"
            />
            <text
              x="405"
              y="105"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              Load {calc.forceOut.toFixed(0)} N
            </text>
            <text
              x="405"
              y="68"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              A₂ = {areaOut} cm²
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Work Conservation Trade-Off (F₁·d₁ = F₂·d₂)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">12 cm input stroke</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Input Work (F₁ × 0.12 m)
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {(forceIn * 0.12).toFixed(1)} J
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Output Lift Height d₂
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {calc.liftOutCm.toFixed(2)} cm
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Input Force (F₁)</span>
              <span className="font-mono text-[var(--foreground)]">{forceIn} N</span>
            </div>
            <input
              type="range"
              min={20}
              max={300}
              step={10}
              value={forceIn}
              onChange={(e) => setForceIn(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Input Piston Area (A₁)</span>
              <span className="font-mono text-[var(--foreground)]">{areaIn} cm²</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={areaIn}
              onChange={(e) => setAreaIn(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Output Piston Area (A₂)</span>
              <span className="font-mono text-[var(--foreground)]">{areaOut} cm²</span>
            </div>
            <input
              type="range"
              min={8}
              max={40}
              step={2}
              value={areaOut}
              onChange={(e) => setAreaOut(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Hydraulic Advantage: ${calc.ratio.toFixed(1)}× Force`}
      dynamicInsightBody={`Applying ${forceIn} N onto ${areaIn} cm² creates ${calc.pressureKPa.toFixed(1)} kPa of uniform fluid pressure, lifting ${calc.forceOut.toFixed(0)} N on the ${areaOut} cm² piston—while trading stroke distance (${calc.liftOutCm.toFixed(1)} cm lift per 12 cm push).`}
      observationSummary={`Hydraulic Press: F1=${forceIn}N, A1=${areaIn}cm², A2=${areaOut}cm², F2=${calc.forceOut.toFixed(0)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
