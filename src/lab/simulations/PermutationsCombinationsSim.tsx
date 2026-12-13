import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PermutationsCombinationsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function fact(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function PermutationsCombinationsSim({
  onSaveObservation,
}: PermutationsCombinationsSimProps) {
  const topic = TOPIC_MAP["permutations-combinations"];
  const [nTotal, setNTotal] = useState(5);
  const [rChoose, setRChoose] = useState(2);

  const safeR = Math.min(rChoose, nTotal);

  const calc = useMemo(() => {
    const nFact = fact(nTotal);
    const rFact = fact(safeR);
    const nMrFact = fact(nTotal - safeR);
    const nPr = nFact / nMrFact;
    const nCr = nPr / rFact;
    return { nPr, nCr, rFact };
  }, [nTotal, safeR]);

  const metrics: MetricSnapshot[] = [
    { label: "Items Available (n)", value: `${nTotal}`, unit: undefined },
    { label: "Slots / Chosen (r)", value: `${safeR}`, unit: undefined },
    { label: "Permutations (ⁿP_r)", value: calc.nPr.toLocaleString(), unit: "ordered" },
    { label: "Combinations (ⁿC_r)", value: calc.nCr.toLocaleString(), unit: "subsets" },
  ];

  // Build Pascal's Triangle rows 0..7
  const pascalRows = useMemo(() => {
    const rows: number[][] = [];
    for (let row = 0; row <= 7; row++) {
      const arr: number[] = [];
      for (let col = 0; col <= row; col++) {
        arr.push(fact(row) / (fact(col) * fact(row - col)));
      }
      rows.push(arr);
    }
    return rows;
  }, []);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNTotal(5);
        setRChoose(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Pascal's triangle highlighting combinations nCr alongside ordered permutation factor r factorial"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Pascal&apos;s Triangle Row n = {nTotal} · ⁿC_r = {calc.nCr} · ⁿP_r = {calc.nPr} (={" "}
              {calc.nCr} × {safeR}!)
            </text>

            {/* Pascal Triangle Nodes */}
            {pascalRows.map((rowVals, rowIdx) => {
              const y = 52 + rowIdx * 28;
              const spacing = 42;
              const startX = 210 - (rowIdx * spacing) / 2;
              return (
                <g key={rowIdx}>
                  <text x="26" y={y + 4} className="fill-slate-500 text-[9px] font-mono">
                    n={rowIdx}
                  </text>
                  {rowVals.map((val, colIdx) => {
                    const cx = startX + colIdx * spacing;
                    const isSelected = rowIdx === nTotal && colIdx === safeR;
                    const isRow = rowIdx === nTotal;
                    return (
                      <g key={colIdx}>
                        <circle
                          cx={cx}
                          cy={y}
                          r={isSelected ? 13 : 11}
                          fill={
                            isSelected ? "#F59E0B" : isRow ? "rgba(56, 189, 248, 0.25)" : "#1E293B"
                          }
                          stroke={isSelected ? "#FDE68A" : isRow ? "#38BDF8" : "#475569"}
                          strokeWidth={isSelected ? 2 : 1}
                        />
                        <text
                          x={cx}
                          y={y + 3.5}
                          textAnchor="middle"
                          className={`text-[9.5px] font-mono ${isSelected ? "fill-slate-950 font-bold" : "fill-slate-200"}`}
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Right Comparison Box */}
            <rect
              x="372"
              y="64"
              width="166"
              height="162"
              rx="10"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.4"
            />
            <text
              x="455"
              y="90"
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono font-semibold"
            >
              Order Matters (ⁿP_r)
            </text>
            <text
              x="455"
              y="112"
              textAnchor="middle"
              className="fill-slate-100 text-[16px] font-mono font-bold"
            >
              {calc.nPr.toLocaleString()}
            </text>
            <line x1="392" y1="130" x2="518" y2="130" stroke="#334155" />
            <text
              x="455"
              y="152"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              Order Ignored (ⁿC_r)
            </text>
            <text
              x="455"
              y="174"
              textAnchor="middle"
              className="fill-slate-100 text-[16px] font-mono font-bold"
            >
              {calc.nCr.toLocaleString()}
            </text>
            <text
              x="455"
              y="204"
              textAnchor="middle"
              className="fill-emerald-300 text-[9.5px] font-mono"
            >
              ⁿP_r / ⁿC_r = {safeR}! = {calc.rFact}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Full Binomial Row n = {nTotal} (Coefficients of (a + b)^{nTotal})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Row Sum = 2^{nTotal} = {Math.pow(2, nTotal)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            {pascalRows[nTotal]?.map((c, idx) => (
              <div
                key={idx}
                className={`px-3 py-1.5 rounded-lg border ${
                  idx === safeR
                    ? "bg-amber-500/20 border-amber-500 font-semibold text-[var(--foreground)]"
                    : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                }`}
              >
                C({nTotal},{idx}) = {c}
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Total Distinct Items (n)</span>
              <span className="font-mono text-[var(--foreground)]">{nTotal} items</span>
            </div>
            <input
              type="range"
              min={1}
              max={7}
              step={1}
              value={nTotal}
              onChange={(e) => {
                const nextN = Number(e.target.value);
                setNTotal(nextN);
                if (rChoose > nextN) setRChoose(nextN);
              }}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Items Selected (r)</span>
              <span className="font-mono text-[var(--foreground)]">{safeR} items</span>
            </div>
            <input
              type="range"
              min={0}
              max={nTotal}
              step={1}
              value={safeR}
              onChange={(e) => setRChoose(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why ⁿP_r Is ${calc.rFact}× Larger Than ⁿC_r`}
      dynamicInsightBody={`Each unordered subset of ${safeR} items can be arranged in ${safeR}! = ${calc.rFact} distinct sequences, giving ${calc.nCr} × ${calc.rFact} = ${calc.nPr} ordered permutations.`}
      observationSummary={`Combinatorics: n=${nTotal}, r=${safeR} -> nPr=${calc.nPr}, nCr=${calc.nCr}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
