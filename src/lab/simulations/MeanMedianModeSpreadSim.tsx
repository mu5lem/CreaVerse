import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MeanMedianModeSpreadSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const BASE_SCORES = [4, 5, 5, 6, 7, 8];

export function MeanMedianModeSpreadSim({ onSaveObservation }: MeanMedianModeSpreadSimProps) {
  const topic = TOPIC_MAP["mean-median-mode-spread"];
  const [outlierX, setOutlierX] = useState(14);
  const [centerValue, setCenterValue] = useState(5);

  const calc = useMemo(() => {
    const dataset = [4, centerValue, centerValue, 6, 7, 8, outlierX].sort((a, b) => a - b);
    const sum = dataset.reduce((a, b) => a + b, 0);
    const mean = sum / dataset.length;
    const median = dataset[Math.floor(dataset.length / 2)];
    const range = dataset[dataset.length - 1] - dataset[0];

    const freq = new Map<number, number>();
    for (const v of dataset) freq.set(v, (freq.get(v) ?? 0) + 1);
    let mode = dataset[0];
    let maxCount = 0;
    for (const [k, v] of freq.entries()) {
      if (v > maxCount) {
        maxCount = v;
        mode = k;
      }
    }
    return { dataset, mean, median, mode, maxCount, range };
  }, [centerValue, outlierX]);

  const metrics: MetricSnapshot[] = [
    { label: "Mean (x̄ Balance)", value: calc.mean.toFixed(2), unit: undefined },
    { label: "Median (Middle)", value: `${calc.median}`, unit: undefined },
    { label: "Mode (Peak)", value: `${calc.mode}`, unit: `(${calc.maxCount}×)` },
    { label: "Range (Max−Min)", value: `${calc.range}`, unit: undefined },
  ];

  const toX = (val: number) => 48 + ((val - 2) / 18) * 464;

  // Stack dots cleanly at identical x values
  const dotCoords = useMemo(() => {
    const seen = new Map<number, number>();
    return calc.dataset.map((val, idx) => {
      const stack = seen.get(val) ?? 0;
      seen.set(val, stack + 1);
      return { val, idx, stack, isOutlier: val === outlierX };
    });
  }, [calc.dataset, outlierX]);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setOutlierX(14);
        setCenterValue(5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Number line balance beam comparing mean, median, and mode"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Dataset: [{calc.dataset.join(", ")}] · Mean = {calc.mean.toFixed(2)} · Median ={" "}
              {calc.median} · Mode = {calc.mode}
            </text>

            {/* Balance Beam Number Line */}
            <line
              x1="48"
              y1="168"
              x2="512"
              y2="168"
              stroke="#94A3B8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {Array.from({ length: 19 }).map((_, i) => {
              const v = 2 + i;
              const x = toX(v);
              return (
                <g key={v}>
                  <line x1={x} y1="163" x2={x} y2="173" stroke="#64748B" strokeWidth="1.2" />
                  {v % 2 === 0 && (
                    <text
                      x={x}
                      y="188"
                      textAnchor="middle"
                      className="fill-slate-400 text-[9.5px] font-mono"
                    >
                      {v}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Stacked Data Points */}
            {dotCoords.map((d) => (
              <circle
                key={`${d.idx}-${d.val}`}
                cx={toX(d.val)}
                cy={152 - d.stack * 20}
                r="8"
                fill={d.val === outlierX ? "#FB7185" : "#38BDF8"}
                stroke="#0F172A"
                strokeWidth="1.5"
              />
            ))}

            {/* Mean Fulcrum Triangle */}
            <polygon
              points={`${toX(calc.mean)},170 ${toX(calc.mean) - 10},196 ${toX(calc.mean) + 10},196`}
              fill="#F59E0B"
            />
            <text
              x={toX(calc.mean)}
              y="213"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono font-semibold"
            >
              Mean Fulcrum = {calc.mean.toFixed(2)}
            </text>

            {/* Median Vertical Marker */}
            <line
              x1={toX(calc.median)}
              y1="84"
              x2={toX(calc.median)}
              y2="236"
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text
              x={toX(calc.median)}
              y="76"
              textAnchor="middle"
              className="fill-emerald-300 text-[10.5px] font-mono font-semibold"
            >
              Median = {calc.median}
            </text>

            <text
              x="280"
              y="254"
              textAnchor="middle"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              Drag the coral outlier dot rightward to pull the Mean fulcrum without moving the
              Median!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Mean vs. Median Skewness Gap
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Skew Gap (Mean − Median) = {calc.mean - calc.median >= 0 ? "+" : ""}
              {(calc.mean - calc.median).toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Sum of Values (∑x)</div>
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {calc.dataset.reduce((a, b) => a + b, 0)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Arithmetic Mean</div>
              <div className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                {calc.mean.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Middle Median</div>
              <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.median}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Movable Outlier Value</span>
              <span className="font-mono text-[var(--foreground)]">{outlierX}</span>
            </div>
            <input
              type="range"
              min={2}
              max={20}
              step={1}
              value={outlierX}
              onChange={(e) => setOutlierX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Repeated Cluster Pair (Mode)
              </span>
              <span className="font-mono text-[var(--foreground)]">{centerValue}</span>
            </div>
            <input
              type="range"
              min={3}
              max={9}
              step={1}
              value={centerValue}
              onChange={(e) => setCenterValue(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        Math.abs(calc.mean - calc.median) > 1.2
          ? "Outlier Pulls Mean Away From Center"
          : "Symmetric Cluster"
      }
      dynamicInsightBody={`Because the outlier sits at ${outlierX}, the balance-point Mean shifts to ${calc.mean.toFixed(2)} while the middle Median stays anchored at ${calc.median}. Base reference scores: ${BASE_SCORES.slice(0, 3).join(", ")}...`}
      observationSummary={`Stats: outlier=${outlierX}, Mean=${calc.mean.toFixed(2)}, Median=${calc.median}, Mode=${calc.mode}, Range=${calc.range}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
