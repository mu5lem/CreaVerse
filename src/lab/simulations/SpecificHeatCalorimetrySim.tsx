import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type MetalKey = "copper" | "iron" | "aluminum";

const METALS: Record<MetalKey, { label: string; c: number; color: string }> = {
  copper: { label: "Copper (c = 385)", c: 385, color: "#D97706" },
  iron: { label: "Iron (c = 450)", c: 450, color: "#64748B" },
  aluminum: { label: "Aluminum (c = 900)", c: 900, color: "#94A3B8" },
};

interface SpecificHeatCalorimetrySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SpecificHeatCalorimetrySim({ onSaveObservation }: SpecificHeatCalorimetrySimProps) {
  const topic = TOPIC_MAP["specific-heat-calorimetry"];
  const [metal, setMetal] = useState<MetalKey>("aluminum");
  const [metalMassG, setMetalMassG] = useState(200);
  const [metalTempC, setMetalTempC] = useState(100);
  const [waterMassG, setWaterMassG] = useState(250);

  const waterTemp0 = 20;
  const cWater = 4184;

  const calc = useMemo(() => {
    const cMetal = METALS[metal].c;
    const capM = (metalMassG / 1000) * cMetal;
    const capW = (waterMassG / 1000) * cWater;
    const tEq = (capM * metalTempC + capW * waterTemp0) / (capM + capW);
    const heatTransferredJ = capW * (tEq - waterTemp0);
    return { cMetal, tEq, heatTransferredJ };
  }, [metal, metalMassG, metalTempC, waterMassG]);

  const metrics: MetricSnapshot[] = [
    { label: "Metal Specific Heat", value: `${calc.cMetal}`, unit: "J/(kg·K)" },
    { label: "Initial Water Temp", value: `${waterTemp0.toFixed(1)}`, unit: "°C" },
    { label: "Equilibrium Temp (T_f)", value: calc.tEq.toFixed(2), unit: "°C" },
    { label: "Heat Absorbed (Q)", value: (calc.heatTransferredJ / 1000).toFixed(2), unit: "kJ" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMetal("aluminum");
        setMetalMassG(200);
        setMetalTempC(100);
        setWaterMassG(250);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Insulated water calorimeter reaching thermal equilibrium with hot metal block"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Calorimeter Thermal Mixing · Hot {METALS[metal].label} ({metalTempC}°C) + Water (20°C)
              → T_eq = {calc.tEq.toFixed(2)} °C
            </text>

            {/* Insulated Calorimeter Cup */}
            <rect
              x="95"
              y="68"
              width="175"
              height="170"
              rx="10"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="3"
            />
            <rect
              x="106"
              y="108"
              width="153"
              height="122"
              rx="4"
              fill="#0284C7"
              fillOpacity="0.42"
            />

            {/* Submerged Metal Block */}
            <rect
              x="155"
              y="162"
              width="54"
              height="54"
              rx="4"
              fill={METALS[metal].color}
              stroke="#F8FAFC"
              strokeWidth="1.5"
            />
            <text
              x="182"
              y="193"
              textAnchor="middle"
              className="fill-white text-[10px] font-mono font-bold"
            >
              {metalMassG}g
            </text>

            {/* Thermometer */}
            <rect
              x="232"
              y="52"
              width="10"
              height="150"
              rx="5"
              fill="#0F172A"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            <rect
              x="235"
              y={200 - (calc.tEq / 100) * 130}
              width="4"
              height={(calc.tEq / 100) * 130}
              fill="#EF4444"
            />
            <circle cx="237" cy="204" r="8" fill="#EF4444" />

            {/* Right: Temperature Equilibrium Plot */}
            <line x1="320" y1="220" x2="520" y2="220" stroke="#475569" strokeWidth="1.4" />
            <line x1="320" y1="65" x2="320" y2="220" stroke="#475569" strokeWidth="1.4" />

            {/* Metal cooling curve */}
            <path
              d={`M 320 ${220 - (metalTempC / 130) * 145} Q 390 ${220 - (calc.tEq / 130) * 145 - 8} 510 ${220 - (calc.tEq / 130) * 145}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            {/* Water warming curve */}
            <path
              d={`M 320 ${220 - (waterTemp0 / 130) * 145} Q 390 ${220 - (calc.tEq / 130) * 145 + 6} 510 ${220 - (calc.tEq / 130) * 145}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.4"
            />
            <text
              x="510"
              y={220 - (calc.tEq / 130) * 145 - 8}
              textAnchor="end"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              T_eq = {calc.tEq.toFixed(1)}°C
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Thermal Energy Balance (Q_lost = Q_gained)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Q = {(calc.heatTransferredJ / 1000).toFixed(2)} kJ
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Metal ΔT (Cool Down)</div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">
                −{(metalTempC - calc.tEq).toFixed(2)} °C
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Water ΔT (Warm Up)</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                +{(calc.tEq - waterTemp0).toFixed(2)} °C
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(["copper", "iron", "aluminum"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetal(m)}
                className={`py-1.5 text-xs capitalize font-medium rounded-lg border cursor-pointer ${
                  metal === m
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Metal Mass</span>
              <span className="font-mono text-[var(--foreground)]">{metalMassG} g</span>
            </div>
            <input
              type="range"
              min={50}
              max={500}
              step={25}
              value={metalMassG}
              onChange={(e) => setMetalMassG(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Initial Metal Temp</span>
              <span className="font-mono text-[var(--foreground)]">{metalTempC} °C</span>
            </div>
            <input
              type="range"
              min={50}
              max={120}
              step={5}
              value={metalTempC}
              onChange={(e) => setMetalTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Calorimeter Water Mass</span>
              <span className="font-mono text-[var(--foreground)]">{waterMassG} g</span>
            </div>
            <input
              type="range"
              min={100}
              max={500}
              step={25}
              value={waterMassG}
              onChange={(e) => setWaterMassG(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why Water Barely Warms (+${(calc.tEq - waterTemp0).toFixed(1)} °C)`}
      dynamicInsightBody={`Although ${metal} drops by ${(metalTempC - calc.tEq).toFixed(1)} °C, water’s huge specific heat capacity (4184 J/kg·K vs. ${calc.cMetal} J/kg·K) absorbs ${(calc.heatTransferredJ / 1000).toFixed(2)} kJ with only a ${(calc.tEq - waterTemp0).toFixed(1)} °C rise.`}
      observationSummary={`Calorimetry: ${metal} ${metalMassG}g@${metalTempC}C in ${waterMassG}g H2O -> Teq=${calc.tEq.toFixed(2)}C`}
      onSaveObservation={onSaveObservation}
    />
  );
}
