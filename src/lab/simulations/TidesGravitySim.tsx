import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface TidesGravitySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function TidesGravitySim({ onSaveObservation }: TidesGravitySimProps) {
  const topic = TOPIC_MAP["tides-gravity"];
  const [lunarAngleDeg, setLunarAngleDeg] = useState(0); // 0=New, 90=1st Quarter, 180=Full, 270=3rd Quarter

  const rad = (lunarAngleDeg * Math.PI) / 180;
  // Spring tide peaks at 0 and 180 deg; Neap tide minima at 90 and 270 deg
  const alignmentFactor = Math.cos(2 * rad); // +1 at spring, -1 at neap
  const highTideM = Number((1.85 + 0.65 * alignmentFactor).toFixed(2));
  const lowTideM = Number((0.45 - 0.25 * alignmentFactor).toFixed(2));
  const tidalRangeM = Number((highTideM - lowTideM).toFixed(2));
  const tideType =
    alignmentFactor > 0.35 ? "Spring Tide" : alignmentFactor < -0.35 ? "Neap Tide" : "Intermediate";

  const rangeCurve = useMemo(() => {
    const pts: string[] = [];
    for (let deg = 0; deg <= 360; deg += 10) {
      const af = Math.cos((2 * deg * Math.PI) / 180);
      const r = 1.85 + 0.65 * af - (0.45 - 0.25 * af);
      const x = 44 + (deg / 360) * 530;
      const y = 132 - (r / 2.6) * 106;
      pts.push(`${deg === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const moonX = 280 + Math.cos(rad) * 108;
  const moonY = 148 + Math.sin(rad) * 108;

  const metrics: MetricSnapshot[] = [
    { label: "Tidal Regime", value: tideType, unit: undefined },
    { label: "High Tide Bulge", value: highTideM.toFixed(2), unit: "m" },
    { label: "Low Tide Level", value: lowTideM.toFixed(2), unit: "m" },
    { label: "Tidal Range", value: tidalRangeM.toFixed(2), unit: "m" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onStep={() => setLunarAngleDeg((a) => (a + 45) % 360)}
      onReset={() => setLunarAngleDeg(0)}
      canvasStage={
        <div className="bg-[#070B16] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Lunar solar gravitational tides"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Moon Angle: {lunarAngleDeg}° · {tideType} · Tidal Range: {tidalRangeM.toFixed(2)} m
            </text>

            {/* Distant Sun Rays on Right */}
            <circle cx="515" cy="148" r="24" fill="#F59E0B" />
            <text
              x="515"
              y="186"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              Sun →
            </text>

            {/* Lunar Orbit Track */}
            <circle
              cx="280"
              cy="148"
              r="108"
              fill="none"
              stroke="rgba(148, 163, 184, 0.28)"
              strokeDasharray="4 4"
            />

            {/* Tidal Ocean Bulge Ellipse oriented toward Moon */}
            <g transform={`translate(280, 148) rotate(${lunarAngleDeg})`}>
              <ellipse
                rx={42 + (highTideM - 1.2) * 18}
                ry={34 - (highTideM - 1.2) * 4}
                fill="rgba(14, 165, 233, 0.35)"
                stroke="#38BDF8"
                strokeWidth="2"
              />
            </g>

            {/* Solid Earth */}
            <circle cx="280" cy="148" r="24" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.5" />
            <circle cx="274" cy="142" r="7" fill="#22C55E" opacity="0.8" />
            <circle cx="288" cy="154" r="6" fill="#22C55E" opacity="0.8" />

            {/* Moon */}
            <circle
              cx={moonX}
              cy={moonY}
              r="11"
              fill="#E2E8F0"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <text
              x={moonX}
              y={moonY - 16}
              textAnchor="middle"
              className="fill-slate-200 text-[10px] font-mono"
            >
              Moon
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              29.5-Day Lunar Tidal Range Oscillation (Spring vs. Neap Tides)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Range: {tidalRangeM.toFixed(2)} m
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Spring and neap tide oscillation"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={rangeCurve} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={44 + (lunarAngleDeg / 360) * 530}
              cy={132 - (tidalRangeM / 2.6) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0° New (Spring)
            </text>
            <text
              x="176"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              90° Neap
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              180° Full (Spring)
            </text>
            <text
              x="441"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              270° Neap
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Moon Orbital Angle</span>
              <span className="font-mono text-[var(--foreground)]">{lunarAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={15}
              value={lunarAngleDeg}
              onChange={(e) => setLunarAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: "New / Spring (0°)", val: 0 },
              { label: "Quarter / Neap (90°)", val: 90 },
              { label: "Full / Spring (180°)", val: 180 },
              { label: "Quarter / Neap (270°)", val: 270 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setLunarAngleDeg(preset.val)}
                className="py-1.5 px-2 text-xs rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={tideType}
      dynamicInsightBody={
        alignmentFactor > 0.35
          ? `Sun, Earth, and Moon align nearly in a straight line (${lunarAngleDeg}°), summing solar and lunar gravity for high ${tidalRangeM.toFixed(2)} m spring tides.`
          : alignmentFactor < -0.35
            ? `At ${lunarAngleDeg}° (quarter phase), solar and lunar pulls act at right angles, partially canceling each other into gentle ${tidalRangeM.toFixed(2)} m neap tides.`
            : `At ${lunarAngleDeg}°, partial alignment produces a moderate ${tidalRangeM.toFixed(2)} m tidal range between spring peaks and neap lows.`
      }
      observationSummary={`Moon=${lunarAngleDeg}deg -> ${tideType} (range=${tidalRangeM}m)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
