import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DiffusionBrownianMotionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function DiffusionBrownianMotionSim({ onSaveObservation }: DiffusionBrownianMotionSimProps) {
  const topic = TOPIC_MAP["diffusion-brownian-motion"];
  const [tempC, setTempC] = useState(40);
  const [elapsedSec, setElapsedSec] = useState(6);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => (prev >= 20 ? 0 : Number((prev + 0.5).toFixed(1))));
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const calc = useMemo(() => {
    const tempK = tempC + 273;
    const relDiffRate = (tempK / 293) ** 1.5;
    const spreadRadius = Math.min(185, 18 + Math.sqrt(elapsedSec * relDiffRate) * 32);
    const mixedPct = Math.min(100, Math.round((spreadRadius / 185) * 100));
    const speedFactor = Math.sqrt(tempK / 293);
    return { tempK, relDiffRate, spreadRadius, mixedPct, speedFactor };
  }, [tempC, elapsedSec]);

  const particles = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => {
      const angle = (i * 137.5 * Math.PI) / 180;
      const frac = ((i % 7) + 1) / 7;
      const dist = frac * calc.spreadRadius;
      const jitterX = Math.sin(elapsedSec * 2.1 + i) * 6 * calc.speedFactor;
      const jitterY = Math.cos(elapsedSec * 1.7 + i * 2) * 6 * calc.speedFactor;
      return {
        x: Math.max(78, Math.min(482, 280 + dist * Math.cos(angle) + jitterX)),
        y: Math.max(58, Math.min(238, 148 + dist * 0.45 * Math.sin(angle) + jitterY)),
      };
    });
  }, [calc.spreadRadius, calc.speedFactor, elapsedSec]);

  const metrics: MetricSnapshot[] = [
    { label: "Water Temp", value: `${tempC} °C`, unit: `${calc.tempK} K` },
    { label: "Elapsed Time", value: `${elapsedSec.toFixed(1)}`, unit: "s" },
    { label: "Diffusion Speed", value: `${calc.relDiffRate.toFixed(2)}×`, unit: "vs 20°C" },
    { label: "Dye Spread", value: `${calc.mixedPct}%`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setElapsedSec((s) => (s >= 20 ? 0 : Number((s + 1).toFixed(1))))}
      onReset={() => {
        setIsPlaying(false);
        setTempC(40);
        setElapsedSec(6);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Dye diffusion and Brownian particle collisions in water"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Beaker Diffusion at {tempC}°C · Uniformity: {calc.mixedPct}% · KE_avg ∝ {calc.tempK} K
            </text>

            {/* Water Beaker */}
            <rect
              x="65"
              y="45"
              width="430"
              height="205"
              rx="10"
              fill="#0F2942"
              stroke="#64748B"
              strokeWidth="2.5"
            />
            <ellipse
              cx="280"
              cy="148"
              rx={calc.spreadRadius}
              ry={calc.spreadRadius * 0.45}
              fill="#A855F7"
              fillOpacity="0.22"
            />

            {/* Dye Molecules undergoing Brownian Motion */}
            {particles.map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="#C084FC" />
            ))}

            <text
              x="280"
              y="268"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Purple solute diffuses from center drop outward via random water collisions
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Thermal Mixing Progress
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.mixedPct}% dispersed
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all"
              style={{ width: `${calc.mixedPct}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Water Temperature (T)</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={5}
              max={90}
              step={5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Time Since Dye Drop (t)</span>
              <span className="font-mono text-[var(--foreground)]">{elapsedSec.toFixed(1)} s</span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={elapsedSec}
              onChange={(e) => setElapsedSec(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Thermal Motion at ${tempC} °C`}
      dynamicInsightBody={`At ${tempC} °C (${calc.tempK} K), invisible water molecules collide ${calc.relDiffRate.toFixed(2)}× more vigorously than at room temperature (20 °C), spreading the dye to ${calc.mixedPct}% uniformity in ${elapsedSec.toFixed(1)} s.`}
      observationSummary={`Diffusion Lab: T=${tempC}°C, t=${elapsedSec.toFixed(1)}s, spread=${calc.mixedPct}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
