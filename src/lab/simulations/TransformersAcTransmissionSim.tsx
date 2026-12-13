import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface TransformersAcTransmissionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function TransformersAcTransmissionSim({
  onSaveObservation,
}: TransformersAcTransmissionSimProps) {
  const topic = TOPIC_MAP["transformers-ac-transmission"];
  const [vp, setVp] = useState(11); // kV
  const [np, setNp] = useState(100);
  const [ns, setNs] = useState(1000);
  const [powerMW, setPowerMW] = useState(22);

  const calc = useMemo(() => {
    const ratio = ns / np;
    const vs = vp * ratio; // kV
    const lineR = 8; // ohms
    const currentAmps = (powerMW * 1000) / vs; // since P(kW)/V(kV) = A
    const powerLossMW = (currentAmps * currentAmps * lineR) / 1e6;
    const efficiencyPct = Math.max(0, ((powerMW - powerLossMW) / powerMW) * 100);
    const kind = ns > np ? "Step-Up" : ns < np ? "Step-Down" : "Isolation (1:1)";
    return { ratio, vs, currentAmps, powerLossMW, efficiencyPct, kind };
  }, [vp, np, ns, powerMW]);

  const metrics: MetricSnapshot[] = [
    { label: "Transformer Mode", value: calc.kind, unit: `${calc.ratio.toFixed(1)}×` },
    { label: "Output Voltage (V_s)", value: calc.vs.toFixed(1), unit: "kV" },
    { label: "Grid Line Current", value: calc.currentAmps.toFixed(0), unit: "A" },
    {
      label: "I²R Line Loss",
      value: calc.powerLossMW.toFixed(2),
      unit: `MW (${calc.efficiencyPct.toFixed(1)}% eff)`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setVp(11);
        setNp(100);
        setNs(1000);
        setPowerMW(22);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="AC iron-core transformer and high-voltage power transmission line"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {calc.kind} Transformer · V_p={vp}kV ({np} turns) → V_s={calc.vs.toFixed(1)}kV ({ns}{" "}
              turns) · Grid Efficiency {calc.efficiencyPct.toFixed(1)}%
            </text>

            {/* Laminated Iron Core */}
            <rect
              x="115"
              y="72"
              width="160"
              height="145"
              rx="8"
              fill="none"
              stroke="#64748B"
              strokeWidth="18"
            />
            <rect
              x="124"
              y="81"
              width="142"
              height="127"
              rx="4"
              fill="none"
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Primary Coil Windings */}
            {Array.from({ length: Math.min(12, Math.max(3, Math.round(np / 80))) }).map((_, i) => (
              <rect key={i} x="96" y={92 + i * 9} width="38" height="5" rx="2" fill="#38BDF8" />
            ))}
            <text x="68" y="150" textAnchor="middle" className="fill-sky-300 text-[11px] font-mono">
              V_p={vp}kV
            </text>

            {/* Secondary Coil Windings */}
            {Array.from({ length: Math.min(14, Math.max(3, Math.round(ns / 100))) }).map((_, i) => (
              <rect key={i} x="256" y={84 + i * 9} width="38" height="5" rx="2" fill="#F59E0B" />
            ))}

            {/* Transmission Lines */}
            <line x1="294" y1="100" x2="475" y2="100" stroke="#F59E0B" strokeWidth="2.5" />
            <line x1="294" y1="185" x2="475" y2="185" stroke="#F59E0B" strokeWidth="2.5" />

            {/* Town Substation Load */}
            <rect
              x="465"
              y="88"
              width="60"
              height="110"
              rx="8"
              fill="#1E293B"
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="495"
              y="138"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              Town
            </text>
            <text
              x="495"
              y="155"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              {(powerMW - Math.min(powerMW, calc.powerLossMW)).toFixed(1)} MW
            </text>

            <text
              x="385"
              y="140"
              textAnchor="middle"
              className="fill-rose-300 text-[10px] font-mono"
            >
              Heat Loss I²R: {calc.powerLossMW.toFixed(2)} MW
            </text>
            <text
              x="385"
              y="156"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              Current I = {calc.currentAmps.toFixed(0)} A
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Power Delivered vs. Grid Heat Waste
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.efficiencyPct.toFixed(1)}% delivered
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden flex">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${calc.efficiencyPct}%` }}
            />
            <div
              className="h-full bg-rose-500 transition-all"
              style={{ width: `${100 - calc.efficiencyPct}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Primary Turns (N_p)</span>
              <span className="font-mono text-[var(--foreground)]">{np} turns</span>
            </div>
            <input
              type="range"
              min={50}
              max={500}
              step={50}
              value={np}
              onChange={(e) => setNp(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Secondary Turns (N_s)</span>
              <span className="font-mono text-[var(--foreground)]">{ns} turns</span>
            </div>
            <input
              type="range"
              min={100}
              max={2000}
              step={100}
              value={ns}
              onChange={(e) => setNs(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Generated Power (P)</span>
              <span className="font-mono text-[var(--foreground)]">{powerMW} MW</span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={powerMW}
              onChange={(e) => setPowerMW(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why High-Voltage Grids Save Energy (${calc.efficiencyPct.toFixed(1)}% Eff.)`}
      dynamicInsightBody={`Stepping ${vp} kV to ${calc.vs.toFixed(1)} kV (ratio ${calc.ratio.toFixed(1)}:1) cuts transmission current to ${calc.currentAmps.toFixed(0)} A, limiting I²R wire heating to ${calc.powerLossMW.toFixed(2)} MW across an 8 Ω grid line.`}
      observationSummary={`Transformer: Np=${np}, Ns=${ns}, Vs=${calc.vs.toFixed(1)}kV, loss=${calc.powerLossMW.toFixed(2)}MW`}
      onSaveObservation={onSaveObservation}
    />
  );
}
