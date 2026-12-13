import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface RelativityDilationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function RelativityDilationSim({ onSaveObservation }: RelativityDilationSimProps) {
  const topic = TOPIC_MAP["relativity-dilation"];
  const [beta, setBeta] = useState(0.6); // v/c
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const gamma = useMemo(() => 1 / Math.sqrt(1 - beta * beta), [beta]);
  const lengthRatio = useMemo(() => 1 / gamma, [gamma]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt;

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

      ctx.fillStyle = "#070B19";
      ctx.fillRect(0, 0, w, h);

      const t = tRef.current;
      const mirrorTop = h * 0.28;
      const mirrorBot = h * 0.78;
      const mirrorSpan = mirrorBot - mirrorTop;

      // Left Frame: Stationary Light Clock (bounce period = 1.0 s)
      const restX = w * 0.16;
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(restX - 24, mirrorTop);
      ctx.lineTo(restX + 24, mirrorTop);
      ctx.moveTo(restX - 24, mirrorBot);
      ctx.lineTo(restX + 24, mirrorBot);
      ctx.stroke();

      const restPhase = (t * 0.85) % 2;
      const restY =
        restPhase < 1
          ? mirrorBot - restPhase * mirrorSpan
          : mirrorTop + (restPhase - 1) * mirrorSpan;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(restX, mirrorBot);
      ctx.lineTo(restX, mirrorTop);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(restX, restY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FACC15";
      ctx.fill();

      // Right Frame: Moving Spaceship Light Clock (dilated by gamma)
      const trackLeft = w * 0.36;
      const trackRight = w * 0.92;
      const shipPhase = (t * 0.85) / gamma; // ship clock ticks slower by 1/gamma!
      const cyclePos = shipPhase % 2;
      const shipHalfSpan = 48 * lengthRatio; // Lorentz contracted ship width

      // Ship drifts across right pane repeating smoothly
      const shipProg = (t * Math.max(0.08, beta) * 0.35) % 1;
      const shipX = trackLeft + shipProg * (trackRight - trackLeft);

      // Diagonal sawtooth trace behind moving ship
      ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const steps = 24;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sx = trackLeft + u * (trackRight - trackLeft);
        const ph = ((u / Math.max(0.08, beta)) * 2.4) % 2;
        const sy = ph < 1 ? mirrorBot - ph * mirrorSpan : mirrorTop + (ph - 1) * mirrorSpan;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Ship mirrors
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(shipX - shipHalfSpan, mirrorTop);
      ctx.lineTo(shipX + shipHalfSpan, mirrorTop);
      ctx.moveTo(shipX - shipHalfSpan, mirrorBot);
      ctx.lineTo(shipX + shipHalfSpan, mirrorBot);
      ctx.stroke();

      const shipPhotonY =
        cyclePos < 1 ? mirrorBot - cyclePos * mirrorSpan : mirrorTop + (cyclePos - 1) * mirrorSpan;
      ctx.beginPath();
      ctx.arc(shipX, shipPhotonY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FACC15";
      ctx.fill();

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("Rest Frame (γ = 1.00)", restX - 48, 28);
      ctx.fillText(
        `Moving Ship: v = ${beta.toFixed(2)}c  ·  γ = ${gamma.toFixed(2)}`,
        trackLeft,
        28,
      );
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(`Proper ticks: ${(t * 0.85).toFixed(1)}`, restX - 42, h - 18);
      ctx.fillText(`Ship clock ticks: ${shipPhase.toFixed(1)}`, trackLeft, h - 18);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [beta, gamma, isPlaying, lengthRatio]);

  // Lorentz factor curve
  const gammaCurve = useMemo(() => {
    const pts: string[] = [];
    for (let b = 0; b <= 0.98; b += 0.02) {
      const g = 1 / Math.sqrt(1 - b * b);
      const x = 44 + (b / 0.99) * 530;
      const y = 132 - Math.min(1, (g - 1) / 6.5) * 106;
      pts.push(`${b === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const curX = 44 + (beta / 0.99) * 530;
  const curY = 132 - Math.min(1, (gamma - 1) / 6.5) * 106;

  const metrics: MetricSnapshot[] = [
    { label: "Speed (v / c)", value: `${beta.toFixed(2)}c`, unit: undefined },
    { label: "Lorentz Factor (γ)", value: gamma.toFixed(2), unit: "×" },
    { label: "1 Ship Hr = Earth Hrs", value: gamma.toFixed(2), unit: "hr" },
    { label: "Length Contraction", value: `${Math.round(lengthRatio * 100)}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBeta(0.6);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Lorentz Time Dilation Factor γ(β) vs. Speed Fraction (v / c)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              γ = {gamma.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Lorentz factor curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={gammaCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.00c (Newtonian)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              0.99c (γ ≈ 7.09)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Spacecraft Speed (β = v / c)
              </span>
              <span className="font-mono text-[var(--foreground)]">{beta.toFixed(2)} c</span>
            </div>
            <input
              type="range"
              min={0.0}
              max={0.98}
              step={0.02}
              value={beta}
              onChange={(e) => setBeta(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "0.50c", val: 0.5 },
              { label: "0.86c (γ=2)", val: 0.86 },
              { label: "0.96c", val: 0.96 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setBeta(p.val)}
                className="py-1.5 px-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] hover:bg-[var(--secondary)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Time Slows by γ = ${gamma.toFixed(2)}×`}
      dynamicInsightBody={`At ${beta.toFixed(
        2,
      )}c, light bouncing between the ship’s mirrors traces a longer diagonal path at constant speed c, so every 1 hour on the spacecraft corresponds to ${gamma.toFixed(
        2,
      )} hours on Earth while the ship contracts to ${Math.round(lengthRatio * 100)}% length.`}
      observationSummary={`v=${beta.toFixed(2)}c -> γ=${gamma.toFixed(2)}, length=${Math.round(lengthRatio * 100)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
