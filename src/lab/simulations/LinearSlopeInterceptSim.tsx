import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LinearSlopeInterceptSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function LinearSlopeInterceptSim({ onSaveObservation }: LinearSlopeInterceptSimProps) {
  const topic = TOPIC_MAP["linear-slope-intercept"];
  const [slopeM, setSlopeM] = useState(1.5);
  const [interceptC, setInterceptC] = useState(1.0);

  const calc = useMemo(() => {
    const xIntercept = Math.abs(slopeM) > 0.001 ? -interceptC / slopeM : null;
    const angleDeg = (Math.atan(slopeM) * 180) / Math.PI;
    const table = [-2, -1, 0, 1, 2, 3].map((x) => ({ x, y: slopeM * x + interceptC }));
    return { xIntercept, angleDeg, table };
  }, [interceptC, slopeM]);

  const metrics: MetricSnapshot[] = [
    { label: "Slope (m = Δy/Δx)", value: slopeM.toFixed(1), unit: undefined },
    { label: "y-Intercept (c)", value: interceptC.toFixed(1), unit: undefined },
    {
      label: "x-Intercept",
      value: calc.xIntercept === null ? "None" : calc.xIntercept.toFixed(2),
      unit: undefined,
    },
    { label: "Line Angle", value: calc.angleDeg.toFixed(1), unit: "°" },
  ];

  // Map math (x in [-6,6], y in [-5,5]) to SVG (560x280)
  const toX = (x: number) => 280 + x * 36;
  const toY = (y: number) => 145 - y * 24;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSlopeM(1.5);
        setInterceptC(1.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Cartesian plane showing linear equation slope and y-intercept"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              y = {slopeM.toFixed(1)}x{" "}
              {interceptC >= 0
                ? `+ ${interceptC.toFixed(1)}`
                : `− ${Math.abs(interceptC).toFixed(1)}`}{" "}
              · Rise/Run Triangle Highlighted
            </text>

            {/* Coordinate Grid Lines */}
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
              <line
                key={`vx-${gx}`}
                x1={toX(gx)}
                y1="30"
                x2={toX(gx)}
                y2="265"
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            {[-4, -3, -2, -1, 1, 2, 3, 4].map((gy) => (
              <line
                key={`hy-${gy}`}
                x1="50"
                y1={toY(gy)}
                x2="510"
                y2={toY(gy)}
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}

            {/* Axes */}
            <line x1="50" y1={toY(0)} x2="510" y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
            <line x1={toX(0)} y1="30" x2={toX(0)} y2="265" stroke="#64748B" strokeWidth="1.5" />

            {/* Rise over Run Step Triangle from x=0 to x=2 */}
            <line
              x1={toX(0)}
              y1={toY(interceptC)}
              x2={toX(2)}
              y2={toY(interceptC)}
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <line
              x1={toX(2)}
              y1={toY(interceptC)}
              x2={toX(2)}
              y2={toY(2 * slopeM + interceptC)}
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text
              x={toX(1)}
              y={toY(interceptC) + 13}
              textAnchor="middle"
              className="fill-sky-300 text-[9.5px] font-mono"
            >
              Δx = +2
            </text>
            <text
              x={toX(2) + 8}
              y={(toY(interceptC) + toY(2 * slopeM + interceptC)) / 2 + 3}
              className="fill-emerald-300 text-[9.5px] font-mono"
            >
              Δy = {2 * slopeM >= 0 ? "+" : ""}
              {(2 * slopeM).toFixed(1)}
            </text>

            {/* Line y = mx + c */}
            <line
              x1={toX(-6)}
              y1={toY(slopeM * -6 + interceptC)}
              x2={toX(6)}
              y2={toY(slopeM * 6 + interceptC)}
              stroke="#F59E0B"
              strokeWidth="3"
            />

            {/* Key Dots: y-intercept and point at x=2 */}
            <circle cx={toX(0)} cy={toY(interceptC)} r="5" fill="#F59E0B" />
            <text
              x={toX(0) - 8}
              y={toY(interceptC) - 8}
              textAnchor="end"
              className="fill-amber-300 text-[9.5px] font-mono"
            >
              (0, {interceptC.toFixed(1)})
            </text>
            <circle cx={toX(2)} cy={toY(2 * slopeM + interceptC)} r="4.5" fill="#10B981" />
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Ordered Coordinate Table (x, y)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Constant Difference Δy = {slopeM.toFixed(1)}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2 text-center text-xs font-mono tabular-nums">
            {calc.table.map((pt) => (
              <div
                key={pt.x}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">x = {pt.x}</div>
                <div className="font-semibold text-[var(--foreground)] mt-0.5">
                  {pt.y.toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Line Slope (m)</span>
              <span className="font-mono text-[var(--foreground)]">{slopeM.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.5}
              value={slopeM}
              onChange={(e) => setSlopeM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">y-Intercept (c)</span>
              <span className="font-mono text-[var(--foreground)]">{interceptC.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-3.5}
              max={3.5}
              step={0.5}
              value={interceptC}
              onChange={(e) => setInterceptC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        slopeM > 0
          ? "Positive Upward Slope"
          : slopeM < 0
            ? "Negative Downward Slope"
            : "Zero Slope Horizontal Line"
      }
      dynamicInsightBody={`Every +1 step right in x shifts y by ${slopeM.toFixed(1)}. The line crosses the vertical y-axis at (0, ${interceptC.toFixed(1)}).`}
      observationSummary={`Linear: y=${slopeM.toFixed(1)}x + (${interceptC.toFixed(1)}), x-int=${calc.xIntercept === null ? "none" : calc.xIntercept.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
