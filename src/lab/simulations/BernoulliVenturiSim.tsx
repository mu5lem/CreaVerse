import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BernoulliVenturiSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function BernoulliVenturiSim({ onSaveObservation }: BernoulliVenturiSimProps) {
  const topic = TOPIC_MAP["bernoulli-venturi"];
  const [inletSpeed, setInletSpeed] = useState(2.0); // m/s
  const [throatRatio, setThroatRatio] = useState(0.5); // d2 / d1
  const [isPlaying, setIsPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPhase((p) => (p + 0.04) % 1);
    }, 30);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const calc = useMemo(() => {
    // Water rho = 1000 kg/m^3, inlet P1 = 120 kPa
    const rho = 1000;
    const p1Kpa = 120;
    const areaRatio = 1 / Math.pow(throatRatio, 2); // A1 / A2 = (d1/d2)^2
    const v2 = inletSpeed * areaRatio;
    const deltaPPa = 0.5 * rho * (v2 * v2 - inletSpeed * inletSpeed);
    const deltaPKpa = deltaPPa / 1000;
    const p2Kpa = Math.max(5, p1Kpa - deltaPKpa);
    return {
      v1: inletSpeed,
      v2,
      areaRatio,
      p1Kpa,
      p2Kpa,
      deltaPKpa,
    };
  }, [inletSpeed, throatRatio]);

  const metrics: MetricSnapshot[] = [
    { label: "Inlet Speed (v₁)", value: calc.v1.toFixed(2), unit: "m/s" },
    { label: "Throat Speed (v₂)", value: calc.v2.toFixed(2), unit: "m/s" },
    { label: "Pressure Drop (ΔP)", value: calc.deltaPKpa.toFixed(1), unit: "kPa" },
    { label: "Throat Pressure (P₂)", value: calc.p2Kpa.toFixed(1), unit: "kPa" },
  ];

  // Manometer column heights
  const h1Px = 88;
  const h2Px = Math.max(12, Math.min(88, (calc.p2Kpa / calc.p1Kpa) * h1Px));
  const throatHalfH = Math.max(16, 48 * throatRatio);

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setPhase((p) => (p + 0.08) % 1)}
      onReset={() => {
        setInletSpeed(2.0);
        setThroatRatio(0.5);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Venturi meter streamlines and manometer tubes"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Venturi Tube (Water ρ = 1000 kg/m³) · A₁/A₂ = {calc.areaRatio.toFixed(1)}× · ΔP ={" "}
              {calc.deltaPKpa.toFixed(1)} kPa
            </text>

            {/* Static Pressure Manometer Vertical Standpipes */}
            <rect
              x="115"
              y="42"
              width="18"
              height="106"
              rx="2"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <rect x="117" y={148 - h1Px} width="14" height={h1Px} fill="#38BDF8" opacity="0.85" />
            <text
              x="124"
              y="36"
              textAnchor="middle"
              className="fill-sky-300 text-[9.5px] font-mono"
            >
              P₁ = {calc.p1Kpa.toFixed(0)} kPa
            </text>

            <rect
              x="271"
              y="42"
              width="18"
              height={154 - throatHalfH}
              rx="2"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <rect x="273" y={148 - h2Px} width="14" height={h2Px} fill="#F59E0B" opacity="0.9" />
            <text
              x="280"
              y="36"
              textAnchor="middle"
              className="fill-amber-300 text-[9.5px] font-mono"
            >
              P₂ = {calc.p2Kpa.toFixed(1)} kPa
            </text>

            {/* Venturi Pipe Outline */}
            <path
              d={`M 40 148 L 190 148 L 245 ${196 - throatHalfH} L 315 ${196 - throatHalfH} L 370 148 L 520 148 L 520 244 L 370 244 L 315 ${196 + throatHalfH} L 245 ${196 + throatHalfH} L 190 244 L 40 244 Z`}
              fill="rgba(56, 189, 248, 0.16)"
              stroke="#94A3B8"
              strokeWidth="2.2"
            />

            {/* Animated Flow Streamlines & Tracer Particles */}
            {[-0.6, 0, 0.6].map((lane, laneIdx) => {
              const yWide = 196 + lane * 36;
              const yThroat = 196 + lane * (throatHalfH * 0.72);
              return (
                <g key={laneIdx}>
                  <path
                    d={`M 45 ${yWide} L 190 ${yWide} L 245 ${yThroat} L 315 ${yThroat} L 370 ${yWide} L 515 ${yWide}`}
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.32)"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                  {[0, 0.25, 0.5, 0.75].map((offset, pIdx) => {
                    const t = (phase * (inletSpeed * 0.45) + offset + laneIdx * 0.1) % 1;
                    const x = 45 + t * 470;
                    let y = yWide;
                    if (x > 190 && x < 245) {
                      const f = (x - 190) / 55;
                      y = yWide + (yThroat - yWide) * f;
                    } else if (x >= 245 && x <= 315) {
                      y = yThroat;
                    } else if (x > 315 && x < 370) {
                      const f = (x - 315) / 55;
                      y = yThroat + (yWide - yThroat) * f;
                    }
                    const inThroat = x >= 240 && x <= 320;
                    return (
                      <circle
                        key={pIdx}
                        cx={x}
                        cy={y}
                        r={inThroat ? 4.2 : 3.5}
                        fill={inThroat ? "#F59E0B" : "#38BDF8"}
                      />
                    );
                  })}
                </g>
              );
            })}

            <text
              x="124"
              y="264"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              v₁ = {calc.v1.toFixed(2)} m/s
            </text>
            <text
              x="280"
              y="264"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              v₂ = {calc.v2.toFixed(2)} m/s
            </text>
            <text
              x="445"
              y="264"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              A₁v₁ = A₂v₂
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Pressure & Dynamic Energy Distribution Along Pipe
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">P + ½ρv² = Constant</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Inlet Static P₁</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {calc.p1Kpa.toFixed(1)} kPa
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-sky-500" style={{ width: "100%" }} />
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Dynamic pressure ½ρv₁² = {(0.5 * calc.v1 * calc.v1).toFixed(2)} kPa
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[var(--parchment)] border border-[var(--border)] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Throat Static P₂</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {calc.p2Kpa.toFixed(1)} kPa
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500"
                  style={{ width: `${Math.max(4, (calc.p2Kpa / calc.p1Kpa) * 100)}%` }}
                />
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Dynamic pressure ½ρv₂² = {(0.5 * calc.v2 * calc.v2).toFixed(2)} kPa
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Inlet Flow Speed (v₁)</span>
              <span className="font-mono text-[var(--foreground)]">
                {inletSpeed.toFixed(1)} m/s
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={inletSpeed}
              onChange={(e) => setInletSpeed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Throat Diameter Ratio (d₂ / d₁)
              </span>
              <span className="font-mono text-[var(--foreground)]">{throatRatio.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.35}
              max={0.85}
              step={0.05}
              value={throatRatio}
              onChange={(e) => setThroatRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Bernoulli Venturi Pressure Drop"
      dynamicInsightBody={`Narrowing the throat to ${throatRatio.toFixed(2)}× inlet diameter increases fluid velocity ${calc.areaRatio.toFixed(1)}× to ${calc.v2.toFixed(2)} m/s, reducing lateral static pressure by ${calc.deltaPKpa.toFixed(1)} kPa.`}
      observationSummary={`Venturi: v1=${calc.v1.toFixed(1)}m/s, ratio=${throatRatio.toFixed(2)}, v2=${calc.v2.toFixed(2)}m/s, dP=${calc.deltaPKpa.toFixed(1)}kPa`}
      onSaveObservation={onSaveObservation}
    />
  );
}
