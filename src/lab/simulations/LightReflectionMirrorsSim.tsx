import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LightReflectionMirrorsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function LightReflectionMirrorsSim({ onSaveObservation }: LightReflectionMirrorsSimProps) {
  const topic = TOPIC_MAP["light-reflection-mirrors"];
  const [mirrorType, setMirrorType] = useState<"plane" | "concave">("plane");
  const [incidenceDeg, setIncidenceDeg] = useState(35);
  const [focalLengthCm, setFocalLengthCm] = useState(12);

  const reflectedDeg = incidenceDeg;
  const deviationDeg = 180 - 2 * incidenceDeg;

  const rad = (incidenceDeg * Math.PI) / 180;
  const hitX = 280;
  const hitY = mirrorType === "plane" ? 215 : 140;

  const angleSeries = useMemo(() => {
    const pts: string[] = [];
    for (let a = 5; a <= 75; a += 5) {
      const x = 44 + ((a - 5) / 70) * 530;
      const y = 132 - (a / 80) * 106;
      pts.push(`${a === 5 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const metrics: MetricSnapshot[] = [
    { label: "Incidence Angle (θᵢ)", value: `${incidenceDeg}°`, unit: undefined },
    { label: "Reflected Angle (θᵣ)", value: `${reflectedDeg}°`, unit: undefined },
    { label: "Ray Deviation (δ)", value: `${deviationDeg}°`, unit: undefined },
    {
      label: "Mirror Surface",
      value: mirrorType === "plane" ? "Flat Plane" : `Concave f=${focalLengthCm}cm`,
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMirrorType("plane");
        setIncidenceDeg(35);
        setFocalLengthCm(12);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Law of reflection and concave mirror ray diagram"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Law of Reflection: θᵢ = {incidenceDeg}° = θᵣ · Deviation δ = 180° − 2θᵢ ={" "}
              {deviationDeg}°
            </text>

            {mirrorType === "plane" ? (
              <g>
                {/* Mirror surface */}
                <line x1="90" y1={hitY} x2="470" y2={hitY} stroke="#38BDF8" strokeWidth="4" />
                {Array.from({ length: 18 }).map((_, i) => (
                  <line
                    key={i}
                    x1={100 + i * 21}
                    y1={hitY}
                    x2={92 + i * 21}
                    y2={hitY + 10}
                    stroke="#64748B"
                    strokeWidth="1.3"
                  />
                ))}
                {/* Normal */}
                <line
                  x1={hitX}
                  y1="62"
                  x2={hitX}
                  y2={hitY}
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                <text x={hitX + 6} y="74" className="fill-slate-400 text-[10px] font-mono">
                  Normal
                </text>

                {/* Incident ray */}
                <line
                  x1={hitX - Math.sin(rad) * 145}
                  y1={hitY - Math.cos(rad) * 145}
                  x2={hitX}
                  y2={hitY}
                  stroke="#FACC15"
                  strokeWidth="2.8"
                />
                {/* Reflected ray */}
                <line
                  x1={hitX}
                  y1={hitY}
                  x2={hitX + Math.sin(rad) * 145}
                  y2={hitY - Math.cos(rad) * 145}
                  stroke="#F97316"
                  strokeWidth="2.8"
                />
                <text x={hitX - 38} y="138" className="fill-amber-300 text-[11px] font-mono">
                  θᵢ={incidenceDeg}°
                </text>
                <text x={hitX + 12} y="138" className="fill-orange-400 text-[11px] font-mono">
                  θᵣ={reflectedDeg}°
                </text>
              </g>
            ) : (
              <g>
                {/* Principal axis */}
                <line
                  x1="35"
                  y1={hitY}
                  x2="495"
                  y2={hitY}
                  stroke="#64748B"
                  strokeDasharray="4 4"
                  strokeWidth="1.3"
                />
                {/* Concave parabolic mirror on right */}
                <path
                  d="M 445 55 Q 488 140 445 225"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                {/* Focus point F */}
                {(() => {
                  const fx = 468 - focalLengthCm * 10;
                  const rayOffset = Math.min(72, 20 + incidenceDeg * 0.72);
                  return (
                    <>
                      <circle cx={fx} cy={hitY} r="4.5" fill="#F97316" />
                      <text
                        x={fx}
                        y={hitY + 18}
                        textAnchor="middle"
                        className="fill-orange-300 text-[11px] font-mono"
                      >
                        F ({focalLengthCm} cm)
                      </text>
                      {/* Parallel incident rays */}
                      {[-rayOffset, rayOffset].map((dy, idx) => (
                        <g key={idx}>
                          <line
                            x1="40"
                            y1={hitY + dy}
                            x2={464 - Math.abs(dy) * 0.14}
                            y2={hitY + dy}
                            stroke="#FACC15"
                            strokeWidth="2.4"
                          />
                          <line
                            x1={464 - Math.abs(dy) * 0.14}
                            y1={hitY + dy}
                            x2={fx - (464 - fx) * 0.55}
                            y2={hitY - dy * 0.55}
                            stroke="#F97316"
                            strokeWidth="2.4"
                          />
                        </g>
                      ))}
                    </>
                  );
                })()}
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Linear Equality θᵣ = θᵢ (45° Specular Identity Line)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              θᵢ = {incidenceDeg}° → θᵣ = {reflectedDeg}°
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Reflection angle identity plot"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={angleSeries} fill="none" stroke="#FACC15" strokeWidth="2.4" />
            <circle
              cx={44 + ((incidenceDeg - 5) / 70) * 530}
              cy={132 - (reflectedDeg / 80) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              5°
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              75°
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Mirror Geometry
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "plane", label: "Plane Mirror" },
                  { id: "concave", label: "Concave Mirror" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMirrorType(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    mirrorType === m.id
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
                {mirrorType === "plane" ? "Angle of Incidence (θᵢ)" : "Ray Beam Height Offset"}
              </span>
              <span className="font-mono text-[var(--foreground)]">{incidenceDeg}°</span>
            </div>
            <input
              type="range"
              min={5}
              max={75}
              step={5}
              value={incidenceDeg}
              onChange={(e) => setIncidenceDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          {mirrorType === "concave" && (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">Focal Length (f)</span>
                <span className="font-mono text-[var(--foreground)]">{focalLengthCm} cm</span>
              </div>
              <input
                type="range"
                min={8}
                max={20}
                step={2}
                value={focalLengthCm}
                onChange={(e) => setFocalLengthCm(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        mirrorType === "plane" ? "Specular Law θᵢ = θᵣ" : "Parabolic Focal Convergence"
      }
      dynamicInsightBody={
        mirrorType === "plane"
          ? `A light ray striking a flat mirror at ${incidenceDeg}° to the normal reflects cleanly at ${reflectedDeg}° on the opposite side, turning by ${deviationDeg}° total.`
          : `Parallel rays striking the concave mirror obey θᵢ = θᵣ locally at every curved point and converge cleanly through focal point F at ${focalLengthCm} cm.`
      }
      observationSummary={`${mirrorType} mirror, theta_i=${incidenceDeg}deg -> theta_r=${reflectedDeg}deg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
