import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PulleySystemsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PulleySystemsSim({ onSaveObservation }: PulleySystemsSimProps) {
  const topic = TOPIC_MAP["pulley-systems"];
  const [strands, setStrands] = useState(2); // 1, 2, 3, or 4 supporting ropes
  const [loadMassKg, setLoadMassKg] = useState(24);
  const [liftHeightM, setLiftHeightM] = useState(1.5);

  const weightN = loadMassKg * 9.81;
  const effortN = weightN / strands;
  const ropePulledM = liftHeightM * strands;
  const workJ = weightN * liftHeightM;

  const blockLiftPx = (liftHeightM / 3.0) * 84;
  const crateY = 216 - blockLiftPx;

  const metrics: MetricSnapshot[] = [
    { label: "Effort Force Needed", value: effortN.toFixed(1), unit: "N" },
    { label: "Load Weight", value: weightN.toFixed(1), unit: "N" },
    { label: "Rope Pulled", value: ropePulledM.toFixed(1), unit: "m" },
    { label: "Work Done (W = F·d)", value: `${Math.round(workJ)}`, unit: "J" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setStrands(2);
        setLoadMassKg(24);
        setLiftHeightM(1.5);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Pulley block and tackle rig"
          >
            {/* Ceiling beam */}
            <rect x="140" y="18" width="360" height="14" rx="4" fill="#475569" />

            {/* Top fixed pulley wheel */}
            <circle cx="300" cy="56" r="22" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="300" cy="56" r="5" fill="#F59E0B" />

            {/* Movable pulley attached above crate when strands >= 2 */}
            {strands >= 2 && (
              <g>
                <circle
                  cx="300"
                  cy={crateY - 28}
                  r="18"
                  fill="#1E293B"
                  stroke="#38BDF8"
                  strokeWidth="3"
                />
                <line
                  x1="300"
                  y1={crateY - 10}
                  x2="300"
                  y2={crateY}
                  stroke="#CBD5E1"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {/* Supporting rope strands */}
            {Array.from({ length: strands }).map((_, i) => {
              const rx = 282 + (i / Math.max(1, strands - 1)) * 36;
              return (
                <line
                  key={i}
                  x1={rx}
                  y1={i % 2 === 0 ? 56 : 32}
                  x2={rx}
                  y2={strands === 1 ? crateY : crateY - 28}
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
              );
            })}

            {/* Pulling hand end of rope on right */}
            <line
              x1="322"
              y1="56"
              x2="390"
              y2={90 + ropePulledM * 14}
              stroke="#38BDF8"
              strokeWidth="2.8"
            />
            <circle cx="390" cy={90 + ropePulledM * 14} r="6" fill="#38BDF8" />
            <text x="404" y={94 + ropePulledM * 14} className="fill-sky-400 text-xs font-mono">
              Pull {effortN.toFixed(1)} N ({ropePulledM.toFixed(1)} m)
            </text>

            {/* Load Crate */}
            <rect
              x="264"
              y={crateY}
              width="72"
              height="44"
              rx="6"
              fill="#B45309"
              stroke="#FDE047"
              strokeWidth="1.5"
            />
            <text
              x="300"
              y={crateY + 26}
              textAnchor="middle"
              className="fill-white text-xs font-mono font-semibold"
            >
              {loadMassKg} kg
            </text>

            {/* Floor line */}
            <line x1="120" y1="262" x2="520" y2="262" stroke="#475569" strokeWidth="2" />
            <text x="144" y="250" className="fill-slate-400 text-[11px] font-mono">
              Height h = {liftHeightM.toFixed(1)} m · MA = {strands}×
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Force vs. Rope Distance Trade-off (Work Conserved = {Math.round(workJ)} J)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">MA = {strands}×</span>
          </div>
          <svg
            viewBox="0 0 600 94"
            className="w-full h-24 block"
            role="img"
            aria-label="Pulley force and distance bars"
          >
            <text x="8" y="34" className="fill-sky-600 dark:fill-sky-400 text-xs font-mono">
              Effort Force
            </text>
            <rect
              x="120"
              y="20"
              width={(effortN / Math.max(100, weightN)) * 340}
              height="16"
              rx="4"
              fill="#0284C7"
            />
            <text
              x={128 + (effortN / Math.max(100, weightN)) * 340}
              y="33"
              className="fill-current text-xs font-mono"
            >
              {effortN.toFixed(1)} N ({Math.round(100 / strands)}% of weight)
            </text>

            <text x="8" y="70" className="fill-amber-600 dark:fill-amber-400 text-xs font-mono">
              Rope Pulled
            </text>
            <rect
              x="120"
              y="56"
              width={(ropePulledM / 12) * 340}
              height="16"
              rx="4"
              fill="#D97706"
            />
            <text
              x={128 + (ropePulledM / 12) * 340}
              y="69"
              className="fill-current text-xs font-mono"
            >
              {ropePulledM.toFixed(1)} m ({strands}× lift height)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Supporting Rope Strands (MA)
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStrands(n)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    strands === n
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {n} {n === 1 ? "Rope" : "Ropes"}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Crate Mass</span>
              <span className="font-mono text-[var(--foreground)]">{loadMassKg} kg</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={2}
              value={loadMassKg}
              onChange={(e) => setLoadMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Target Lift Height (h)</span>
              <span className="font-mono text-[var(--foreground)]">{liftHeightM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.25}
              value={liftHeightM}
              onChange={(e) => setLiftHeightM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Ideal Mechanical Advantage = ${strands}×`}
      dynamicInsightBody={`Sharing the ${weightN.toFixed(
        1,
      )} N crate across ${strands} supporting rope segments cuts your pull force to ${effortN.toFixed(
        1,
      )} N, while requiring ${ropePulledM.toFixed(1)} m of rope so total work remains ${Math.round(workJ)} J.`}
      observationSummary={`${strands} ropes, ${loadMassKg}kg @ ${liftHeightM}m -> Effort=${effortN.toFixed(1)}N, Pull=${ropePulledM.toFixed(1)}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
