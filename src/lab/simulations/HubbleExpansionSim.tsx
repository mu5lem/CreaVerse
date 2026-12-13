import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HubbleExpansionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const GALAXIES = [
  { name: "Virgo", dMpc: 16.5, angle: 0.4 },
  { name: "Fornax", dMpc: 20.0, angle: 2.3 },
  { name: "Coma", dMpc: 99.0, angle: 1.1 },
  { name: "Hercules", dMpc: 155.0, angle: 3.9 },
  { name: "Shapley", dMpc: 210.0, angle: 5.2 },
];

export function HubbleExpansionSim({ onSaveObservation }: HubbleExpansionSimProps) {
  const topic = TOPIC_MAP["hubble-expansion"];
  const [h0, setH0] = useState(70); // km/s/Mpc
  const [scaleTime, setScaleTime] = useState(1.0); // scale factor a(t) in [0.6, 1.8]
  const [selectedGalIdx, setSelectedGalIdx] = useState(3);

  const g = GALAXIES[selectedGalIdx];
  const distMpc = g.dMpc * scaleTime;
  const recessionKmS = Math.round(h0 * distMpc);
  const redshiftZ = recessionKmS / 299792;
  const hubbleTimeGyr = Number((977.8 / h0).toFixed(2));
  const hAlphaRest = 656.3;
  const hAlphaObs = Number((hAlphaRest * (1 + redshiftZ)).toFixed(1));

  const hubbleLine = useMemo(() => {
    const vMax = 70 * 400;
    const x1 = 44;
    const y1 = 132;
    const x2 = 574;
    const vAt400 = h0 * 360;
    const y2 = 132 - Math.min(1, vAt400 / vMax) * 106;
    return `M ${x1} ${y1} L ${x2} ${y2.toFixed(1)}`;
  }, [h0]);

  const metrics: MetricSnapshot[] = [
    { label: "Recession Speed", value: recessionKmS.toLocaleString(), unit: "km/s" },
    { label: "Redshift (z)", value: redshiftZ.toFixed(4), unit: undefined },
    { label: "Hα Observed", value: hAlphaObs.toFixed(1), unit: "nm" },
    { label: "Hubble Age (1/H₀)", value: hubbleTimeGyr.toFixed(2), unit: "Gyr" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setH0(70);
        setScaleTime(1.0);
        setSelectedGalIdx(3);
      }}
      canvasStage={
        <div className="bg-[#070B16] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Expanding space galaxy recession and spectral redshift"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              H₀ = {h0} km/s/Mpc · Scale Factor a = {scaleTime.toFixed(2)} · Target: {g.name} (
              {distMpc.toFixed(1)} Mpc)
            </text>

            {/* Left: Expanding Cosmological Grid */}
            <g transform="translate(170, 148)">
              {[36, 72, 108].map((r) => (
                <circle
                  key={r}
                  r={r * Math.min(1.18, 0.72 + scaleTime * 0.25)}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeDasharray="3 3"
                />
              ))}

              {/* Milky Way observer at origin */}
              <circle r="6" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="0" y="16" textAnchor="middle" className="fill-sky-300 text-[9px] font-mono">
                Milky Way
              </text>

              {GALAXIES.map((gal, idx) => {
                const rad = ((gal.dMpc * scaleTime) / 380) * 115;
                const gx = Math.cos(gal.angle) * rad;
                const gy = Math.sin(gal.angle) * rad;
                const selected = idx === selectedGalIdx;
                const arrowLen = Math.min(28, ((gal.dMpc * scaleTime) / 280) * 26);
                return (
                  <g
                    key={gal.name}
                    onClick={() => setSelectedGalIdx(idx)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={gx}
                      y1={gy}
                      x2={gx + Math.cos(gal.angle) * arrowLen}
                      y2={gy + Math.sin(gal.angle) * arrowLen}
                      stroke={selected ? "#F97316" : "#64748B"}
                      strokeWidth={selected ? 2.2 : 1.3}
                    />
                    <circle
                      cx={gx}
                      cy={gy}
                      r={selected ? 6.5 : 4.5}
                      fill={selected ? "#F59E0B" : "#CBD5E1"}
                      stroke="#090F1D"
                      strokeWidth="1.2"
                    />
                    <text
                      x={gx + 8}
                      y={gy - 6}
                      className={`text-[9px] font-mono ${selected ? "fill-amber-300 font-bold" : "fill-slate-400"}`}
                    >
                      {gal.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Right: Optical Spectrum Redshift Bar */}
            <g transform="translate(335, 62)">
              <text
                x="102"
                y="0"
                textAnchor="middle"
                className="fill-slate-300 text-[11px] font-mono"
              >
                Hydrogen Hα Line Redshift
              </text>
              <defs>
                <linearGradient id="vis-spec" x1="0" x2="1">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="35%" stopColor="#22C55E" />
                  <stop offset="70%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#DC2626" />
                </linearGradient>
              </defs>

              <text x="0" y="34" className="fill-slate-400 text-[10px] font-mono">
                Lab Rest (656.3 nm)
              </text>
              <rect x="0" y="42" width="204" height="22" rx="4" fill="url(#vis-spec)" />
              <line x1="158" y1="40" x2="158" y2="66" stroke="#090F1D" strokeWidth="3" />

              <text x="0" y="98" className="fill-amber-300 text-[10px] font-mono">
                {g.name} Obs ({hAlphaObs.toFixed(1)} nm)
              </text>
              <rect x="0" y="106" width="204" height="22" rx="4" fill="url(#vis-spec)" />
              <line
                x1={Math.min(200, 158 + redshiftZ * 420)}
                y1="104"
                x2={Math.min(200, 158 + redshiftZ * 420)}
                y2="130"
                stroke="#090F1D"
                strokeWidth="3.5"
              />
              <text
                x="102"
                y="156"
                textAnchor="middle"
                className="fill-slate-300 text-[10px] font-mono"
              >
                Δλ = +{(hAlphaObs - hAlphaRest).toFixed(1)} nm (z = {redshiftZ.toFixed(4)})
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Hubble Diagram: Galaxy Recession Velocity vs. Proper Distance (v = H₀d)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Slope H₀ = {h0} km/s/Mpc
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Hubble velocity distance relation"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={hubbleLine} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            {GALAXIES.map((gal, idx) => {
              const d = gal.dMpc * scaleTime;
              const v = h0 * d;
              const cx = 44 + Math.min(1, d / 360) * 530;
              const cy = 132 - Math.min(1, v / (70 * 400)) * 106;
              return (
                <circle
                  key={gal.name}
                  cx={cx}
                  cy={cy}
                  r={idx === selectedGalIdx ? 6 : 4}
                  fill={idx === selectedGalIdx ? "var(--ember)" : "#E2E8F0"}
                  stroke="#090F1D"
                  strokeWidth="1.5"
                />
              );
            })}
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 Mpc
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              360 Mpc
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Hubble Constant (H₀)</span>
              <span className="font-mono text-[var(--foreground)]">{h0} km/s/Mpc</span>
            </div>
            <input
              type="range"
              min={50}
              max={90}
              step={2}
              value={h0}
              onChange={(e) => setH0(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cosmic Scale Factor a(t)</span>
              <span className="font-mono text-[var(--foreground)]">{scaleTime.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.1}
              value={scaleTime}
              onChange={(e) => setScaleTime(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Target Galaxy Cluster</span>
              <span className="font-mono text-[var(--foreground)]">{g.name}</span>
            </div>
            <input
              type="range"
              min={0}
              max={GALAXIES.length - 1}
              step={1}
              value={selectedGalIdx}
              onChange={(e) => setSelectedGalIdx(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Expanding Spacetime Stretches Photons"
      dynamicInsightBody={`${g.name} at ${distMpc.toFixed(1)} Mpc recedes at ${recessionKmS.toLocaleString()} km/s, redshifting hydrogen Hα from 656.3 nm to ${hAlphaObs.toFixed(1)} nm. Higher H₀ implies a steeper expansion rate and younger Hubble time (${hubbleTimeGyr.toFixed(2)} Gyr).`}
      observationSummary={`${g.name} (d=${distMpc.toFixed(1)}Mpc), H0=${h0} -> v=${recessionKmS}km/s, z=${redshiftZ.toFixed(4)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
