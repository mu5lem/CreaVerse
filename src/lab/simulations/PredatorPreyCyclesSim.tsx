import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PredatorPreyCyclesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PredatorPreyCyclesSim({ onSaveObservation }: PredatorPreyCyclesSimProps) {
  const topic = TOPIC_MAP["predator-prey-cycles"];
  const [preyGrowth, setPreyGrowth] = useState(1.0);
  const [predationRate, setPredationRate] = useState(0.04);
  const [timeStepIdx, setTimeStepIdx] = useState(90);

  // RK4 integration of Lotka-Volterra over 240 steps (t = 0..24)
  const series = useMemo(() => {
    const dt = 0.1;
    const alpha = preyGrowth;
    const beta = predationRate;
    const delta = 0.02;
    const gamma = 0.65;

    let R = 40;
    let F = 12;
    const pts: { t: number; R: number; F: number }[] = [];
    for (let i = 0; i <= 240; i++) {
      pts.push({ t: i * dt, R, F });
      const dR = (r: number, f: number) => alpha * r - beta * r * f;
      const dF = (r: number, f: number) => delta * r * f - gamma * f;
      const k1R = dR(R, F);
      const k1F = dF(R, F);
      const k2R = dR(R + 0.5 * dt * k1R, F + 0.5 * dt * k1F);
      const k2F = dF(R + 0.5 * dt * k1R, F + 0.5 * dt * k1F);
      const k3R = dR(R + 0.5 * dt * k2R, F + 0.5 * dt * k2F);
      const k3F = dF(R + 0.5 * dt * k2R, F + 0.5 * dt * k2F);
      const k4R = dR(R + dt * k3R, F + dt * k3F);
      const k4F = dF(R + dt * k3R, F + dt * k3F);
      R = Math.max(1, Math.min(220, R + (dt / 6) * (k1R + 2 * k2R + 2 * k3R + k4R)));
      F = Math.max(1, Math.min(180, F + (dt / 6) * (k1F + 2 * k2F + 2 * k3F + k4F)));
    }
    const maxPop = Math.max(...pts.map((p) => Math.max(p.R, p.F)), 60);
    return { pts, maxPop };
  }, [predationRate, preyGrowth]);

  const current = series.pts[timeStepIdx];
  const rabbitIcons = Math.min(28, Math.max(1, Math.round(current.R / 4)));
  const foxIcons = Math.min(18, Math.max(1, Math.round(current.F / 3)));

  const preyPath = series.pts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${(44 + (i / 240) * 530).toFixed(1)} ${(132 - (p.R / series.maxPop) * 106).toFixed(1)}`,
    )
    .join(" ");
  const predPath = series.pts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${(44 + (i / 240) * 530).toFixed(1)} ${(132 - (p.F / series.maxPop) * 106).toFixed(1)}`,
    )
    .join(" ");

  const metrics: MetricSnapshot[] = [
    { label: "Prey (Rabbits)", value: Math.round(current.R).toString(), unit: "ind" },
    { label: "Predators (Foxes)", value: Math.round(current.F).toString(), unit: "ind" },
    { label: "Prey:Predator", value: (current.R / current.F).toFixed(1), unit: ": 1" },
    { label: "Cycle Time (t)", value: current.t.toFixed(1), unit: "yr" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onStep={() => setTimeStepIdx((i) => (i + 10) % 241)}
      onReset={() => {
        setPreyGrowth(1.0);
        setPredationRate(0.04);
        setTimeStepIdx(90);
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>Ecosystem Snapshot at Year {current.t.toFixed(1)}</span>
            <span className="text-emerald-300">
              R={Math.round(current.R)} · F={Math.round(current.F)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 flex flex-col justify-between">
              <div className="text-xs font-mono text-emerald-300 mb-2">
                Prey Population (Rabbits: {Math.round(current.R)})
              </div>
              <div className="flex flex-wrap gap-2 content-start">
                {Array.from({ length: rabbitIcons }).map((_, idx) => (
                  <span
                    key={`r-${idx}`}
                    className="w-5 h-5 rounded-full bg-emerald-400/25 border border-emerald-400 text-[10px] font-mono flex items-center justify-center text-emerald-200"
                  >
                    R
                  </span>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                Growth Rate α = {preyGrowth.toFixed(2)} / yr
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 flex flex-col justify-between">
              <div className="text-xs font-mono text-amber-300 mb-2">
                Predator Population (Foxes: {Math.round(current.F)})
              </div>
              <div className="flex flex-wrap gap-2 content-start">
                {Array.from({ length: foxIcons }).map((_, idx) => (
                  <span
                    key={`f-${idx}`}
                    className="w-6 h-6 rounded-lg bg-amber-500/25 border border-amber-400 text-[11px] font-mono font-bold flex items-center justify-center text-amber-200"
                  >
                    F
                  </span>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                Predation Coefficient β = {predationRate.toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Coupled Population Oscillations (Green: Prey, Orange: Predators)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              t = {current.t.toFixed(1)} yr
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Lotka Volterra oscillation curves"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={preyPath} fill="none" stroke="#10B981" strokeWidth="2.3" />
            <path d={predPath} fill="none" stroke="#F97316" strokeWidth="2.3" />
            <line
              x1={44 + (timeStepIdx / 240) * 530}
              y1="20"
              x2={44 + (timeStepIdx / 240) * 530}
              y2="132"
              stroke="#E2E8F0"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 yr
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              24 yr
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Prey Birth Rate (α)</span>
              <span className="font-mono text-[var(--foreground)]">
                {preyGrowth.toFixed(2)} / yr
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={1.6}
              step={0.1}
              value={preyGrowth}
              onChange={(e) => setPreyGrowth(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Predation Rate (β)</span>
              <span className="font-mono text-[var(--foreground)]">{predationRate.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.08}
              step={0.005}
              value={predationRate}
              onChange={(e) => setPredationRate(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Scrub Timeline</span>
              <span className="font-mono text-[var(--foreground)]">{current.t.toFixed(1)} yr</span>
            </div>
            <input
              type="range"
              min={0}
              max={240}
              step={1}
              value={timeStepIdx}
              onChange={(e) => setTimeStepIdx(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Phase-Lagged Ecological Cycle"
      dynamicInsightBody={`At year ${current.t.toFixed(1)}, ${Math.round(current.R)} prey sustain ${Math.round(current.F)} predators. Watch how each predator surge trails behind a prey boom, then crashes only after prey numbers drop.`}
      observationSummary={`alpha=${preyGrowth}, beta=${predationRate}, t=${current.t.toFixed(1)}yr -> R=${Math.round(current.R)}, F=${Math.round(current.F)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
