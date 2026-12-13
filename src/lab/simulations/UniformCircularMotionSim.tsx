import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface UniformCircularMotionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function UniformCircularMotionSim({ onSaveObservation }: UniformCircularMotionSimProps) {
  const topic = TOPIC_MAP["uniform-circular-motion"];
  const [massKg, setMassKg] = useState(2.0);
  const [speedMs, setSpeedMs] = useState(6.0);
  const [radiusM, setRadiusM] = useState(1.5);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stringCut, setStringCut] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);
  const freePosRef = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const trailRef = useRef<{ x: number; y: number }[]>([]);

  const centripetalAcc = useMemo(() => (speedMs * speedMs) / radiusM, [speedMs, radiusM]);
  const centripetalForce = useMemo(() => massKg * centripetalAcc, [massKg, centripetalAcc]);
  const periodS = useMemo(() => (2 * Math.PI * radiusM) / speedMs, [radiusM, speedMs]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const drawArrow = (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      label: string,
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 4) return;
      const angle = Math.atan2(dy, dx);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 9 * Math.cos(angle - 0.4), y2 - 9 * Math.sin(angle - 0.4));
      ctx.lineTo(x2 - 9 * Math.cos(angle + 0.4), y2 - 9 * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(label, x2 + 6, y2 + 4);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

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
          const cx = w * 0.5;
          const cy = h * 0.52;
          const rPx = 38 + ((radiusM - 0.5) / 2.5) * (Math.min(w, h) * 0.34);

          if (isPlaying) {
            if (!stringCut) {
              const omega = speedMs / radiusM;
              angleRef.current = (angleRef.current + omega * dt * 0.65) % (Math.PI * 2);
              const px = cx + rPx * Math.cos(angleRef.current);
              const py = cy + rPx * Math.sin(angleRef.current);
              trailRef.current.push({ x: px, y: py });
              if (trailRef.current.length > 42) trailRef.current.shift();
            } else {
              if (!freePosRef.current) {
                const a = angleRef.current;
                const px = cx + rPx * Math.cos(a);
                const py = cy + rPx * Math.sin(a);
                const vScale = speedMs * 16;
                freePosRef.current = {
                  x: px,
                  y: py,
                  vx: -Math.sin(a) * vScale,
                  vy: Math.cos(a) * vScale,
                };
              }
              freePosRef.current.x += freePosRef.current.vx * dt;
              freePosRef.current.y += freePosRef.current.vy * dt;
              trailRef.current.push({ x: freePosRef.current.x, y: freePosRef.current.y });
              if (trailRef.current.length > 48) trailRef.current.shift();
            }
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = "#090F1D";
          ctx.fillRect(0, 0, w, h);

          // Reference circular orbit ring
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Motion trail
          if (trailRef.current.length > 1) {
            for (let i = 1; i < trailRef.current.length; i++) {
              const alpha = (i / trailRef.current.length) * 0.7;
              ctx.strokeStyle = stringCut
                ? `rgba(245, 158, 11, ${alpha})`
                : `rgba(56, 189, 248, ${alpha})`;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(trailRef.current[i - 1].x, trailRef.current[i - 1].y);
              ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
              ctx.stroke();
            }
          }

          // Center pivot
          ctx.fillStyle = "#E2E8F0";
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fill();

          const a = angleRef.current;
          const massX =
            stringCut && freePosRef.current ? freePosRef.current.x : cx + rPx * Math.cos(a);
          const massY =
            stringCut && freePosRef.current ? freePosRef.current.y : cy + rPx * Math.sin(a);

          if (!stringCut) {
            // Tension tether
            ctx.strokeStyle = "#94A3B8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(massX, massY);
            ctx.stroke();

            // Centripetal Force vector inward
            const fcLen = Math.min(rPx * 0.82, 24 + centripetalForce * 0.35);
            drawArrow(
              ctx,
              massX,
              massY,
              massX - Math.cos(a) * fcLen,
              massY - Math.sin(a) * fcLen,
              "#F97316",
              "Fc",
            );

            // Tangential velocity vector
            const vLen = 28 + speedMs * 4.5;
            drawArrow(
              ctx,
              massX,
              massY,
              massX - Math.sin(a) * vLen,
              massY + Math.cos(a) * vLen,
              "#38BDF8",
              "v",
            );
          } else if (freePosRef.current) {
            const vLen = 28 + speedMs * 4.5;
            drawArrow(
              ctx,
              massX,
              massY,
              massX - Math.sin(a) * vLen,
              massY + Math.cos(a) * vLen,
              "#38BDF8",
              "v (tangent)",
            );
          }

          // Orbiting mass
          const mRadius = 10 + massKg * 2.2;
          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.arc(massX, massY, mRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FEF3C7";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.fillStyle = "#E2E8F0";
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.fillText(
            stringCut
              ? "String Released: Mass Flies Off Along Tangent Inertia"
              : "Fc ⊥ v Continuously Curves Trajectory",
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
  }, [centripetalForce, isPlaying, massKg, radiusM, speedMs, stringCut]);

  const forceCurvePath = useMemo(() => {
    const pts: string[] = [];
    const maxF = (5 * 144) / 0.5;
    for (let v = 1; v <= 12; v += 0.4) {
      const f = (massKg * v * v) / radiusM;
      const x = 44 + ((v - 1) / 11) * 530;
      const y = 132 - Math.min(1, f / (maxF * 0.45)) * 108;
      pts.push(`${v === 1 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [massKg, radiusM]);

  const handleReset = () => {
    setMassKg(2.0);
    setSpeedMs(6.0);
    setRadiusM(1.5);
    setStringCut(false);
    freePosRef.current = null;
    trailRef.current = [];
    setIsPlaying(true);
  };

  const toggleCutString = () => {
    if (stringCut) {
      setStringCut(false);
      freePosRef.current = null;
      trailRef.current = [];
    } else {
      freePosRef.current = null;
      setStringCut(true);
    }
  };

  const maxChartF = ((5 * 144) / 0.5) * 0.45;
  const dotX = 44 + ((speedMs - 1) / 11) * 530;
  const dotY = 132 - Math.min(1, centripetalForce / maxChartF) * 108;

  const metrics: MetricSnapshot[] = [
    {
      label: "Centripetal Force",
      value: stringCut ? "0.0" : centripetalForce.toFixed(1),
      unit: "N",
    },
    {
      label: "Centripetal Acc.",
      value: stringCut ? "0.0" : centripetalAcc.toFixed(1),
      unit: "m/s²",
    },
    { label: "Orbit Period", value: periodS.toFixed(2), unit: "s" },
    { label: "Tangential Speed", value: speedMs.toFixed(1), unit: "m/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={handleReset}
      stageToolbarExtra={
        <button
          type="button"
          onClick={toggleCutString}
          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            stringCut
              ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
              : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
          }`}
        >
          {stringCut ? "Reattach Tether" : "Release Tether"}
        </button>
      }
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Centripetal Force vs. Speed Squared (Fc = mv² / r)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Fc = {centripetalForce.toFixed(1)} N
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Centripetal force parabola"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={forceCurvePath} fill="none" stroke="#F97316" strokeWidth="2.4" />
            <circle cx={dotX} cy={dotY} r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              1 m/s
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              12 m/s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{massKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={5.0}
              step={0.5}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Tangential Speed (v)</span>
              <span className="font-mono text-[var(--foreground)]">{speedMs.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={12.0}
              step={0.5}
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Orbit Radius (r)</span>
              <span className="font-mono text-[var(--foreground)]">{radiusM.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={radiusM}
              onChange={(e) => setRadiusM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={stringCut ? "Newton First Law Escape" : "Quadratic Speed Scaling"}
      dynamicInsightBody={
        stringCut
          ? `Without tension supplying Fc, net force drops to zero and the ${massKg.toFixed(1)} kg mass continues straight along its last tangent direction at ${speedMs.toFixed(1)} m/s.`
          : `At ${speedMs.toFixed(1)} m/s on a ${radiusM.toFixed(2)} m radius, tether tension must pull inward with ${centripetalForce.toFixed(1)} N (${centripetalAcc.toFixed(1)} m/s²).`
      }
      observationSummary={`m=${massKg}kg, v=${speedMs}m/s, r=${radiusM}m -> Fc=${centripetalForce.toFixed(1)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
