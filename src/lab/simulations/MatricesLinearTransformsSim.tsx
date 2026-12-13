import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MatricesLinearTransformsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MatricesLinearTransformsSim({
  onSaveObservation,
}: MatricesLinearTransformsSimProps) {
  const topic = TOPIC_MAP["matrices-linear-transforms"];
  const [a, setA] = useState(1.4);
  const [b, setB] = useState(0.5);
  const [c, setC] = useState(0.2);
  const [d, setD] = useState(1.1);

  const calc = useMemo(() => {
    const det = a * d - b * c;
    const trace = a + d;
    const disc = trace * trace - 4 * det;
    const singular = Math.abs(det) < 0.05;
    return { det, trace, disc, singular };
  }, [a, b, c, d]);

  const cx = 280;
  const cy = 148;
  const s = 54;
  const px = (x: number) => cx + x * s;
  const py = (y: number) => cy - y * s;

  // Transformed corners of unit square (0,0), (1,0), (1,1), (0,1)
  const p0 = { x: 0, y: 0 };
  const pI = { x: a, y: c };
  const pIJ = { x: a + b, y: c + d };
  const pJ = { x: b, y: d };

  const metrics: MetricSnapshot[] = [
    {
      label: "Determinant det(A)",
      value: calc.det.toFixed(2),
      unit: calc.det < 0 ? "flipped" : "area scale",
    },
    { label: "Basis î → Col 1", value: `(${a.toFixed(1)}, ${c.toFixed(1)})`, unit: undefined },
    { label: "Basis ĵ → Col 2", value: `(${b.toFixed(1)}, ${d.toFixed(1)})`, unit: undefined },
    {
      label: "Invertibility",
      value: calc.singular ? "Singular" : "Invertible",
      unit: `tr=${calc.trace.toFixed(1)}`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(1.4);
        setB(0.5);
        setC(0.2);
        setD(1.1);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2x2 matrix linear transformation of unit square"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Matrix A = [{a.toFixed(1)} {b.toFixed(1)} ; {c.toFixed(1)} {d.toFixed(1)}] · det(A) ={" "}
              {calc.det.toFixed(2)}
            </text>

            {/* Transformed grid lines */}
            {[-2, -1, 0, 1, 2].map((k) => (
              <g key={k} opacity="0.22">
                <line
                  x1={px(k * a - 3 * b)}
                  y1={py(k * c - 3 * d)}
                  x2={px(k * a + 3 * b)}
                  y2={py(k * c + 3 * d)}
                  stroke="#38BDF8"
                  strokeWidth="1"
                />
                <line
                  x1={px(-3 * a + k * b)}
                  y1={py(-3 * c + k * d)}
                  x2={px(3 * a + k * b)}
                  y2={py(3 * c + k * d)}
                  stroke="#F59E0B"
                  strokeWidth="1"
                />
              </g>
            ))}

            {/* Reference Axes */}
            <line x1="40" y1={cy} x2="520" y2={cy} stroke="#334155" strokeWidth="1.2" />
            <line x1={cx} y1="30" x2={cx} y2="265" stroke="#334155" strokeWidth="1.2" />

            {/* Original Unit Square outline */}
            <rect
              x={px(0)}
              y={py(1)}
              width={s}
              height={s}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />

            {/* Transformed Parallelogram */}
            <polygon
              points={`${px(p0.x)},${py(p0.y)} ${px(pI.x)},${py(pI.y)} ${px(pIJ.x)},${py(pIJ.y)} ${px(pJ.x)},${py(pJ.y)}`}
              fill={calc.det < 0 ? "#EF4444" : "#10B981"}
              fillOpacity="0.26"
              stroke={calc.det < 0 ? "#F87171" : "#10B981"}
              strokeWidth="2"
            />

            {/* Basis Vectors A*i and A*j */}
            <line x1={cx} y1={cy} x2={px(a)} y2={py(c)} stroke="#38BDF8" strokeWidth="3" />
            <circle cx={px(a)} cy={py(c)} r="4" fill="#38BDF8" />
            <text x={px(a) + 7} y={py(c) + 4} className="fill-sky-300 text-[10px] font-mono">
              T(î)
            </text>

            <line x1={cx} y1={cy} x2={px(b)} y2={py(d)} stroke="#F59E0B" strokeWidth="3" />
            <circle cx={px(b)} cy={py(d)} r="4" fill="#F59E0B" />
            <text x={px(b) + 7} y={py(d) - 4} className="fill-amber-300 text-[10px] font-mono">
              T(ĵ)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Characteristic Discriminant &amp; Eigen-Spectrum Status
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.disc >= 0 ? "Real Eigenvalues" : "Complex Spiral Eigenvalues"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Trace (a+d)</div>
              <div className="font-semibold text-[var(--foreground)]">{calc.trace.toFixed(2)}</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">det (ad−bc)</div>
              <div className="font-semibold text-[var(--foreground)]">{calc.det.toFixed(2)}</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">tr² − 4·det</div>
              <div className="font-semibold text-[var(--foreground)]">{calc.disc.toFixed(2)}</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "Rot 45°", vals: [0.7, -0.7, 0.7, 0.7] },
              { label: "Shear", vals: [1, 1.0, 0, 1] },
              { label: "Reflect", vals: [-1, 0, 0, 1] },
              { label: "Singular", vals: [1.2, 0.6, 0.8, 0.4] },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setA(p.vals[0]);
                  setB(p.vals[1]);
                  setC(p.vals[2]);
                  setD(p.vals[3]);
                }}
                className="py-1.5 text-[11px] font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">a (Col 1 x)</span>
                <span className="font-mono">{a.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">b (Col 2 x)</span>
                <span className="font-mono">{b.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">c (Col 1 y)</span>
                <span className="font-mono">{c.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={c}
                onChange={(e) => setC(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">d (Col 2 y)</span>
                <span className="font-mono">{d.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={d}
                onChange={(e) => setD(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Area Scaling Factor det(A) = ${calc.det.toFixed(2)}`}
      dynamicInsightBody={
        calc.singular
          ? "Because det(A) ≈ 0, the unit square collapses onto a line—information is lost and matrix A has no inverse."
          : `The unit square scales to area |${calc.det.toFixed(2)}|${calc.det < 0 ? " and flips orientation (negative determinant)" : ""}. Columns [${a.toFixed(1)}, ${c.toFixed(1)}] and [${b.toFixed(1)}, ${d.toFixed(1)}] directly mark where basis vectors î and ĵ land.`
      }
      observationSummary={`Matrix 2x2: [[${a.toFixed(1)},${b.toFixed(1)}],[${c.toFixed(1)},${d.toFixed(1)}]], det=${calc.det.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
