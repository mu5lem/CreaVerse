import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DiffractionGratingSpectroscopySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function wavelengthToColor(nm: number): string {
  if (nm < 450) return "#8B5CF6";
  if (nm < 495) return "#3B82F6";
  if (nm < 570) return "#10B981";
  if (nm < 590) return "#EAB308";
  if (nm < 625) return "#F97316";
  return "#EF4444";
}

export function DiffractionGratingSpectroscopySim({
  onSaveObservation,
}: DiffractionGratingSpectroscopySimProps) {
  const topic = TOPIC_MAP["diffraction-grating-spectroscopy"];
  const [sourceMode, setSourceMode] = useState<"laser" | "white">("laser");
  const [wavelengthNm, setWavelengthNm] = useState(532);
  const [linesPerMm, setLinesPerMm] = useState(600);

  const dNm = 1_000_000 / linesPerMm; // slit spacing in nm
  const maxOrder = Math.floor(dNm / wavelengthNm);

  const orders = useMemo(() => {
    const items: { n: number; thetaDeg: number; sinTheta: number }[] = [];
    for (let n = -maxOrder; n <= maxOrder; n++) {
      const sinT = (n * wavelengthNm) / dNm;
      if (Math.abs(sinT) <= 0.98) {
        items.push({ n, sinTheta: sinT, thetaDeg: (Math.asin(sinT) * 180) / Math.PI });
      }
    }
    return items;
  }, [dNm, maxOrder, wavelengthNm]);

  const firstOrderDeg =
    wavelengthNm / dNm <= 1 ? (Math.asin(wavelengthNm / dNm) * 180) / Math.PI : null;
  const laserColor = wavelengthToColor(wavelengthNm);

  // White light RGB bands for n = 1, 2
  const whiteBands = useMemo(() => {
    const sampleLambdas = [420, 465, 520, 580, 650];
    const bands: { n: number; lam: number; sinT: number; color: string }[] = [];
    for (const n of [-2, -1, 1, 2]) {
      for (const lam of sampleLambdas) {
        const sinT = (n * lam) / dNm;
        if (Math.abs(sinT) <= 0.96) {
          bands.push({ n, lam, sinT, color: wavelengthToColor(lam) });
        }
      }
    }
    return bands;
  }, [dNm]);

  const metrics: MetricSnapshot[] = [
    { label: "Grating Spacing (d)", value: (dNm / 1000).toFixed(2), unit: "μm" },
    {
      label: "1st-Order Angle (θ₁)",
      value: firstOrderDeg !== null ? firstOrderDeg.toFixed(1) : "None",
      unit: firstOrderDeg !== null ? "°" : "",
    },
    { label: "Max Visible Order (n_max)", value: `${maxOrder}`, unit: "orders" },
    {
      label: "Source Wavelength",
      value: sourceMode === "white" ? "400–700" : `${wavelengthNm}`,
      unit: "nm",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSourceMode("laser");
        setWavelengthNm(532);
        setLinesPerMm(600);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Diffraction grating optical bench"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Diffraction Grating Bench · N = {linesPerMm} lines/mm (d = {(dNm / 1000).toFixed(2)}{" "}
              μm)
            </text>

            {/* Incident Beam */}
            <rect
              x="24"
              y="131"
              width="128"
              height="18"
              rx="4"
              fill={sourceMode === "white" ? "#F8FAFC" : laserColor}
              fillOpacity="0.85"
            />
            <text x="30" y="122" className="fill-slate-300 text-[10px] font-mono">
              {sourceMode === "white" ? "White Light" : `Laser λ = ${wavelengthNm} nm`}
            </text>

            {/* Grating Element */}
            <rect
              x="154"
              y="64"
              width="10"
              height="152"
              rx="2"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            {Array.from({ length: 13 }).map((_, idx) => (
              <line
                key={idx}
                x1="154"
                y1={72 + idx * 11}
                x2="164"
                y2={72 + idx * 11}
                stroke="#38BDF8"
                strokeWidth="1.5"
              />
            ))}
            <text
              x="159"
              y="232"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Grating
            </text>

            {/* Viewing Screen */}
            <rect
              x="498"
              y="34"
              width="18"
              height="212"
              rx="4"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <text
              x="507"
              y="264"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Screen
            </text>

            {/* Center Axis */}
            <line x1="164" y1="140" x2="498" y2="140" stroke="#475569" strokeDasharray="4 4" />

            {sourceMode === "laser" ? (
              orders.map((ord) => {
                const yScreen = 140 - ord.sinTheta * 98;
                return (
                  <g key={ord.n}>
                    <line
                      x1="164"
                      y1="140"
                      x2="498"
                      y2={yScreen}
                      stroke={laserColor}
                      strokeWidth={ord.n === 0 ? 3 : 2}
                      strokeOpacity={ord.n === 0 ? 0.9 : 0.72}
                    />
                    <circle cx="507" cy={yScreen} r={ord.n === 0 ? 6 : 4.5} fill={laserColor} />
                    <text x="524" y={yScreen + 3} className="fill-slate-200 text-[10px] font-mono">
                      n={ord.n} ({ord.thetaDeg.toFixed(1)}°)
                    </text>
                  </g>
                );
              })
            ) : (
              <>
                {/* Central White Maximum n=0 */}
                <line x1="164" y1="140" x2="498" y2="140" stroke="#F8FAFC" strokeWidth="3" />
                <circle cx="507" cy="140" r="5.5" fill="#F8FAFC" />
                <text x="524" y="143" className="fill-slate-100 text-[10px] font-mono">
                  n=0 (White)
                </text>
                {whiteBands.map((b, i) => {
                  const yScreen = 140 - b.sinT * 98;
                  return (
                    <g key={`${b.n}-${b.lam}-${i}`}>
                      <line
                        x1="164"
                        y1="140"
                        x2="498"
                        y2={yScreen}
                        stroke={b.color}
                        strokeWidth="1.6"
                        strokeOpacity="0.65"
                      />
                      <rect x="501" y={yScreen - 2} width="12" height="4" rx="1" fill={b.color} />
                    </g>
                  );
                })}
                <text x="524" y="64" className="fill-amber-300 text-[10px] font-mono">
                  Violet inner → Red outer
                </text>
              </>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Angular Diffraction Spectrum (sin θ = n λ / d)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              sin θ₁ = {(wavelengthNm / dNm).toFixed(3)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 130"
            className="w-full h-28 block"
            role="img"
            aria-label="Diffraction order angular bars"
          >
            <rect x="40" y="24" width="520" height="58" rx="10" fill="#0F172A" stroke="#334155" />
            <line x1="300" y1="24" x2="300" y2="82" stroke="#475569" strokeDasharray="3 3" />
            {sourceMode === "laser" ? (
              orders.map((o) => {
                const x = 300 + o.sinTheta * 240;
                return (
                  <g key={o.n}>
                    <line
                      x1={x}
                      y1="28"
                      x2={x}
                      y2="78"
                      stroke={laserColor}
                      strokeWidth={o.n === 0 ? 4 : 3}
                    />
                    <text
                      x={x}
                      y="100"
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      n={o.n}
                    </text>
                  </g>
                );
              })
            ) : (
              <>
                <line x1="300" y1="28" x2="300" y2="78" stroke="#F8FAFC" strokeWidth="4" />
                {whiteBands.map((b, i) => (
                  <line
                    key={i}
                    x1={300 + b.sinT * 240}
                    y1="30"
                    x2={300 + b.sinT * 240}
                    y2="76"
                    stroke={b.color}
                    strokeWidth="2.5"
                  />
                ))}
                <text
                  x="300"
                  y="100"
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  White Central Fringe · Dispersed Rainbow Orders (Red bends more than Violet)
                </text>
              </>
            )}
            <text x="40" y="118" className="fill-slate-400 text-[10px] font-mono">
              −90°
            </text>
            <text
              x="300"
              y="118"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              0°
            </text>
            <text x="560" y="118" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              +90°
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Light Source</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["laser", "white"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSourceMode(m)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    sourceMode === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m === "laser" ? "Monochromatic Laser" : "White Light Spectrum"}
                </button>
              ))}
            </div>
          </div>
          {sourceMode === "laser" && (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">Laser Wavelength (λ)</span>
                <span className="font-mono text-[var(--foreground)]">{wavelengthNm} nm</span>
              </div>
              <input
                type="range"
                min={400}
                max={700}
                step={5}
                value={wavelengthNm}
                onChange={(e) => setWavelengthNm(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Grating Density (N)</span>
              <span className="font-mono text-[var(--foreground)]">{linesPerMm} lines/mm</span>
            </div>
            <input
              type="range"
              min={300}
              max={1200}
              step={50}
              value={linesPerMm}
              onChange={(e) => setLinesPerMm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Grating Resolution: ${maxOrder} Visible Orders on Each Side`}
      dynamicInsightBody={
        sourceMode === "laser"
          ? `With d = ${(dNm / 1000).toFixed(2)} μm and λ = ${wavelengthNm} nm, constructive maxima occur whenever d sin θ = n λ, giving ${firstOrderDeg !== null ? `θ₁ = ${firstOrderDeg.toFixed(1)}°` : "no 1st-order fringe (λ > d)"}.`
          : `Because d sin θ = nλ, longer red wavelengths (650 nm) diffract farther outward than shorter violet wavelengths (420 nm) in every order n ≥ 1.`
      }
      observationSummary={`${sourceMode}, λ=${wavelengthNm}nm, ${linesPerMm} lines/mm -> d=${(dNm / 1000).toFixed(2)}μm, maxOrder=${maxOrder}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
