import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ActionPotentialSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// Analytical Hodgkin-Huxley style waveform over 0..8 ms for stimulus >= threshold
function evaluateSpike(tMs: number, stimulusMv: number) {
  const threshold = -55;
  const peakDepol = -70 + stimulusMv;
  if (peakDepol < threshold) {
    // Subthreshold graded decay
    const bump = stimulusMv * Math.exp(-Math.pow((tMs - 1.4) / 0.9, 2));
    return { v: -70 + bump, gNa: 0.02, gK: 0.04, phase: "Subthreshold Graded Potential" };
  }
  // Action potential spike centered at ~2.2 ms
  const naOpen = Math.exp(-Math.pow((tMs - 2.1) / 0.42, 2));
  const kOpen = Math.exp(-Math.pow((tMs - 3.0) / 0.85, 2));
  const v = -70 + 105 * naOpen - 18 * kOpen;
  let phase = "Resting Membrane (−70 mV)";
  if (tMs >= 1.2 && tMs < 2.15) phase = "Rapid Depolarization (Na⁺ Influx)";
  else if (tMs >= 2.15 && tMs < 3.1) phase = "Repolarization (K⁺ Efflux)";
  else if (tMs >= 3.1 && tMs < 5.0) phase = "Hyperpolarization Refractory";
  return { v, gNa: naOpen, gK: kOpen, phase };
}

export function ActionPotentialSim({ onSaveObservation }: ActionPotentialSimProps) {
  const topic = TOPIC_MAP["action-potential"];
  const [stimulusMv, setStimulusMv] = useState(22); // above +15 mV threshold
  const [timeMs, setTimeMs] = useState(2.2);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTimeMs((prev) => (prev + dt * 1.4) % 7.5);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const current = useMemo(() => evaluateSpike(timeMs, stimulusMv), [stimulusMv, timeMs]);
  const fired = -70 + stimulusMv >= -55;

  const tracePath = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 7.5; t += 0.15) {
      const { v } = evaluateSpike(t, stimulusMv);
      const x = 44 + (t / 7.5) * 530;
      const y = 132 - ((v + 95) / 140) * 106;
      pts.push(`${t === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [stimulusMv]);

  const curX = 44 + (timeMs / 7.5) * 530;
  const curY = 132 - ((current.v + 95) / 140) * 106;

  const metrics: MetricSnapshot[] = [
    { label: "Membrane Potential", value: `${Math.round(current.v)}`, unit: "mV" },
    { label: "Na⁺ Conductance", value: `${Math.round(current.gNa * 100)}`, unit: "%" },
    { label: "K⁺ Conductance", value: `${Math.round(current.gK * 100)}`, unit: "%" },
    {
      label: "All-or-None Fire?",
      value: fired ? "Yes (Spike)" : "No (Subthreshold)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setStimulusMv(22);
        setTimeMs(2.2);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Neuronal axon phospholipid bilayer and voltage-gated channels"
          >
            {/* Extracellular & Intracellular regions */}
            <text x="24" y="34" className="fill-slate-300 text-xs font-mono">
              EXTRACELLULAR FLUID (High [Na⁺])
            </text>
            <text x="24" y="256" className="fill-slate-300 text-xs font-mono">
              AXOPLASM (High [K⁺]) · V_m = {Math.round(current.v)} mV
            </text>

            {/* Phospholipid bilayer */}
            <rect
              x="20"
              y="114"
              width="600"
              height="52"
              rx="10"
              fill="rgba(51, 65, 85, 0.55)"
              stroke="#64748B"
              strokeWidth="1.5"
            />

            {/* Voltage-gated Na+ Channel (left) */}
            <g transform="translate(190, 96)">
              <rect x="-26" y="0" width="18" height="88" rx="6" fill="#0284C7" />
              <rect
                x={current.gNa > 0.25 ? 16 : -2}
                y="0"
                width="18"
                height="88"
                rx="6"
                fill="#0284C7"
              />
              <text
                x="4"
                y="-10"
                textAnchor="middle"
                className="fill-sky-400 text-[11px] font-semibold"
              >
                Na⁺ Channel ({current.gNa > 0.25 ? "OPEN" : "CLOSED"})
              </text>
              {current.gNa > 0.25 &&
                [0, 1, 2].map((i) => (
                  <circle key={i} cx={4 + (i - 1) * 4} cy={22 + i * 24} r="4.5" fill="#F59E0B" />
                ))}
            </g>

            {/* Voltage-gated K+ Channel (right) */}
            <g transform="translate(430, 96)">
              <rect x="-26" y="0" width="18" height="88" rx="6" fill="#9333EA" />
              <rect
                x={current.gK > 0.25 ? 16 : -2}
                y="0"
                width="18"
                height="88"
                rx="6"
                fill="#9333EA"
              />
              <text
                x="4"
                y="-10"
                textAnchor="middle"
                className="fill-purple-400 text-[11px] font-semibold"
              >
                K⁺ Channel ({current.gK > 0.25 ? "OPEN" : "CLOSED"})
              </text>
              {current.gK > 0.25 &&
                [0, 1, 2].map((i) => (
                  <circle key={i} cx={4 + (i - 1) * 4} cy={66 - i * 22} r="4.5" fill="#34D399" />
                ))}
            </g>

            <text x="596" y="34" textAnchor="end" className="fill-amber-300 text-xs font-semibold">
              {current.phase}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Membrane Voltage V_m(t) vs. Time (Threshold = −55 mV)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{current.phase}</span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Action potential trace"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            {/* Threshold line at -55mV */}
            <line
              x1="44"
              y1={132 - ((-55 + 95) / 140) * 106}
              x2="574"
              y2={132 - ((-55 + 95) / 140) * 106}
              stroke="#F59E0B"
              strokeDasharray="4 4"
            />
            <path d={tracePath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 ms
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              7.5 ms
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Stimulus Depolarization (+ΔV)
              </span>
              <span className="font-mono text-[var(--foreground)]">+{stimulusMv} mV</span>
            </div>
            <input
              type="range"
              min={4}
              max={35}
              step={1}
              value={stimulusMv}
              onChange={(e) => setStimulusMv(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Time Cursor (t)</span>
              <span className="font-mono text-[var(--foreground)]">{timeMs.toFixed(2)} ms</span>
            </div>
            <input
              type="range"
              min={0}
              max={7.5}
              step={0.1}
              value={timeMs}
              onChange={(e) => {
                setIsPlaying(false);
                setTimeMs(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={current.phase}
      dynamicInsightBody={
        fired
          ? `Because +${stimulusMv} mV depolarized the membrane past the −55 mV threshold, Na⁺ channels snapped open to +35 mV before delayed K⁺ efflux restored −70 mV.`
          : `A +${stimulusMv} mV stimulus only reaches ${-70 + stimulusMv} mV—short of the −55 mV threshold. Under the All-or-None Law, no action potential fires.`
      }
      observationSummary={`Stimulus +${stimulusMv}mV @ ${timeMs.toFixed(1)}ms -> V_m=${Math.round(current.v)}mV (${current.phase})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
