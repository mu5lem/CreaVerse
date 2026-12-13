import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CellularRespirationEtcSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type EtcCondition = "normal" | "hypoxia" | "cyanide" | "uncoupler";

const CONDITION_META: Record<
  EtcCondition,
  {
    label: string;
    eFlow: number;
    hGrad: number;
    atpPerGlucose: number;
    heatPct: number;
    desc: string;
  }
> = {
  normal: {
    label: "Normal Aerobic",
    eFlow: 100,
    hGrad: 100,
    atpPerGlucose: 32,
    heatPct: 35,
    desc: "Electrons flow smoothly from NADH/FADH₂ through Complexes I–IV to O₂, powering H⁺ pumping and ATP synthase (~32 ATP/glucose).",
  },
  hypoxia: {
    label: "Hypoxia (No O₂)",
    eFlow: 10,
    hGrad: 12,
    atpPerGlucose: 2,
    heatPct: 20,
    desc: "Without O₂ as final acceptor at Complex IV, NADH accumulates, ETC freezes, and cells fall back to 2 ATP/glucose via lactate fermentation.",
  },
  cyanide: {
    label: "Cyanide (Blocks IV)",
    eFlow: 0,
    hGrad: 5,
    atpPerGlucose: 2,
    heatPct: 15,
    desc: "Cyanide binds Fe³⁺ in Complex IV (cytochrome c oxidase), halting electron transfer and collapsing oxidative phosphorylation.",
  },
  uncoupler: {
    label: "DNP Uncoupler",
    eFlow: 125,
    hGrad: 18,
    atpPerGlucose: 4,
    heatPct: 92,
    desc: "Protonophores punch H⁺ leaks across the inner membrane: ETC runs furiously consuming O₂, but energy dissipates as feverish heat instead of ATP.",
  },
};

export function CellularRespirationEtcSim({ onSaveObservation }: CellularRespirationEtcSimProps) {
  const topic = TOPIC_MAP["cellular-respiration-etc"];
  const [condition, setCondition] = useState<EtcCondition>("normal");
  const [glucoseRate, setGlucoseRate] = useState(2);
  const [tick, setTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTick((t) => (t + dt * 2.2) % 100);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const info = CONDITION_META[condition];
  const totalAtpRate = info.atpPerGlucose * glucoseRate;

  const metrics: MetricSnapshot[] = [
    { label: "ATP / Glucose", value: `${info.atpPerGlucose}`, unit: "ATP" },
    { label: "ATP Output Rate", value: `${totalAtpRate}`, unit: "ATP/cycle" },
    {
      label: "H⁺ Gradient (ΔpH)",
      value: `${info.hGrad}%`,
      unit: condition === "uncoupler" ? "Leaking" : info.hGrad > 60 ? "High" : "Collapsed",
    },
    { label: "Thermal Heat Loss", value: `${info.heatPct}%`, unit: "energy" },
  ];

  const complexes = useMemo(
    () => [
      { id: "I", x: 105, hPump: true },
      { id: "II", x: 185, hPump: false },
      { id: "III", x: 265, hPump: true },
      { id: "IV", x: 350, hPump: true },
    ],
    [],
  );

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setCondition("normal");
        setGlucoseRate(2);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Mitochondrial electron transport chain and ATP synthase"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Inner Mitochondrial Membrane · {info.label} · Yield = {info.atpPerGlucose} ATP /
              glucose
            </text>

            {/* Intermembrane Space (Top) */}
            <rect x="24" y="38" width="532" height="72" rx="10" fill="rgba(245, 158, 11, 0.08)" />
            <text x="36" y="56" className="fill-amber-300 text-[10px] font-mono">
              Intermembrane Space (High [H⁺] = {info.hGrad}%)
            </text>

            {/* Phospholipid Bilayer */}
            <rect
              x="24"
              y="110"
              width="532"
              height="58"
              fill="rgba(56, 189, 248, 0.14)"
              stroke="#334155"
              strokeWidth="1.5"
            />

            {/* Matrix (Bottom) */}
            <rect x="24" y="168" width="532" height="90" rx="10" fill="rgba(16, 185, 129, 0.07)" />
            <text x="36" y="246" className="fill-emerald-300 text-[10px] font-mono">
              Mitochondrial Matrix · NADH → NAD⁺ + H⁺ + 2e⁻
            </text>

            {/* Complexes I - IV */}
            {complexes.map((c) => {
              const blocked = condition === "cyanide" && c.id === "IV";
              return (
                <g key={c.id}>
                  <rect
                    x={c.x - 24}
                    y="98"
                    width="48"
                    height="82"
                    rx="12"
                    fill={blocked ? "#7F1D1D" : "#1E293B"}
                    stroke={blocked ? "#EF4444" : "#38BDF8"}
                    strokeWidth="2"
                  />
                  <text
                    x={c.x}
                    y="143"
                    textAnchor="middle"
                    className="fill-slate-100 text-[12px] font-mono font-semibold"
                  >
                    {c.id}
                  </text>
                  {c.hPump && info.eFlow > 20 && (
                    <text
                      x={c.x}
                      y="88"
                      textAnchor="middle"
                      className="fill-amber-300 text-[10px] font-mono"
                    >
                      ↑ H⁺
                    </text>
                  )}
                </g>
              );
            })}

            {/* Moving Electrons along chain */}
            {info.eFlow > 15 &&
              [0, 1, 2].map((i) => {
                const frac = (tick * (info.eFlow / 100) * 0.4 + i / 3) % 1;
                const ex = 105 + frac * 245;
                return <circle key={i} cx={ex} cy="124" r="4.5" fill="#FBBF24" />;
              })}

            {/* Terminal O2 */}
            <text
              x="350"
              y="206"
              textAnchor="middle"
              className={`text-[10.5px] font-mono ${condition === "hypoxia" ? "fill-rose-400" : "fill-sky-300"}`}
            >
              {condition === "hypoxia"
                ? "No O₂ Acceptor!"
                : condition === "cyanide"
                  ? "CN⁻ Blocks IV"
                  : "½O₂ + 2H⁺ → H₂O"}
            </text>

            {/* Uncoupler Leak Arrow */}
            {condition === "uncoupler" && (
              <g>
                <line
                  x1="418"
                  y1="84"
                  x2="418"
                  y2="196"
                  stroke="#F43F5E"
                  strokeWidth="3"
                  strokeDasharray="4 3"
                />
                <text
                  x="418"
                  y="76"
                  textAnchor="middle"
                  className="fill-rose-300 text-[9.5px] font-mono"
                >
                  DNP H⁺ Leak (Heat!)
                </text>
              </g>
            )}

            {/* ATP Synthase Rotor */}
            <g>
              <rect
                x="462"
                y="96"
                width="58"
                height="90"
                rx="14"
                fill="#1E293B"
                stroke="#10B981"
                strokeWidth="2.5"
              />
              <text
                x="491"
                y="128"
                textAnchor="middle"
                className="fill-emerald-300 text-[10px] font-mono font-semibold"
              >
                ATP
              </text>
              <text
                x="491"
                y="142"
                textAnchor="middle"
                className="fill-emerald-300 text-[10px] font-mono font-semibold"
              >
                Synthase
              </text>
              {info.atpPerGlucose >= 10 && (
                <text
                  x="491"
                  y="210"
                  textAnchor="middle"
                  className="fill-emerald-300 text-[11px] font-mono font-semibold"
                >
                  ADP + Pᵢ → ATP
                </text>
              )}
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Stage-by-Stage ATP Breakdown per Glucose Molecule
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Total: {info.atpPerGlucose} ATP
            </span>
          </div>
          <svg
            viewBox="0 0 600 120"
            className="w-full h-28 block"
            role="img"
            aria-label="Cellular respiration ATP yield bars"
          >
            {[
              { label: "Glycolysis (Cytosol)", val: 2, color: "#38BDF8" },
              {
                label: "Krebs Cycle (Matrix)",
                val: condition === "hypoxia" || condition === "cyanide" ? 0 : 2,
                color: "#A855F7",
              },
              {
                label: "Oxidative Phosphorylation (ETC)",
                val: Math.max(
                  0,
                  info.atpPerGlucose - (condition === "hypoxia" || condition === "cyanide" ? 2 : 4),
                ),
                color: "#10B981",
              },
            ].map((stage, idx) => {
              const y = 16 + idx * 32;
              const barW = (stage.val / 30) * 320;
              return (
                <g key={stage.label}>
                  <text x="12" y={y + 14} className="fill-slate-400 text-[11px] font-mono">
                    {stage.label}
                  </text>
                  <rect
                    x="240"
                    y={y + 2}
                    width={Math.max(4, barW)}
                    height="18"
                    rx="4"
                    fill={stage.color}
                  />
                  <text
                    x={248 + Math.max(4, barW)}
                    y={y + 15}
                    className="fill-slate-200 text-[11px] font-mono font-semibold"
                  >
                    {stage.val} ATP
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Metabolic / Inhibitor Condition
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(CONDITION_META) as EtcCondition[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCondition(k)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    condition === k
                      ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)] shadow-xs"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {CONDITION_META[k].label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Glucose Input Flux</span>
              <span className="font-mono text-[var(--foreground)]">{glucoseRate}× molecules</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={glucoseRate}
              onChange={(e) => setGlucoseRate(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={info.label}
      dynamicInsightBody={info.desc}
      observationSummary={`${info.label}, flux=${glucoseRate}x -> ${info.atpPerGlucose} ATP/glucose (${totalAtpRate} ATP/cycle)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
