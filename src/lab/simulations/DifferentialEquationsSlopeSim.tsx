import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type OdePreset = "exponential" | "logistic" | "circle";

interface DifferentialEquationsSlopeSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function slopeFn(preset: OdePreset, x: number, y: number): number {
  if (preset === "exponential") return 0.45 * y;
  if (preset === "logistic") return 0.65 * y * (1 - y / 3.5);
  const safeY = Math.abs(y) < 0.25 ? (y >= 0 ? 0.25 : -0.25) : y;
  return -x / safeY;
}

export function DifferentialEquationsSlopeSim({
  onSaveObservation,
}: DifferentialEquationsSlopeSimProps) {
  const topic = TOPIC_MAP["differential-equations-slope"];
  const [preset, setPreset] = useState<OdePreset>("logistic");
  const [y0, setY0] = useState(0.6);
  const [stepH, setStepH] = useState(0.25);

  const toX = (x: number) => 50 + ((x + 3) / 7) * 465;
  const toY = (y: number) => 225 - ((y + 1.5) / 6) * 185;

  const { ticks, eulerPoints, eulerPath, finalY } = useMemo(() => {
    const tList: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let x = -2.5; x <= 3.5; x += 0.5) {
      for (let y = -1.0; y <= 4.0; y += 0.5) {
        const m = slopeFn(preset, x, y);
        const angle = Math.atan(m);
        const len = 0.16;
        const dx = len * Math.cos(angle);
        const dy = len * Math.sin(angle);
        tList.push({
          x1: toX(x - dx),
          y1: toY(y - dy),
          x2: toX(x + dx),
          y2: toY(y + dy),
        });
      }
    }

    const pts: { x: number; y: number }[] = [{ x: 0, y: y0 }];
    let cx = 0;
    let cy = y0;
    while (cx < 3.5) {
      const m = slopeFn(preset, cx, cy);
      cy = Math.max(-1.4, Math.min(4.4, cy + stepH * m));
      cx = Number((cx + stepH).toFixed(3));
      pts.push({ x: cx, y: cy });
    }
    const path = pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
      .join(" ");
    return { ticks: tList, eulerPoints: pts, eulerPath: path, finalY: pts[pts.length - 1].y };
  }, [preset, y0, stepH]);

  const metrics: MetricSnapshot[] = [
    { label: "Initial y(0)", value: y0.toFixed(2), unit: undefined },
    { label: "Euler Step (h)", value: stepH.toFixed(2), unit: `${eulerPoints.length - 1} steps` },
    { label: "Slope at (0,y₀)", value: slopeFn(preset, 0, y0).toFixed(2), unit: undefined },
    { label: "Endpoint y(3.5)", value: finalY.toFixed(2), unit: undefined },
  ];

  const eqText =
    preset === "exponential"
      ? "dy/dx = 0.45y"
      : preset === "logistic"
        ? "dy/dx = 0.65y(1 − y/3.5)"
        : "dy/dx = −x/y";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPreset("logistic");
        setY0(0.6);
        setStepH(0.25);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Differential equation slope field and Euler solution curve"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              ODE: {eqText} · y(0) = {y0.toFixed(2)} · Euler step h = {stepH.toFixed(2)}
            </text>

            {/* Axes */}
            <line x1="45" y1={toY(0)} x2="520" y2={toY(0)} stroke="#334155" strokeWidth="1.2" />
            <line x1={toX(0)} y1="30" x2={toX(0)} y2="255" stroke="#334155" strokeWidth="1.2" />

            {/* Slope Field Ticks */}
            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke="#475569"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            ))}

            {/* Carrying capacity line for logistic */}
            {preset === "logistic" && (
              <line
                x1="45"
                y1={toY(3.5)}
                x2="520"
                y2={toY(3.5)}
                stroke="#10B981"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
            )}

            {/* Euler Trajectory */}
            <path d={eulerPath} fill="none" stroke="#38BDF8" strokeWidth="2.8" />
            {eulerPoints.map((p, idx) => (
              <circle
                key={idx}
                cx={toX(p.x)}
                cy={toY(p.y)}
                r={idx === 0 ? 5 : 3}
                fill={idx === 0 ? "#10B981" : "#F59E0B"}
              />
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              First Euler Iteration Steps
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              y_(k+1) = y_k + h·f(x_k, y_k)
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-[11px] font-mono">
            {eulerPoints.slice(0, 5).map((p, i) => (
              <div
                key={i}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">x={p.x.toFixed(2)}</div>
                <div className="font-semibold text-[var(--foreground)]">y={p.y.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "exponential", label: "Exponential" },
                { id: "logistic", label: "Logistic" },
                { id: "circle", label: "Circular −x/y" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setPreset(o.id)}
                className={`py-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  preset === o.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Initial Value y(0)</span>
              <span className="font-mono text-[var(--foreground)]">{y0.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={3.8}
              step={0.1}
              value={y0}
              onChange={(e) => setY0(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Euler Step Size (h)</span>
              <span className="font-mono text-[var(--foreground)]">{stepH.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.8}
              step={0.05}
              value={stepH}
              onChange={(e) => setStepH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Slope Field Trajectory: ${eqText}`}
      dynamicInsightBody={`Starting from y(0) = ${y0.toFixed(2)}, Euler steps follow the local slope ticks to reach y ≈ ${finalY.toFixed(2)}. Smaller step sizes h reduce polygonal overshoot along curved flows.`}
      observationSummary={`ODE Slope Field: ${eqText}, y0=${y0.toFixed(2)}, h=${stepH.toFixed(2)}, y(3.5)=${finalY.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
