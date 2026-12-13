import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface KidneyNephronFiltrationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function KidneyNephronFiltrationSim({ onSaveObservation }: KidneyNephronFiltrationSimProps) {
  const topic = TOPIC_MAP["kidney-nephron-filtration"];
  const [hydrationPct, setHydrationPct] = useState(50);
  const [bpFactor, setBpFactor] = useState(1.0);

  const calc = useMemo(() => {
    const adhLevel = Math.round(100 - hydrationPct); // dehydrated -> high ADH
    const gfr = Math.round(125 * bpFactor); // mL/min
    const reabsorbedPct = 97.5 + (adhLevel / 100) * 2.0; // 97.5% to 99.5%
    const urineMlHr = Math.round(gfr * 60 * (1 - reabsorbedPct / 100));
    const urineConc = Math.round(250 + adhLevel * 9.5); // mOsm/L
    return { adhLevel, gfr, reabsorbedPct, urineMlHr, urineConc };
  }, [hydrationPct, bpFactor]);

  const metrics: MetricSnapshot[] = [
    { label: "ADH Hormone", value: `${calc.adhLevel}%`, unit: calc.adhLevel > 60 ? "High" : "Low" },
    { label: "Filtration (GFR)", value: `${calc.gfr}`, unit: "mL/min" },
    { label: "Water Reabsorbed", value: `${calc.reabsorbedPct.toFixed(1)}%`, unit: undefined },
    {
      label: "Urine Output Rate",
      value: `${calc.urineMlHr}`,
      unit: `mL/hr (${calc.urineConc} mOsm)`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setHydrationPct(50);
        setBpFactor(1.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Nephron glomerulus, loop of Henle, and ADH-regulated collecting duct"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Nephron Osmoregulation · ADH = {calc.adhLevel}% · Urine = {calc.urineMlHr} mL/hr (
              {calc.urineConc} mOsm/L)
            </text>

            {/* Bowman's Capsule & Glomerulus */}
            <circle cx="95" cy="105" r="32" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
            <circle
              cx="95"
              cy="105"
              r="18"
              fill="#EF4444"
              fillOpacity="0.45"
              stroke="#F87171"
              strokeWidth="2"
            />
            <text
              x="95"
              y="154"
              textAnchor="middle"
              className="fill-amber-300 text-[9px] font-mono"
            >
              Glomerulus ({calc.gfr} mL/m)
            </text>

            {/* Proximal Tubule -> Loop of Henle -> Distal Tubule -> Collecting Duct */}
            <path
              d="M 127 105 L 195 105 L 195 225 Q 230 245 265 225 L 265 105 L 365 105 L 365 235"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.72"
            />

            {/* Glucose Reabsorption arrow */}
            <text
              x="162"
              y="88"
              textAnchor="middle"
              className="fill-emerald-300 text-[9px] font-mono"
            >
              100% Glucose Reabsorbed ↑
            </text>

            {/* ADH Aquaporin channels on Collecting Duct */}
            {calc.adhLevel > 25 && (
              <g>
                {[135, 165, 195].map((y) => (
                  <g key={y}>
                    <line
                      x1="373"
                      y1={y}
                      x2="418"
                      y2={y}
                      stroke="#10B981"
                      strokeWidth="2.5"
                      strokeDasharray="3 2"
                    />
                    <polygon points={`415,${y - 4} 424,${y} 415,${y + 4}`} fill="#10B981" />
                  </g>
                ))}
                <text x="430" y="170" className="fill-emerald-300 text-[10px] font-mono">
                  ADH Water Recovery
                </text>
              </g>
            )}

            {/* Urine Beaker Output */}
            <rect
              x="342"
              y="238"
              width="46"
              height="28"
              rx="4"
              fill={calc.adhLevel > 60 ? "#B45309" : "#FDE047"}
              fillOpacity="0.8"
              stroke="#64748B"
            />
            <text x="445" y="256" className="fill-slate-300 text-[10px] font-mono">
              {calc.urineMlHr} mL/hr
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Selective Reabsorption &amp; Urine Concentration
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.adhLevel > 65
                ? "Concentrated Dark Urine (Water Saved)"
                : calc.adhLevel < 30
                  ? "Dilute Pale Urine"
                  : "Balanced"}
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${(calc.urineConc / 1200) * 100}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Body Hydration Level</span>
              <span className="font-mono text-[var(--foreground)]">{hydrationPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={hydrationPct}
              onChange={(e) => setHydrationPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Blood Pressure Factor</span>
              <span className="font-mono text-[var(--foreground)]">{bpFactor.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.1}
              value={bpFactor}
              onChange={(e) => setBpFactor(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Negative Feedback via ADH (${calc.adhLevel}%)`}
      dynamicInsightBody={`At ${hydrationPct}% hydration, the pituitary secretes ${calc.adhLevel}% ADH to insert aquaporin channels in the collecting duct—reabsorbing ${calc.reabsorbedPct.toFixed(1)}% of filtrate water and producing ${calc.urineMlHr} mL/hr urine.`}
      observationSummary={`Nephron: hydration=${hydrationPct}%, ADH=${calc.adhLevel}%, urine=${calc.urineMlHr}mL/hr`}
      onSaveObservation={onSaveObservation}
    />
  );
}
