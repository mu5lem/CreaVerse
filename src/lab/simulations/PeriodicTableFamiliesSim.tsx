import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ElementInfo {
  z: number;
  sym: string;
  name: string;
  family: string;
  group: number;
  shells: number[];
  state: string;
  color: string;
}

const ELEMENTS: ElementInfo[] = [
  {
    z: 1,
    sym: "H",
    name: "Hydrogen",
    family: "Non-Metal",
    group: 1,
    shells: [1],
    state: "Gas",
    color: "#38BDF8",
  },
  {
    z: 2,
    sym: "He",
    name: "Helium",
    family: "Noble Gas",
    group: 18,
    shells: [2],
    state: "Gas",
    color: "#A855F7",
  },
  {
    z: 3,
    sym: "Li",
    name: "Lithium",
    family: "Alkali Metal",
    group: 1,
    shells: [2, 1],
    state: "Solid Metal",
    color: "#F59E0B",
  },
  {
    z: 6,
    sym: "C",
    name: "Carbon",
    family: "Non-Metal",
    group: 14,
    shells: [2, 4],
    state: "Solid",
    color: "#38BDF8",
  },
  {
    z: 7,
    sym: "N",
    name: "Nitrogen",
    family: "Non-Metal",
    group: 15,
    shells: [2, 5],
    state: "Gas",
    color: "#38BDF8",
  },
  {
    z: 8,
    sym: "O",
    name: "Oxygen",
    family: "Non-Metal",
    group: 16,
    shells: [2, 6],
    state: "Gas",
    color: "#38BDF8",
  },
  {
    z: 9,
    sym: "F",
    name: "Fluorine",
    family: "Halogen",
    group: 17,
    shells: [2, 7],
    state: "Gas",
    color: "#EC4899",
  },
  {
    z: 10,
    sym: "Ne",
    name: "Neon",
    family: "Noble Gas",
    group: 18,
    shells: [2, 8],
    state: "Gas",
    color: "#A855F7",
  },
  {
    z: 11,
    sym: "Na",
    name: "Sodium",
    family: "Alkali Metal",
    group: 1,
    shells: [2, 8, 1],
    state: "Solid Metal",
    color: "#F59E0B",
  },
  {
    z: 12,
    sym: "Mg",
    name: "Magnesium",
    family: "Alkaline Earth",
    group: 2,
    shells: [2, 8, 2],
    state: "Solid Metal",
    color: "#10B981",
  },
  {
    z: 17,
    sym: "Cl",
    name: "Chlorine",
    family: "Halogen",
    group: 17,
    shells: [2, 8, 7],
    state: "Gas",
    color: "#EC4899",
  },
  {
    z: 18,
    sym: "Ar",
    name: "Argon",
    family: "Noble Gas",
    group: 18,
    shells: [2, 8, 8],
    state: "Gas",
    color: "#A855F7",
  },
];

interface PeriodicTableFamiliesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PeriodicTableFamiliesSim({ onSaveObservation }: PeriodicTableFamiliesSimProps) {
  const topic = TOPIC_MAP["periodic-table-families"];
  const [selectedZ, setSelectedZ] = useState(11);

  const el = ELEMENTS.find((item) => item.z === selectedZ) ?? ELEMENTS[8];
  const valence = el.shells[el.shells.length - 1];

  const metrics: MetricSnapshot[] = [
    { label: "Element", value: `${el.sym} (${el.name})`, unit: `Z=${el.z}` },
    { label: "Chemical Family", value: el.family, unit: undefined },
    { label: "Valence Electrons", value: `${valence}`, unit: `Group ${el.group}` },
    { label: "Electron Shells", value: el.shells.join(" · "), unit: `${el.shells.length} shells` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSelectedZ(11)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Interactive Bohr shell model for selected periodic table element"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {el.name} ({el.sym}) · Z = {el.z} · {el.family} · {el.state}
            </text>

            {/* Bohr Atom Diagram */}
            <circle
              cx="170"
              cy="150"
              r="18"
              fill={el.color}
              fillOpacity="0.3"
              stroke={el.color}
              strokeWidth="2"
            />
            <text
              x="170"
              y="154"
              textAnchor="middle"
              className="fill-white text-[12px] font-mono font-bold"
            >
              {el.sym}
            </text>

            {el.shells.map((count, sIdx) => {
              const r = 38 + sIdx * 28;
              const isOuter = sIdx === el.shells.length - 1;
              return (
                <g key={sIdx}>
                  <circle
                    cx="170"
                    cy="150"
                    r={r}
                    fill="none"
                    stroke={isOuter ? el.color : "#475569"}
                    strokeWidth={isOuter ? 1.8 : 1.1}
                  />
                  {Array.from({ length: count }).map((_, eIdx) => {
                    const ang = (eIdx / count) * 2 * Math.PI - Math.PI / 2;
                    return (
                      <circle
                        key={eIdx}
                        cx={170 + r * Math.cos(ang)}
                        cy={150 + r * Math.sin(ang)}
                        r="4"
                        fill={isOuter ? el.color : "#94A3B8"}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Right: Element Info Card */}
            <rect
              x="330"
              y="55"
              width="195"
              height="175"
              rx="12"
              fill="#0F172A"
              stroke={el.color}
              strokeWidth="2"
            />
            <text x="348" y="84" className="fill-slate-400 text-[12px] font-mono">
              Atomic #{el.z}
            </text>
            <text x="348" y="132" className="fill-white text-[42px] font-display font-bold">
              {el.sym}
            </text>
            <text x="348" y="158" className="fill-slate-200 text-[14px] font-medium">
              {el.name}
            </text>
            <text x="348" y="182" className="fill-slate-400 text-[11px] font-mono">
              Family: {el.family}
            </text>
            <text x="348" y="202" className="fill-amber-300 text-[11px] font-mono">
              Valence e⁻: {valence}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reactivity Profile by Valence Electron Shell
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {valence === 8 || (el.z === 2 && valence === 2)
                ? "Full Octet — Chemically Inert"
                : valence === 1
                  ? "Loses 1 e⁻ Readily — Very Reactive"
                  : valence === 7
                    ? "Gains 1 e⁻ Strongly — Reactive Halogen"
                    : "Shares / Transfers Valence Electrons"}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-[11px] font-mono">
            {[
              { name: "Alkali (1 e⁻)", note: "Li, Na" },
              { name: "Non-Metals", note: "H, C, N, O" },
              { name: "Halogens (7 e⁻)", note: "F, Cl" },
              { name: "Noble (Full)", note: "He, Ne, Ar" },
            ].map((f) => (
              <div
                key={f.name}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="font-semibold text-[var(--foreground)]">{f.name}</div>
                <div className="text-[10px] text-[var(--muted-foreground)]">{f.note}</div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <div className="grid grid-cols-4 gap-1.5">
          {ELEMENTS.map((item) => (
            <button
              key={item.z}
              type="button"
              onClick={() => setSelectedZ(item.z)}
              className={`py-2 px-1 text-xs font-mono rounded-lg border cursor-pointer ${
                selectedZ === item.z
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              {item.z} {item.sym}
            </button>
          ))}
        </div>
      }
      metrics={metrics}
      dynamicInsightTitle={`${el.name} (${el.family}) — ${valence} Valence Electron${valence === 1 ? "" : "s"}`}
      dynamicInsightBody={
        el.family === "Noble Gas"
          ? `${el.name} already has a completely full outer shell (${el.shells.join(", ")}), making it stable and unreactive.`
          : el.family === "Alkali Metal"
            ? `${el.name} has just 1 loosely held outer electron, so it reacts vigorously with water and halogens to reach a stable shell.`
            : `${el.name} sits in Group ${el.group} with ${valence} valence electrons across ${el.shells.length} shells.`
      }
      observationSummary={`Periodic Families: ${el.name} (Z=${el.z}), ${el.family}, shells=[${el.shells.join(",")}]`}
      onSaveObservation={onSaveObservation}
    />
  );
}
