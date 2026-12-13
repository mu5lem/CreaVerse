import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface EscapeVelocityBlackholeSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function EscapeVelocityBlackholeSim({ onSaveObservation }: EscapeVelocityBlackholeSimProps) {
  const topic = TOPIC_MAP["escape-velocity-blackhole"];
  const [massSuns, setMassSuns] = useState(3.0); // Solar masses M_sun
  const [radiusKm, setRadiusKm] = useState(14); // km
  const [launchSpeedFracC, setLaunchSpeedFracC] = useState(0.65);

  const calc = useMemo(() => {
    // G = 6.6743e-11, M_sun = 1.989e30 kg, c = 2.9979e8 m/s
    // Schwarzschild radius of 1 M_sun ≈ 2.953 km
    const rsKm = 2.953 * massSuns;
    const isBlackHole = radiusKm <= rsKm;
    const vEscOverC = Math.sqrt(rsKm / radiusKm);
    const vEscKmS = vEscOverC * 299792;
    const rocketEscapes = !isBlackHole && launchSpeedFracC >= vEscOverC;
    return {
      rsKm,
      isBlackHole,
      vEscOverC,
      vEscKmS,
      rocketEscapes,
    };
  }, [launchSpeedFracC, massSuns, radiusKm]);

  const metrics: MetricSnapshot[] = [
    { label: "Schwarzschild r_s", value: calc.rsKm.toFixed(2), unit: "km" },
    {
      label: "Escape Speed (v_esc)",
      value: calc.isBlackHole ? "> c" : `${calc.vEscOverC.toFixed(2)} c`,
      unit: undefined,
    },
    {
      label: "Surface Velocity",
      value: `${Math.round(calc.vEscKmS).toLocaleString()}`,
      unit: "km/s",
    },
    {
      label: "Horizon State",
      value: calc.isBlackHole ? "Black Hole" : "Compact Star",
      unit: undefined,
    },
  ];

  const bodyRadiusPx = Math.max(14, Math.min(72, radiusKm * 2.2));
  const horizonPx = Math.max(10, Math.min(72, calc.rsKm * 2.2));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMassSuns(3.0);
        setRadiusKm(14);
        setLaunchSpeedFracC(0.65);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Compact star vs Schwarzschild black hole event horizon"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Mass = {massSuns.toFixed(1)} M_☉ · Compression R = {radiusKm} km · Event Horizon r_s ={" "}
              {calc.rsKm.toFixed(2)} km
            </text>

            {/* Gravity Well Grid Funnel */}
            <path
              d="M 30 225 Q 190 225 220 260 L 340 260 Q 370 225 530 225"
              fill="none"
              stroke="#334155"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Schwarzschild Event Horizon Ring */}
            <circle
              cx="235"
              cy="145"
              r={horizonPx}
              fill={calc.isBlackHole ? "#020617" : "none"}
              stroke="#F43F5E"
              strokeWidth="2"
              strokeDasharray={calc.isBlackHole ? undefined : "5 4"}
            />

            {/* Stellar Body (hidden inside horizon if collapsed) */}
            {!calc.isBlackHole && (
              <circle
                cx="235"
                cy="145"
                r={bodyRadiusPx}
                fill="rgba(56, 189, 248, 0.35)"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
            )}

            <text
              x="235"
              y="149"
              textAnchor="middle"
              className={`text-[10px] font-mono font-semibold ${calc.isBlackHole ? "fill-rose-400" : "fill-sky-200"}`}
            >
              {calc.isBlackHole ? "BLACK HOLE" : `R = ${radiusKm} km`}
            </text>

            {/* Probe Escape vs Fallback Arc */}
            {calc.rocketEscapes ? (
              <>
                <path
                  d={`M ${235 + bodyRadiusPx + 4} 135 Q 350 90 500 56`}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <circle cx="500" cy="56" r="5" fill="#10B981" />
                <text
                  x="415"
                  y="50"
                  className="fill-emerald-300 text-[10.5px] font-mono font-semibold"
                >
                  Probe Escapes! (v ≥ v_esc)
                </text>
              </>
            ) : (
              <>
                <path
                  d={`M ${235 + Math.max(bodyRadiusPx, horizonPx) + 4} 135 Q 325 105 270 175`}
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
                <text
                  x="345"
                  y="128"
                  className="fill-rose-300 text-[10.5px] font-mono font-semibold"
                >
                  {calc.isBlackHole ? "Trapped Inside Horizon!" : "Falls Back (v < v_esc)"}
                </text>
              </>
            )}

            <rect x="340" y="182" width="196" height="58" rx="8" fill="#0F172A" stroke="#334155" />
            <text x="352" y="202" className="fill-slate-300 text-[10px] font-mono">
              Launch v = {launchSpeedFracC.toFixed(2)} c
            </text>
            <text x="352" y="220" className="fill-amber-300 text-[10px] font-mono">
              Required v_esc = {calc.vEscOverC.toFixed(2)} c
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Escape Velocity vs. Compression Radius for {massSuns.toFixed(1)} M_☉
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              v_esc = c at r_s = {calc.rsKm.toFixed(2)} km
            </span>
          </div>
          <svg viewBox="0 0 500 96" className="w-full h-24 block">
            <line x1="36" y1="80" x2="480" y2="80" stroke="var(--border)" strokeWidth="1.2" />
            <line
              x1="36"
              y1="36"
              x2="480"
              y2="36"
              stroke="#F43F5E"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="410" y="31" className="fill-rose-500 text-[9px] font-mono">
              Speed of Light c
            </text>
            <path
              d={Array.from({ length: 40 })
                .map((_, idx) => {
                  const r = 3 + idx * 1.1;
                  const vRatio = Math.min(1.8, Math.sqrt(calc.rsKm / r));
                  const x = 36 + ((r - 3) / 43) * 444;
                  const y = 80 - (vRatio / 1.8) * 70;
                  return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <circle
              cx={36 + ((Math.min(46, Math.max(3, radiusKm)) - 3) / 43) * 444}
              cy={80 - (Math.min(1.8, calc.vEscOverC) / 1.8) * 70}
              r="5"
              fill={calc.isBlackHole ? "#F43F5E" : "#F59E0B"}
            />
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Stellar Core Mass (M)</span>
              <span className="font-mono text-[var(--foreground)]">{massSuns.toFixed(1)} M_☉</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={10.0}
              step={0.5}
              value={massSuns}
              onChange={(e) => setMassSuns(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Object Radius (R)</span>
              <span className="font-mono text-[var(--foreground)]">{radiusKm} km</span>
            </div>
            <input
              type="range"
              min={3}
              max={45}
              step={1}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Launch Speed (v / c)</span>
              <span className="font-mono text-[var(--foreground)]">
                {launchSpeedFracC.toFixed(2)} c
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.99}
              step={0.03}
              value={launchSpeedFracC}
              onChange={(e) => setLaunchSpeedFracC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.isBlackHole
          ? "Event Horizon Formed (R ≤ r_s)"
          : calc.rocketEscapes
            ? "Escape Trajectory Achieved"
            : "Gravitationally Bound Probe"
      }
      dynamicInsightBody={
        calc.isBlackHole
          ? `Compressing ${massSuns.toFixed(1)} solar masses inside ${calc.rsKm.toFixed(2)} km pushes escape speed past c—not even photons can escape.`
          : `At R = ${radiusKm} km, escape velocity is ${calc.vEscOverC.toFixed(2)} c. A launch speed of ${launchSpeedFracC.toFixed(2)} c ${
              calc.rocketEscapes
                ? "breaks free from the gravity well."
                : "falls back toward the compact star."
            }`
      }
      observationSummary={`Black Hole: M=${massSuns}Msun, R=${radiusKm}km, rs=${calc.rsKm.toFixed(2)}km, v_esc=${calc.vEscOverC.toFixed(2)}c`}
      onSaveObservation={onSaveObservation}
    />
  );
}
