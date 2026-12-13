import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SoilErosionLayersSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SOIL_TYPES = [
  {
    name: "Sandy Soil",
    permeability: 92,
    waterRetainedPct: 18,
    color: "#D97706",
    poreSize: "Large",
  },
  {
    name: "Loam (Humus)",
    permeability: 58,
    waterRetainedPct: 68,
    color: "#78350F",
    poreSize: "Balanced",
  },
  { name: "Clay Soil", permeability: 14, waterRetainedPct: 86, color: "#64748B", poreSize: "Tiny" },
];

export function SoilErosionLayersSim({ onSaveObservation }: SoilErosionLayersSimProps) {
  const topic = TOPIC_MAP["soil-erosion-layers"];
  const [soilIdx, setSoilIdx] = useState(1);
  const [plantCoverPct, setPlantCoverPct] = useState(70);
  const [rainfallMmHr, setRainfallMmHr] = useState(40);

  const soil = SOIL_TYPES[soilIdx];
  const runoffPct = Math.max(
    5,
    Math.min(
      95,
      Math.round((100 - soil.permeability * 0.5) * (1 - plantCoverPct / 140) * (rainfallMmHr / 60)),
    ),
  );
  const erosionLoss = Number((runoffPct * (1 - plantCoverPct / 110) * 0.32).toFixed(1));

  const metrics: MetricSnapshot[] = [
    { label: "Soil Texture", value: soil.name, unit: undefined },
    { label: "Drainage Rate", value: `${soil.permeability}%`, unit: undefined },
    { label: "Moisture Retained", value: `${soil.waterRetainedPct}%`, unit: undefined },
    { label: "Topsoil Runoff Loss", value: erosionLoss.toFixed(1), unit: "g/min" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSoilIdx(1);
        setPlantCoverPct(70);
        setRainfallMmHr(40);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Soil percolation and erosion column"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {soil.name} ({soil.poreSize} Pores) · Veg Cover: {plantCoverPct}% · Rain:{" "}
              {rainfallMmHr} mm/hr
            </text>

            {/* Soil Horizon Column */}
            <g transform="translate(80, 48)">
              {/* Grass roots / plant cover */}
              {Array.from({ length: Math.round(plantCoverPct / 12) }).map((_, i) => (
                <g key={i} transform={`translate(${18 + i * 24}, 0)`}>
                  <path
                    d="M 0 18 Q -4 6 -8 0 M 0 18 Q 4 6 8 0"
                    stroke="#22C55E"
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <path
                    d="M 0 18 L -3 42 M 0 18 L 4 38"
                    stroke="#A3E635"
                    strokeWidth="1.2"
                    opacity="0.6"
                  />
                </g>
              ))}

              {/* Horizon O/A Topsoil */}
              <rect
                x="0"
                y="18"
                width="210"
                height="58"
                rx="6"
                fill={soil.color}
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              <text x="10" y="38" className="fill-amber-100 text-[10px] font-mono">
                Topsoil & Humus
              </text>

              {/* Horizon B Subsoil */}
              <rect
                x="0"
                y="76"
                width="210"
                height="62"
                fill="#451A03"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <text x="10" y="96" className="fill-slate-300 text-[10px] font-mono">
                Subsoil (Mineral Layer)
              </text>

              {/* Horizon C Bedrock */}
              <rect
                x="0"
                y="138"
                width="210"
                height="46"
                rx="4"
                fill="#334155"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <text x="10" y="164" className="fill-slate-300 text-[10px] font-mono">
                Parent Bedrock
              </text>

              {/* Percolation water droplets */}
              {Array.from({ length: Math.max(1, Math.round(soil.permeability / 15)) }).map(
                (_, i) => (
                  <circle key={i} cx={35 + i * 30} cy={196 + (i % 2) * 10} r="4" fill="#38BDF8" />
                ),
              )}
            </g>

            {/* Right: Beaker Collecting Percolated Water */}
            <g transform="translate(345, 76)">
              <rect x="0" y="0" width="170" height="168" rx="14" fill="#0F172A" stroke="#334155" />
              <text
                x="85"
                y="24"
                textAnchor="middle"
                className="fill-slate-300 text-[11px] font-mono"
              >
                Water Partitioning
              </text>
              <text x="16" y="56" className="fill-sky-300 text-[11px] font-mono">
                Infiltration: {soil.permeability}%
              </text>
              <rect x="16" y="64" width="138" height="10" rx="5" fill="#1E293B" />
              <rect
                x="16"
                y="64"
                width={(soil.permeability / 100) * 138}
                height="10"
                rx="5"
                fill="#38BDF8"
              />

              <text x="16" y="102" className="fill-amber-300 text-[11px] font-mono">
                Surface Runoff: {runoffPct}%
              </text>
              <rect x="16" y="110" width="138" height="10" rx="5" fill="#1E293B" />
              <rect
                x="16"
                y="110"
                width={(runoffPct / 100) * 138}
                height="10"
                rx="5"
                fill="#F97316"
              />

              <text
                x="85"
                y="148"
                textAnchor="middle"
                className="fill-emerald-300 text-[11px] font-mono"
              >
                Soil Erosion: {erosionLoss.toFixed(1)} g/min
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Soil Permeability vs. Water Retention Comparison (%)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {soil.name}: {soil.waterRetainedPct}% retained
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Soil drainage vs retention chart"
          >
            {SOIL_TYPES.map((s, idx) => {
              const bx = 68 + idx * 175;
              const hPerm = (s.permeability / 100) * 76;
              const hRet = (s.waterRetainedPct / 100) * 76;
              return (
                <g key={s.name}>
                  <rect
                    x={bx}
                    y={102 - hPerm}
                    width="38"
                    height={hPerm}
                    rx="4"
                    fill="#38BDF8"
                    fillOpacity={idx === soilIdx ? 1 : 0.45}
                  />
                  <rect
                    x={bx + 44}
                    y={102 - hRet}
                    width="38"
                    height={hRet}
                    rx="4"
                    fill="#10B981"
                    fillOpacity={idx === soilIdx ? 1 : 0.45}
                  />
                  <text
                    x={bx + 41}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {s.name}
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
              Soil Texture Sample
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {SOIL_TYPES.map((s, idx) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSoilIdx(idx)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    soilIdx === idx
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Vegetation Root Cover</span>
              <span className="font-mono text-[var(--foreground)]">{plantCoverPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={plantCoverPct}
              onChange={(e) => setPlantCoverPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Rainfall Intensity</span>
              <span className="font-mono text-[var(--foreground)]">{rainfallMmHr} mm/hr</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={10}
              value={rainfallMmHr}
              onChange={(e) => setRainfallMmHr(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        plantCoverPct < 30
          ? "High Bare-Soil Erosion Risk"
          : `${soil.name}: ${soil.poreSize} Pore Structure`
      }
      dynamicInsightBody={`${soil.name} allows ${soil.permeability}% infiltration while retaining ${soil.waterRetainedPct}% moisture. Maintaining ${plantCoverPct}% plant roots binds topsoil and limits erosion to ${erosionLoss.toFixed(1)} g/min.`}
      observationSummary={`${soil.name}, veg=${plantCoverPct}%, rain=${rainfallMmHr} -> erosion=${erosionLoss}g/min`}
      onSaveObservation={onSaveObservation}
    />
  );
}
