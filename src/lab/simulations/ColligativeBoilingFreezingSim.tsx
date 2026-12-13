import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ColligativeBoilingFreezingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SOLUTES = {
  urea: { name: "Urea (CO(NH₂)₂)", i: 1, formula: "Non-electrolyte (i = 1)" },
  nacl: { name: "Sodium Chloride (NaCl)", i: 2, formula: "Na⁺ + Cl⁻ (i = 2)" },
  cacl2: { name: "Calcium Chloride (CaCl₂)", i: 3, formula: "Ca²⁺ + 2Cl⁻ (i = 3)" },
} as const;

export function ColligativeBoilingFreezingSim({
  onSaveObservation,
}: ColligativeBoilingFreezingSimProps) {
  const topic = TOPIC_MAP["colligative-boiling-freezing"];
  const [soluteId, setSoluteId] = useState<keyof typeof SOLUTES>("nacl");
  const [molality, setMolality] = useState(2.0); // mol/kg

  const solute = SOLUTES[soluteId];

  const calc = useMemo(() => {
    // Water constants: Kb = 0.512 C/m, Kf = 1.86 C/m
    const kb = 0.512;
    const kf = 1.86;
    const deltaTb = solute.i * kb * molality;
    const deltaTf = solute.i * kf * molality;
    const tb = 100 + deltaTb;
    const tf = 0 - deltaTf;
    const liquidSpan = tb - tf;
    return {
      deltaTb,
      deltaTf,
      tb,
      tf,
      liquidSpan,
    };
  }, [molality, solute.i]);

  const metrics: MetricSnapshot[] = [
    { label: "van 't Hoff Factor (i)", value: `${solute.i}`, unit: "particles" },
    { label: "Freezing Point (T_f)", value: calc.tf.toFixed(2), unit: "°C" },
    { label: "Boiling Point (T_b)", value: calc.tb.toFixed(2), unit: "°C" },
    { label: "Liquid Range", value: calc.liquidSpan.toFixed(2), unit: "°C" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSoluteId("nacl");
        setMolality(2.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Aqueous phase range thermometer and beaker with dissolved solute ions"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {solute.name} · m = {molality.toFixed(1)} mol/kg · i = {solute.i} (Effective Particles
              = {(solute.i * molality).toFixed(1)} m)
            </text>

            {/* Solution Beaker with Solute Ions */}
            <rect
              x="44"
              y="64"
              width="165"
              height="175"
              rx="8"
              fill="rgba(56, 189, 248, 0.14)"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <rect x="46" y="102" width="161" height="135" rx="6" fill="rgba(14, 165, 233, 0.28)" />
            <text
              x="126"
              y="255"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              Aqueous Solution ({molality.toFixed(1)} m)
            </text>

            {/* Solute particles blocking solvent escape */}
            {Array.from({ length: Math.min(36, Math.round(molality * solute.i * 3)) }).map(
              (_, idx) => {
                const col = idx % 6;
                const row = Math.floor(idx / 6);
                const cx = 64 + col * 24 + (row % 2) * 8;
                const cy = 118 + row * 19;
                const color = solute.i === 1 ? "#A78BFA" : idx % 2 === 0 ? "#F59E0B" : "#34D399";
                return <circle key={idx} cx={cx} cy={cy} r="5" fill={color} />;
              },
            )}

            {/* Temperature Range Bar Chart comparing Pure Water vs Solution */}
            <g transform="translate(245, 58)">
              <text x="0" y="10" className="fill-slate-300 text-[10.5px] font-mono font-semibold">
                Liquid Phase Window Comparison
              </text>

              {/* Pure Water Track (0°C to 100°C) */}
              <text x="0" y="46" className="fill-slate-400 text-[9.5px] font-mono">
                Pure H₂O (0°C – 100°C)
              </text>
              <rect x="0" y="54" width="275" height="22" rx="6" fill="#0F172A" stroke="#334155" />
              <rect x="55" y="54" width="170" height="22" rx="4" fill="#38BDF8" opacity="0.6" />
              <text x="55" y="88" textAnchor="middle" className="fill-sky-300 text-[9px] font-mono">
                0°C
              </text>
              <text
                x="225"
                y="88"
                textAnchor="middle"
                className="fill-sky-300 text-[9px] font-mono"
              >
                100°C
              </text>

              {/* Solution Widened Track */}
              <text x="0" y="118" className="fill-amber-300 text-[9.5px] font-mono">
                Solution ({calc.tf.toFixed(1)}°C – {calc.tb.toFixed(1)}°C)
              </text>
              <rect x="0" y="126" width="275" height="26" rx="6" fill="#0F172A" stroke="#334155" />
              {(() => {
                const leftShift = Math.min(48, calc.deltaTf * 1.45);
                const rightShift = Math.min(40, calc.deltaTb * 2.2);
                const xStart = 55 - leftShift;
                const width = 170 + leftShift + rightShift;
                return (
                  <>
                    <rect
                      x={xStart}
                      y="126"
                      width={width}
                      height="26"
                      rx="4"
                      fill="#F59E0B"
                      opacity="0.78"
                    />
                    <text
                      x={xStart}
                      y="166"
                      textAnchor="middle"
                      className="fill-amber-300 text-[9.5px] font-mono font-semibold"
                    >
                      {calc.tf.toFixed(1)}°C
                    </text>
                    <text
                      x={xStart + width}
                      y="166"
                      textAnchor="middle"
                      className="fill-amber-300 text-[9.5px] font-mono font-semibold"
                    >
                      {calc.tb.toFixed(1)}°C
                    </text>
                  </>
                );
              })()}

              {/* Shift Cards */}
              <text x="0" y="192" className="fill-sky-300 text-[10px] font-mono">
                ΔT_f Depression = −{calc.deltaTf.toFixed(2)} °C | ΔT_b Elevation = +
                {calc.deltaTb.toFixed(2)} °C
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Colligative Effect Comparison Across Solutes at {molality.toFixed(1)} m
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              K_b = 0.512 · K_f = 1.86 °C/m
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            {(["urea", "nacl", "cacl2"] as const).map((k) => {
              const s = SOLUTES[k];
              const dTf = s.i * 1.86 * molality;
              const dTb = s.i * 0.512 * molality;
              const active = k === soluteId;
              return (
                <div
                  key={k}
                  className={`p-2.5 rounded-xl border ${
                    active
                      ? "bg-[var(--card)] border-[var(--ember)]"
                      : "bg-[var(--parchment)] border-[var(--border)]"
                  }`}
                >
                  <div className="text-[10px] text-[var(--muted-foreground)]">
                    {s.name} (i={s.i})
                  </div>
                  <div className="text-sky-600 dark:text-sky-400 font-semibold mt-0.5">
                    T_f = {(-dTf).toFixed(1)}°C
                  </div>
                  <div className="text-amber-600 dark:text-amber-400 font-semibold">
                    T_b = {(100 + dTb).toFixed(1)}°C
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Dissolved Solute &amp; Dissociation
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["urea", "nacl", "cacl2"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSoluteId(k)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    soluteId === k
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {k === "urea" ? "Urea (i=1)" : k === "nacl" ? "NaCl (i=2)" : "CaCl₂ (i=3)"}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solution Molality (m)</span>
              <span className="font-mono text-[var(--foreground)]">
                {molality.toFixed(1)} mol/kg
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={5.0}
              step={0.2}
              value={molality}
              onChange={(e) => setMolality(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Vapor Pressure Lowering (${solute.formula})`}
      dynamicInsightBody={`At ${molality.toFixed(1)} mol/kg, dissolved particles dilute surface water molecules, lowering freezing point to ${calc.tf.toFixed(2)} °C and raising boiling point to ${calc.tb.toFixed(2)} °C.`}
      observationSummary={`${solute.name} at ${molality.toFixed(1)}m: i=${solute.i}, Tf=${calc.tf.toFixed(2)}C, Tb=${calc.tb.toFixed(2)}C`}
      onSaveObservation={onSaveObservation}
    />
  );
}
