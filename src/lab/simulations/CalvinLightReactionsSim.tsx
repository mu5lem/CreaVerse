import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CalvinLightReactionsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CalvinLightReactionsSim({ onSaveObservation }: CalvinLightReactionsSimProps) {
  const topic = TOPIC_MAP["calvin-light-reactions"];
  const [lightIntensity, setLightIntensity] = useState(75); // %
  const [nadpAvailable, setNadpAvailable] = useState(true);
  const [atpSynthaseBlocked, setAtpSynthaseBlocked] = useState(false);

  // Electron flow runs only when photons strike PSII/PSI AND NADP+ acceptor is available
  const electronFlux = nadpAvailable ? lightIntensity : 0;
  const protonPumping = electronFlux * 0.9;
  const deltaPh = Number(
    (electronFlux > 0
      ? 0.4 + (protonPumping / 100) * 2.4 + (atpSynthaseBlocked ? 0.6 : 0)
      : 0.2
    ).toFixed(2),
  );
  const atpRate = atpSynthaseBlocked ? 0 : Math.round(electronFlux * 1.5);
  const nadphRate = Math.round(electronFlux * 1.0);
  const o2Rate = Number(((electronFlux / 100) * 0.5).toFixed(2));

  const protonCurve = useMemo(() => {
    const pts: string[] = [];
    for (let l = 0; l <= 100; l += 5) {
      const rate = !nadpAvailable || atpSynthaseBlocked ? 0 : l * 1.5;
      const x = 44 + (l / 100) * 530;
      const y = 132 - (rate / 150) * 106;
      pts.push(`${l === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [atpSynthaseBlocked, nadpAvailable]);

  const metrics: MetricSnapshot[] = [
    { label: "ATP Synthase Output", value: String(atpRate), unit: "units/s" },
    { label: "NADPH Production", value: String(nadphRate), unit: "units/s" },
    { label: "Thylakoid ΔpH", value: deltaPh.toFixed(2), unit: "pH units" },
    { label: "O₂ Photolysis", value: o2Rate.toFixed(2), unit: "mol/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLightIntensity(75);
        setNadpAvailable(true);
        setAtpSynthaseBlocked(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Thylakoid electron transport chain and ATP synthase"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Stroma (High pH ~8.0) · Light: {lightIntensity}% · ΔpH = {deltaPh.toFixed(2)}
            </text>

            {/* Thylakoid Lumen background */}
            <rect
              x="20"
              y="168"
              width="520"
              height="96"
              rx="14"
              fill="rgba(16, 185, 129, 0.12)"
              stroke="rgba(16, 185, 129, 0.35)"
            />
            <text x="32" y="252" className="fill-emerald-300 text-[10px] font-mono">
              Thylakoid Lumen (Acidic Proton Reservoir · Low pH)
            </text>

            {/* Phospholipid bilayer */}
            <rect
              x="20"
              y="110"
              width="520"
              height="58"
              rx="8"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* PSII */}
            <rect
              x="65"
              y="96"
              width="76"
              height="84"
              rx="12"
              fill="#059669"
              stroke="#6EE7B7"
              strokeWidth="1.8"
            />
            <text
              x="103"
              y="142"
              textAnchor="middle"
              className="fill-white text-[13px] font-bold font-mono"
            >
              PS II
            </text>
            {lightIntensity > 0 && (
              <path d="M 75 56 L 98 94" stroke="#FACC15" strokeWidth="2.4" strokeDasharray="4 2" />
            )}

            {/* Cytochrome b6f */}
            <rect
              x="190"
              y="100"
              width="72"
              height="76"
              rx="12"
              fill="#0284C7"
              stroke="#7DD3FC"
              strokeWidth="1.8"
            />
            <text
              x="226"
              y="142"
              textAnchor="middle"
              className="fill-white text-[12px] font-bold font-mono"
            >
              Cyt b₆f
            </text>

            {/* PSI */}
            <rect
              x="305"
              y="96"
              width="74"
              height="84"
              rx="12"
              fill="#10B981"
              stroke="#6EE7B7"
              strokeWidth="1.8"
            />
            <text
              x="342"
              y="142"
              textAnchor="middle"
              className="fill-white text-[13px] font-bold font-mono"
            >
              PS I
            </text>
            {lightIntensity > 0 && (
              <path
                d="M 315 56 L 338 94"
                stroke="#FACC15"
                strokeWidth="2.4"
                strokeDasharray="4 2"
              />
            )}

            {/* ATP Synthase */}
            <rect
              x="430"
              y="92"
              width="76"
              height="92"
              rx="14"
              fill={atpSynthaseBlocked ? "#7F1D1D" : "#D97706"}
              stroke={atpSynthaseBlocked ? "#FCA5A5" : "#FDE68A"}
              strokeWidth="1.8"
            />
            <text
              x="468"
              y="135"
              textAnchor="middle"
              className="fill-white text-[11px] font-bold font-mono"
            >
              ATP
            </text>
            <text
              x="468"
              y="150"
              textAnchor="middle"
              className="fill-white text-[11px] font-bold font-mono"
            >
              Synthase
            </text>

            {/* Electron flow path */}
            <path
              d="M 141 130 L 190 130 M 262 130 L 305 130"
              stroke={electronFlux > 0 ? "#FACC15" : "#475569"}
              strokeWidth="3"
              strokeDasharray={electronFlux > 0 ? "5 4" : "none"}
            />

            {/* Outputs */}
            <text
              x="103"
              y="208"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              H₂O → O₂ ({o2Rate.toFixed(2)})
            </text>
            <text
              x="342"
              y="76"
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              {nadpAvailable ? `NADP⁺ → NADPH (${nadphRate})` : "No NADP⁺ (Stalled)"}
            </text>
            <text
              x="468"
              y="76"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              {atpSynthaseBlocked ? "Blocked" : `ADP+Pᵢ → ATP (${atpRate})`}
            </text>

            {/* Lumen Protons */}
            {Array.from({ length: Math.max(2, Math.round(deltaPh * 3.5)) }).map((_, i) => (
              <circle
                key={i}
                cx={145 + (i % 7) * 52}
                cy={196 + Math.floor(i / 7) * 26}
                r="6"
                fill="#F97316"
              />
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Chemiosmotic ATP Synthesis Rate vs. Incident Light Intensity
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              ATP: {atpRate} units/s
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="ATP synthesis light curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={protonCurve} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <circle
              cx={44 + (lightIntensity / 100) * 530}
              cy={132 - (atpRate / 150) * 106}
              r="5.5"
              fill="#10B981"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0% Light
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100% Light
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Light Intensity (Photons)
              </span>
              <span className="font-mono text-[var(--foreground)]">{lightIntensity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={lightIntensity}
              onChange={(e) => setLightIntensity(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="flex items-center justify-between pt-2 border-t border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              NADP⁺ Electron Acceptor Available
            </span>
            <input
              type="checkbox"
              checked={nadpAvailable}
              onChange={(e) => setNadpAvailable(e.target.checked)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
          <label className="flex items-center justify-between pt-2 border-t border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Block ATP Synthase Channel
            </span>
            <input
              type="checkbox"
              checked={atpSynthaseBlocked}
              onChange={(e) => setAtpSynthaseBlocked(e.target.checked)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        !nadpAvailable
          ? "Electron Transport Backed Up"
          : atpSynthaseBlocked
            ? "Proton Gradient Trapped"
            : "Coupled Photophosphorylation"
      }
      dynamicInsightBody={
        !nadpAvailable
          ? "Without NADP⁺ at Photosystem I, electrons cannot exit the chain, halting water splitting and proton pumping."
          : atpSynthaseBlocked
            ? `Protons accumulate inside the lumen (ΔpH rises to ${deltaPh.toFixed(2)}), but blocking ATP synthase drops ATP production to zero.`
            : `Light-driven electron flow establishes ΔpH = ${deltaPh.toFixed(2)}, turning ATP synthase to yield ${atpRate} ATP and ${nadphRate} NADPH for the Calvin cycle.`
      }
      observationSummary={`Light=${lightIntensity}%, NADP+=${nadpAvailable}, blocked=${atpSynthaseBlocked} -> ATP=${atpRate}, dPH=${deltaPh}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
