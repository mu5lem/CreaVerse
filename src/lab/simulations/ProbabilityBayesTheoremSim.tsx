import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ProbabilityBayesTheoremSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ProbabilityBayesTheoremSim({ onSaveObservation }: ProbabilityBayesTheoremSimProps) {
  const topic = TOPIC_MAP["probability-bayes-theorem"];
  const [prevalencePct, setPrevalencePct] = useState(2); // 1..40 %
  const [sensitivityPct, setSensitivityPct] = useState(95); // P(+ | D)
  const [specificityPct, setSpecificityPct] = useState(90); // P(- | not D)

  const stats = useMemo(() => {
    const N = 200; // visual icon grid of 200 people (20x10)
    const pD = prevalencePct / 100;
    const sens = sensitivityPct / 100;
    const spec = specificityPct / 100;
    const fpr = 1 - spec;

    const pPos = pD * sens + (1 - pD) * fpr;
    const posterior = pPos > 0 ? (pD * sens) / pPos : 0;

    const infectedCount = Math.round(N * pD);
    const healthyCount = N - infectedCount;
    const tp = Math.round(infectedCount * sens);
    const fn = infectedCount - tp;
    const fp = Math.round(healthyCount * fpr);
    const tn = healthyCount - fp;

    return { N, tp, fn, fp, tn, posteriorPct: posterior * 100, pPosPct: pPos * 100 };
  }, [prevalencePct, sensitivityPct, specificityPct]);

  const dots = useMemo(() => {
    const list: ("TP" | "FN" | "FP" | "TN")[] = [];
    for (let i = 0; i < stats.tp; i++) list.push("TP");
    for (let i = 0; i < stats.fn; i++) list.push("FN");
    for (let i = 0; i < stats.fp; i++) list.push("FP");
    for (let i = 0; i < stats.tn; i++) list.push("TN");
    return list;
  }, [stats.fn, stats.fp, stats.tn, stats.tp]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Posterior P(D | +)",
      value: `${stats.posteriorPct.toFixed(1)}%`,
      unit: "True chance if +",
    },
    { label: "True Positives (TP)", value: `${stats.tp}`, unit: `of ${stats.N}` },
    { label: "False Positives (FP)", value: `${stats.fp}`, unit: `of ${stats.N}` },
    {
      label: "Total Positive Tests",
      value: `${stats.tp + stats.fp}`,
      unit: `${stats.pPosPct.toFixed(1)}% pop`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPrevalencePct(2);
        setSensitivityPct(95);
        setSpecificityPct(90);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="200-person diagnostic matrix visualizing Bayes theorem"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              200-Person Screening Population · Posterior P(D | +) = {stats.tp} / ({stats.tp} +{" "}
              {stats.fp}) = {stats.posteriorPct.toFixed(1)}%
            </text>

            {/* 20 columns x 10 rows grid */}
            {dots.map((type, idx) => {
              const col = idx % 20;
              const row = Math.floor(idx / 20);
              const x = 52 + col * 24;
              const y = 48 + row * 19;
              const fill =
                type === "TP"
                  ? "#10B981"
                  : type === "FN"
                    ? "#F43F5E"
                    : type === "FP"
                      ? "#F59E0B"
                      : "#334155";
              return <circle key={idx} cx={x} cy={y} r={type === "TN" ? 5 : 6.2} fill={fill} />;
            })}

            {/* Legend */}
            <g transform="translate(32, 250)">
              <circle cx="8" cy="0" r="5" fill="#10B981" />
              <text x="18" y="4" className="fill-emerald-300 text-[10px] font-mono">
                TP ({stats.tp})
              </text>
              <circle cx="96" cy="0" r="5" fill="#F59E0B" />
              <text x="106" y="4" className="fill-amber-300 text-[10px] font-mono">
                False + ({stats.fp})
              </text>
              <circle cx="208" cy="0" r="5" fill="#F43F5E" />
              <text x="218" y="4" className="fill-rose-300 text-[10px] font-mono">
                False − ({stats.fn})
              </text>
              <circle cx="318" cy="0" r="5" fill="#475569" />
              <text x="328" y="4" className="fill-slate-400 text-[10px] font-mono">
                True Negative ({stats.tn})
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Positive Test Composition: True Positives vs. False Alarms
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Base Rate {prevalencePct}% → Updated Posterior {stats.posteriorPct.toFixed(1)}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 92"
            className="w-full h-22 block"
            role="img"
            aria-label="Bayes positive test composition bar"
          >
            <rect
              x="44"
              y="24"
              width={Math.max(4, (stats.posteriorPct / 100) * 516)}
              height="32"
              rx="6"
              fill="#10B981"
            />
            <rect
              x={44 + (stats.posteriorPct / 100) * 516}
              y="24"
              width={Math.max(4, ((100 - stats.posteriorPct) / 100) * 516)}
              height="32"
              rx="6"
              fill="#F59E0B"
            />
            <text x="44" y="74" className="fill-emerald-500 text-[10.5px] font-mono font-semibold">
              True D given +: {stats.posteriorPct.toFixed(1)}%
            </text>
            <text
              x="560"
              y="74"
              textAnchor="end"
              className="fill-amber-500 text-[10.5px] font-mono font-semibold"
            >
              False Alarm given +: {(100 - stats.posteriorPct).toFixed(1)}%
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Base Prevalence P(D)</span>
              <span className="font-mono text-[var(--foreground)]">{prevalencePct}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              step={1}
              value={prevalencePct}
              onChange={(e) => setPrevalencePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Test Sensitivity P(+ | D)
              </span>
              <span className="font-mono text-[var(--foreground)]">{sensitivityPct}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={100}
              step={1}
              value={sensitivityPct}
              onChange={(e) => setSensitivityPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Test Specificity P(− | ¬D)
              </span>
              <span className="font-mono text-[var(--foreground)]">{specificityPct}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={99}
              step={1}
              value={specificityPct}
              onChange={(e) => setSpecificityPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why a ${sensitivityPct}% Accurate Test Gives ${stats.posteriorPct.toFixed(1)}% Certainty`}
      dynamicInsightBody={`Out of 200 people, ${stats.tp} have the condition and test positive (green), while ${stats.fp} healthy people also trigger false positives (amber). So P(D|+) = ${stats.tp}/(${stats.tp}+${stats.fp}) = ${stats.posteriorPct.toFixed(1)}%.`}
      observationSummary={`Prev=${prevalencePct}%, Sens=${sensitivityPct}%, Spec=${specificityPct}% -> P(D|+)=${stats.posteriorPct.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
