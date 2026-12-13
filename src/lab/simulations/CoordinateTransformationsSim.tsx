import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CoordinateTransformationsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const PRE_IMAGE = [
  { label: "A", x: 1, y: 1 },
  { label: "B", x: 4, y: 1 },
  { label: "C", x: 2, y: 3 },
];

export function CoordinateTransformationsSim({
  onSaveObservation,
}: CoordinateTransformationsSimProps) {
  const topic = TOPIC_MAP["coordinate-transformations"];
  const [mode, setMode] = useState<"translate" | "reflect-y" | "rotate-90">("translate");
  const [shiftX, setShiftX] = useState(-4);
  const [shiftY, setShiftY] = useState(1);

  const calc = useMemo(() => {
    const transformed = PRE_IMAGE.map((pt) => {
      if (mode === "translate") {
        return { label: `${pt.label}′`, x: pt.x + shiftX, y: pt.y + shiftY };
      } else if (mode === "reflect-y") {
        return { label: `${pt.label}′`, x: -pt.x, y: pt.y };
      } else {
        // 90 deg CCW rotation about origin: (x, y) -> (-y, x)
        return { label: `${pt.label}′`, x: -pt.y, y: pt.x };
      }
    });
    return { transformed };
  }, [mode, shiftX, shiftY]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Transform Type",
      value: mode === "translate" ? "Translate" : mode === "reflect-y" ? "Reflect Y" : "Rotate 90°",
      unit: undefined,
    },
    {
      label: "A′ Coord",
      value: `(${calc.transformed[0].x}, ${calc.transformed[0].y})`,
      unit: undefined,
    },
    {
      label: "B′ Coord",
      value: `(${calc.transformed[1].x}, ${calc.transformed[1].y})`,
      unit: undefined,
    },
    { label: "Congruence", value: "Preserved", unit: "(Isometry)" },
  ];

  const toX = (x: number) => 280 + x * 30;
  const toY = (y: number) => 145 - y * 24;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMode("translate");
        setShiftX(-4);
        setShiftY(1);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2D coordinate plane showing pre-image and transformed triangle"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Rigid Isometry · Pre-Image ABC (Sky) → Image A′B′C′ (Amber)
            </text>

            {/* Grid Lines */}
            {[-6, -4, -2, 2, 4, 6].map((gx) => (
              <line
                key={`gx-${gx}`}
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
                key={`gy-${gy}`}
                x1="70"
                y1={toY(gy)}
                x2="490"
                y2={toY(gy)}
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}
            <line x1="70" y1={toY(0)} x2="490" y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
            <line
              x1={toX(0)}
              y1="32"
              x2={toX(0)}
              y2="260"
              stroke={mode === "reflect-y" ? "#10B981" : "#64748B"}
              strokeWidth={mode === "reflect-y" ? 2.4 : 1.5}
            />

            {/* Pre-Image Triangle */}
            <polygon
              points={PRE_IMAGE.map((p) => `${toX(p.x)},${toY(p.y)}`).join(" ")}
              fill="rgba(56, 189, 248, 0.25)"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            {PRE_IMAGE.map((p) => (
              <text
                key={p.label}
                x={toX(p.x) + 4}
                y={toY(p.y) - 6}
                className="fill-sky-300 text-[9.5px] font-mono"
              >
                {p.label}
              </text>
            ))}

            {/* Image Triangle */}
            <polygon
              points={calc.transformed.map((p) => `${toX(p.x)},${toY(p.y)}`).join(" ")}
              fill="rgba(245, 158, 11, 0.28)"
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            {calc.transformed.map((p) => (
              <text
                key={p.label}
                x={toX(p.x) - 10}
                y={toY(p.y) - 6}
                className="fill-amber-300 text-[9.5px] font-mono"
              >
                {p.label}
              </text>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Vertex Coordinate Mapping Table
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {mode === "translate"
                ? `(x+${shiftX}, y+${shiftY})`
                : mode === "reflect-y"
                  ? "(−x, y)"
                  : "(−y, x)"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono tabular-nums">
            {PRE_IMAGE.map((pt, i) => (
              <div
                key={pt.label}
                className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">
                  {pt.label}({pt.x}, {pt.y})
                </div>
                <div className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                  {calc.transformed[i].label}({calc.transformed[i].x}, {calc.transformed[i].y})
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Transformation Rule
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "translate", label: "Translate" },
                  { id: "reflect-y", label: "Reflect Y" },
                  { id: "rotate-90", label: "Rotate 90°" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    mode === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {mode === "translate" && (
            <>
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[var(--foreground)]">
                    Horizontal Shift (Δx)
                  </span>
                  <span className="font-mono text-[var(--foreground)]">{shiftX} units</span>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={2}
                  step={1}
                  value={shiftX}
                  onChange={(e) => setShiftX(Number(e.target.value))}
                  className="w-full sci-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[var(--foreground)]">Vertical Shift (Δy)</span>
                  <span className="font-mono text-[var(--foreground)]">{shiftY} units</span>
                </div>
                <input
                  type="range"
                  min={-4}
                  max={2}
                  step={1}
                  value={shiftY}
                  onChange={(e) => setShiftY(Number(e.target.value))}
                  className="w-full sci-slider"
                />
              </label>
            </>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Rigid Isometry Transformation"
      dynamicInsightBody={
        mode === "translate"
          ? `Translating by vector (${shiftX}, ${shiftY}) slides every vertex identically without rotating or flipping the triangle.`
          : mode === "reflect-y"
            ? "Reflecting across the vertical y-axis negates every x-coordinate (x → −x) while preserving vertical height y."
            : "Rotating 90° counter-clockwise about the origin maps each vertex (x, y) cleanly to (−y, x)."
      }
      observationSummary={`Transform (${mode}): A'=(${calc.transformed[0].x},${calc.transformed[0].y}), B'=(${calc.transformed[1].x},${calc.transformed[1].y})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
