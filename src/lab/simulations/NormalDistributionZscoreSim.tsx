import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface NormalDistributionZscoreSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// Rational approximation for normal CDF Phi(z)
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp((-z * z) / 2);
  const p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z >= 0 ? 1 - p : p;
}

export function NormalDistributionZscoreSim({
  onSaveObservation,
}: NormalDistributionZscoreSimProps) {
  const topic = TOPIC_MAP["normal-distribution-zscore"];
  const [meanMu, setMeanMu] = useState(70);
  const [stdSigma, setStdSigma] = useState(10);
  const [scoreX, setScoreX] = useState(82);

  const calc = useMemo(() => {
    const z = (scoreX - meanMu) / stdSigma;
    const cdf = normalCdf(z) * 100;
    return { z, cdf };
  }, [meanMu, scoreX, stdSigma]);

  const metrics: MetricSnapshot[] = [
    { label: "Z-Score", value: `${calc.z >= 0 ? "+" : ""}${calc.z.toFixed(2)}`, unit: "σ" },
    { label: "Percentile P(X ≤ x)", value: calc.cdf.toFixed(1), unit: "%" },
    { label: "Mean (μ)", value: `${meanMu}`, unit: "pts" },
    { label: "Std Dev (σ)", value: `${stdSigma}`, unit: "pts" },
  ];

  // Plot z in [-3.5, 3.5]
  const toX = (z: number) => 280 + z * 62;
  const bellY = (z: number) => 228 - Math.exp(-0.5 * z * z) * 168;

  const clampedZ = Math.max(-3.4, Math.min(3.4, calc.z));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMeanMu(70);
        setStdSigma(10);
        setScoreX(82);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Gaussian normal distribution curve with Z-score shaded percentile area"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Gaussian N({meanMu}, {stdSigma}²) · Score x = {scoreX} → z = {calc.z.toFixed(2)} (
              {calc.cdf.toFixed(1)}th percentile)
            </text>

            {/* Shaded Cumulative Area up to z */}
            <path
              d={
                `M ${toX(-3.4).toFixed(1)} 228 ` +
                Array.from({ length: 48 })
                  .map((_, i) => {
                    const zv = -3.4 + (i / 47) * (clampedZ - -3.4);
                    return `L ${toX(zv).toFixed(1)} ${bellY(zv).toFixed(1)}`;
                  })
                  .join(" ") +
                ` L ${toX(clampedZ).toFixed(1)} 228 Z`
              }
              fill="rgba(56, 189, 248, 0.28)"
            />

            {/* Bell Curve */}
            <path
              d={Array.from({ length: 70 })
                .map((_, i) => {
                  const zv = -3.5 + (i / 69) * 7.0;
                  return `${i === 0 ? "M" : "L"} ${toX(zv).toFixed(1)} ${bellY(zv).toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
            />

            {/* Sigma Grid Markers */}
            {[-3, -2, -1, 0, 1, 2, 3].map((sig) => (
              <g key={sig}>
                <line
                  x1={toX(sig)}
                  y1="54"
                  x2={toX(sig)}
                  y2="232"
                  stroke="#334155"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={toX(sig)}
                  y="246"
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px] font-mono"
                >
                  {sig === 0 ? `μ=${meanMu}` : `${sig > 0 ? "+" : ""}${sig}σ`}
                </text>
                <text
                  x={toX(sig)}
                  y="259"
                  textAnchor="middle"
                  className="fill-slate-500 text-[8.5px] font-mono"
                >
                  ({meanMu + sig * stdSigma})
                </text>
              </g>
            ))}

            {/* Active Z-score Marker */}
            <line
              x1={toX(clampedZ)}
              y1={bellY(clampedZ)}
              x2={toX(clampedZ)}
              y2="228"
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            <circle cx={toX(clampedZ)} cy={bellY(clampedZ)} r="5" fill="#F59E0B" />
            <text
              x={toX(clampedZ)}
              y={bellY(clampedZ) - 10}
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono font-semibold"
            >
              z = {calc.z.toFixed(2)}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Empirical 68–95–99.7 Rule Intervals
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              μ = {meanMu}, σ = {stdSigma}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">68.3% (±1σ)</div>
              <div className="font-semibold text-[var(--foreground)]">
                [{meanMu - stdSigma}, {meanMu + stdSigma}]
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">95.4% (±2σ)</div>
              <div className="font-semibold text-[var(--foreground)]">
                [{meanMu - 2 * stdSigma}, {meanMu + 2 * stdSigma}]
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">99.7% (±3σ)</div>
              <div className="font-semibold text-[var(--foreground)]">
                [{meanMu - 3 * stdSigma}, {meanMu + 3 * stdSigma}]
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Raw Score (x)</span>
              <span className="font-mono text-[var(--foreground)]">{scoreX} pts</span>
            </div>
            <input
              type="range"
              min={30}
              max={110}
              step={1}
              value={scoreX}
              onChange={(e) => setScoreX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Population Mean (μ)</span>
              <span className="font-mono text-[var(--foreground)]">{meanMu} pts</span>
            </div>
            <input
              type="range"
              min={50}
              max={85}
              step={1}
              value={meanMu}
              onChange={(e) => setMeanMu(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Standard Deviation (σ)</span>
              <span className="font-mono text-[var(--foreground)]">{stdSigma} pts</span>
            </div>
            <input
              type="range"
              min={5}
              max={20}
              step={1}
              value={stdSigma}
              onChange={(e) => setStdSigma(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Z-Score = ${calc.z >= 0 ? "+" : ""}${calc.z.toFixed(2)} Standard Deviations`}
      dynamicInsightBody={`A score of ${scoreX} sits ${Math.abs(calc.z).toFixed(2)} standard deviations ${calc.z >= 0 ? "above" : "below"} the mean ${meanMu}, outperforming ${calc.cdf.toFixed(1)}% of the distribution.`}
      observationSummary={`Normal: mu=${meanMu}, sigma=${stdSigma}, x=${scoreX} -> z=${calc.z.toFixed(2)}, pct=${calc.cdf.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
