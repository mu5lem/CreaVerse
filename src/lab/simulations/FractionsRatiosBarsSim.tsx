import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface FractionsRatiosBarsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function FractionsRatiosBarsSim({ onSaveObservation }: FractionsRatiosBarsSimProps) {
  const topic = TOPIC_MAP["fractions-ratios-bars"];
  const [numerator, setNumerator] = useState(3);
  const [denominator, setDenominator] = useState(4);
  const [scaleK, setScaleK] = useState(2);

  const calc = useMemo(() => {
    const safeNum = Math.min(numerator, denominator);
    const divisor = gcd(safeNum, denominator);
    const simpNum = safeNum / divisor;
    const simpDen = denominator / divisor;
    const scaledNum = safeNum * scaleK;
    const scaledDen = denominator * scaleK;
    const ratio = safeNum / denominator;
    const percent = ratio * 100;
    const remainder = denominator - safeNum;
    return {
      safeNum,
      simpNum,
      simpDen,
      scaledNum,
      scaledDen,
      ratio,
      percent,
      remainder,
    };
  }, [denominator, numerator, scaleK]);

  const metrics: MetricSnapshot[] = [
    { label: "Simplified Form", value: `${calc.simpNum}/${calc.simpDen}`, unit: undefined },
    {
      label: "Scaled Equivalent",
      value: `${calc.scaledNum}/${calc.scaledDen}`,
      unit: `×${scaleK}`,
    },
    { label: "Decimal Value", value: calc.ratio.toFixed(3), unit: undefined },
    { label: "Percentage", value: calc.percent.toFixed(1), unit: "%" },
  ];

  // Pie arc path for SVG
  const angleRad = Math.min(0.999, calc.ratio) * Math.PI * 2;
  const px = 445 + 54 * Math.sin(angleRad);
  const py = 148 - 54 * Math.cos(angleRad);
  const largeArc = calc.ratio > 0.5 ? 1 : 0;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNumerator(3);
        setDenominator(4);
        setScaleK(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Fraction bars, equivalent scaled bar, and sector circle"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Fraction {calc.safeNum}/{denominator} = {calc.scaledNum}/{calc.scaledDen} (×{scaleK})
              = {calc.percent.toFixed(1)}%
            </text>

            {/* Primary Fraction Bar */}
            <text x="34" y="64" className="fill-sky-300 text-[10px] font-mono">
              Original Fraction ({calc.safeNum} of {denominator} equal parts)
            </text>
            <g transform="translate(34, 74)">
              {Array.from({ length: denominator }).map((_, i) => {
                const w = 312 / denominator;
                const filled = i < calc.safeNum;
                return (
                  <rect
                    key={i}
                    x={i * w}
                    y={0}
                    width={Math.max(2, w - 2)}
                    height={36}
                    rx="4"
                    fill={filled ? "#38BDF8" : "#1E293B"}
                    stroke="#64748B"
                    strokeWidth="1"
                  />
                );
              })}
            </g>

            {/* Equivalent Scaled Fraction Bar */}
            <text x="34" y="142" className="fill-amber-300 text-[10px] font-mono">
              Equivalent Scaled ×{scaleK} ({calc.scaledNum} of {calc.scaledDen} parts)
            </text>
            <g transform="translate(34, 152)">
              {Array.from({ length: calc.scaledDen }).map((_, i) => {
                const w = 312 / calc.scaledDen;
                const filled = i < calc.scaledNum;
                return (
                  <rect
                    key={i}
                    x={i * w}
                    y={0}
                    width={Math.max(1.5, w - 1)}
                    height={36}
                    rx="3"
                    fill={filled ? "#F59E0B" : "#1E293B"}
                    stroke="#475569"
                    strokeWidth="0.8"
                  />
                );
              })}
            </g>

            {/* Simplified Lowest Terms Bar */}
            <text x="34" y="220" className="fill-emerald-300 text-[10px] font-mono">
              Simplified Ratio ({calc.simpNum} : {calc.simpDen - calc.simpNum} part-to-part)
            </text>
            <g transform="translate(34, 230)">
              <rect x={0} y={0} width={312 * calc.ratio} height={22} rx="4" fill="#10B981" />
              <rect
                x={312 * calc.ratio}
                y={0}
                width={312 * (1 - calc.ratio)}
                height={22}
                rx="4"
                fill="#334155"
              />
            </g>

            {/* Circular Sector Gauge */}
            <circle cx="445" cy="148" r="54" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
            {calc.ratio >= 0.999 ? (
              <circle cx="445" cy="148" r="54" fill="rgba(56, 189, 248, 0.72)" />
            ) : calc.ratio > 0 ? (
              <path
                d={`M 445 148 L 445 94 A 54 54 0 ${largeArc} 1 ${px.toFixed(1)} ${py.toFixed(1)} Z`}
                fill="rgba(56, 189, 248, 0.75)"
              />
            ) : null}
            <circle cx="445" cy="148" r="22" fill="#090F1D" />
            <text
              x="445"
              y="152"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono font-semibold"
            >
              {calc.percent.toFixed(0)}%
            </text>
            <text
              x="445"
              y="222"
              textAnchor="middle"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              Sector = {(calc.ratio * 360).toFixed(0)}°
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Equivalent Representations &amp; Ratio Breakdown
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              100% Whole = {denominator}/{denominator}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Part : Whole</div>
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {calc.simpNum} : {calc.simpDen}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Shaded : Unshaded</div>
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {calc.safeNum} : {calc.remainder}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Central Angle</div>
              <div className="text-sm font-semibold text-sky-600 dark:text-sky-400">
                {(calc.ratio * 360).toFixed(1)}°
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Complement</div>
              <div className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                {(100 - calc.percent).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Numerator (Shaded Parts)</span>
              <span className="font-mono text-[var(--foreground)]">{calc.safeNum} parts</span>
            </div>
            <input
              type="range"
              min={1}
              max={denominator}
              step={1}
              value={calc.safeNum}
              onChange={(e) => setNumerator(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Denominator (Total Parts)
              </span>
              <span className="font-mono text-[var(--foreground)]">{denominator} parts</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={denominator}
              onChange={(e) => {
                const next = Number(e.target.value);
                setDenominator(next);
                if (numerator > next) setNumerator(next);
              }}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Multiplier Scale Factor (k)
              </span>
              <span className="font-mono text-[var(--foreground)]">×{scaleK}</span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={scaleK}
              onChange={(e) => setScaleK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Equivalence: ${calc.safeNum}/${denominator} = ${calc.scaledNum}/${calc.scaledDen}`}
      dynamicInsightBody={`Subdividing each part into ${scaleK} smaller pieces multiplies both numerator and denominator by ${scaleK}, keeping the shaded length (${calc.percent.toFixed(1)}%) identical.`}
      observationSummary={`Fractions: ${calc.safeNum}/${denominator} = ${calc.scaledNum}/${calc.scaledDen}, simplified=${calc.simpNum}/${calc.simpDen}, ${calc.percent.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
