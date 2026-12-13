import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface IsotopesMassNumberSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const ELEMENTS: Record<number, { sym: string; name: string; stableN: number[] }> = {
  1: { sym: "H", name: "Hydrogen", stableN: [0, 1] },
  2: { sym: "He", name: "Helium", stableN: [1, 2] },
  3: { sym: "Li", name: "Lithium", stableN: [3, 4] },
  4: { sym: "Be", name: "Beryllium", stableN: [5] },
  5: { sym: "B", name: "Boron", stableN: [5, 6] },
  6: { sym: "C", name: "Carbon", stableN: [6, 7] },
  7: { sym: "N", name: "Nitrogen", stableN: [7, 8] },
  8: { sym: "O", name: "Oxygen", stableN: [8, 9, 10] },
};

export function IsotopesMassNumberSim({ onSaveObservation }: IsotopesMassNumberSimProps) {
  const topic = TOPIC_MAP["isotopes-mass-number"];
  const [protonsZ, setProtonsZ] = useState(6);
  const [neutronsN, setNeutronsN] = useState(6);

  const el = ELEMENTS[protonsZ];
  const massNumberA = protonsZ + neutronsN;
  const isStable = el.stableN.includes(neutronsN);
  const npRatio = protonsZ > 0 ? (neutronsN / protonsZ).toFixed(2) : "0.00";

  const nucleonPositions = useMemo(() => {
    const items: { type: "p" | "n"; x: number; y: number }[] = [];
    const total = protonsZ + neutronsN;
    for (let i = 0; i < total; i++) {
      const angle = i * 2.39996; // golden angle packing
      const r = 7 * Math.sqrt(i + 0.5);
      items.push({
        type: i < protonsZ ? "p" : "n",
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
      });
    }
    return items;
  }, [neutronsN, protonsZ]);

  const metrics: MetricSnapshot[] = [
    { label: "Nuclide Notation", value: `${el.sym}-${massNumberA}`, unit: undefined },
    { label: "Mass Number (A)", value: String(massNumberA), unit: "u" },
    { label: "N / Z Ratio", value: npRatio, unit: undefined },
    { label: "Nuclear Stability", value: isStable ? "Stable" : "Radioactive", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setProtonsZ(6);
        setNeutronsN(6);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Atomic isotope proton neutron nucleus"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {el.name}-{massNumberA} (Z={protonsZ} Protons, N={neutronsN} Neutrons) ·{" "}
              {isStable ? "Stable Isotope" : "Unstable / Radioactive"}
            </text>

            {/* Electron shell rings */}
            <circle
              cx="205"
              cy="148"
              r="82"
              fill="none"
              stroke="rgba(56, 189, 248, 0.28)"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <circle
              cx="205"
              cy="148"
              r="106"
              fill="none"
              stroke="rgba(56, 189, 248, 0.2)"
              strokeWidth="1.2"
            />

            {/* Packed Nucleons */}
            <g transform="translate(205, 148)">
              {nucleonPositions.map((nuc, idx) => (
                <circle
                  key={idx}
                  cx={nuc.x}
                  cy={nuc.y}
                  r="6.5"
                  fill={nuc.type === "p" ? "#EF4444" : "#94A3B8"}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
              ))}
            </g>

            {/* Nuclide Tile Box */}
            <g transform="translate(365, 68)">
              <rect
                x="0"
                y="0"
                width="160"
                height="160"
                rx="16"
                fill="#0F172A"
                stroke={isStable ? "#10B981" : "#F59E0B"}
                strokeWidth="2"
              />
              <text x="26" y="42" className="fill-amber-300 text-[20px] font-bold font-mono">
                {massNumberA}
              </text>
              <text x="26" y="136" className="fill-rose-400 text-[18px] font-bold font-mono">
                {protonsZ}
              </text>
              <text
                x="92"
                y="102"
                textAnchor="middle"
                className="fill-white text-[42px] font-bold font-display"
              >
                {el.sym}
              </text>
              <text
                x="80"
                y="150"
                textAnchor="middle"
                className={`text-[10px] font-mono ${isStable ? "fill-emerald-400" : "fill-amber-300"}`}
              >
                {isStable ? "STABLE NUCLIDE" : "BETA / RADIOACTIVE"}
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Band of Stability Chart (Neutrons N vs. Protons Z = 1–8)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {el.sym}-{massNumberA} (N={neutronsN}, Z={protonsZ})
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Nuclide band of stability"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            {/* N=Z reference */}
            <line
              x1="44"
              y1="132"
              x2="510"
              y2="26"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeDasharray="3 3"
            />
            {/* Stable nuclides dots */}
            {Object.entries(ELEMENTS).map(([zStr, info]) =>
              info.stableN.map((nVal) => (
                <circle
                  key={`${zStr}-${nVal}`}
                  cx={44 + (Number(zStr) / 9) * 520}
                  cy={132 - (nVal / 12) * 106}
                  r="4"
                  fill="#10B981"
                  fillOpacity="0.7"
                />
              )),
            )}
            {/* Current selection */}
            <circle
              cx={44 + (protonsZ / 9) * 520}
              cy={132 - (neutronsN / 12) * 106}
              r="6.5"
              fill={isStable ? "#38BDF8" : "#F97316"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Z=0
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Z=9 (Protons)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Protons / Atomic Number (Z)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {protonsZ} ({el.name})
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              step={1}
              value={protonsZ}
              onChange={(e) => setProtonsZ(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Neutrons (N)</span>
              <span className="font-mono text-[var(--foreground)]">{neutronsN} neutrons</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={1}
              value={neutronsN}
              onChange={(e) => setNeutronsN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        isStable
          ? `Stable ${el.name}-${massNumberA}`
          : `Unstable Radioisotope ${el.sym}-${massNumberA}`
      }
      dynamicInsightBody={`Changing neutron count keeps the element ${el.name} (Z=${protonsZ}) chemically identical while shifting nuclear mass number to A=${massNumberA}. ${isStable ? "Strong nuclear force balances proton repulsion." : "Imbalanced N/Z ratio makes the nucleus radioactive."}`}
      observationSummary={`${el.sym}-${massNumberA} (Z=${protonsZ}, N=${neutronsN}) -> ${isStable ? "Stable" : "Radioactive"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
