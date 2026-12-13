import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HybridizationVseprSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type HybridMode = "sp3" | "sp2" | "sp";

const HYBRID_SPECS: Record<
  HybridMode,
  {
    label: string;
    example: string;
    geometry: string;
    angleDeg: number;
    sPct: number;
    sigmaCount: number;
    piCount: number;
    hybrids: number;
    unhybridizedP: number;
  }
> = {
  sp3: {
    label: "sp³",
    example: "CH₄ (Ethane / Methane)",
    geometry: "Tetrahedral",
    angleDeg: 109.5,
    sPct: 25,
    sigmaCount: 4,
    piCount: 0,
    hybrids: 4,
    unhybridizedP: 0,
  },
  sp2: {
    label: "sp²",
    example: "C₂H₄ (Ethene)",
    geometry: "Trigonal Planar",
    angleDeg: 120.0,
    sPct: 33.3,
    sigmaCount: 3,
    piCount: 1,
    hybrids: 3,
    unhybridizedP: 1,
  },
  sp: {
    label: "sp",
    example: "C₂H₂ (Ethyne)",
    geometry: "Linear",
    angleDeg: 180.0,
    sPct: 50,
    sigmaCount: 2,
    piCount: 2,
    hybrids: 2,
    unhybridizedP: 2,
  },
};

export function HybridizationVseprSim({ onSaveObservation }: HybridizationVseprSimProps) {
  const topic = TOPIC_MAP["hybridization-vsepr"];
  const [mode, setMode] = useState<HybridMode>("sp2");
  const spec = HYBRID_SPECS[mode];

  const metrics: MetricSnapshot[] = [
    { label: "Hybridization", value: spec.label, unit: spec.geometry },
    { label: "Bond Angle", value: spec.angleDeg.toFixed(1), unit: "°" },
    { label: "s-Character", value: spec.sPct.toFixed(1), unit: "%" },
    { label: "Carbon Bonds", value: `${spec.sigmaCount}σ + ${spec.piCount}π`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setMode("sp2")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label={`${spec.label} orbital mixing and geometry`}
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Carbon Hybridization: {spec.label} ({spec.example}) · {spec.sigmaCount} σ +{" "}
              {spec.piCount} π
            </text>

            {/* Left: Energy Mixing Diagram */}
            <g transform="translate(26, 48)">
              <text
                x="80"
                y="0"
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono"
              >
                Valence Energy Mixing
              </text>
              {/* Atomic 2p & 2s reference */}
              <text x="10" y="34" className="fill-slate-400 text-[10px] font-mono">
                2p
              </text>
              {[28, 52, 76].map((xPos, i) => (
                <line
                  key={i}
                  x1={xPos}
                  y1="30"
                  x2={xPos + 18}
                  y2="30"
                  stroke="#A78BFA"
                  strokeWidth="2.5"
                />
              ))}
              <text x="10" y="138" className="fill-slate-400 text-[10px] font-mono">
                2s
              </text>
              <line x1="28" y1="134" x2="46" y2="134" stroke="#38BDF8" strokeWidth="2.5" />

              <text x="72" y="90" className="fill-amber-400 text-[12px] font-mono">
                →
              </text>

              {/* Hybridized Levels */}
              {spec.unhybridizedP > 0 && (
                <>
                  <text x="102" y="34" className="fill-rose-300 text-[10px] font-mono">
                    {spec.unhybridizedP}×2p(π)
                  </text>
                  {Array.from({ length: spec.unhybridizedP }).map((_, i) => (
                    <line
                      key={i}
                      x1={154 + i * 24}
                      y1="30"
                      x2={172 + i * 24}
                      y2="30"
                      stroke="#FB7185"
                      strokeWidth="2.5"
                    />
                  ))}
                </>
              )}
              <text
                x="102"
                y={118 - spec.sPct * 0.6}
                className="fill-sky-300 text-[10px] font-mono"
              >
                {spec.hybrids}×{spec.label}
              </text>
              {Array.from({ length: spec.hybrids }).map((_, i) => (
                <line
                  key={i}
                  x1={142 + i * 22}
                  y1={114 - spec.sPct * 0.6}
                  x2={158 + i * 22}
                  y2={114 - spec.sPct * 0.6}
                  stroke="#38BDF8"
                  strokeWidth="2.8"
                />
              ))}
            </g>

            {/* Right: Hybrid Lobe + Unhybridized p Geometry */}
            <g transform="translate(405, 152)">
              <text
                x="0"
                y="-102"
                textAnchor="middle"
                className="fill-slate-300 text-[11px] font-mono"
              >
                {spec.geometry} ({spec.angleDeg}°)
              </text>

              {mode === "sp3" && (
                <>
                  {[
                    [0, -72],
                    [-64, 42],
                    [64, 42],
                    [16, 62],
                  ].map(([tx, ty], i) => (
                    <g key={i}>
                      <line
                        x1="0"
                        y1="0"
                        x2={tx}
                        y2={ty}
                        stroke="#38BDF8"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeOpacity="0.65"
                      />
                      <circle cx={tx} cy={ty} r="9" fill="#E2E8F0" />
                    </g>
                  ))}
                </>
              )}

              {mode === "sp2" && (
                <>
                  {/* Unhybridized p lobe perpendicular */}
                  <ellipse
                    cx="0"
                    cy="-42"
                    rx="13"
                    ry="34"
                    fill="rgba(251, 113, 133, 0.25)"
                    stroke="#FB7185"
                    strokeWidth="1.8"
                    strokeDasharray="3 2"
                  />
                  <ellipse
                    cx="0"
                    cy="42"
                    rx="13"
                    ry="34"
                    fill="rgba(251, 113, 133, 0.25)"
                    stroke="#FB7185"
                    strokeWidth="1.8"
                    strokeDasharray="3 2"
                  />
                  {[
                    [-72, -16],
                    [72, -16],
                    [0, 56],
                  ].map(([tx, ty], i) => (
                    <g key={i}>
                      <line
                        x1="0"
                        y1="0"
                        x2={tx}
                        y2={ty}
                        stroke="#38BDF8"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeOpacity="0.7"
                      />
                      <circle cx={tx} cy={ty} r="9" fill="#E2E8F0" />
                    </g>
                  ))}
                </>
              )}

              {mode === "sp" && (
                <>
                  {/* Two perpendicular unhybridized p orbitals */}
                  <ellipse
                    cx="0"
                    cy="-44"
                    rx="12"
                    ry="34"
                    fill="rgba(251, 113, 133, 0.25)"
                    stroke="#FB7185"
                    strokeWidth="1.8"
                    strokeDasharray="3 2"
                  />
                  <ellipse
                    cx="0"
                    cy="44"
                    rx="12"
                    ry="34"
                    fill="rgba(251, 113, 133, 0.25)"
                    stroke="#FB7185"
                    strokeWidth="1.8"
                    strokeDasharray="3 2"
                  />
                  <ellipse
                    cx="-26"
                    cy="-26"
                    rx="28"
                    ry="11"
                    transform="rotate(-45)"
                    fill="rgba(245, 158, 11, 0.2)"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                  {[
                    [-82, 0],
                    [82, 0],
                  ].map(([tx, ty], i) => (
                    <g key={i}>
                      <line
                        x1="0"
                        y1="0"
                        x2={tx}
                        y2={ty}
                        stroke="#38BDF8"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeOpacity="0.75"
                      />
                      <circle cx={tx} cy={ty} r="9" fill="#E2E8F0" />
                    </g>
                  ))}
                </>
              )}

              <circle r="16" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                className="fill-white text-[12px] font-bold font-mono"
              >
                C
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Percent s-Character vs. Hybrid Bond Angle
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {spec.label}: {spec.sPct.toFixed(1)}% s → {spec.angleDeg}°
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Hybridization s-character chart"
          >
            {(["sp3", "sp2", "sp"] as HybridMode[]).map((m, idx) => {
              const s = HYBRID_SPECS[m];
              const bx = 75 + idx * 170;
              const bh = (s.sPct / 55) * 80;
              const active = m === mode;
              return (
                <g key={m}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="95"
                    height={bh}
                    rx="6"
                    fill={active ? "#F97316" : "#38BDF8"}
                    fillOpacity={active ? 1 : 0.45}
                  />
                  <text
                    x={bx + 47}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {s.label} ({s.angleDeg}°)
                  </text>
                  <text
                    x={bx + 47}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {s.sPct}% s
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div>
          <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
            Carbon Hybridization State
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(["sp3", "sp2", "sp"] as HybridMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`py-2 px-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                  mode === m
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                    : "bg-[var(--parchment)] border-[var(--border)] text-[var(--foreground)]"
                }`}
              >
                {HYBRID_SPECS[m].label}
              </button>
            ))}
          </div>
        </div>
      }
      metrics={metrics}
      dynamicInsightTitle={`${spec.label} (${spec.geometry}, ${spec.angleDeg}°)`}
      dynamicInsightBody={`Mixing one 2s orbital with ${spec.hybrids - 1} 2p orbital${spec.hybrids - 1 > 1 ? "s" : ""} yields ${spec.hybrids} equivalent ${spec.label} σ-lobes (${spec.sPct}% s-character), leaving ${spec.unhybridizedP} unhybridized 2p orbital${spec.unhybridizedP === 1 ? "" : "s"} to form π bonds.`}
      observationSummary={`${spec.label}: ${spec.sigmaCount} sigma + ${spec.piCount} pi, angle=${spec.angleDeg}deg (${spec.sPct}% s)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
