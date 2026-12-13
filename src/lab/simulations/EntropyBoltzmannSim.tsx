import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface EntropyBoltzmannSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function logBinomial(n: number, k: number) {
  if (k <= 0 || k >= n) return 0;
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += Math.log(i);
  for (let i = 1; i <= k; i++) sum -= Math.log(i);
  for (let i = 1; i <= n - k; i++) sum -= Math.log(i);
  return sum;
}

export function EntropyBoltzmannSim({ onSaveObservation }: EntropyBoltzmannSimProps) {
  const topic = TOPIC_MAP["entropy-boltzmann"];
  const [totalParticles, setTotalParticles] = useState(24);
  const [leftCount, setLeftCount] = useState(24); // starts all in left bulb -> expands spontaneously
  const [isPlaying, setIsPlaying] = useState(true);

  // Random walk Markov step: pick 1 random particle; it hops across the open valve with probability 1
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setLeftCount((curr) => {
        const pPickLeft = curr / totalParticles;
        return Math.random() < pPickLeft
          ? Math.max(0, curr - 1)
          : Math.min(totalParticles, curr + 1);
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [isPlaying, totalParticles]);

  const rightCount = totalParticles - leftCount;
  const lnOmega = useMemo(
    () => logBinomial(totalParticles, leftCount),
    [leftCount, totalParticles],
  );
  const maxLnOmega = useMemo(
    () => logBinomial(totalParticles, Math.floor(totalParticles / 2)),
    [totalParticles],
  );
  const entropyNorm = maxLnOmega > 0 ? (lnOmega / maxLnOmega) * 100 : 100;

  // Binomial multiplicity distribution curve
  const distPath = useMemo(() => {
    const pts: string[] = [];
    for (let k = 0; k <= totalParticles; k++) {
      const val = logBinomial(totalParticles, k);
      const x = 44 + (k / totalParticles) * 530;
      const y = 132 - (val / Math.max(0.1, maxLnOmega)) * 104;
      pts.push(`${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [maxLnOmega, totalParticles]);

  const curX = 44 + (leftCount / totalParticles) * 530;
  const curY = 132 - (lnOmega / Math.max(0.1, maxLnOmega)) * 104;

  const metrics: MetricSnapshot[] = [
    { label: "Left Bulb (n_L)", value: `${leftCount}`, unit: `/${totalParticles}` },
    { label: "Right Bulb (n_R)", value: `${rightCount}`, unit: `/${totalParticles}` },
    { label: "S / k_B (= ln Ω)", value: lnOmega.toFixed(2), unit: undefined },
    { label: "Entropy (% Max)", value: `${Math.round(entropyNorm)}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => {
        setIsPlaying(false);
        setLeftCount((curr) =>
          Math.random() < curr / totalParticles
            ? Math.max(0, curr - 1)
            : Math.min(totalParticles, curr + 1),
        );
      }}
      onReset={() => {
        setLeftCount(totalParticles);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 640 260"
            className="w-full h-full"
            role="img"
            aria-label="Two-compartment statistical mechanics entropy box"
          >
            {/* Two connected gas chambers */}
            <rect
              x="64"
              y="44"
              width="210"
              height="172"
              rx="16"
              fill="#0F172A"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <rect
              x="366"
              y="44"
              width="210"
              height="172"
              rx="16"
              fill="#0F172A"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            {/* Open connecting channel */}
            <rect
              x="272"
              y="114"
              width="96"
              height="32"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="2"
            />

            {/* Left particles */}
            {Array.from({ length: leftCount }).map((_, i) => {
              const px = 86 + ((i * 43 + 17) % 168);
              const py = 66 + ((i * 37 + 11) % 130);
              return <circle key={`l-${i}`} cx={px} cy={py} r="5.5" fill="#38BDF8" />;
            })}

            {/* Right particles */}
            {Array.from({ length: rightCount }).map((_, i) => {
              const px = 388 + ((i * 47 + 23) % 168);
              const py = 66 + ((i * 41 + 19) % 130);
              return <circle key={`r-${i}`} cx={px} cy={py} r="5.5" fill="#F59E0B" />;
            })}

            <text x="169" y="236" textAnchor="middle" className="fill-sky-400 text-xs font-mono">
              Left: {leftCount} particles
            </text>
            <text x="471" y="236" textAnchor="middle" className="fill-amber-400 text-xs font-mono">
              Right: {rightCount} particles
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Boltzmann Entropy S / k_B = ln Ω vs. Left-Chamber Count (n_L)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Max Ω at 50/50 Split ({Math.floor(totalParticles / 2)} /{" "}
              {Math.ceil(totalParticles / 2)})
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Boltzmann entropy multiplicity curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={distPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 (All Right)
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-amber-400 text-[10px] font-mono"
            >
              50/50 Equilibrium
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {totalParticles} (All Left)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Total Gas Particles (N)</span>
              <span className="font-mono text-[var(--foreground)]">{totalParticles}</span>
            </div>
            <input
              type="range"
              min={8}
              max={48}
              step={2}
              value={totalParticles}
              onChange={(e) => {
                const n = Number(e.target.value);
                setTotalParticles(n);
                setLeftCount(Math.min(n, leftCount));
              }}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Manual Partition (n_L)</span>
              <span className="font-mono text-[var(--foreground)]">{leftCount}</span>
            </div>
            <input
              type="range"
              min={0}
              max={totalParticles}
              step={1}
              value={leftCount}
              onChange={(e) => {
                setIsPlaying(false);
                setLeftCount(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Boltzmann Entropy = ${lnOmega.toFixed(2)} k_B (${Math.round(entropyNorm)}% of Max)`}
      dynamicInsightBody={`No force pushes particles into the empty chamber—random motion simply finds the ${Math.floor(
        totalParticles / 2,
      )}/${Math.ceil(
        totalParticles / 2,
      )} split because it has exponentially more microstate arrangements Ω than staying clustered on one side.`}
      observationSummary={`N=${totalParticles}, split ${leftCount}/${rightCount} -> S/k_B=${lnOmega.toFixed(2)} (${Math.round(
        entropyNorm,
      )}% max)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
