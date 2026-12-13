import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GibbsSpontaneitySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function GibbsSpontaneitySim({ onSaveObservation }: GibbsSpontaneitySimProps) {
  const topic = TOPIC_MAP["gibbs-spontaneity"];
  const [deltaH, setDeltaH] = useState(40); // kJ/mol
  const [deltaS, setDeltaS] = useState(110); // J/(mol·K)
  const [tempK, setTempK] = useState(420); // K

  // ΔG = ΔH - T * (ΔS / 1000) in kJ/mol
  const tDeltaS = useMemo(() => (tempK * deltaS) / 1000, [deltaS, tempK]);
  const deltaG = useMemo(() => deltaH - tDeltaS, [deltaH, tDeltaS]);
  const kEq = useMemo(() => {
    const exponent = Math.min(20, Math.max(-20, (-deltaG * 1000) / (8.314 * tempK)));
    return Math.exp(exponent);
  }, [deltaG, tempK]);

  const crossoverTemp = useMemo(() => {
    if (deltaH * deltaS <= 0) return null;
    return Math.round((deltaH * 1000) / deltaS);
  }, [deltaH, deltaS]);

  const isSpontaneous = deltaG < 0;

  const dgLine = useMemo(() => {
    const x1 = 44;
    const x2 = 574;
    const g1 = deltaH - (100 * deltaS) / 1000;
    const g2 = deltaH - (800 * deltaS) / 1000;
    const mapY = (g: number) => 75 - Math.max(-160, Math.min(160, g)) * 0.34;
    return `M ${x1} ${mapY(g1).toFixed(1)} L ${x2} ${mapY(g2).toFixed(1)}`;
  }, [deltaH, deltaS]);

  const dotX = 44 + ((tempK - 100) / 700) * 530;
  const dotY = 75 - Math.max(-160, Math.min(160, deltaG)) * 0.34;

  const metrics: MetricSnapshot[] = [
    { label: "Gibbs ΔG°", value: deltaG.toFixed(1), unit: "kJ/mol" },
    { label: "Regime", value: isSpontaneous ? "Spontaneous" : "Non-Spont.", unit: undefined },
    { label: "T·ΔS Term", value: tDeltaS.toFixed(1), unit: "kJ/mol" },
    {
      label: "Equilibrium K",
      value: kEq >= 1000 || kEq < 0.01 ? kEq.toExponential(1) : kEq.toFixed(2),
      unit: undefined,
    },
  ];

  const signCase =
    deltaH < 0 && deltaS > 0
      ? "Always Spontaneous (ΔH < 0, ΔS > 0)"
      : deltaH > 0 && deltaS < 0
        ? "Never Spontaneous (ΔH > 0, ΔS < 0)"
        : deltaH > 0 && deltaS > 0
          ? `Spontaneous Above T = ${crossoverTemp} K`
          : `Spontaneous Below T = ${crossoverTemp} K`;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setDeltaH(40);
        setDeltaS(110);
        setTempK(420);
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>ΔG° = ΔH° − TΔS° Thermodynamic Balance</span>
            <span className={isSpontaneous ? "text-emerald-400" : "text-rose-400"}>
              {isSpontaneous ? "ΔG < 0 (Product-Favored)" : "ΔG > 0 (Reactant-Favored)"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 items-center my-auto text-center">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/75 p-4">
              <div className="text-[11px] font-mono text-slate-400">Enthalpy (ΔH°)</div>
              <div className="text-xl font-mono font-bold text-amber-400 mt-1">
                {deltaH > 0 ? "+" : ""}
                {deltaH} kJ
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {deltaH < 0 ? "Exothermic" : "Endothermic"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-slate-900/75 p-4">
              <div className="text-[11px] font-mono text-slate-400">Entropy Drive (−TΔS°)</div>
              <div className="text-xl font-mono font-bold text-sky-400 mt-1">
                {-tDeltaS > 0 ? "+" : ""}
                {(-tDeltaS).toFixed(1)} kJ
              </div>
              <div className="text-[11px] text-slate-400 mt-1">T = {tempK} K</div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isSpontaneous
                  ? "border-emerald-500/60 bg-emerald-950/35"
                  : "border-rose-500/60 bg-rose-950/35"
              }`}
            >
              <div className="text-[11px] font-mono text-slate-300">Net ΔG°</div>
              <div
                className={`text-2xl font-mono font-bold mt-1 ${isSpontaneous ? "text-emerald-300" : "text-rose-300"}`}
              >
                {deltaG > 0 ? "+" : ""}
                {deltaG.toFixed(1)} kJ
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                {isSpontaneous ? "Forward Spontaneous" : "Reverse Favored"}
              </div>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-300 text-center pt-2 border-t border-slate-800">
            Classification: {signCase}
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Free Energy Line ΔG°(T) Across 100 K – 800 K (Zero Line Dashed)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              ΔG° = {deltaG.toFixed(1)} kJ/mol
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Gibbs free energy vs temperature"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line
              x1="44"
              y1="75"
              x2="574"
              y2="75"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeDasharray="4 4"
            />
            <path
              d={dgLine}
              fill="none"
              stroke={isSpontaneous ? "#10B981" : "#F43F5E"}
              strokeWidth="2.5"
            />
            <circle
              cx={dotX}
              cy={dotY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              100 K
            </text>
            <text x="54" y="70" className="fill-slate-400 text-[10px] font-mono">
              ΔG = 0
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              800 K
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Enthalpy Change (ΔH°)</span>
              <span className="font-mono text-[var(--foreground)]">
                {deltaH > 0 ? "+" : ""}
                {deltaH} kJ/mol
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={10}
              value={deltaH}
              onChange={(e) => setDeltaH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Entropy Change (ΔS°)</span>
              <span className="font-mono text-[var(--foreground)]">
                {deltaS > 0 ? "+" : ""}
                {deltaS} J/(mol·K)
              </span>
            </div>
            <input
              type="range"
              min={-200}
              max={200}
              step={10}
              value={deltaS}
              onChange={(e) => setDeltaS(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Temperature (T)</span>
              <span className="font-mono text-[var(--foreground)]">{tempK} K</span>
            </div>
            <input
              type="range"
              min={100}
              max={800}
              step={10}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={signCase}
      dynamicInsightBody={`At ${tempK} K, −TΔS° contributes ${(-tDeltaS).toFixed(1)} kJ/mol against ΔH°=${deltaH} kJ/mol, yielding ΔG°=${deltaG.toFixed(1)} kJ/mol (${isSpontaneous ? "spontaneous" : "non-spontaneous"}).`}
      observationSummary={`dH=${deltaH}kJ, dS=${deltaS}J/K, T=${tempK}K -> dG=${deltaG.toFixed(1)}kJ/mol`}
      onSaveObservation={onSaveObservation}
    />
  );
}
