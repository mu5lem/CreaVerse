import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GerminationTropismSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function GerminationTropismSim({ onSaveObservation }: GerminationTropismSimProps) {
  const topic = TOPIC_MAP["germination-tropism"];
  const [lightAngleDeg, setLightAngleDeg] = useState(35); // -60 (left) to +60 (right)
  const [moisturePct, setMoisturePct] = useState(75);
  const [growthDay, setGrowthDay] = useState(7);

  const growthFactor = useMemo(() => {
    if (moisturePct < 20) return 0.1;
    return Math.min(1, moisturePct / 75);
  }, [moisturePct]);

  const stemHeightPx = Math.round(growthDay * 11 * growthFactor);
  const rootDepthPx = Math.round(growthDay * 7.5 * growthFactor);
  const bendDeg = Math.round(lightAngleDeg * 0.85 * Math.min(1, growthDay / 6));

  const auxinCurve = useMemo(() => {
    const pts: string[] = [];
    for (let d = 0; d <= 10; d += 1) {
      const h = d * 1.4 * growthFactor;
      const x = 44 + (d / 10) * 530;
      const y = 132 - (h / 15) * 106;
      pts.push(`${d === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [growthFactor]);

  const tipX = 280 + Math.sin((bendDeg * Math.PI) / 180) * stemHeightPx;
  const tipY = 188 - Math.cos((bendDeg * Math.PI) / 180) * stemHeightPx;
  const sunX = 280 + Math.sin((lightAngleDeg * Math.PI) / 180) * 175;
  const sunY = 188 - Math.cos((lightAngleDeg * Math.PI) / 180) * 145;

  const metrics: MetricSnapshot[] = [
    { label: "Shoot Height", value: (growthDay * 1.4 * growthFactor).toFixed(1), unit: "cm" },
    { label: "Stem Bend Angle", value: `${bendDeg}°`, unit: undefined },
    {
      label: "Auxin Bias",
      value:
        lightAngleDeg === 0 ? "Balanced" : lightAngleDeg > 0 ? "Left (Shaded)" : "Right (Shaded)",
      unit: undefined,
    },
    { label: "Root Direction", value: "Down (+Gravitropism)", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLightAngleDeg(35);
        setMoisturePct(75);
        setGrowthDay(7);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Seed germination phototropism and gravitropism"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Day {growthDay} · Light Angle: {lightAngleDeg}° · Moisture: {moisturePct}%
            </text>

            {/* Lamp / Sunlight Source */}
            <circle cx={sunX} cy={sunY} r="18" fill="#FACC15" />
            <line
              x1={sunX}
              y1={sunY}
              x2={tipX}
              y2={tipY}
              stroke="rgba(250, 204, 21, 0.28)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Soil Horizon */}
            <rect x="40" y="188" width="480" height="78" rx="10" fill="#451A03" stroke="#78350F" />

            {/* Seed */}
            <ellipse
              cx="280"
              cy="192"
              rx="13"
              ry="8"
              fill="#D97706"
              stroke="#FDE68A"
              strokeWidth="1.2"
            />

            {/* Positive Gravitropism Roots */}
            {rootDepthPx > 4 && (
              <g stroke="#FDE68A" strokeWidth="2.4" fill="none" strokeLinecap="round">
                <path d={`M 280 198 Q 274 ${198 + rootDepthPx * 0.5} 280 ${198 + rootDepthPx}`} />
                <path
                  d={`M 278 ${198 + rootDepthPx * 0.4} L ${262} ${198 + rootDepthPx * 0.75}`}
                  strokeWidth="1.5"
                />
                <path
                  d={`M 281 ${198 + rootDepthPx * 0.5} L ${296} ${198 + rootDepthPx * 0.8}`}
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Phototropism Shoot */}
            {stemHeightPx > 4 && (
              <g>
                <path
                  d={`M 280 186 Q 280 ${186 - stemHeightPx * 0.55} ${tipX} ${tipY}`}
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <ellipse
                  cx={tipX - 9}
                  cy={tipY + 4}
                  rx="10"
                  ry="5"
                  transform={`rotate(-25 ${tipX - 9} ${tipY + 4})`}
                  fill="#4ADE80"
                />
                <ellipse
                  cx={tipX + 9}
                  cy={tipY + 4}
                  rx="10"
                  ry="5"
                  transform={`rotate(25 ${tipX + 9} ${tipY + 4})`}
                  fill="#4ADE80"
                />
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Seedling Shoot Growth Trajectory Across 10 Days
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {(growthDay * 1.4 * growthFactor).toFixed(1)} cm at Day {growthDay}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Seedling growth curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={auxinCurve} fill="none" stroke="#22C55E" strokeWidth="2.4" />
            <circle
              cx={44 + (growthDay / 10) * 530}
              cy={132 - ((growthDay * 1.4 * growthFactor) / 15) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Day 0
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Day 10
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Lamp Position Angle</span>
              <span className="font-mono text-[var(--foreground)]">{lightAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={-60}
              max={60}
              step={5}
              value={lightAngleDeg}
              onChange={(e) => setLightAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Soil Moisture</span>
              <span className="font-mono text-[var(--foreground)]">{moisturePct}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={moisturePct}
              onChange={(e) => setMoisturePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Growth Day</span>
              <span className="font-mono text-[var(--foreground)]">Day {growthDay}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={growthDay}
              onChange={(e) => setGrowthDay(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        moisturePct < 20 ? "Dormant Seed (Insufficient Moisture)" : "Auxin-Driven Phototropism"
      }
      dynamicInsightBody={
        moisturePct < 20
          ? "Without at least 20% soil moisture, enzymes inside the seed coat stay dormant and germination stalls."
          : `Auxin migrates to the shaded side of the stem, elongating those cells faster so the shoot bends ${bendDeg}° toward the light while roots anchor downward.`
      }
      observationSummary={`light=${lightAngleDeg}deg, moisture=${moisturePct}%, day=${growthDay} -> bend=${bendDeg}deg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
