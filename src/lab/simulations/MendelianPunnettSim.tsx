import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MendelianPunnettSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type Genotype = "AA" | "Aa" | "aa";

export function MendelianPunnettSim({ onSaveObservation }: MendelianPunnettSimProps) {
  const topic = TOPIC_MAP["mendelian-punnett"];
  const [parent1, setParent1] = useState<Genotype>("Aa");
  const [parent2, setParent2] = useState<Genotype>("Aa");
  const [dominanceMode, setDominanceMode] = useState<"complete" | "incomplete">("complete");

  const grid = useMemo(() => {
    const g1 = [parent1[0], parent1[1]];
    const g2 = [parent2[0], parent2[1]];
    const cells: { row: number; col: number; geno: Genotype; label: string; color: string }[] = [];
    let countAA = 0;
    let countAa = 0;
    let countaa = 0;

    g1.forEach((a1, r) => {
      g2.forEach((a2, c) => {
        const sorted = [a1, a2].sort().join("") as Genotype; // 'A' < 'a' in ASCII
        if (sorted === "AA") countAA++;
        else if (sorted === "Aa") countAa++;
        else countaa++;

        const label =
          dominanceMode === "complete"
            ? sorted === "aa"
              ? "White (aa)"
              : `Purple (${sorted})`
            : sorted === "AA"
              ? "Red (AA)"
              : sorted === "Aa"
                ? "Pink (Aa)"
                : "White (aa)";
        const color =
          dominanceMode === "complete"
            ? sorted === "aa"
              ? "#E2E8F0"
              : "#7C3AED"
            : sorted === "AA"
              ? "#DC2626"
              : sorted === "Aa"
                ? "#F472B6"
                : "#E2E8F0";
        cells.push({ row: r, col: c, geno: sorted, label, color });
      });
    });

    const domPct = Math.round(((countAA + (dominanceMode === "complete" ? countAa : 0)) / 4) * 100);
    return { g1, g2, cells, countAA, countAa, countaa, domPct };
  }, [dominanceMode, parent1, parent2]);

  const metrics: MetricSnapshot[] = [
    { label: "Cross", value: `${parent1} × ${parent2}`, unit: undefined },
    {
      label: "Genotype Ratio",
      value: `${grid.countAA}:${grid.countAa}:${grid.countaa}`,
      unit: "AA:Aa:aa",
    },
    {
      label: dominanceMode === "complete" ? "Dominant Phenotype" : "Pink Heterozygote",
      value: dominanceMode === "complete" ? `${grid.domPct}%` : `${grid.countAa * 25}%`,
      unit: undefined,
    },
    { label: "Recessive (aa)", value: `${grid.countaa * 25}%`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setParent1("Aa");
        setParent2("Aa");
        setDominanceMode("complete");
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>
              Punnett Square: {parent1} × {parent2}
            </span>
            <span className="text-sky-300">
              {dominanceMode === "complete" ? "Complete Dominance" : "Incomplete Dominance"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full my-auto">
            <div />
            {grid.g2.map((al, i) => (
              <div
                key={`p2-${i}`}
                className="py-2 rounded-xl bg-slate-800 border border-slate-700 text-center font-mono text-sm font-bold text-sky-300"
              >
                {al}
              </div>
            ))}

            {[0, 1].map((r) => (
              <React.Fragment key={`row-${r}`}>
                <div className="py-5 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono text-sm font-bold text-amber-300">
                  {grid.g1[r]}
                </div>
                {[0, 1].map((c) => {
                  const cell = grid.cells[r * 2 + c];
                  return (
                    <div
                      key={`cell-${r}-${c}`}
                      className="p-3 rounded-xl border border-slate-700 bg-slate-900 flex flex-col items-center justify-center gap-1.5"
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-white/40"
                        style={{ backgroundColor: cell.color }}
                      />
                      <span className="font-mono text-base font-bold text-white">{cell.geno}</span>
                      <span className="text-[10px] font-mono text-slate-300">
                        {cell.label.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Offspring Genotype Probability Distribution (%)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {grid.countAA * 25}% AA · {grid.countAa * 25}% Aa · {grid.countaa * 25}% aa
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Punnett genotype bar chart"
          >
            {[
              { label: "AA (Homozygous Dom.)", pct: grid.countAA * 25, color: "#8B5CF6" },
              { label: "Aa (Heterozygous)", pct: grid.countAa * 25, color: "#38BDF8" },
              { label: "aa (Homozygous Rec.)", pct: grid.countaa * 25, color: "#94A3B8" },
            ].map((bar, idx) => {
              const bx = 68 + idx * 170;
              const bh = Math.max(4, (bar.pct / 100) * 80);
              return (
                <g key={bar.label}>
                  <rect x={bx} y={102 - bh} width="94" height={bh} rx="6" fill={bar.color} />
                  <text
                    x={bx + 47}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[10px] font-mono"
                  >
                    {bar.label}
                  </text>
                  <text
                    x={bx + 47}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {bar.pct}%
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
              Parent 1 Genotype
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["AA", "Aa", "aa"] as Genotype[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setParent1(g)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    parent1 === g
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Parent 2 Genotype
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["AA", "Aa", "aa"] as Genotype[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setParent2(g)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    parent2 === g
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Allele Interaction
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "complete", label: "Complete Dom." },
                  { id: "incomplete", label: "Incomplete Dom." },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDominanceMode(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    dominanceMode === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Genotype Split: ${grid.countAA * 25}% AA · ${grid.countAa * 25}% Aa · ${grid.countaa * 25}% aa`}
      dynamicInsightBody={
        dominanceMode === "complete"
          ? `Under complete dominance, both AA and Aa display the dominant purple trait (${grid.domPct}%), while only aa expresses white (${grid.countaa * 25}%).`
          : `Under incomplete dominance, heterozygote Aa expresses an intermediate pink phenotype (${grid.countAa * 25}%), matching the genotypic ratio.`
      }
      observationSummary={`${parent1} x ${parent2} (${dominanceMode}) -> ${grid.countAA}:${grid.countAa}:${grid.countaa}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
