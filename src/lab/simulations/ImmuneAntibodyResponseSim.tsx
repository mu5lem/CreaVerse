import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ImmuneAntibodyResponseSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ImmuneAntibodyResponseSim({ onSaveObservation }: ImmuneAntibodyResponseSimProps) {
  const topic = TOPIC_MAP["immune-antibody-response"];
  const [vaccinated, setVaccinated] = useState(true);
  const [day, setDay] = useState(28);

  const calc = useMemo(() => {
    // Primary exposure around day 4; secondary exposure around day 24
    const titerAt = (d: number) => {
      const primary = d >= 7 ? Math.exp(-((d - 14) ** 2) / 28) * 28 : 0;
      const secondary =
        vaccinated && d >= 24
          ? Math.exp(-((d - 29) ** 2) / 26) * 95
          : !vaccinated && d >= 24
            ? Math.exp(-((d - 32) ** 2) / 30) * 32
            : 0;
      return Math.max(2, primary + secondary);
    };

    const currentTiter = titerAt(day);
    const phase =
      day < 7
        ? "Lag Phase (Clonal Selection)"
        : day < 24
          ? "Primary Response (Memory Built)"
          : vaccinated
            ? "Secondary Memory Surge!"
            : "Unprimed Infection";

    const pts: string[] = [];
    for (let d = 0; d <= 40; d += 1) {
      const x = 50 + (d / 40) * 455;
      const y = 225 - (titerAt(d) / 105) * 165;
      pts.push(`${d === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { currentTiter, phase, curvePath: pts.join(" ") };
  }, [vaccinated, day]);

  const metrics: MetricSnapshot[] = [
    { label: "Timeline Day", value: `Day ${day}`, unit: undefined },
    { label: "Antibody Titer", value: calc.currentTiter.toFixed(1), unit: "AU/mL" },
    {
      label: "Memory Cells",
      value: vaccinated ? "Primed (Active)" : "Naive (Slow)",
      unit: undefined,
    },
    { label: "Immune Phase", value: calc.phase, unit: undefined },
  ];

  const curX = 50 + (day / 40) * 455;
  const curY = 225 - (calc.currentTiter / 105) * 165;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setVaccinated(true);
        setDay(28);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Primary vs secondary vaccination antibody titer response"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Antibody Titer Curve ·{" "}
              {vaccinated ? "Primed (Vaccinated at Day 0)" : "Unvaccinated Control"} · Day {day}:{" "}
              {calc.currentTiter.toFixed(1)} AU
            </text>

            {/* Axes */}
            <line x1="50" y1="225" x2="505" y2="225" stroke="#475569" strokeWidth="1.4" />
            <line x1="50" y1="50" x2="50" y2="225" stroke="#475569" strokeWidth="1.4" />

            {/* Threshold line */}
            <line
              x1="50"
              y1="150"
              x2="505"
              y2="150"
              stroke="#10B981"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text
              x="502"
              y="144"
              textAnchor="end"
              className="fill-emerald-300 text-[9px] font-mono"
            >
              Protective Threshold
            </text>

            {/* Markers */}
            <line
              x1={50 + (4 / 40) * 455}
              y1="55"
              x2={50 + (4 / 40) * 455}
              y2="225"
              stroke="#38BDF8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x={50 + (4 / 40) * 455 + 4} y="66" className="fill-sky-300 text-[9px] font-mono">
              1st Dose (Day 4)
            </text>

            <line
              x1={50 + (24 / 40) * 455}
              y1="55"
              x2={50 + (24 / 40) * 455}
              y2="225"
              stroke="#F59E0B"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x={50 + (24 / 40) * 455 + 4}
              y="66"
              className="fill-amber-300 text-[9px] font-mono"
            >
              Exposure (Day 24)
            </text>

            {/* Antibody Curve */}
            <path
              d={calc.curvePath}
              fill="none"
              stroke={vaccinated ? "#10B981" : "#F59E0B"}
              strokeWidth="2.8"
            />
            <circle cx={curX} cy={curY} r="5.5" fill="#EC4899" />

            <text
              x="280"
              y="252"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Days Since Initial Exposure (0 to 40)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Lock-and-Key Antigen Neutralization
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{calc.phase}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Primary Response Lag</div>
              <div className="font-semibold text-[var(--foreground)]">
                ~7–10 days (Slow clonal expansion)
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Memory Secondary Surge
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                ~1–2 days (3×–10× peak IgG)
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setVaccinated(true)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                vaccinated
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Vaccinated (Primed)
            </button>
            <button
              type="button"
              onClick={() => setVaccinated(false)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                !vaccinated
                  ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Unvaccinated
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Inspect Day</span>
              <span className="font-mono text-[var(--foreground)]">Day {day}</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Memory B-Cell Advantage on Day ${day}`}
      dynamicInsightBody={
        vaccinated
          ? "Because initial vaccination left antigen-specific memory B-lymphocytes circulating, re-exposure at Day 24 triggers a rapid, massive IgG antibody burst that clears pathogens before illness sets in."
          : "Without prior immunization, the immune system must spend over a week locating a rare matching B-cell clone—allowing the pathogen to multiply first."
      }
      observationSummary={`Immune Curve: vaccinated=${vaccinated}, day=${day}, titer=${calc.currentTiter.toFixed(1)}AU`}
      onSaveObservation={onSaveObservation}
    />
  );
}
