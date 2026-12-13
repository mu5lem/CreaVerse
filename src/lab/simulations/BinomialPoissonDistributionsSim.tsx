import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BinomialPoissonDistributionsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function logFact(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

export function BinomialPoissonDistributionsSim({
  onSaveObservation,
}: BinomialPoissonDistributionsSimProps) {
  const topic = TOPIC_MAP["binomial-poisson-distributions"];
  const [n, setN] = useState(20);
  const [p, setP] = useState(0.15);

  const calc = useMemo(() => {
    const lambda = n * p;
    const varianceBin = n * p * (1 - p);
    const maxK = Math.min(
      n,
      Math.max(12, Math.ceil(lambda + 4 * Math.sqrt(Math.max(0.5, lambda)))),
    );
    const bars: { k: number; bin: number; poi: number }[] = [];
    let maxProb = 0.05;
    let totalDiff = 0;

    for (let k = 0; k <= maxK; k++) {
      const logC = logFact(n) - logFact(k) - logFact(n - k);
      const bin = Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
      const poi = Math.exp(-lambda + k * Math.log(Math.max(1e-9, lambda)) - logFact(k));
      maxProb = Math.max(maxProb, bin, poi);
      totalDiff += Math.abs(bin - poi);
      bars.push({ k, bin, poi });
    }

    return { lambda, varianceBin, maxProb, totalDiff, bars };
  }, [n, p]);

  const metrics: MetricSnapshot[] = [
    { label: "Mean λ = np", value: calc.lambda.toFixed(2), unit: "events" },
    { label: "Binomial Var npq", value: calc.varianceBin.toFixed(2), unit: undefined },
    { label: "Poisson Var λ", value: calc.lambda.toFixed(2), unit: undefined },
    {
      label: "TV Distance Σ|B−P|",
      value: calc.totalDiff.toFixed(3),
      unit: p <= 0.1 && n >= 20 ? "tight fit" : "diverging",
    },
  ];

  const poiPath = calc.bars
    .map((b, i) => {
      const bw = 440 / calc.bars.length;
      const x = 60 + i * bw + bw / 2;
      const y = 225 - (b.poi / calc.maxProb) * 165;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setN(20);
        setP(0.15);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Binomial bar distribution with Poisson curve overlay"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Binomial B(n={n}, p={p.toFixed(2)}) (Sky Bars) vs. Poisson(λ={calc.lambda.toFixed(2)})
              (Amber Line)
            </text>

            <line x1="55" y1="225" x2="505" y2="225" stroke="#475569" strokeWidth="1.4" />

            {calc.bars.map((b, i) => {
              const bw = 440 / calc.bars.length;
              const x = 60 + i * bw + 2;
              const h = (b.bin / calc.maxProb) * 165;
              return (
                <g key={b.k}>
                  <rect
                    x={x}
                    y={225 - h}
                    width={Math.max(4, bw - 4)}
                    height={h}
                    rx="2"
                    fill="#38BDF8"
                    fillOpacity="0.55"
                    stroke="#38BDF8"
                    strokeWidth="1"
                  />
                  {(calc.bars.length <= 16 || i % 2 === 0) && (
                    <text
                      x={x + (bw - 4) / 2}
                      y="241"
                      textAnchor="middle"
                      className="fill-slate-400 text-[9px] font-mono"
                    >
                      {b.k}
                    </text>
                  )}
                </g>
              );
            })}

            <path d={poiPath} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            {calc.bars.map((b, i) => {
              const bw = 440 / calc.bars.length;
              const x = 60 + i * bw + bw / 2;
              const y = 225 - (b.poi / calc.maxProb) * 165;
              return <circle key={b.k} cx={x} cy={y} r="3" fill="#F59E0B" />;
            })}

            <text
              x="280"
              y="262"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Number of Successes k
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Poisson Regime Check (Large n, Small p)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {n >= 20 && p <= 0.15 ? "Excellent Poisson Regime" : "Moderate / Skewed Binomial"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                P(X = 0) Binomial vs Poisson
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {((1 - p) ** n).toFixed(4)} vs {Math.exp(-calc.lambda).toFixed(4)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Variance Ratio np(1−p) / λ
              </div>
              <div className="font-semibold text-[var(--foreground)]">{(1 - p).toFixed(2)}</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Number of Trials (n)</span>
              <span className="font-mono text-[var(--foreground)]">{n} trials</span>
            </div>
            <input
              type="range"
              min={5}
              max={45}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Success Probability (p)</span>
              <span className="font-mono text-[var(--foreground)]">{p.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.04}
              max={0.6}
              step={0.02}
              value={p}
              onChange={(e) => setP(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Poisson Limit: Total Variation Error = ${calc.totalDiff.toFixed(3)}`}
      dynamicInsightBody={`As n grows and p drops (keeping λ = np = ${calc.lambda.toFixed(2)}), Binomial bars converge smoothly onto the amber Poisson curve. Notice how Binomial variance np(1−p) = ${calc.varianceBin.toFixed(2)} approaches λ when p is small.`}
      observationSummary={`Binomial vs Poisson: n=${n}, p=${p.toFixed(2)}, lambda=${calc.lambda.toFixed(2)}, TVD=${calc.totalDiff.toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
