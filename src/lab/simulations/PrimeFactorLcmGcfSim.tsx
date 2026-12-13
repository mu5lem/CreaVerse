import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PrimeFactorLcmGcfSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function factorize(n: number): number[] {
  const primes: number[] = [];
  let rem = Math.max(2, Math.round(n));
  let d = 2;
  while (rem > 1 && d * d <= rem) {
    while (rem % d === 0) {
      primes.push(d);
      rem /= d;
    }
    d += 1;
  }
  if (rem > 1) primes.push(rem);
  return primes;
}

export function PrimeFactorLcmGcfSim({ onSaveObservation }: PrimeFactorLcmGcfSimProps) {
  const topic = TOPIC_MAP["prime-factor-lcm-gcf"];
  const [numA, setNumA] = useState(24);
  const [numB, setNumB] = useState(36);

  const calc = useMemo(() => {
    const fA = factorize(numA);
    const fB = factorize(numB);

    const poolB = [...fB];
    const shared: number[] = [];
    const onlyA: number[] = [];
    for (const p of fA) {
      const idx = poolB.indexOf(p);
      if (idx !== -1) {
        shared.push(p);
        poolB.splice(idx, 1);
      } else {
        onlyA.push(p);
      }
    }
    const onlyB = poolB;

    const gcf = shared.reduce((acc, v) => acc * v, 1);
    const lcm = (numA * numB) / gcf;
    return { fA, fB, shared, onlyA, onlyB, gcf, lcm };
  }, [numA, numB]);

  const metrics: MetricSnapshot[] = [
    { label: `Primes of ${numA}`, value: calc.fA.join("×"), unit: undefined },
    { label: `Primes of ${numB}`, value: calc.fB.join("×"), unit: undefined },
    { label: "GCF (HCF Overlap)", value: `${calc.gcf}`, unit: undefined },
    { label: "LCM (Venn Union)", value: `${calc.lcm}`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNumA(24);
        setNumB(36);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Prime factorization Venn diagram for GCF and LCM"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Prime Factor Venn · A = {numA} ({calc.fA.join("·")}) · B = {numB} ({calc.fB.join("·")}
              )
            </text>

            {/* Left Circle A, Right Circle B */}
            <circle
              cx="215"
              cy="148"
              r="95"
              fill="#38BDF8"
              fillOpacity="0.14"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            <circle
              cx="345"
              cy="148"
              r="95"
              fill="#F59E0B"
              fillOpacity="0.14"
              stroke="#F59E0B"
              strokeWidth="2.2"
            />

            <text
              x="160"
              y="72"
              textAnchor="middle"
              className="fill-sky-300 text-[12px] font-mono font-bold"
            >
              A = {numA}
            </text>
            <text
              x="400"
              y="72"
              textAnchor="middle"
              className="fill-amber-300 text-[12px] font-mono font-bold"
            >
              B = {numB}
            </text>
            <text
              x="280"
              y="72"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              GCF = {calc.gcf}
            </text>

            {/* Only A primes */}
            <text
              x="155"
              y="150"
              textAnchor="middle"
              className="fill-sky-200 text-[16px] font-mono font-bold"
            >
              {calc.onlyA.length ? calc.onlyA.join(" · ") : "1"}
            </text>
            {/* Shared primes */}
            <text
              x="280"
              y="150"
              textAnchor="middle"
              className="fill-emerald-300 text-[17px] font-mono font-bold"
            >
              {calc.shared.length ? calc.shared.join(" · ") : "1"}
            </text>
            {/* Only B primes */}
            <text
              x="405"
              y="150"
              textAnchor="middle"
              className="fill-amber-200 text-[16px] font-mono font-bold"
            >
              {calc.onlyB.length ? calc.onlyB.join(" · ") : "1"}
            </text>

            <text
              x="280"
              y="264"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              GCF × LCM = {calc.gcf} × {calc.lcm} = {calc.gcf * calc.lcm} = {numA} × {numB}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Fundamental Arithmetic Verification
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Unique Prime Signatures
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                GCF (Product of Center Overlap)
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {calc.shared.length ? calc.shared.join(" × ") : "1"} = {calc.gcf}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                LCM (Product of Full Venn Union)
              </div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {[...calc.onlyA, ...calc.shared, ...calc.onlyB].join(" × ")} = {calc.lcm}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Integer A</span>
              <span className="font-mono text-[var(--foreground)]">{numA}</span>
            </div>
            <input
              type="range"
              min={4}
              max={72}
              step={1}
              value={numA}
              onChange={(e) => setNumA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Integer B</span>
              <span className="font-mono text-[var(--foreground)]">{numB}</span>
            </div>
            <input
              type="range"
              min={4}
              max={72}
              step={1}
              value={numB}
              onChange={(e) => setNumB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`GCF(${numA}, ${numB}) = ${calc.gcf} · LCM = ${calc.lcm}`}
      dynamicInsightBody={
        calc.gcf === 1
          ? `${numA} and ${numB} share zero prime factors (coprime!), so GCF = 1 and LCM is simply their full product ${calc.lcm}.`
          : `Multiplying shared center primes (${calc.shared.join(" × ")}) gives GCF = ${calc.gcf}, while multiplying every prime across all three Venn regions gives LCM = ${calc.lcm}.`
      }
      observationSummary={`Prime Venn: A=${numA}, B=${numB}, GCF=${calc.gcf}, LCM=${calc.lcm}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
