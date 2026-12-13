import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface UnitCircleTrigSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function UnitCircleTrigSim({ onSaveObservation }: UnitCircleTrigSimProps) {
  const topic = TOPIC_MAP["unit-circle-trig"];
  const [angleDeg, setAngleDeg] = useState(45);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setAngleDeg((deg) => (deg + 2) % 360);
    }, 35);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const calc = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const cosV = Math.cos(rad);
    const sinV = Math.sin(rad);
    const tanV = Math.abs(cosV) < 0.01 ? null : sinV / cosV;
    const quadrant =
      angleDeg < 90
        ? "Q I (+,+)"
        : angleDeg < 180
          ? "Q II (−,+)"
          : angleDeg < 270
            ? "Q III (−,−)"
            : "Q IV (+,−)";
    return { rad, cosV, sinV, tanV, quadrant };
  }, [angleDeg]);

  const metrics: MetricSnapshot[] = [
    { label: "Angle (θ)", value: `${angleDeg}°`, unit: `${calc.rad.toFixed(2)} rad` },
    { label: "sin θ (Vertical)", value: calc.sinV.toFixed(3), unit: undefined },
    { label: "cos θ (Horizontal)", value: calc.cosV.toFixed(3), unit: undefined },
    {
      label: "tan θ (Slope)",
      value: calc.tanV === null ? "±∞" : calc.tanV.toFixed(2),
      unit: undefined,
    },
  ];

  // Unit circle at cx=115, cy=145, r=76
  const cx = 115;
  const cy = 145;
  const r = 76;
  const px = cx + r * calc.cosV;
  const py = cy - r * calc.sinV;

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setAngleDeg((d) => (d + 15) % 360)}
      onReset={() => {
        setIsPlaying(false);
        setAngleDeg(45);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Unit circle projected onto sine and cosine wave"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Unit Circle θ = {angleDeg}° ({calc.quadrant}) · cos²θ + sin²θ ={" "}
              {(calc.cosV ** 2 + calc.sinV ** 2).toFixed(2)}
            </text>

            {/* Left: Unit Circle */}
            <line x1={cx - 90} y1={cy} x2={cx + 90} y2={cy} stroke="#334155" strokeWidth="1.2" />
            <line x1={cx} y1={cy - 90} x2={cx} y2={cy + 90} stroke="#334155" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#64748B" strokeWidth="1.8" />

            {/* Cosine segment (Horizontal) */}
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#38BDF8" strokeWidth="3" />
            {/* Sine segment (Vertical) */}
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#F59E0B" strokeWidth="3" />
            {/* Hypotenuse radius = 1 */}
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#E2E8F0" strokeWidth="2.2" />
            <circle cx={px} cy={py} r="5" fill="#10B981" />

            {/* Horizontal projection from (px, py) to Sine wave */}
            <line
              x1={px}
              y1={py}
              x2={240 + (angleDeg / 360) * 290}
              y2={py}
              stroke="#F59E0B"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Right: Unwrapped Sine & Cosine Waves (0 to 360 deg) */}
            <line x1="240" y1={cy} x2="530" y2={cy} stroke="#334155" strokeWidth="1.2" />
            <path
              d={Array.from({ length: 73 })
                .map((_, i) => {
                  const deg = i * 5;
                  const x = 240 + (deg / 360) * 290;
                  const y = cy - Math.cos((deg * Math.PI) / 180) * r;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.8"
              opacity="0.7"
            />
            <path
              d={Array.from({ length: 73 })
                .map((_, i) => {
                  const deg = i * 5;
                  const x = 240 + (deg / 360) * 290;
                  const y = cy - Math.sin((deg * Math.PI) / 180) * r;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.6"
            />
            <circle cx={240 + (angleDeg / 360) * 290} cy={py} r="5" fill="#F59E0B" />
            <circle
              cx={240 + (angleDeg / 360) * 290}
              cy={cy - calc.cosV * r}
              r="4"
              fill="#38BDF8"
            />

            <text x="242" y="48" className="fill-amber-300 text-[10px] font-mono">
              y = sin θ
            </text>
            <text x="315" y="48" className="fill-sky-300 text-[10px] font-mono">
              y = cos θ
            </text>
            <text
              x="526"
              y={cy + 14}
              textAnchor="end"
              className="fill-slate-400 text-[9px] font-mono"
            >
              360° (2π)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Pythagorean Identity &amp; Quadrant Sign Check
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{calc.quadrant}</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">sin²θ</div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">
                {(calc.sinV ** 2).toFixed(3)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">cos²θ</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {(calc.cosV ** 2).toFixed(3)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">sin²θ + cos²θ</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {(calc.sinV ** 2 + calc.cosV ** 2).toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Central Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div className="grid grid-cols-4 gap-1.5">
            {[30, 45, 60, 90].map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setAngleDeg(deg)}
                className="py-1.5 text-xs font-mono rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {deg}°
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Unit Circle Point (${calc.cosV.toFixed(2)}, ${calc.sinV.toFixed(2)})`}
      dynamicInsightBody={`At θ = ${angleDeg}°, the vertical sine leg is ${calc.sinV.toFixed(3)} and the horizontal cosine leg is ${calc.cosV.toFixed(3)}, forming a right triangle of hypotenuse 1.`}
      observationSummary={`Unit Circle: theta=${angleDeg} deg, sin=${calc.sinV.toFixed(3)}, cos=${calc.cosV.toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
