import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PolynomialZerosEndbehaviorSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PolynomialZerosEndbehaviorSim({
  onSaveObservation,
}: PolynomialZerosEndbehaviorSimProps) {
  const topic = TOPIC_MAP["polynomial-zeros-endbehavior"];
  const [leadSign, setLeadSign] = useState<1 | -1>(1);
  const [r1, setR1] = useState(-1.5);
  const [m1, setM1] = useState<1 | 2 | 3>(2);
  const [r2, setR2] = useState(1.5);
  const [m2, setM2] = useState<1 | 2 | 3>(1);

  const calc = useMemo(() => {
    const degree = m1 + m2;
    const evalP = (x: number) => leadSign * 0.28 * (x - r1) ** m1 * (x - r2) ** m2;
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = -3.5 + (i / 100) * 7.0;
      const y = Math.max(-5, Math.min(5, evalP(x)));
      const sx = 50 + ((x + 3.5) / 7) * 460;
      const sy = 148 - y * 22;
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    const endBehavior =
      degree % 2 === 0
        ? leadSign > 0
          ? "↑ Left & ↑ Right"
          : "↓ Left & ↓ Right"
        : leadSign > 0
          ? "↓ Left & ↑ Right"
          : "↑ Left & ↓ Right";
    return { degree, curvePath: pts.join(" "), endBehavior, yInt: evalP(0) };
  }, [leadSign, r1, m1, r2, m2]);

  const toX = (x: number) => 50 + ((x + 3.5) / 7) * 460;
  const toY = (y: number) => 148 - y * 22;

  const metrics: MetricSnapshot[] = [
    {
      label: "Total Degree",
      value: `n = ${calc.degree}`,
      unit: calc.degree % 2 === 0 ? "Even" : "Odd",
    },
    { label: "End Behavior", value: calc.endBehavior, unit: undefined },
    {
      label: `Root r₁ = ${r1.toFixed(1)}`,
      value: `mult ${m1}`,
      unit: m1 % 2 === 0 ? "Bounces" : m1 === 3 ? "Inflects" : "Crosses",
    },
    {
      label: `Root r₂ = ${r2.toFixed(1)}`,
      value: `mult ${m2}`,
      unit: m2 % 2 === 0 ? "Bounces" : m2 === 3 ? "Inflects" : "Crosses",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLeadSign(1);
        setR1(-1.5);
        setM1(2);
        setR2(1.5);
        setM2(1);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Factored polynomial graph showing root multiplicity bounce and cross behavior"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              P(x) = {leadSign > 0 ? "+" : "−"}0.28 (x{" "}
              {r1 >= 0 ? `− ${r1.toFixed(1)}` : `+ ${Math.abs(r1).toFixed(1)}`})^{m1} (x{" "}
              {r2 >= 0 ? `− ${r2.toFixed(1)}` : `+ ${Math.abs(r2).toFixed(1)}`})^{m2} · Degree{" "}
              {calc.degree}
            </text>

            {/* Axes */}
            <line x1="40" y1="148" x2="520" y2="148" stroke="#475569" strokeWidth="1.4" />
            <line x1={toX(0)} y1="30" x2={toX(0)} y2="262" stroke="#475569" strokeWidth="1.4" />

            {/* Polynomial Curve */}
            <path d={calc.curvePath} fill="none" stroke="#38BDF8" strokeWidth="2.8" />

            {/* Root markers */}
            <circle cx={toX(r1)} cy={toY(0)} r="5.5" fill={m1 % 2 === 0 ? "#F59E0B" : "#10B981"} />
            <text
              x={toX(r1)}
              y="170"
              textAnchor="middle"
              className="fill-slate-200 text-[10px] font-mono"
            >
              r₁ ({m1 % 2 === 0 ? "Bounce" : m1 === 3 ? "Flatten Cross" : "Cross"})
            </text>

            <circle cx={toX(r2)} cy={toY(0)} r="5.5" fill={m2 % 2 === 0 ? "#F59E0B" : "#10B981"} />
            <text
              x={toX(r2)}
              y="185"
              textAnchor="middle"
              className="fill-slate-200 text-[10px] font-mono"
            >
              r₂ ({m2 % 2 === 0 ? "Bounce" : m2 === 3 ? "Flatten Cross" : "Cross"})
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Multiplicity &amp; End Behavior Rules
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              y-intercept = {calc.yInt.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Mult = 1</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                Straight Cross
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Mult = 2 (Even)</div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">Tangent Bounce</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Mult = 3 (Odd)</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">Cubic S-Inflection</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setLeadSign(1)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                leadSign === 1
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Lead Sign (+a)
            </button>
            <button
              type="button"
              onClick={() => setLeadSign(-1)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                leadSign === -1
                  ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Lead Sign (−a)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Root r₁</span>
                <span className="font-mono">{r1.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={0}
                step={0.5}
                value={r1}
                onChange={(e) => setR1(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Mult m₁</span>
                <span className="font-mono">{m1}</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={m1}
                onChange={(e) => setM1(Number(e.target.value) as 1 | 2 | 3)}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Root r₂</span>
                <span className="font-mono">{r2.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.5}
                value={r2}
                onChange={(e) => setR2(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Mult m₂</span>
                <span className="font-mono">{m2}</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={m2}
                onChange={(e) => setM2(Number(e.target.value) as 1 | 2 | 3)}
                className="w-full sci-slider"
              />
            </label>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Degree ${calc.degree} End Behavior: ${calc.endBehavior}`}
      dynamicInsightBody={`Because m₁=${m1} and m₂=${m2} sum to degree ${calc.degree} (${calc.degree % 2 === 0 ? "even—both tails match direction" : "odd—tails point opposite ways"}), the graph ${m1 % 2 === 0 ? "bounces off" : "crosses"} at r₁=${r1.toFixed(1)} and ${m2 % 2 === 0 ? "bounces off" : "crosses"} at r₂=${r2.toFixed(1)}.`}
      observationSummary={`Polynomial: deg=${calc.degree}, sign=${leadSign}, r1=${r1}^${m1}, r2=${r2}^${m2}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
