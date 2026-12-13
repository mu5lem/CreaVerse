import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type WaveTarget = "square" | "sawtooth" | "triangle";

interface FourierHarmonicSynthesisSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function targetWave(type: WaveTarget, x: number): number {
  const m = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (type === "square") return m < Math.PI ? 1 : -1;
  if (type === "sawtooth") return 1 - m / Math.PI;
  return m < Math.PI ? -1 + (2 * m) / Math.PI : 3 - (2 * m) / Math.PI;
}

function harmonicCoeff(type: WaveTarget, n: number): { an: number; bn: number } {
  if (type === "square") {
    return n % 2 === 1 ? { an: 0, bn: 4 / (Math.PI * n) } : { an: 0, bn: 0 };
  }
  if (type === "sawtooth") {
    return { an: 0, bn: 2 / (Math.PI * n) };
  }
  // Triangle wave (-1 at 0, +1 at pi) -> cosine odd harmonics
  return n % 2 === 1 ? { an: -8 / (Math.PI * Math.PI * n * n), bn: 0 } : { an: 0, bn: 0 };
}

export function FourierHarmonicSynthesisSim({
  onSaveObservation,
}: FourierHarmonicSynthesisSimProps) {
  const topic = TOPIC_MAP["fourier-harmonic-synthesis"];
  const [target, setTarget] = useState<WaveTarget>("square");
  const [harmonics, setHarmonics] = useState(5);

  const { targetPath, synthPath, spectrum, rmsError } = useMemo(() => {
    const tPts: string[] = [];
    const sPts: string[] = [];
    let sqErr = 0;
    const samples = 120;

    for (let i = 0; i <= samples; i++) {
      const x = -Math.PI + (i / samples) * (2 * Math.PI);
      const tx = 45 + (i / samples) * 470;
      const yExact = targetWave(target, x);

      let ySum = 0;
      for (let n = 1; n <= harmonics; n++) {
        const { an, bn } = harmonicCoeff(target, n);
        ySum += an * Math.cos(n * x) + bn * Math.sin(n * x);
      }

      sqErr += (yExact - ySum) ** 2;
      const syExact = 148 - yExact * 72;
      const sySum = 148 - ySum * 72;
      tPts.push(`${i === 0 ? "M" : "L"} ${tx.toFixed(1)} ${syExact.toFixed(1)}`);
      sPts.push(`${i === 0 ? "M" : "L"} ${tx.toFixed(1)} ${sySum.toFixed(1)}`);
    }

    const spec = Array.from({ length: 11 }, (_, idx) => {
      const n = idx + 1;
      const { an, bn } = harmonicCoeff(target, n);
      return { n, amp: Math.hypot(an, bn) };
    });

    return {
      targetPath: tPts.join(" "),
      synthPath: sPts.join(" "),
      spectrum: spec,
      rmsError: Math.sqrt(sqErr / (samples + 1)),
    };
  }, [target, harmonics]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Target Waveform",
      value: target.charAt(0).toUpperCase() + target.slice(1),
      unit: undefined,
    },
    { label: "Harmonic Terms (K)", value: `${harmonics}`, unit: "partials" },
    { label: "RMS Fit Error", value: rmsError.toFixed(3), unit: undefined },
    { label: "Fundamental Amp", value: spectrum[0].amp.toFixed(3), unit: "n=1" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTarget("square");
        setHarmonics(5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Fourier series harmonic synthesis waveform"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Fourier Synthesis (K = {harmonics} harmonics) · RMS Error = {rmsError.toFixed(3)}
            </text>

            <line x1="45" y1="148" x2="515" y2="148" stroke="#334155" strokeWidth="1.2" />
            <line x1="280" y1="36" x2="280" y2="255" stroke="#334155" strokeWidth="1.2" />

            {/* Ideal target */}
            <path
              d={targetPath}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />

            {/* Synthesized Fourier Sum */}
            <path d={synthPath} fill="none" stroke="#38BDF8" strokeWidth="2.8" />

            <text x="45" y="266" className="fill-slate-400 text-[9px] font-mono">
              −π
            </text>
            <text
              x="280"
              y="266"
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              0
            </text>
            <text x="515" y="266" textAnchor="end" className="fill-slate-400 text-[9px] font-mono">
              +π
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Harmonic Amplitude Spectrum (n = 1..11)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Active partials highlighted
            </span>
          </div>
          <div className="flex items-end gap-1.5 h-16 px-2 py-2 bg-[var(--parchment)] rounded-xl border border-[var(--border)]">
            {spectrum.map((item) => {
              const pct = Math.min(100, (item.amp / 1.3) * 100);
              const active = item.n <= harmonics && item.amp > 0.001;
              return (
                <div key={item.n} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div
                    className={`w-full rounded-t transition-all ${active ? "bg-sky-500" : "bg-[var(--border)]"}`}
                    style={{ height: `${Math.max(4, pct)}%` }}
                  />
                  <span className="text-[9px] font-mono text-[var(--muted-foreground)] mt-1">
                    {item.n}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "square", label: "Square" },
                { id: "sawtooth", label: "Sawtooth" },
                { id: "triangle", label: "Triangle" },
              ] as const
            ).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setTarget(w.id)}
                className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  target === w.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Harmonic Terms (K)</span>
              <span className="font-mono text-[var(--foreground)]">{harmonics} harmonics</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={harmonics}
              onChange={(e) => setHarmonics(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Gibbs Phenomenon & Spectral Decay (${target})`}
      dynamicInsightBody={
        target === "triangle"
          ? `Triangle harmonics decay rapidly as 1/n², so even K = ${harmonics} achieves a smooth fit (RMS = ${rmsError.toFixed(3)}).`
          : `Discontinuous jumps in the ${target} wave require slow 1/n harmonic decay, producing slight ringing near the sharp edges (Gibbs overshoot) even as K increases.`
      }
      observationSummary={`Fourier Synthesis: target=${target}, K=${harmonics}, RMS=${rmsError.toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
