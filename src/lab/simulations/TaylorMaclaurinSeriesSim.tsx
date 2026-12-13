import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type SeriesTarget = "sin" | "cos" | "exp";

interface TaylorMaclaurinSeriesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function evalExact(target: SeriesTarget, x: number): number {
  if (target === "sin") return Math.sin(x);
  if (target === "cos") return Math.cos(x);
  return Math.exp(x);
}

function evalTaylor(target: SeriesTarget, x: number, degree: number): number {
  let sum = 0;
  for (let k = 0; k <= degree; k++) {
    if (target === "exp") {
      sum += x ** k / factorial(k);
    } else if (target === "sin" && k % 2 === 1) {
      const sign = ((k - 1) / 2) % 2 === 0 ? 1 : -1;
      sum += sign * (x ** k / factorial(k));
    } else if (target === "cos" && k % 2 === 0) {
      const sign = (k / 2) % 2 === 0 ? 1 : -1;
      sum += sign * (x ** k / factorial(k));
    }
  }
  return sum;
}

export function TaylorMaclaurinSeriesSim({ onSaveObservation }: TaylorMaclaurinSeriesSimProps) {
  const topic = TOPIC_MAP["taylor-maclaurin-series"];
  const [target, setTarget] = useState<SeriesTarget>("sin");
  const [degree, setDegree] = useState(3);
  const [probeX, setProbeX] = useState(1.8);

  const toSvgX = (x: number) => 45 + ((x + 4) / 8) * 470;
  const toSvgY = (y: number) => 155 - y * 36;

  const { exactPath, taylorPath, exactAtX, approxAtX, absErr } = useMemo(() => {
    const ePts: string[] = [];
    const tPts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = -4 + (i / 100) * 8;
      const ey = Math.max(-4.2, Math.min(4.2, evalExact(target, x)));
      const ty = Math.max(-4.2, Math.min(4.2, evalTaylor(target, x, degree)));
      ePts.push(`${i === 0 ? "M" : "L"} ${toSvgX(x).toFixed(1)} ${toSvgY(ey).toFixed(1)}`);
      tPts.push(`${i === 0 ? "M" : "L"} ${toSvgX(x).toFixed(1)} ${toSvgY(ty).toFixed(1)}`);
    }
    const ex = evalExact(target, probeX);
    const ap = evalTaylor(target, probeX, degree);
    return {
      exactPath: ePts.join(" "),
      taylorPath: tPts.join(" "),
      exactAtX: ex,
      approxAtX: ap,
      absErr: Math.abs(ex - ap),
    };
  }, [target, degree, probeX]);

  const metrics: MetricSnapshot[] = [
    { label: "Polynomial Degree", value: `T_${degree}(x)`, unit: undefined },
    { label: "Exact f(x)", value: exactAtX.toFixed(4), unit: `at x=${probeX.toFixed(1)}` },
    { label: `Taylor T_${degree}(x)`, value: approxAtX.toFixed(4), unit: undefined },
    { label: "Remainder |R_N|", value: absErr.toFixed(4), unit: undefined },
  ];

  const fnName = target === "sin" ? "sin(x)" : target === "cos" ? "cos(x)" : "eˣ";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTarget("sin");
        setDegree(3);
        setProbeX(1.8);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Maclaurin polynomial approximating exact curve"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Target: {fnName} (Emerald) vs. Maclaurin T_{degree}(x) (Amber) · Error at x=
              {probeX.toFixed(1)}: {absErr.toFixed(4)}
            </text>

            {/* Axes */}
            <line
              x1="45"
              y1={toSvgY(0)}
              x2="515"
              y2={toSvgY(0)}
              stroke="#334155"
              strokeWidth="1.2"
            />
            <line
              x1={toSvgX(0)}
              y1="30"
              x2={toSvgX(0)}
              y2="262"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {/* Exact Curve */}
            <path d={exactPath} fill="none" stroke="#10B981" strokeWidth="2.8" />

            {/* Taylor Polynomial */}
            <path
              d={taylorPath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.4"
              strokeDasharray="5 3"
            />

            {/* Probe x marker */}
            <line
              x1={toSvgX(probeX)}
              y1={toSvgY(Math.max(-3.6, Math.min(3.6, exactAtX)))}
              x2={toSvgX(probeX)}
              y2={toSvgY(Math.max(-3.6, Math.min(3.6, approxAtX)))}
              stroke="#EC4899"
              strokeWidth="2.2"
            />
            <circle
              cx={toSvgX(probeX)}
              cy={toSvgY(Math.max(-3.6, Math.min(3.6, exactAtX)))}
              r="4.5"
              fill="#10B981"
            />
            <circle
              cx={toSvgX(probeX)}
              cy={toSvgY(Math.max(-3.6, Math.min(3.6, approxAtX)))}
              r="4.5"
              fill="#F59E0B"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Error Decay Across Degrees (x = {probeX.toFixed(1)})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Maclaurin Center a = 0
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-[11px] font-mono">
            {[1, 3, 5, 7, 9].map((deg) => {
              const err = Math.abs(evalExact(target, probeX) - evalTaylor(target, probeX, deg));
              return (
                <div
                  key={deg}
                  className={`p-2 rounded-xl border ${degree === deg ? "bg-[var(--card)] border-[var(--ember)]" : "bg-[var(--parchment)] border-[var(--border)]"}`}
                >
                  <div className="text-[10px] text-[var(--muted-foreground)]">deg {deg}</div>
                  <div className="font-semibold text-[var(--foreground)]">
                    {err < 0.001 ? "<0.001" : err.toFixed(3)}
                  </div>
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
                { id: "sin", label: "sin(x)" },
                { id: "cos", label: "cos(x)" },
                { id: "exp", label: "eˣ" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTarget(t.id)}
                className={`py-1.5 text-xs font-mono rounded-lg border cursor-pointer ${
                  target === t.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Polynomial Degree (N)</span>
              <span className="font-mono text-[var(--foreground)]">Degree {degree}</span>
            </div>
            <input
              type="range"
              min={1}
              max={9}
              step={1}
              value={degree}
              onChange={(e) => setDegree(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Evaluation Point (x)</span>
              <span className="font-mono text-[var(--foreground)]">{probeX.toFixed(1)} rad</span>
            </div>
            <input
              type="range"
              min={-3.5}
              max={3.5}
              step={0.1}
              value={probeX}
              onChange={(e) => setProbeX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Maclaurin Convergence Window (Degree ${degree})`}
      dynamicInsightBody={`At x = ${probeX.toFixed(1)}, polynomial T_${degree}(x) predicts ${approxAtX.toFixed(4)} vs. exact ${fnName} = ${exactAtX.toFixed(4)}. Increasing N widens the interval where the dashed amber polynomial hugs the green curve.`}
      observationSummary={`Taylor Series: ${fnName}, N=${degree}, x=${probeX.toFixed(1)}, err=${absErr.toFixed(4)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
