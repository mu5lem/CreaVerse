import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GelElectrophoresisPcrSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const LADDER_BP = [2000, 1500, 1000, 750, 500, 250, 100];
const SAMPLE_PROFILES = {
  wildtype: { label: "Wild-Type Allele (850 bp)", bands: [850] },
  mutant: { label: "Deletion Mutant (420 bp)", bands: [420] },
  hetero: { label: "Heterozygote (850 + 420 bp)", bands: [850, 420] },
} as const;

export function GelElectrophoresisPcrSim({ onSaveObservation }: GelElectrophoresisPcrSimProps) {
  const topic = TOPIC_MAP["gel-electrophoresis-pcr"];
  const [pcrCycles, setPcrCycles] = useState(18);
  const [runTimeMin, setRunTimeMin] = useState(28);
  const [sampleId, setSampleId] = useState<keyof typeof SAMPLE_PROFILES>("hetero");

  const sample = SAMPLE_PROFILES[sampleId];

  const calc = useMemo(() => {
    const copies = Math.pow(2, pcrCycles);
    const copiesLabel =
      copies >= 1e6
        ? `${(copies / 1e6).toFixed(2)}M`
        : copies >= 1e3
          ? `${(copies / 1e3).toFixed(1)}k`
          : `${copies}`;
    // Migration distance factor proportional to 1 / log10(bp) and electrophoresis runtime
    const migrateFrac = (bp: number) => {
      const mob = (3.6 - Math.log10(bp)) / 1.65;
      return Math.max(0.05, Math.min(0.92, mob * (runTimeMin / 40)));
    };
    return {
      copiesLabel,
      migrateFrac,
      bandIntensity: Math.min(1, 0.15 + pcrCycles / 28),
    };
  }, [pcrCycles, runTimeMin]);

  const metrics: MetricSnapshot[] = [
    { label: "PCR Cycles (n)", value: `${pcrCycles}`, unit: "cycles" },
    { label: "Target Copies (2ⁿ)", value: calc.copiesLabel, unit: "copies" },
    { label: "Gel Run Time", value: `${runTimeMin}`, unit: "min" },
    { label: "Sample Genotype", value: sampleId.toUpperCase(), unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPcrCycles(18);
        setRunTimeMin(28);
        setSampleId("hetero");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Agarose gel electrophoresis chamber separating DNA fragments"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Agarose Gel Tank (− Cathode Top → + Anode Bottom) · PCR = 2^{pcrCycles} ={" "}
              {calc.copiesLabel} copies
            </text>

            {/* Agarose Gel Slab */}
            <rect
              x="75"
              y="42"
              width="410"
              height="214"
              rx="8"
              fill="#0F172A"
              stroke="#38BDF8"
              strokeWidth="1.6"
            />

            {/* Polarity Labels */}
            <text
              x="48"
              y="64"
              textAnchor="middle"
              className="fill-rose-400 text-[12px] font-mono font-bold"
            >
              − (−)
            </text>
            <text
              x="48"
              y="244"
              textAnchor="middle"
              className="fill-emerald-400 text-[12px] font-mono font-bold"
            >
              + (+)
            </text>
            <line
              x1="48"
              y1="74"
              x2="48"
              y2="225"
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Sample Loading Wells */}
            {[
              { x: 155, label: "DNA Ladder" },
              { x: 280, label: "Wild Control" },
              { x: 405, label: "Test Sample" },
            ].map((lane) => (
              <g key={lane.label}>
                <rect
                  x={lane.x - 28}
                  y="52"
                  width="56"
                  height="10"
                  rx="2"
                  fill="#1E293B"
                  stroke="#94A3B8"
                  strokeWidth="1"
                />
                <text
                  x={lane.x}
                  y="37"
                  textAnchor="middle"
                  className="fill-slate-300 text-[9.5px] font-mono"
                >
                  {lane.label}
                </text>
              </g>
            ))}

            {/* Lane 1: DNA Size Ladder */}
            {LADDER_BP.map((bp) => {
              const y = 70 + calc.migrateFrac(bp) * 168;
              return (
                <g key={bp}>
                  <rect x="129" y={y} width="52" height="4" rx="2" fill="#38BDF8" opacity="0.88" />
                  <text
                    x="122"
                    y={y + 4}
                    textAnchor="end"
                    className="fill-sky-300 text-[8.5px] font-mono"
                  >
                    {bp}
                  </text>
                </g>
              );
            })}

            {/* Lane 2: Wild-Type Reference (850 bp) */}
            {(() => {
              const y = 70 + calc.migrateFrac(850) * 168;
              return (
                <g>
                  <rect x="254" y={y} width="52" height="5" rx="2" fill="#34D399" opacity="0.85" />
                  <text x="312" y={y + 4} className="fill-emerald-300 text-[8.5px] font-mono">
                    850 bp
                  </text>
                </g>
              );
            })()}

            {/* Lane 3: Amplified Test Sample (intensity scales with PCR cycles) */}
            {sample.bands.map((bp) => {
              const y = 70 + calc.migrateFrac(bp) * 168;
              return (
                <g key={bp}>
                  <rect
                    x="379"
                    y={y}
                    width="52"
                    height="6"
                    rx="2"
                    fill="#F59E0B"
                    opacity={calc.bandIntensity}
                  />
                  <text x="438" y={y + 5} className="fill-amber-300 text-[9px] font-mono">
                    {bp} bp
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              PCR Exponential Amplification Curve (Copies = 2ⁿ)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Cycle {pcrCycles}: {calc.copiesLabel} copies
            </span>
          </div>
          <svg viewBox="0 0 500 96" className="w-full h-24 block">
            <line x1="36" y1="80" x2="480" y2="80" stroke="var(--border)" strokeWidth="1.2" />
            <path
              d={Array.from({ length: 31 })
                .map((_, n) => {
                  const x = 36 + (n / 30) * 444;
                  const frac = Math.pow(2, n) / Math.pow(2, 30);
                  const y = 80 - frac * 68;
                  return `${n === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <circle
              cx={36 + (pcrCycles / 30) * 444}
              cy={80 - (Math.pow(2, pcrCycles) / Math.pow(2, 30)) * 68}
              r="5"
              fill="#38BDF8"
            />
            <text x="40" y="16" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              DNA Amplicons
            </text>
            <text x="435" y="92" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              30 Cycles
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              PCR DNA Sample Genotype
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["wildtype", "mutant", "hetero"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSampleId(k)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    sampleId === k
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {k === "hetero" ? "Carrier" : k}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">PCR Thermal Cycles (n)</span>
              <span className="font-mono text-[var(--foreground)]">{pcrCycles} cycles</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={pcrCycles}
              onChange={(e) => setPcrCycles(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Electrophoresis Run Time</span>
              <span className="font-mono text-[var(--foreground)]">{runTimeMin} min</span>
            </div>
            <input
              type="range"
              min={8}
              max={45}
              step={1}
              value={runTimeMin}
              onChange={(e) => setRunTimeMin(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Negatively Charged DNA Migrates Toward + Anode`}
      dynamicInsightBody={`${sample.label} amplified across ${pcrCycles} cycles yields ${calc.copiesLabel} copies. The shorter 420 bp fragment migrates faster down the agarose gel than the 850 bp allele.`}
      observationSummary={`PCR+Gel: sample=${sampleId}, cycles=${pcrCycles} (${calc.copiesLabel}), run=${runTimeMin}min`}
      onSaveObservation={onSaveObservation}
    />
  );
}
