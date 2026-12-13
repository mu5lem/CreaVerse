import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type SoluteKey = "cuso4" | "kmno4" | "nacl";

const SOLUTES: Record<SoluteKey, { label: string; mm: number; color: string }> = {
  cuso4: { label: "CuSO₄·5H₂O (Blue)", mm: 249.68, color: "#0284C7" },
  kmno4: { label: "KMnO₄ (Violet)", mm: 158.03, color: "#9333EA" },
  nacl: { label: "NaCl (Clear)", mm: 58.44, color: "#64748B" },
};

interface MoleMolarityDilutionsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MoleMolarityDilutionsSim({ onSaveObservation }: MoleMolarityDilutionsSimProps) {
  const topic = TOPIC_MAP["mole-molarity-dilutions"];
  const [solute, setSolute] = useState<SoluteKey>("cuso4");
  const [moles, setMoles] = useState(0.5);
  const [volumeL, setVolumeL] = useState(1.0);

  const calc = useMemo(() => {
    const info = SOLUTES[solute];
    const molarity = moles / volumeL;
    const massG = moles * info.mm;
    const particlesExp = (moles * 6.022).toFixed(2);
    return { info, molarity, massG, particlesExp };
  }, [solute, moles, volumeL]);

  const metrics: MetricSnapshot[] = [
    { label: "Molarity (M = n/V)", value: calc.molarity.toFixed(2), unit: "mol/L" },
    { label: "Dissolved Moles (n)", value: moles.toFixed(2), unit: "mol" },
    { label: "Solute Mass", value: calc.massG.toFixed(1), unit: "g" },
    { label: "Formula Units", value: `${calc.particlesExp}×10²³`, unit: "ions/mol" },
  ];

  const fillHeight = 40 + (volumeL / 2.0) * 115;
  const opacity = Math.min(0.88, 0.14 + (calc.molarity / 2.0) * 0.72);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSolute("cuso4");
        setMoles(0.5);
        setVolumeL(1.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Volumetric flask showing molarity concentration and dilution"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {calc.info.label} · n = {moles.toFixed(2)} mol in {volumeL.toFixed(2)} L → M ={" "}
              {calc.molarity.toFixed(2)} mol/L
            </text>

            {/* Beaker / Volumetric Cylinder */}
            <rect
              x="140"
              y="65"
              width="170"
              height="175"
              rx="8"
              fill="#0F172A"
              stroke="#64748B"
              strokeWidth="2.5"
            />
            <rect
              x="144"
              y={236 - fillHeight}
              width="162"
              height={fillHeight}
              rx="4"
              fill={calc.info.color}
              fillOpacity={opacity}
            />

            {/* Dissolved particles */}
            {Array.from({ length: Math.min(28, Math.round(moles * 16)) }).map((_, i) => (
              <circle
                key={i}
                cx={158 + ((i * 37) % 136)}
                cy={232 - ((i * 23) % Math.max(20, fillHeight - 12))}
                r="2.8"
                fill="#F8FAFC"
                opacity="0.7"
              />
            ))}

            {/* Right Equation Card */}
            <rect
              x="345"
              y="75"
              width="180"
              height="150"
              rx="10"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <text x="360" y="102" className="fill-slate-400 text-[10px] font-mono">
              Dilution Law: M₁V₁ = M₂V₂
            </text>
            <text x="360" y="132" className="fill-sky-300 text-[18px] font-mono font-bold">
              {calc.molarity.toFixed(2)} M
            </text>
            <text x="360" y="158" className="fill-slate-300 text-[11px] font-mono">
              Mass: {calc.massG.toFixed(1)} g
            </text>
            <text x="360" y="178" className="fill-slate-300 text-[11px] font-mono">
              Volume: {volumeL.toFixed(2)} L
            </text>
            <text x="360" y="198" className="fill-amber-300 text-[11px] font-mono">
              Moles n = {moles.toFixed(2)}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Dilution Concentration Indicator (Beer–Lambert Tint)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.molarity.toFixed(2)} mol/dm³
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, (calc.molarity / 2.0) * 100)}%`,
                backgroundColor: calc.info.color,
              }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(["cuso4", "kmno4", "nacl"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSolute(k)}
                className={`py-1.5 text-[11px] font-mono rounded-lg border cursor-pointer ${
                  solute === k
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {k.toUpperCase()}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solute Moles (n)</span>
              <span className="font-mono text-[var(--foreground)]">{moles.toFixed(2)} mol</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1.5}
              step={0.05}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solution Volume (V)</span>
              <span className="font-mono text-[var(--foreground)]">{volumeL.toFixed(2)} L</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={2.0}
              step={0.05}
              value={volumeL}
              onChange={(e) => setVolumeL(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Conserved Moles During Dilution (n = ${moles.toFixed(2)} mol)`}
      dynamicInsightBody={`Adding water from ${volumeL.toFixed(2)} L upward lowers molarity M = n/V and fades solution color, while total dissolved particles (${calc.particlesExp} × 10²³) stay strictly constant.`}
      observationSummary={`Molarity: ${solute}, n=${moles.toFixed(2)}mol, V=${volumeL.toFixed(2)}L, M=${calc.molarity.toFixed(2)}M`}
      onSaveObservation={onSaveObservation}
    />
  );
}
