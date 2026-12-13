import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SystemsLinearEliminationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SystemsLinearEliminationSim({
  onSaveObservation,
}: SystemsLinearEliminationSimProps) {
  const topic = TOPIC_MAP["systems-linear-elimination"];
  const [m1, setM1] = useState(1.0);
  const [c1, setC1] = useState(1.0);
  const [m2, setM2] = useState(-1.0);
  const [c2, setC2] = useState(3.0);

  const calc = useMemo(() => {
    const det = m1 - m2;
    const isParallel = Math.abs(det) < 0.001;
    const isCoincident = isParallel && Math.abs(c1 - c2) < 0.001;
    const xStar = isParallel ? null : (c2 - c1) / det;
    const yStar = xStar === null ? null : m1 * xStar + c1;
    const status = isCoincident
      ? "Coincident (Infinite Solutions)"
      : isParallel
        ? "Parallel (No Solution)"
        : "Unique Intersection";
    return { det, isParallel, isCoincident, xStar, yStar, status };
  }, [c1, c2, m1, m2]);

  const metrics: MetricSnapshot[] = [
    {
      label: "System Status",
      value: calc.isCoincident ? "Infinite" : calc.isParallel ? "Parallel" : "Unique",
      unit: undefined,
    },
    {
      label: "Intersection x*",
      value: calc.xStar === null ? "None" : calc.xStar.toFixed(2),
      unit: undefined,
    },
    {
      label: "Intersection y*",
      value: calc.yStar === null ? "None" : calc.yStar.toFixed(2),
      unit: undefined,
    },
    { label: "Slope Gap (m₁−m₂)", value: calc.det.toFixed(1), unit: undefined },
  ];

  const toX = (x: number) => 280 + x * 36;
  const toY = (y: number) => 145 - y * 24;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setM1(1.0);
        setC1(1.0);
        setM2(-1.0);
        setC2(3.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2x2 system of linear equations intersection graph"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              L₁: y = {m1.toFixed(1)}x + {c1.toFixed(1)} | L₂: y = {m2.toFixed(1)}x +{" "}
              {c2.toFixed(1)} · {calc.status}
            </text>

            {/* Grid */}
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
              <line
                key={`sx-${gx}`}
                x1={toX(gx)}
                y1="32"
                x2={toX(gx)}
                y2="260"
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            {[-4, -2, 2, 4].map((gy) => (
              <line
                key={`sy-${gy}`}
                x1="60"
                y1={toY(gy)}
                x2="500"
                y2={toY(gy)}
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            <line x1="60" y1={toY(0)} x2="500" y2={toY(0)} stroke="#64748B" strokeWidth="1.4" />
            <line x1={toX(0)} y1="32" x2={toX(0)} y2="260" stroke="#64748B" strokeWidth="1.4" />

            {/* Line 1 */}
            <line
              x1={toX(-6)}
              y1={toY(m1 * -6 + c1)}
              x2={toX(6)}
              y2={toY(m1 * 6 + c1)}
              stroke="#38BDF8"
              strokeWidth="2.8"
            />
            {/* Line 2 */}
            <line
              x1={toX(-6)}
              y1={toY(m2 * -6 + c2)}
              x2={toX(6)}
              y2={toY(m2 * 6 + c2)}
              stroke="#F59E0B"
              strokeWidth="2.8"
              strokeDasharray={calc.isCoincident ? "7 4" : undefined}
            />

            {/* Intersection Dot */}
            {calc.xStar !== null &&
              calc.yStar !== null &&
              Math.abs(calc.xStar) <= 6.2 &&
              Math.abs(calc.yStar) <= 5 && (
                <g>
                  <circle
                    cx={toX(calc.xStar)}
                    cy={toY(calc.yStar)}
                    r="6"
                    fill="#10B981"
                    stroke="#090F1D"
                    strokeWidth="1.5"
                  />
                  <text
                    x={toX(calc.xStar) + 10}
                    y={toY(calc.yStar) - 8}
                    className="fill-emerald-300 text-[10.5px] font-mono font-semibold"
                  >
                    ({calc.xStar.toFixed(2)}, {calc.yStar.toFixed(2)})
                  </text>
                </g>
              )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              2×2 Matrix &amp; Determinant Classification
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              det = m₁ − m₂ = {calc.det.toFixed(2)}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)] text-xs font-mono">
            {calc.isCoincident
              ? "Identical slopes and intercepts: every point on L₁ satisfies L₂ (infinitely many solutions)."
              : calc.isParallel
                ? "Equal slopes (m₁ = m₂) with distinct intercepts: lines never cross (zero solutions)."
                : `Solving m₁x + c₁ = m₂x + c₂ gives x* = (c₂ − c₁)/(m₁ − m₂) = ${calc.xStar?.toFixed(2)}, y* = ${calc.yStar?.toFixed(2)}.`}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Line 1 Slope (m₁)</span>
              <span className="font-mono text-[var(--foreground)]">{m1.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={m1}
              onChange={(e) => setM1(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Line 1 Intercept (c₁)</span>
              <span className="font-mono text-[var(--foreground)]">{c1.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3}
              step={0.5}
              value={c1}
              onChange={(e) => setC1(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Line 2 Slope (m₂)</span>
              <span className="font-mono text-[var(--foreground)]">{m2.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={m2}
              onChange={(e) => setM2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Line 2 Intercept (c₂)</span>
              <span className="font-mono text-[var(--foreground)]">{c2.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3}
              step={0.5}
              value={c2}
              onChange={(e) => setC2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={calc.status}
      dynamicInsightBody={
        calc.xStar !== null
          ? `The two equations share a unique simultaneous solution at x = ${calc.xStar.toFixed(2)}, y = ${calc.yStar?.toFixed(2)}.`
          : "Matching slopes create a zero determinant; shift one line’s slope to recover a unique intersection."
      }
      observationSummary={`2x2 System: y=${m1}x+${c1} & y=${m2}x+${c2} -> ${calc.status}${calc.xStar !== null ? ` (${calc.xStar.toFixed(2)}, ${calc.yStar?.toFixed(2)})` : ""}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
