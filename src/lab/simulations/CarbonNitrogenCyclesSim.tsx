import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CarbonNitrogenCyclesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CarbonNitrogenCyclesSim({ onSaveObservation }: CarbonNitrogenCyclesSimProps) {
  const topic = TOPIC_MAP["carbon-nitrogen-cycles"];
  const [cycleMode, setCycleMode] = useState<"carbon" | "nitrogen">("carbon");
  const [emissionsGt, setEmissionsGt] = useState(9);
  const [forestCoverPct, setForestCoverPct] = useState(60);
  const [soilBacteriaPct, setSoilBacteriaPct] = useState(75);

  const calc = useMemo(() => {
    const plantUptake = Math.round((forestCoverPct / 100) * 12);
    const netCo2Delta = emissionsGt + 4 - plantUptake;
    const atmCo2Ppm = Math.max(280, Math.round(350 + netCo2Delta * 14));
    const nitrateAvailability = Math.round(soilBacteriaPct * 0.7 + forestCoverPct * 0.3);
    return { plantUptake, netCo2Delta, atmCo2Ppm, nitrateAvailability };
  }, [emissionsGt, forestCoverPct, soilBacteriaPct]);

  const metrics: MetricSnapshot[] =
    cycleMode === "carbon"
      ? [
          { label: "Fossil Emissions", value: `${emissionsGt}`, unit: "GtC/yr" },
          { label: "Forest Sink Uptake", value: `${calc.plantUptake}`, unit: "GtC/yr" },
          {
            label: "Net Atmospheric Flux",
            value: `${calc.netCo2Delta >= 0 ? "+" : ""}${calc.netCo2Delta}`,
            unit: "GtC/yr",
          },
          { label: "Atmospheric CO₂", value: `${calc.atmCo2Ppm}`, unit: "ppm" },
        ]
      : [
          { label: "Soil Nitrogen Fixation", value: `${soilBacteriaPct}%`, unit: "Rhizobium" },
          { label: "Forest Biomass Demand", value: `${forestCoverPct}%`, unit: undefined },
          { label: "Available Soil NO₃⁻", value: `${calc.nitrateAvailability}`, unit: "mg/kg" },
          { label: "Air N₂ Reservoir", value: "78%", unit: "Inert N≡N" },
        ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCycleMode("carbon");
        setEmissionsGt(9);
        setForestCoverPct(60);
        setSoilBacteriaPct(75);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Carbon and nitrogen biogeochemical reservoir cycle"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {cycleMode === "carbon"
                ? `Carbon Cycle · Atmospheric CO₂ = ${calc.atmCo2Ppm} ppm · Net Flux = ${calc.netCo2Delta >= 0 ? "+" : ""}${calc.netCo2Delta} GtC/yr`
                : `Nitrogen Cycle · Bacteria Fixing N₂ → NH₃ → NO₃⁻ · Soil Nitrate = ${calc.nitrateAvailability} mg/kg`}
            </text>

            {/* Atmosphere Box */}
            <rect
              x="175"
              y="42"
              width="210"
              height="52"
              rx="10"
              fill="#1E3A8A"
              fillOpacity="0.45"
              stroke="#38BDF8"
              strokeWidth="1.8"
            />
            <text
              x="280"
              y="65"
              textAnchor="middle"
              className="fill-sky-200 text-[12px] font-semibold"
            >
              {cycleMode === "carbon"
                ? `Atmosphere (CO₂: ${calc.atmCo2Ppm} ppm)`
                : "Atmosphere (78% N₂ Gas)"}
            </text>
            <text x="280" y="83" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              {cycleMode === "carbon"
                ? "Greenhouse Reservoir"
                : "Requires Lightning / Bacteria to Fix"}
            </text>

            {/* Plants / Producers */}
            <rect
              x="45"
              y="155"
              width="170"
              height="65"
              rx="10"
              fill="#064E3B"
              fillOpacity="0.45"
              stroke="#10B981"
              strokeWidth="1.8"
            />
            <text
              x="130"
              y="182"
              textAnchor="middle"
              className="fill-emerald-200 text-[12px] font-semibold"
            >
              Forests &amp; Crops ({forestCoverPct}%)
            </text>
            <text
              x="130"
              y="202"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              {cycleMode === "carbon"
                ? `Photosynthesis −${calc.plantUptake} GtC`
                : "Absorb NO₃⁻ for Proteins & DNA"}
            </text>

            {/* Right Reservoir: Fossil/Oceans OR Soil Bacteria */}
            <rect
              x="345"
              y="155"
              width="170"
              height="65"
              rx="10"
              fill="#451A03"
              fillOpacity="0.45"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            <text
              x="430"
              y="182"
              textAnchor="middle"
              className="fill-amber-200 text-[12px] font-semibold"
            >
              {cycleMode === "carbon"
                ? `Combustion (+${emissionsGt} GtC)`
                : `Soil Fixers (${soilBacteriaPct}%)`}
            </text>
            <text
              x="430"
              y="202"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              {cycleMode === "carbon"
                ? "Fossil Fuels + Respiration"
                : "Rhizobium + Nitrifying Microbes"}
            </text>

            {/* Connecting Arrows */}
            <path d="M 215 94 L 145 150" stroke="#10B981" strokeWidth="2.4" strokeDasharray="4 3" />
            <path d="M 420 150 L 345 94" stroke="#F59E0B" strokeWidth="2.4" />
            <path d="M 340 190 L 220 190" stroke="#38BDF8" strokeWidth="2.2" />
            <text
              x="280"
              y="246"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              {cycleMode === "carbon"
                ? "Photosynthesis removes CO₂ while fossil fuel burning and respiration return it"
                : "Soil bacteria convert inert N₂ into plant-usable nitrates while denitrifiers return N₂"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reservoir Equilibrium Balance
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {cycleMode === "carbon"
                ? calc.netCo2Delta > 2
                  ? "Net Atmospheric Build-Up"
                  : "Near Carbon Balance"
                : "Microbial Nitrogen Loop"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Carbon Balance (Sink vs Source)
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {calc.plantUptake} vs {emissionsGt + 4} GtC/yr
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Soil Nitrate Fertility
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.nitrateAvailability} mg/kg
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
              onClick={() => setCycleMode("carbon")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                cycleMode === "carbon"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Carbon Cycle
            </button>
            <button
              type="button"
              onClick={() => setCycleMode("nitrogen")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                cycleMode === "nitrogen"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Nitrogen Cycle
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Forest Cover (Photosynthesis Sink)
              </span>
              <span className="font-mono text-[var(--foreground)]">{forestCoverPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={forestCoverPct}
              onChange={(e) => setForestCoverPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          {cycleMode === "carbon" ? (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">
                  Fossil Combustion Emissions
                </span>
                <span className="font-mono text-[var(--foreground)]">{emissionsGt} GtC/yr</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={1}
                value={emissionsGt}
                onChange={(e) => setEmissionsGt(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          ) : (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">
                  Nitrogen-Fixing Bacteria Activity
                </span>
                <span className="font-mono text-[var(--foreground)]">{soilBacteriaPct}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={soilBacteriaPct}
                onChange={(e) => setSoilBacteriaPct(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        cycleMode === "carbon"
          ? `Carbon Flux: ${calc.netCo2Delta >= 0 ? "+" : ""}${calc.netCo2Delta} GtC/yr`
          : `Biological Nitrogen Fixation (${soilBacteriaPct}%)`
      }
      dynamicInsightBody={
        cycleMode === "carbon"
          ? `With ${forestCoverPct}% forest cover absorbing ${calc.plantUptake} GtC/yr against ${emissionsGt} GtC/yr combustion + 4 GtC respiration, atmospheric CO₂ settles around ${calc.atmCo2Ppm} ppm.`
          : "Plants cannot directly breathe atmospheric N₂ because of its strong triple bond—root-nodule bacteria (Rhizobium) and lightning convert N₂ into absorbable ammonium and nitrates."
      }
      observationSummary={`Bio Cycle (${cycleMode}): forests=${forestCoverPct}%, CO2=${calc.atmCo2Ppm}ppm, NO3=${calc.nitrateAvailability}mg/kg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
