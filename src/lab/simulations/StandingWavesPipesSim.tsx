import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface StandingWavesPipesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type BoundaryMode = "string" | "open-open" | "open-closed";

export function StandingWavesPipesSim({ onSaveObservation }: StandingWavesPipesSimProps) {
  const topic = TOPIC_MAP["standing-waves-pipes"];
  const [boundary, setBoundary] = useState<BoundaryMode>("string");
  const [harmonicN, setHarmonicN] = useState(3);
  const [lengthM, setLengthM] = useState(1.2);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  const waveSpeed = boundary === "string" ? 180 : 343;
  // For open-closed, only odd effective harmonics n_eff = 2n - 1 exist
  const effectiveMultiplier = boundary === "open-closed" ? 2 * harmonicN - 1 : harmonicN;
  const divisor = boundary === "open-closed" ? 4 : 2;
  const wavelengthM = (divisor * lengthM) / effectiveMultiplier;
  const freqHz = (effectiveMultiplier * waveSpeed) / (divisor * lengthM);
  const nodeCount =
    boundary === "string" ? harmonicN + 1 : boundary === "open-open" ? harmonicN : harmonicN;

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        phaseRef.current += dt * (2.5 + effectiveMultiplier * 0.75);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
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
          ctx.fillStyle = "#090F1D";
          ctx.fillRect(0, 0, w, h);

          const x0 = 44;
          const x1 = w - 44;
          const span = x1 - x0;
          const cy = h * 0.54;
          const amp = h * 0.24;

          // Draw Pipe walls if acoustic pipe
          if (boundary !== "string") {
            ctx.fillStyle = "rgba(30, 41, 59, 0.55)";
            ctx.fillRect(x0, cy - amp - 18, span, (amp + 18) * 2);
            ctx.strokeStyle = "#94A3B8";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(x0, cy - amp - 18);
            ctx.lineTo(x1, cy - amp - 18);
            ctx.moveTo(x0, cy + amp + 18);
            ctx.lineTo(x1, cy + amp + 18);
            if (boundary === "open-closed") {
              ctx.moveTo(x1, cy - amp - 18);
              ctx.lineTo(x1, cy + amp + 18);
            }
            ctx.stroke();
          }

          // Center axis
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, cy);
          ctx.lineTo(x1, cy);
          ctx.stroke();
          ctx.setLineDash([]);

          const spatialVal = (u: number) => {
            if (boundary === "string") return Math.sin(harmonicN * Math.PI * u);
            if (boundary === "open-open") return Math.cos(harmonicN * Math.PI * u);
            return Math.cos(((2 * harmonicN - 1) * Math.PI * u) / 2);
          };

          // Envelope curves
          ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
          ctx.lineWidth = 1.4;
          for (const sign of [1, -1]) {
            ctx.beginPath();
            for (let i = 0; i <= 140; i++) {
              const u = i / 140;
              const px = x0 + u * span;
              const py = cy + sign * amp * Math.abs(spatialVal(u));
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          // Oscillating live wave
          const cosT = Math.cos(phaseRef.current);
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const u = i / 140;
            const px = x0 + u * span;
            const py = cy - amp * spatialVal(u) * cosT;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Highlight displacement nodes
          for (let i = 0; i <= 200; i++) {
            const u = i / 200;
            if (Math.abs(spatialVal(u)) < 0.025) {
              ctx.fillStyle = "#F97316";
              ctx.beginPath();
              ctx.arc(x0 + u * span, cy, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.fillStyle = "#E2E8F0";
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.fillText(
            `${boundary === "string" ? "Fixed-Fixed String" : boundary === "open-open" ? "Open-Open Pipe" : "Open-Closed Pipe"} · Mode m=${effectiveMultiplier} · f=${freqHz.toFixed(1)} Hz`,
            18,
            24,
          );
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [boundary, effectiveMultiplier, freqHz, harmonicN, isPlaying]);

  const harmonicBars = useMemo(() => {
    const f1 = waveSpeed / (divisor * lengthM);
    const modes = boundary === "open-closed" ? [1, 3, 5, 7, 9] : [1, 2, 3, 4, 5];
    return modes.map((m) => ({ m, f: m * f1, active: m === effectiveMultiplier }));
  }, [boundary, divisor, effectiveMultiplier, lengthM, waveSpeed]);

  const metrics: MetricSnapshot[] = [
    { label: "Frequency", value: freqHz.toFixed(1), unit: "Hz" },
    { label: "Wavelength (λ)", value: wavelengthM.toFixed(2), unit: "m" },
    { label: "Displacement Nodes", value: String(nodeCount), unit: undefined },
    { label: "Wave Speed", value: String(waveSpeed), unit: "m/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBoundary("string");
        setHarmonicN(3);
        setLengthM(1.2);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Permitted Harmonic Spectrum (
              {boundary === "open-closed" ? "Odd Modes Only" : "All Integer Harmonics"})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              f = {freqHz.toFixed(1)} Hz
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Harmonic frequency spectrum"
          >
            {harmonicBars.map((bar, idx) => {
              const bx = 56 + idx * 105;
              const maxF = harmonicBars[harmonicBars.length - 1].f;
              const bh = Math.max(12, (bar.f / maxF) * 80);
              return (
                <g key={bar.m}>
                  <rect
                    x={bx}
                    y={102 - bh}
                    width="58"
                    height={bh}
                    rx="6"
                    fill={bar.active ? "#F97316" : "#38BDF8"}
                    fillOpacity={bar.active ? 1 : 0.45}
                  />
                  <text
                    x={bx + 29}
                    y="120"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    n={bar.m}
                  </text>
                  <text
                    x={bx + 29}
                    y={96 - bh}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {Math.round(bar.f)} Hz
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Boundary Condition
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "string", label: "String" },
                  { id: "open-open", label: "Open Pipe" },
                  { id: "open-closed", label: "Closed Pipe" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBoundary(b.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    boundary === b.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Overtone / Mode Index</span>
              <span className="font-mono text-[var(--foreground)]">
                Mode n={effectiveMultiplier}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={harmonicN}
              onChange={(e) => setHarmonicN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Resonator Length (L)</span>
              <span className="font-mono text-[var(--foreground)]">{lengthM.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.4}
              step={0.1}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        boundary === "open-closed" ? "Quarter-Wave Odd Harmonics" : "Half-Wave Boundary Resonance"
      }
      dynamicInsightBody={
        boundary === "open-closed"
          ? `A capped end forces a displacement node while the open mouth forms an antinode, fitting (${effectiveMultiplier}/4)λ = ${lengthM.toFixed(2)} m and eliminating all even harmonics.`
          : `Symmetric boundaries fit ${harmonicN} half-wavelength${harmonicN > 1 ? "s" : ""} inside L=${lengthM.toFixed(2)} m, resonating cleanly at ${freqHz.toFixed(1)} Hz.`
      }
      observationSummary={`${boundary}, n=${effectiveMultiplier}, L=${lengthM}m -> f=${freqHz.toFixed(1)}Hz, lambda=${wavelengthM.toFixed(2)}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
