import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HumanEyeDefectsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HumanEyeDefectsSim({ onSaveObservation }: HumanEyeDefectsSimProps) {
  const topic = TOPIC_MAP["human-eye-defects"];
  const [condition, setCondition] = useState<"normal" | "myopia" | "hypermetropia">("myopia");
  const [correctiveLensOn, setCorrectiveLensOn] = useState(true);

  const eyeCenterX = 360;
  const eyeCenterY = 148;
  const retinaX = 435;
  const lensX = 296;

  // Focal X inside or behind eyeball
  const focalX = correctiveLensOn
    ? retinaX
    : condition === "myopia"
      ? 392
      : condition === "hypermetropia"
        ? 475
        : retinaX;

  const powerD =
    condition === "myopia"
      ? "-2.50 D (Concave)"
      : condition === "hypermetropia"
        ? "+2.25 D (Convex)"
        : "0.00 D (None)";

  const focusStatus =
    focalX === retinaX
      ? "Sharp Image on Retina"
      : focalX < retinaX
        ? "Focuses In Front of Retina"
        : "Focuses Behind Retina";

  const metrics: MetricSnapshot[] = [
    {
      label: "Eye Condition",
      value:
        condition === "normal" ? "Emmetropia" : condition === "myopia" ? "Myopia" : "Hypermetropia",
      unit: undefined,
    },
    {
      label: "Spectacle Lens",
      value: correctiveLensOn && condition !== "normal" ? powerD.split(" ")[0] : "Off",
      unit: undefined,
    },
    {
      label: "Focal Plane",
      value: focusStatus.split(" ")[0] + " " + focusStatus.split(" ")[1],
      unit: undefined,
    },
    {
      label: "Lens Type",
      value:
        condition === "myopia"
          ? "Diverging"
          : condition === "hypermetropia"
            ? "Converging"
            : "None",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCondition("myopia");
        setCorrectiveLensOn(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Human eyeball refraction and corrective spectacle lenses"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {condition === "normal"
                ? "Normal Vision"
                : condition === "myopia"
                  ? "Myopia (Short-Sighted)"
                  : "Hypermetropia (Long-Sighted)"}{" "}
              · {focusStatus}
            </text>

            {/* Eyeball sphere */}
            <circle
              cx={eyeCenterX}
              cy={eyeCenterY}
              r="76"
              fill="rgba(148, 163, 184, 0.08)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {/* Retina highlight arc */}
            <path
              d={`M ${retinaX - 6} 88 A 76 76 0 0 1 ${retinaX - 6} 208`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="4"
            />
            <text x={retinaX + 14} y="152" className="fill-amber-300 text-[10px] font-mono">
              Retina
            </text>

            {/* Crystalline Eye Lens */}
            <ellipse
              cx={lensX}
              cy={eyeCenterY}
              rx="9"
              ry="32"
              fill="rgba(56, 189, 248, 0.45)"
              stroke="#38BDF8"
              strokeWidth="1.8"
            />

            {/* Corrective Spectacle Lens */}
            {correctiveLensOn && condition !== "normal" && (
              <g transform="translate(226, 148)">
                {condition === "myopia" ? (
                  <path
                    d="M -8 -36 Q 0 0 -8 36 L 8 36 Q 0 0 8 -36 Z"
                    fill="rgba(16, 185, 129, 0.35)"
                    stroke="#34D399"
                    strokeWidth="1.8"
                  />
                ) : (
                  <ellipse
                    rx="8"
                    ry="36"
                    fill="rgba(16, 185, 129, 0.35)"
                    stroke="#34D399"
                    strokeWidth="1.8"
                  />
                )}
                <text
                  x="0"
                  y="-44"
                  textAnchor="middle"
                  className="fill-emerald-300 text-[10px] font-mono"
                >
                  {condition === "myopia" ? "Concave" : "Convex"}
                </text>
              </g>
            )}

            {/* Top & Bottom Light Rays */}
            {[-26, 26].map((dy, i) => {
              const afterSpecY =
                correctiveLensOn && condition === "myopia"
                  ? eyeCenterY + dy * 1.18
                  : correctiveLensOn && condition === "hypermetropia"
                    ? eyeCenterY + dy * 0.82
                    : eyeCenterY + dy;
              return (
                <g key={i} stroke="#FACC15" strokeWidth="2.2" fill="none">
                  <line
                    x1="40"
                    y1={eyeCenterY + dy}
                    x2={correctiveLensOn && condition !== "normal" ? 226 : lensX}
                    y2={eyeCenterY + dy}
                  />
                  {correctiveLensOn && condition !== "normal" && (
                    <line x1="226" y1={eyeCenterY + dy} x2={lensX} y2={afterSpecY} />
                  )}
                  <line x1={lensX} y1={afterSpecY} x2={focalX} y2={eyeCenterY} />
                </g>
              );
            })}

            <circle
              cx={focalX}
              cy={eyeCenterY}
              r="4.5"
              fill={focalX === retinaX ? "#10B981" : "#F43F5E"}
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Corrective Spectacle Power & Optical Path Summary
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{focusStatus}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Defect Cause</div>
              <div className="font-semibold text-[var(--foreground)] mt-0.5">
                {condition === "myopia"
                  ? "Eyeball too long / high power"
                  : condition === "hypermetropia"
                    ? "Eyeball too short / weak lens"
                    : "Matched focal length"}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Prescription</div>
              <div className="font-semibold text-[var(--foreground)] mt-0.5">{powerD}</div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Retina Image</div>
              <div className="font-semibold text-[var(--foreground)] mt-0.5">
                {focalX === retinaX ? "Crisp Focus" : "Blurred"}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Vision Condition
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "normal", label: "Normal" },
                  { id: "myopia", label: "Myopia" },
                  { id: "hypermetropia", label: "Hypermetropia" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCondition(c.id)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    condition === c.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          {condition !== "normal" && (
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)] cursor-pointer">
              <span className="text-xs font-medium text-[var(--foreground)]">
                Apply Corrective Spectacle Lens
              </span>
              <input
                type="checkbox"
                checked={correctiveLensOn}
                onChange={(e) => setCorrectiveLensOn(e.target.checked)}
                className="w-4 h-4 accent-[var(--ember)]"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={focusStatus}
      dynamicInsightBody={
        condition === "normal"
          ? "Parallel distant light converges directly onto the retina without corrective eyewear."
          : condition === "myopia"
            ? correctiveLensOn
              ? "A diverging concave lens (−2.50 D) slightly spreads incoming rays before the cornea, pushing focus backward onto the retina."
              : "Without glasses, an overly curved eye lens brings distant rays to a premature focus in front of the retina."
            : correctiveLensOn
              ? "A converging convex lens (+2.25 D) begins bending rays inward early so the eye focuses cleanly onto the retina."
              : "Without glasses, weak eye refraction fails to converge rays fast enough, placing the focal point behind the retina."
      }
      observationSummary={`${condition}, lens=${correctiveLensOn ? "ON" : "OFF"} -> ${focusStatus}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
