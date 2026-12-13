import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SineCosineLawsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SineCosineLawsSim({ onSaveObservation }: SineCosineLawsSimProps) {
  const topic = TOPIC_MAP["sine-cosine-laws"];
  const [sideA, setSideA] = useState(7.0);
  const [sideB, setSideB] = useState(9.0);
  const [gammaDeg, setGammaDeg] = useState(60);

  const calc = useMemo(() => {
    const gammaRad = (gammaDeg * Math.PI) / 180;
    const c = Math.sqrt(sideA * sideA + sideB * sideB - 2 * sideA * sideB * Math.cos(gammaRad));
    const cosAlpha = Math.max(
      -1,
      Math.min(1, (sideB * sideB + c * c - sideA * sideA) / (2 * sideB * c)),
    );
    const alphaDeg = (Math.acos(cosAlpha) * 180) / Math.PI;
    const betaDeg = 180 - gammaDeg - alphaDeg;
    const area = 0.5 * sideA * sideB * Math.sin(gammaRad);
    const sineRatio = c / Math.sin(gammaRad);
    return { c, alphaDeg, betaDeg, area, sineRatio };
  }, [gammaDeg, sideA, sideB]);

  const metrics: MetricSnapshot[] = [
    { label: "Opposite Side (c)", value: calc.c.toFixed(2), unit: "units" },
    {
      label: "Angle α / β",
      value: `${calc.alphaDeg.toFixed(1)}° / ${calc.betaDeg.toFixed(1)}°`,
      unit: undefined,
    },
    { label: "Triangle Area", value: calc.area.toFixed(2), unit: "sq u" },
    { label: "Sine Ratio (2R)", value: calc.sineRatio.toFixed(2), unit: undefined },
  ];

  // Place vertex C at (140, 225), vertex A along bottom horizontal (140 + b*scale, 225), vertex B at angle gamma from C
  const scale = 20;
  const cx = 150;
  const cy = 225;
  const ax = cx + sideB * scale;
  const ay = cy;
  const bx = cx + sideA * scale * Math.cos((gammaDeg * Math.PI) / 180);
  const by = cy - sideA * scale * Math.sin((gammaDeg * Math.PI) / 180);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSideA(7.0);
        setSideB(9.0);
        setGammaDeg(60);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Oblique triangle showing Law of Cosines and Law of Sines values"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              c = √(a² + b² − 2ab cos {gammaDeg}°) = {calc.c.toFixed(2)} · Area ={" "}
              {calc.area.toFixed(2)} u²
            </text>

            {/* Triangle */}
            <polygon
              points={`${cx},${cy} ${ax},${ay} ${bx},${by}`}
              fill="rgba(56, 189, 248, 0.2)"
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Side Labels */}
            <text
              x={(cx + ax) / 2}
              y={cy + 18}
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              b = {sideB.toFixed(1)}
            </text>
            <text
              x={(cx + bx) / 2 - 14}
              y={(cy + by) / 2}
              textAnchor="end"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              a = {sideA.toFixed(1)}
            </text>
            <text
              x={(ax + bx) / 2 + 12}
              y={(ay + by) / 2}
              className="fill-emerald-300 text-[10.5px] font-mono font-semibold"
            >
              c = {calc.c.toFixed(2)}
            </text>

            {/* Vertex Angle Labels */}
            <circle cx={cx} cy={cy} r="4" fill="#F59E0B" />
            <text
              x={cx - 10}
              y={cy + 16}
              textAnchor="end"
              className="fill-amber-300 text-[10px] font-mono"
            >
              γ = {gammaDeg}°
            </text>

            <circle cx={ax} cy={ay} r="4" fill="#38BDF8" />
            <text x={ax + 8} y={ay + 14} className="fill-sky-300 text-[10px] font-mono">
              α = {calc.alphaDeg.toFixed(1)}°
            </text>

            <circle cx={bx} cy={by} r="4" fill="#10B981" />
            <text
              x={bx}
              y={by - 10}
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              β = {calc.betaDeg.toFixed(1)}°
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Law of Sines Verification: a/sin α = b/sin β = c/sin γ
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Common Ratio = {calc.sineRatio.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">a / sin α</div>
              <div className="font-semibold text-[var(--foreground)]">
                {(sideA / Math.sin((calc.alphaDeg * Math.PI) / 180)).toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">b / sin β</div>
              <div className="font-semibold text-[var(--foreground)]">
                {(sideB / Math.sin((calc.betaDeg * Math.PI) / 180)).toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">c / sin γ</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.sineRatio.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Side Length a</span>
              <span className="font-mono text-[var(--foreground)]">{sideA.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              step={0.5}
              value={sideA}
              onChange={(e) => setSideA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Side Length b</span>
              <span className="font-mono text-[var(--foreground)]">{sideB.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={4}
              max={12}
              step={0.5}
              value={sideB}
              onChange={(e) => setSideB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Included Angle (γ)</span>
              <span className="font-mono text-[var(--foreground)]">{gammaDeg}°</span>
            </div>
            <input
              type="range"
              min={20}
              max={140}
              step={5}
              value={gammaDeg}
              onChange={(e) => setGammaDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        gammaDeg === 90
          ? "Reduces to Pythagorean Theorem!"
          : gammaDeg < 90
            ? "Acute Angle (cos γ > 0 Shrinks c)"
            : "Obtuse Angle (cos γ < 0 Stretches c)"
      }
      dynamicInsightBody={`At γ = ${gammaDeg}°, the −2ab cos γ term sets opposite side c = ${calc.c.toFixed(2)} units while every side-to-sine ratio matches ${calc.sineRatio.toFixed(2)}.`}
      observationSummary={`Triangle Solver: a=${sideA}, b=${sideB}, gamma=${gammaDeg} deg -> c=${calc.c.toFixed(2)}, Area=${calc.area.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
