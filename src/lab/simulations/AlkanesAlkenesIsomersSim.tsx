import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

const PREFIXES: Record<number, string> = { 2: "Eth", 3: "Prop", 4: "But", 5: "Pent" };

interface AlkanesAlkenesIsomersSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function AlkanesAlkenesIsomersSim({ onSaveObservation }: AlkanesAlkenesIsomersSimProps) {
  const topic = TOPIC_MAP["alkanes-alkenes-isomers"];
  const [carbons, setCarbons] = useState(4);
  const [series, setSeries] = useState<"alkane" | "alkene">("alkene");
  const [branched, setBranched] = useState(false);

  const calc = useMemo(() => {
    const hCount = series === "alkane" ? 2 * carbons + 2 : 2 * carbons;
    const prefix = PREFIXES[carbons] ?? "But";
    const baseName = `${prefix}${series === "alkane" ? "ane" : "ene"}`;
    const isomerName =
      branched && carbons === 4 && series === "alkane"
        ? "2-Methylpropane (Isobutane)"
        : branched && carbons === 4 && series === "alkene"
          ? "2-Methylpropene"
          : branched && carbons === 5
            ? `2-Methylbut${series === "alkane" ? "ane" : "ene"}`
            : baseName;
    const formula = `C${carbons}H${hCount}`;
    const molarMass = carbons * 12 + hCount * 1;
    const bromineTest = series === "alkene" ? "Decolorizes (Colorless!)" : "Stays Orange-Brown";
    return { hCount, isomerName, formula, molarMass, bromineTest };
  }, [carbons, series, branched]);

  const metrics: MetricSnapshot[] = [
    { label: "IUPAC Name", value: calc.isomerName, unit: undefined },
    { label: "Molecular Formula", value: calc.formula, unit: `${calc.molarMass} g/mol` },
    {
      label: "Saturation",
      value: series === "alkane" ? "Saturated (C–C)" : "Unsaturated (C=C)",
      unit: undefined,
    },
    { label: "Bromine Water Test", value: calc.bromineTest, unit: undefined },
  ];

  const mainCarbons = branched && carbons >= 4 ? carbons - 1 : carbons;
  const cxStart = 280 - ((mainCarbons - 1) * 74) / 2;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCarbons(4);
        setSeries("alkene");
        setBranched(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Structural formula of alkane or alkene hydrocarbon and bromine test tube"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {calc.isomerName} ({calc.formula}) · Br₂(aq) Test: {calc.bromineTest}
            </text>

            {/* Carbon Backbone */}
            {Array.from({ length: mainCarbons }).map((_, i) => {
              const x = cxStart + i * 74;
              const y = 135;
              const nextX = x + 74;
              const isDouble = series === "alkene" && i === 0;
              return (
                <g key={i}>
                  {i < mainCarbons - 1 &&
                    (isDouble ? (
                      <>
                        <line
                          x1={x + 14}
                          y1={y - 4}
                          x2={nextX - 14}
                          y2={y - 4}
                          stroke="#F59E0B"
                          strokeWidth="3"
                        />
                        <line
                          x1={x + 14}
                          y1={y + 4}
                          x2={nextX - 14}
                          y2={y + 4}
                          stroke="#F59E0B"
                          strokeWidth="3"
                        />
                      </>
                    ) : (
                      <line
                        x1={x + 14}
                        y1={y}
                        x2={nextX - 14}
                        y2={y}
                        stroke="#94A3B8"
                        strokeWidth="3"
                      />
                    ))}
                  <circle
                    cx={x}
                    cy={y}
                    r="15"
                    fill="#1E293B"
                    stroke={isDouble || (series === "alkene" && i === 1) ? "#F59E0B" : "#38BDF8"}
                    strokeWidth="2.2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    className="fill-white text-[12px] font-mono font-bold"
                  >
                    C
                  </text>

                  {/* Top H */}
                  <line x1={x} y1={y - 15} x2={x} y2={y - 42} stroke="#64748B" strokeWidth="1.8" />
                  <circle
                    cx={x}
                    cy={y - 52}
                    r="9"
                    fill="#0F172A"
                    stroke="#64748B"
                    strokeWidth="1.4"
                  />
                  <text
                    x={x}
                    y={y - 48}
                    textAnchor="middle"
                    className="fill-slate-300 text-[10px] font-mono"
                  >
                    H
                  </text>

                  {/* Bottom H or Branch Methyl */}
                  {branched && carbons >= 4 && i === 1 ? (
                    <>
                      <line
                        x1={x}
                        y1={y + 15}
                        x2={x}
                        y2={y + 44}
                        stroke="#10B981"
                        strokeWidth="2.2"
                      />
                      <circle
                        cx={x}
                        cy={y + 58}
                        r="14"
                        fill="#064E3B"
                        stroke="#10B981"
                        strokeWidth="1.8"
                      />
                      <text
                        x={x}
                        y={y + 62}
                        textAnchor="middle"
                        className="fill-emerald-200 text-[10px] font-mono"
                      >
                        CH₃
                      </text>
                    </>
                  ) : (
                    !isDouble &&
                    !(series === "alkene" && i === 1) && (
                      <>
                        <line
                          x1={x}
                          y1={y + 15}
                          x2={x}
                          y2={y + 42}
                          stroke="#64748B"
                          strokeWidth="1.8"
                        />
                        <circle
                          cx={x}
                          cy={y + 52}
                          r="9"
                          fill="#0F172A"
                          stroke="#64748B"
                          strokeWidth="1.4"
                        />
                        <text
                          x={x}
                          y={y + 56}
                          textAnchor="middle"
                          className="fill-slate-300 text-[10px] font-mono"
                        >
                          H
                        </text>
                      </>
                    )
                  )}
                </g>
              );
            })}

            {/* Bromine Test Tube Indicator */}
            <rect
              x="465"
              y="75"
              width="44"
              height="145"
              rx="18"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="2"
            />
            <rect
              x="468"
              y="125"
              width="38"
              height="90"
              rx="14"
              fill={series === "alkene" ? "#E2E8F0" : "#EA580C"}
              fillOpacity={series === "alkene" ? 0.18 : 0.78}
            />
            <text
              x="487"
              y="236"
              textAnchor="middle"
              className="fill-slate-300 text-[9px] font-mono"
            >
              Br₂(aq)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Homologous Series &amp; General Formula
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {series === "alkane" ? "C_n H_(2n+2)" : "C_n H_2n"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Reaction Mechanism</div>
              <div className="font-semibold text-[var(--foreground)]">
                {series === "alkene"
                  ? "Electrophilic Addition across C=C"
                  : "Slow UV Free-Radical Substitution"}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Isomerism</div>
              <div className="font-semibold text-[var(--foreground)]">
                {carbons >= 4
                  ? branched
                    ? "Branched Chain Isomer"
                    : "Straight-Chain n-Isomer"
                  : "No Chain Isomer (n < 4)"}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSeries("alkane")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                series === "alkane"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Alkane (C–C)
            </button>
            <button
              type="button"
              onClick={() => setSeries("alkene")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                series === "alkene"
                  ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Alkene (C=C)
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Carbon Chain Length (n)</span>
              <span className="font-mono text-[var(--foreground)]">{carbons} Carbons</span>
            </div>
            <input
              type="range"
              min={2}
              max={5}
              step={1}
              value={carbons}
              onChange={(e) => setCarbons(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          {carbons >= 4 && (
            <button
              type="button"
              onClick={() => setBranched((b) => !b)}
              className={`w-full py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                branched
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Structure: {branched ? "Branched Methyl Isomer" : "Unbranched Straight Chain"}
            </button>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${calc.isomerName} (${calc.formula})`}
      dynamicInsightBody={
        series === "alkene"
          ? `The reactive C=C π bond breaks open immediately when shaken with orange bromine water, forming a colorless dibromoalkane (${calc.formula}Br₂).`
          : `All single C–C bonds are saturated with maximum hydrogens (${calc.formula}), leaving orange bromine water unreacted in normal room light.`
      }
      observationSummary={`Organic: ${calc.isomerName} (${calc.formula}), Br2=${calc.bromineTest}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
