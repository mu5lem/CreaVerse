import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ProbabilityDiceSpinnerSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SECTOR_COLORS = ["#38BDF8", "#F59E0B", "#10B981", "#A78BFA", "#FB7185", "#2DD4BF"];

export function ProbabilityDiceSpinnerSim({ onSaveObservation }: ProbabilityDiceSpinnerSimProps) {
  const topic = TOPIC_MAP["probability-dice-spinner"];
  const [sectors, setSectors] = useState(4);
  const [counts, setCounts] = useState<number[]>([12, 10, 14, 14, 0, 0]);
  const [lastOutcome, setLastOutcome] = useState(2);

  const runTrials = (n: number) => {
    setCounts((prev) => {
      const next = [...prev];
      let latest = lastOutcome;
      for (let i = 0; i < n; i++) {
        const pick = Math.floor(Math.random() * sectors);
        next[pick] = (next[pick] ?? 0) + 1;
        latest = pick + 1;
      }
      setLastOutcome(latest);
      return next;
    });
  };

  const calc = useMemo(() => {
    const active = counts.slice(0, sectors);
    const total = active.reduce((a, b) => a + b, 0);
    const theoreticalPct = 100 / sectors;
    const maxDev =
      total === 0
        ? 0
        : Math.max(...active.map((c) => Math.abs((c / total) * 100 - theoreticalPct)));
    const firstExpPct = total === 0 ? 0 : (active[0] / total) * 100;
    return { active, total, theoreticalPct, maxDev, firstExpPct };
  }, [counts, sectors]);

  const metrics: MetricSnapshot[] = [
    { label: "Total Spins", value: `${calc.total}`, unit: "trials" },
    { label: "Theoretical P(1)", value: calc.theoreticalPct.toFixed(1), unit: "%" },
    { label: "Experimental P(1)", value: calc.firstExpPct.toFixed(1), unit: "%" },
    { label: "Max Deviation", value: calc.maxDev.toFixed(1), unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSectors(4);
        setCounts([12, 10, 14, 14, 0, 0]);
        setLastOutcome(2);
      }}
      stageToolbarExtra={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => runTrials(10)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 cursor-pointer"
          >
            +10 Spins
          </button>
          <button
            type="button"
            onClick={() => runTrials(100)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
          >
            +100 Spins
          </button>
        </div>
      }
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Probability spinner wheel and live frequency bar chart"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {sectors}-Sector Fair Spinner · Total Trials = {calc.total} · Last Roll = #
              {lastOutcome}
            </text>

            {/* Spinner Wheel */}
            <g transform="translate(135, 152)">
              {Array.from({ length: sectors }).map((_, idx) => {
                const a1 = (idx / sectors) * Math.PI * 2 - Math.PI / 2;
                const a2 = ((idx + 1) / sectors) * Math.PI * 2 - Math.PI / 2;
                const r = 84;
                const x1 = r * Math.cos(a1);
                const y1 = r * Math.sin(a1);
                const x2 = r * Math.cos(a2);
                const y2 = r * Math.sin(a2);
                const mid = (a1 + a2) / 2;
                const lx = 54 * Math.cos(mid);
                const ly = 54 * Math.sin(mid);
                return (
                  <g key={idx}>
                    <path
                      d={`M 0 0 L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
                      fill={SECTOR_COLORS[idx]}
                      fillOpacity={lastOutcome === idx + 1 ? 0.92 : 0.45}
                      stroke="#090F1D"
                      strokeWidth="2"
                    />
                    <text
                      x={lx}
                      y={ly + 4}
                      textAnchor="middle"
                      className="fill-white text-[13px] font-mono font-bold"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
              <circle cx="0" cy="0" r="14" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-amber-300 text-[11px] font-mono font-bold"
              >
                #{lastOutcome}
              </text>
            </g>

            {/* Experimental Frequency Bars */}
            <g transform="translate(260, 56)">
              <text x="0" y="0" className="fill-slate-300 text-[10px] font-mono">
                Experimental vs. Theoretical ({calc.theoreticalPct.toFixed(1)}%)
              </text>
              {/* Theoretical Reference Dashed Line */}
              <line
                x1="0"
                y1={170 - (calc.theoreticalPct / 50) * 140}
                x2="265"
                y2={170 - (calc.theoreticalPct / 50) * 140}
                stroke="#F59E0B"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />

              {calc.active.map((c, idx) => {
                const pct = calc.total === 0 ? 0 : (c / calc.total) * 100;
                const barH = Math.min(145, (pct / 50) * 140);
                const x = 14 + idx * 42;
                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={170 - barH}
                      width="26"
                      height={barH}
                      rx="3"
                      fill={SECTOR_COLORS[idx]}
                      opacity="0.88"
                    />
                    <text
                      x={x + 13}
                      y={165 - barH}
                      textAnchor="middle"
                      className="fill-slate-200 text-[9px] font-mono"
                    >
                      {pct.toFixed(0)}%
                    </text>
                    <text
                      x={x + 13}
                      y="186"
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Outcome Count Distribution ({calc.total} Spins)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Expected = {(calc.total / sectors).toFixed(1)} per sector
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-mono tabular-nums">
            {calc.active.map((c, idx) => (
              <div
                key={idx}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">Sector #{idx + 1}</div>
                <div className="font-semibold text-[var(--foreground)]">{c}</div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Equal Spinner Sectors (N)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {sectors} sectors (1/{sectors})
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              step={1}
              value={sectors}
              onChange={(e) => {
                setSectors(Number(e.target.value));
                setCounts([0, 0, 0, 0, 0, 0]);
              }}
              className="w-full sci-slider"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runTrials(1)}
              className="py-2 px-3 text-xs font-medium rounded-xl border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
            >
              Spin Once
            </button>
            <button
              type="button"
              onClick={() => setCounts([0, 0, 0, 0, 0, 0])}
              className="py-2 px-3 text-xs font-medium rounded-xl border border-[var(--border)] bg-[var(--parchment)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
            >
              Zero Counts
            </button>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Law of Large Numbers Convergence"
      dynamicInsightBody={`With ${sectors} equal sectors, theoretical probability is ${calc.theoreticalPct.toFixed(1)}% each. Across ${calc.total} trials, maximum experimental deviation is ${calc.maxDev.toFixed(1)}%—tap +100 Spins to watch it shrink.`}
      observationSummary={`Probability: ${sectors} sectors, n=${calc.total}, exp P(1)=${calc.firstExpPct.toFixed(1)}%, theo=${calc.theoreticalPct.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
