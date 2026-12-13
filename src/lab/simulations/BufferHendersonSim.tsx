import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BufferHendersonSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function BufferHendersonSim({ onSaveObservation }: BufferHendersonSimProps) {
  const topic = TOPIC_MAP["buffer-henderson"];
  const [pKa, setPKa] = useState(4.76); // Acetic acid default
  const [bufferConcM, setBufferConcM] = useState(0.4); // Equal initial [HA] and [A-]
  const [addedStrongMmol, setAddedStrongMmol] = useState(0); // + = OH-, - = H+

  // 100 mL (0.1 L) of buffer: initial moles HA = A- = bufferConcM * 0.1 (in mol) -> * 1000 mmol
  const calc = useMemo(() => {
    const initialMmol = bufferConcM * 100;
    const haMmol = Math.max(0.5, initialMmol - addedStrongMmol);
    const aMmol = Math.max(0.5, initialMmol + addedStrongMmol);
    const bufferPh = Math.min(13.5, Math.max(0.5, pKa + Math.log10(aMmol / haMmol)));

    // Compare against 100 mL pure water (unbuffered)
    let waterPh = 7.0;
    if (addedStrongMmol > 0.05) {
      const ohM = (addedStrongMmol * 1e-3) / 0.1;
      waterPh = 14 + Math.log10(ohM);
    } else if (addedStrongMmol < -0.05) {
      const hM = (Math.abs(addedStrongMmol) * 1e-3) / 0.1;
      waterPh = -Math.log10(hM);
    }
    return {
      haMmol: Number(haMmol.toFixed(1)),
      aMmol: Number(aMmol.toFixed(1)),
      bufferPh: Number(bufferPh.toFixed(2)),
      waterPh: Number(Math.min(13.5, Math.max(0.5, waterPh)).toFixed(2)),
      deltaPh: Number((bufferPh - pKa).toFixed(2)),
    };
  }, [addedStrongMmol, bufferConcM, pKa]);

  const bufferCurve = useMemo(() => {
    const pts: string[] = [];
    const initialMmol = bufferConcM * 100;
    for (let xAdd = -30; xAdd <= 30; xAdd += 1) {
      const ha = Math.max(0.5, initialMmol - xAdd);
      const a = Math.max(0.5, initialMmol + xAdd);
      const ph = Math.min(13.5, Math.max(0.5, pKa + Math.log10(a / ha)));
      const x = 44 + ((xAdd + 30) / 60) * 530;
      const y = 132 - (ph / 14) * 108;
      pts.push(`${xAdd === -30 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [bufferConcM, pKa]);

  const metrics: MetricSnapshot[] = [
    { label: "Buffer pH", value: calc.bufferPh.toFixed(2), unit: "pH" },
    { label: "Unbuffered H₂O", value: calc.waterPh.toFixed(2), unit: "pH" },
    { label: "Weak Acid [HA]", value: calc.haMmol.toFixed(1), unit: "mmol" },
    { label: "Conj. Base [A⁻]", value: calc.aMmol.toFixed(1), unit: "mmol" },
  ];

  const totalMmol = calc.haMmol + calc.aMmol;
  const haPct = (calc.haMmol / totalMmol) * 100;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPKa(4.76);
        setBufferConcM(0.4);
        setAddedStrongMmol(0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] text-slate-100 p-5 sm:p-6 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span>100 mL Conjugate Buffer vs. Unbuffered Pure Water</span>
            <span className="text-sky-300">pKₐ = {pKa.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-center">
            {/* Buffer Ratio Reservoir */}
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 space-y-3">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-rose-300">HA: {calc.haMmol} mmol</span>
                <span className="text-sky-300">A⁻: {calc.aMmol} mmol</span>
              </div>
              <div className="h-9 rounded-xl overflow-hidden flex border border-slate-700">
                <div
                  className="bg-rose-500/80 h-full transition-all flex items-center justify-center text-[11px] font-mono font-bold text-white"
                  style={{ width: `${haPct}%` }}
                >
                  HA
                </div>
                <div
                  className="bg-sky-500/80 h-full transition-all flex items-center justify-center text-[11px] font-mono font-bold text-white"
                  style={{ width: `${100 - haPct}%` }}
                >
                  A⁻
                </div>
              </div>
              <div className="text-xs font-mono text-emerald-300 text-center">
                Buffer pH = {calc.bufferPh.toFixed(2)} (ΔpH = {calc.deltaPh >= 0 ? "+" : ""}
                {calc.deltaPh.toFixed(2)})
              </div>
            </div>

            {/* Pure Water Comparison */}
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 space-y-3">
              <div className="text-xs font-mono text-slate-300 text-center">
                Pure Water Control (No Buffer)
              </div>
              <div className="h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center px-3 justify-between">
                <span className="text-[11px] font-mono text-slate-400">0 → 14 Scale</span>
                <span className="text-sm font-mono font-bold text-amber-400">
                  pH {calc.waterPh.toFixed(2)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-gradient-to-r from-rose-500 via-emerald-400 to-indigo-500 relative">
                <div
                  className="w-3 h-3 rounded-full bg-white border-2 border-slate-900 absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                  style={{ left: `${(calc.waterPh / 14) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Buffer Resistance Plateau (pH vs. Added H⁺ / OH⁻)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              pH = {calc.bufferPh.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Henderson Hasselbalch buffer curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={bufferCurve} fill="none" stroke="#10B981" strokeWidth="2.4" />
            <circle
              cx={44 + ((addedStrongMmol + 30) / 60) * 530}
              cy={132 - (calc.bufferPh / 14) * 108}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              +30 mmol H⁺
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              0 Added
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              +30 mmol OH⁻
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Added Strong Acid (−) / Base (+)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {addedStrongMmol === 0
                  ? "0 mmol"
                  : addedStrongMmol > 0
                    ? `+${addedStrongMmol} mmol OH⁻`
                    : `${Math.abs(addedStrongMmol)} mmol H⁺`}
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={30}
              step={2}
              value={addedStrongMmol}
              onChange={(e) => setAddedStrongMmol(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Buffer Molarity ([HA]=[A⁻])
              </span>
              <span className="font-mono text-[var(--foreground)]">{bufferConcM.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.8}
              step={0.1}
              value={bufferConcM}
              onChange={(e) => setBufferConcM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Buffer Acid pKₐ</span>
              <span className="font-mono text-[var(--foreground)]">{pKa.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={3.5}
              max={9.2}
              step={0.2}
              value={pKa}
              onChange={(e) => setPKa(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        Math.abs(calc.deltaPh) <= 1 ? "Within Optimal ±1 Buffer Region" : "Buffer Capacity Exceeded"
      }
      dynamicInsightBody={`While unbuffered water swings sharply to pH ${calc.waterPh.toFixed(2)}, the ${bufferConcM.toFixed(2)} M HA/A⁻ pair absorbs the stress and holds pH at ${calc.bufferPh.toFixed(2)}.`}
      observationSummary={`pKa=${pKa}, [buf]=${bufferConcM}M, add=${addedStrongMmol}mmol -> pH=${calc.bufferPh.toFixed(2)} (water=${calc.waterPh.toFixed(2)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
