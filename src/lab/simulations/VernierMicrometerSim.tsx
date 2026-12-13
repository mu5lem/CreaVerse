import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface VernierMicrometerSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function VernierMicrometerSim({ onSaveObservation }: VernierMicrometerSimProps) {
  const topic = TOPIC_MAP["vernier-micrometer"];
  const [instrument, setInstrument] = useState<"vernier" | "screw">("vernier");
  const [specimenMm, setSpecimenMm] = useState(14.6); // true diameter/width in mm
  const [zeroErrorDiv, setZeroErrorDiv] = useState(2); // -4 to +4 divisions

  const calc = useMemo(() => {
    if (instrument === "vernier") {
      // LC = 0.01 cm = 0.1 mm
      const lcCm = 0.01;
      const zeroErrCm = Number((zeroErrorDiv * lcCm).toFixed(2));
      const trueCm = specimenMm / 10;
      const observedCm = Number((trueCm + zeroErrCm).toFixed(2));
      const msrCm = Math.floor(observedCm * 10) / 10;
      const vsrDiv = Math.round((observedCm - msrCm) / lcCm);
      const correctedCm = Number((observedCm - zeroErrCm).toFixed(2));
      return {
        msr: `${msrCm.toFixed(1)} cm`,
        vsr: `${vsrDiv} div`,
        lc: "0.01 cm",
        zeroErr: `${zeroErrCm >= 0 ? "+" : ""}${zeroErrCm.toFixed(2)} cm`,
        observed: `${observedCm.toFixed(2)} cm`,
        corrected: `${correctedCm.toFixed(2)} cm`,
        coincidentDiv: vsrDiv,
        rawValCm: observedCm,
      };
    } else {
      // Screw gauge: pitch = 0.5 mm or 1 mm, 100 div -> LC = 0.01 mm
      const lcMm = 0.01;
      const zeroErrMm = Number((zeroErrorDiv * lcMm).toFixed(2));
      const observedMm = Number((specimenMm + zeroErrMm).toFixed(2));
      const msrMm = Math.floor(observedMm);
      const csrDiv = Math.round((observedMm - msrMm) / lcMm);
      const correctedMm = Number((observedMm - zeroErrMm).toFixed(2));
      return {
        msr: `${msrMm.toFixed(1)} mm`,
        vsr: `${csrDiv} div`,
        lc: "0.01 mm",
        zeroErr: `${zeroErrMm >= 0 ? "+" : ""}${zeroErrMm.toFixed(2)} mm`,
        observed: `${observedMm.toFixed(2)} mm`,
        corrected: `${correctedMm.toFixed(2)} mm`,
        coincidentDiv: csrDiv,
        rawValCm: observedMm / 10,
      };
    }
  }, [instrument, specimenMm, zeroErrorDiv]);

  const metrics: MetricSnapshot[] = [
    { label: "Main Scale (MSR)", value: calc.msr, unit: undefined },
    {
      label: instrument === "vernier" ? "Vernier Coinc. (VSR)" : "Circular Scale (CSR)",
      value: calc.vsr,
      unit: undefined,
    },
    { label: "Zero Error", value: calc.zeroErr, unit: undefined },
    { label: "Corrected Reading", value: calc.corrected, unit: undefined },
  ];

  // Vernier jaw offset for SVG
  const jawShiftPx = Math.min(220, calc.rawValCm * 62);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setInstrument("vernier");
        setSpecimenMm(14.6);
        setZeroErrorDiv(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Vernier caliper and micrometer screw gauge scale"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {instrument === "vernier"
                ? "Vernier Calipers (LC = 0.01 cm)"
                : "Micrometer Screw Gauge (LC = 0.01 mm)"}{" "}
              · Observed = {calc.observed} · True = {calc.corrected}
            </text>

            {instrument === "vernier" ? (
              <g transform="translate(46, 56)">
                {/* Main Scale Ruler */}
                <rect
                  x="0"
                  y="34"
                  width="465"
                  height="44"
                  rx="4"
                  fill="#1E293B"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                {Array.from({ length: 41 }).map((_, mm) => {
                  const x = 38 + mm * 10;
                  const isCm = mm % 10 === 0;
                  const isHalf = mm % 5 === 0;
                  return (
                    <g key={mm}>
                      <line
                        x1={x}
                        y1="78"
                        x2={x}
                        y2={isCm ? 56 : isHalf ? 64 : 70}
                        stroke="#E2E8F0"
                        strokeWidth={isCm ? 1.8 : 1}
                      />
                      {isCm && (
                        <text
                          x={x}
                          y="50"
                          textAnchor="middle"
                          className="fill-slate-200 text-[10px] font-mono"
                        >
                          {mm / 10}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Fixed Jaw */}
                <path
                  d="M 0 34 L 38 34 L 38 175 L 18 148 L 18 78 L 0 78 Z"
                  fill="#475569"
                  stroke="#CBD5E1"
                  strokeWidth="1.4"
                />

                {/* Specimen Cylinder clamped between jaws */}
                <rect
                  x="38"
                  y="112"
                  width={Math.max(12, jawShiftPx)}
                  height="38"
                  rx="4"
                  fill="rgba(245, 158, 11, 0.35)"
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                />
                <text
                  x={38 + Math.max(12, jawShiftPx) / 2}
                  y="135"
                  textAnchor="middle"
                  className="fill-amber-200 text-[10px] font-mono"
                >
                  {calc.corrected}
                </text>

                {/* Sliding Vernier Scale */}
                <g transform={`translate(${jawShiftPx}, 0)`}>
                  <path
                    d="M 38 78 L 146 78 L 146 112 L 58 112 L 58 148 L 38 175 Z"
                    fill="#334155"
                    stroke="#38BDF8"
                    strokeWidth="1.6"
                  />
                  {Array.from({ length: 11 }).map((_, v) => {
                    const vx = 38 + v * 9;
                    const coincident = v === calc.coincidentDiv;
                    return (
                      <g key={v}>
                        <line
                          x1={vx}
                          y1="78"
                          x2={vx}
                          y2={coincident ? 102 : 94}
                          stroke={coincident ? "#F97316" : "#38BDF8"}
                          strokeWidth={coincident ? 2.4 : 1.2}
                        />
                        {v % 5 === 0 && (
                          <text
                            x={vx}
                            y="109"
                            textAnchor="middle"
                            className="fill-sky-300 text-[9px] font-mono"
                          >
                            {v}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </g>
            ) : (
              <g transform="translate(48, 60)">
                {/* U-Frame + Anvil */}
                <path
                  d="M 60 120 Q 24 195 140 195 L 220 195 Q 250 195 250 140 L 250 118 L 220 118 L 220 165 L 88 165 L 88 118 Z"
                  fill="#334155"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <rect x="88" y="88" width="16" height="28" fill="#CBD5E1" />
                {/* Specimen sphere/rod */}
                <circle
                  cx={104 + specimenMm * 2.2}
                  cy="102"
                  r={specimenMm * 2.2}
                  fill="rgba(245, 158, 11, 0.45)"
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                />
                {/* Spindle */}
                <rect
                  x={104 + specimenMm * 4.4}
                  y="92"
                  width="108"
                  height="20"
                  fill="#CBD5E1"
                  stroke="#475569"
                />

                {/* Main Sleeve Scale */}
                <rect
                  x="245"
                  y="76"
                  width="128"
                  height="52"
                  fill="#1E293B"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <line x1="252" y1="102" x2="365" y2="102" stroke="#E2E8F0" strokeWidth="1.5" />
                {Array.from({ length: 16 }).map((_, mm) => (
                  <line
                    key={mm}
                    x1={255 + mm * 7}
                    y1="102"
                    x2={255 + mm * 7}
                    y2={mm % 5 === 0 ? 86 : 93}
                    stroke="#E2E8F0"
                    strokeWidth="1.2"
                  />
                ))}

                {/* Rotating Thimble Circular Scale */}
                <rect
                  x={255 + specimenMm * 4.5}
                  y="64"
                  width="105"
                  height="76"
                  rx="6"
                  fill="#0F172A"
                  stroke="#38BDF8"
                  strokeWidth="1.8"
                />
                <text
                  x={307 + specimenMm * 4.5}
                  y="94"
                  textAnchor="middle"
                  className="fill-sky-300 text-[11px] font-mono"
                >
                  CSR = {calc.coincidentDiv}
                </text>
                <text
                  x={307 + specimenMm * 4.5}
                  y="114"
                  textAnchor="middle"
                  className="fill-amber-300 text-[10px] font-mono"
                >
                  {calc.observed}
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Step-by-Step Practical Calculation Breakdown
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              True = {calc.corrected}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">1. Main Scale</div>
              <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                {calc.msr}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                2. Div × LC ({calc.lc})
              </div>
              <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                {calc.coincidentDiv} × {calc.lc}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">3. Observed</div>
              <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                {calc.observed}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--ember)]/50">
              <div className="text-[10px] text-[var(--ember-text)]">4. Minus Zero Error</div>
              <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                {calc.corrected}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Measuring Instrument
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "vernier", label: "Vernier Calipers" },
                  { id: "screw", label: "Screw Gauge" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setInstrument(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    instrument === m.id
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
              <span className="font-medium text-[var(--foreground)]">True Specimen Size</span>
              <span className="font-mono text-[var(--foreground)]">
                {instrument === "vernier"
                  ? `${(specimenMm / 10).toFixed(2)} cm`
                  : `${specimenMm.toFixed(2)} mm`}
              </span>
            </div>
            <input
              type="range"
              min={4.0}
              max={24.0}
              step={0.1}
              value={specimenMm}
              onChange={(e) => setSpecimenMm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Zero Error (Divisions)</span>
              <span className="font-mono text-[var(--foreground)]">
                {zeroErrorDiv > 0 ? `+${zeroErrorDiv}` : zeroErrorDiv} div ({calc.zeroErr})
              </span>
            </div>
            <input
              type="range"
              min={-4}
              max={4}
              step={1}
              value={zeroErrorDiv}
              onChange={(e) => setZeroErrorDiv(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        zeroErrorDiv === 0
          ? "Zero Error Free Calibration"
          : zeroErrorDiv > 0
            ? "Positive Zero Error Subtracted"
            : "Negative Zero Error Added"
      }
      dynamicInsightBody={`Observed reading is ${calc.msr} + (${calc.coincidentDiv} × ${calc.lc}) = ${calc.observed}. Subtracting the ${calc.zeroErr} zero error yields the corrected dimension ${calc.corrected}.`}
      observationSummary={`${instrument}: MSR=${calc.msr}, div=${calc.coincidentDiv}, ZE=${calc.zeroErr} -> ${calc.corrected}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
