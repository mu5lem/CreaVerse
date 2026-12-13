import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type IntFn = "quad" | "sine" | "arch";
type RuleType = "left" | "right" | "midpoint" | "trapezoid";

interface RiemannDefiniteIntegralSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function fVal(fn: IntFn, x: number): number {
  if (fn === "quad") return 0.25 * x * x + 0.5;
  if (fn === "sine") return Math.sin(x) + 1.5;
  return Math.max(0, 4 - 0.22 * x * x);
}

function exactIntegral(fn: IntFn, a: number, b: number): number {
  const anti = (x: number) => {
    if (fn === "quad") return (0.25 * x * x * x) / 3 + 0.5 * x;
    if (fn === "sine") return -Math.cos(x) + 1.5 * x;
    return 4 * x - (0.22 * x * x * x) / 3;
  };
  return anti(b) - anti(a);
}

export function RiemannDefiniteIntegralSim({ onSaveObservation }: RiemannDefiniteIntegralSimProps) {
  const topic = TOPIC_MAP["riemann-definite-integral"];
  const [fnKey, setFnKey] = useState<IntFn>("quad");
  const [rule, setRule] = useState<RuleType>("midpoint");
  const [n, setN] = useState(8);

  const a = 0;
  const b = 4;

  const calc = useMemo(() => {
    const dx = (b - a) / n;
    let sum = 0;
    const shapes: { x0: number; x1: number; yLeft: number; yRight: number; hVal: number }[] = [];
    for (let i = 0; i < n; i++) {
      const x0 = a + i * dx;
      const x1 = x0 + dx;
      const yL = fVal(fnKey, x0);
      const yR = fVal(fnKey, x1);
      const yM = fVal(fnKey, (x0 + x1) / 2);
      const hVal =
        rule === "left" ? yL : rule === "right" ? yR : rule === "midpoint" ? yM : (yL + yR) / 2;
      sum += hVal * dx;
      shapes.push({ x0, x1, yLeft: yL, yRight: yR, hVal });
    }
    const exact = exactIntegral(fnKey, a, b);
    const absErr = Math.abs(sum - exact);
    return { dx, sum, exact, absErr, shapes };
  }, [fnKey, rule, n]);

  const toX = (x: number) => 55 + (x / 4) * 455;
  const toY = (y: number) => 240 - (y / 5) * 195;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = (i / 80) * 4;
      pts.push(`${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(fVal(fnKey, x)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [fnKey]);

  const metrics: MetricSnapshot[] = [
    { label: "Subintervals (n)", value: `${n}`, unit: `Δx=${calc.dx.toFixed(3)}` },
    { label: "Approx Sum", value: calc.sum.toFixed(4), unit: "units²" },
    { label: "Exact Integral", value: calc.exact.toFixed(4), unit: "units²" },
    { label: "Absolute Error", value: calc.absErr.toFixed(4), unit: "units²" },
  ];

  const fnName =
    fnKey === "quad" ? "0.25x² + 0.5" : fnKey === "sine" ? "sin(x) + 1.5" : "4 − 0.22x²";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setFnKey("quad");
        setRule("midpoint");
        setN(8);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Riemann sum partitions under curve"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              ∫₀⁴ ({fnName}) dx · Rule: {rule} · n = {n} · Sum = {calc.sum.toFixed(4)}
            </text>

            {/* Rectangles or Trapezoids */}
            {calc.shapes.map((s, idx) => {
              const x0 = toX(s.x0);
              const x1 = toX(s.x1);
              const yBase = toY(0);
              if (rule === "trapezoid") {
                const pts = `${x0},${yBase} ${x0},${toY(s.yLeft)} ${x1},${toY(s.yRight)} ${x1},${yBase}`;
                return (
                  <polygon
                    key={idx}
                    points={pts}
                    fill="#38BDF8"
                    fillOpacity="0.32"
                    stroke="#38BDF8"
                    strokeWidth="1.2"
                  />
                );
              }
              const yTop = toY(s.hVal);
              return (
                <rect
                  key={idx}
                  x={x0}
                  y={yTop}
                  width={Math.max(1, x1 - x0)}
                  height={Math.max(0, yBase - yTop)}
                  fill="#F59E0B"
                  fillOpacity="0.30"
                  stroke="#F59E0B"
                  strokeWidth="1.2"
                />
              );
            })}

            {/* Axes */}
            <line x1="55" y1={toY(0)} x2="520" y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
            <line x1="55" y1="35" x2="55" y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />

            {/* Curve */}
            <path d={curvePath} fill="none" stroke="#10B981" strokeWidth="2.8" />

            {[0, 1, 2, 3, 4].map((tick) => (
              <text
                key={tick}
                x={toX(tick)}
                y={toY(0) + 15}
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                {tick}
              </text>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Convergence Comparison Across Partition Rules (n = {n})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Exact = {calc.exact.toFixed(4)}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs font-mono">
            {(["left", "right", "midpoint", "trapezoid"] as const).map((r) => {
              const dx = (b - a) / n;
              let s = 0;
              for (let i = 0; i < n; i++) {
                const x0 = a + i * dx;
                const x1 = x0 + dx;
                const val =
                  r === "left"
                    ? fVal(fnKey, x0)
                    : r === "right"
                      ? fVal(fnKey, x1)
                      : r === "midpoint"
                        ? fVal(fnKey, (x0 + x1) / 2)
                        : (fVal(fnKey, x0) + fVal(fnKey, x1)) / 2;
                s += val * dx;
              }
              return (
                <div
                  key={r}
                  className={`p-2 rounded-xl border ${rule === r ? "bg-[var(--card)] border-[var(--ember)]" : "bg-[var(--parchment)] border-[var(--border)]"}`}
                >
                  <div className="text-[10px] capitalize text-[var(--muted-foreground)]">{r}</div>
                  <div className="font-semibold text-[var(--foreground)]">{s.toFixed(3)}</div>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "quad", label: "0.25x²+0.5" },
                { id: "sine", label: "sin x+1.5" },
                { id: "arch", label: "4−0.22x²" },
              ] as const
            ).map((fn) => (
              <button
                key={fn.id}
                type="button"
                onClick={() => setFnKey(fn.id)}
                className={`py-1.5 text-[11px] font-mono rounded-lg border cursor-pointer ${
                  fnKey === fn.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {fn.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {(["left", "right", "midpoint", "trapezoid"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRule(r)}
                className={`py-1.5 text-[11px] font-medium capitalize rounded-lg border cursor-pointer ${
                  rule === r
                    ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Subintervals (n)</span>
              <span className="font-mono text-[var(--foreground)]">{n} partitions</span>
            </div>
            <input
              type="range"
              min={2}
              max={32}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Riemann Approximation Error: ${calc.absErr.toFixed(4)}`}
      dynamicInsightBody={`With n = ${n} (${rule} rule, Δx = ${calc.dx.toFixed(3)}), the partitioned sum is ${calc.sum.toFixed(4)} compared to the Fundamental Theorem exact integral ${calc.exact.toFixed(4)}. Notice Midpoint and Trapezoid converge faster than Left/Right endpoints.`}
      observationSummary={`Definite Integral: f(x)=${fnName}, rule=${rule}, n=${n}, sum=${calc.sum.toFixed(4)}, exact=${calc.exact.toFixed(4)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
