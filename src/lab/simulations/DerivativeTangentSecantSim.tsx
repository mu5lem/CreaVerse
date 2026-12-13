import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type FnKey = "quadratic" | "cubic" | "sine";

interface DerivativeTangentSecantSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function evalFn(key: FnKey, x: number): number {
  if (key === "quadratic") return 0.4 * x * x;
  if (key === "cubic") return 0.12 * x * x * x - 0.6 * x;
  return 1.8 * Math.sin(x);
}

function evalDeriv(key: FnKey, x: number): number {
  if (key === "quadratic") return 0.8 * x;
  if (key === "cubic") return 0.36 * x * x - 0.6;
  return 1.8 * Math.cos(x);
}

export function DerivativeTangentSecantSim({ onSaveObservation }: DerivativeTangentSecantSimProps) {
  const topic = TOPIC_MAP["derivative-tangent-secant"];
  const [fnKey, setFnKey] = useState<FnKey>("quadratic");
  const [x0, setX0] = useState(1.2);
  const [h, setH] = useState(1.2);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setH((prev) => {
        const next = prev - 0.05;
        return next < 0.05 ? 1.8 : Number(next.toFixed(2));
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const calc = useMemo(() => {
    const y0 = evalFn(fnKey, x0);
    const x1 = x0 + h;
    const y1 = evalFn(fnKey, x1);
    const secantSlope = (y1 - y0) / h;
    const tangentSlope = evalDeriv(fnKey, x0);
    const error = Math.abs(secantSlope - tangentSlope);
    return { y0, x1, y1, secantSlope, tangentSlope, error };
  }, [fnKey, x0, h]);

  // Map math x in [-3.5, 4.5], y in [-3.5, 5.5]
  const toSvgX = (x: number) => 40 + ((x + 3.5) / 8) * 490;
  const toSvgY = (y: number) => 245 - ((y + 3.5) / 9) * 215;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -3.5 + (i / 80) * 8;
      const y = evalFn(fnKey, x);
      pts.push(`${i === 0 ? "M" : "L"} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [fnKey]);

  const derivPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -3.5 + (i / 60) * 8;
      const dy = evalDeriv(fnKey, x);
      const sx = 24 + (i / 60) * 432;
      const sy = 50 - (dy / 4) * 34;
      pts.push(
        `${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${Math.max(8, Math.min(92, sy)).toFixed(1)}`,
      );
    }
    return pts.join(" ");
  }, [fnKey]);

  const tanX1 = x0 - 1.8;
  const tanX2 = x0 + 1.8;
  const tanY1 = calc.y0 + calc.tangentSlope * (tanX1 - x0);
  const tanY2 = calc.y0 + calc.tangentSlope * (tanX2 - x0);

  const secX1 = x0 - 1.2;
  const secX2 = calc.x1 + 1.2;
  const secY1 = calc.y0 + calc.secantSlope * (secX1 - x0);
  const secY2 = calc.y0 + calc.secantSlope * (secX2 - x0);

  const metrics: MetricSnapshot[] = [
    { label: "Point x₀", value: x0.toFixed(2), unit: `f=${calc.y0.toFixed(2)}` },
    { label: "Step h (Δx)", value: h.toFixed(2), unit: undefined },
    { label: "Secant Slope", value: calc.secantSlope.toFixed(3), unit: "Δy/h" },
    {
      label: "Tangent f′(x₀)",
      value: calc.tangentSlope.toFixed(3),
      unit: `err ${calc.error.toFixed(3)}`,
    },
  ];

  const fnLabel =
    fnKey === "quadratic" ? "0.4x²" : fnKey === "cubic" ? "0.12x³ − 0.6x" : "1.8 sin(x)";

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setH((prev) => (prev <= 0.1 ? 1.6 : Number((prev - 0.15).toFixed(2))))}
      onReset={() => {
        setIsPlaying(false);
        setFnKey("quadratic");
        setX0(1.2);
        setH(1.2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Secant line converging to tangent derivative"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              f(x) = {fnLabel} · Secant = {calc.secantSlope.toFixed(3)} → Tangent ={" "}
              {calc.tangentSlope.toFixed(3)}
            </text>

            {/* Axes */}
            <line
              x1="40"
              y1={toSvgY(0)}
              x2="530"
              y2={toSvgY(0)}
              stroke="#334155"
              strokeWidth="1.2"
            />
            <line
              x1={toSvgX(0)}
              y1="30"
              x2={toSvgX(0)}
              y2="250"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {/* Function curve */}
            <path d={curvePath} fill="none" stroke="#38BDF8" strokeWidth="2.6" />

            {/* Tangent line */}
            <line
              x1={toSvgX(tanX1)}
              y1={toSvgY(tanY1)}
              x2={toSvgX(tanX2)}
              y2={toSvgY(tanY2)}
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* Secant line */}
            <line
              x1={toSvgX(secX1)}
              y1={toSvgY(secY1)}
              x2={toSvgX(secX2)}
              y2={toSvgY(secY2)}
              stroke="#F59E0B"
              strokeWidth="2.2"
            />

            {/* Run h & Rise dy triangle */}
            <line
              x1={toSvgX(x0)}
              y1={toSvgY(calc.y0)}
              x2={toSvgX(calc.x1)}
              y2={toSvgY(calc.y0)}
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <line
              x1={toSvgX(calc.x1)}
              y1={toSvgY(calc.y0)}
              x2={toSvgX(calc.x1)}
              y2={toSvgY(calc.y1)}
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Points P(x0, f(x0)) and Q(x0+h, f(x0+h)) */}
            <circle cx={toSvgX(x0)} cy={toSvgY(calc.y0)} r="5.5" fill="#10B981" />
            <circle cx={toSvgX(calc.x1)} cy={toSvgY(calc.y1)} r="5" fill="#F59E0B" />
            <text
              x={toSvgX(x0) - 8}
              y={toSvgY(calc.y0) - 10}
              textAnchor="end"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              P(x₀)
            </text>
            <text
              x={toSvgX(calc.x1) + 8}
              y={toSvgY(calc.y1) - 8}
              className="fill-amber-300 text-[10px] font-mono"
            >
              Q(x₀+h)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Derivative Curve f′(x) &amp; Slope Match
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              |m_sec − f′(x₀)| = {calc.error.toFixed(4)}
            </span>
          </div>
          <svg
            viewBox="0 0 480 100"
            className="w-full h-24 bg-[var(--parchment)] rounded-xl border border-[var(--border)]"
          >
            <line x1="24" y1="50" x2="456" y2="50" stroke="var(--border)" strokeWidth="1" />
            <path d={derivPath} fill="none" stroke="var(--ember)" strokeWidth="2.2" />
            <circle
              cx={24 + ((x0 + 3.5) / 8) * 432}
              cy={Math.max(8, Math.min(92, 50 - (calc.tangentSlope / 4) * 34))}
              r="4.5"
              fill="#10B981"
            />
            <circle
              cx={24 + ((x0 + 3.5) / 8) * 432}
              cy={Math.max(8, Math.min(92, 50 - (calc.secantSlope / 4) * 34))}
              r="4"
              fill="#F59E0B"
            />
            <text x="28" y="16" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              Emerald dot = exact f′(x₀) · Amber dot = secant Δy/h
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "quadratic", label: "0.4x²" },
                { id: "cubic", label: "0.12x³−0.6x" },
                { id: "sine", label: "1.8 sin(x)" },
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

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Anchor Point (x₀)</span>
              <span className="font-mono text-[var(--foreground)]">{x0.toFixed(2)} units</span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.1}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Secant Step (h)</span>
              <span className="font-mono text-[var(--foreground)]">{h.toFixed(2)} units</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={2.0}
              step={0.05}
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Difference Quotient Limit: h = ${h.toFixed(2)}`}
      dynamicInsightBody={`On f(x) = ${fnLabel} at x₀ = ${x0.toFixed(2)}, the secant slope is ${calc.secantSlope.toFixed(3)} while the true derivative f′(x₀) is ${calc.tangentSlope.toFixed(3)}. Press Play or drag h toward 0.05 to watch Q slide onto P.`}
      observationSummary={`Derivative Limit: f(x)=${fnLabel}, x0=${x0.toFixed(2)}, h=${h.toFixed(2)}, secant=${calc.secantSlope.toFixed(3)}, f'(x0)=${calc.tangentSlope.toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
