import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface IonicCovalentBondingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const BOND_PAIRS = [
  {
    id: "nacl",
    formula: "NaCl",
    name: "Sodium Chloride",
    atomA: "Na",
    atomB: "Cl",
    enA: 0.93,
    enB: 3.16,
    type: "Ionic Transfer",
    desc: "Na loses 3s¹ electron to become Na⁺; Cl completes its octet as Cl⁻.",
  },
  {
    id: "mgo",
    formula: "MgO",
    name: "Magnesium Oxide",
    atomA: "Mg",
    atomB: "O",
    enA: 1.31,
    enB: 3.44,
    type: "Ionic Transfer (2e⁻)",
    desc: "Mg transfers two valence electrons to Oxygen, forming Mg²⁺ and O²⁻.",
  },
  {
    id: "hcl",
    formula: "HCl",
    name: "Hydrogen Chloride",
    atomA: "H",
    atomB: "Cl",
    enA: 2.2,
    enB: 3.16,
    type: "Polar Covalent",
    desc: "Electrons are shared asymmetrically, pulled closer to electronegative Cl (δ−).",
  },
  {
    id: "cl2",
    formula: "Cl₂",
    name: "Chlorine Gas",
    atomA: "Cl",
    atomB: "Cl",
    enA: 3.16,
    enB: 3.16,
    type: "Nonpolar Covalent",
    desc: "Equal electronegativity pulls the shared electron pair symmetrically between both nuclei.",
  },
];

export function IonicCovalentBondingSim({ onSaveObservation }: IonicCovalentBondingSimProps) {
  const topic = TOPIC_MAP["ionic-covalent-bonding"];
  const [pairIdx, setPairIdx] = useState(0);

  const pair = BOND_PAIRS[pairIdx];
  const deltaEn = Number(Math.abs(pair.enB - pair.enA).toFixed(2));
  const isIonic = deltaEn >= 1.7;
  const ionicPct = Math.min(100, Math.round((1 - Math.exp(-0.25 * deltaEn * deltaEn)) * 100));

  const metrics: MetricSnapshot[] = [
    { label: "Compound", value: pair.formula, unit: undefined },
    { label: "ΔEN Gap", value: deltaEn.toFixed(2), unit: undefined },
    { label: "Bond Classification", value: pair.type.split(" ")[0], unit: undefined },
    { label: "Ionic Character", value: `${ionicPct}%`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPairIdx(0)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Ionic electron transfer vs covalent electron sharing"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {pair.name} ({pair.formula}) · ΔEN = {deltaEn.toFixed(2)} · {pair.type}
            </text>

            {isIonic ? (
              <g>
                {/* Cation A+ */}
                <circle
                  cx="170"
                  cy="148"
                  r="46"
                  fill="rgba(249, 115, 22, 0.2)"
                  stroke="#F97316"
                  strokeWidth="2.5"
                />
                <text
                  x="170"
                  y="153"
                  textAnchor="middle"
                  className="fill-white text-[22px] font-bold font-mono"
                >
                  {pair.atomA}
                  {pair.id === "mgo" ? "²⁺" : "⁺"}
                </text>

                {/* Electron transfer arc */}
                <path
                  d="M 195 102 Q 280 54 360 102"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
                <circle cx="326" cy="84" r="5" fill="#38BDF8" />
                <text
                  x="280"
                  y="68"
                  textAnchor="middle"
                  className="fill-sky-300 text-[11px] font-mono"
                >
                  {pair.id === "mgo" ? "2 e⁻ Transferred" : "1 e⁻ Transferred"}
                </text>

                {/* Anion B- */}
                <circle
                  cx="390"
                  cy="148"
                  r="54"
                  fill="rgba(56, 189, 248, 0.22)"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                <text
                  x="390"
                  y="153"
                  textAnchor="middle"
                  className="fill-white text-[22px] font-bold font-mono"
                >
                  {pair.atomB}
                  {pair.id === "mgo" ? "²⁻" : "⁻"}
                </text>
              </g>
            ) : (
              <g>
                {/* Overlapping covalent valence rings */}
                <circle
                  cx="230"
                  cy="148"
                  r="64"
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <circle
                  cx="330"
                  cy="148"
                  r="64"
                  fill="rgba(16, 185, 129, 0.14)"
                  stroke="#10B981"
                  strokeWidth="2"
                />
                <text
                  x="198"
                  y="154"
                  textAnchor="middle"
                  className="fill-white text-[20px] font-bold font-mono"
                >
                  {pair.atomA}
                </text>
                <text
                  x="362"
                  y="154"
                  textAnchor="middle"
                  className="fill-white text-[20px] font-bold font-mono"
                >
                  {pair.atomB}
                </text>

                {/* Shared electron pair shifted toward higher EN */}
                <circle cx={280 + (pair.enB - pair.enA) * 14} cy="140" r="5" fill="#FACC15" />
                <circle cx={280 + (pair.enB - pair.enA) * 14} cy="156" r="5" fill="#FACC15" />
                <text
                  x="280"
                  y="242"
                  textAnchor="middle"
                  className="fill-amber-300 text-[11px] font-mono"
                >
                  {deltaEn === 0
                    ? "Shared Electron Pair Centered Symmetrically"
                    : `Shared Pair Pulled Toward ${pair.atomB} (δ−)`}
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
              Pauling Electronegativity Difference (ΔEN) Bond Spectrum
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              ΔEN = {deltaEn.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Bond polarity spectrum"
          >
            {BOND_PAIRS.map((b, idx) => {
              const d = Math.abs(b.enB - b.enA);
              const bx = 54 + idx * 132;
              const bh = Math.max(8, (d / 2.6) * 80);
              const active = idx === pairIdx;
              return (
                <g key={b.id}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="74"
                    height={bh}
                    rx="6"
                    fill={active ? "#F97316" : d >= 1.7 ? "#38BDF8" : "#10B981"}
                    fillOpacity={active ? 1 : 0.45}
                  />
                  <text
                    x={bx + 37}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {b.formula}
                  </text>
                  <text
                    x={bx + 37}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {d.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div>
          <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
            Select Atom Pair
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {BOND_PAIRS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setPairIdx(idx)}
                className={`py-2 px-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                  pairIdx === idx
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                    : "bg-[var(--parchment)] border-[var(--border)] text-[var(--foreground)]"
                }`}
              >
                {b.formula} ({b.type.split(" ")[0]})
              </button>
            ))}
          </div>
        </div>
      }
      metrics={metrics}
      dynamicInsightTitle={pair.type}
      dynamicInsightBody={`${pair.desc} Electronegativity difference ΔEN = |${pair.enB} − ${pair.enA}| = ${deltaEn.toFixed(2)} (${ionicPct}% ionic character).`}
      observationSummary={`${pair.formula}: dEN=${deltaEn} (${pair.type})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
