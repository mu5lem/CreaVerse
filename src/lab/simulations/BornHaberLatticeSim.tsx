import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BornHaberLatticeSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface CycleStep {
  label: string;
  formula: string;
  kjMol: number;
  desc: string;
}

const CYCLES: Record<
  "nacl" | "mgo",
  { name: string; overallHf: number; latticeEnergy: number; steps: CycleStep[] }
> = {
  nacl: {
    name: "Sodium Chloride (NaCl)",
    overallHf: -411,
    latticeEnergy: -787,
    steps: [
      {
        label: "1. Atomization of Na(s)",
        formula: "Na(s) → Na(g)",
        kjMol: +107,
        desc: "Sublimation breaks metallic bonds in solid sodium (+107 kJ/mol).",
      },
      {
        label: "2. Bond Dissociation ½Cl₂",
        formula: "½Cl₂(g) → Cl(g)",
        kjMol: +122,
        desc: "Cleaving half a mole of Cl–Cl covalent bonds requires +122 kJ/mol.",
      },
      {
        label: "3. First Ionization (IE₁)",
        formula: "Na(g) → Na⁺(g) + e⁻",
        kjMol: +496,
        desc: "Removing the 3s¹ electron from gaseous sodium absorbs +496 kJ/mol.",
      },
      {
        label: "4. Electron Affinity (EA₁)",
        formula: "Cl(g) + e⁻ → Cl⁻(g)",
        kjMol: -349,
        desc: "Chlorine captures an electron, releasing −349 kJ/mol.",
      },
      {
        label: "5. Lattice Enthalpy (U_L)",
        formula: "Na⁺(g) + Cl⁻(g) → NaCl(s)",
        kjMol: -787,
        desc: "Electrostatic attraction packs gaseous ions into the crystal lattice, releasing −787 kJ/mol.",
      },
    ],
  },
  mgo: {
    name: "Magnesium Oxide (MgO)",
    overallHf: -602,
    latticeEnergy: -3791,
    steps: [
      {
        label: "1. Atomization of Mg(s)",
        formula: "Mg(s) → Mg(g)",
        kjMol: +148,
        desc: "Sublimation vaporizes metallic magnesium (+148 kJ/mol).",
      },
      {
        label: "2. Bond Dissociation ½O₂",
        formula: "½O₂(g) → O(g)",
        kjMol: +249,
        desc: "Breaking half a mole of O=O double bonds absorbs +249 kJ/mol.",
      },
      {
        label: "3. Ionizations (IE₁ + IE₂)",
        formula: "Mg(g) → Mg²⁺(g) + 2e⁻",
        kjMol: +2189,
        desc: "Removing two valence electrons requires a huge +2189 kJ/mol input.",
      },
      {
        label: "4. Electron Affinities (EA₁+EA₂)",
        formula: "O(g) + 2e⁻ → O²⁻(g)",
        kjMol: +603,
        desc: "Adding the second electron against repulsion makes total O²⁻ affinity endothermic (+603 kJ/mol).",
      },
      {
        label: "5. Lattice Enthalpy (U_L)",
        formula: "Mg²⁺(g) + O²⁻(g) → MgO(s)",
        kjMol: -3791,
        desc: "Doubly charged 2+ and 2− ions create an immense −3791 kJ/mol crystal attraction.",
      },
    ],
  },
};

export function BornHaberLatticeSim({ onSaveObservation }: BornHaberLatticeSimProps) {
  const topic = TOPIC_MAP["born-haber-lattice"];
  const [compound, setCompound] = useState<"nacl" | "mgo">("nacl");
  const [activeStepIdx, setActiveStepIdx] = useState(4);

  const cycle = CYCLES[compound];
  const activeStep = cycle.steps[activeStepIdx];

  const ladderPoints = useMemo(() => {
    let running = 0;
    const pts = [{ label: "Elements (0)", value: 0 }];
    for (const s of cycle.steps) {
      running += s.kjMol;
      pts.push({ label: s.label, value: running });
    }
    return pts;
  }, [cycle]);

  const peakEnergy = Math.max(...ladderPoints.map((p) => p.value));
  const minEnergy = Math.min(...ladderPoints.map((p) => p.value));

  const metrics: MetricSnapshot[] = [
    {
      label: "Active Step ΔH",
      value: `${activeStep.kjMol > 0 ? "+" : ""}${activeStep.kjMol}`,
      unit: "kJ/mol",
    },
    { label: "Peak Enthalpy", value: `+${peakEnergy}`, unit: "kJ/mol" },
    { label: "Lattice Enthalpy (U_L)", value: `${cycle.latticeEnergy}`, unit: "kJ/mol" },
    { label: "Formation ΔH_f°", value: `${cycle.overallHf}`, unit: "kJ/mol" },
  ];

  const toY = (val: number) => {
    const span = peakEnergy - minEnergy;
    return 44 + ((peakEnergy - val) / span) * 195;
  };

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCompound("nacl");
        setActiveStepIdx(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Born-Haber enthalpy cycle ladder diagram"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Born–Haber Enthalpy Ladder · {cycle.name} · ΔH_f° = {cycle.overallHf} kJ/mol
            </text>

            {/* Zero baseline */}
            <line
              x1="56"
              y1={toY(0)}
              x2="520"
              y2={toY(0)}
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text
              x="50"
              y={toY(0) + 3}
              textAnchor="end"
              className="fill-slate-400 text-[9px] font-mono"
            >
              0
            </text>

            {/* Energy Plateaus and Step Arrows */}
            {ladderPoints.map((pt, idx) => {
              const x1 = 68 + idx * 72;
              const x2 = x1 + 54;
              const y = toY(pt.value);
              const isSelected = idx === activeStepIdx + 1 || (idx === 0 && activeStepIdx === 0);
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke={
                      idx === ladderPoints.length - 1
                        ? "#10B981"
                        : isSelected
                          ? "#F59E0B"
                          : "#38BDF8"
                    }
                    strokeWidth={isSelected ? 3.5 : 2.2}
                  />
                  <text
                    x={(x1 + x2) / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-slate-300 text-[8.5px] font-mono"
                  >
                    {pt.value > 0 ? `+${pt.value}` : pt.value}
                  </text>
                  {idx < cycle.steps.length && (
                    <g className="cursor-pointer" onClick={() => setActiveStepIdx(idx)}>
                      <line
                        x1={x2 - 4}
                        y1={y}
                        x2={x2 + 22}
                        y2={toY(ladderPoints[idx + 1].value)}
                        stroke={
                          idx === activeStepIdx
                            ? "#F59E0B"
                            : cycle.steps[idx].kjMol > 0
                              ? "#FB7185"
                              : "#34D399"
                        }
                        strokeWidth={idx === activeStepIdx ? 3 : 1.6}
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* Direct ΔH_f arrow from start (0) to final ionic crystal */}
            <line
              x1="92"
              y1={toY(0)}
              x2="92"
              y2={toY(cycle.overallHf)}
              stroke="#10B981"
              strokeWidth="2.5"
            />
            <text
              x="100"
              y={(toY(0) + toY(cycle.overallHf)) / 2 + 4}
              className="fill-emerald-300 text-[10px] font-mono font-semibold"
            >
              ΔH_f° = {cycle.overallHf}
            </text>

            <text x="56" y="266" className="fill-slate-400 text-[9.5px] font-mono">
              Selected: {activeStep.formula} (
              {activeStep.kjMol > 0 ? `+${activeStep.kjMol}` : activeStep.kjMol} kJ/mol)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Hess&apos;s Law Stepwise Breakdown ({cycle.name})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Click any step to inspect
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {cycle.steps.map((step, idx) => (
              <button
                key={step.label}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  idx === activeStepIdx
                    ? "bg-[var(--card)] border-[var(--ember)] ring-1 ring-[var(--ember)]"
                    : "bg-[var(--parchment)] border-[var(--border)] hover:border-[var(--ember)]/50"
                }`}
              >
                <div className="text-[10px] text-[var(--muted-foreground)] truncate">
                  {step.label}
                </div>
                <div
                  className={`font-mono font-semibold mt-0.5 ${step.kjMol > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}
                >
                  {step.kjMol > 0 ? `+${step.kjMol}` : step.kjMol} kJ/mol
                </div>
              </button>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Ionic Crystal System
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[
                { id: "nacl", label: "NaCl (±1 ions)" },
                { id: "mgo", label: "MgO (±2 ions)" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCompound(c.id as "nacl" | "mgo")}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    compound === c.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Inspect Cycle Step</span>
              <span className="font-mono text-[var(--foreground)]">
                Step {activeStepIdx + 1} / 5
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={activeStepIdx}
              onChange={(e) => setActiveStepIdx(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={activeStep.label}
      dynamicInsightBody={`${activeStep.formula}: ${activeStep.desc}`}
      observationSummary={`Born-Haber ${compound.toUpperCase()}: ${activeStep.label} = ${activeStep.kjMol} kJ/mol, Lattice UL=${cycle.latticeEnergy} kJ/mol, dHf=${cycle.overallHf} kJ/mol`}
      onSaveObservation={onSaveObservation}
    />
  );
}
