import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MixturesSolutionsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SOLUTES = [
  { id: "kno3", name: "Potassium Nitrate (KNO₃)", base: 14, slope: 1.55, color: "#38BDF8" },
  { id: "sugar", name: "Sucrose Sugar", base: 179, slope: 2.3, color: "#F59E0B" },
  { id: "nacl", name: "Table Salt (NaCl)", base: 35.6, slope: 0.04, color: "#E2E8F0" },
];

export function MixturesSolutionsSim({ onSaveObservation }: MixturesSolutionsSimProps) {
  const topic = TOPIC_MAP["mixtures-solutions"];
  const [soluteId, setSoluteId] = useState("kno3");
  const [tempC, setTempC] = useState(45);
  const [addedGrams, setAddedGrams] = useState(70);

  const sol = useMemo(() => SOLUTES.find((s) => s.id === soluteId) ?? SOLUTES[0], [soluteId]);
  const maxSolubility = useMemo(() => {
    if (sol.id === "kno3") return sol.base * Math.exp(0.025 * tempC);
    if (sol.id === "sugar") return sol.base + sol.slope * tempC;
    return sol.base + sol.slope * tempC;
  }, [sol, tempC]);

  const dissolvedG = Math.min(addedGrams, maxSolubility);
  const precipitateG = Math.max(0, addedGrams - maxSolubility);
  const saturated = precipitateG > 0.2;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const maxY = sol.id === "sugar" ? 460 : 250;
    for (let t = 0; t <= 100; t += 5) {
      const s = sol.id === "kno3" ? sol.base * Math.exp(0.025 * t) : sol.base + sol.slope * t;
      const x = 44 + (t / 100) * 530;
      const y = 132 - Math.min(1, s / maxY) * 106;
      pts.push(`${t === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [sol]);

  const maxYAxis = sol.id === "sugar" ? 460 : 250;
  const curX = 44 + (tempC / 100) * 530;
  const curY = 132 - Math.min(1, addedGrams / maxYAxis) * 106;

  const metrics: MetricSnapshot[] = [
    { label: "Solubility Limit", value: maxSolubility.toFixed(1), unit: "g/100g" },
    { label: "Dissolved Mass", value: dissolvedG.toFixed(1), unit: "g" },
    { label: "Undissolved Crystal", value: precipitateG.toFixed(1), unit: "g" },
    { label: "State", value: saturated ? "Saturated" : "Unsaturated", unit: undefined },
  ];

  const dissolvedCount = Math.min(36, Math.round((dissolvedG / 180) * 32));
  const crystalCount = Math.min(28, Math.round((precipitateG / 140) * 28));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSoluteId("kno3");
        setTempC(45);
        setAddedGrams(70);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 600 260"
            className="w-full h-full"
            role="img"
            aria-label="Solution beaker showing dissolved ions and solid precipitate"
          >
            <rect
              x="170"
              y="34"
              width="260"
              height="198"
              rx="12"
              fill="rgba(14, 165, 233, 0.22)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {/* Dissolved ions */}
            {Array.from({ length: dissolvedCount }).map((_, i) => {
              const px = 190 + ((i * 53 + 19) % 220);
              const py = 54 + ((i * 37 + 11) % 140);
              return <circle key={i} cx={px} cy={py} r="4.5" fill={sol.color} fillOpacity="0.85" />;
            })}

            {/* Undissolved crystals resting at bottom */}
            {Array.from({ length: crystalCount }).map((_, i) => {
              const px = 186 + ((i * 19) % 224);
              const py = 216 - Math.floor(i / 12) * 8;
              return (
                <rect
                  key={`c-${i}`}
                  x={px}
                  y={py}
                  width="8"
                  height="8"
                  rx="1.5"
                  fill="#F8FAFC"
                  stroke={sol.color}
                  strokeWidth="1.2"
                />
              );
            })}

            <text x="300" y="24" textAnchor="middle" className="fill-slate-200 text-xs font-mono">
              100 g Water @ {tempC} °C ·{" "}
              {saturated ? "Saturated (Excess Crystals at Bottom)" : "Unsaturated (All Dissolved)"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Solubility Curve (g solute per 100 g H₂O vs. Temperature)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Max @ {tempC}°C: {maxSolubility.toFixed(1)} g
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Solubility limit curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 °C
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100 °C
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Solute Compound
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {SOLUTES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSoluteId(s.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    soluteId === s.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Water Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              step={5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solute Added</span>
              <span className="font-mono text-[var(--foreground)]">{addedGrams} g</span>
            </div>
            <input
              type="range"
              min={10}
              max={240}
              step={5}
              value={addedGrams}
              onChange={(e) => setAddedGrams(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={saturated ? "Saturated Solution + Precipitate" : "Unsaturated Solution"}
      dynamicInsightBody={
        saturated
          ? `At ${tempC} °C, 100 g of water holds at most ${maxSolubility.toFixed(
              1,
            )} g of ${sol.name.split(" ")[0]}. The extra ${precipitateG.toFixed(
              1,
            )} g settles on the bottom—heat the water to dissolve more!`
          : `All ${addedGrams} g dissolved cleanly because you are still ${(
              maxSolubility - addedGrams
            ).toFixed(1)} g below the saturation curve.`
      }
      observationSummary={`${sol.name.split(" ")[0]} @ ${tempC}°C, ${addedGrams}g added -> ${dissolvedG.toFixed(1)}g dissolved, ${precipitateG.toFixed(1)}g solid`}
      onSaveObservation={onSaveObservation}
    />
  );
}
