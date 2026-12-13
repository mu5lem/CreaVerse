import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SnellsLawSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const MEDIA = [
  { id: "air", name: "Air", n: 1.0, bg: "rgba(148, 163, 184, 0.08)" },
  { id: "water", name: "Water", n: 1.33, bg: "rgba(14, 165, 233, 0.22)" },
  { id: "glass", name: "Crown Glass", n: 1.52, bg: "rgba(56, 189, 248, 0.34)" },
  { id: "diamond", name: "Diamond", n: 2.42, bg: "rgba(168, 85, 247, 0.28)" },
];

export function SnellsLawSim({ onSaveObservation }: SnellsLawSimProps) {
  const topic = TOPIC_MAP["snells-law"];
  const [med1Id, setMed1Id] = useState("glass");
  const [med2Id, setMed2Id] = useState("air");
  const [theta1Deg, setTheta1Deg] = useState(32);

  const m1 = useMemo(() => MEDIA.find((m) => m.id === med1Id) ?? MEDIA[2], [med1Id]);
  const m2 = useMemo(() => MEDIA.find((m) => m.id === med2Id) ?? MEDIA[0], [med2Id]);

  const theta1Rad = (theta1Deg * Math.PI) / 180;
  const sinTheta2 = (m1.n * Math.sin(theta1Rad)) / m2.n;
  const isTir = sinTheta2 > 1.0;
  const theta2Deg = isTir ? null : (Math.asin(sinTheta2) * 180) / Math.PI;
  const criticalDeg = m1.n > m2.n ? (Math.asin(m2.n / m1.n) * 180) / Math.PI : null;

  // Geometry on 640x280 SVG
  const cx = 320;
  const cy = 140;
  const rayLen = 135;
  const ix = cx - Math.sin(theta1Rad) * rayLen;
  const iy = cy - Math.cos(theta1Rad) * rayLen;
  const rx = cx + Math.sin(theta1Rad) * rayLen;
  const ry = cy - Math.cos(theta1Rad) * rayLen;

  const theta2Rad = theta2Deg !== null ? (theta2Deg * Math.PI) / 180 : 0;
  const tx = cx + Math.sin(theta2Rad) * rayLen;
  const ty = cy + Math.cos(theta2Rad) * rayLen;

  // Secondary curve: theta2 vs theta1
  const snellCurve = useMemo(() => {
    const pts: string[] = [];
    for (let a = 0; a <= 85; a += 2) {
      const s = (m1.n * Math.sin((a * Math.PI) / 180)) / m2.n;
      if (s > 1) break;
      const t2 = (Math.asin(s) * 180) / Math.PI;
      const x = 44 + (a / 85) * 530;
      const y = 132 - (t2 / 90) * 106;
      pts.push(`${a === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [m1.n, m2.n]);

  const metrics: MetricSnapshot[] = [
    { label: "Incident Angle (θ₁)", value: `${theta1Deg}°`, unit: undefined },
    {
      label: "Refracted Angle (θ₂)",
      value: isTir ? "TIR (None)" : `${theta2Deg!.toFixed(1)}°`,
      unit: undefined,
    },
    {
      label: "Critical Angle (θ_c)",
      value: criticalDeg ? `${criticalDeg.toFixed(1)}°` : "None",
      unit: undefined,
    },
    { label: "Speed Ratio (v₂/v₁)", value: (m1.n / m2.n).toFixed(2), unit: "×" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMed1Id("glass");
        setMed2Id("air");
        setTheta1Deg(32);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Snell law ray refraction diagram"
          >
            <rect x="0" y="0" width="640" height="140" fill={m1.bg} />
            <rect x="0" y="140" width="640" height="140" fill={m2.bg} />
            <line x1="0" y1="140" x2="640" y2="140" stroke="#94A3B8" strokeWidth="1.5" />
            <line
              x1={cx}
              y1="12"
              x2={cx}
              y2="268"
              stroke="#64748B"
              strokeDasharray="4 4"
              strokeWidth="1.2"
            />

            {/* Incident ray */}
            <line
              x1={ix}
              y1={iy}
              x2={cx}
              y2={cy}
              stroke="#F43F5E"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Reflected ray */}
            <line
              x1={cx}
              y1={cy}
              x2={rx}
              y2={ry}
              stroke="#FB7185"
              strokeWidth={isTir ? 3.2 : 1.6}
              strokeOpacity={isTir ? 1 : 0.45}
              strokeLinecap="round"
            />
            {/* Refracted ray */}
            {!isTir && (
              <line
                x1={cx}
                y1={cy}
                x2={tx}
                y2={ty}
                stroke="#38BDF8"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}

            <circle cx={cx} cy={cy} r="4" fill="#F8FAFC" />

            <text x="18" y="26" className="fill-slate-200 text-xs font-mono">
              Medium 1: {m1.name} (n₁ = {m1.n.toFixed(2)})
            </text>
            <text x="18" y="262" className="fill-slate-200 text-xs font-mono">
              Medium 2: {m2.name} (n₂ = {m2.n.toFixed(2)})
            </text>
            <text x={cx + 12} y="28" className="fill-slate-400 text-[10px] font-mono">
              Normal
            </text>
            {isTir && (
              <text x={cx + 18} y="128" className="fill-amber-400 text-xs font-semibold">
                Total Internal Reflection!
              </text>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Refracted Angle θ₂ vs. Incident Angle θ₁
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {criticalDeg ? `θ_c = ${criticalDeg.toFixed(1)}°` : "n₁ ≤ n₂ (No TIR possible)"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Snell refraction angle curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            {criticalDeg && (
              <line
                x1={44 + (criticalDeg / 85) * 530}
                y1="22"
                x2={44 + (criticalDeg / 85) * 530}
                y2="132"
                stroke="#F59E0B"
                strokeDasharray="3 3"
              />
            )}
            <path d={snellCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            {!isTir && theta2Deg !== null && (
              <circle
                cx={44 + (theta1Deg / 85) * 530}
                cy={132 - (theta2Deg / 90) * 106}
                r="5.5"
                fill="var(--ember)"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              θ₁ = 0°
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              θ₁ = 85°
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Incident Medium (n₁)
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {MEDIA.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMed1Id(m.id)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    med1Id === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Refracting Medium (n₂)
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {MEDIA.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMed2Id(m.id)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    med2Id === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Incident Angle (θ₁)</span>
              <span className="font-mono text-[var(--foreground)]">{theta1Deg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              step={1}
              value={theta1Deg}
              onChange={(e) => setTheta1Deg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        isTir ? "Total Internal Reflection Active" : "Snell Refraction Across Boundary"
      }
      dynamicInsightBody={
        isTir
          ? `Incident angle (${theta1Deg}°) exceeds critical angle θ_c = ${criticalDeg!.toFixed(
              1,
            )}° from ${m1.name} to ${m2.name}. No light escapes into medium 2—100% reflects inside.`
          : `Light crosses from ${m1.name} (n₁=${m1.n}) into ${m2.name} (n₂=${m2.n}), bending ${
              m2.n > m1.n ? "toward" : "away from"
            } the normal to θ₂ = ${theta2Deg!.toFixed(1)}°.`
      }
      observationSummary={`${m1.name}->${m2.name}, θ₁=${theta1Deg}° -> ${
        isTir ? "TIR" : `θ₂=${theta2Deg!.toFixed(1)}°`
      }`}
      onSaveObservation={onSaveObservation}
    />
  );
}
