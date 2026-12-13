import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ArithmeticGeometricSeriesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ArithmeticGeometricSeriesSim({
  onSaveObservation,
}: ArithmeticGeometricSeriesSimProps) {
  const topic = TOPIC_MAP["arithmetic-geometric-series"];
  const [seqType, setSeqType] = useState<"geometric" | "arithmetic">("geometric");
  const [firstTermA, setFirstTermA] = useState(16);
  const [stepOrRatio, setStepOrRatio] = useState(0.5);
  const [nTerms, setNTerms] = useState(8);

  const calc = useMemo(() => {
    const terms: number[] = [];
    for (let k = 0; k < nTerms; k++) {
      if (seqType === "arithmetic") {
        terms.push(firstTermA + k * stepOrRatio);
      } else {
        terms.push(firstTermA * Math.pow(stepOrRatio, k));
      }
    }
    const nthTerm = terms[terms.length - 1] ?? firstTermA;
    const partialSum = terms.reduce((acc, v) => acc + v, 0);
    const infiniteSum =
      seqType === "geometric" && Math.abs(stepOrRatio) < 1 ? firstTermA / (1 - stepOrRatio) : null;
    return { terms, nthTerm, partialSum, infiniteSum };
  }, [firstTermA, nTerms, seqType, stepOrRatio]);

  const metrics: MetricSnapshot[] = [
    { label: `Term a_${nTerms}`, value: calc.nthTerm.toFixed(2), unit: undefined },
    { label: `Partial Sum S_${nTerms}`, value: calc.partialSum.toFixed(2), unit: undefined },
    {
      label: seqType === "geometric" ? "Ratio (r)" : "Diff (d)",
      value: stepOrRatio.toFixed(2),
      unit: undefined,
    },
    {
      label: "Infinite Sum S_∞",
      value: calc.infiniteSum === null ? "Diverges" : calc.infiniteSum.toFixed(2),
      unit: undefined,
    },
  ];

  const maxTerm = Math.max(1, ...calc.terms.map((v) => Math.abs(v)));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSeqType("geometric");
        setFirstTermA(16);
        setStepOrRatio(0.5);
        setNTerms(8);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Arithmetic and geometric sequence bar chart"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {seqType === "geometric"
                ? `GP: a_n = ${firstTermA}·(${stepOrRatio.toFixed(2)})^(n−1)`
                : `AP: a_n = ${firstTermA} + (n−1)(${stepOrRatio.toFixed(1)})`}{" "}
              · S_{nTerms} = {calc.partialSum.toFixed(2)}
            </text>

            <line x1="55" y1="228" x2="515" y2="228" stroke="#64748B" strokeWidth="1.4" />
            {calc.terms.map((val, idx) => {
              const slotW = 440 / nTerms;
              const barW = Math.min(34, slotW * 0.7);
              const x = 65 + idx * slotW + (slotW - barW) / 2;
              const h = Math.max(3, (Math.abs(val) / maxTerm) * 165);
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={228 - h}
                    width={barW}
                    height={h}
                    rx="4"
                    fill={seqType === "geometric" ? "#38BDF8" : "#F59E0B"}
                    opacity="0.88"
                  />
                  <text
                    x={x + barW / 2}
                    y={222 - h}
                    textAnchor="middle"
                    className="fill-slate-200 text-[8.5px] font-mono"
                  >
                    {val >= 10 ? val.toFixed(1) : val.toFixed(2)}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="244"
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono"
                  >
                    n={idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Partial Sum Convergence ({seqType === "geometric" ? "GP" : "AP"})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.infiniteSum !== null
                ? `Converges to S_∞ = ${calc.infiniteSum.toFixed(2)}`
                : "Unbounded / Divergent as n → ∞"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">First Term (a₁)</div>
              <div className="font-semibold text-[var(--foreground)]">{firstTermA}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Partial Sum S_{nTerms}
              </div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {calc.partialSum.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Infinite Limit S_∞</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.infiniteSum === null ? "∞" : calc.infiniteSum.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Progression Type
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "geometric", label: "Geometric (GP)" },
                  { id: "arithmetic", label: "Arithmetic (AP)" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSeqType(t.id);
                    setStepOrRatio(t.id === "geometric" ? 0.5 : 3);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    seqType === t.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">First Term (a₁)</span>
              <span className="font-mono text-[var(--foreground)]">{firstTermA}</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={2}
              value={firstTermA}
              onChange={(e) => setFirstTermA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                {seqType === "geometric" ? "Common Ratio (r)" : "Common Difference (d)"}
              </span>
              <span className="font-mono text-[var(--foreground)]">{stepOrRatio.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={seqType === "geometric" ? 0.25 : 0}
              max={seqType === "geometric" ? 1.5 : 8}
              step={seqType === "geometric" ? 0.05 : 1}
              value={stepOrRatio}
              onChange={(e) => setStepOrRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Terms Displayed (n)</span>
              <span className="font-mono text-[var(--foreground)]">{nTerms} terms</span>
            </div>
            <input
              type="range"
              min={4}
              max={12}
              step={1}
              value={nTerms}
              onChange={(e) => setNTerms(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.infiniteSum !== null
          ? "Convergent Infinite Geometric Series"
          : seqType === "geometric"
            ? "Exponential Geometric Growth"
            : "Linear Arithmetic Progression"
      }
      dynamicInsightBody={
        calc.infiniteSum !== null
          ? `Because |r| = ${stepOrRatio.toFixed(2)} < 1, terms shrink toward zero and partial sums approach finite limit S_∞ = ${calc.infiniteSum.toFixed(2)}.`
          : `Term ${nTerms} reaches ${calc.nthTerm.toFixed(2)} with cumulative sum S_${nTerms} = ${calc.partialSum.toFixed(2)}.`
      }
      observationSummary={`${seqType.toUpperCase()}: a=${firstTermA}, param=${stepOrRatio}, n=${nTerms} -> Sn=${calc.partialSum.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
