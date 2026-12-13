import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface EigenvaluesEigenvectors2dSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type MatrixPreset = "symmetric" | "stretch" | "shear" | "rotation";

const PRESETS: Record<
  MatrixPreset,
  { label: string; m: [number, number, number, number]; desc: string }
> = {
  symmetric: {
    label: "Symmetric [2 1; 1 2]",
    m: [2, 1, 1, 2],
    desc: "Real orthogonal eigenvectors at 45° (λ₁ = 3) and 135° (λ₂ = 1). Sweep probe θ to watch Av snap cleanly onto v!",
  },
  stretch: {
    label: "Axis Stretch [2.5 0; 0 0.8]",
    m: [2.5, 0, 0, 0.8],
    desc: "Diagonal matrix scales strictly along coordinate axes: θ = 0° (λ₁ = 2.5) and θ = 90° (λ₂ = 0.8).",
  },
  shear: {
    label: "Shear [1.5 1; 0 1.5]",
    m: [1.5, 1, 0, 1.5],
    desc: "Defective shear matrix has only one real eigenspace along horizontal θ = 0° (λ = 1.5).",
  },
  rotation: {
    label: "Rotation 45°",
    m: [0.71, -0.71, 0.71, 0.71],
    desc: "Pure 45° rotation rotates every vector off its line—yielding zero real eigenvectors (complex conjugate eigenvalues)!",
  },
};

export function EigenvaluesEigenvectors2dSim({
  onSaveObservation,
}: EigenvaluesEigenvectors2dSimProps) {
  const topic = TOPIC_MAP["eigenvalues-eigenvectors-2d"];
  const [preset, setPreset] = useState<MatrixPreset>("symmetric");
  const [thetaDeg, setThetaDeg] = useState(45);

  const [a, b, c, d] = PRESETS[preset].m;

  const analysis = useMemo(() => {
    const rad = (thetaDeg * Math.PI) / 180;
    const vx = Math.cos(rad);
    const vy = Math.sin(rad);
    const avx = a * vx + b * vy;
    const avy = c * vx + d * vy;
    const avMag = Math.hypot(avx, avy);
    const dot = vx * avx + vy * avy;
    const cross = vx * avy - vy * avx; // zero when Av parallel to v!
    const angleBetweenDeg = (Math.atan2(Math.abs(cross), dot) * 180) / Math.PI;
    const isEigenvector = Math.abs(cross) < 0.09 && avMag > 0.05;

    // Characteristic roots: λ² - tr*λ + det = 0
    const trace = a + d;
    const det = a * d - b * c;
    const disc = trace * trace - 4 * det;
    let eigenStr = "";
    if (disc >= 0) {
      const l1 = (trace + Math.sqrt(disc)) / 2;
      const l2 = (trace - Math.sqrt(disc)) / 2;
      eigenStr = `λ₁=${l1.toFixed(2)}, λ₂=${l2.toFixed(2)}`;
    } else {
      const re = trace / 2;
      const im = Math.sqrt(-disc) / 2;
      eigenStr = `${re.toFixed(2)} ± ${im.toFixed(2)}i`;
    }

    return {
      vx,
      vy,
      avx,
      avy,
      avMag,
      cross,
      angleBetweenDeg,
      isEigenvector,
      trace,
      det,
      eigenStr,
      disc,
    };
  }, [a, b, c, d, thetaDeg]);

  const cx = 290;
  const cy = 140;
  const sc = 44;

  const metrics: MetricSnapshot[] = [
    {
      label: "Input Probe (v)",
      value: `(${analysis.vx.toFixed(2)}, ${analysis.vy.toFixed(2)})`,
      unit: `${thetaDeg}°`,
    },
    {
      label: "Transformed (Av)",
      value: `(${analysis.avx.toFixed(2)}, ${analysis.avy.toFixed(2)})`,
      unit: `|Av|=${analysis.avMag.toFixed(2)}`,
    },
    {
      label: "Eigenvalues",
      value: analysis.eigenStr,
      unit: analysis.disc >= 0 ? "Real" : "Complex",
    },
    {
      label: "Collinearity |v×Av|",
      value: Math.abs(analysis.cross).toFixed(3),
      unit: analysis.isEigenvector ? "EIGENVECTOR!" : "Off-axis",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPreset("symmetric");
        setThetaDeg(45);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2D eigenvector probe and matrix transformation"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Matrix A = [{a} {b}; {c} {d}] ·{" "}
              {analysis.isEigenvector
                ? "COLLINEAR EIGENVECTOR (Av = λv)!"
                : `Angle gap = ${analysis.angleBetweenDeg.toFixed(1)}°`}
            </text>

            {/* Coordinate Grid */}
            <line x1="60" y1={cy} x2="520" y2={cy} stroke="#334155" />
            <line x1={cx} y1="36" x2={cx} y2="252" stroke="#334155" />
            <circle cx={cx} cy={cy} r={sc} fill="none" stroke="#475569" strokeDasharray="3 3" />

            {/* Span Line of Probe Vector v */}
            <line
              x1={cx - analysis.vx * 180}
              y1={cy + analysis.vy * 180}
              x2={cx + analysis.vx * 180}
              y2={cy - analysis.vy * 180}
              stroke={analysis.isEigenvector ? "#10B981" : "#334155"}
              strokeWidth={analysis.isEigenvector ? 2 : 1}
              strokeDasharray="4 4"
            />

            {/* Transformed Av vector */}
            <line
              x1={cx}
              y1={cy}
              x2={cx + analysis.avx * sc}
              y2={cy - analysis.avy * sc}
              stroke={analysis.isEigenvector ? "#10B981" : "#F59E0B"}
              strokeWidth="3.5"
            />
            <circle
              cx={cx + analysis.avx * sc}
              cy={cy - analysis.avy * sc}
              r="5"
              fill={analysis.isEigenvector ? "#10B981" : "#F59E0B"}
            />
            <text
              x={cx + analysis.avx * sc + 8}
              y={cy - analysis.avy * sc - 4}
              className={`text-[10.5px] font-mono font-semibold ${analysis.isEigenvector ? "fill-emerald-300" : "fill-amber-300"}`}
            >
              Av
            </text>

            {/* Input unit vector v */}
            <line
              x1={cx}
              y1={cy}
              x2={cx + analysis.vx * sc}
              y2={cy - analysis.vy * sc}
              stroke="#38BDF8"
              strokeWidth="3"
            />
            <circle cx={cx + analysis.vx * sc} cy={cy - analysis.vy * sc} r="4.5" fill="#38BDF8" />
            <text
              x={cx + analysis.vx * sc + 8}
              y={cy - analysis.vy * sc + 12}
              className="fill-sky-300 text-[10.5px] font-mono font-semibold"
            >
              v
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Collinearity Sweep |v × Av| Across 0°–180° (Zeros Mark Real Eigenvectors)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              tr(A)={analysis.trace.toFixed(2)} · det(A)={analysis.det.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Cross product magnitude vs probe angle"
          >
            <line x1="48" y1="110" x2="564" y2="110" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={Array.from({ length: 73 })
                .map((_, i) => {
                  const deg = i * 2.5;
                  const rad = (deg * Math.PI) / 180;
                  const vx = Math.cos(rad);
                  const vy = Math.sin(rad);
                  const avx = a * vx + b * vy;
                  const avy = c * vx + d * vy;
                  const cr = Math.abs(vx * avy - vy * avx);
                  const x = 48 + (deg / 180) * 516;
                  const y = 110 - Math.min(1, cr / 2.0) * 86;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#0284C7"
              strokeWidth="2.4"
            />
            <circle
              cx={48 + ((thetaDeg % 180) / 180) * 516}
              cy={110 - Math.min(1, Math.abs(analysis.cross) / 2.0) * 86}
              r="5.5"
              fill={analysis.isEigenvector ? "#10B981" : "var(--ember)"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="48" y="124" className="fill-slate-400 text-[10px] font-mono">
              0°
            </text>
            <text
              x="306"
              y="124"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              90°
            </text>
            <text x="564" y="124" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              180°
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              2×2 Matrix Preset
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(PRESETS) as MatrixPreset[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPreset(k)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    preset === k
                      ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)] shadow-xs"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {PRESETS[k].label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Probe Vector Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{thetaDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={1}
              value={thetaDeg}
              onChange={(e) => setThetaDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        analysis.isEigenvector ? `Eigenvector Aligned at θ = ${thetaDeg}°!` : PRESETS[preset].label
      }
      dynamicInsightBody={PRESETS[preset].desc}
      observationSummary={`${preset} at θ=${thetaDeg}° -> Av=(${analysis.avx.toFixed(2)}, ${analysis.avy.toFixed(2)}), |v×Av|=${Math.abs(analysis.cross).toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
