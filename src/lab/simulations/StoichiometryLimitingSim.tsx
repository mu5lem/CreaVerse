import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface StoichiometryLimitingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function StoichiometryLimitingSim({ onSaveObservation }: StoichiometryLimitingSimProps) {
  const topic = TOPIC_MAP["stoichiometry-limiting"];
  const [molesH2, setMolesH2] = useState(6);
  const [molesO2, setMolesO2] = useState(4);

  // 2 H2 + O2 -> 2 H2O
  const calc = useMemo(() => {
    const o2Needed = molesH2 / 2;
    const h2Needed = molesO2 * 2;
    const rxnExtent = Math.min(molesH2 / 2, molesO2);
    const h2oFormed = rxnExtent * 2;
    const h2Excess = molesH2 - rxnExtent * 2;
    const o2Excess = molesO2 - rxnExtent;
    const limiting = o2Needed < molesO2 ? "H₂" : h2Needed < molesH2 ? "O₂" : "Stoichiometric Match";
    return { h2oFormed, h2Excess, o2Excess, limiting };
  }, [molesH2, molesO2]);

  const yieldCurve = useMemo(() => {
    const pts: string[] = [];
    for (let h = 0; h <= 12; h += 0.5) {
      const yVal = Math.min(h, molesO2 * 2);
      const x = 44 + (h / 12) * 530;
      const y = 132 - (yVal / 12) * 106;
      pts.push(`${h === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [molesO2]);

  const metrics: MetricSnapshot[] = [
    { label: "Limiting Reactant", value: calc.limiting, unit: undefined },
    { label: "H₂O Yield", value: String(calc.h2oFormed), unit: "mol" },
    { label: "Excess H₂", value: String(calc.h2Excess), unit: "mol" },
    { label: "Excess O₂", value: String(calc.o2Excess), unit: "mol" },
  ];

  const renderH2 = (key: string) => (
    <div
      key={key}
      className="inline-flex items-center px-1.5 py-1 rounded-full bg-slate-800 border border-slate-600 gap-0.5"
    >
      <span className="w-3 h-3 rounded-full bg-sky-300 inline-block" />
      <span className="w-3 h-3 rounded-full bg-sky-300 inline-block" />
    </div>
  );

  const renderO2 = (key: string) => (
    <div
      key={key}
      className="inline-flex items-center px-1.5 py-1 rounded-full bg-slate-800 border border-slate-600 gap-0.5"
    >
      <span className="w-3.5 h-3.5 rounded-full bg-rose-500 inline-block" />
      <span className="w-3.5 h-3.5 rounded-full bg-rose-500 inline-block" />
    </div>
  );

  const renderH2O = (key: string) => (
    <div
      key={key}
      className="inline-flex items-center px-1.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 gap-0.5"
    >
      <span className="w-2.5 h-2.5 rounded-full bg-sky-300 inline-block" />
      <span className="w-3.5 h-3.5 rounded-full bg-rose-500 inline-block" />
      <span className="w-2.5 h-2.5 rounded-full bg-sky-300 inline-block" />
    </div>
  );

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMolesH2(6);
        setMolesO2(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>Reaction: 2 H₂ + O₂ → 2 H₂O</span>
            <span className="text-amber-400">Limiting: {calc.limiting}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-stretch">
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono text-slate-400 mb-2">
                  Initial Reactants ({molesH2} H₂ + {molesO2} O₂)
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {Array.from({ length: molesH2 }).map((_, i) => renderH2(`in-h2-${i}`))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: molesO2 }).map((_, i) => renderO2(`in-o2-${i}`))}
                </div>
              </div>
              <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                Required ratio: 2 mol H₂ per 1 mol O₂
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono text-emerald-300 mb-2">
                  After Reaction: {calc.h2oFormed} H₂O Formed
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {calc.h2oFormed === 0 ? (
                    <span className="text-xs text-slate-500 font-mono">
                      No reaction without both gases
                    </span>
                  ) : (
                    Array.from({ length: calc.h2oFormed }).map((_, i) => renderH2O(`out-h2o-${i}`))
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <div className="text-[11px] font-mono text-amber-300 mb-1.5">
                  Leftover Excess: {calc.h2Excess} H₂, {calc.o2Excess} O₂
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[24px]">
                  {Array.from({ length: calc.h2Excess }).map((_, i) => renderH2(`ex-h2-${i}`))}
                  {Array.from({ length: calc.o2Excess }).map((_, i) => renderO2(`ex-o2-${i}`))}
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Product Yield Ceiling vs. Added H₂ (at {molesO2} mol O₂)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Max Yield: {calc.h2oFormed} mol H₂O
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Limiting reactant plateau curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={yieldCurve} fill="none" stroke="#10B981" strokeWidth="2.4" />
            <circle
              cx={44 + (molesH2 / 12) * 530}
              cy={132 - (calc.h2oFormed / 12) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 mol H₂
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              12 mol H₂
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Hydrogen (H₂) Input</span>
              <span className="font-mono text-[var(--foreground)]">{molesH2} mol</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={2}
              value={molesH2}
              onChange={(e) => setMolesH2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Oxygen (O₂) Input</span>
              <span className="font-mono text-[var(--foreground)]">{molesO2} mol</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={1}
              value={molesO2}
              onChange={(e) => setMolesO2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.limiting === "Stoichiometric Match"
          ? "Exact Stoichiometric Ratio"
          : `${calc.limiting} Limits Product Yield`
      }
      dynamicInsightBody={
        calc.limiting === "Stoichiometric Match"
          ? `Every molecule reacts cleanly (2:1 H₂:O₂ ratio), converting all reactants into ${calc.h2oFormed} mol H₂O with zero waste.`
          : `Because ${calc.limiting} runs out first after yielding ${calc.h2oFormed} mol H₂O, ${calc.h2Excess + calc.o2Excess} mol of unreacted excess gas remains.`
      }
      observationSummary={`${molesH2} H2 + ${molesO2} O2 -> ${calc.h2oFormed} H2O (limiting: ${calc.limiting})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
