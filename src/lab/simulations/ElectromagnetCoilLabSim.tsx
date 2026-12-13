import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ElectromagnetCoilLabSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ElectromagnetCoilLabSim({ onSaveObservation }: ElectromagnetCoilLabSimProps) {
  const topic = TOPIC_MAP["electromagnet-coil-lab"];
  const [turns, setTurns] = useState(20);
  const [voltage, setVoltage] = useState(6);
  const [ironCore, setIronCore] = useState(true);
  const [powerOn, setPowerOn] = useState(true);

  const calc = useMemo(() => {
    const resistance = 4.0;
    const current = powerOn ? voltage / resistance : 0;
    const coreMult = ironCore ? 8 : 1;
    const fieldMT = powerOn ? (turns * current * coreMult) / 25 : 0;
    const clipsLifted = powerOn ? Math.min(24, Math.floor(fieldMT / 1.4)) : 0;
    return { current, fieldMT, clipsLifted };
  }, [turns, voltage, ironCore, powerOn]);

  const metrics: MetricSnapshot[] = [
    { label: "Coil Current (I)", value: calc.current.toFixed(2), unit: "A" },
    { label: "Wire Turns (N)", value: `${turns}`, unit: "turns" },
    { label: "Field Strength", value: calc.fieldMT.toFixed(1), unit: "mT" },
    { label: "Paperclips Lifted", value: `${calc.clipsLifted}`, unit: "clips" },
  ];

  const coilCount = Math.min(18, Math.max(4, Math.round(turns / 3)));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTurns(20);
        setVoltage(6);
        setIronCore(true);
        setPowerOn(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Solenoid electromagnet lifting paperclips"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {powerOn
                ? `Switch CLOSED · B = ${calc.fieldMT.toFixed(1)} mT`
                : "Switch OPEN · Magnetism drops to zero"}{" "}
              · Core: {ironCore ? "Soft Iron" : "Air Core"}
            </text>

            {/* Battery + Switch circuit */}
            <rect
              x="55"
              y="105"
              width="38"
              height="58"
              rx="4"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            <text
              x="74"
              y="138"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono"
            >
              {voltage}V
            </text>

            <path
              d="M 74 105 L 74 70 L 220 70 L 220 112"
              fill="none"
              stroke={powerOn ? "#F59E0B" : "#475569"}
              strokeWidth="2.5"
            />
            <path
              d="M 74 163 L 74 195 L 390 195 L 390 148"
              fill="none"
              stroke={powerOn ? "#38BDF8" : "#475569"}
              strokeWidth="2.5"
            />

            {/* Core Nail */}
            <rect
              x="200"
              y="114"
              width="210"
              height="32"
              rx="4"
              fill={ironCore ? "#64748B" : "none"}
              stroke={ironCore ? "#94A3B8" : "#475569"}
              strokeWidth="2"
              strokeDasharray={ironCore ? undefined : "4 3"}
            />

            {/* Copper Windings */}
            {Array.from({ length: coilCount }).map((_, idx) => {
              const x = 216 + (idx / (coilCount - 1 || 1)) * 170;
              return (
                <rect
                  key={idx}
                  x={x}
                  y="108"
                  width="5"
                  height="44"
                  rx="2.5"
                  fill="#D97706"
                  stroke="#F59E0B"
                  strokeWidth="0.8"
                />
              );
            })}

            {/* Lifted Paperclips */}
            {Array.from({ length: 24 }).map((_, idx) => {
              const lifted = idx < calc.clipsLifted;
              const col = idx % 8;
              const row = Math.floor(idx / 8);
              const x = 352 + col * 14;
              const y = lifted ? 152 + row * 18 : 235 + (row % 2) * 10;
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width="6"
                  height="14"
                  rx="3"
                  fill="none"
                  stroke={lifted ? "#10B981" : "#64748B"}
                  strokeWidth="1.8"
                />
              );
            })}

            <line x1="330" y1="260" x2="480" y2="260" stroke="#334155" strokeWidth="2" />
            <text
              x="405"
              y="274"
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              Tray ({24 - calc.clipsLifted} clips remaining)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Ampere–Turns Strength Gauge (N × I)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {(turns * calc.current).toFixed(1)} A·turns
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${Math.min(100, (calc.clipsLifted / 24) * 100)}%` }}
            />
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setPowerOn((v) => !v)}
              className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                powerOn
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Switch: {powerOn ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setIronCore((v) => !v)}
              className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                ironCore
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Core: {ironCore ? "Iron Nail" : "Air"}
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Coil Turns (N)</span>
              <span className="font-mono text-[var(--foreground)]">{turns} turns</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Battery Voltage (V)</span>
              <span className="font-mono text-[var(--foreground)]">{voltage.toFixed(1)} V</span>
            </div>
            <input
              type="range"
              min={1.5}
              max={12}
              step={1.5}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Lifted ${calc.clipsLifted} of 24 Paperclips`}
      dynamicInsightBody={
        !powerOn
          ? "With the switch open, current is 0 A and soft iron loses its induced magnetization immediately, dropping all paperclips."
          : `${turns} copper turns at ${calc.current.toFixed(2)} A${ironCore ? " amplified by a soft-iron core" : " with no iron core"} generate ${calc.fieldMT.toFixed(1)} mT.`
      }
      observationSummary={`Electromagnet: N=${turns}, V=${voltage}V, core=${ironCore ? "iron" : "air"}, clips=${calc.clipsLifted}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
