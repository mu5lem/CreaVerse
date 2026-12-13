import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ArchimedesUpthrustSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ArchimedesUpthrustSim({ onSaveObservation }: ArchimedesUpthrustSimProps) {
  const topic = TOPIC_MAP["archimedes-upthrust"];
  const [blockMassKg, setBlockMassKg] = useState(2.5);
  const [blockVolumeL, setBlockVolumeL] = useState(1.2); // 1 L = 0.001 m^3
  const [submergedPct, setSubmergedPct] = useState(100);
  const [fluidDensity, setFluidDensity] = useState(1000); // kg/m^3

  const weightAirN = Number((blockMassKg * 9.8).toFixed(2));
  const submergedVolM3 = (blockVolumeL / 1000) * (submergedPct / 100);
  const upthrustN = Number((fluidDensity * submergedVolM3 * 9.8).toFixed(2));
  const apparentWeightN = Number(Math.max(0, weightAirN - upthrustN).toFixed(2));
  const displacedMassKg = Number((fluidDensity * submergedVolM3).toFixed(2));

  const depthCurve = useMemo(() => {
    const pts: string[] = [];
    const maxW = Math.max(weightAirN, fluidDensity * (blockVolumeL / 1000) * 9.8 + 2);
    for (let s = 0; s <= 100; s += 5) {
      const b = fluidDensity * ((blockVolumeL / 1000) * (s / 100)) * 9.8;
      const app = Math.max(0, weightAirN - b);
      const x = 44 + (s / 100) * 530;
      const y = 132 - (app / maxW) * 106;
      pts.push(`${s === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { path: pts.join(" "), maxW };
  }, [blockVolumeL, fluidDensity, weightAirN]);

  const metrics: MetricSnapshot[] = [
    { label: "Weight in Air (W)", value: weightAirN.toFixed(2), unit: "N" },
    { label: "Apparent Weight (W′)", value: apparentWeightN.toFixed(2), unit: "N" },
    { label: "Buoyant Upthrust", value: upthrustN.toFixed(2), unit: "N" },
    { label: "Displaced Fluid", value: displacedMassKg.toFixed(2), unit: "kg" },
  ];

  const blockTopY = 82 + (submergedPct / 100) * 86;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBlockMassKg(2.5);
        setBlockVolumeL(1.2);
        setSubmergedPct(100);
        setFluidDensity(1000);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Archimedes spring balance and eureka overflow can"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Spring Balance: {apparentWeightN.toFixed(2)} N · Upthrust F_b = {upthrustN.toFixed(2)}{" "}
              N · Displaced = {displacedMassKg.toFixed(2)} kg
            </text>

            {/* Spring Balance Dial */}
            <rect
              x="172"
              y="34"
              width="66"
              height="38"
              rx="6"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <text
              x="205"
              y="57"
              textAnchor="middle"
              className="fill-amber-300 text-[12px] font-bold font-mono"
            >
              {apparentWeightN.toFixed(1)} N
            </text>
            <line x1="205" y1="72" x2="205" y2={blockTopY} stroke="#CBD5E1" strokeWidth="2" />

            {/* Eureka Overflow Can */}
            <path
              d="M 130 128 L 130 248 L 280 248 L 280 144 L 315 156"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <rect x="132" y="144" width="146" height="102" fill="rgba(14, 165, 233, 0.28)" />

            {/* Submerged Block */}
            <rect
              x="176"
              y={blockTopY}
              width="58"
              height="52"
              rx="6"
              fill="#D97706"
              stroke="#FEF3C7"
              strokeWidth="1.6"
            />
            <text
              x="205"
              y={blockTopY + 30}
              textAnchor="middle"
              className="fill-white text-[11px] font-bold font-mono"
            >
              {blockMassKg} kg
            </text>

            {/* Overflow Spout Stream & Catch Beaker */}
            {submergedPct > 0 && (
              <path
                d="M 315 156 Q 345 162 348 228"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeDasharray="4 3"
              />
            )}
            <path
              d="M 320 185 L 320 248 L 415 248 L 415 185"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.2"
            />
            <rect
              x="323"
              y={246 - Math.min(54, (displacedMassKg / 2.5) * 52)}
              width="89"
              height={Math.min(54, (displacedMassKg / 2.5) * 52)}
              fill="rgba(56, 189, 248, 0.5)"
            />
            <text
              x="368"
              y="264"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              Displaced: {upthrustN.toFixed(2)} N
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Apparent Spring Reading vs. Percent Block Submerged
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              W′ = {apparentWeightN.toFixed(2)} N
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Apparent weight vs immersion depth"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={depthCurve.path} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={44 + (submergedPct / 100) * 530}
              cy={132 - (apparentWeightN / depthCurve.maxW) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0% In Air
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100% Submerged
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Immersion Depth (%)</span>
              <span className="font-mono text-[var(--foreground)]">{submergedPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={submergedPct}
              onChange={(e) => setSubmergedPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Block Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">
                {blockMassKg.toFixed(1)} kg
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={5.0}
              step={0.5}
              value={blockMassKg}
              onChange={(e) => setBlockMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Block Volume (V)</span>
              <span className="font-mono text-[var(--foreground)]">
                {blockVolumeL.toFixed(1)} L
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.4}
              step={0.2}
              value={blockVolumeL}
              onChange={(e) => setBlockVolumeL(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Fluid Medium</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[
                { label: "Oil (800)", rho: 800 },
                { label: "Water (1000)", rho: 1000 },
                { label: "Brine (1200)", rho: 1200 },
              ].map((fl) => (
                <button
                  key={fl.label}
                  type="button"
                  onClick={() => setFluidDensity(fl.rho)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    fluidDensity === fl.rho
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {fl.label}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        upthrustN >= weightAirN
          ? "Block Floats (Apparent Weight = 0 N)"
          : "Weight Loss Equals Displaced Fluid"
      }
      dynamicInsightBody={`At ${submergedPct}% immersion, ${displacedMassKg.toFixed(2)} kg of fluid overflows into the catch beaker, creating ${upthrustN.toFixed(2)} N of upthrust and lowering the spring balance from ${weightAirN.toFixed(2)} N to ${apparentWeightN.toFixed(2)} N.`}
      observationSummary={`depth=${submergedPct}%, W_air=${weightAirN}N -> W_app=${apparentWeightN}N, F_b=${upthrustN}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
