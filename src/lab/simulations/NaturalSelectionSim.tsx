import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface NaturalSelectionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function NaturalSelectionSim({ onSaveObservation }: NaturalSelectionSimProps) {
  const topic = TOPIC_MAP["natural-selection"];
  const [barkDarkness, setBarkDarkness] = useState(0.75);
  const [predationRate, setPredationRate] = useState(0.55);
  const [generation, setGeneration] = useState(12);

  // Compute generational trajectory deterministically via relative fitness of light vs dark morphs
  const history = useMemo(() => {
    const wLight = 1 - predationRate * barkDarkness * 0.75;
    const wDark = 1 - predationRate * (1 - barkDarkness) * 0.75;
    const pts: { gen: number; pDark: number; pLight: number }[] = [];
    let pDark = 0.15;
    for (let g = 0; g <= 25; g++) {
      pts.push({ gen: g, pDark, pLight: 1 - pDark });
      const wBar = pDark * wDark + (1 - pDark) * wLight;
      pDark = Math.min(0.99, Math.max(0.01, (pDark * wDark) / wBar));
    }
    return { pts, wLight, wDark };
  }, [barkDarkness, predationRate]);

  const current = history.pts[generation];
  const darkMothsCount = Math.round(current.pDark * 30);
  const lightMothsCount = 30 - darkMothsCount;

  const darkCurve = history.pts
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"} ${(44 + (pt.gen / 25) * 530).toFixed(1)} ${(132 - pt.pDark * 106).toFixed(1)}`,
    )
    .join(" ");
  const lightCurve = history.pts
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"} ${(44 + (pt.gen / 25) * 530).toFixed(1)} ${(132 - pt.pLight * 106).toFixed(1)}`,
    )
    .join(" ");

  const barkColor = useMemo(() => {
    const v = Math.round(215 - barkDarkness * 165);
    return `rgb(${v}, ${Math.round(v * 0.92)}, ${Math.round(v * 0.84)})`;
  }, [barkDarkness]);

  const metrics: MetricSnapshot[] = [
    { label: "Dark Morph %", value: (current.pDark * 100).toFixed(1), unit: "%" },
    { label: "Light Morph %", value: (current.pLight * 100).toFixed(1), unit: "%" },
    { label: "Dark Fitness (w)", value: history.wDark.toFixed(2), unit: undefined },
    { label: "Generation", value: String(generation), unit: "gen" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onStep={() => setGeneration((g) => Math.min(25, g + 1))}
      onReset={() => {
        setBarkDarkness(0.75);
        setPredationRate(0.55);
        setGeneration(12);
      }}
      canvasStage={
        <div
          className="p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between transition-colors duration-300"
          style={{ backgroundColor: barkColor }}
        >
          <div className="flex items-center justify-between text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-950/75 text-slate-100">
            <span>Peppered Moth Bark Camouflage (30 individuals)</span>
            <span>
              Gen {generation}: {darkMothsCount} Dark / {lightMothsCount} Light
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-3 py-4 place-items-center">
            {Array.from({ length: 30 }).map((_, idx) => {
              const isDark = idx < darkMothsCount;
              return (
                <svg key={idx} viewBox="0 0 36 28" className="w-8 h-6 drop-shadow-xs">
                  <path
                    d="M18 6 C12 2, 4 6, 3 15 C6 19, 13 18, 18 14 C23 18, 30 19, 33 15 C32 6, 24 2, 18 6 Z"
                    fill={isDark ? "#1E293B" : "#F8FAFC"}
                    stroke={isDark ? "#0F172A" : "#64748B"}
                    strokeWidth="1.4"
                  />
                  <line
                    x1="18"
                    y1="5"
                    x2="18"
                    y2="21"
                    stroke={isDark ? "#475569" : "#94A3B8"}
                    strokeWidth="2"
                  />
                </svg>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-950/75 text-slate-200">
            <span>Light bark favors pale typica morph</span>
            <span>Soot-darkened bark favors carbonaria morph</span>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Phenotype Frequency Evolution Over 25 Generations
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Dark: {(current.pDark * 100).toFixed(1)}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Natural selection morph frequencies"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={darkCurve} fill="none" stroke="#F97316" strokeWidth="2.4" />
            <path
              d={lightCurve}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />
            <circle
              cx={44 + (generation / 25) * 530}
              cy={132 - current.pDark * 106}
              r="5"
              fill="#F97316"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Gen 0
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Gen 25
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Bark Darkness (Soot Cover)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(barkDarkness * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={barkDarkness}
              onChange={(e) => setBarkDarkness(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Bird Predation Pressure</span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(predationRate * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={predationRate}
              onChange={(e) => setPredationRate(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Generation Time</span>
              <span className="font-mono text-[var(--foreground)]">Gen {generation}</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={generation}
              onChange={(e) => setGeneration(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        barkDarkness >= 0.5
          ? "Directional Selection Toward Dark Morph"
          : "Selection Favors Light Camouflage"
      }
      dynamicInsightBody={
        barkDarkness >= 0.5
          ? `On dark bark (${Math.round(barkDarkness * 100)}% soot), birds spot light moths easily (w=${history.wLight.toFixed(2)}), boosting dark-morph frequency to ${(current.pDark * 100).toFixed(1)}% by Gen ${generation}.`
          : `On pale lichen-covered bark, light moths blend in (w=${history.wLight.toFixed(2)}) while dark moths stand out (w=${history.wDark.toFixed(2)}), keeping dark frequency low at ${(current.pDark * 100).toFixed(1)}%.`
      }
      observationSummary={`Bark=${Math.round(barkDarkness * 100)}%, Gen=${generation} -> Dark=${(current.pDark * 100).toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
