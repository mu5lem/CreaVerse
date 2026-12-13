import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CombustionFireTriangleSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CombustionFireTriangleSim({ onSaveObservation }: CombustionFireTriangleSimProps) {
  const topic = TOPIC_MAP["combustion-fire-triangle"];
  const [airHolePct, setAirHolePct] = useState(80);
  const [fuelOn, setFuelOn] = useState(true);
  const [heatOn, setHeatOn] = useState(true);

  const calc = useMemo(() => {
    const burning = fuelOn && heatOn && airHolePct > 5;
    const regime = !burning
      ? "Extinguished"
      : airHolePct >= 65
        ? "Complete (Blue Flame)"
        : airHolePct >= 30
          ? "Mixed Flame"
          : "Incomplete (Sooty Yellow)";
    const tempC = !burning ? 25 : Math.round(450 + airHolePct * 9.5);
    const coRatio = !burning ? 0 : Math.max(0, Math.round((70 - airHolePct) * 1.1));
    return { burning, regime, tempC, coRatio };
  }, [airHolePct, fuelOn, heatOn]);

  const metrics: MetricSnapshot[] = [
    { label: "Flame State", value: calc.regime, unit: undefined },
    { label: "Flame Temp", value: `${calc.tempC}`, unit: "°C" },
    { label: "Air Collar Open", value: `${airHolePct}%`, unit: "O₂ supply" },
    {
      label: "Soot / CO Risk",
      value: calc.coRatio > 0 ? "High Soot/CO" : "Clean CO₂",
      unit: undefined,
    },
  ];

  const outerColor = airHolePct >= 65 ? "#38BDF8" : airHolePct >= 30 ? "#60A5FA" : "#F59E0B";
  const innerColor = airHolePct >= 65 ? "#0284C7" : "#FBBF24";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAirHolePct(80);
        setFuelOn(true);
        setHeatOn(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Bunsen burner combustion and fire triangle status"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Bunsen Burner · {calc.regime} · Peak {calc.tempC} °C
            </text>

            {/* Left: Bunsen Burner */}
            <rect x="135" y="228" width="90" height="16" rx="4" fill="#475569" />
            <rect x="168" y="138" width="24" height="90" fill="#64748B" />
            <rect x="165" y="198" width="30" height="14" rx="2" fill="#94A3B8" />
            <ellipse
              cx="180"
              cy="205"
              rx={Math.max(1, (airHolePct / 100) * 9)}
              ry="4"
              fill="#0F172A"
            />

            {/* Flame */}
            {calc.burning ? (
              <g>
                <path
                  d={`M 168 138 Q 158 95 180 ${airHolePct >= 65 ? 50 : 62} Q 202 95 192 138 Z`}
                  fill={outerColor}
                  fillOpacity="0.72"
                />
                <path d="M 173 138 Q 170 112 180 92 Q 190 112 187 138 Z" fill={innerColor} />
                {airHolePct < 45 && (
                  <g opacity="0.6">
                    <circle cx="176" cy="48" r="3" fill="#475569" />
                    <circle cx="185" cy="36" r="4" fill="#475569" />
                  </g>
                )}
              </g>
            ) : (
              <text
                x="180"
                y="115"
                textAnchor="middle"
                className="fill-rose-400 text-[11px] font-mono"
              >
                No Combustion
              </text>
            )}

            {/* Right: Fire Triangle */}
            <polygon
              points="405,65 320,210 490,210"
              fill={calc.burning ? "#F59E0B" : "#334155"}
              fillOpacity="0.16"
              stroke={calc.burning ? "#F59E0B" : "#64748B"}
              strokeWidth="2.5"
            />
            <text
              x="405"
              y="54"
              textAnchor="middle"
              className={`text-[11px] font-mono ${heatOn ? "fill-amber-300" : "fill-slate-500"}`}
            >
              HEAT {heatOn ? "✓" : "✗"}
            </text>
            <text
              x="315"
              y="228"
              textAnchor="middle"
              className={`text-[11px] font-mono ${fuelOn ? "fill-emerald-300" : "fill-slate-500"}`}
            >
              FUEL (CH₄) {fuelOn ? "✓" : "✗"}
            </text>
            <text
              x="492"
              y="228"
              textAnchor="middle"
              className={`text-[11px] font-mono ${airHolePct > 5 ? "fill-sky-300" : "fill-slate-500"}`}
            >
              OXYGEN ({airHolePct}%)
            </text>
            <text
              x="405"
              y="162"
              textAnchor="middle"
              className="fill-slate-200 text-[12px] font-semibold"
            >
              {calc.burning ? "FIRE ACTIVE" : "EXTINGUISHED"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reaction Products &amp; Energy Check
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.burning
                ? airHolePct >= 65
                  ? "CH₄ + 2O₂ → CO₂ + 2H₂O"
                  : "2CH₄ + 3O₂ → 2CO + 4H₂O (+ C soot)"
                : "Missing Triangle Leg"}
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${(calc.tempC / 1450) * 100}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setFuelOn((v) => !v)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                fuelOn
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Gas Fuel: {fuelOn ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setHeatOn((v) => !v)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                heatOn
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Ignition Heat: {heatOn ? "ON" : "OFF"}
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Air Collar Oxygen Supply</span>
              <span className="font-mono text-[var(--foreground)]">{airHolePct}% open</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={airHolePct}
              onChange={(e) => setAirHolePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Combustion Mode: ${calc.regime}`}
      dynamicInsightBody={
        !calc.burning
          ? "Fire stops immediately whenever Fuel, Oxygen, or Heat is removed—this is why water cools heat, CO₂ blankets oxygen, and shutting gas valves removes fuel."
          : airHolePct >= 65
            ? `Plenty of oxygen (${airHolePct}% open) drives hot (~${calc.tempC} °C) blue complete combustion yielding clean CO₂ and water vapor.`
            : "With the air hole starved of oxygen, glowing unburnt carbon particles turn the flame luminous yellow and generate soot and toxic carbon monoxide."
      }
      observationSummary={`Fire Triangle: air=${airHolePct}%, fuel=${fuelOn}, heat=${heatOn}, state=${calc.regime}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
