import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PeriodicTrendsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface ElementInfo {
  z: number;
  sym: string;
  name: string;
  period: number;
  group: number;
  radiusPm: number;
  ie1Kj: number;
  shells: number[];
}

const ELEMENTS_20: ElementInfo[] = [
  { z: 1, sym: "H", name: "Hydrogen", period: 1, group: 1, radiusPm: 53, ie1Kj: 1312, shells: [1] },
  { z: 2, sym: "He", name: "Helium", period: 1, group: 18, radiusPm: 31, ie1Kj: 2372, shells: [2] },
  {
    z: 3,
    sym: "Li",
    name: "Lithium",
    period: 2,
    group: 1,
    radiusPm: 167,
    ie1Kj: 520,
    shells: [2, 1],
  },
  {
    z: 4,
    sym: "Be",
    name: "Beryllium",
    period: 2,
    group: 2,
    radiusPm: 112,
    ie1Kj: 900,
    shells: [2, 2],
  },
  { z: 5, sym: "B", name: "Boron", period: 2, group: 13, radiusPm: 87, ie1Kj: 801, shells: [2, 3] },
  {
    z: 6,
    sym: "C",
    name: "Carbon",
    period: 2,
    group: 14,
    radiusPm: 67,
    ie1Kj: 1086,
    shells: [2, 4],
  },
  {
    z: 7,
    sym: "N",
    name: "Nitrogen",
    period: 2,
    group: 15,
    radiusPm: 56,
    ie1Kj: 1402,
    shells: [2, 5],
  },
  {
    z: 8,
    sym: "O",
    name: "Oxygen",
    period: 2,
    group: 16,
    radiusPm: 48,
    ie1Kj: 1314,
    shells: [2, 6],
  },
  {
    z: 9,
    sym: "F",
    name: "Fluorine",
    period: 2,
    group: 17,
    radiusPm: 42,
    ie1Kj: 1681,
    shells: [2, 7],
  },
  {
    z: 10,
    sym: "Ne",
    name: "Neon",
    period: 2,
    group: 18,
    radiusPm: 38,
    ie1Kj: 2081,
    shells: [2, 8],
  },
  {
    z: 11,
    sym: "Na",
    name: "Sodium",
    period: 3,
    group: 1,
    radiusPm: 190,
    ie1Kj: 496,
    shells: [2, 8, 1],
  },
  {
    z: 12,
    sym: "Mg",
    name: "Magnesium",
    period: 3,
    group: 2,
    radiusPm: 145,
    ie1Kj: 738,
    shells: [2, 8, 2],
  },
  {
    z: 13,
    sym: "Al",
    name: "Aluminum",
    period: 3,
    group: 13,
    radiusPm: 118,
    ie1Kj: 578,
    shells: [2, 8, 3],
  },
  {
    z: 14,
    sym: "Si",
    name: "Silicon",
    period: 3,
    group: 14,
    radiusPm: 111,
    ie1Kj: 787,
    shells: [2, 8, 4],
  },
  {
    z: 15,
    sym: "P",
    name: "Phosphorus",
    period: 3,
    group: 15,
    radiusPm: 98,
    ie1Kj: 1012,
    shells: [2, 8, 5],
  },
  {
    z: 16,
    sym: "S",
    name: "Sulfur",
    period: 3,
    group: 16,
    radiusPm: 88,
    ie1Kj: 1000,
    shells: [2, 8, 6],
  },
  {
    z: 17,
    sym: "Cl",
    name: "Chlorine",
    period: 3,
    group: 17,
    radiusPm: 79,
    ie1Kj: 1251,
    shells: [2, 8, 7],
  },
  {
    z: 18,
    sym: "Ar",
    name: "Argon",
    period: 3,
    group: 18,
    radiusPm: 71,
    ie1Kj: 1521,
    shells: [2, 8, 8],
  },
  {
    z: 19,
    sym: "K",
    name: "Potassium",
    period: 4,
    group: 1,
    radiusPm: 243,
    ie1Kj: 419,
    shells: [2, 8, 8, 1],
  },
  {
    z: 20,
    sym: "Ca",
    name: "Calcium",
    period: 4,
    group: 2,
    radiusPm: 194,
    ie1Kj: 590,
    shells: [2, 8, 8, 2],
  },
];

export function PeriodicTrendsSim({ onSaveObservation }: PeriodicTrendsSimProps) {
  const topic = TOPIC_MAP["periodic-trends"];
  const [atomicNumber, setAtomicNumber] = useState(11);
  const [trendMode, setTrendMode] = useState<"ie1" | "radius">("ie1");

  const el = ELEMENTS_20[atomicNumber - 1];
  const coreElectrons = el.z - el.shells[el.shells.length - 1];
  const zEff = el.z - coreElectrons;

  const trendCurve = useMemo(() => {
    const pts = ELEMENTS_20.map((item, idx) => {
      const x = 44 + (idx / 19) * 530;
      const val = trendMode === "ie1" ? item.ie1Kj / 2500 : item.radiusPm / 260;
      const y = 132 - val * 108;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return pts.join(" ");
  }, [trendMode]);

  const activeX = 44 + ((el.z - 1) / 19) * 530;
  const activeY = 132 - (trendMode === "ie1" ? el.ie1Kj / 2500 : el.radiusPm / 260) * 108;

  const metrics: MetricSnapshot[] = [
    { label: "Element", value: `${el.sym} (Z=${el.z})`, unit: undefined },
    { label: "Effective Charge", value: `+${zEff}`, unit: "Z_eff" },
    { label: "Atomic Radius", value: String(el.radiusPm), unit: "pm" },
    { label: "1st Ionization E", value: String(el.ie1Kj), unit: "kJ/mol" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAtomicNumber(11);
        setTrendMode("ie1");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label={`${el.name} Bohr shells`}
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {el.name} ({el.sym}) · Period {el.period} · Valence e⁻:{" "}
              {el.shells[el.shells.length - 1]} · Core Shielding: {coreElectrons}
            </text>

            {/* Bohr Shell Diagram */}
            <g transform="translate(180, 148)">
              {el.shells.map((count, sIdx) => {
                const r = 30 + sIdx * 24;
                const isValence = sIdx === el.shells.length - 1;
                return (
                  <g key={`s-${sIdx}`}>
                    <circle
                      r={r}
                      fill="none"
                      stroke={isValence ? "#38BDF8" : "rgba(148, 163, 184, 0.35)"}
                      strokeWidth={isValence ? 1.8 : 1.1}
                    />
                    {Array.from({ length: count }).map((_, eIdx) => {
                      const a = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
                      return (
                        <circle
                          key={`e-${sIdx}-${eIdx}`}
                          cx={Math.cos(a) * r}
                          cy={Math.sin(a) * r}
                          r={isValence ? 4.4 : 3.2}
                          fill={isValence ? "#F59E0B" : "#94A3B8"}
                        />
                      );
                    })}
                  </g>
                );
              })}
              <circle r="15" fill="#EF4444" stroke="#FEF2F2" strokeWidth="1.5" />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-white text-[10px] font-bold font-mono"
              >
                {el.z}p⁺
              </text>
            </g>

            {/* Comparative Atomic Size Sphere */}
            <g transform="translate(425, 148)">
              <text
                x="0"
                y="-92"
                textAnchor="middle"
                className="fill-slate-300 text-[11px] font-mono"
              >
                Relative Atomic Size
              </text>
              <circle
                r={Math.max(10, (el.radiusPm / 243) * 66)}
                fill="rgba(56, 189, 248, 0.22)"
                stroke="#38BDF8"
                strokeWidth="2"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-white text-[13px] font-bold font-mono"
              >
                {el.radiusPm} pm
              </text>
              <text
                x="0"
                y="88"
                textAnchor="middle"
                className="fill-amber-300 text-[11px] font-mono"
              >
                IE₁ = {el.ie1Kj} kJ/mol
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              {trendMode === "ie1"
                ? "First Ionization Energy Sawtooth (Z = 1–20)"
                : "Atomic Radius Periodicity (Z = 1–20)"}
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {el.sym}: {trendMode === "ie1" ? `${el.ie1Kj} kJ/mol` : `${el.radiusPm} pm`}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Periodic trend curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={trendCurve}
              fill="none"
              stroke={trendMode === "ie1" ? "#F59E0B" : "#38BDF8"}
              strokeWidth="2.4"
            />
            <circle
              cx={activeX}
              cy={activeY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              H (Z=1)
            </text>
            <text
              x={44 + (9 / 19) * 530}
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Ne (10)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Ca (20)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Atomic Number (Z)</span>
              <span className="font-mono text-[var(--foreground)]">
                {el.z} · {el.name} ({el.sym})
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={atomicNumber}
              onChange={(e) => setAtomicNumber(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Secondary Plot Metric
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["ie1", "radius"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTrendMode(m)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    trendMode === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m === "ie1" ? "Ionization Energy" : "Atomic Radius"}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Period ${el.period}, ${el.shells.length} Electron Shell${el.shells.length > 1 ? "s" : ""}`}
      dynamicInsightBody={`${el.name} has ${el.z} nuclear protons shielded by ${coreElectrons} core electrons (Z_eff ≈ +${zEff}). Crossing left-to-right raises Z_eff without adding a new shell, shrinking radius to ${el.radiusPm} pm and raising IE₁ to ${el.ie1Kj} kJ/mol.`}
      observationSummary={`${el.sym} (Z=${el.z}): r=${el.radiusPm}pm, IE1=${el.ie1Kj}kJ/mol, Zeff=+${zEff}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
