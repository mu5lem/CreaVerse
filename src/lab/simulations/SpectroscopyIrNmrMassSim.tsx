import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SpectroscopyIrNmrMassSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type MoleculeKey = "ethanol" | "acetone" | "acetic-acid" | "ethyl-acetate";

interface MoleculeSpec {
  name: string;
  formula: string;
  molarMass: number;
  irPeaks: { wn: number; depth: number; width: number; label: string }[];
  nmrSignals: { ppm: number; mult: string; bars: number[]; label: string }[];
  diagnosticNote: string;
}

const MOLECULES: Record<MoleculeKey, MoleculeSpec> = {
  ethanol: {
    name: "Ethanol",
    formula: "CH₃CH₂OH",
    molarMass: 46,
    irPeaks: [
      { wn: 3350, depth: 0.65, width: 220, label: "Broad O–H" },
      { wn: 2970, depth: 0.45, width: 70, label: "sp³ C–H" },
      { wn: 1050, depth: 0.58, width: 60, label: "C–O" },
    ],
    nmrSignals: [
      { ppm: 1.18, mult: "Triplet (3H)", bars: [0.35, 0.7, 0.35], label: "–CH₃" },
      { ppm: 3.68, mult: "Quartet (2H)", bars: [0.22, 0.65, 0.65, 0.22], label: "–CH₂–" },
      { ppm: 4.65, mult: "Singlet (1H)", bars: [0.45], label: "–OH" },
    ],
    diagnosticNote:
      "Broad hydrogen-bonded O–H stretch near 3350 cm⁻¹ plus classic ethyl quartet–triplet splitting in ¹H NMR.",
  },
  acetone: {
    name: "Propanone (Acetone)",
    formula: "CH₃COCH₃",
    molarMass: 58,
    irPeaks: [
      { wn: 2980, depth: 0.28, width: 65, label: "sp³ C–H" },
      { wn: 1715, depth: 0.85, width: 42, label: "Sharp C=O" },
      { wn: 1220, depth: 0.52, width: 55, label: "C–C(=O)" },
    ],
    nmrSignals: [{ ppm: 2.12, mult: "Singlet (6H)", bars: [0.95], label: "2 × CH₃" }],
    diagnosticNote:
      "Sharp intense carbonyl C=O peak at 1715 cm⁻¹ with no O–H band; symmetry makes all 6 protons a single ¹H NMR singlet.",
  },
  "acetic-acid": {
    name: "Ethanoic (Acetic) Acid",
    formula: "CH₃COOH",
    molarMass: 60,
    irPeaks: [
      { wn: 3020, depth: 0.74, width: 320, label: "Carboxylic O–H" },
      { wn: 1712, depth: 0.86, width: 45, label: "Acid C=O" },
      { wn: 1290, depth: 0.55, width: 55, label: "C–O" },
    ],
    nmrSignals: [
      { ppm: 2.1, mult: "Singlet (3H)", bars: [0.78], label: "–CH₃" },
      { ppm: 11.4, mult: "Singlet (1H)", bars: [0.48], label: "–COOH" },
    ],
    diagnosticNote:
      "Very broad acidic O–H (2500–3300 cm⁻¹) overlapping C–H plus strong C=O and extreme downfield δ = 11.4 ppm proton.",
  },
  "ethyl-acetate": {
    name: "Ethyl Ethanoate",
    formula: "CH₃COOCH₂CH₃",
    molarMass: 88,
    irPeaks: [
      { wn: 2985, depth: 0.42, width: 70, label: "sp³ C–H" },
      { wn: 1740, depth: 0.88, width: 40, label: "Ester C=O" },
      { wn: 1240, depth: 0.75, width: 50, label: "Ester C–O" },
    ],
    nmrSignals: [
      { ppm: 1.26, mult: "Triplet (3H)", bars: [0.35, 0.7, 0.35], label: "–CH₃" },
      { ppm: 2.04, mult: "Singlet (3H)", bars: [0.75], label: "CH₃CO–" },
      { ppm: 4.12, mult: "Quartet (2H)", bars: [0.22, 0.65, 0.65, 0.22], label: "–OCH₂–" },
    ],
    diagnosticNote:
      "Ester C=O shifted higher to 1740 cm⁻¹ with strong C–O stretch at 1240 cm⁻¹ and deshielded –OCH₂– quartet at 4.12 ppm.",
  },
};

export function SpectroscopyIrNmrMassSim({ onSaveObservation }: SpectroscopyIrNmrMassSimProps) {
  const topic = TOPIC_MAP["spectroscopy-ir-nmr-mass"];
  const [molKey, setMolKey] = useState<MoleculeKey>("ethanol");
  const [probeWn, setProbeWn] = useState(3350);

  const mol = MOLECULES[molKey];

  const irPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const wn = 4000 - (i / 140) * 3500;
      let trans = 0.94;
      for (const peak of mol.irPeaks) {
        const diff = wn - peak.wn;
        trans -= peak.depth * Math.exp(-(diff * diff) / (2 * peak.width * peak.width));
      }
      trans = Math.max(0.06, Math.min(0.98, trans));
      const x = 44 + ((4000 - wn) / 3500) * 516;
      const y = 240 - trans * 182;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mol]);

  const probeX = 44 + ((4000 - probeWn) / 3500) * 516;
  const closestPeak = mol.irPeaks.reduce((best, p) =>
    Math.abs(p.wn - probeWn) < Math.abs(best.wn - probeWn) ? p : best,
  );
  const nearPeak = Math.abs(closestPeak.wn - probeWn) <= closestPeak.width * 1.4;

  const metrics: MetricSnapshot[] = [
    { label: "Compound", value: mol.formula, unit: `M⁺=${mol.molarMass}` },
    { label: "IR Probe (ν̃)", value: `${probeWn}`, unit: "cm⁻¹" },
    {
      label: "Matched Band",
      value: nearPeak ? closestPeak.label : "Baseline",
      unit: nearPeak ? `${closestPeak.wn} cm⁻¹` : "",
    },
    { label: "¹H NMR Signals", value: `${mol.nmrSignals.length}`, unit: "environments" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMolKey("ethanol");
        setProbeWn(3350);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 278"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Infrared transmittance spectrum"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              IR Spectrum: {mol.name} ({mol.formula}) · % Transmittance vs Wavenumber (4000 → 500
              cm⁻¹)
            </text>

            {/* Axes */}
            <line x1="44" y1="44" x2="44" y2="244" stroke="#475569" strokeWidth="1.5" />
            <line x1="44" y1="244" x2="560" y2="244" stroke="#475569" strokeWidth="1.5" />

            {/* Probe Line */}
            <line
              x1={probeX}
              y1="44"
              x2={probeX}
              y2="244"
              stroke="#F59E0B"
              strokeDasharray="4 3"
              strokeWidth="1.8"
            />

            {/* IR Spectrum Trace */}
            <path d={irPath} fill="none" stroke="#38BDF8" strokeWidth="2.4" />

            {/* Peak Annotations */}
            {mol.irPeaks.map((p) => {
              const px = 44 + ((4000 - p.wn) / 3500) * 516;
              const py = 240 - Math.max(0.08, 0.94 - p.depth) * 182;
              return (
                <g key={p.wn}>
                  <circle cx={px} cy={py} r="4" fill="#10B981" />
                  <text
                    x={px}
                    y={Math.min(234, py + 15)}
                    textAnchor="middle"
                    className="fill-emerald-300 text-[9.5px] font-mono"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}

            {/* Wavenumber Ticks */}
            {[4000, 3000, 2000, 1500, 1000, 500].map((wn) => {
              const x = 44 + ((4000 - wn) / 3500) * 516;
              return (
                <text
                  key={wn}
                  x={x}
                  y="260"
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {wn}
                </text>
              );
            })}
            <text
              x="14"
              y="148"
              textAnchor="middle"
              transform="rotate(-90 14 148)"
              className="fill-slate-400 text-[10px] font-mono"
            >
              %T
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              ¹H NMR Chemical Shift Spectrum (δ ppm · n + 1 Multiplicity)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">12 ppm → 0 ppm (TMS)</span>
          </div>
          <svg
            viewBox="0 0 600 138"
            className="w-full h-30 block"
            role="img"
            aria-label="1H NMR chemical shift multiplets"
          >
            <line x1="42" y1="112" x2="564" y2="112" stroke="currentColor" strokeOpacity="0.4" />
            {mol.nmrSignals.map((sig) => {
              const cx = 42 + ((12.5 - sig.ppm) / 12.5) * 522;
              return (
                <g key={sig.label}>
                  {sig.bars.map((hFrac, i) => {
                    const bx = cx + (i - (sig.bars.length - 1) / 2) * 5;
                    return (
                      <line
                        key={i}
                        x1={bx}
                        y1="112"
                        x2={bx}
                        y2={112 - hFrac * 74}
                        stroke="#0284C7"
                        strokeWidth="2.5"
                      />
                    );
                  })}
                  <text
                    x={cx}
                    y="26"
                    textAnchor="middle"
                    className="fill-amber-400 text-[9.5px] font-mono"
                  >
                    {sig.label} ({sig.ppm})
                  </text>
                </g>
              );
            })}
            {[12, 10, 8, 6, 4, 2, 0].map((ppm) => {
              const x = 42 + ((12.5 - ppm) / 12.5) * 522;
              return (
                <text
                  key={ppm}
                  x={x}
                  y="128"
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {ppm}
                </text>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Unknown Organic Sample
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(MOLECULES) as MoleculeKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setMolKey(k);
                    setProbeWn(MOLECULES[k].irPeaks[0].wn);
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    molKey === k
                      ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)] shadow-xs"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {MOLECULES[k].name}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">IR Cursor Wavenumber</span>
              <span className="font-mono text-[var(--foreground)]">{probeWn} cm⁻¹</span>
            </div>
            <input
              type="range"
              min={500}
              max={4000}
              step={10}
              value={probeWn}
              onChange={(e) => setProbeWn(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${mol.name} (${mol.formula}) Diagnostic Signature`}
      dynamicInsightBody={mol.diagnosticNote}
      observationSummary={`${mol.name} (${mol.formula}): IR=${mol.irPeaks.map((p) => `${p.label}@${p.wn}`).join(", ")}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
