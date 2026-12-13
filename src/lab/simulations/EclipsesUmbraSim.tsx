import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface EclipsesUmbraSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function EclipsesUmbraSim({ onSaveObservation }: EclipsesUmbraSimProps) {
  const topic = TOPIC_MAP["eclipses-umbra"];
  const [eclipseMode, setEclipseMode] = useState<"solar" | "lunar">("solar");
  const [verticalOffsetPx, setVerticalOffsetPx] = useState(0); // ecliptic tilt misalignment
  const [moonDistScale, setMoonDistScale] = useState(1.0); // 0.85 (perigee/total) to 1.25 (apogee/annular)

  const aligned = Math.abs(verticalOffsetPx) < 12;
  const eclipseResult =
    eclipseMode === "solar"
      ? !aligned
        ? "Partial / No Totality"
        : moonDistScale <= 1.05
          ? "Total Solar Eclipse"
          : "Annular Ring Eclipse"
      : Math.abs(verticalOffsetPx) < 16
        ? "Total Lunar Eclipse (Blood Moon)"
        : "Partial Penumbral Eclipse";

  const moonX = eclipseMode === "solar" ? 285 - (moonDistScale - 1.0) * 140 : 445;
  const moonY = 145 + verticalOffsetPx;

  const metrics: MetricSnapshot[] = [
    {
      label: "Alignment",
      value: eclipseMode === "solar" ? "Sun–Moon–Earth" : "Sun–Earth–Moon",
      unit: undefined,
    },
    {
      label: "Outcome",
      value: eclipseResult.split(" ")[0] + " " + eclipseResult.split(" ")[1],
      unit: undefined,
    },
    { label: "Ecliptic Offset", value: `${verticalOffsetPx}°`, unit: undefined },
    {
      label: "Moon Distance",
      value: `${Math.round(384400 * moonDistScale).toLocaleString()}`,
      unit: "km",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setEclipseMode("solar");
        setVerticalOffsetPx(0);
        setMoonDistScale(1.0);
      }}
      canvasStage={
        <div className="bg-[#070B16] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Umbra and penumbra shadow cone eclipse geometry"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {eclipseMode === "solar" ? "Solar Eclipse (New Moon)" : "Lunar Eclipse (Full Moon)"} ·{" "}
              {eclipseResult}
            </text>

            {/* Sun */}
            <circle cx="58" cy="145" r="38" fill="#F59E0B" />
            <text
              x="58"
              y="202"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              Sun
            </text>

            {eclipseMode === "solar" ? (
              <>
                {/* Moon Umbra & Penumbra cones */}
                <polygon
                  points={`${moonX},131 445,${145 + (1 - moonDistScale) * 28} ${moonX},159`}
                  fill="rgba(15, 23, 42, 0.9)"
                  stroke="#94A3B8"
                  strokeWidth="1"
                />
                <polygon
                  points={`${moonX},131 450,82 450,208 ${moonX},159`}
                  fill="rgba(148, 163, 184, 0.16)"
                />
                {/* Moon */}
                <circle
                  cx={moonX}
                  cy={moonY}
                  r="14"
                  fill="#CBD5E1"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text
                  x={moonX}
                  y={moonY - 20}
                  textAnchor="middle"
                  className="fill-slate-300 text-[10px] font-mono"
                >
                  Moon
                </text>
                {/* Earth */}
                <circle
                  cx="445"
                  cy="145"
                  r="26"
                  fill="#2563EB"
                  stroke="#93C5FD"
                  strokeWidth="1.5"
                />
                <text
                  x="445"
                  y="188"
                  textAnchor="middle"
                  className="fill-sky-300 text-[10px] font-mono"
                >
                  Earth
                </text>
              </>
            ) : (
              <>
                {/* Earth's wide Umbra Shadow Cone */}
                <polygon
                  points="295,119 495,134 495,156 295,171"
                  fill="rgba(15, 23, 42, 0.88)"
                  stroke="#64748B"
                />
                <polygon points="295,119 495,88 495,202 295,171" fill="rgba(148, 163, 184, 0.16)" />
                {/* Earth */}
                <circle
                  cx="295"
                  cy="145"
                  r="26"
                  fill="#2563EB"
                  stroke="#93C5FD"
                  strokeWidth="1.5"
                />
                <text
                  x="295"
                  y="188"
                  textAnchor="middle"
                  className="fill-sky-300 text-[10px] font-mono"
                >
                  Earth
                </text>
                {/* Moon in Earth's shadow */}
                <circle
                  cx={moonX}
                  cy={moonY}
                  r="13"
                  fill={Math.abs(verticalOffsetPx) < 16 ? "#B91C1C" : "#CBD5E1"}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <text
                  x={moonX}
                  y={moonY - 19}
                  textAnchor="middle"
                  className="fill-rose-300 text-[10px] font-mono"
                >
                  Moon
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
              Observer View From Shadow Path ({eclipseResult})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Offset: {verticalOffsetPx}°
            </span>
          </div>
          <svg
            viewBox="0 0 600 120"
            className="w-full h-24 block"
            role="img"
            aria-label="Observer eclipse disk view"
          >
            <rect x="44" y="12" width="512" height="96" rx="12" fill="#090F1D" />
            {eclipseMode === "solar" ? (
              <g transform="translate(300, 60)">
                <circle r="30" fill="#F59E0B" />
                <circle
                  cx={verticalOffsetPx * 1.4}
                  cy={verticalOffsetPx * 0.6}
                  r={31 / moonDistScale}
                  fill="#090F1D"
                />
              </g>
            ) : (
              <g transform="translate(300, 60)">
                <circle r="28" fill={Math.abs(verticalOffsetPx) < 16 ? "#991B1B" : "#CBD5E1"} />
                <text x="52" y="5" className="fill-slate-300 text-[11px] font-mono">
                  {Math.abs(verticalOffsetPx) < 16
                    ? "Refracted red sunlight tints Moon"
                    : "Partial shadow edge"}
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Eclipse Type</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "solar", label: "Solar Eclipse" },
                  { id: "lunar", label: "Lunar Eclipse" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setEclipseMode(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    eclipseMode === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Ecliptic Alignment Offset
              </span>
              <span className="font-mono text-[var(--foreground)]">{verticalOffsetPx}°</span>
            </div>
            <input
              type="range"
              min={-30}
              max={30}
              step={2}
              value={verticalOffsetPx}
              onChange={(e) => setVerticalOffsetPx(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Moon Orbital Distance</span>
              <span className="font-mono text-[var(--foreground)]">
                {moonDistScale.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.2}
              step={0.05}
              value={moonDistScale}
              onChange={(e) => setMoonDistScale(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={eclipseResult}
      dynamicInsightBody={
        eclipseMode === "solar"
          ? "During a solar eclipse, the tiny Moon umbra sweeps a narrow path across Earth. At apogee (>1.05×), the Moon looks slightly smaller than the Sun, leaving an annular ring."
          : "During a total lunar eclipse, Earth blocks direct sunlight while its atmosphere bends long red wavelengths into the umbra, turning the Moon coppery red."
      }
      observationSummary={`${eclipseMode} eclipse, offset=${verticalOffsetPx}, dist=${moonDistScale}x -> ${eclipseResult}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
