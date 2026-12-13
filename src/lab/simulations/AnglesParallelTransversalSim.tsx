import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface AnglesParallelTransversalSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function AnglesParallelTransversalSim({
  onSaveObservation,
}: AnglesParallelTransversalSimProps) {
  const topic = TOPIC_MAP["angles-parallel-transversal"];
  const [angleDeg, setAngleDeg] = useState(58);
  const [highlightPair, setHighlightPair] = useState<"corresponding" | "alternate" | "cointerior">(
    "corresponding",
  );

  const calc = useMemo(() => {
    const acute = angleDeg;
    const obtuse = 180 - angleDeg;
    return { acute, obtuse };
  }, [angleDeg]);

  const metrics: MetricSnapshot[] = [
    { label: "Acute Angle (α)", value: `${calc.acute}`, unit: "°" },
    { label: "Obtuse Supplement (β)", value: `${calc.obtuse}`, unit: "°" },
    {
      label: "Pair Sum",
      value: highlightPair === "cointerior" ? "180" : `${calc.acute * 2}`,
      unit: "°",
    },
    {
      label: "Active Rule",
      value:
        highlightPair === "corresponding"
          ? "Equal"
          : highlightPair === "alternate"
            ? "Z-Equal"
            : "Sum 180°",
      unit: undefined,
    },
  ];

  const rad = (angleDeg * Math.PI) / 180;
  // Upper line y=95, lower line y=190. Transversal passes center (280, 142.5)
  const dx = 120 / Math.tan(rad);
  const topX = 280 + dx;
  const botX = 280 - dx;
  const upperIntX = 280 + 47.5 / Math.tan(rad);
  const lowerIntX = 280 - 47.5 / Math.tan(rad);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAngleDeg(58);
        setHighlightPair("corresponding");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Parallel lines cut by a transversal line with angle arcs"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Parallel Lines L₁ ∥ L₂ · α = {calc.acute}° · β = {calc.obtuse}° · α + β = 180°
            </text>

            {/* Parallel Lines */}
            <line x1="60" y1="95" x2="500" y2="95" stroke="#38BDF8" strokeWidth="2.5" />
            <line x1="60" y1="190" x2="500" y2="190" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="72" y="86" className="fill-sky-300 text-[10px] font-mono">
              L₁
            </text>
            <text x="72" y="181" className="fill-sky-300 text-[10px] font-mono">
              L₂
            </text>

            {/* Transversal Line */}
            <line x1={botX} y1="262" x2={topX} y2="23" stroke="#E2E8F0" strokeWidth="2.4" />

            {/* Highlighted Angle Markers at Intersections */}
            <circle
              cx={upperIntX}
              cy="95"
              r="22"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <circle
              cx={lowerIntX}
              cy="190"
              r="22"
              fill="none"
              stroke={highlightPair === "cointerior" ? "#10B981" : "#F59E0B"}
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />

            {/* Upper Top-Right Acute Label */}
            <text
              x={upperIntX + 26}
              y="86"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              {highlightPair === "corresponding" ? `α = ${calc.acute}°` : ""}
            </text>
            {/* Upper Bottom-Left Acute Label (for alternate) or Upper Bottom-Right Obtuse (cointerior) */}
            <text
              x={upperIntX - 42}
              y="114"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              {highlightPair === "alternate" ? `α = ${calc.acute}°` : ""}
            </text>
            <text
              x={upperIntX + 18}
              y="114"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              {highlightPair === "cointerior" ? `β = ${calc.obtuse}°` : ""}
            </text>

            {/* Lower Intersection Pair Label */}
            <text
              x={lowerIntX + 26}
              y="181"
              className={`text-[11px] font-mono font-semibold ${highlightPair === "cointerior" ? "fill-emerald-300" : "fill-amber-300"}`}
            >
              {`α = ${calc.acute}°`}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              All Eight Transversal Angles Grouped by Congruence
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">α + β = 180°</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                4 Congruent Acute Angles
              </div>
              <div className="text-base font-semibold text-amber-600 dark:text-amber-400">
                {calc.acute}° each
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                4 Congruent Obtuse Angles
              </div>
              <div className="text-base font-semibold text-sky-600 dark:text-sky-400">
                {calc.obtuse}° each
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Angle Theorem Mode
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "corresponding", label: "Corresponding" },
                  { id: "alternate", label: "Alternate (Z)" },
                  { id: "cointerior", label: "Co-Interior" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setHighlightPair(p.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    highlightPair === p.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Transversal Tilt Angle (α)
              </span>
              <span className="font-mono text-[var(--foreground)]">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={25}
              max={85}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        highlightPair === "corresponding"
          ? "Corresponding (F-Pattern) Angles Are Equal"
          : highlightPair === "alternate"
            ? "Alternate Interior (Z-Pattern) Angles Are Equal"
            : "Co-Interior (C-Pattern) Angles Sum to 180°"
      }
      dynamicInsightBody={
        highlightPair === "cointerior"
          ? `On the same side between parallel lines, obtuse angle β (${calc.obtuse}°) and acute angle α (${calc.acute}°) always add to 180°.`
          : `Both highlighted positions share identical tilt relative to the parallel lines, locking both angles at ${calc.acute}°.`
      }
      observationSummary={`Parallel Transversal (${highlightPair}): alpha=${calc.acute} deg, beta=${calc.obtuse} deg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
