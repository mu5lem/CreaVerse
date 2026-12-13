import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HookesLawSpringsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HookesLawSpringsSim({ onSaveObservation }: HookesLawSpringsSimProps) {
  const topic = TOPIC_MAP["hookes-law-springs"];
  const [springConstant, setSpringConstant] = useState(40); // N/m
  const [loadMassG, setLoadMassG] = useState(400); // g -> F = m*g

  const forceN = Number(((loadMassG / 1000) * 9.8).toFixed(2));
  const rawExtensionCm = (forceN / springConstant) * 100;
  // Slight nonlinear yield past 22 cm to show elastic limit
  const extensionCm = Number(
    (rawExtensionCm > 22 ? 22 + (rawExtensionCm - 22) * 1.45 : rawExtensionCm).toFixed(2),
  );
  const elasticLimitReached = rawExtensionCm > 22;
  const elasticEnergyJ = Number((0.5 * springConstant * Math.pow(extensionCm / 100, 2)).toFixed(3));

  const forceExtCurve = useMemo(() => {
    const pts: string[] = [];
    for (let f = 0; f <= 12; f += 0.5) {
      const ext = (f / springConstant) * 100;
      const actualExt = ext > 22 ? 22 + (ext - 22) * 1.45 : ext;
      const x = 44 + (Math.min(40, actualExt) / 40) * 530;
      const y = 132 - (f / 12) * 106;
      pts.push(`${f === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [springConstant]);

  const springBottomY = 66 + Math.min(145, 42 + extensionCm * 3.4);
  const coils = 10;

  const metrics: MetricSnapshot[] = [
    { label: "Applied Load (F)", value: forceN.toFixed(2), unit: "N" },
    { label: "Extension (Δx)", value: extensionCm.toFixed(2), unit: "cm" },
    { label: "Spring Constant (k)", value: String(springConstant), unit: "N/m" },
    { label: "Elastic Energy (U)", value: elasticEnergyJ.toFixed(3), unit: "J" },
  ];

  const springPath = useMemo(() => {
    const startY = 48;
    const span = springBottomY - startY;
    const pts: string[] = [`M 240 ${startY}`];
    for (let i = 1; i <= coils * 2; i++) {
      const y = startY + (i / (coils * 2)) * span;
      const x = i === coils * 2 ? 240 : i % 2 === 1 ? 222 : 258;
      pts.push(`L ${x} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [springBottomY]);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSpringConstant(40);
        setLoadMassG(400);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Helical spring Hooke's law lab apparatus"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              F = {forceN.toFixed(2)} N · k = {springConstant} N/m · Δx = {extensionCm.toFixed(2)}{" "}
              cm {elasticLimitReached ? "· PAST ELASTIC LIMIT" : ""}
            </text>

            {/* Clamp & Stand */}
            <rect x="170" y="36" width="140" height="12" rx="3" fill="#475569" />

            {/* Vertical Meter Ruler beside Spring */}
            <rect x="315" y="48" width="28" height="214" rx="4" fill="#1E293B" stroke="#64748B" />
            {Array.from({ length: 15 }).map((_, i) => {
              const ry = 88 + i * 11;
              return (
                <g key={i}>
                  <line
                    x1="315"
                    y1={ry}
                    x2={i % 2 === 0 ? 328 : 322}
                    y2={ry}
                    stroke="#CBD5E1"
                    strokeWidth="1.2"
                  />
                  {i % 2 === 0 && (
                    <text x="331" y={ry + 3} className="fill-slate-300 text-[8px] font-mono">
                      {i * 3}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Helical Spring */}
            <path
              d={springPath}
              fill="none"
              stroke={elasticLimitReached ? "#FB7185" : "#38BDF8"}
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {/* Pointer Arrow to Ruler */}
            <line
              x1="258"
              y1={springBottomY}
              x2="314"
              y2={springBottomY}
              stroke="#F97316"
              strokeWidth="2"
              strokeDasharray="3 2"
            />

            {/* Slotted Mass Hanger */}
            <rect
              x="218"
              y={springBottomY}
              width="44"
              height={14 + (loadMassG / 1000) * 26}
              rx="5"
              fill="#F59E0B"
              stroke="#FEF3C7"
              strokeWidth="1.5"
            />
            <text
              x="240"
              y={springBottomY + 13}
              textAnchor="middle"
              className="fill-slate-950 text-[10px] font-bold font-mono"
            >
              {loadMassG} g
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Load Force vs. Spring Extension (Slope = k = {springConstant} N/m)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              U = {elasticEnergyJ.toFixed(3)} J
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Hooke's law force extension plot"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={forceExtCurve}
              fill="none"
              stroke={elasticLimitReached ? "#FB7185" : "#38BDF8"}
              strokeWidth="2.4"
            />
            <circle
              cx={44 + (Math.min(40, extensionCm) / 40) * 530}
              cy={132 - (forceN / 12) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 cm
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              40 cm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Slotted Mass Load</span>
              <span className="font-mono text-[var(--foreground)]">
                {loadMassG} g ({forceN.toFixed(2)} N)
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={1000}
              step={50}
              value={loadMassG}
              onChange={(e) => setLoadMassG(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Spring Stiffness (k)</span>
              <span className="font-mono text-[var(--foreground)]">{springConstant} N/m</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={10}
              value={springConstant}
              onChange={(e) => setSpringConstant(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        elasticLimitReached ? "Elastic Limit Exceeded" : "Linear Hookean Proportionality"
      }
      dynamicInsightBody={
        elasticLimitReached
          ? `Extension (${extensionCm.toFixed(1)} cm) exceeded the spring's elastic limit, causing permanent plastic deformation beyond F = kx.`
          : `Within the elastic limit, doubling hanging mass doubles extension proportionally (Δx = ${extensionCm.toFixed(2)} cm) while storing ${elasticEnergyJ.toFixed(3)} J.`
      }
      observationSummary={`m=${loadMassG}g (F=${forceN}N), k=${springConstant}N/m -> dx=${extensionCm}cm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
