import React, { useEffect, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

const STAGES = [
  {
    name: "Resting Polarization",
    ms: 0,
    msg: "Skin pain receptors idle; vesicles wait in presynaptic knob.",
  },
  {
    name: "1. Sensory Neuron Impulse",
    ms: 8,
    msg: "Heat stimulus opens Na⁺ channels; action potential races toward spinal cord.",
  },
  {
    name: "2. Spinal Synapse & Relay",
    ms: 19,
    msg: "Ca²⁺ triggers neurotransmitter vesicles across synaptic cleft to relay interneuron.",
  },
  {
    name: "3. Motor Neuron Signal",
    ms: 31,
    msg: "Relay excites ventral motor axon sending command out to biceps muscle.",
  },
  {
    name: "4. Muscle Withdrawal",
    ms: 44,
    msg: "Arm pulls rapidly away from flame—before conscious brain sensation arrives!",
  },
];

interface ReflexArcSynapseSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ReflexArcSynapseSim({ onSaveObservation }: ReflexArcSynapseSimProps) {
  const topic = TOPIC_MAP["reflex-arc-synapse"];
  const [stageIdx, setStageIdx] = useState(2);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStageIdx((s) => (s + 1) % STAGES.length);
    }, 950);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const stage = STAGES[stageIdx];

  const metrics: MetricSnapshot[] = [
    { label: "Reflex Phase", value: stage.name, unit: undefined },
    { label: "Elapsed Latency", value: `${stage.ms}`, unit: "ms" },
    { label: "Synaptic Direction", value: "One-Way Only", unit: "Chemical" },
    { label: "Processing Center", value: "Spinal Cord", unit: "Fast Bypass" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setStageIdx((s) => (s + 1) % STAGES.length)}
      onReset={() => {
        setIsPlaying(false);
        setStageIdx(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Spinal cord reflex arc and chemical synapse zoom"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {stage.name} ({stage.ms} ms) · Fastest Protective Neural Pathway
            </text>

            {/* Skin Stimulus */}
            <rect
              x="42"
              y="165"
              width="76"
              height="58"
              rx="8"
              fill="#7F1D1D"
              fillOpacity="0.45"
              stroke={stageIdx === 1 ? "#F59E0B" : "#EF4444"}
              strokeWidth="2"
            />
            <text
              x="80"
              y="192"
              textAnchor="middle"
              className="fill-rose-200 text-[10px] font-mono"
            >
              Hot Pin
            </text>
            <text x="80" y="208" textAnchor="middle" className="fill-rose-300 text-[9px] font-mono">
              Receptor
            </text>

            {/* Spinal Cord Grey/White Matter */}
            <ellipse
              cx="280"
              cy="105"
              rx="74"
              ry="52"
              fill="#1E293B"
              stroke="#64748B"
              strokeWidth="2"
            />
            <text
              x="280"
              y="68"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              Spinal Cord
            </text>

            {/* Sensory Pathway */}
            <path
              d="M 118 175 Q 175 105 235 102"
              fill="none"
              stroke={stageIdx === 1 ? "#F59E0B" : "#38BDF8"}
              strokeWidth={stageIdx === 1 ? 4 : 2.2}
            />
            {stageIdx === 1 && <circle cx="176" cy="128" r="6" fill="#F59E0B" />}
            <text x="155" y="110" className="fill-sky-300 text-[9px] font-mono">
              Sensory
            </text>

            {/* Relay Interneuron + Synapse */}
            <line
              x1="238"
              y1="102"
              x2="322"
              y2="112"
              stroke={stageIdx === 2 ? "#10B981" : "#94A3B8"}
              strokeWidth={stageIdx === 2 ? 4 : 2.2}
              strokeDasharray="3 2"
            />
            <circle
              cx="280"
              cy="107"
              r={stageIdx === 2 ? 9 : 6}
              fill={stageIdx === 2 ? "#10B981" : "#475569"}
            />
            <text
              x="280"
              y="132"
              textAnchor="middle"
              className="fill-emerald-300 text-[9px] font-mono"
            >
              Relay Synapse
            </text>

            {/* Motor Pathway */}
            <path
              d="M 325 112 Q 390 125 445 178"
              fill="none"
              stroke={stageIdx === 3 ? "#F59E0B" : "#A855F7"}
              strokeWidth={stageIdx === 3 ? 4 : 2.2}
            />
            {stageIdx === 3 && <circle cx="388" cy="138" r="6" fill="#F59E0B" />}
            <text x="395" y="115" className="fill-purple-300 text-[9px] font-mono">
              Motor
            </text>

            {/* Effector Muscle */}
            <rect
              x="435"
              y="168"
              width="84"
              height="55"
              rx="10"
              fill={stageIdx === 4 ? "#065F46" : "#1E293B"}
              stroke={stageIdx === 4 ? "#10B981" : "#64748B"}
              strokeWidth="2"
            />
            <text
              x="477"
              y="194"
              textAnchor="middle"
              className="fill-emerald-200 text-[10px] font-mono"
            >
              Effector
            </text>
            <text
              x="477"
              y="210"
              textAnchor="middle"
              className="fill-emerald-300 text-[9px] font-mono"
            >
              {stageIdx === 4 ? "CONTRACTS!" : "Muscle"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reflex Sequence Timeline
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{stage.ms} ms total</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-[10px] font-mono">
            {STAGES.map((s, idx) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`p-2 rounded-xl border text-left cursor-pointer ${
                  stageIdx === idx
                    ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)]"
                    : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                }`}
              >
                <div className="font-semibold">{s.ms} ms</div>
                <div className="truncate">{s.name.split(" ")[0]}</div>
              </button>
            ))}
          </div>
        </div>
      }
      controls={
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-[var(--foreground)]">Step Through Impulse Path</span>
            <span className="font-mono text-[var(--foreground)]">{stage.ms} ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={STAGES.length - 1}
            step={1}
            value={stageIdx}
            onChange={(e) => setStageIdx(Number(e.target.value))}
            className="w-full sci-slider"
          />
        </label>
      }
      metrics={metrics}
      dynamicInsightTitle={stage.name}
      dynamicInsightBody={stage.msg}
      observationSummary={`Reflex Arc: ${stage.name} (${stage.ms}ms)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
