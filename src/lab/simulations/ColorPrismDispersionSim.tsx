import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ColorPrismDispersionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ColorPrismDispersionSim({ onSaveObservation }: ColorPrismDispersionSimProps) {
  const topic = TOPIC_MAP["color-prism-dispersion"];
  const [redOn, setRedOn] = useState(true);
  const [greenOn, setGreenOn] = useState(true);
  const [blueOn, setBlueOn] = useState(true);
  const [glassIndex, setGlassIndex] = useState(1.55);

  const mixedName = useMemo(() => {
    if (redOn && greenOn && blueOn) return "White Light";
    if (redOn && greenOn) return "Yellow";
    if (redOn && blueOn) return "Magenta";
    if (greenOn && blueOn) return "Cyan";
    if (redOn) return "Pure Red";
    if (greenOn) return "Pure Green";
    if (blueOn) return "Pure Blue";
    return "Darkness";
  }, [redOn, greenOn, blueOn]);

  const mixedHex = `rgb(${redOn ? 255 : 18}, ${greenOn ? 255 : 18}, ${blueOn ? 255 : 18})`;

  const dispersionSpread = (glassIndex - 1.3) * 75;
  const spectrumColors = [
    { name: "Red", hex: "#EF4444", offset: -1.0 },
    { name: "Orange", hex: "#F97316", offset: -0.6 },
    { name: "Yellow", hex: "#EAB308", offset: -0.2 },
    { name: "Green", hex: "#22C55E", offset: 0.2 },
    { name: "Blue", hex: "#3B82F6", offset: 0.65 },
    { name: "Violet", hex: "#A855F7", offset: 1.0 },
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Prism Index (n)", value: glassIndex.toFixed(2), unit: undefined },
    { label: "Rainbow Spread", value: `${dispersionSpread.toFixed(1)}°`, unit: "Δθ" },
    {
      label: "Active Beams",
      value: `${[redOn, greenOn, blueOn].filter(Boolean).length} / 3`,
      unit: "RGB",
    },
    { label: "Synthesized Color", value: mixedName, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRedOn(true);
        setGreenOn(true);
        setBlueOn(true);
        setGlassIndex(1.55);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Glass prism dispersion and additive RGB light circles"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Left: White Light Prism Dispersion (n = {glassIndex.toFixed(2)}) · Right: Additive RGB
              Overlap ({mixedName})
            </text>

            {/* Incoming White Beam */}
            <line x1="25" y1="150" x2="128" y2="128" stroke="#F8FAFC" strokeWidth="4" />

            {/* Glass Prism */}
            <polygon
              points="155,70 95,198 215,198"
              fill="#38BDF8"
              fillOpacity="0.18"
              stroke="#94A3B8"
              strokeWidth="2"
            />

            {/* Dispersed Rainbow Rays */}
            {spectrumColors.map((c) => {
              const exitY = 135 + c.offset * (14 + dispersionSpread * 0.45);
              return (
                <g key={c.name}>
                  <line
                    x1="128"
                    y1="128"
                    x2="185"
                    y2={130 + c.offset * 6}
                    stroke={c.hex}
                    strokeWidth="2"
                    opacity="0.7"
                  />
                  <line
                    x1="185"
                    y1={130 + c.offset * 6}
                    x2="295"
                    y2={exitY}
                    stroke={c.hex}
                    strokeWidth="2.8"
                  />
                </g>
              );
            })}

            {/* Right: Additive RGB Mixing Venn */}
            <g style={{ mixBlendMode: "screen" }}>
              {redOn && <circle cx="405" cy="118" r="48" fill="#EF4444" />}
              {greenOn && <circle cx="378" cy="166" r="48" fill="#22C55E" />}
              {blueOn && <circle cx="432" cy="166" r="48" fill="#3B82F6" />}
            </g>
            <circle cx="405" cy="150" r="14" fill={mixedHex} stroke="#334155" strokeWidth="1" />
            <text
              x="405"
              y="242"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              Center Overlap: {mixedName}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Wavelength Bending in Glass (Cauchy Dispersion)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Violet slows most → bends sharpest
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5 text-[10px] font-mono text-center">
            {spectrumColors.map((c, i) => (
              <div
                key={c.name}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="w-full h-2 rounded mb-1" style={{ backgroundColor: c.hex }} />
                <div className="font-semibold text-[var(--foreground)]">{c.name}</div>
                <div className="text-[var(--muted-foreground)]">{680 - i * 55}nm</div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setRedOn((v) => !v)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                redOn
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Red {redOn ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setGreenOn((v) => !v)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                greenOn
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Green {greenOn ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setBlueOn((v) => !v)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                blueOn
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Blue {blueOn ? "ON" : "OFF"}
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Prism Refractive Index (n)
              </span>
              <span className="font-mono text-[var(--foreground)]">{glassIndex.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1.35}
              max={1.85}
              step={0.05}
              value={glassIndex}
              onChange={(e) => setGlassIndex(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Spectrum & Additive Mixing: ${mixedName}`}
      dynamicInsightBody={`Prism refraction splits white light because shorter violet wavelengths (${(glassIndex + 0.03).toFixed(2)}) slow down more than red (${(glassIndex - 0.02).toFixed(2)}). Toggling RGB spotlights creates Cyan, Magenta, Yellow, or White.`}
      observationSummary={`Optics & Color: prism n=${glassIndex.toFixed(2)}, RGB=(${redOn ? 1 : 0},${greenOn ? 1 : 0},${blueOn ? 1 : 0}) -> ${mixedName}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
