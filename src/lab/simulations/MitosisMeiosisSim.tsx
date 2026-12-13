import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MitosisMeiosisSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const PHASES = [
  {
    name: "Interphase (G₂)",
    min: 0,
    max: 20,
    dna: "4C",
    desc: "DNA already replicated into sister chromatids; centrosomes duplicate.",
  },
  {
    name: "Prophase",
    min: 20,
    max: 40,
    dna: "4C",
    desc: "Chromosomes condense, nuclear envelope dissolves, and mitotic spindle forms.",
  },
  {
    name: "Metaphase",
    min: 40,
    max: 60,
    dna: "4C",
    desc: "Spindle fibers align sister chromatids tightly along the cell equator.",
  },
  {
    name: "Anaphase",
    min: 60,
    max: 80,
    dna: "4C → 2×2C",
    desc: "Cohesin cleaves; sister chromatids are pulled to opposite poles.",
  },
  {
    name: "Telophase & Cytokinesis",
    min: 80,
    max: 101,
    dna: "2 × 2C",
    desc: "Two nuclear envelopes reform and cleavage furrow pinches into two identical cells.",
  },
];

export function MitosisMeiosisSim({ onSaveObservation }: MitosisMeiosisSimProps) {
  const topic = TOPIC_MAP["mitosis-meiosis"];
  const [progress, setProgress] = useState(48); // 0..100
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress((p) => (p + dt * 11) % 100);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const currentPhase = useMemo(
    () => PHASES.find((ph) => progress >= ph.min && progress < ph.max) ?? PHASES[4],
    [progress],
  );

  // Geometry helpers
  const splitOffset = progress > 58 ? Math.min(82, ((progress - 58) / 36) * 82) : 0;
  const pinch = progress > 76 ? Math.min(34, ((progress - 76) / 24) * 34) : 0;
  const alignFrac = Math.min(1, Math.max(0, (progress - 22) / 24));
  const envelopeOpacity = progress < 25 ? 0.85 : progress > 80 ? (progress - 80) / 20 : 0.12;

  const metrics: MetricSnapshot[] = [
    { label: "Mitotic Phase", value: currentPhase.name.split(" ")[0], unit: undefined },
    { label: "Cycle Progress", value: `${Math.round(progress)}`, unit: "%" },
    { label: "DNA Content", value: currentPhase.dna, unit: undefined },
    {
      label: "Daughter Cells",
      value: progress >= 88 ? "2 Identical (2n)" : "1 Dividing",
      unit: undefined,
    },
  ];

  // DNA Content per nucleus curve (G1=2C -> S=4C -> M drops back to 2C)
  const dnaCurve = "M 44 108 L 120 108 L 210 42 L 460 42 L 500 108 L 574 108";
  const curX = 240 + (progress / 100) * 280;
  const curY = progress > 72 ? 108 : 42;

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => {
        setIsPlaying(false);
        setProgress((p) => (p + 20) % 100);
      }}
      onReset={() => {
        setProgress(48);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Mitosis cell division diagram"
          >
            {/* Outer plasma membrane pinching at cytokinesis */}
            <path
              d={`M 320 ${46 + pinch} C 430 ${46 + pinch * 0.3} 490 ${80} 490 140 C 490 200 430 ${234 - pinch * 0.3} 320 ${234 - pinch} C 210 ${234 - pinch * 0.3} 150 200 150 140 C 150 80 210 ${46 + pinch * 0.3} 320 ${46 + pinch} Z`}
              fill="rgba(14, 165, 233, 0.14)"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />

            {/* Centrosomes at left & right poles */}
            {[196, 444].map((cx, i) => (
              <circle key={i} cx={cx} cy="140" r="6" fill="#F59E0B" />
            ))}

            {/* Nuclear envelope(s) */}
            {splitOffset < 10 ? (
              <circle
                cx="320"
                cy="140"
                r="62"
                fill="none"
                stroke="#A855F7"
                strokeWidth="2"
                strokeDasharray={progress > 18 ? "5 4" : undefined}
                strokeOpacity={envelopeOpacity}
              />
            ) : (
              <>
                <circle
                  cx={320 - splitOffset}
                  cy="140"
                  r="44"
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="2"
                  strokeOpacity={envelopeOpacity}
                />
                <circle
                  cx={320 + splitOffset}
                  cy="140"
                  r="44"
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="2"
                  strokeOpacity={envelopeOpacity}
                />
              </>
            )}

            {/* Chromosomes / Sister Chromatids (4 pairs) */}
            {[0, 1, 2, 3].map((idx) => {
              const eqY = 92 + idx * 32;
              const scatterX = 320 + Math.sin(idx * 2.1) * 24 * (1 - alignFrac);
              const scatterY = eqY + Math.cos(idx * 1.9) * 14 * (1 - alignFrac);

              const leftX = scatterX - splitOffset;
              const rightX = scatterX + splitOffset;

              return (
                <g key={idx}>
                  {/* Spindle fibers after Prophase */}
                  {progress > 24 && progress < 86 && (
                    <>
                      <line
                        x1="196"
                        y1="140"
                        x2={leftX - 4}
                        y2={scatterY}
                        stroke="#64748B"
                        strokeWidth="1"
                        strokeOpacity="0.6"
                      />
                      <line
                        x1="444"
                        y1="140"
                        x2={rightX + 4}
                        y2={scatterY}
                        stroke="#64748B"
                        strokeWidth="1"
                        strokeOpacity="0.6"
                      />
                    </>
                  )}
                  <path
                    d={`M ${leftX - 4} ${scatterY - 9} Q ${leftX} ${scatterY} ${leftX - 4} ${scatterY + 9}`}
                    stroke={idx % 2 === 0 ? "#10B981" : "#FB7185"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d={`M ${rightX + 4} ${scatterY - 9} Q ${rightX} ${scatterY} ${rightX + 4} ${scatterY + 9}`}
                    stroke={idx % 2 === 0 ? "#10B981" : "#FB7185"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              );
            })}

            <text
              x="320"
              y="26"
              textAnchor="middle"
              className="fill-amber-300 text-xs font-semibold"
            >
              {currentPhase.name}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Cellular DNA Content Across Cell Cycle (G₁ → S → G₂ → Mitosis)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              DNA: {currentPhase.dna}
            </span>
          </div>
          <svg
            viewBox="0 0 600 138"
            className="w-full h-32 block"
            role="img"
            aria-label="DNA ploidy cycle curve"
          >
            <line x1="44" y1="18" x2="44" y2="122" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="122" x2="574" y2="122" stroke="currentColor" strokeOpacity="0.4" />
            <path d={dnaCurve} fill="none" stroke="#10B981" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="80" y="134" className="fill-slate-400 text-[10px] font-mono">
              G₁ (2C)
            </text>
            <text x="165" y="134" className="fill-slate-400 text-[10px] font-mono">
              S Phase
            </text>
            <text x="340" y="134" className="fill-slate-400 text-[10px] font-mono">
              Mitosis (4C → 2C)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Mitosis Timeline Scrubber
              </span>
              <span className="font-mono text-[var(--foreground)]">{Math.round(progress)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={99}
              step={1}
              value={progress}
              onChange={(e) => {
                setIsPlaying(false);
                setProgress(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "Prophase", val: 28 },
              { label: "Metaphase", val: 48 },
              { label: "Anaphase", val: 68 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setProgress(p.val);
                }}
                className="py-1.5 px-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] hover:bg-[var(--secondary)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={currentPhase.name}
      dynamicInsightBody={currentPhase.desc}
      observationSummary={`${currentPhase.name} (${Math.round(progress)}%) -> DNA ${currentPhase.dna}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
