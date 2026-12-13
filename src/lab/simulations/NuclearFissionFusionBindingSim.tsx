import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface NuclearFissionFusionBindingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const BINDING_POINTS: { a: number; label?: string; be: number }[] = [
  { a: 2, label: "²H", be: 1.11 },
  { a: 4, label: "⁴He", be: 7.07 },
  { a: 12, label: "¹²C", be: 7.68 },
  { a: 16, label: "¹⁶O", be: 7.98 },
  { a: 56, label: "⁵⁶Fe", be: 8.79 },
  { a: 92, label: "⁹²Kr", be: 8.51 },
  { a: 141, label: "¹⁴¹Ba", be: 8.33 },
  { a: 208, label: "²⁰⁸Pb", be: 7.87 },
  { a: 235, label: "²³⁵U", be: 7.59 },
];

export function NuclearFissionFusionBindingSim({
  onSaveObservation,
}: NuclearFissionFusionBindingSimProps) {
  const topic = TOPIC_MAP["nuclear-fission-fusion-binding"];
  const [reaction, setReaction] = useState<"fission" | "fusion">("fission");
  const [progress, setProgress] = useState(55);

  const calc = useMemo(() => {
    if (reaction === "fission") {
      // n + U-235 -> Ba-141 + Kr-92 + 3n + ~200 MeV
      const energyMeV = 200.4;
      const massDefectU = energyMeV / 931.5;
      const perNucleonMeV = energyMeV / 236;
      return {
        eq: "¹n + ²³⁵U → ¹⁴¹Ba + ⁹²Kr + 3 ¹n",
        energyMeV,
        massDefectU,
        perNucleonMeV,
        stageLabel:
          progress < 35
            ? "Thermal Neutron Capture (²³⁶U*)"
            : progress < 70
              ? "Elongating Liquid-Drop Scission"
              : "Daughter Nuclei + 3 Fast Neutrons",
      };
    }
    // D + T -> He-4 + n + 17.6 MeV
    const energyMeV = 17.6;
    const massDefectU = energyMeV / 931.5;
    const perNucleonMeV = energyMeV / 5;
    return {
      eq: "²H (D) + ³H (T) → ⁴He + ¹n",
      energyMeV,
      massDefectU,
      perNucleonMeV,
      stageLabel:
        progress < 35
          ? "High-Temperature Coulomb Approach"
          : progress < 70
            ? "Strong Force Fusion (⁵He*)"
            : "⁴He Alpha + 14.1 MeV Neutron",
    };
  }, [progress, reaction]);

  const curvePath = useMemo(() => {
    return BINDING_POINTS.map((p, idx) => {
      const x = 48 + (p.a / 245) * 516;
      const y = 128 - (p.be / 9.5) * 100;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  }, []);

  const splitFrac = Math.max(0, (progress - 35) / 65);

  const metrics: MetricSnapshot[] = [
    { label: "Energy Released (Q)", value: calc.energyMeV.toFixed(1), unit: "MeV" },
    { label: "Yield per Nucleon", value: calc.perNucleonMeV.toFixed(2), unit: "MeV/A" },
    { label: "Mass Defect (Δm)", value: calc.massDefectU.toFixed(4), unit: "u" },
    {
      label: "Reaction Mode",
      value: reaction === "fission" ? "²³⁵U Fission" : "D–T Fusion",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setReaction("fission");
        setProgress(55);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Nuclear fission vs fusion reaction schematic"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {calc.eq} · Q = +{calc.energyMeV} MeV ({calc.stageLabel})
            </text>

            {reaction === "fission" ? (
              <g>
                {/* Incoming thermal neutron */}
                {progress < 35 && (
                  <g>
                    <circle cx={65 + (progress / 35) * 145} cy="142" r="8" fill="#38BDF8" />
                    <text
                      x={65 + (progress / 35) * 145}
                      y="126"
                      textAnchor="middle"
                      className="fill-sky-300 text-[10px] font-mono"
                    >
                      ¹n
                    </text>
                  </g>
                )}

                {progress < 42 ? (
                  <g>
                    <ellipse
                      cx="265"
                      cy="142"
                      rx={42 + progress * 0.45}
                      ry={42 - progress * 0.18}
                      fill="rgba(245, 158, 11, 0.25)"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                    />
                    <text
                      x="265"
                      y="146"
                      textAnchor="middle"
                      className="fill-amber-200 text-[12px] font-mono font-semibold"
                    >
                      ²³⁵U
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* Energy flash */}
                    <circle
                      cx="270"
                      cy="142"
                      r={16 + splitFrac * 24}
                      fill="rgba(251, 191, 36, 0.16)"
                      stroke="#FBBF24"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="270"
                      y="146"
                      textAnchor="middle"
                      className="fill-amber-300 text-[11px] font-mono font-semibold"
                    >
                      +{calc.energyMeV} MeV
                    </text>

                    {/* Ba-141 */}
                    <circle
                      cx={265 + splitFrac * 155}
                      cy={142 - splitFrac * 44}
                      r="32"
                      fill="rgba(16, 185, 129, 0.28)"
                      stroke="#10B981"
                      strokeWidth="2.5"
                    />
                    <text
                      x={265 + splitFrac * 155}
                      y={146 - splitFrac * 44}
                      textAnchor="middle"
                      className="fill-emerald-200 text-[11px] font-mono font-semibold"
                    >
                      ¹⁴¹Ba
                    </text>

                    {/* Kr-92 */}
                    <circle
                      cx={265 + splitFrac * 145}
                      cy={142 + splitFrac * 52}
                      r="25"
                      fill="rgba(56, 189, 248, 0.28)"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                    />
                    <text
                      x={265 + splitFrac * 145}
                      y={146 + splitFrac * 52}
                      textAnchor="middle"
                      className="fill-sky-200 text-[11px] font-mono font-semibold"
                    >
                      ⁹²Kr
                    </text>

                    {/* 3 Prompt Neutrons */}
                    {[-28, 0, 28].map((dy, idx) => (
                      <circle
                        key={idx}
                        cx={305 + splitFrac * 205}
                        cy={142 + dy * (0.4 + splitFrac)}
                        r="6"
                        fill="#38BDF8"
                      />
                    ))}
                  </g>
                )}
              </g>
            ) : (
              <g>
                {progress < 42 ? (
                  <>
                    <circle
                      cx={125 + (progress / 42) * 115}
                      cy="128"
                      r="20"
                      fill="rgba(56, 189, 248, 0.28)"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                    />
                    <text
                      x={125 + (progress / 42) * 115}
                      y="132"
                      textAnchor="middle"
                      className="fill-sky-200 text-[11px] font-mono"
                    >
                      ²H (D)
                    </text>
                    <circle
                      cx={125 + (progress / 42) * 115}
                      cy="172"
                      r="23"
                      fill="rgba(168, 85, 247, 0.28)"
                      stroke="#A855F7"
                      strokeWidth="2.5"
                    />
                    <text
                      x={125 + (progress / 42) * 115}
                      y="176"
                      textAnchor="middle"
                      className="fill-purple-200 text-[11px] font-mono"
                    >
                      ³H (T)
                    </text>
                  </>
                ) : (
                  <>
                    <circle
                      cx="270"
                      cy="142"
                      r={16 + splitFrac * 26}
                      fill="rgba(251, 191, 36, 0.16)"
                      stroke="#FBBF24"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="270"
                      y="146"
                      textAnchor="middle"
                      className="fill-amber-300 text-[11px] font-mono font-semibold"
                    >
                      +{calc.energyMeV} MeV
                    </text>
                    <circle
                      cx={275 + splitFrac * 150}
                      cy={142 - splitFrac * 36}
                      r="25"
                      fill="rgba(16, 185, 129, 0.3)"
                      stroke="#10B981"
                      strokeWidth="2.5"
                    />
                    <text
                      x={275 + splitFrac * 150}
                      y={146 - splitFrac * 36}
                      textAnchor="middle"
                      className="fill-emerald-200 text-[11px] font-mono font-semibold"
                    >
                      ⁴He
                    </text>
                    <circle
                      cx={280 + splitFrac * 210}
                      cy={142 + splitFrac * 44}
                      r="8"
                      fill="#38BDF8"
                    />
                    <text
                      x={280 + splitFrac * 210}
                      y={162 + splitFrac * 44}
                      textAnchor="middle"
                      className="fill-sky-300 text-[10px] font-mono"
                    >
                      ¹n (14.1 MeV)
                    </text>
                  </>
                )}
              </g>
            )}

            <text x="16" y="256" className="fill-slate-400 text-[10px] font-mono">
              Mass converts to kinetic energy via ΔE = Δm·c² · Notice Fusion releases 3.5
              MeV/nucleon vs 0.85 MeV/nucleon for Fission!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Nuclear Binding Energy per Nucleon Curve (Peak at ⁵⁶Fe)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">Peak: 8.79 MeV/A</span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Nuclear binding energy per nucleon curve"
          >
            <line x1="48" y1="18" x2="48" y2="128" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="48" y1="128" x2="572" y2="128" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            {BINDING_POINTS.map((p) => {
              const x = 48 + (p.a / 245) * 516;
              const y = 128 - (p.be / 9.5) * 100;
              const highlight =
                p.a === 56 ||
                (reaction === "fission" && (p.a === 235 || p.a === 141 || p.a === 92)) ||
                (reaction === "fusion" && (p.a === 2 || p.a === 4));
              return (
                <g key={p.a}>
                  <circle
                    cx={x}
                    cy={y}
                    r={highlight ? 4.5 : 2.5}
                    fill={p.a === 56 ? "#10B981" : highlight ? "#F59E0B" : "#94A3B8"}
                  />
                  {p.label && (
                    <text
                      x={x}
                      y={y - 7}
                      textAnchor="middle"
                      className="fill-slate-400 text-[9px] font-mono"
                    >
                      {p.label}
                    </text>
                  )}
                </g>
              );
            })}
            <text x="48" y="142" className="fill-slate-400 text-[10px] font-mono">
              Mass Number A = 0
            </text>
            <text x="564" y="142" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              A = 240
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Nuclear Process
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["fission", "fusion"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReaction(r)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    reaction === r
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {r === "fission" ? "U-235 Fission" : "D–T Fusion"}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Reaction Stage</span>
              <span className="font-mono text-[var(--foreground)]">{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        reaction === "fission"
          ? "Heavy Nucleus Splitting Climbs Toward Fe-56"
          : "Light Nuclei Fusing Releases Higher Energy per Nucleon"
      }
      dynamicInsightBody={
        reaction === "fission"
          ? `Splitting ²³⁵U (7.59 MeV/nucleon) into ¹⁴¹Ba and ⁹²Kr (~8.4 MeV/nucleon) increases total nuclear binding energy by Δm·c² = 200.4 MeV per fission.`
          : `Fusing Deuterium and Tritium into tightly bound ⁴He (7.07 MeV/nucleon) releases 17.6 MeV across just 5 nucleons (3.52 MeV/A)—4× denser than uranium fission.`
      }
      observationSummary={`${reaction} stage=${progress}% -> Q=${calc.energyMeV} MeV (${calc.perNucleonMeV.toFixed(2)} MeV/A)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
