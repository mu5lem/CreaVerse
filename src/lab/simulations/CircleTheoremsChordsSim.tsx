import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CircleTheoremsChordsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CircleTheoremsChordsSim({ onSaveObservation }: CircleTheoremsChordsSimProps) {
  const topic = TOPIC_MAP["circle-theorems-chords"];
  const [arcHalfDeg, setArcHalfDeg] = useState(55); // Central angle = 2 * arcHalfDeg
  const [apexShiftDeg, setApexShiftDeg] = useState(20); // Moves inscribed point P along major arc

  const cx = 280;
  const cy = 150;
  const r = 92;

  const calc = useMemo(() => {
    const centralAngle = 2 * arcHalfDeg;
    const inscribedAngle = arcHalfDeg;
    // Endpoints A and B symmetric below center at 90 +/- arcHalfDeg
    const aRad = ((90 + arcHalfDeg) * Math.PI) / 180;
    const bRad = ((90 - arcHalfDeg) * Math.PI) / 180;
    // Apex P on top arc around -90 + apexShiftDeg
    const pRad = ((-90 + apexShiftDeg) * Math.PI) / 180;

    const ax = cx + r * Math.cos(aRad);
    const ay = cy + r * Math.sin(aRad);
    const bx = cx + r * Math.cos(bRad);
    const by = cy + r * Math.sin(bRad);
    const px = cx + r * Math.cos(pRad);
    const py = cy + r * Math.sin(pRad);

    const isThales = centralAngle === 180;
    return { centralAngle, inscribedAngle, ax, ay, bx, by, px, py, isThales };
  }, [apexShiftDeg, arcHalfDeg]);

  const metrics: MetricSnapshot[] = [
    { label: "Central ∠AOB", value: `${calc.centralAngle}`, unit: "°" },
    { label: "Inscribed ∠APB", value: `${calc.inscribedAngle}`, unit: "°" },
    { label: "Ratio (Central/Insc)", value: "2.00", unit: "×" },
    {
      label: "Thales' Semicircle",
      value: calc.isThales ? "90° Right" : "General Arc",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setArcHalfDeg(55);
        setApexShiftDeg(20);
      }}
      stageToolbarExtra={
        <button
          type="button"
          onClick={() => setArcHalfDeg(90)}
          className="px-3 py-2 text-xs font-medium rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
        >
          Thales 180° Diameter
        </button>
      }
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Circle theorem showing central angle equals twice inscribed angle"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Central ∠AOB = {calc.centralAngle}° · Inscribed ∠APB = {calc.inscribedAngle}° (Always
              ½ Central!)
            </text>

            {/* Circle */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="rgba(56, 189, 248, 0.06)"
              stroke="#64748B"
              strokeWidth="2"
            />

            {/* Chord AB */}
            <line
              x1={calc.ax}
              y1={calc.ay}
              x2={calc.bx}
              y2={calc.by}
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Central Angle Lines OA, OB */}
            <line x1={cx} y1={cy} x2={calc.ax} y2={calc.ay} stroke="#F59E0B" strokeWidth="2.2" />
            <line x1={cx} y1={cy} x2={calc.bx} y2={calc.by} stroke="#F59E0B" strokeWidth="2.2" />

            {/* Inscribed Angle Lines PA, PB */}
            <line
              x1={calc.px}
              y1={calc.py}
              x2={calc.ax}
              y2={calc.ay}
              stroke="#38BDF8"
              strokeWidth="2.4"
            />
            <line
              x1={calc.px}
              y1={calc.py}
              x2={calc.bx}
              y2={calc.by}
              stroke="#38BDF8"
              strokeWidth="2.4"
            />

            {/* Vertices */}
            <circle cx={cx} cy={cy} r="4.5" fill="#F59E0B" />
            <text x={cx + 8} y={cy - 4} className="fill-amber-300 text-[10px] font-mono">
              O ({calc.centralAngle}°)
            </text>

            <circle cx={calc.px} cy={calc.py} r="5.5" fill="#10B981" />
            <text
              x={calc.px}
              y={calc.py - 10}
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono font-semibold"
            >
              P ({calc.inscribedAngle}°)
            </text>

            <circle cx={calc.ax} cy={calc.ay} r="4" fill="#E2E8F0" />
            <text
              x={calc.ax - 12}
              y={calc.ay + 12}
              className="fill-slate-300 text-[10px] font-mono"
            >
              A
            </text>

            <circle cx={calc.bx} cy={calc.by} r="4" fill="#E2E8F0" />
            <text x={calc.bx + 8} y={calc.by + 12} className="fill-slate-300 text-[10px] font-mono">
              B
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Invariance Across Circumference Position P
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              ∠APB = ½ ∠AOB = {calc.inscribedAngle}°
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)] text-xs font-mono">
            Even as you slide point P anywhere along the upper major arc (offset {apexShiftDeg}°),
            the inscribed angle stays fixed at {calc.inscribedAngle}°. Setting chord AB across the
            diameter (∠AOB = 180°) locks ∠APB = 90° (Thales&apos; Theorem).
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Half Central Arc Angle</span>
              <span className="font-mono text-[var(--foreground)]">
                {arcHalfDeg}° (Central {calc.centralAngle}°)
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={90}
              step={5}
              value={arcHalfDeg}
              onChange={(e) => setArcHalfDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Slide Point P Along Arc</span>
              <span className="font-mono text-[var(--foreground)]">{apexShiftDeg}°</span>
            </div>
            <input
              type="range"
              min={-55}
              max={55}
              step={5}
              value={apexShiftDeg}
              onChange={(e) => setApexShiftDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.isThales
          ? "Thales' Semicircle Right-Angle Theorem"
          : "Inscribed Angle Is Half Central Angle"
      }
      dynamicInsightBody={`Because central angle ∠AOB subtends ${calc.centralAngle}° at center O, inscribed angle ∠APB anywhere on the same major arc measures exactly ${calc.inscribedAngle}°.`}
      observationSummary={`Circle Theorem: Central=${calc.centralAngle} deg, Inscribed=${calc.inscribedAngle} deg (offset=${apexShiftDeg} deg)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
