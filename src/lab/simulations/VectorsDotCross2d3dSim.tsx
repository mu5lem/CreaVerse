import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface VectorsDotCross2d3dSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function VectorsDotCross2d3dSim({ onSaveObservation }: VectorsDotCross2d3dSimProps) {
  const topic = TOPIC_MAP["vectors-dot-cross-2d3d"];
  const [uMag, setUMag] = useState(4.0);
  const [vMag, setVMag] = useState(3.2);
  const [uDeg, setUDeg] = useState(15);
  const [vDeg, setVDeg] = useState(70);

  const calc = useMemo(() => {
    const ur = (uDeg * Math.PI) / 180;
    const vr = (vDeg * Math.PI) / 180;
    const ux = uMag * Math.cos(ur);
    const uy = uMag * Math.sin(ur);
    const vx = vMag * Math.cos(vr);
    const vy = vMag * Math.sin(vr);

    const dot = ux * vx + uy * vy;
    const crossZ = ux * vy - uy * vx;
    const areaParallelogram = Math.abs(crossZ);
    const diffDeg = Math.abs(vDeg - uDeg);
    const theta = diffDeg > 180 ? 360 - diffDeg : diffDeg;
    const projScalar = uMag > 0 ? dot / uMag : 0;
    const px = (projScalar * ux) / uMag;
    const py = (projScalar * uy) / uMag;
    return { ux, uy, vx, vy, dot, crossZ, areaParallelogram, theta, projScalar, px, py };
  }, [uMag, vMag, uDeg, vDeg]);

  const ox = 250;
  const oy = 165;
  const scale = 24;
  const sx = (x: number) => ox + x * scale;
  const sy = (y: number) => oy - y * scale;

  const metrics: MetricSnapshot[] = [
    { label: "Dot Product (u·v)", value: calc.dot.toFixed(2), unit: undefined },
    { label: "Cross |u × v| (Area)", value: calc.areaParallelogram.toFixed(2), unit: "units²" },
    { label: "Angle Between (θ)", value: `${calc.theta.toFixed(0)}°`, unit: undefined },
    { label: "Scalar Proj (comp_u v)", value: calc.projScalar.toFixed(2), unit: "units" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setUMag(4.0);
        setVMag(3.2);
        setUDeg(15);
        setVDeg(70);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2D vector dot and cross product parallelogram"
          >
            <defs>
              <marker id="vec-u" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#38BDF8" />
              </marker>
              <marker id="vec-v" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#F59E0B" />
              </marker>
              <marker id="vec-sum" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#10B981" />
              </marker>
            </defs>

            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              u = ({calc.ux.toFixed(1)}, {calc.uy.toFixed(1)}) · v = ({calc.vx.toFixed(1)},{" "}
              {calc.vy.toFixed(1)}) · k-component = {calc.crossZ.toFixed(2)}k̂
            </text>

            {/* Axes */}
            <line x1="60" y1={oy} x2="510" y2={oy} stroke="#334155" strokeWidth="1.2" />
            <line x1={ox} y1="32" x2={ox} y2="262" stroke="#334155" strokeWidth="1.2" />

            {/* Spanned Parallelogram (area = |u x v|) */}
            <polygon
              points={`${ox},${oy} ${sx(calc.ux)},${sy(calc.uy)} ${sx(calc.ux + calc.vx)},${sy(calc.uy + calc.vy)} ${sx(calc.vx)},${sy(calc.vy)}`}
              fill="#10B981"
              fillOpacity="0.16"
              stroke="#10B981"
              strokeWidth="1"
              strokeDasharray="4 3"
            />

            {/* Orthogonal drop from v to u for projection */}
            <line
              x1={sx(calc.vx)}
              y1={sy(calc.vy)}
              x2={sx(calc.px)}
              y2={sy(calc.py)}
              stroke="#94A3B8"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <line
              x1={ox}
              y1={oy}
              x2={sx(calc.px)}
              y2={sy(calc.py)}
              stroke="#EC4899"
              strokeWidth="3.5"
              opacity="0.8"
            />

            {/* Resultant u + v */}
            <line
              x1={ox}
              y1={oy}
              x2={sx(calc.ux + calc.vx)}
              y2={sy(calc.uy + calc.vy)}
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="5 3"
              markerEnd="url(#vec-sum)"
            />

            {/* Vector u */}
            <line
              x1={ox}
              y1={oy}
              x2={sx(calc.ux)}
              y2={sy(calc.uy)}
              stroke="#38BDF8"
              strokeWidth="3"
              markerEnd="url(#vec-u)"
            />
            {/* Vector v */}
            <line
              x1={ox}
              y1={oy}
              x2={sx(calc.vx)}
              y2={sy(calc.vy)}
              stroke="#F59E0B"
              strokeWidth="3"
              markerEnd="url(#vec-v)"
            />

            <text
              x={sx(calc.ux) + 8}
              y={sy(calc.uy)}
              className="fill-sky-300 text-[11px] font-mono"
            >
              u
            </text>
            <text
              x={sx(calc.vx) + 8}
              y={sy(calc.vy) - 4}
              className="fill-amber-300 text-[11px] font-mono"
            >
              v
            </text>
            <text
              x={sx(calc.ux + calc.vx) + 8}
              y={sy(calc.uy + calc.vy)}
              className="fill-emerald-300 text-[10px] font-mono"
            >
              u+v
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Orthogonality &amp; Area Sign Diagnostics
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {Math.abs(calc.dot) < 0.25
                ? "Near Orthogonal (u ⊥ v)"
                : calc.dot > 0
                  ? "Acute Angle (u·v > 0)"
                  : "Obtuse Angle (u·v < 0)"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">|u||v| cos θ (Dot)</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {calc.dot.toFixed(3)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                u_x v_y − u_y v_x (Cross k̂)
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.crossZ.toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Vector u Magnitude (|u|)</span>
              <span className="font-mono text-[var(--foreground)]">{uMag.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={5.0}
              step={0.2}
              value={uMag}
              onChange={(e) => setUMag(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Vector u Direction</span>
              <span className="font-mono text-[var(--foreground)]">{uDeg}°</span>
            </div>
            <input
              type="range"
              min={-90}
              max={180}
              step={5}
              value={uDeg}
              onChange={(e) => setUDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Vector v Magnitude (|v|)</span>
              <span className="font-mono text-[var(--foreground)]">{vMag.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={5.0}
              step={0.2}
              value={vMag}
              onChange={(e) => setVMag(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Vector v Direction</span>
              <span className="font-mono text-[var(--foreground)]">{vDeg}°</span>
            </div>
            <input
              type="range"
              min={-90}
              max={180}
              step={5}
              value={vDeg}
              onChange={(e) => setVDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Dot = ${calc.dot.toFixed(2)} | Cross Area = ${calc.areaParallelogram.toFixed(2)}`}
      dynamicInsightBody={`At θ = ${calc.theta.toFixed(0)}°, the pink orthogonal shadow along u has length ${calc.projScalar.toFixed(2)}, while the shaded parallelogram spanned by u and v has area |u × v| = ${calc.areaParallelogram.toFixed(2)}.`}
      observationSummary={`Vectors: |u|=${uMag}@${uDeg}°, |v|=${vMag}@${vDeg}°, dot=${calc.dot.toFixed(2)}, cross=${calc.crossZ.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
