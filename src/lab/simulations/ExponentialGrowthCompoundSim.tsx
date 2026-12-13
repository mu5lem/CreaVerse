import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ExponentialGrowthCompoundSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ExponentialGrowthCompoundSim({
  onSaveObservation,
}: ExponentialGrowthCompoundSimProps) {
  const topic = TOPIC_MAP["exponential-growth-compound"];
  const [principal, setPrincipal] = useState(1000);
  const [ratePct, setRatePct] = useState(10);
  const [compoundsPerYear, setCompoundsPerYear] = useState(4);
  const [yearsT, setYearsT] = useState(12);

  const calc = useMemo(() => {
    const r = ratePct / 100;
    const discrete = principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * yearsT);
    const continuous = principal * Math.exp(r * yearsT);
    const simple = principal * (1 + r * yearsT);
    const doublingYears = Math.log(2) / r;
    return { discrete, continuous, simple, doublingYears };
  }, [compoundsPerYear, principal, ratePct, yearsT]);

  const metrics: MetricSnapshot[] = [
    { label: "Simple Interest", value: Math.round(calc.simple).toLocaleString(), unit: "units" },
    {
      label: `Compound (${compoundsPerYear}×/yr)`,
      value: Math.round(calc.discrete).toLocaleString(),
      unit: "units",
    },
    {
      label: "Continuous Pe^(rt)",
      value: Math.round(calc.continuous).toLocaleString(),
      unit: "units",
    },
    { label: "Doubling Time", value: calc.doublingYears.toFixed(1), unit: "yrs" },
  ];

  const maxY = Math.max(calc.continuous * 1.15, principal * 3);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPrincipal(1000);
        setRatePct(10);
        setCompoundsPerYear(4);
        setYearsT(12);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Simple vs compound vs continuous exponential growth curves"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              P = {principal} · Rate = {ratePct}% · t = {yearsT} yrs · Doubling ≈{" "}
              {calc.doublingYears.toFixed(1)} yrs
            </text>

            {/* Axes */}
            <line x1="65" y1="238" x2="515" y2="238" stroke="#64748B" strokeWidth="1.5" />
            <line x1="65" y1="42" x2="65" y2="238" stroke="#64748B" strokeWidth="1.5" />

            {/* Simple Linear Line */}
            <line
              x1="65"
              y1={238 - (principal / maxY) * 185}
              x2="515"
              y2={238 - (calc.simple / maxY) * 185}
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* Continuous Exponential Curve */}
            <path
              d={Array.from({ length: 40 })
                .map((_, i) => {
                  const t = (i / 39) * yearsT;
                  const val = principal * Math.exp((ratePct / 100) * t);
                  const x = 65 + (i / 39) * 450;
                  const y = 238 - (val / maxY) * 185;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.4"
            />

            {/* Discrete Compound Curve */}
            <path
              d={Array.from({ length: 40 })
                .map((_, i) => {
                  const t = (i / 39) * yearsT;
                  const val =
                    principal *
                    Math.pow(1 + ratePct / 100 / compoundsPerYear, compoundsPerYear * t);
                  const x = 65 + (i / 39) * 450;
                  const y = 238 - (val / maxY) * 185;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.6"
            />

            {/* Endpoint Dots */}
            <circle cx="515" cy={238 - (calc.continuous / maxY) * 185} r="4.5" fill="#10B981" />
            <circle cx="515" cy={238 - (calc.discrete / maxY) * 185} r="4.5" fill="#F59E0B" />
            <circle cx="515" cy={238 - (calc.simple / maxY) * 185} r="4" fill="#94A3B8" />

            <text x="80" y="58" className="fill-emerald-300 text-[10px] font-mono">
              Continuous Pe^(rt): {Math.round(calc.continuous).toLocaleString()}
            </text>
            <text x="80" y="74" className="fill-amber-300 text-[10px] font-mono">
              Compound ({compoundsPerYear}×/yr): {Math.round(calc.discrete).toLocaleString()}
            </text>
            <text x="80" y="90" className="fill-slate-400 text-[10px] font-mono">
              Simple Linear: {Math.round(calc.simple).toLocaleString()}
            </text>
            <text
              x="510"
              y="254"
              textAnchor="end"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              t = {yearsT} years
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Euler Limit Convergence as Compounding Frequency n Grows
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Rule of 70 ≈ {(70 / ratePct).toFixed(1)} yrs
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            {[
              { label: "Annual (n=1)", n: 1 },
              { label: "Monthly (n=12)", n: 12 },
              { label: "Continuous (n→∞)", n: Infinity },
            ].map((item) => {
              const r = ratePct / 100;
              const val =
                item.n === Infinity
                  ? principal * Math.exp(r * yearsT)
                  : principal * Math.pow(1 + r / item.n, item.n * yearsT);
              return (
                <div
                  key={item.label}
                  className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
                >
                  <div className="text-[10px] text-[var(--muted-foreground)]">{item.label}</div>
                  <div className="font-semibold text-[var(--foreground)] mt-0.5">
                    {Math.round(val).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Annual Rate (r)</span>
              <span className="font-mono text-[var(--foreground)]">{ratePct}% / yr</span>
            </div>
            <input
              type="range"
              min={2}
              max={20}
              step={1}
              value={ratePct}
              onChange={(e) => setRatePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Compounds per Year (n)</span>
              <span className="font-mono text-[var(--foreground)]">{compoundsPerYear}× / yr</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={compoundsPerYear}
              onChange={(e) => setCompoundsPerYear(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Duration (t)</span>
              <span className="font-mono text-[var(--foreground)]">{yearsT} years</span>
            </div>
            <input
              type="range"
              min={2}
              max={25}
              step={1}
              value={yearsT}
              onChange={(e) => setYearsT(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Exponential Compounding Approaches e^(rt)"
      dynamicInsightBody={`At ${ratePct}% annual rate over ${yearsT} years, compounding ${compoundsPerYear} times/year yields ${Math.round(calc.discrete).toLocaleString()}, closely approaching the continuous ceiling ${Math.round(calc.continuous).toLocaleString()}.`}
      observationSummary={`Exp Growth: P=${principal}, r=${ratePct}%, n=${compoundsPerYear}, t=${yearsT}y -> ${Math.round(calc.discrete)} vs cont ${Math.round(calc.continuous)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
