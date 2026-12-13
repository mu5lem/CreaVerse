import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CrisprRecombinantCloningSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const TARGET_DNA = "5′-ATGCCGTTAGGACTTGACCTAG-3′"; // PAM TGG at index 10..12
const DNA_BASES = "ATGCCGTTAGGACTTGACCTAG".split("");
const COMP_MAP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

export function CrisprRecombinantCloningSim({
  onSaveObservation,
}: CrisprRecombinantCloningSimProps) {
  const topic = TOPIC_MAP["crispr-recombinant-cloning"];
  const [scanIndex, setScanIndex] = useState(1); // start position along DNA (0..11)
  const [repairMode, setRepairMode] = useState<"NHEJ" | "HDR">("NHEJ");
  const [cleaved, setCleaved] = useState(false);

  // Target spacer is bases 1..9 ('TGCCGTTAG') followed immediately by PAM 'GAC' at 10..12? Wait let's make PAM AGG cleanly at index 9..11!
  // Let's check: indices 0..21:
  // 0:A 1:T 2:G 3:C 4:C 5:G 6:T 7:T 8:A 9:G 10:G 11:A 12:C 13:T...
  // Notice indices 8,9,10 = AGG (5'-NGG-3'!) or indices 9,10,11 = GGA (not NGG). Let's check index 8..10 = AGG -> PAM!
  const checkMatch = useMemo(() => {
    const pamStart = scanIndex + 8; // 8-nt guide spacer shown here for clarity
    const pamTriplet = DNA_BASES.slice(pamStart, pamStart + 3).join("");
    const isPam = pamTriplet.length === 3 && pamTriplet[1] === "G" && pamTriplet[2] === "G";
    const isExactSite = scanIndex === 0 && isPam;
    return { pamStart, pamTriplet, isPam, isExactSite };
  }, [scanIndex]);

  const metrics: MetricSnapshot[] = [
    {
      label: "PAM Triplet (3′)",
      value: checkMatch.pamTriplet || "—",
      unit: checkMatch.isPam ? "Valid 5′-NGG-3′" : "No PAM",
    },
    {
      label: "Guide Match",
      value: checkMatch.isExactSite ? "100% Locked" : "Scanning",
      unit: `Pos +${scanIndex}`,
    },
    {
      label: "Cas9 Cleavage",
      value: cleaved && checkMatch.isExactSite ? "DSB Cut Active" : "Intact dsDNA",
      unit: undefined,
    },
    {
      label: "Repair Outcome",
      value: repairMode === "NHEJ" ? "Gene Knockout" : "Precision Edit",
      unit: repairMode,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setScanIndex(0);
        setRepairMode("NHEJ");
        setCleaved(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="CRISPR-Cas9 PAM recognition and DNA double-strand cleavage"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              CRISPR–Cas9 Ribonucleoprotein · {TARGET_DNA}
            </text>

            {/* Cas9 Protein Halo */}
            <rect
              x={38 + scanIndex * 22}
              y="56"
              width="258"
              height="148"
              rx="32"
              fill={
                checkMatch.isExactSite ? "rgba(16, 185, 129, 0.14)" : "rgba(56, 189, 248, 0.10)"
              }
              stroke={checkMatch.isExactSite ? "#10B981" : "#38BDF8"}
              strokeWidth="2"
              strokeDasharray={checkMatch.isExactSite ? undefined : "5 3"}
            />
            <text
              x={56 + scanIndex * 22}
              y="76"
              className="fill-sky-300 text-[10px] font-mono font-semibold"
            >
              Cas9 Endonuclease + sgRNA
            </text>

            {/* DNA Bases */}
            {DNA_BASES.slice(0, 18).map((b, i) => {
              const bx = 54 + i * 27;
              const isPamBase = i >= checkMatch.pamStart && i < checkMatch.pamStart + 3;
              const cutGap = cleaved && checkMatch.isExactSite && i >= 5 ? 16 : 0;
              return (
                <g key={i} transform={`translate(${cutGap}, 0)`}>
                  <rect
                    x={bx - 10}
                    y="104"
                    width="20"
                    height="22"
                    rx="4"
                    fill={isPamBase ? (checkMatch.isPam ? "#065F46" : "#7F1D1D") : "#1E293B"}
                    stroke={isPamBase ? "#F59E0B" : "#475569"}
                  />
                  <text
                    x={bx}
                    y="119"
                    textAnchor="middle"
                    className="fill-slate-100 text-[11px] font-mono font-semibold"
                  >
                    {b}
                  </text>
                  <rect
                    x={bx - 10}
                    y="142"
                    width="20"
                    height="22"
                    rx="4"
                    fill="#1E293B"
                    stroke="#475569"
                  />
                  <text
                    x={bx}
                    y="157"
                    textAnchor="middle"
                    className="fill-slate-300 text-[11px] font-mono"
                  >
                    {COMP_MAP[b]}
                  </text>
                </g>
              );
            })}

            {/* Scissors / DSB Indicator */}
            {cleaved && checkMatch.isExactSite && (
              <g>
                <line
                  x1="184"
                  y1="92"
                  x2="184"
                  y2="178"
                  stroke="#F43F5E"
                  strokeWidth="2.5"
                  strokeDasharray="3 3"
                />
                <text
                  x="184"
                  y="226"
                  textAnchor="middle"
                  className="fill-rose-300 text-[10.5px] font-mono font-semibold"
                >
                  Double-Strand Break (DSB) 3 bp upstream of 5′-AGG-3′ PAM!
                </text>
              </g>
            )}

            <text x="16" y="258" className="fill-slate-400 text-[10px] font-mono">
              {repairMode === "NHEJ"
                ? "Repair: NHEJ rejoins ends with random indels → frameshift knockout."
                : "Repair: HDR copies donor DNA template across cut → scarless gene insertion."}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Post-Cleavage DNA Repair Outcome ({repairMode})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {repairMode === "NHEJ" ? "No Template (Indel Frameshift)" : "Donor Template Provided"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div
              className={`p-3 rounded-xl border ${repairMode === "NHEJ" ? "bg-rose-500/10 border-rose-500/40" : "bg-[var(--parchment)] border-[var(--border)] opacity-60"}`}
            >
              <div className="font-semibold text-[var(--foreground)]">
                NHEJ (Error-Prone Knockout)
              </div>
              <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                ATGCCG–––AGGACTTG → −2 bp deletion → Stop codon!
              </div>
            </div>
            <div
              className={`p-3 rounded-xl border ${repairMode === "HDR" ? "bg-emerald-500/10 border-emerald-500/40" : "bg-[var(--parchment)] border-[var(--border)] opacity-60"}`}
            >
              <div className="font-semibold text-[var(--foreground)]">
                HDR (Precision Donor Insertion)
              </div>
              <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                ATGCCG[CORRECTED]AGGACTTG → Wild-type restored
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Scan Cas9 Along DNA</span>
              <span className="font-mono text-[var(--foreground)]">Position +{scanIndex}</span>
            </div>
            <input
              type="range"
              min={0}
              max={7}
              step={1}
              value={scanIndex}
              onChange={(e) => {
                setScanIndex(Number(e.target.value));
                setCleaved(false);
              }}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Cellular Repair Pathway
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["NHEJ", "HDR"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRepairMode(r)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    repairMode === r
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            disabled={!checkMatch.isExactSite}
            onClick={() => setCleaved((c) => !c)}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-40 cursor-pointer"
          >
            {checkMatch.isExactSite
              ? cleaved
                ? "Reset Cut DNA"
                : "Trigger Cas9 Double-Strand Cut"
              : "Slide to Pos +0 (5′-AGG-3′ PAM) to Cut"}
          </button>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        checkMatch.isExactSite
          ? "Target PAM + sgRNA Locked!"
          : "Searching for 5′-NGG-3′ PAM Sequence"
      }
      dynamicInsightBody={
        checkMatch.isExactSite
          ? `Cas9 detected the 5′-AGG-3′ PAM motif and matched the sgRNA spacer, unlocking precise double-strand cleavage 3 bp upstream of PAM.`
          : `At Position +${scanIndex}, downstream bases read "${checkMatch.pamTriplet}". Slide back to Position +0 to align with the 5′-AGG-3′ PAM target.`
      }
      observationSummary={`Pos=+${scanIndex}, PAM=${checkMatch.pamTriplet}, cleaved=${cleaved}, repair=${repairMode}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
