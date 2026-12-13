import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type MotionStage = "steady" | "stop-and-go" | "accelerate";

interface SpeedDistanceTimeGraphsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function evalMotion(mode: MotionStage, t: number, baseSpeed: number): { d: number; v: number } {
  if (mode === "steady") {
    return { d: baseSpeed * t, v: baseSpeed };
  }
  if (mode === "stop-and-go") {
    if (t <= 4) return { d: baseSpeed * t, v: baseSpeed };
    if (t <= 7) return { d: baseSpeed * 4, v: 0 };
    return { d: baseSpeed * 4 + baseSpeed * 1.4 * (t - 7), v: baseSpeed * 1.4 };
  }
  const a = baseSpeed / 5;
  return { d: 0.5 * a * t * t, v: a * t };
}

export function SpeedDistanceTimeGraphsSim({ onSaveObservation }: SpeedDistanceTimeGraphsSimProps) {
  const topic = TOPIC_MAP["speed-distance-time-graphs"];
  const [mode, setMode] = useState<MotionStage>("stop-and-go");
  const [baseSpeed, setBaseSpeed] = useState(6);
  const [time, setTime] = useState(5.0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTime((prev) => (prev >= 10 ? 0 : Number((prev + 0.2).toFixed(1))));
    }, 90);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const current = useMemo(() => evalMotion(mode, time, baseSpeed), [mode, time, baseSpeed]);

  const maxD = useMemo(() => Math.max(40, evalMotion(mode, 10, baseSpeed).d), [mode, baseSpeed]);
  const maxV = useMemo(() => Math.max(12, baseSpeed * 2.2), [baseSpeed]);

  const dtPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * 10;
      const { d } = evalMotion(mode, t, baseSpeed);
      const x = 45 + (t / 10) * 470;
      const y = 215 - (d / maxD) * 125;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mode, baseSpeed, maxD]);

  const vtPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * 10;
      const { v } = evalMotion(mode, t, baseSpeed);
      const x = 35 + (t / 10) * 415;
      const y = 84 - (v / maxV) * 66;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mode, baseSpeed, maxV]);

  const carX = 45 + (current.d / maxD) * 455;
  const dotX = 45 + (time / 10) * 470;
  const dotY = 215 - (current.d / maxD) * 125;

  const metrics: MetricSnapshot[] = [
    { label: "Elapsed Time (t)", value: time.toFixed(1), unit: "s" },
    { label: "Distance (d)", value: current.d.toFixed(1), unit: "m" },
    { label: "Instant Speed (v)", value: current.v.toFixed(1), unit: "m/s" },
    {
      label: "Avg Speed (d/t)",
      value: time > 0 ? (current.d / time).toFixed(1) : "0.0",
      unit: "m/s",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setTime((t) => (t >= 10 ? 0 : Number((t + 0.5).toFixed(1))))}
      onReset={() => {
        setIsPlaying(false);
        setMode("stop-and-go");
        setBaseSpeed(6);
        setTime(5.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Car road track synchronized with distance-time graph"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Distance–Time Graph (Slope = Speed) · t = {time.toFixed(1)}s · d ={" "}
              {current.d.toFixed(1)} m
            </text>

            {/* Road Track */}
            <rect x="35" y="34" width="490" height="24" rx="4" fill="#1E293B" />
            <line
              x1="40"
              y1="46"
              x2="520"
              y2="46"
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="8 6"
            />
            <rect x={carX - 14} y="39" width="28" height="14" rx="3" fill="#38BDF8" />
            <circle cx={carX - 8} cy="54" r="3" fill="#94A3B8" />
            <circle cx={carX + 8} cy="54" r="3" fill="#94A3B8" />

            {/* Distance-Time Axes */}
            <line x1="45" y1="215" x2="515" y2="215" stroke="#475569" strokeWidth="1.4" />
            <line x1="45" y1="82" x2="45" y2="215" stroke="#475569" strokeWidth="1.4" />

            <path d={dtPath} fill="none" stroke="#10B981" strokeWidth="2.8" />
            <line
              x1={dotX}
              y1="85"
              x2={dotX}
              y2="215"
              stroke="#F59E0B"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx={dotX} cy={dotY} r="5.5" fill="#F59E0B" />

            <text
              x="280"
              y="236"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Time t (0 to 10 s)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Speed–Time Graph (Area Under Curve = Distance)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              v = {current.v.toFixed(1)} m/s
            </span>
          </div>
          <svg
            viewBox="0 0 480 100"
            className="w-full h-24 bg-[var(--parchment)] rounded-xl border border-[var(--border)]"
          >
            <line x1="35" y1="84" x2="450" y2="84" stroke="var(--border)" strokeWidth="1.2" />
            <path d={vtPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle
              cx={35 + (time / 10) * 415}
              cy={84 - (current.v / maxV) * 66}
              r="4.5"
              fill="#38BDF8"
            />
          </svg>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "steady", label: "Constant v" },
                { id: "stop-and-go", label: "Stop & Go" },
                { id: "accelerate", label: "Accelerate" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  mode === m.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Base Speed Setting</span>
              <span className="font-mono text-[var(--foreground)]">{baseSpeed} m/s</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={baseSpeed}
              onChange={(e) => setBaseSpeed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Time Cursor (t)</span>
              <span className="font-mono text-[var(--foreground)]">{time.toFixed(1)} s</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.2}
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Slope Reading at t = ${time.toFixed(1)} s`}
      dynamicInsightBody={
        current.v === 0
          ? "During 4s–7s in Stop & Go mode, the Distance–Time graph is completely flat (slope = 0), confirming the car is stationary."
          : mode === "accelerate"
            ? "Because speed grows steadily, the Distance–Time line curves upward—each second covers more distance than the one before."
            : `Steeper straight lines on Distance–Time correspond directly to faster constant speed (${current.v.toFixed(1)} m/s).`
      }
      observationSummary={`Motion Graph (${mode}): t=${time.toFixed(1)}s, d=${current.d.toFixed(1)}m, v=${current.v.toFixed(1)}m/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
