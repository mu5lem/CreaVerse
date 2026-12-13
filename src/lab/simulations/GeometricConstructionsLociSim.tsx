import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type CenterMode = "circumcircle" | "incircle" | "centroid";

interface GeometricConstructionsLociSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function GeometricConstructionsLociSim({
  onSaveObservation,
}: GeometricConstructionsLociSimProps) {
  const topic = TOPIC_MAP["geometric-constructions-loci"];
  const [mode, setMode] = useState<CenterMode>("circumcircle");
  const [apexX, setApexX] = useState(255);
  const [apexY, setApexY] = useState(64);

  const B = { x: 145, y: 220 };
  const C = { x: 415, y: 220 };
  const A = { x: apexX, y: apexY };

  const calc = useMemo(() => {
    const sideA = Math.hypot(C.x - B.x, C.y - B.y);
    const sideB = Math.hypot(A.x - C.x, A.y - C.y);
    const sideC = Math.hypot(B.x - A.x, B.y - A.y);
    const perim = sideA + sideB + sideC;

    // Centroid
    const gx = (A.x + B.x + C.x) / 3;
    const gy = (A.y + B.y + C.y) / 3;

    // Incenter & inradius
    const ix = (sideA * A.x + sideB * B.x + sideC * C.x) / perim;
    const iy = (sideA * A.y + sideB * B.y + sideC * C.y) / perim;
    const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y));
    const inRadius = area2 / perim;

    // Circumcenter & circumradius
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const safeD = Math.abs(d) < 1 ? 1 : d;
    const ux =
      ((A.x * A.x + A.y * A.y) * (B.y - C.y) +
        (B.x * B.x + B.y * B.y) * (C.y - A.y) +
        (C.x * C.x + C.y * C.y) * (A.y - B.y)) /
      safeD;
    const uy =
      ((A.x * A.x + A.y * A.y) * (C.x - B.x) +
        (B.x * B.x + B.y * B.y) * (A.x - C.x) +
        (C.x * C.x + C.y * C.y) * (B.x - A.x)) /
      safeD;
    const circumRadius = Math.hypot(A.x - ux, A.y - uy);

    return { gx, gy, ix, iy, inRadius, ux, uy, circumRadius, area: area2 / 2 };
  }, [A.x, A.y]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Construction Mode",
      value:
        mode === "circumcircle" ? "Circumcenter" : mode === "incircle" ? "Incenter" : "Centroid",
      unit: undefined,
    },
    { label: "Circumradius (R)", value: calc.circumRadius.toFixed(1), unit: "px" },
    { label: "Inradius (r)", value: calc.inRadius.toFixed(1), unit: "px" },
    { label: "Triangle Area", value: (calc.area / 100).toFixed(1), unit: "cm²" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMode("circumcircle");
        setApexX(255);
        setApexY(64);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Triangle Euclidean construction of circumcircle, incircle, or centroid"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Euclidean Construction ·{" "}
              {mode === "circumcircle"
                ? "Perpendicular Bisectors → Circumcircle"
                : mode === "incircle"
                  ? "Angle Bisectors → Incircle"
                  : "Medians → Centroid (2:1)"}
            </text>

            {/* Triangle ABC */}
            <polygon
              points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
              fill="#1E293B"
              fillOpacity="0.45"
              stroke="#E2E8F0"
              strokeWidth="2.2"
            />

            {mode === "circumcircle" && (
              <g>
                {/* Perpendicular bisector lines to Circumcenter */}
                <line
                  x1={(A.x + B.x) / 2}
                  y1={(A.y + B.y) / 2}
                  x2={calc.ux}
                  y2={calc.uy}
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={(B.x + C.x) / 2}
                  y1={(B.y + C.y) / 2}
                  x2={calc.ux}
                  y2={calc.uy}
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={(C.x + A.x) / 2}
                  y1={(C.y + A.y) / 2}
                  x2={calc.ux}
                  y2={calc.uy}
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={calc.ux}
                  cy={calc.uy}
                  r={calc.circumRadius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                />
                <circle cx={calc.ux} cy={calc.uy} r="5.5" fill="#10B981" />
                <text
                  x={calc.ux + 8}
                  y={calc.uy - 6}
                  className="fill-emerald-300 text-[10px] font-mono"
                >
                  Circumcenter O
                </text>
              </g>
            )}

            {mode === "incircle" && (
              <g>
                {/* Angle bisectors from vertices to Incenter */}
                <line
                  x1={A.x}
                  y1={A.y}
                  x2={calc.ix}
                  y2={calc.iy}
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={B.x}
                  y1={B.y}
                  x2={calc.ix}
                  y2={calc.iy}
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={C.x}
                  y1={C.y}
                  x2={calc.ix}
                  y2={calc.iy}
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={calc.ix}
                  cy={calc.iy}
                  r={calc.inRadius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                />
                <circle cx={calc.ix} cy={calc.iy} r="5.5" fill="#F59E0B" />
                <text
                  x={calc.ix + 8}
                  y={calc.iy - 6}
                  className="fill-amber-300 text-[10px] font-mono"
                >
                  Incenter I
                </text>
              </g>
            )}

            {mode === "centroid" && (
              <g>
                {/* Medians from vertices to opposite midpoints */}
                <line
                  x1={A.x}
                  y1={A.y}
                  x2={(B.x + C.x) / 2}
                  y2={(B.y + C.y) / 2}
                  stroke="#EC4899"
                  strokeWidth="1.8"
                />
                <line
                  x1={B.x}
                  y1={B.y}
                  x2={(A.x + C.x) / 2}
                  y2={(A.y + C.y) / 2}
                  stroke="#EC4899"
                  strokeWidth="1.8"
                />
                <line
                  x1={C.x}
                  y1={C.y}
                  x2={(A.x + B.x) / 2}
                  y2={(A.y + B.y) / 2}
                  stroke="#EC4899"
                  strokeWidth="1.8"
                />
                <circle cx={calc.gx} cy={calc.gy} r="5.5" fill="#EC4899" />
                <text
                  x={calc.gx + 8}
                  y={calc.gy - 6}
                  className="fill-pink-300 text-[10px] font-mono"
                >
                  Centroid G
                </text>
              </g>
            )}

            <circle cx={A.x} cy={A.y} r="4.5" fill="#38BDF8" />
            <text
              x={A.x}
              y={A.y - 8}
              textAnchor="middle"
              className="fill-slate-200 text-[10px] font-mono"
            >
              A
            </text>
            <text x={B.x - 10} y={B.y + 4} className="fill-slate-200 text-[10px] font-mono">
              B
            </text>
            <text x={C.x + 8} y={C.y + 4} className="fill-slate-200 text-[10px] font-mono">
              C
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Euler Ratio &amp; Locus Summary
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              R ≥ 2r (Euler Triangle Inequality)
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Circumcenter</div>
              <div className="font-semibold text-[var(--foreground)]">Equidistant to A, B, C</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Incenter</div>
              <div className="font-semibold text-[var(--foreground)]">Equidistant to 3 Sides</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Centroid</div>
              <div className="font-semibold text-[var(--foreground)]">Center of Mass (2:1)</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "circumcircle", label: "Circumcircle" },
                { id: "incircle", label: "Incircle" },
                { id: "centroid", label: "Centroid" },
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
              <span className="font-medium text-[var(--foreground)]">Move Vertex A Horizontal</span>
              <span className="font-mono text-[var(--foreground)]">{apexX} px</span>
            </div>
            <input
              type="range"
              min={120}
              max={440}
              step={5}
              value={apexX}
              onChange={(e) => setApexX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Move Vertex A Height</span>
              <span className="font-mono text-[var(--foreground)]">{apexY} px</span>
            </div>
            <input
              type="range"
              min={50}
              max={140}
              step={4}
              value={apexY}
              onChange={(e) => setApexY(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Locus Property (${mode})`}
      dynamicInsightBody={
        mode === "circumcircle"
          ? "The intersection of perpendicular bisectors is always equidistant from vertices A, B, and C—move Vertex A far right to make an obtuse triangle where the Circumcenter steps outside the triangle!"
          : mode === "incircle"
            ? "Three interior angle bisectors always meet inside the triangle at the Incenter, tangent to all three sides."
            : "The three medians divide each other in an exact 2:1 ratio at the Centroid balance point."
      }
      observationSummary={`Constructions (${mode}): A=(${apexX},${apexY}), R=${calc.circumRadius.toFixed(1)}, r=${calc.inRadius.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
