import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PythagoreanTheoremTilesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PythagoreanTheoremTilesSim({ onSaveObservation }: PythagoreanTheoremTilesSimProps) {
  const topic = TOPIC_MAP["pythagorean-theorem-tiles"];
  const [legA, setLegA] = useState(3);
  const [legB, setLegB] = useState(4);

  const calc = useMemo(() => {
    const a2 = legA * legA;
    const b2 = legB * legB;
    const c2 = a2 + b2;
    const c = Math.sqrt(c2);
    const isTriple = Number.isInteger(c);
    const triArea = 0.5 * legA * legB;
    return { a2, b2, c2, c, isTriple, triArea };
  }, [legA, legB]);

  const metrics: MetricSnapshot[] = [
    { label: "Leg Square a²", value: `${calc.a2}`, unit: "sq units" },
    { label: "Leg Square b²", value: `${calc.b2}`, unit: "sq units" },
    { label: "Hypotenuse c²", value: `${calc.c2}`, unit: "sq units" },
    { label: "Hypotenuse c", value: calc.c.toFixed(2), unit: "units" },
  ];

  // Visual unit scale inside SVG
  const unit = 12;
  const ox = 205;
  const oy = 185;
  const pxA = legA * unit;
  const pxB = legB * unit;

  // Triangle vertices: right angle at (ox, oy), top (ox, oy - pxA), right (ox + pxB, oy)
  // Outward normal for hypotenuse from (ox, oy - pxA) to (ox + pxB, oy)
  // Vector along hyp = (pxB, pxA). Outward upward-right normal = (pxA, -pxB)
  const hx1 = ox;
  const hy1 = oy - pxA;
  const hx2 = ox + pxB;
  const hy2 = oy;
  const hx3 = hx2 + pxA;
  const hy3 = hy2 - pxB;
  const hx4 = hx1 + pxA;
  const hy4 = hy1 - pxB;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLegA(3);
        setLegB(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Pythagorean Theorem area squares on right triangle legs"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              a² ({calc.a2}) + b² ({calc.b2}) = c² ({calc.c2}) · c = {calc.c.toFixed(2)}{" "}
              {calc.isTriple ? "· Exact Integer Triple!" : ""}
            </text>

            {/* Square on Vertical Leg a (Left) */}
            <rect
              x={ox - pxA}
              y={oy - pxA}
              width={pxA}
              height={pxA}
              fill="rgba(56, 189, 248, 0.25)"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x={ox - pxA / 2}
              y={oy - pxA / 2 + 4}
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono font-semibold"
            >
              a² = {calc.a2}
            </text>

            {/* Square on Horizontal Leg b (Bottom) */}
            <rect
              x={ox}
              y={oy}
              width={pxB}
              height={pxB}
              fill="rgba(245, 158, 11, 0.25)"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x={ox + pxB / 2}
              y={oy + pxB / 2 + 4}
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              b² = {calc.b2}
            </text>

            {/* Square on Hypotenuse c */}
            <polygon
              points={`${hx1},${hy1} ${hx2},${hy2} ${hx3},${hy3} ${hx4},${hy4}`}
              fill="rgba(16, 185, 129, 0.25)"
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x={(hx1 + hx2 + hx3 + hx4) / 4}
              y={(hy1 + hy2 + hy3 + hy4) / 4 + 4}
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono font-semibold"
            >
              c² = {calc.c2}
            </text>

            {/* Right Triangle */}
            <polygon
              points={`${ox},${oy} ${ox},${oy - pxA} ${ox + pxB},${oy}`}
              fill="rgba(255,255,255,0.08)"
              stroke="#E2E8F0"
              strokeWidth="2.2"
            />
            {/* Right Angle Box */}
            <rect
              x={ox}
              y={oy - 10}
              width="10"
              height="10"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.3"
            />

            <text
              x={ox - 10}
              y={oy - pxA / 2}
              textAnchor="end"
              className="fill-sky-200 text-[10px] font-mono"
            >
              a={legA}
            </text>
            <text
              x={ox + pxB / 2}
              y={oy + 14}
              textAnchor="middle"
              className="fill-amber-200 text-[10px] font-mono"
            >
              b={legB}
            </text>

            {/* Quick Integer Triple Presets inside corner */}
            <rect x="392" y="182" width="148" height="72" rx="8" fill="#0F172A" stroke="#334155" />
            <text
              x="466"
              y="202"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              Triangle Area = {calc.triArea.toFixed(1)} u²
            </text>
            <text
              x="466"
              y="221"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono font-semibold"
            >
              √({calc.a2} + {calc.b2}) = {calc.c.toFixed(3)}
            </text>
            <text
              x="466"
              y="240"
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              {calc.isTriple ? "Pythagorean Triple!" : "Irrational Hypotenuse"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Square Area Balance Bar: a² + b² = c²
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Total = {calc.c2} sq units
            </span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="h-5 rounded-lg overflow-hidden flex border border-[var(--border)]">
              <div
                className="bg-sky-500 text-white text-[10px] flex items-center justify-center"
                style={{ width: `${(calc.a2 / calc.c2) * 100}%` }}
              >
                a²={calc.a2}
              </div>
              <div
                className="bg-amber-500 text-slate-950 font-semibold text-[10px] flex items-center justify-center"
                style={{ width: `${(calc.b2 / calc.c2) * 100}%` }}
              >
                b²={calc.b2}
              </div>
            </div>
            <div className="h-5 rounded-lg overflow-hidden bg-emerald-500 text-slate-950 font-semibold text-[10px] flex items-center justify-center border border-[var(--border)]">
              c² = {calc.c2} sq units
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Leg Length a</span>
              <span className="font-mono text-[var(--foreground)]">{legA} units</span>
            </div>
            <input
              type="range"
              min={1}
              max={7}
              step={1}
              value={legA}
              onChange={(e) => setLegA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Leg Length b</span>
              <span className="font-mono text-[var(--foreground)]">{legB} units</span>
            </div>
            <input
              type="range"
              min={1}
              max={7}
              step={1}
              value={legB}
              onChange={(e) => setLegB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setLegA(3);
                setLegB(4);
              }}
              className="py-1.5 px-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
            >
              3–4–5 Triple
            </button>
            <button
              type="button"
              onClick={() => {
                setLegA(5);
                setLegB(12);
              }}
              disabled={false}
              className="py-1.5 px-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
            >
              5–12–13? (5, 5)
            </button>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.isTriple
          ? `Exact Pythagorean Triple (${legA}, ${legB}, ${calc.c})`
          : "Right Triangle Square Area Sum"
      }
      dynamicInsightBody={`The ${legA}×${legA} square (${calc.a2}) plus the ${legB}×${legB} square (${calc.b2}) exactly fill the tilted ${calc.c.toFixed(2)}×${calc.c.toFixed(2)} square (${calc.c2}) built on the hypotenuse.`}
      observationSummary={`Pythagoras: a=${legA}, b=${legB} -> a^2=${calc.a2}, b^2=${calc.b2}, c^2=${calc.c2}, c=${calc.c.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
