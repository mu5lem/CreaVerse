import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LacOperonSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function LacOperonSim({ onSaveObservation }: LacOperonSimProps) {
  const topic = TOPIC_MAP["lac-operon"];
  const [lactosePresent, setLactosePresent] = useState(true);
  const [glucosePresent, setGlucosePresent] = useState(false);

  // LacI repressor is bound when lactose is absent
  const repressorBound = !lactosePresent;
  // CAP-cAMP activator is bound when glucose is absent
  const capBound = !glucosePresent;

  // Transcription expression level %
  const expressionPct = repressorBound ? 2 : capBound ? 100 : 18;
  const campLevel = glucosePresent ? "Low" : "High";
  const stateLabel = repressorBound
    ? "OFF (Repressor Bound)"
    : capBound
      ? "MAX ON (Induced + Activated)"
      : "BASAL LEAK (Glucose Preferred)";

  const scenarios = [
    { label: "−Lac / +Glu", pct: 2, active: !lactosePresent && glucosePresent },
    { label: "−Lac / −Glu", pct: 2, active: !lactosePresent && !glucosePresent },
    { label: "+Lac / +Glu", pct: 18, active: lactosePresent && glucosePresent },
    { label: "+Lac / −Glu", pct: 100, active: lactosePresent && !glucosePresent },
  ];

  const metrics: MetricSnapshot[] = [
    { label: "lacZYA Transcription", value: `${expressionPct}%`, unit: undefined },
    { label: "LacI Repressor", value: repressorBound ? "Bound to O" : "Released", unit: undefined },
    { label: "CAP–cAMP Activator", value: capBound ? "Bound (High)" : "Unbound", unit: undefined },
    { label: "cAMP Signal", value: campLevel, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLactosePresent(true);
        setGlucosePresent(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Lac operon regulatory diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              E. coli lac Operon · State: {stateLabel} ({expressionPct}%)
            </text>

            {/* DNA Backbone */}
            <line
              x1="26"
              y1="158"
              x2="534"
              y2="158"
              stroke="#64748B"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Operon Regions */}
            <rect x="34" y="142" width="52" height="32" rx="6" fill="#475569" />
            <text x="60" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              lacI
            </text>

            <rect x="116" y="142" width="60" height="32" rx="6" fill="#0284C7" />
            <text x="146" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              CAP
            </text>

            <rect x="182" y="142" width="68" height="32" rx="6" fill="#2563EB" />
            <text x="216" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              Promoter
            </text>

            <rect x="256" y="142" width="68" height="32" rx="6" fill="#D97706" />
            <text x="290" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              Operator
            </text>

            <rect
              x="336"
              y="142"
              width="60"
              height="32"
              rx="6"
              fill={expressionPct > 10 ? "#059669" : "#334155"}
            />
            <text x="366" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              lacZ
            </text>

            <rect
              x="402"
              y="142"
              width="60"
              height="32"
              rx="6"
              fill={expressionPct > 10 ? "#059669" : "#334155"}
            />
            <text x="432" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              lacY
            </text>

            <rect
              x="468"
              y="142"
              width="58"
              height="32"
              rx="6"
              fill={expressionPct > 10 ? "#059669" : "#334155"}
            />
            <text x="497" y="162" textAnchor="middle" className="fill-white text-[11px] font-mono">
              lacA
            </text>

            {/* CAP Activator Complex */}
            {capBound && (
              <g transform="translate(146, 118)">
                <rect
                  x="-24"
                  y="-14"
                  width="48"
                  height="24"
                  rx="10"
                  fill="#38BDF8"
                  stroke="#E0F2FE"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  className="fill-slate-950 text-[10px] font-bold font-mono"
                >
                  CAP-cAMP
                </text>
              </g>
            )}

            {/* RNA Polymerase */}
            <ellipse
              cx={repressorBound ? 216 : 230}
              cy={120}
              rx="34"
              ry="18"
              fill={expressionPct === 100 ? "#10B981" : "#64748B"}
              fillOpacity="0.85"
              stroke="#F8FAFC"
              strokeWidth="1.5"
            />
            <text
              x={repressorBound ? 216 : 230}
              y={124}
              textAnchor="middle"
              className="fill-white text-[10px] font-bold font-mono"
            >
              RNA Pol
            </text>

            {/* LacI Repressor */}
            {repressorBound ? (
              <g transform="translate(290, 122)">
                <rect
                  x="-26"
                  y="-14"
                  width="52"
                  height="26"
                  rx="8"
                  fill="#EF4444"
                  stroke="#FECACA"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold font-mono"
                >
                  Repressor
                </text>
              </g>
            ) : (
              <g transform="translate(290, 62)">
                <rect
                  x="-42"
                  y="-14"
                  width="84"
                  height="24"
                  rx="8"
                  fill="#7F1D1D"
                  stroke="#F59E0B"
                  strokeWidth="1.4"
                />
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  className="fill-amber-200 text-[10px] font-mono"
                >
                  LacI+Allolactose
                </text>
              </g>
            )}

            {/* mRNA output beam */}
            {expressionPct > 10 && (
              <g>
                <path
                  d="M 336 205 Q 380 192 424 205 T 518 205"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth={expressionPct === 100 ? 4 : 2}
                  strokeDasharray={expressionPct === 100 ? "none" : "5 4"}
                />
                <text
                  x="430"
                  y="232"
                  textAnchor="middle"
                  className="fill-emerald-300 text-[11px] font-mono"
                >
                  {expressionPct === 100
                    ? "Strong mRNA → β-Galactosidase & Permease"
                    : "Weak Basal mRNA"}
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Four-State Combinatorial Transcription Logic
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Output: {expressionPct}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Lac operon truth table bar chart"
          >
            {scenarios.map((sc, idx) => {
              const bx = 48 + idx * 135;
              const bh = Math.max(6, (sc.pct / 100) * 80);
              return (
                <g key={sc.label}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="82"
                    height={bh}
                    rx="6"
                    fill={sc.active ? "#F97316" : "#10B981"}
                    fillOpacity={sc.active ? 1 : 0.35}
                  />
                  <text
                    x={bx + 41}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {sc.label}
                  </text>
                  <text
                    x={bx + 41}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {sc.pct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Lactose Present (Allolactose Inducer)
            </span>
            <input
              type="checkbox"
              checked={lactosePresent}
              onChange={(e) => setLactosePresent(e.target.checked)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Glucose Present (Preferred Sugar)
            </span>
            <input
              type="checkbox"
              checked={glucosePresent}
              onChange={(e) => setGlucosePresent(e.target.checked)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={stateLabel}
      dynamicInsightBody={
        repressorBound
          ? "Without lactose, the active LacI repressor physically blocks RNA polymerase at the operator (2% expression), conserving cell energy."
          : capBound
            ? "Lactose removes the repressor AND scarce glucose elevates cAMP to bind CAP, recruiting RNA polymerase for full 100% transcription."
            : "Lactose removes the repressor, but high glucose suppresses cAMP-CAP activation, limiting transcription to a weak 18% basal level."
      }
      observationSummary={`Lactose=${lactosePresent}, Glucose=${glucosePresent} -> Expression=${expressionPct}% (${stateLabel})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
