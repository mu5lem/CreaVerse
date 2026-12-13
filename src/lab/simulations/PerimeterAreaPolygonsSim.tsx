import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PerimeterAreaPolygonsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PerimeterAreaPolygonsSim({ onSaveObservation }: PerimeterAreaPolygonsSimProps) {
  const topic = TOPIC_MAP["perimeter-area-polygons"];
  const [shape, setShape] = useState<"triangle" | "parallelogram" | "trapezoid">("triangle");
  const [baseB, setBaseB] = useState(8);
  const [heightH, setHeightH] = useState(5);
  const [shearX, setShearX] = useState(2);

  const calc = useMemo(() => {
    const topA = shape === "trapezoid" ? Math.max(2, baseB - 3) : baseB;
    const area =
      shape === "triangle"
        ? 0.5 * baseB * heightH
        : shape === "parallelogram"
          ? baseB * heightH
          : 0.5 * (topA + baseB) * heightH;

    let perimeter = 0;
    if (shape === "triangle") {
      const s1 = Math.hypot(shearX, heightH);
      const s2 = Math.hypot(baseB - shearX, heightH);
      perimeter = baseB + s1 + s2;
    } else if (shape === "parallelogram") {
      const side = Math.hypot(shearX, heightH);
      perimeter = 2 * (baseB + side);
    } else {
      const leftDx = shearX;
      const rightDx = baseB - (shearX + topA);
      perimeter = baseB + topA + Math.hypot(leftDx, heightH) + Math.hypot(rightDx, heightH);
    }

    return { topA, area, perimeter };
  }, [baseB, heightH, shape, shearX]);

  const metrics: MetricSnapshot[] = [
    { label: "Base (b)", value: `${baseB}`, unit: "units" },
    { label: "Perp. Height (h)", value: `${heightH}`, unit: "units" },
    { label: "Enclosed Area", value: calc.area.toFixed(1), unit: "sq units" },
    { label: "Perimeter", value: calc.perimeter.toFixed(2), unit: "units" },
  ];

  const scale = 24;
  const x0 = 155;
  const y0 = 230;
  const xBaseEnd = x0 + baseB * scale;
  const yTop = y0 - heightH * scale;
  const xShear = x0 + shearX * scale;

  const polygonPoints =
    shape === "triangle"
      ? `${x0},${y0} ${xBaseEnd},${y0} ${xShear},${yTop}`
      : shape === "parallelogram"
        ? `${x0},${y0} ${xBaseEnd},${y0} ${xBaseEnd + shearX * scale},${yTop} ${xShear},${yTop}`
        : `${x0},${y0} ${xBaseEnd},${y0} ${xShear + calc.topA * scale},${yTop} ${xShear},${yTop}`;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setShape("triangle");
        setBaseB(8);
        setHeightH(5);
        setShearX(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2D polygon shearing showing constant area and changing perimeter"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {shape.toUpperCase()} · Base = {baseB} · Height h = {heightH} · Area ={" "}
              {calc.area.toFixed(1)} u² · Perimeter = {calc.perimeter.toFixed(2)} u
            </text>

            {/* Parallel Height Guide Lines */}
            <line
              x1="60"
              y1={yTop}
              x2="500"
              y2={yTop}
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line x1="60" y1={y0} x2="500" y2={y0} stroke="#475569" strokeWidth="1.2" />

            {/* Polygon */}
            <polygon
              points={polygonPoints}
              fill="rgba(56, 189, 248, 0.28)"
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Perpendicular Altitude Dashed Line */}
            <line
              x1={xShear}
              y1={yTop}
              x2={xShear}
              y2={y0}
              stroke="#F59E0B"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <rect
              x={xShear}
              y={y0 - 8}
              width="8"
              height="8"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.2"
            />
            <text
              x={xShear + 8}
              y={(yTop + y0) / 2}
              className="fill-amber-300 text-[10px] font-mono"
            >
              h = {heightH}
            </text>

            {/* Base Label */}
            <text
              x={(x0 + xBaseEnd) / 2}
              y={y0 + 18}
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              b = {baseB}
            </text>
            {shape === "trapezoid" && (
              <text
                x={xShear + (calc.topA * scale) / 2}
                y={yTop - 8}
                textAnchor="middle"
                className="fill-emerald-300 text-[10px] font-mono"
              >
                a = {calc.topA}
              </text>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Shear Invariance Check (Area Fixed vs. Perimeter Changing)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Area = {calc.area.toFixed(1)} u²
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Area (Invariant under Shear)
              </div>
              <div className="text-base font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                {calc.area.toFixed(1)} sq units
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Perimeter (Grows as You Shear)
              </div>
              <div className="text-base font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                {calc.perimeter.toFixed(2)} units
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              2D Polygon Shape
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["triangle", "parallelogram", "trapezoid"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShape(s)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    shape === s
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Base Length (b)</span>
              <span className="font-mono text-[var(--foreground)]">{baseB} units</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              step={1}
              value={baseB}
              onChange={(e) => setBaseB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Perpendicular Height (h)</span>
              <span className="font-mono text-[var(--foreground)]">{heightH} units</span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              step={1}
              value={heightH}
              onChange={(e) => setHeightH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Horizontal Shear Offset</span>
              <span className="font-mono text-[var(--foreground)]">{shearX} units</span>
            </div>
            <input
              type="range"
              min={-2}
              max={5}
              step={1}
              value={shearX}
              onChange={(e) => setShearX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Cavalieri's Shear Principle"
      dynamicInsightBody={`Sliding the top horizontally changes side lengths and perimeter (${calc.perimeter.toFixed(2)} u), yet enclosed area stays locked at ${calc.area.toFixed(1)} u² because base (${baseB}) and perpendicular height (${heightH}) stay unchanged.`}
      observationSummary={`${shape}: b=${baseB}, h=${heightH}, shear=${shearX} -> Area=${calc.area.toFixed(1)}, Perim=${calc.perimeter.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
