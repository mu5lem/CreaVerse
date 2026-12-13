import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SoundWavesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SoundWavesSim({ onSaveObservation }: SoundWavesSimProps) {
  const topic = TOPIC_MAP["sound-waves"];
  const [freqHz, setFreqHz] = useState(440);
  const [amplitude, setAmplitude] = useState(0.7);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  const speedMs = 343;
  const wavelengthM = useMemo(() => speedMs / freqHz, [freqHz]);
  const periodMs = useMemo(() => 1000 / freqHz, [freqHz]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        phaseRef.current += dt * (freqHz / 80);
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(300, Math.round(rect.width * dpr));
      const targetH = Math.max(200, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = rect.width;
      const h = rect.height;
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#0B1120";
      ctx.fillRect(0, 0, w, h);

      const speakerX = 64 + Math.sin(phaseRef.current * 4) * amplitude * 9;

      // Speaker cone
      ctx.fillStyle = "#334155";
      ctx.fillRect(22, h * 0.36, 26, h * 0.28);
      ctx.beginPath();
      ctx.moveTo(48, h * 0.36);
      ctx.lineTo(speakerX, h * 0.22);
      ctx.lineTo(speakerX, h * 0.78);
      ctx.lineTo(48, h * 0.64);
      ctx.closePath();
      ctx.fillStyle = "#64748B";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Longitudinal air molecules oscillating horizontally
      const k = (freqHz / 110) * 0.032;
      const rows = 9;
      const cols = 38;
      for (let r = 0; r < rows; r++) {
        const yBase = h * 0.2 + (r / (rows - 1)) * (h * 0.62);
        for (let c = 0; c < cols; c++) {
          const xEq = 92 + (c / (cols - 1)) * (w - 118);
          const disp = Math.sin(k * xEq - phaseRef.current * 4) * amplitude * 14;
          const compression = Math.cos(k * xEq - phaseRef.current * 4);
          ctx.beginPath();
          ctx.arc(xEq + disp, yBase, 3.2, 0, Math.PI * 2);
          ctx.fillStyle =
            compression > 0.35 ? "#F59E0B" : compression < -0.35 ? "#38BDF8" : "#94A3B8";
          ctx.fill();
        }
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("Compressions (Amber)  ·  Rarefactions (Blue)", 92, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [amplitude, freqHz, isPlaying]);

  // Oscilloscope waveform trace
  const wavePath = useMemo(() => {
    const pts: string[] = [];
    const cycles = freqHz / 160;
    for (let x = 0; x <= 530; x += 4) {
      const val = Math.sin((x / 530) * Math.PI * 2 * cycles) * amplitude * 46;
      pts.push(`${x === 0 ? "M" : "L"} ${44 + x} ${(74 - val).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [amplitude, freqHz]);

  const metrics: MetricSnapshot[] = [
    { label: "Frequency (Pitch)", value: `${freqHz}`, unit: "Hz" },
    { label: "Wavelength (λ)", value: wavelengthM.toFixed(2), unit: "m" },
    { label: "Wave Period (T)", value: periodMs.toFixed(2), unit: "ms" },
    { label: "Speed in Air", value: `${speedMs}`, unit: "m/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setFreqHz(440);
        setAmplitude(0.7);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Air Pressure Oscilloscope (Transverse Graph of Longitudinal Wave)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {freqHz >= 650 ? "High Pitch" : freqHz <= 260 ? "Low Bass Pitch" : "Midrange Tone"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 138"
            className="w-full h-32 block"
            role="img"
            aria-label="Sound pressure waveform"
          >
            <line
              x1="44"
              y1="74"
              x2="574"
              y2="74"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeDasharray="3 3"
            />
            <path d={wavePath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <text x="44" y="130" className="fill-slate-400 text-[10px] font-mono">
              Source (0 ms)
            </text>
            <text x="574" y="130" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Δt = 10 ms window
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Frequency / Pitch (f)</span>
              <span className="font-mono text-[var(--foreground)]">{freqHz} Hz</span>
            </div>
            <input
              type="range"
              min={140}
              max={1000}
              step={10}
              value={freqHz}
              onChange={(e) => setFreqHz(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Amplitude / Loudness</span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(amplitude * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={1.0}
              step={0.05}
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`λ = ${wavelengthM.toFixed(2)} m · f = ${freqHz} Hz`}
      dynamicInsightBody={`Sound waves move air molecules back and forth parallel to wave travel. Raising frequency to ${freqHz} Hz packs compressions closer together without changing wave speed (${speedMs} m/s).`}
      observationSummary={`f=${freqHz} Hz, Amp=${Math.round(amplitude * 100)}% -> λ=${wavelengthM.toFixed(2)} m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
