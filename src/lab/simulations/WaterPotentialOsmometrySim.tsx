import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface WaterPotentialOsmometrySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function WaterPotentialOsmometrySim({ onSaveObservation }: WaterPotentialOsmometrySimProps) {
  const topic = TOPIC_MAP["water-potential-osmometry"];
  const [externalMolarity, setExternalMolarity] = useState(0.2); // M sucrose
  const [cellOsmolarity, setCellOsmolarity] = useState(0.35); // M internal solute

  const calc = useMemo(() => {
    // At 25°C (298 K), R = 0.08314 L·bar/(mol·K) -> RT ≈ 24.78 bar = 2.478 MPa
    // Using kPa: Psi_s = -i * C * 2478 kPa (for sucrose i = 1)
    const rtKpa = 2478;
    const psiExt = -externalMolarity * rtKpa;
    const psiCellSolute = -cellOsmolarity * rtKpa;
    // If external potential > cell solute potential, cell gains water until turgor Psi_p = Psi_ext - Psi_s_cell
    const psiPressure = Math.max(0, psiExt - psiCellSolute);
    const psiCellTotal = psiCellSolute + psiPressure;
    const isPlasmolyzed = externalMolarity > cellOsmolarity;
    const isIncipient = Math.abs(externalMolarity - cellOsmolarity) < 0.03;
    const stateLabel = isIncipient
      ? "Incipient Plasmolysis (Ψ_p ≈ 0)"
      : isPlasmolyzed
        ? "Flaccid / Plasmolyzed (Water Exits)"
        : "Turgid Cell (Positive Turgor Ψ_p)";

    // Relative protoplast volume factor (0.58 to 1.08)
    const vacuoleScale = isPlasmolyzed
      ? Math.max(0.56, 1 - (externalMolarity - cellOsmolarity) * 0.9)
      : Math.min(1.06, 1 + (cellOsmolarity - externalMolarity) * 0.14);

    return {
      psiExt,
      psiCellSolute,
      psiPressure,
      psiCellTotal,
      isPlasmolyzed,
      isIncipient,
      stateLabel,
      vacuoleScale,
    };
  }, [cellOsmolarity, externalMolarity]);

  const metrics: MetricSnapshot[] = [
    { label: "Bath Ψ_ext", value: Math.round(calc.psiExt).toString(), unit: "kPa" },
    { label: "Cell Solute Ψ_s", value: Math.round(calc.psiCellSolute).toString(), unit: "kPa" },
    { label: "Turgor Pressure Ψ_p", value: `+${Math.round(calc.psiPressure)}`, unit: "kPa" },
    {
      label: "Cell Status",
      value: calc.isIncipient ? "Incipient" : calc.isPlasmolyzed ? "Plasmolyzed" : "Turgid",
      unit: undefined,
    },
  ];

  const protoW = 210 * calc.vacuoleScale;
  const protoH = 128 * calc.vacuoleScale;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setExternalMolarity(0.2);
        setCellOsmolarity(0.35);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Plant cell plasmolysis and water potential diagram"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {calc.stateLabel} · Bath = {externalMolarity.toFixed(2)} M Sucrose
            </text>

            {/* Rigid Cellulose Cell Wall */}
            <rect
              x="145"
              y="64"
              width="270"
              height="162"
              rx="20"
              fill="rgba(16, 185, 129, 0.08)"
              stroke="#34D399"
              strokeWidth="5"
            />
            <text
              x="280"
              y="54"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              Rigid Cellulose Cell Wall
            </text>

            {/* Plasma Membrane / Protoplast (shrinks away from wall during plasmolysis) */}
            <rect
              x={280 - protoW / 2}
              y={145 - protoH / 2}
              width={protoW}
              height={protoH}
              rx={calc.isPlasmolyzed ? 34 : 16}
              fill="rgba(56, 189, 248, 0.22)"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />

            {/* Central Vacuole */}
            <ellipse
              cx="280"
              cy="145"
              rx={protoW * 0.36}
              ry={protoH * 0.34}
              fill="rgba(14, 165, 233, 0.42)"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />
            <text
              x="280"
              y="142"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono font-semibold"
            >
              Vacuole
            </text>
            <text
              x="280"
              y="158"
              textAnchor="middle"
              className="fill-sky-200 text-[9.5px] font-mono"
            >
              Ψ_s = {Math.round(calc.psiCellSolute)} kPa
            </text>

            {/* Osmotic Flow Arrows */}
            {!calc.isIncipient && (
              <>
                <text
                  x="72"
                  y="138"
                  textAnchor="middle"
                  className={`text-[11px] font-mono font-semibold ${calc.isPlasmolyzed ? "fill-rose-300" : "fill-sky-300"}`}
                >
                  {calc.isPlasmolyzed ? "H₂O OUT ←" : "H₂O IN →"}
                </text>
                <text
                  x="488"
                  y="138"
                  textAnchor="middle"
                  className={`text-[11px] font-mono font-semibold ${calc.isPlasmolyzed ? "fill-rose-300" : "fill-sky-300"}`}
                >
                  {calc.isPlasmolyzed ? "→ H₂O OUT" : "← H₂O IN"}
                </text>
              </>
            )}

            <text
              x="280"
              y="254"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              Ψ_cell = Ψ_s ({Math.round(calc.psiCellSolute)}) + Ψ_p (+{Math.round(calc.psiPressure)}
              ) = {Math.round(calc.psiCellTotal)} kPa
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Hofler Diagram: Ψ, Ψ_s, and Ψ_p vs. External Sucrose Concentration
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Incipient Plasmolysis at {cellOsmolarity.toFixed(2)} M
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">External Bath Ψ</div>
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {Math.round(calc.psiExt)} kPa
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Turgor Pressure Ψ_p</div>
              <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                +{Math.round(calc.psiPressure)} kPa
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Protoplast Volume</div>
              <div className="text-sm font-semibold text-sky-600 dark:text-sky-400">
                {Math.round(calc.vacuoleScale * 100)}%
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">External Sucrose Bath</span>
              <span className="font-mono text-[var(--foreground)]">
                {externalMolarity.toFixed(2)} M
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.8}
              step={0.05}
              value={externalMolarity}
              onChange={(e) => setExternalMolarity(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cell Sap Solute Conc.</span>
              <span className="font-mono text-[var(--foreground)]">
                {cellOsmolarity.toFixed(2)} M
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={0.6}
              step={0.05}
              value={cellOsmolarity}
              onChange={(e) => setCellOsmolarity(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={calc.stateLabel}
      dynamicInsightBody={
        calc.isPlasmolyzed
          ? `External sucrose (${Math.round(calc.psiExt)} kPa) has a more negative water potential than cell sap (${Math.round(calc.psiCellSolute)} kPa), pulling water out until the membrane detaches from the cell wall.`
          : `Because bath Ψ (${Math.round(calc.psiExt)} kPa) exceeds cell sap Ψ_s (${Math.round(calc.psiCellSolute)} kPa), water enters until wall resistance generates +${Math.round(calc.psiPressure)} kPa of turgor.`
      }
      observationSummary={`Water Potential: Bath=${externalMolarity.toFixed(2)}M (${Math.round(calc.psiExt)}kPa), Cell Sap=${cellOsmolarity.toFixed(2)}M, Turgor=+${Math.round(calc.psiPressure)}kPa`}
      onSaveObservation={onSaveObservation}
    />
  );
}
