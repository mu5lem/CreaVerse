import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PhotosynthesisLimitingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PhotosynthesisLimitingSim({ onSaveObservation }: PhotosynthesisLimitingSimProps) {
  const topic = TOPIC_MAP["photosynthesis-limiting"];
  const [lampDistCm, setLampDistCm] = useState(20); // 10 to 60 cm (Intensity ~ 1/d^2)
  const [co2Pct, setCo2Pct] = useState(0.08); // 0.01% to 0.20%
  const [waterTempC, setWaterTempC] = useState(28); // 5 to 48 C

  const calcRate = (dCm: number, co2: number, tC: number) => {
    const lightIntensity = (100 * 100) / (dCm * dCm); // 100% at 10cm, ~2.8% at 60cm
    const lightSat = lightIntensity / (lightIntensity + 14);
    const co2Sat = co2 / (co2 + 0.035);
    const tempCurve =
      tC > 40 ? Math.max(0.05, 1 - (tC - 40) / 10) : Math.exp(-Math.pow(tC - 30, 2) / 380);
    const bubbles = Math.round(62 * Math.min(lightSat, co2Sat) * tempCurve);
    const limiting =
      tempCurve < 0.55
        ? tC > 40
          ? "Heat Denaturation"
          : "Low Temperature"
        : lightSat < co2Sat - 0.04
          ? "Light Intensity"
          : co2Sat < lightSat - 0.04
            ? "CO₂ Concentration"
            : "Balanced";
    return { bubbles, lightIntensity, limiting };
  };

  const current = calcRate(lampDistCm, co2Pct, waterTempC);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let d = 10; d <= 60; d += 2) {
      const r = calcRate(d, co2Pct, waterTempC).bubbles;
      const x = 44 + ((60 - d) / 50) * 530; // right = closer / brighter
      const y = 132 - (r / 65) * 106;
      pts.push(`${d === 10 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [co2Pct, waterTempC]);

  const metrics: MetricSnapshot[] = [
    { label: "O₂ Bubble Rate", value: String(current.bubbles), unit: "bubbles/min" },
    { label: "Limiting Factor", value: current.limiting, unit: undefined },
    { label: "Rel. Light (1/d²)", value: current.lightIntensity.toFixed(1), unit: "%" },
    { label: "Water Temp", value: String(waterTempC), unit: "°C" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLampDistCm(20);
        setCo2Pct(0.08);
        setWaterTempC(28);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Elodea pondweed oxygen bubble experiment"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Elodea Photosynthesis Lab · {current.bubbles} O₂ bubbles/min · Limiting:{" "}
              {current.limiting}
            </text>

            {/* Lamp positioned according to lampDistCm */}
            {(() => {
              const lx = 340 + ((lampDistCm - 10) / 50) * 175;
              return (
                <g>
                  <line
                    x1={lx}
                    y1="145"
                    x2="215"
                    y2="145"
                    stroke="rgba(250, 204, 21, 0.2)"
                    strokeWidth="44"
                  />
                  <circle cx={lx} cy="145" r="22" fill="#FACC15" />
                  <text
                    x={lx}
                    y="182"
                    textAnchor="middle"
                    className="fill-amber-300 text-[10px] font-mono"
                  >
                    d = {lampDistCm} cm
                  </text>
                </g>
              );
            })()}

            {/* Beaker + Elodea */}
            <path
              d="M 105 72 L 105 248 L 245 248 L 245 72"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <rect x="108" y="96" width="134" height="150" fill="rgba(14, 165, 233, 0.22)" />

            {/* Elodea stem & leaves */}
            <path d="M 175 232 L 175 138" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
            {[150, 168, 186, 204, 220].map((ly) => (
              <g key={ly}>
                <ellipse
                  cx="163"
                  cy={ly}
                  rx="12"
                  ry="4"
                  transform={`rotate(-18 163 ${ly})`}
                  fill="#16A34A"
                />
                <ellipse
                  cx="187"
                  cy={ly}
                  rx="12"
                  ry="4"
                  transform={`rotate(18 187 ${ly})`}
                  fill="#16A34A"
                />
              </g>
            ))}

            {/* Rising O2 Bubbles proportional to rate */}
            {Array.from({ length: Math.min(14, Math.ceil(current.bubbles / 4)) }).map((_, i) => (
              <circle
                key={i}
                cx={170 + (i % 3) * 5}
                cy={132 - i * 4.5}
                r="3.2"
                fill="#E0F2FE"
                opacity="0.85"
              />
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Photosynthesis Rate Saturation Curve vs. Relative Light Intensity
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {current.bubbles} bubbles/min
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Photosynthesis rate curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="#22C55E" strokeWidth="2.4" />
            <circle
              cx={44 + ((60 - lampDistCm) / 50) * 530}
              cy={132 - (current.bubbles / 65) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              60 cm (Dim)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              10 cm (Bright)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Lamp Distance (d)</span>
              <span className="font-mono text-[var(--foreground)]">{lampDistCm} cm</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={lampDistCm}
              onChange={(e) => setLampDistCm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Dissolved CO₂ (NaHCO₃)</span>
              <span className="font-mono text-[var(--foreground)]">{co2Pct.toFixed(2)}%</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.2}
              step={0.01}
              value={co2Pct}
              onChange={(e) => setCo2Pct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Water Bath Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{waterTempC} °C</span>
            </div>
            <input
              type="range"
              min={10}
              max={48}
              step={2}
              value={waterTempC}
              onChange={(e) => setWaterTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Limiting Factor: ${current.limiting}`}
      dynamicInsightBody={`At d=${lampDistCm} cm, CO₂=${co2Pct.toFixed(2)}%, and ${waterTempC} °C, Elodea releases ${current.bubbles} O₂ bubbles/min. Raising non-limiting factors leaves the rate flat until the bottleneck (${current.limiting}) is eased.`}
      observationSummary={`d=${lampDistCm}cm, CO2=${co2Pct}%, T=${waterTempC}C -> ${current.bubbles} bubbles/min`}
      onSaveObservation={onSaveObservation}
    />
  );
}
