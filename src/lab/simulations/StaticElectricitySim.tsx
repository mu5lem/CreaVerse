import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface StaticElectricitySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function StaticElectricitySim({ onSaveObservation }: StaticElectricitySimProps) {
  const topic = TOPIC_MAP["static-electricity"];
  const [rodMaterial, setRodMaterial] = useState<"ebonite" | "glass">("ebonite");
  const [rubStrokes, setRubStrokes] = useState(6);
  const [rodDistanceCm, setRodDistanceCm] = useState(5.0);

  // Ebonite rubbed with wool gains electrons (-); Glass rubbed with silk loses electrons (+)
  const rodChargeUc = useMemo(() => {
    const sign = rodMaterial === "ebonite" ? -1 : 1;
    return sign * rubStrokes * 1.5;
  }, [rodMaterial, rubStrokes]);

  const proximityFactor = Math.max(0.18, 1 - (rodDistanceCm - 2) / 10);
  const leafAngleDeg = Number((Math.abs(rodChargeUc) * proximityFactor * 3.8).toFixed(1));
  const clampedAngle = Math.min(58, leafAngleDeg);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let s = 0; s <= 12; s += 1) {
      const ang = Math.min(58, s * 1.5 * proximityFactor * 3.8);
      const x = 44 + (s / 12) * 530;
      const y = 132 - (ang / 60) * 106;
      pts.push(`${s === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [proximityFactor]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Rod Net Charge",
      value: `${rodChargeUc > 0 ? "+" : ""}${rodChargeUc.toFixed(1)}`,
      unit: "μC",
    },
    { label: "Leaf Divergence", value: clampedAngle.toFixed(1), unit: "°" },
    { label: "Transferred Carrier", value: "Electrons (e⁻)", unit: undefined },
    { label: "Rod-Cap Gap", value: rodDistanceCm.toFixed(1), unit: "cm" },
  ];

  const leafPolarity = rodChargeUc === 0 ? "0" : rodChargeUc < 0 ? "−" : "+";
  const capPolarity = rodChargeUc === 0 ? "0" : rodChargeUc < 0 ? "+" : "−";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRodMaterial("ebonite");
        setRubStrokes(6);
        setRodDistanceCm(5.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Gold-leaf electroscope static charge induction"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {rodMaterial === "ebonite" ? "Ebonite + Wool (− Rod)" : "Glass + Silk (+ Rod)"} ·
              Strokes: {rubStrokes} · Leaf Angle: {clampedAngle.toFixed(1)}°
            </text>

            {/* Charged Rod */}
            <g transform={`translate(${185 - (rodDistanceCm - 2) * 10}, 56)`}>
              <rect
                x="-110"
                y="0"
                width="135"
                height="24"
                rx="10"
                fill={rodMaterial === "ebonite" ? "#334155" : "#0EA5E9"}
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              {rubStrokes > 0 &&
                Array.from({ length: Math.min(6, Math.ceil(rubStrokes / 2)) }).map((_, i) => (
                  <text
                    key={i}
                    x={-94 + i * 20}
                    y="16"
                    className="fill-amber-300 text-[12px] font-bold font-mono"
                  >
                    {rodMaterial === "ebonite" ? "−" : "+"}
                  </text>
                ))}
            </g>

            {/* Electroscope Glass Jar & Metal Cap */}
            <rect
              x="245"
              y="114"
              width="160"
              height="146"
              rx="18"
              fill="rgba(148, 163, 184, 0.08)"
              stroke="#64748B"
              strokeWidth="2"
            />
            <ellipse
              cx="325"
              cy="90"
              rx="44"
              ry="11"
              fill="#CBD5E1"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line x1="325" y1="101" x2="325" y2="165" stroke="#CBD5E1" strokeWidth="5" />

            {/* Induced charges on cap */}
            {rubStrokes > 0 && (
              <text
                x="325"
                y="94"
                textAnchor="middle"
                className="fill-slate-900 text-[11px] font-bold font-mono"
              >
                {capPolarity} {capPolarity} {capPolarity}
              </text>
            )}

            {/* Diverging Gold Leaves */}
            <g transform="translate(325, 165)">
              <line
                x1="0"
                y1="0"
                x2={-Math.sin((clampedAngle * Math.PI) / 180) * 62}
                y2={Math.cos((clampedAngle * Math.PI) / 180) * 62}
                stroke="#FACC15"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="0"
                x2={Math.sin((clampedAngle * Math.PI) / 180) * 62}
                y2={Math.cos((clampedAngle * Math.PI) / 180) * 62}
                stroke="#FACC15"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {rubStrokes > 0 && (
                <>
                  <text
                    x={-Math.sin((clampedAngle * Math.PI) / 180) * 44 - 12}
                    y={Math.cos((clampedAngle * Math.PI) / 180) * 44}
                    className="fill-amber-300 text-[12px] font-bold font-mono"
                  >
                    {leafPolarity}
                  </text>
                  <text
                    x={Math.sin((clampedAngle * Math.PI) / 180) * 44 + 6}
                    y={Math.cos((clampedAngle * Math.PI) / 180) * 44}
                    className="fill-amber-300 text-[12px] font-bold font-mono"
                  >
                    {leafPolarity}
                  </text>
                </>
              )}
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Gold-Leaf Deflection Angle vs. Friction Rubbing Strokes
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              θ = {clampedAngle.toFixed(1)}°
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Electroscope deflection curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <circle
              cx={44 + (rubStrokes / 12) * 530}
              cy={132 - (clampedAngle / 60) * 106}
              r="5.5"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 Strokes
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              12 Strokes
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Rod & Cloth Pair
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "ebonite", label: "Ebonite / Wool (−)" },
                  { id: "glass", label: "Glass / Silk (+)" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRodMaterial(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    rodMaterial === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Friction Strokes</span>
              <span className="font-mono text-[var(--foreground)]">{rubStrokes} strokes</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={1}
              value={rubStrokes}
              onChange={(e) => setRubStrokes(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Rod Distance from Cap</span>
              <span className="font-mono text-[var(--foreground)]">
                {rodDistanceCm.toFixed(1)} cm
              </span>
            </div>
            <input
              type="range"
              min={2.0}
              max={10.0}
              step={0.5}
              value={rodDistanceCm}
              onChange={(e) => setRodDistanceCm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        rubStrokes === 0
          ? "Neutral Uncharged Electroscope"
          : "Electrostatic Induction & Leaf Repulsion"
      }
      dynamicInsightBody={
        rubStrokes === 0
          ? "With zero friction strokes, electrons remain balanced across rod and electroscope so both gold leaves hang vertically at 0°."
          : rodMaterial === "ebonite"
            ? `The negatively charged ebonite rod repels free electrons down into both gold leaves, making them equally negative so they spread by ${clampedAngle.toFixed(1)}°.`
            : `The positively charged glass rod attracts free electrons up to the metal cap, leaving both gold leaves positively charged and repelling at ${clampedAngle.toFixed(1)}°.`
      }
      observationSummary={`${rodMaterial}, strokes=${rubStrokes}, d=${rodDistanceCm}cm -> angle=${clampedAngle.toFixed(1)}deg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
