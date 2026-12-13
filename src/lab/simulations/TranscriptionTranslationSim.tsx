import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface TranscriptionTranslationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const CODON_TABLE: Record<string, { aa: string; abbr: string }> = {
  AUG: { aa: "Methionine (Start)", abbr: "Met" },
  UUU: { aa: "Phenylalanine", abbr: "Phe" },
  UUC: { aa: "Phenylalanine", abbr: "Phe" },
  GCU: { aa: "Alanine", abbr: "Ala" },
  GCC: { aa: "Alanine", abbr: "Ala" },
  GGA: { aa: "Glycine", abbr: "Gly" },
  UGC: { aa: "Cysteine", abbr: "Cys" },
  AAA: { aa: "Lysine", abbr: "Lys" },
  UGU: { aa: "Cysteine", abbr: "Cys" },
  UAA: { aa: "STOP", abbr: "STOP" },
  UAG: { aa: "STOP", abbr: "STOP" },
  UGA: { aa: "STOP", abbr: "STOP" },
};

const COMPLEMENT_RNA: Record<string, string> = { A: "U", U: "A", C: "G", G: "C" };

const MRNA_SEQS = [
  ["AUG", "GCU", "UUU", "GGA", "AAA", "UAA"],
  ["AUG", "UGC", "GCC", "AAA", "GGA", "UGA"],
];

export function TranscriptionTranslationSim({
  onSaveObservation,
}: TranscriptionTranslationSimProps) {
  const topic = TOPIC_MAP["transcription-translation"];
  const [seqIdx, setSeqIdx] = useState(0);
  const [codonStep, setCodonStep] = useState(2);
  const [isPlaying, setIsPlaying] = useState(true);

  const codons = MRNA_SEQS[seqIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setCodonStep((prev) => {
        if (prev >= codons.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(id);
  }, [codons.length, isPlaying]);

  const currentCodon = codons[codonStep];
  const anticodon = currentCodon
    .split("")
    .map((b) => COMPLEMENT_RNA[b] ?? "N")
    .join("");
  const decoded = CODON_TABLE[currentCodon] ?? { aa: "Unknown", abbr: "???" };

  const polypeptide = useMemo(() => {
    const list: string[] = [];
    for (let i = 0; i <= codonStep; i++) {
      const entry = CODON_TABLE[codons[i]];
      if (!entry || entry.abbr === "STOP") break;
      list.push(entry.abbr);
    }
    return list;
  }, [codonStep, codons]);

  const metrics: MetricSnapshot[] = [
    { label: "Active Codon", value: currentCodon, unit: `#${codonStep + 1}` },
    { label: "tRNA Anticodon", value: anticodon, unit: undefined },
    { label: "Amino Acid", value: decoded.abbr, unit: undefined },
    { label: "Chain Length", value: String(polypeptide.length), unit: "aa" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => setCodonStep((s) => (s + 1) % codons.length)}
      onReset={() => {
        setCodonStep(0);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>5′ → 3′ mRNA Ribosome Scan</span>
            <span className="text-sky-300">
              Codon {codonStep + 1} / {codons.length}
            </span>
          </div>

          {/* Incoming tRNA + Ribosome */}
          <div className="flex flex-col items-center gap-3 my-auto">
            <div className="px-4 py-2.5 rounded-2xl border border-amber-400/50 bg-amber-500/15 text-center">
              <div className="text-[11px] font-mono text-amber-300">
                {decoded.abbr === "STOP" ? "Release Factor Binds" : `tRNA Carrying: ${decoded.aa}`}
              </div>
              <div className="font-mono text-sm font-bold text-white mt-0.5">
                Anticodon: 3′-{anticodon}-5′
              </div>
            </div>

            {/* mRNA Codon Strip */}
            <div className="flex flex-wrap justify-center gap-2">
              {codons.map((c, idx) => {
                const active = idx === codonStep;
                const done = idx < codonStep;
                return (
                  <button
                    key={`${c}-${idx}`}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCodonStep(idx);
                    }}
                    className={`px-3 py-2 rounded-xl border font-mono text-sm font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-sky-500/25 border-sky-400 text-white scale-105 shadow-md"
                        : done
                          ? "bg-slate-800/70 border-emerald-500/40 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-400"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            {/* Growing Polypeptide Chain */}
            <div className="w-full pt-3 border-t border-slate-800 flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-2">Polypeptide:</span>
              {polypeptide.map((aa, i) => (
                <React.Fragment key={`${aa}-${i}`}>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono font-semibold text-emerald-200">
                    {aa}
                  </span>
                  {i < polypeptide.length - 1 && <span className="text-slate-500 text-xs">—</span>}
                </React.Fragment>
              ))}
              {decoded.abbr === "STOP" && (
                <span className="text-xs font-mono text-rose-400 ml-1">[Released]</span>
              )}
            </div>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Polypeptide Elongation Progress by mRNA Codon Index
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {polypeptide.length} residues linked
            </span>
          </div>
          <svg
            viewBox="0 0 600 120"
            className="w-full h-24 block"
            role="img"
            aria-label="Translation progress chart"
          >
            {codons.map((c, idx) => {
              const bx = 42 + idx * 88;
              const isStop = CODON_TABLE[c]?.abbr === "STOP";
              const built = idx <= codonStep;
              return (
                <g key={`bar-${idx}`}>
                  <rect
                    x={bx}
                    y={built ? 24 : 58}
                    width="64"
                    height={built ? 62 : 28}
                    rx="6"
                    fill={isStop ? (built ? "#F43F5E" : "#334155") : built ? "#10B981" : "#334155"}
                  />
                  <text
                    x={bx + 32}
                    y="106"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {c}
                  </text>
                  <text
                    x={bx + 32}
                    y={built ? 60 : 76}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-mono"
                  >
                    {CODON_TABLE[c]?.abbr}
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
              mRNA Strand Preset
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSeqIdx(idx);
                    setCodonStep(0);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    seqIdx === idx
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  Strand {idx === 0 ? "A (Met-Ala-Phe...)" : "B (Met-Cys-Ala...)"}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Ribosome Position</span>
              <span className="font-mono text-[var(--foreground)]">
                Codon {codonStep + 1} ({currentCodon})
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={codons.length - 1}
              step={1}
              value={codonStep}
              onChange={(e) => {
                setIsPlaying(false);
                setCodonStep(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        decoded.abbr === "STOP"
          ? "Termination at Stop Codon"
          : `Peptide Bond Formation (${decoded.abbr})`
      }
      dynamicInsightBody={
        decoded.abbr === "STOP"
          ? `No tRNA matches ${currentCodon}; a protein release factor binds the A-site and frees the ${polypeptide.length}-amino-acid chain.`
          : `tRNA anticodon 3′-${anticodon}-5′ base-pairs with mRNA codon 5′-${currentCodon}-3′ (A↔U, C↔G), adding ${decoded.aa} to the nascent polypeptide.`
      }
      observationSummary={`mRNA codon ${currentCodon} -> anticodon ${anticodon} (${decoded.abbr}), chain=${polypeptide.join("-")}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
