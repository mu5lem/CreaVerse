import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface FiltrationDistillationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function FiltrationDistillationSim({ onSaveObservation }: FiltrationDistillationSimProps) {
  const topic = TOPIC_MAP["filtration-distillation"];
  const [method, setMethod] = useState<"filtration" | "distillation">("distillation");
  const [heaterTempC, setHeaterTempC] = useState(82);

  // Distillation mixture: Ethanol (bp 78°C) + Water (bp 100°C)
  const vaporState = useMemo(() => {
    if (heaterTempC < 78)
      return { stage: "Warming Mixture", ethanolRate: 0, waterRate: 0, distillatePurity: 0 };
    if (heaterTempC < 100)
      return {
        stage: "Ethanol Distilling (78 °C)",
        ethanolRate: 85,
        waterRate: 6,
        distillatePurity: 94,
      };
    return {
      stage: "Both Liquids Boiling (100 °C)",
      ethanolRate: 95,
      waterRate: 80,
      distillatePurity: 54,
    };
  }, [heaterTempC]);

  const boilingBars = [
    { name: "Ethanol", bp: 78, active: heaterTempC >= 78 && heaterTempC < 100 },
    { name: "Acetone", bp: 56, active: false },
    { name: "Water", bp: 100, active: heaterTempC >= 100 },
    { name: "Salt Water", bp: 102, active: false },
  ];

  const metrics: MetricSnapshot[] =
    method === "filtration"
      ? [
          { label: "Method", value: "Filtration", unit: undefined },
          { label: "Residue (Filter)", value: "Sand (Insoluble)", unit: undefined },
          { label: "Filtrate (Beaker)", value: "Clear Water", unit: undefined },
          { label: "Property Used", value: "Particle Size", unit: undefined },
        ]
      : [
          { label: "Flask Temp", value: String(heaterTempC), unit: "°C" },
          { label: "Distilling Phase", value: vaporState.stage.split(" ")[0], unit: undefined },
          { label: "Ethanol Purity", value: `${vaporState.distillatePurity}%`, unit: undefined },
          { label: "Property Used", value: "Boiling Point", unit: undefined },
        ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMethod("distillation");
        setHeaterTempC(82);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Laboratory filtration and distillation apparatus"
          >
            {method === "filtration" ? (
              <g>
                <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
                  Gravity Filtration: Sand Particles Stay on Filter Paper · Water Passes as Filtrate
                </text>
                {/* Funnel */}
                <polygon
                  points="210,60 350,60 292,145 292,190 268,190 268,145"
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke="#94A3B8"
                  strokeWidth="2"
                />
                {/* Filter paper */}
                <polygon
                  points="222,64 338,64 280,140"
                  fill="rgba(248, 250, 252, 0.18)"
                  stroke="#E2E8F0"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                {/* Trapped Sand Residue */}
                {[256, 268, 280, 292, 304, 274, 286].map((sx, i) => (
                  <circle key={i} cx={sx} cy={92 + (i % 3) * 8} r="4" fill="#D97706" />
                ))}
                <text x="366" y="96" className="fill-amber-300 text-[11px] font-mono">
                  ← Residue (Sand)
                </text>
                {/* Drops falling */}
                <circle cx="280" cy="202" r="3" fill="#38BDF8" />
                {/* Receiving Beaker */}
                <path
                  d="M 225 182 L 225 258 L 335 258 L 335 182"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                />
                <rect x="228" y="218" width="104" height="38" fill="rgba(56, 189, 248, 0.45)" />
                <text x="348" y="240" className="fill-sky-300 text-[11px] font-mono">
                  ← Clear Filtrate (H₂O)
                </text>
              </g>
            ) : (
              <g>
                <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
                  Simple Distillation: {vaporState.stage} · Flask {heaterTempC} °C
                </text>
                {/* Heating Mantle */}
                <rect
                  x="78"
                  y="228"
                  width="94"
                  height="22"
                  rx="6"
                  fill={heaterTempC > 60 ? "#B91C1C" : "#334155"}
                  stroke="#64748B"
                />
                {/* Round-bottom Distillation Flask */}
                <circle
                  cx="125"
                  cy="186"
                  r="42"
                  fill="rgba(56, 189, 248, 0.25)"
                  stroke="#CBD5E1"
                  strokeWidth="2"
                />
                <rect
                  x="115"
                  y="94"
                  width="20"
                  height="54"
                  fill="rgba(56, 189, 248, 0.1)"
                  stroke="#CBD5E1"
                  strokeWidth="2"
                />
                {/* Thermometer */}
                <line x1="125" y1="62" x2="125" y2="125" stroke="#F43F5E" strokeWidth="3" />
                <text x="144" y="84" className="fill-amber-300 text-[11px] font-mono">
                  {heaterTempC} °C
                </text>
                {/* Liebig Condenser */}
                <path
                  d="M 135 112 L 385 178"
                  stroke="#CBD5E1"
                  strokeWidth="10"
                  strokeOpacity="0.35"
                />
                <path
                  d="M 135 112 L 385 178"
                  stroke={vaporState.ethanolRate > 0 ? "#38BDF8" : "#64748B"}
                  strokeWidth="3"
                />
                <text
                  x="260"
                  y="122"
                  textAnchor="middle"
                  className="fill-sky-300 text-[10px] font-mono"
                >
                  Water-Cooled Condenser
                </text>
                {/* Distillate Receiving Flask */}
                <path
                  d="M 380 184 L 364 252 L 434 252 L 418 184 Z"
                  fill="rgba(16, 185, 129, 0.2)"
                  stroke="#CBD5E1"
                  strokeWidth="2"
                />
                {vaporState.ethanolRate > 0 && (
                  <polygon
                    points="368,225 430,225 434,250 364,250"
                    fill="#10B981"
                    fillOpacity="0.65"
                  />
                )}
                <text
                  x="400"
                  y="268"
                  textAnchor="middle"
                  className="fill-emerald-300 text-[10px] font-mono"
                >
                  Distillate ({vaporState.distillatePurity}% Ethanol)
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reference Boiling Points Used in Fractional / Simple Distillation (°C)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Heater: {heaterTempC} °C
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Boiling point comparison"
          >
            {boilingBars.map((b, idx) => {
              const bx = 56 + idx * 128;
              const bh = (b.bp / 115) * 84;
              return (
                <g key={b.name}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="72"
                    height={bh}
                    rx="6"
                    fill={b.active ? "#F97316" : "#38BDF8"}
                    fillOpacity={b.active ? 1 : 0.45}
                  />
                  <text
                    x={bx + 36}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {b.name}
                  </text>
                  <text
                    x={bx + 36}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {b.bp}°C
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
              Separation Technique
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "filtration", label: "Filtration (Sand/Water)" },
                  { id: "distillation", label: "Distillation (Ethanol/Water)" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    method === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          {method === "distillation" && (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">
                  Heater Mantle Temperature
                </span>
                <span className="font-mono text-[var(--foreground)]">{heaterTempC} °C</span>
              </div>
              <input
                type="range"
                min={25}
                max={110}
                step={2}
                value={heaterTempC}
                onChange={(e) => setHeaterTempC(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={method === "filtration" ? "Size-Selective Barrier" : vaporState.stage}
      dynamicInsightBody={
        method === "filtration"
          ? "Microscopic filter paper pores let tiny water molecules pass freely into the beaker while trapping coarse insoluble sand grains."
          : heaterTempC < 78
            ? `At ${heaterTempC} °C neither ethanol (78 °C) nor water (100 °C) is boiling yet.`
            : heaterTempC < 100
              ? `Keeping the flask near ${heaterTempC} °C boils off lower-boiling ethanol vapor first, condensing ${vaporState.distillatePurity}% pure ethanol.`
              : "Exceeding 100 °C boils water alongside ethanol, sharply dropping distillate purity."
      }
      observationSummary={`${method}, temp=${heaterTempC}C -> purity=${vaporState.distillatePurity}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
