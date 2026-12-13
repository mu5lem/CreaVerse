import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ChemicalVsPhysicalSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const PROCESSES = [
  {
    id: "melt",
    label: "Ice Melting",
    type: "Physical",
    formula: "H₂O(s) → H₂O(l)",
    newBonds: false,
  },
  {
    id: "boil",
    label: "Water Boiling",
    type: "Physical",
    formula: "H₂O(l) → H₂O(g)",
    newBonds: false,
  },
  {
    id: "burn",
    label: "Methane Combustion",
    type: "Chemical",
    formula: "CH₄ + 2O₂ → CO₂ + 2H₂O",
    newBonds: true,
  },
  {
    id: "rust",
    label: "Iron Rusting",
    type: "Chemical",
    formula: "4Fe + 3O₂ → 2Fe₂O₃",
    newBonds: true,
  },
] as const;

export function ChemicalVsPhysicalSim({ onSaveObservation }: ChemicalVsPhysicalSimProps) {
  const topic = TOPIC_MAP["chemical-vs-physical"];
  const [procId, setProcId] = useState<(typeof PROCESSES)[number]["id"]>("burn");
  const [progress, setProgress] = useState(65); // 0 = before, 100 = after
  const [sealedMassG] = useState(100);

  const proc = useMemo(() => PROCESSES.find((p) => p.id === procId) ?? PROCESSES[2], [procId]);
  const isAfter = progress >= 50;

  const metrics: MetricSnapshot[] = [
    { label: "Change Type", value: proc.type, unit: undefined },
    { label: "Closed Mass Before", value: `${sealedMassG}.0`, unit: "g" },
    { label: "Closed Mass After", value: `${sealedMassG}.0`, unit: "g" },
    { label: "New Substance?", value: proc.newBonds ? "Yes" : "No (Same H₂O)", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setProcId("burn");
        setProgress(65);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 640 270"
            className="w-full h-full"
            role="img"
            aria-label="Before and after molecular comparison on a balance scale"
          >
            {/* Sealed Glass Dome */}
            <rect
              x="130"
              y="34"
              width="380"
              height="172"
              rx="18"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="2.5"
            />
            <text x="320" y="56" textAnchor="middle" className="fill-amber-300 text-xs font-mono">
              {proc.formula} · {isAfter ? "AFTER REACTION" : "BEFORE CHANGE"}
            </text>

            {/* Molecular visual inside dome */}
            {!proc.newBonds ? (
              // H2O molecules simply spreading apart
              [0, 1, 2, 3, 4].map((i) => {
                const spread = progress / 100;
                const cx = 210 + i * 54 + (i - 2) * spread * 14;
                const cy =
                  128 +
                  (proc.id === "boil" && isAfter ? (i % 2 === 0 ? -1 : 1) * 32 : (i % 2) * 14);
                return (
                  <g key={i} transform={`translate(${cx}, ${cy})`}>
                    <circle cx="0" cy="0" r="10" fill="#EF4444" />
                    <circle cx="-10" cy="8" r="5.5" fill="#E2E8F0" />
                    <circle cx="10" cy="8" r="5.5" fill="#E2E8F0" />
                  </g>
                );
              })
            ) : proc.id === "burn" ? (
              !isAfter ? (
                // CH4 + 2 O2
                <g>
                  <g transform="translate(215, 130)">
                    <circle cx="0" cy="0" r="12" fill="#475569" />
                    {[
                      [-14, -10],
                      [14, -10],
                      [-14, 10],
                      [14, 10],
                    ].map(([dx, dy], k) => (
                      <circle key={k} cx={dx} cy={dy} r="5.5" fill="#E2E8F0" />
                    ))}
                    <text
                      x="0"
                      y="34"
                      textAnchor="middle"
                      className="fill-slate-300 text-[10px] font-mono"
                    >
                      CH₄
                    </text>
                  </g>
                  {[345, 425].map((ox, idx) => (
                    <g key={idx} transform={`translate(${ox}, 130)`}>
                      <circle cx="-9" cy="0" r="9" fill="#EF4444" />
                      <circle cx="9" cy="0" r="9" fill="#EF4444" />
                      <text
                        x="0"
                        y="34"
                        textAnchor="middle"
                        className="fill-slate-300 text-[10px] font-mono"
                      >
                        O₂
                      </text>
                    </g>
                  ))}
                </g>
              ) : (
                // CO2 + 2 H2O
                <g>
                  <g transform="translate(220, 130)">
                    <circle cx="0" cy="0" r="11" fill="#475569" />
                    <circle cx="-17" cy="0" r="9" fill="#EF4444" />
                    <circle cx="17" cy="0" r="9" fill="#EF4444" />
                    <text
                      x="0"
                      y="34"
                      textAnchor="middle"
                      className="fill-amber-300 text-[10px] font-mono"
                    >
                      CO₂
                    </text>
                  </g>
                  {[350, 430].map((wx, idx) => (
                    <g key={idx} transform={`translate(${wx}, 130)`}>
                      <circle cx="0" cy="0" r="10" fill="#EF4444" />
                      <circle cx="-10" cy="9" r="5.5" fill="#E2E8F0" />
                      <circle cx="10" cy="9" r="5.5" fill="#E2E8F0" />
                      <text
                        x="0"
                        y="34"
                        textAnchor="middle"
                        className="fill-sky-300 text-[10px] font-mono"
                      >
                        H₂O
                      </text>
                    </g>
                  ))}
                </g>
              )
            ) : !isAfter ? (
              // Iron lattice + O2
              <g>
                {[195, 225, 255, 285].map((fx, i) => (
                  <circle key={i} cx={fx} cy="130" r="11" fill="#64748B" stroke="#CBD5E1" />
                ))}
                {[375, 435].map((ox, i) => (
                  <g key={i} transform={`translate(${ox}, 130)`}>
                    <circle cx="-8" cy="0" r="8" fill="#EF4444" />
                    <circle cx="8" cy="0" r="8" fill="#EF4444" />
                  </g>
                ))}
              </g>
            ) : (
              // Rust Fe2O3 clusters
              [245, 395].map((rx, i) => (
                <g key={i} transform={`translate(${rx}, 130)`}>
                  <circle cx="-10" cy="0" r="10" fill="#B45309" />
                  <circle cx="10" cy="0" r="10" fill="#B45309" />
                  <circle cx="0" cy="-14" r="7" fill="#EF4444" />
                  <circle cx="-18" cy="12" r="7" fill="#EF4444" />
                  <circle cx="18" cy="12" r="7" fill="#EF4444" />
                  <text
                    x="0"
                    y="34"
                    textAnchor="middle"
                    className="fill-amber-400 text-[10px] font-mono"
                  >
                    Fe₂O₃ (Rust)
                  </text>
                </g>
              ))
            )}

            {/* Digital Scale Base */}
            <rect
              x="210"
              y="214"
              width="220"
              height="36"
              rx="8"
              fill="#1E293B"
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="320"
              y="237"
              textAnchor="middle"
              className="fill-emerald-400 text-sm font-mono font-bold"
            >
              Scale: {sealedMassG}.0 g (Conserved!)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Atom Conservation Inventory (Atoms Before vs. After)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">Total Mass = 100.0 g</span>
          </div>
          <svg
            viewBox="0 0 600 84"
            className="w-full h-20 block"
            role="img"
            aria-label="Atom conservation bars"
          >
            {(proc.id === "burn"
              ? [
                  { label: "Carbon (C)", n: 1, color: "#64748B" },
                  { label: "Hydrogen (H)", n: 4, color: "#38BDF8" },
                  { label: "Oxygen (O)", n: 4, color: "#EF4444" },
                ]
              : proc.id === "rust"
                ? [
                    { label: "Iron (Fe)", n: 4, color: "#64748B" },
                    { label: "Oxygen (O)", n: 6, color: "#EF4444" },
                  ]
                : [
                    { label: "Hydrogen (H)", n: 10, color: "#38BDF8" },
                    { label: "Oxygen (O)", n: 5, color: "#EF4444" },
                  ]
            ).map((row, idx) => (
              <g key={row.label}>
                <text x="8" y={22 + idx * 24} className="fill-current text-xs font-mono">
                  {row.label}
                </text>
                <rect
                  x="130"
                  y={10 + idx * 24}
                  width={row.n * 32}
                  height="14"
                  rx="3"
                  fill={row.color}
                />
                <text
                  x={138 + row.n * 32}
                  y={21 + idx * 24}
                  className="fill-current text-xs font-mono"
                >
                  {row.n} before = {row.n} after
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Select Process
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {PROCESSES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProcId(p.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    procId === p.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Transformation Stage</span>
              <span className="font-mono text-[var(--foreground)]">
                {isAfter ? "After" : "Before"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${proc.type} Change · Mass Strictly Conserved`}
      dynamicInsightBody={
        proc.newBonds
          ? `During ${proc.label.toLowerCase()}, chemical bonds break and atoms recombine into brand-new molecules—yet total atom count and sealed mass remain ${sealedMassG}.0 g.`
          : `During ${proc.label.toLowerCase()}, H₂O molecules simply change spacing and motion; every covalent H–O bond stays intact.`
      }
      observationSummary={`${proc.label} (${proc.type}) -> Mass ${sealedMassG}g conserved`}
      onSaveObservation={onSaveObservation}
    />
  );
}
