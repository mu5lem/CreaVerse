import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface Sn1Sn2ReactionMechanismsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function Sn1Sn2ReactionMechanismsSim({
  onSaveObservation,
}: Sn1Sn2ReactionMechanismsSimProps) {
  const topic = TOPIC_MAP["sn1-sn2-reaction-mechanisms"];
  const [mechanism, setMechanism] = useState<"SN2" | "SN1">("SN2");
  const [coord, setCoord] = useState(50);

  const t = coord / 100;

  // Energy profile curve points
  const energyPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const yVal =
        mechanism === "SN2"
          ? 0.2 + 0.65 * Math.exp(-Math.pow((u - 0.5) / 0.17, 2)) - 0.12 * u
          : 0.22 +
            0.68 * Math.exp(-Math.pow((u - 0.34) / 0.12, 2)) +
            0.34 * Math.exp(-Math.pow((u - 0.72) / 0.11, 2)) +
            0.28 * Math.exp(-Math.pow((u - 0.54) / 0.14, 2)) -
            0.12 * u;
      const x = 48 + u * 516;
      const y = 132 - Math.min(0.95, yVal) * 104;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mechanism]);

  const curU = t;
  const curYVal =
    mechanism === "SN2"
      ? 0.2 + 0.65 * Math.exp(-Math.pow((curU - 0.5) / 0.17, 2)) - 0.12 * curU
      : 0.22 +
        0.68 * Math.exp(-Math.pow((curU - 0.34) / 0.12, 2)) +
        0.34 * Math.exp(-Math.pow((curU - 0.72) / 0.11, 2)) +
        0.28 * Math.exp(-Math.pow((curU - 0.54) / 0.14, 2)) -
        0.12 * curU;
  const markerX = 48 + curU * 516;
  const markerY = 132 - Math.min(0.95, curYVal) * 104;

  const phaseText =
    mechanism === "SN2"
      ? coord < 35
        ? "180° Backside Nucleophile Approach"
        : coord < 65
          ? "Pentacoordinate Trigonal Bipyramidal Transition State"
          : "Walden Stereochemical Inversion Complete"
      : coord < 38
        ? "Rate-Determining C–X Bond Ionization"
        : coord < 68
          ? "Planar sp² Carbocation Intermediate (+)"
          : "50:50 Front/Back Attack → Racemic Mixture";

  const metrics: MetricSnapshot[] = [
    { label: "Mechanism", value: mechanism, unit: mechanism === "SN2" ? "Concerted" : "2-Step" },
    {
      label: "Rate Law",
      value: mechanism === "SN2" ? "k [RX][Nu⁻]" : "k [RX]",
      unit: mechanism === "SN2" ? "2nd Order" : "1st Order",
    },
    {
      label: "Preferred Substrate",
      value: mechanism === "SN2" ? "1° Primary" : "3° Tertiary",
      unit: undefined,
    },
    {
      label: "Stereochemistry",
      value: mechanism === "SN2" ? "100% Inverted" : "50:50 Racemic",
      unit: undefined,
    },
  ];

  // Bond angles for inversion animation
  const umbrellaShift = mechanism === "SN2" ? -24 + t * 48 : Math.min(1, t * 2) * 24 - 24;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMechanism("SN2");
        setCoord(50);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="SN1 vs SN2 organic reaction mechanism bench"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {mechanism} Mechanism · {phaseText}
            </text>

            {/* Nucleophile HO- */}
            <g
              transform={`translate(${mechanism === "SN2" ? 92 + t * 145 : coord < 65 ? 92 : 92 + ((t - 0.65) / 0.35) * 140}, 145)`}
            >
              <circle
                cx="0"
                cy="0"
                r="20"
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-sky-200 text-[11px] font-mono font-semibold"
              >
                OH⁻
              </text>
            </g>

            {/* Central Carbon */}
            <circle
              cx="290"
              cy="145"
              r="24"
              fill="#1E293B"
              stroke={mechanism === "SN1" && coord >= 38 && coord < 68 ? "#F59E0B" : "#E2E8F0"}
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="149"
              textAnchor="middle"
              className="fill-slate-100 text-[12px] font-mono font-semibold"
            >
              {mechanism === "SN1" && coord >= 38 && coord < 68 ? "C⁺" : "C"}
            </text>

            {/* Three Substituents showing umbrella flip */}
            <line
              x1="290"
              y1="121"
              x2={290 + umbrellaShift}
              y2="76"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <circle cx={290 + umbrellaShift} cy="68" r="10" fill="#10B981" />
            <line
              x1="274"
              y1="162"
              x2={274 + umbrellaShift}
              y2="206"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <circle cx={274 + umbrellaShift} cy="214" r="10" fill="#A855F7" />
            <line
              x1="306"
              y1="162"
              x2={306 + umbrellaShift}
              y2="206"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <circle cx={306 + umbrellaShift} cy="214" r="10" fill="#F97316" />

            {/* Leaving Group Br- */}
            <g
              transform={`translate(${mechanism === "SN2" ? 355 + t * 145 : 355 + Math.min(1, t * 1.45) * 145}, 145)`}
            >
              <circle
                cx="0"
                cy="0"
                r="22"
                fill="rgba(244, 63, 94, 0.25)"
                stroke="#F43F5E"
                strokeWidth="2.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-rose-200 text-[11px] font-mono font-semibold"
              >
                Br⁻
              </text>
            </g>

            {mechanism === "SN1" && coord >= 38 && coord < 68 && (
              <text
                x="290"
                y="254"
                textAnchor="middle"
                className="fill-amber-300 text-[10px] font-mono"
              >
                Planar sp² Carbocation Intermediate: Nu⁻ can attack either face equally (50% R + 50%
                S)
              </text>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reaction Coordinate Free-Energy Diagram ({mechanism})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {mechanism === "SN2"
                ? "1 Transition State · 0 Intermediates"
                : "2 Transition States · 1 Carbocation Valley"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="SN1 vs SN2 energy profile"
          >
            <line x1="48" y1="20" x2="48" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="48" y1="132" x2="564" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={energyPath} fill="none" stroke="#0284C7" strokeWidth="2.5" />
            <circle
              cx={markerX}
              cy={markerY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="48" y="144" className="fill-slate-400 text-[10px] font-mono">
              Reactants (RX + Nu⁻)
            </text>
            <text x="564" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Products (RNu + X⁻)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Substitution Pathway
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["SN2", "SN1"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMechanism(m)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    mechanism === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m} ({m === "SN2" ? "Concerted" : "Carbocation"})
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Reaction Coordinate</span>
              <span className="font-mono text-[var(--foreground)]">{coord}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={coord}
              onChange={(e) => setCoord(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={phaseText}
      dynamicInsightBody={
        mechanism === "SN2"
          ? "In SN2, the nucleophile attacks from 180° opposite the leaving group, flipping the three substituent bonds like an umbrella (Walden inversion) in a single bimolecular step."
          : "In SN1, bulky tertiary substituents block backside attack; the leaving group exits first to form a flat sp² carbocation intermediate before nucleophile capture."
      }
      observationSummary={`${mechanism} at ${coord}% (${phaseText})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
