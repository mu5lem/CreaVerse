import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface IntegersNumberLineOpsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function IntegersNumberLineOpsSim({ onSaveObservation }: IntegersNumberLineOpsSimProps) {
  const topic = TOPIC_MAP["integers-number-line-ops"];
  const [a, setA] = useState(-3);
  const [op, setOp] = useState<"+" | "−">("−");
  const [b, setB] = useState(-5);

  const calc = useMemo(() => {
    const effectiveShift = op === "+" ? b : -b;
    const result = a + effectiveShift;
    const absResult = Math.abs(result);
    const equivExpr = `${a} ${op === "+" ? "+" : "−"} (${b}) = ${a} ${effectiveShift >= 0 ? `+ ${effectiveShift}` : `− ${Math.abs(effectiveShift)}`} = ${result}`;
    return { effectiveShift, result, absResult, equivExpr };
  }, [a, op, b]);

  const toX = (n: number) => 280 + n * 21;

  const metrics: MetricSnapshot[] = [
    { label: "Start Integer (a)", value: `${a}`, unit: undefined },
    {
      label: "Net Vector Hop",
      value: `${calc.effectiveShift >= 0 ? "+" : ""}${calc.effectiveShift}`,
      unit: calc.effectiveShift >= 0 ? "Right →" : "← Left",
    },
    { label: "Final Sum / Diff", value: `${calc.result}`, unit: undefined },
    { label: "Absolute Value |res|", value: `${calc.absResult}`, unit: "dist from 0" },
  ];

  const xStart = toX(a);
  const xEnd = toX(calc.result);
  const midX = (xStart + xEnd) / 2;
  const arcY = 138 - Math.min(72, Math.abs(calc.effectiveShift) * 7 + 16);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(-3);
        setOp("−");
        setB(-5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Integer operations number line vector hop"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Expression: {calc.equivExpr}
            </text>

            {/* Number line -12 to +12 */}
            <line x1="28" y1="150" x2="532" y2="150" stroke="#64748B" strokeWidth="2" />
            {Array.from({ length: 25 }, (_, i) => i - 12).map((n) => {
              const x = toX(n);
              return (
                <g key={n}>
                  <line
                    x1={x}
                    y1={n === 0 ? 138 : 144}
                    x2={x}
                    y2={n === 0 ? 162 : 156}
                    stroke={n === 0 ? "#F8FAFC" : "#64748B"}
                    strokeWidth={n === 0 ? 2 : 1.2}
                  />
                  {n % 2 === 0 && (
                    <text
                      x={x}
                      y="175"
                      textAnchor="middle"
                      className={`text-[9px] font-mono ${n === 0 ? "fill-white font-bold" : "fill-slate-400"}`}
                    >
                      {n}
                    </text>
                  )}
                </g>
              );
            })}

            {/* First Arrow: 0 to a */}
            <line x1={toX(0)} y1="150" x2={xStart} y2="150" stroke="#38BDF8" strokeWidth="4" />
            <circle cx={xStart} cy="150" r="5.5" fill="#38BDF8" />
            <text
              x={xStart}
              y="196"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              Start a={a}
            </text>

            {/* Second Curved Hop: a to result */}
            <path
              d={`M ${xStart} 142 Q ${midX} ${arcY} ${xEnd} 142`}
              fill="none"
              stroke={calc.effectiveShift >= 0 ? "#10B981" : "#F59E0B"}
              strokeWidth="2.8"
            />
            <circle
              cx={xEnd}
              cy="150"
              r="6"
              fill={calc.effectiveShift >= 0 ? "#10B981" : "#F59E0B"}
            />
            <text
              x={midX}
              y={arcY - 8}
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              {calc.effectiveShift >= 0
                ? `+${calc.effectiveShift} (Right)`
                : `${calc.effectiveShift} (Left)`}
            </text>
            <text
              x={xEnd}
              y="220"
              textAnchor="middle"
              className="fill-emerald-300 text-[12px] font-mono font-bold"
            >
              Result = {calc.result}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Zero-Pair Counter Chips (+1 Blue · −1 Amber)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.result} net chips remaining
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)] min-h-[42px] items-center">
            {calc.result === 0 ? (
              <span className="text-xs font-mono text-[var(--muted-foreground)]">
                All + and − chips cancel into Zero Pairs (0)
              </span>
            ) : (
              Array.from({ length: Math.min(18, Math.abs(calc.result)) }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold text-white ${
                    calc.result > 0 ? "bg-sky-600" : "bg-amber-600"
                  }`}
                >
                  {calc.result > 0 ? "+1" : "−1"}
                </span>
              ))
            )}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {(["+", "−"] as const).map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => setOp(sym)}
                className={`py-1.5 text-xs font-mono rounded-lg border cursor-pointer ${
                  op === sym
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                Operation: {sym === "+" ? "Add (+)" : "Subtract (−)"}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Start Integer (a)</span>
              <span className="font-mono text-[var(--foreground)]">{a}</span>
            </div>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Second Integer (b)</span>
              <span className="font-mono text-[var(--foreground)]">{b}</span>
            </div>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Direction Rule: ${calc.equivExpr}`}
      dynamicInsightBody={
        op === "−" && b < 0
          ? `Subtracting a negative (${b}) flips direction twice—meaning ${a} − (${b}) is identical to adding +${Math.abs(b)} and hopping right to ${calc.result}.`
          : `Starting at ${a}, moving ${Math.abs(calc.effectiveShift)} steps ${calc.effectiveShift >= 0 ? "right toward positive numbers" : "left toward negative numbers"} lands cleanly on ${calc.result}.`
      }
      observationSummary={`Integer Ops: ${calc.equivExpr}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
