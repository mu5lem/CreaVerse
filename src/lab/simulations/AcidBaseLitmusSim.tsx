import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface AcidBaseLitmusSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SAMPLES = [
  { name: "Lemon Juice", pH: 2.2 },
  { name: "Black Coffee", pH: 5.0 },
  { name: "Pure Water", pH: 7.0 },
  { name: "Baking Soda", pH: 8.5 },
  { name: "Soapy Water", pH: 11.2 },
];

function phToColor(ph: number) {
  if (ph < 3) return "#EF4444";
  if (ph < 5) return "#F97316";
  if (ph < 6.5) return "#EAB308";
  if (ph <= 7.5) return "#22C55E";
  if (ph < 9.5) return "#06B6D4";
  if (ph < 11.5) return "#3B82F6";
  return "#7E22CE";
}

export function AcidBaseLitmusSim({ onSaveObservation }: AcidBaseLitmusSimProps) {
  const topic = TOPIC_MAP["acid-base-litmus"];
  const [ph, setPh] = useState(7.0);

  const pOH = 14 - ph;
  const hConc = Math.pow(10, -ph);
  const ohConc = Math.pow(10, -pOH);
  const col = phToColor(ph);
  const category = ph < 6.7 ? "Acidic" : ph > 7.3 ? "Basic (Alkaline)" : "Neutral";

  // Visual H+ vs OH- icon counts (total 20 tokens split log-scaled)
  const hTokens = Math.max(1, Math.min(19, Math.round(10 + (7 - ph) * 1.4)));
  const ohTokens = 20 - hTokens;

  const metrics: MetricSnapshot[] = [
    { label: "pH Level", value: ph.toFixed(1), unit: undefined },
    { label: "pOH Level", value: pOH.toFixed(1), unit: undefined },
    { label: "Classification", value: category.split(" ")[0], unit: undefined },
    { label: "[H⁺] Molarity", value: hConc.toExponential(1), unit: "M" },
  ];

  const barScale = useMemo(() => Math.max(1, ph, pOH), [pOH, ph]);
  void barScale;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPh(7.0)}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-around px-6">
          <svg
            viewBox="0 0 600 260"
            className="w-full h-full"
            role="img"
            aria-label="Universal indicator beaker and H+ OH- ions"
          >
            {/* Beaker */}
            <path
              d="M120 42h170v176a14 14 0 0 1-14 14H134a14 14 0 0 1-14-14V42z"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <rect x="123" y="92" width="164" height="137" rx="10" fill={col} fillOpacity="0.62" />

            {/* Universal indicator test strip dipped in */}
            <rect x="192" y="24" width="24" height="128" rx="4" fill="#F8FAFC" stroke="#64748B" />
            <rect x="192" y="92" width="24" height="60" rx="2" fill={col} />
            <text x="205" y="250" textAnchor="middle" className="fill-slate-200 text-xs font-mono">
              Indicator Color · pH {ph.toFixed(1)}
            </text>

            {/* Right: Ion Balance Grid */}
            <rect x="340" y="34" width="228" height="196" rx="14" fill="#0F172A" stroke="#334155" />
            <text
              x="454"
              y="58"
              textAnchor="middle"
              className="fill-slate-200 text-xs font-semibold"
            >
              Relative Ion Balance (H⁺ vs. OH⁻)
            </text>
            {Array.from({ length: 20 }).map((_, idx) => {
              const isH = idx < hTokens;
              const colIdx = idx % 5;
              const rowIdx = Math.floor(idx / 5);
              const ix = 376 + colIdx * 38;
              const iy = 88 + rowIdx * 34;
              return (
                <g key={idx}>
                  <circle
                    cx={ix}
                    cy={iy}
                    r="12"
                    fill={isH ? "#EF4444" : "#3B82F6"}
                    fillOpacity="0.85"
                  />
                  <text
                    x={ix}
                    y={iy + 3.5}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-mono font-bold"
                  >
                    {isH ? "H⁺" : "OH⁻"}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Universal Indicator Color Spectrum (pH 0 to 14)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              [OH⁻] = {ohConc.toExponential(1)} M
            </span>
          </div>
          <svg
            viewBox="0 0 600 76"
            className="w-full h-20 block"
            role="img"
            aria-label="pH color scale"
          >
            {Array.from({ length: 15 }).map((_, i) => (
              <g key={i}>
                <rect x={40 + i * 35} y="16" width="33" height="24" rx="4" fill={phToColor(i)} />
                <text
                  x={56 + i * 35}
                  y="56"
                  textAnchor="middle"
                  className="fill-current text-[10px] font-mono"
                >
                  {i}
                </text>
              </g>
            ))}
            <circle
              cx={40 + ph * 35 + 16}
              cy="28"
              r="7"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solution pH</span>
              <span className="font-mono text-[var(--foreground)]">{ph.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={13.5}
              step={0.1}
              value={ph}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Household Samples
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLES.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setPh(s.pH)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] hover:bg-[var(--secondary)] cursor-pointer"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${category} · ${hTokens} H⁺ vs. ${ohTokens} OH⁻`}
      dynamicInsightBody={
        ph < 6.7
          ? `At pH ${ph.toFixed(1)}, hydrogen ions (H⁺) strongly outnumber hydroxide ions (OH⁻), shifting universal indicator toward warm red/orange.`
          : ph > 7.3
            ? `At pH ${ph.toFixed(1)}, hydroxide ions (OH⁻) dominate, turning universal indicator cool blue/violet.`
            : `At pH ${ph.toFixed(1)}, H⁺ and OH⁻ concentrations balance equally near 10⁻⁷ M—neutral green.`
      }
      observationSummary={`pH ${ph.toFixed(1)} (${category}) -> [H⁺]=${hConc.toExponential(1)} M`}
      onSaveObservation={onSaveObservation}
    />
  );
}
