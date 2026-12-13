import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface QuadraticParabolaRootsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function QuadraticParabolaRootsSim({ onSaveObservation }: QuadraticParabolaRootsSimProps) {
  const topic = TOPIC_MAP["quadratic-parabola-roots"];
  const [a, setA] = useState(1.0);
  const [b, setB] = useState(-2.0);
  const [c, setC] = useState(-3.0);

  const calc = useMemo(() => {
    const safeA = Math.abs(a) < 0.1 ? (a >= 0 ? 0.5 : -0.5) : a;
    const disc = b * b - 4 * safeA * c;
    const vx = -b / (2 * safeA);
    const vy = safeA * vx * vx + b * vx + c;
    const roots =
      disc > 0.001
        ? [(-b - Math.sqrt(disc)) / (2 * safeA), (-b + Math.sqrt(disc)) / (2 * safeA)].sort(
            (p, q) => p - q,
          )
        : Math.abs(disc) <= 0.001
          ? [vx]
          : [];
    const rootText =
      roots.length === 2
        ? `${roots[0].toFixed(2)}, ${roots[1].toFixed(2)}`
        : roots.length === 1
          ? `${roots[0].toFixed(2)} (double)`
          : "Complex (No Real)";
    return { safeA, disc, vx, vy, roots, rootText };
  }, [a, b, c]);

  const metrics: MetricSnapshot[] = [
    { label: "Discriminant (Δ)", value: calc.disc.toFixed(2), unit: undefined },
    {
      label: "Vertex (h, k)",
      value: `(${calc.vx.toFixed(1)}, ${calc.vy.toFixed(1)})`,
      unit: undefined,
    },
    {
      label: "Real Roots",
      value: `${calc.roots.length}`,
      unit: calc.roots.length === 1 ? "(tangent)" : "x-cuts",
    },
    { label: "Root Values", value: calc.rootText, unit: undefined },
  ];

  const toX = (x: number) => 280 + x * 36;
  const toY = (y: number) => 155 - y * 16;

  const pathD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -6 + (i / 80) * 12;
      const y = calc.safeA * x * x + b * x + c;
      const clampedY = Math.max(-8, Math.min(8, y));
      pts.push(`${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(clampedY).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [b, c, calc.safeA]);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(1.0);
        setB(-2.0);
        setC(-3.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Parabola plot with vertex and real roots"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              y = {calc.safeA.toFixed(1)}x²{" "}
              {b >= 0 ? `+ ${b.toFixed(1)}` : `− ${Math.abs(b).toFixed(1)}`}x{" "}
              {c >= 0 ? `+ ${c.toFixed(1)}` : `− ${Math.abs(c).toFixed(1)}`} · Δ ={" "}
              {calc.disc.toFixed(1)}
            </text>

            {/* Coordinate Grid */}
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
              <line
                key={`qx-${gx}`}
                x1={toX(gx)}
                y1="32"
                x2={toX(gx)}
                y2="262"
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            {[-6, -4, -2, 2, 4, 6].map((gy) => (
              <line
                key={`qy-${gy}`}
                x1="60"
                y1={toY(gy)}
                x2="500"
                y2={toY(gy)}
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            <line x1="60" y1={toY(0)} x2="500" y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
            <line x1={toX(0)} y1="32" x2={toX(0)} y2="262" stroke="#64748B" strokeWidth="1.5" />

            {/* Axis of Symmetry */}
            <line
              x1={toX(calc.vx)}
              y1="34"
              x2={toX(calc.vx)}
              y2="260"
              stroke="#A78BFA"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Parabola Curve */}
            <path d={pathD} fill="none" stroke="#38BDF8" strokeWidth="2.8" />

            {/* Vertex Dot */}
            <circle
              cx={toX(calc.vx)}
              cy={Math.max(36, Math.min(258, toY(calc.vy)))}
              r="5"
              fill="#F59E0B"
            />
            <text
              x={toX(calc.vx) + 8}
              y={Math.max(46, Math.min(252, toY(calc.vy) + 4))}
              className="fill-amber-300 text-[9.5px] font-mono"
            >
              V({calc.vx.toFixed(1)}, {calc.vy.toFixed(1)})
            </text>

            {/* Real Root Dots */}
            {calc.roots.map((r, idx) => (
              <g key={idx}>
                <circle cx={toX(r)} cy={toY(0)} r="5" fill="#10B981" />
                <text
                  x={toX(r)}
                  y={toY(0) - 10}
                  textAnchor="middle"
                  className="fill-emerald-300 text-[9.5px] font-mono font-semibold"
                >
                  x={r.toFixed(2)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Discriminant Classifier (Δ = b² − 4ac)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Δ = {calc.disc.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div
              className={`p-2.5 rounded-xl border ${calc.disc > 0.001 ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"}`}
            >
              <div className="font-semibold">Δ &gt; 0</div>
              <div className="text-[10px]">2 Distinct Real Roots</div>
            </div>
            <div
              className={`p-2.5 rounded-xl border ${Math.abs(calc.disc) <= 0.001 ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300" : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"}`}
            >
              <div className="font-semibold">Δ = 0</div>
              <div className="text-[10px]">1 Repeated Tangent Root</div>
            </div>
            <div
              className={`p-2.5 rounded-xl border ${calc.disc < -0.001 ? "bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300" : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"}`}
            >
              <div className="font-semibold">Δ &lt; 0</div>
              <div className="text-[10px]">Complex Conjugate Roots</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Quadratic Coefficient (a)
              </span>
              <span className="font-mono text-[var(--foreground)]">{calc.safeA.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={a}
              onChange={(e) => setA(Number(e.target.value) === 0 ? 0.5 : Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Linear Coefficient (b)</span>
              <span className="font-mono text-[var(--foreground)]">{b.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Constant y-Intercept (c)</span>
              <span className="font-mono text-[var(--foreground)]">{c.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.disc > 0
          ? "Two Real x-Intercepts"
          : calc.disc === 0
            ? "Vertex Touches x-Axis"
            : "No Real Roots"
      }
      dynamicInsightBody={`Parabola opens ${calc.safeA > 0 ? "upward" : "downward"} from vertex (${calc.vx.toFixed(1)}, ${calc.vy.toFixed(1)}). Discriminant b² − 4ac = ${calc.disc.toFixed(2)}.`}
      observationSummary={`Quadratic: a=${calc.safeA}, b=${b}, c=${c} -> disc=${calc.disc.toFixed(2)}, vertex=(${calc.vx.toFixed(1)},${calc.vy.toFixed(1)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
