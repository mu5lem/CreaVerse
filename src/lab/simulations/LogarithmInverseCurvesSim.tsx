import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LogarithmInverseCurvesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function LogarithmInverseCurvesSim({ onSaveObservation }: LogarithmInverseCurvesSimProps) {
  const topic = TOPIC_MAP["logarithm-inverse-curves"];
  const [baseB, setBaseB] = useState(2.0);
  const [sampleX, setSampleX] = useState(2.0);

  const calc = useMemo(() => {
    const expY = Math.pow(baseB, sampleX);
    const logVal = Math.log(expY) / Math.log(baseB);
    return { expY, logVal };
  }, [baseB, sampleX]);

  const metrics: MetricSnapshot[] = [
    { label: "Base (b)", value: baseB.toFixed(1), unit: undefined },
    {
      label: "Point on bˣ",
      value: `(${sampleX.toFixed(1)}, ${calc.expY.toFixed(2)})`,
      unit: undefined,
    },
    {
      label: "Mirror on log_b",
      value: `(${calc.expY.toFixed(2)}, ${calc.logVal.toFixed(1)})`,
      unit: undefined,
    },
    { label: "Log Asymptote", value: "x = 0", unit: "(Vertical)" },
  ];

  const toX = (x: number) => 240 + x * 32;
  const toY = (y: number) => 165 - y * 24;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBaseB(2.0);
        setSampleX(2.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Exponential and logarithmic curves reflected across y equals x"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Inverse Pair: y = {baseB.toFixed(1)}ˣ (Sky) ⇔ y = log_{baseB.toFixed(1)}(x) (Amber)
              across y = x
            </text>

            {/* Axes */}
            <line x1="70" y1={toY(0)} x2="505" y2={toY(0)} stroke="#64748B" strokeWidth="1.4" />
            <line x1={toX(0)} y1="30" x2={toX(0)} y2="262" stroke="#64748B" strokeWidth="1.4" />

            {/* Diagonal Mirror Line y = x */}
            <line
              x1={toX(-3.5)}
              y1={toY(-3.5)}
              x2={toX(6)}
              y2={toY(6)}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <text x={toX(5.2)} y={toY(5.2) - 6} className="fill-slate-400 text-[9.5px] font-mono">
              y = x
            </text>

            {/* Exponential Curve y = b^x */}
            <path
              d={Array.from({ length: 50 })
                .map((_, i) => {
                  const x = -4 + (i / 49) * 7.5;
                  const y = Math.min(5.5, Math.pow(baseB, x));
                  return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.6"
            />

            {/* Logarithmic Curve y = log_b(x) */}
            <path
              d={Array.from({ length: 60 })
                .map((_, i) => {
                  const x = 0.08 + (i / 59) * 7.8;
                  const y = Math.max(-3.8, Math.min(5.5, Math.log(x) / Math.log(baseB)));
                  return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.6"
            />

            {/* Reflected Point Pair */}
            {calc.expY <= 7.8 && (
              <>
                <line
                  x1={toX(sampleX)}
                  y1={toY(calc.expY)}
                  x2={toX(calc.expY)}
                  y2={toY(sampleX)}
                  stroke="#10B981"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />
                <circle cx={toX(sampleX)} cy={toY(calc.expY)} r="5" fill="#38BDF8" />
                <circle cx={toX(calc.expY)} cy={toY(sampleX)} r="5" fill="#F59E0B" />
              </>
            )}

            <text x={toX(0) + 8} y={toY(1) - 6} className="fill-sky-300 text-[9.5px] font-mono">
              (0, 1)
            </text>
            <text x={toX(1) + 4} y={toY(0) + 14} className="fill-amber-300 text-[9.5px] font-mono">
              (1, 0)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Swapped Domain &amp; Range Summary
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              base b = {baseB.toFixed(1)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
                Exponential: y = bˣ
              </div>
              <div className="text-[11px] text-[var(--foreground)] mt-0.5">
                Domain: (−∞, ∞) · Range: (0, ∞)
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                Logarithm: y = log_b(x)
              </div>
              <div className="text-[11px] text-[var(--foreground)] mt-0.5">
                Domain: (0, ∞) · Range: (−∞, ∞)
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Exponential / Log Base (b)
              </span>
              <span className="font-mono text-[var(--foreground)]">{baseB.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.5}
              max={4.0}
              step={0.5}
              value={baseB}
              onChange={(e) => setBaseB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Exponent Input (x)</span>
              <span className="font-mono text-[var(--foreground)]">{sampleX.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2.0}
              max={2.4}
              step={0.2}
              value={sampleX}
              onChange={(e) => setSampleX(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Reflection Across y = x"
      dynamicInsightBody={`Because ${baseB.toFixed(1)}^(${sampleX.toFixed(1)}) = ${calc.expY.toFixed(2)}, the inverse logarithm immediately answers log_${baseB.toFixed(1)}(${calc.expY.toFixed(2)}) = ${sampleX.toFixed(1)}.`}
      observationSummary={`Log Inverse: b=${baseB}, x=${sampleX} -> b^x=${calc.expY.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
