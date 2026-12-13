import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type ElectrolyteMode = "cuso4" | "brine";

interface ElectrolysisBrineCopperSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ElectrolysisBrineCopperSim({ onSaveObservation }: ElectrolysisBrineCopperSimProps) {
  const topic = TOPIC_MAP["electrolysis-brine-copper"];
  const [electrolyte, setElectrolyte] = useState<ElectrolyteMode>("cuso4");
  const [currentA, setCurrentA] = useState(2.5);
  const [minutes, setMinutes] = useState(20);

  const calc = useMemo(() => {
    const F = 96485;
    const tSec = minutes * 60;
    const chargeC = currentA * tSec;
    if (electrolyte === "cuso4") {
      const mCopperG = (63.55 * chargeC) / (2 * F);
      return {
        chargeC,
        cathodeProduct: `Cu plated (${mCopperG.toFixed(2)} g)`,
        anodeProduct: "O₂ gas bubbles",
        cathodeEq: "Cu²⁺(aq) + 2e⁻ → Cu(s)",
        anodeEq: "4OH⁻(aq) → O₂(g) + 2H₂O + 4e⁻",
        massVal: mCopperG.toFixed(2),
        massUnit: "g Cu",
      };
    }
    const mCl2G = (70.9 * chargeC) / (2 * F);
    return {
      chargeC,
      cathodeProduct: "H₂ gas + NaOH(aq)",
      anodeProduct: `Cl₂ gas (${mCl2G.toFixed(2)} g)`,
      cathodeEq: "2H⁺(aq) + 2e⁻ → H₂(g)",
      anodeEq: "2Cl⁻(aq) → Cl₂(g) + 2e⁻",
      massVal: mCl2G.toFixed(2),
      massUnit: "g Cl₂",
    };
  }, [electrolyte, currentA, minutes]);

  const metrics: MetricSnapshot[] = [
    { label: "Total Charge (Q = It)", value: calc.chargeC.toFixed(0), unit: "C" },
    { label: "Cathode (−) Product", value: calc.cathodeProduct, unit: undefined },
    { label: "Anode (+) Product", value: calc.anodeProduct, unit: undefined },
    { label: "Faraday Deposit", value: calc.massVal, unit: calc.massUnit },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setElectrolyte("cuso4");
        setCurrentA(2.5);
        setMinutes(20);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Electrolysis cell showing cation and anion migration"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {electrolyte === "cuso4"
                ? "Aqueous CuSO₄ (Inert Carbon Electrodes)"
                : "Concentrated Brine NaCl(aq)"}{" "}
              · I = {currentA.toFixed(1)} A · Q = {calc.chargeC.toFixed(0)} C
            </text>

            {/* DC Power Supply */}
            <rect
              x="235"
              y="34"
              width="90"
              height="28"
              rx="6"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="1.6"
            />
            <text
              x="280"
              y="52"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              DC {currentA.toFixed(1)}A
            </text>
            <path d="M 235 48 L 175 48 L 175 88" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
            <path d="M 325 48 L 385 48 L 385 88" fill="none" stroke="#EF4444" strokeWidth="2.2" />

            {/* Electrolyte Tank */}
            <rect
              x="115"
              y="95"
              width="330"
              height="150"
              rx="10"
              fill={electrolyte === "cuso4" ? "#0284C7" : "#334155"}
              fillOpacity="0.32"
              stroke="#64748B"
              strokeWidth="2.5"
            />

            {/* Cathode (-) */}
            <rect
              x="165"
              y="88"
              width="20"
              height="125"
              rx="3"
              fill={electrolyte === "cuso4" ? "#D97706" : "#475569"}
              stroke="#38BDF8"
              strokeWidth="1.6"
            />
            <text
              x="175"
              y="232"
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono"
            >
              Cathode (−)
            </text>

            {/* Anode (+) */}
            <rect
              x="375"
              y="88"
              width="20"
              height="125"
              rx="3"
              fill="#475569"
              stroke="#F87171"
              strokeWidth="1.6"
            />
            <text
              x="385"
              y="232"
              textAnchor="middle"
              className="fill-rose-300 text-[11px] font-mono"
            >
              Anode (+)
            </text>

            {/* Cation & Anion Arrows */}
            <circle cx="235" cy="145" r="12" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" />
            <text x="235" y="149" textAnchor="middle" className="fill-sky-200 text-[9px] font-mono">
              {electrolyte === "cuso4" ? "Cu²⁺" : "H⁺"}
            </text>
            <text x="210" y="149" className="fill-sky-300 text-[12px]">
              ←
            </text>

            <circle cx="325" cy="175" r="12" fill="#F87171" fillOpacity="0.3" stroke="#F87171" />
            <text
              x="325"
              y="179"
              textAnchor="middle"
              className="fill-rose-200 text-[9px] font-mono"
            >
              {electrolyte === "cuso4" ? "OH⁻" : "Cl⁻"}
            </text>
            <text x="346" y="179" className="fill-rose-300 text-[12px]">
              →
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Half-Cell Ionic Equations (OIL RIG)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Q = {calc.chargeC.toFixed(0)} C
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Cathode Reduction (−)
              </div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">{calc.cathodeEq}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Anode Oxidation (+)</div>
              <div className="font-semibold text-rose-600 dark:text-rose-400">{calc.anodeEq}</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setElectrolyte("cuso4")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                electrolyte === "cuso4"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              CuSO₄(aq)
            </button>
            <button
              type="button"
              onClick={() => setElectrolyte("brine")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                electrolyte === "brine"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Brine NaCl(aq)
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cell Current (I)</span>
              <span className="font-mono text-[var(--foreground)]">{currentA.toFixed(1)} A</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6.0}
              step={0.5}
              value={currentA}
              onChange={(e) => setCurrentA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Electrolysis Duration (t)
              </span>
              <span className="font-mono text-[var(--foreground)]">{minutes} min</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Faraday Deposition: ${calc.massVal} ${calc.massUnit}`}
      dynamicInsightBody={`Passing ${currentA.toFixed(1)} A for ${minutes} minutes delivers ${calc.chargeC.toFixed(0)} Coulombs (${(calc.chargeC / 96485).toFixed(3)} Faradays). Notice product mass doubles if either current or time doubles.`}
      observationSummary={`Electrolysis (${electrolyte}): I=${currentA}A, t=${minutes}min, deposit=${calc.massVal}${calc.massUnit}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
