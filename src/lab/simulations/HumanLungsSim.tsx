import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HumanLungsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HumanLungsSim({ onSaveObservation }: HumanLungsSimProps) {
  const topic = TOPIC_MAP["human-lungs"];
  const [breathsPerMin, setBreathsPerMin] = useState(14);
  const [tidalMl, setTidalMl] = useState(500);
  const [phaseRad, setPhaseRad] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseRad((p) => (p + dt * ((breathsPerMin / 60) * Math.PI * 2)) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [breathsPerMin, isPlaying]);

  // sin wave: +1 = peak inhale (diaphragm down, V max, P < Patm), -1 = peak exhale
  const breathCycle = (1 - Math.cos(phaseRad)) / 2; // 0 (empty) .. 1 (full inhale)
  const frcMl = 2400; // Functional residual capacity
  const currentVolMl = frcMl + breathCycle * tidalMl;
  // Flow derivative sin(phaseRad) determines instantaneous alveolar pressure difference
  const pressureDeltaMmHg = -Math.sin(phaseRad) * (tidalMl / 300); // negative during inhale -> air flows in
  const minuteVentL = (breathsPerMin * tidalMl) / 1000;
  const phaseLabel =
    Math.sin(phaseRad) > 0.15
      ? "Inhaling (Diaphragm Drops)"
      : Math.sin(phaseRad) < -0.15
        ? "Exhaling (Diaphragm Rises)"
        : "Pause";

  const volWave = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const ph = (i / 50) * Math.PI * 4;
      const v = frcMl + ((1 - Math.cos(ph)) / 2) * tidalMl;
      const x = 44 + (i / 50) * 530;
      const y = 132 - ((v - 2200) / 1500) * 106;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [tidalMl]);

  const metrics: MetricSnapshot[] = [
    { label: "Lung Volume", value: `${Math.round(currentVolMl)}`, unit: "mL" },
    {
      label: "ΔP (vs. Atmos)",
      value: `${pressureDeltaMmHg >= 0 ? "+" : ""}${pressureDeltaMmHg.toFixed(1)}`,
      unit: "mmHg",
    },
    { label: "Minute Ventilation", value: minuteVentL.toFixed(1), unit: "L/min" },
    { label: "Breathing Phase", value: phaseLabel.split(" ")[0], unit: undefined },
  ];

  const expandScale = 1 + breathCycle * (tidalMl / 2200);
  const diaphragmDrop = breathCycle * 26;

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBreathsPerMin(14);
        setTidalMl(500);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 600 260"
            className="w-full h-full"
            role="img"
            aria-label="Thoracic cavity, lungs, and diaphragm animation"
          >
            {/* Trachea */}
            <rect x="292" y="18" width="16" height="58" rx="4" fill="#64748B" />
            {/* Airflow arrow in trachea */}
            {Math.abs(Math.sin(phaseRad)) > 0.15 && (
              <path
                d={Math.sin(phaseRad) > 0 ? "M300 22v36m-5-6l5 6 5-6" : "M300 58V22m-5 6l5-6 5 6"}
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Left & Right Lungs */}
            <g transform={`translate(300, 130) scale(${expandScale}) translate(-300, -130)`}>
              <path
                d="M290 78 C240 78 215 115 215 162 C215 186 235 194 265 190 C282 188 292 178 292 162 Z"
                fill="rgba(244, 63, 94, 0.45)"
                stroke="#FB7185"
                strokeWidth="2.2"
              />
              <path
                d="M310 78 C360 78 385 115 385 162 C385 186 365 194 335 190 C318 188 308 178 308 162 Z"
                fill="rgba(244, 63, 94, 0.45)"
                stroke="#FB7185"
                strokeWidth="2.2"
              />
            </g>

            {/* Diaphragm dome flattening as it contracts downward */}
            <path
              d={`M 185 ${224} Q 300 ${186 + diaphragmDrop} 415 ${224}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <text x="300" y="248" textAnchor="middle" className="fill-amber-300 text-xs font-mono">
              Diaphragm ({breathCycle > 0.5 ? "Contracted / Flattened" : "Relaxed / Dome"})
            </text>
            <text x="24" y="34" className="fill-slate-200 text-xs font-mono">
              {phaseLabel}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Spirometer Lung Volume Waveform (2 Breaths)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Tidal Volume = {tidalMl} mL
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Lung tidal volume spirometer wave"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={volWave} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={44 + (phaseRad / (Math.PI * 2)) * 265}
              cy={132 - ((currentVolMl - 2200) / 1500) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Breath 1
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Breath 2
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Breathing Rate</span>
              <span className="font-mono text-[var(--foreground)]">{breathsPerMin} /min</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              step={1}
              value={breathsPerMin}
              onChange={(e) => setBreathsPerMin(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Breath Depth (Tidal Volume)
              </span>
              <span className="font-mono text-[var(--foreground)]">{tidalMl} mL</span>
            </div>
            <input
              type="range"
              min={300}
              max={1200}
              step={50}
              value={tidalMl}
              onChange={(e) => setTidalMl(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Boyle's Law Ventilation: ${minuteVentL.toFixed(1)} L/min`}
      dynamicInsightBody={`At ${breathsPerMin} breaths/min and ${tidalMl} mL per breath, your diaphragm moves ${minuteVentL.toFixed(
        1,
      )} liters of fresh air every minute by alternating lung volume and pressure.`}
      observationSummary={`${breathsPerMin} bpm, TV=${tidalMl}mL -> Minute Vent ${minuteVentL.toFixed(1)} L/min`}
      onSaveObservation={onSaveObservation}
    />
  );
}
