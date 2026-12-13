import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HardyWeinbergSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HardyWeinbergSim({ onSaveObservation }: HardyWeinbergSimProps) {
  const topic = TOPIC_MAP["hardy-weinberg"];
  const [pFreq, setPFreq] = useState(0.6); // dominant allele A
  const [popSize, setPopSize] = useState(100);
  const [aaFitness, setAaFitness] = useState(1.0); // selection against recessive aa (1 = none, 0.2 = lethal/strong)

  const qFreq = 1 - pFreq;
  const p2 = pFreq * pFreq;
  const twoPq = 2 * pFreq * qFreq;
  const q2 = qFreq * qFreq;

  // Next generation p' after selection on aa (AA=1, Aa=1, aa=aaFitness)
  const wBar = p2 + twoPq + q2 * aaFitness;
  const pNext = (p2 + 0.5 * twoPq) / wBar;
  const deltaP = pNext - pFreq;

  // Multi-generation trajectory over 25 generations
  const traj = useMemo(() => {
    const pts: { gen: number; p: number }[] = [];
    let curP = pFreq;
    for (let g = 0; g <= 25; g++) {
      pts.push({ gen: g, p: curP });
      const curQ = 1 - curP;
      const w = curP * curP + 2 * curP * curQ + curQ * curQ * aaFitness;
      curP = (curP * curP + curP * curQ) / w;
    }
    return pts;
  }, [aaFitness, pFreq]);

  // Organism grid showing exact genotype proportions
  const orgGrid = useMemo(() => {
    const count = 80;
    const nAA = Math.round(p2 * count);
    const nAa = Math.round(twoPq * count);
    return Array.from({ length: count }).map((_, i) =>
      i < nAA ? "AA" : i < nAA + nAa ? "Aa" : "aa",
    );
  }, [p2, twoPq]);

  const metrics: MetricSnapshot[] = [
    { label: "Dominant Freq (p)", value: pFreq.toFixed(2), unit: undefined },
    { label: "Recessive Freq (q)", value: qFreq.toFixed(2), unit: undefined },
    { label: "Heterozygotes (2pq)", value: `${Math.round(twoPq * 100)}`, unit: "%" },
    {
      label: "Δp / Generation",
      value: `${deltaP >= 0 ? "+" : ""}${deltaP.toFixed(3)}`,
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPFreq(0.6);
        setPopSize(100);
        setAaFitness(1.0);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>Population Sample ({popSize} individuals scaled to 80 icons)</span>
            <span>AA (Amber) · Aa (Sky) · aa (Rose)</span>
          </div>

          <div className="grid grid-cols-10 gap-2 my-auto max-w-[540px] mx-auto w-full">
            {orgGrid.map((gt, idx) => (
              <div
                key={idx}
                className={`h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-semibold ${
                  gt === "AA"
                    ? "bg-amber-500/85 text-slate-950"
                    : gt === "Aa"
                      ? "bg-sky-500/85 text-slate-950"
                      : "bg-rose-500/85 text-white"
                }`}
              >
                {gt}
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-6 text-xs font-mono text-slate-300">
            <span>p² = {(p2 * 100).toFixed(1)}% AA</span>
            <span>2pq = {(twoPq * 100).toFixed(1)}% Aa</span>
            <span>q² = {(q2 * 100).toFixed(1)}% aa</span>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              25-Generation Allele Frequency Trajectory p(t)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {aaFitness === 1
                ? "Equilibrium (No Selection)"
                : `Natural Selection (w_aa = ${aaFitness.toFixed(1)})`}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Hardy-Weinberg allele frequency over generations"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={traj
                .map((pt, i) => {
                  const x = 44 + (pt.gen / 25) * 530;
                  const y = 132 - pt.p * 106;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="var(--ember)"
              strokeWidth="2.4"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Gen 0 (p = {pFreq.toFixed(2)})
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Gen 25 (p = {traj[25].p.toFixed(2)})
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Initial Dominant Allele (p)
              </span>
              <span className="font-mono text-[var(--foreground)]">{pFreq.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={pFreq}
              onChange={(e) => setPFreq(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Recessive Fitness (w_aa)</span>
              <span className="font-mono text-[var(--foreground)]">{aaFitness.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.1}
              value={aaFitness}
              onChange={(e) => setAaFitness(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Population Size (N)</span>
              <span className="font-mono text-[var(--foreground)]">{popSize}</span>
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={20}
              value={popSize}
              onChange={(e) => setPopSize(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        aaFitness === 1
          ? "Hardy–Weinberg Equilibrium Holds"
          : "Directional Selection Against Recessive aa"
      }
      dynamicInsightBody={
        aaFitness === 1
          ? `With equal fitness (w = 1.0) and random mating, allele frequency stays constant at p = ${pFreq.toFixed(
              2,
            )} across generations while heterozygotes (Aa) comprise ${(twoPq * 100).toFixed(1)}%.`
          : `When aa survival drops to ${Math.round(
              aaFitness * 100,
            )}%, p climbs by +${deltaP.toFixed(
              3,
            )} in the very next generation, though recessive alleles hide in Aa carriers and decline slowly.`
      }
      observationSummary={`p=${pFreq.toFixed(2)}, w_aa=${aaFitness.toFixed(1)} -> p'=${pNext.toFixed(3)}, 2pq=${(
        twoPq * 100
      ).toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
