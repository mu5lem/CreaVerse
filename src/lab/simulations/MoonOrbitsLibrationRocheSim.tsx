import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MoonOrbitsLibrationRocheSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MoonOrbitsLibrationRocheSim({
  onSaveObservation,
}: MoonOrbitsLibrationRocheSimProps) {
  const topic = TOPIC_MAP["moon-orbits-libration-roche"];
  const [orbitR, setOrbitR] = useState(2.8); // in Planetary Radii R_p
  const [densityRatio, setDensityRatio] = useState(1.2); // rho_planet / rho_moon

  const calc = useMemo(() => {
    const rocheLimit = 2.44 * densityRatio ** (1 / 3);
    const disrupted = orbitR < rocheLimit;
    const tidalStrain = (rocheLimit / orbitR) ** 3;
    const moonAspect = disrupted ? 2.4 : 1 + Math.min(0.45, tidalStrain * 0.18);
    return { rocheLimit, disrupted, tidalStrain, moonAspect };
  }, [orbitR, densityRatio]);

  const metrics: MetricSnapshot[] = [
    { label: "Orbit Distance (d)", value: `${orbitR.toFixed(2)} R_p`, unit: undefined },
    { label: "Roche Limit (d_R)", value: `${calc.rocheLimit.toFixed(2)} R_p`, unit: undefined },
    {
      label: "Tidal Ratio (d_R/d)³",
      value: calc.tidalStrain.toFixed(2),
      unit: calc.disrupted ? "> 1 Shreds!" : "< 1 Intact",
    },
    {
      label: "Moon Structure",
      value: calc.disrupted ? "Planetary Ring" : "Spherical Moon",
      unit: undefined,
    },
  ];

  const px = 145;
  const py = 148;
  const planetR = 46;
  const rochePx = calc.rocheLimit * planetR;
  const moonPx = orbitR * planetR;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setOrbitR(2.8);
        setDensityRatio(1.2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Moon crossing Roche limit and disrupting into a planetary ring"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Roche Limit d_R = {calc.rocheLimit.toFixed(2)} R_p · Moon at {orbitR.toFixed(2)} R_p (
              {calc.disrupted ? "TIDAL SHREDDING → RING" : "GRAVITATIONALLY BOUND"})
            </text>

            {/* Gas Giant Planet */}
            <circle
              cx={px}
              cy={py}
              r={planetR}
              fill="#F59E0B"
              fillOpacity="0.4"
              stroke="#FBBF24"
              strokeWidth="2.5"
            />
            <text
              x={px}
              y={py + 4}
              textAnchor="middle"
              className="fill-amber-200 text-[10px] font-mono"
            >
              Planet
            </text>

            {/* Roche Limit Circle */}
            <circle
              cx={px}
              cy={py}
              r={rochePx}
              fill="none"
              stroke="#EF4444"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <text
              x={px + rochePx * 0.72}
              y={py - rochePx * 0.72}
              className="fill-rose-300 text-[9px] font-mono"
            >
              Roche Limit
            </text>

            {/* Moon OR Ring Debris */}
            {calc.disrupted ? (
              <g>
                {Array.from({ length: 28 }).map((_, i) => {
                  const ang = (i / 28) * 2 * Math.PI;
                  const rx = px + (moonPx + ((i % 3) - 1) * 8) * Math.cos(ang);
                  const ry = py + (moonPx * 0.48 + ((i % 3) - 1) * 4) * Math.sin(ang);
                  return (
                    <circle key={i} cx={rx} cy={ry} r={2 + (i % 2)} fill="#38BDF8" opacity="0.85" />
                  );
                })}
                <text
                  x={px + moonPx + 14}
                  y={py + 4}
                  className="fill-sky-300 text-[10px] font-mono"
                >
                  Ring System!
                </text>
              </g>
            ) : (
              <g>
                <line
                  x1={px}
                  y1={py}
                  x2={px + moonPx}
                  y2={py}
                  stroke="#475569"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <ellipse
                  cx={px + moonPx}
                  cy={py}
                  rx={14 * calc.moonAspect}
                  ry={14 / Math.sqrt(calc.moonAspect)}
                  fill="#38BDF8"
                  stroke="#BAE6FD"
                  strokeWidth="1.8"
                />
                <text
                  x={px + moonPx}
                  y={py - 22}
                  textAnchor="middle"
                  className="fill-sky-300 text-[10px] font-mono"
                >
                  Moon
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
              Tidal Pull vs. Moon Self-Gravity Balance
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.disrupted
                ? "Tidal Shear Exceeds Self-Gravity"
                : "Self-Gravity Holds Moon Together"}
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className={`h-full transition-all ${calc.disrupted ? "bg-rose-500" : "bg-sky-500"}`}
              style={{ width: `${Math.min(100, calc.tidalStrain * 45)}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Orbital Distance (d / R_p)
              </span>
              <span className="font-mono text-[var(--foreground)]">{orbitR.toFixed(2)} R_p</span>
            </div>
            <input
              type="range"
              min={1.3}
              max={4.0}
              step={0.05}
              value={orbitR}
              onChange={(e) => setOrbitR(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Density Ratio (ρ_planet / ρ_moon)
              </span>
              <span className="font-mono text-[var(--foreground)]">{densityRatio.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={2.5}
              step={0.1}
              value={densityRatio}
              onChange={(e) => setDensityRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.disrupted ? "Inside Roche Limit — Ring Formation!" : "Safe Orbit Outside Roche Limit"
      }
      dynamicInsightBody={
        calc.disrupted
          ? `At ${orbitR.toFixed(2)} R_p (< d_R = ${calc.rocheLimit.toFixed(2)} R_p), gravity pulls the moon’s near side much harder than its far side, ripping an icy moon apart into concentric planetary rings.`
          : `Beyond ${calc.rocheLimit.toFixed(2)} R_p, the moon’s own self-gravity overpowers tidal stretching, keeping it intact (with a slight tidal bulge).`
      }
      observationSummary={`Roche Limit: d=${orbitR.toFixed(2)}Rp, dR=${calc.rocheLimit.toFixed(2)}Rp, state=${calc.disrupted ? "ring" : "moon"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
