import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface RustingCombustionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function RustingCombustionSim({ onSaveObservation }: RustingCombustionSimProps) {
  const topic = TOPIC_MAP["rusting-combustion"];
  const [tubeCondition, setTubeCondition] = useState<
    "air-water" | "dry-air" | "boiled-oil" | "salt-water"
  >("air-water");
  const [daysElapsed, setDaysElapsed] = useState(5);

  const rustRatePerDay =
    tubeCondition === "salt-water" ? 18 : tubeCondition === "air-water" ? 11 : 0;

  const rustPct = Math.min(100, rustRatePerDay * daysElapsed);
  const oxygenConsumedPct = Number((rustPct * 0.21).toFixed(1));

  const comparison = [
    { id: "dry-air", label: "Dry Air (CaCl₂)", pct: 0 },
    { id: "boiled-oil", label: "Boiled + Oil", pct: 0 },
    { id: "air-water", label: "Air + Tap Water", pct: Math.min(100, 11 * daysElapsed) },
    { id: "salt-water", label: "Air + Salt Water", pct: Math.min(100, 18 * daysElapsed) },
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Test Tube Setup", value: tubeCondition.replace("-", " + "), unit: undefined },
    { label: "Iron Surface Rusted", value: `${rustPct}%`, unit: undefined },
    { label: "O₂ Consumed", value: `${oxygenConsumedPct}%`, unit: "vol" },
    { label: "Exposure Time", value: String(daysElapsed), unit: "days" },
  ];

  const rustOpacity = useMemo(() => rustPct / 100, [rustPct]);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTubeCondition("air-water");
        setDaysElapsed(5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Iron nail rusting test tube experiment"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Day {daysElapsed}:{" "}
              {tubeCondition === "dry-air"
                ? "O₂ Only (No Water)"
                : tubeCondition === "boiled-oil"
                  ? "Water Only (Oil Blocks O₂)"
                  : tubeCondition === "salt-water"
                    ? "O₂ + Water + NaCl Electrolyte"
                    : "O₂ + Water Present"}
            </text>

            {/* Test Tube */}
            <g transform="translate(240, 48)">
              <rect
                x="0"
                y="0"
                width="80"
                height="206"
                rx="38"
                fill="rgba(148, 163, 184, 0.08)"
                stroke="#94A3B8"
                strokeWidth="2.5"
              />

              {/* Water if not dry-air */}
              {tubeCondition !== "dry-air" && (
                <path
                  d="M 3 110 L 77 110 L 77 168 A 37 37 0 0 1 3 168 Z"
                  fill={
                    tubeCondition === "salt-water"
                      ? "rgba(56, 189, 248, 0.42)"
                      : "rgba(56, 189, 248, 0.28)"
                  }
                />
              )}

              {/* Oil seal layer for boiled-oil */}
              {tubeCondition === "boiled-oil" && (
                <rect x="3" y="100" width="74" height="12" fill="#EAB308" fillOpacity="0.85" />
              )}

              {/* CaCl2 drying beads for dry-air */}
              {tubeCondition === "dry-air" && (
                <g fill="#E2E8F0" opacity="0.8">
                  <circle cx="24" cy="186" r="6" />
                  <circle cx="40" cy="189" r="6" />
                  <circle cx="56" cy="185" r="6" />
                </g>
              )}

              {/* Iron Nail */}
              <g transform="translate(40, 86) rotate(12)">
                <rect x="-8" y="0" width="16" height="8" rx="2" fill="#94A3B8" />
                <polygon points="-4,8 4,8 3,92 0,104 -3,92" fill="#CBD5E1" />
                {rustOpacity > 0 && (
                  <polygon
                    points="-4,8 4,8 3,92 0,104 -3,92"
                    fill="#C2410C"
                    fillOpacity={rustOpacity * 0.9}
                  />
                )}
              </g>
            </g>

            {/* Annotations */}
            <text x="345" y="128" className="fill-slate-300 text-[11px] font-mono">
              {rustPct > 0 ? `Red-brown Fe₂O₃·xH₂O: ${rustPct}%` : "Nail Stays Shiny (0% Rust)"}
            </text>
            <text x="345" y="152" className="fill-sky-300 text-[11px] font-mono">
              {tubeCondition === "dry-air"
                ? "Calcium chloride absorbs moisture"
                : tubeCondition === "boiled-oil"
                  ? "Oil layer seals out dissolved O₂"
                  : tubeCondition === "salt-water"
                    ? "Salt ions speed electrochemical corrosion"
                    : "Both O₂ and H₂O reach iron surface"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              4-Tube Rusting Comparison at Day {daysElapsed}
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Active Tube: {rustPct}% Rusted
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Rusting test tube comparison"
          >
            {comparison.map((c, idx) => {
              const bx = 46 + idx * 135;
              const bh = Math.max(4, (c.pct / 100) * 80);
              const active = c.id === tubeCondition;
              return (
                <g key={c.id}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="84"
                    height={bh}
                    rx="6"
                    fill={active ? "#EA580C" : "#94A3B8"}
                    fillOpacity={active ? 1 : 0.45}
                  />
                  <text
                    x={bx + 42}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[10px] font-mono"
                  >
                    {c.label}
                  </text>
                  <text
                    x={bx + 42}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {c.pct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Test Tube Condition
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "air-water", label: "Air + Water" },
                { id: "dry-air", label: "Dry Air (CaCl₂)" },
                { id: "boiled-oil", label: "Boiled Water + Oil" },
                { id: "salt-water", label: "Salt Water + Air" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTubeCondition(opt.id as typeof tubeCondition)}
                  className={`py-1.5 px-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                    tubeCondition === opt.id
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--foreground)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Exposure Duration</span>
              <span className="font-mono text-[var(--foreground)]">{daysElapsed} days</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={daysElapsed}
              onChange={(e) => setDaysElapsed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        rustPct === 0
          ? "Rust Prevented: Missing Essential Reactant"
          : "Both Oxygen & Moisture Drive Oxidation"
      }
      dynamicInsightBody={
        rustPct === 0
          ? "Iron requires BOTH oxygen and water simultaneously to form hydrated iron(III) oxide. Removing either stops corrosion completely."
          : `Over ${daysElapsed} days, ${rustPct}% of the nail oxidizes to Fe₂O₃·xH₂O${tubeCondition === "salt-water" ? ", accelerated by Na⁺/Cl⁻ ions conducting charge." : "."}`
      }
      observationSummary={`${tubeCondition}, day=${daysElapsed} -> rust=${rustPct}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
