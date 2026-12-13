import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ProjectileMotionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface SimPt {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const GRAVITY_BODIES = [
  { id: "earth", name: "Earth (9.81)", g: 9.81 },
  { id: "moon", name: "Moon (1.62)", g: 1.62 },
  { id: "mars", name: "Mars (3.72)", g: 3.72 },
];

export function ProjectileMotionSim({ onSaveObservation }: ProjectileMotionSimProps) {
  const topic = TOPIC_MAP["projectile-motion"];

  const [speed, setSpeed] = useState(28); // m/s
  const [angleDeg, setAngleDeg] = useState(45);
  const [gravity, setGravity] = useState(9.81);
  const [airDrag, setAirDrag] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);

  // Precompute full trajectory numerically (Euler-Cromer dt = 0.02s)
  const trajectory = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    let x = 0;
    let y = 0;
    let vx = speed * Math.cos(rad);
    let vy = speed * Math.sin(rad);
    const dt = 0.02;
    const dragK = airDrag ? 0.014 : 0;
    const pts: SimPt[] = [{ t: 0, x, y, vx, vy }];

    let t = 0;
    while (t < 35) {
      const spd = Math.hypot(vx, vy);
      const ax = -dragK * spd * vx;
      const ay = -gravity - dragK * spd * vy;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      t += dt;
      if (y <= 0 && t > 0.05) {
        // Interpolate ground hit
        const prev = pts[pts.length - 1];
        const frac = prev.y / Math.max(1e-6, prev.y - y);
        pts.push({
          t: prev.t + frac * dt,
          x: prev.x + frac * (x - prev.x),
          y: 0,
          vx,
          vy,
        });
        break;
      }
      pts.push({ t, x, y, vx, vy });
    }
    return pts;
  }, [speed, angleDeg, gravity, airDrag]);

  const totalTime = trajectory[trajectory.length - 1]?.t ?? 1;
  const maxRange = trajectory[trajectory.length - 1]?.x ?? 1;
  const maxHeight = useMemo(() => Math.max(...trajectory.map((p) => p.y), 0), [trajectory]);

  const resetFlight = useCallback(() => {
    timeRef.current = 0;
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    timeRef.current = 0;
  }, [speed, angleDeg, gravity, airDrag]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (isPlaying) {
        timeRef.current += dt * 1.4;
        if (timeRef.current > totalTime + 0.8) {
          timeRef.current = 0;
        }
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

      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);

      const padL = 44;
      const padR = 32;
      const padB = 34;
      const padT = 26;
      const plotW = w - padL - padR;
      const plotH = h - padB - padT;

      const worldMaxX = Math.max(90, maxRange * 1.08);
      const worldMaxY = Math.max(40, maxHeight * 1.18);
      // Maintain readable scale
      const scale = Math.min(plotW / worldMaxX, plotH / worldMaxY);
      const groundY = h - padB;

      // Distance grid lines every 25m
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1;
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#64748B";
      for (let gx = 0; gx <= worldMaxX; gx += 25) {
        const px = padL + gx * scale;
        if (px > w - 16) break;
        ctx.beginPath();
        ctx.moveTo(px, padT);
        ctx.lineTo(px, groundY);
        ctx.stroke();
        ctx.fillText(`${gx}m`, px - 8, groundY + 16);
      }

      // Ground
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Full predicted parabolic arc (dashed)
      ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      trajectory.forEach((pt, idx) => {
        const px = padL + pt.x * scale;
        const py = groundY - pt.y * scale;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Active point along flight
      const clampedT = Math.min(totalTime, timeRef.current);
      const activePt = trajectory.find((p) => p.t >= clampedT) ?? trajectory[trajectory.length - 1];

      // Traveled arc so far
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      trajectory.forEach((pt, idx) => {
        if (pt.t > clampedT) return;
        const px = padL + pt.x * scale;
        const py = groundY - pt.y * scale;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Launcher barrel
      const rad = (angleDeg * Math.PI) / 180;
      ctx.save();
      ctx.translate(padL, groundY);
      ctx.rotate(-rad);
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, -5, 28, 10);
      ctx.restore();

      // Flying projectile & velocity component vectors
      if (activePt) {
        const bx = padL + activePt.x * scale;
        const by = groundY - activePt.y * scale;

        // vx horizontal vector (emerald)
        drawVec(ctx, bx, by, bx + activePt.vx * 1.4, by, "#059669", "vx");
        // vy vertical vector (amber)
        drawVec(ctx, bx, by, bx, by - activePt.vy * 1.4, "#D97706", "vy");

        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#0284C7";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [angleDeg, isPlaying, maxHeight, maxRange, totalTime, trajectory]);

  // SVG plot of Height y(t) and Vertical Velocity vy(t)
  const yPath = trajectory
    .map((pt, i) => {
      const sx = 44 + (pt.t / Math.max(0.1, totalTime)) * 536;
      const sy = 140 - (pt.y / Math.max(1, maxHeight)) * 108;
      return `${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    })
    .join(" ");

  const metrics: MetricSnapshot[] = [
    { label: "Horizontal Range", value: maxRange.toFixed(1), unit: "m" },
    { label: "Apex Height", value: maxHeight.toFixed(1), unit: "m" },
    { label: "Flight Time", value: totalTime.toFixed(2), unit: "s" },
    { label: "Gravity (g)", value: gravity.toFixed(2), unit: "m/s²" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setSpeed(28);
        setAngleDeg(45);
        setGravity(9.81);
        setAirDrag(false);
        resetFlight();
      }}
      stageToolbarExtra={
        <button
          type="button"
          onClick={() => setAirDrag((d) => !d)}
          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            airDrag
              ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300"
              : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
          }`}
        >
          {airDrag ? "Air Drag: ON" : "Air Drag: OFF"}
        </button>
      }
      canvasStage={<canvas ref={canvasRef} className="w-full h-[300px] sm:h-[330px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Altitude vs. Flight Time y(t)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Peak = {maxHeight.toFixed(1)} m · Total = {totalTime.toFixed(2)} s
            </span>
          </div>
          <svg
            viewBox="0 0 600 158"
            className="w-full h-36 block"
            role="img"
            aria-label="Projectile altitude vs time curve"
          >
            <line
              x1="44"
              y1="22"
              x2="44"
              y2="140"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="140"
              x2="580"
              y2="140"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path d={`${yPath} L 580 140 L 44 140 Z`} fill="rgba(2, 132, 199, 0.14)" />
            <path d={yPath} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <text x="44" y="154" className="fill-slate-400 text-[10px] font-mono">
              0.0 s
            </text>
            <text x="580" y="154" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {totalTime.toFixed(2)} s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Gravity Environment
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {GRAVITY_BODIES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setGravity(b.g)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    Math.abs(gravity - b.g) < 0.05
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {b.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Launch Speed (v₀)</span>
              <span className="font-mono text-[var(--foreground)]">{speed} m/s</span>
            </div>
            <input
              type="range"
              min={10}
              max={45}
              step={1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Launch Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={10}
              max={85}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        airDrag ? "Aerodynamic Drag Asymmetric Arc" : "Ideal Parabolic Independence"
      }
      dynamicInsightBody={
        airDrag
          ? "Quadratic air drag continuously slows both horizontal and vertical motion, shrinking range and skewing the descent steeper than the climb."
          : `Horizontal velocity vₓ stays constant at ${(
              speed * Math.cos((angleDeg * Math.PI) / 180)
            ).toFixed(1)} m/s while gravity pulls vertical velocity vᵧ down by ${gravity.toFixed(
              2,
            )} m/s every second.`
      }
      observationSummary={`v₀ = ${speed} m/s @ ${angleDeg}°, g = ${gravity.toFixed(
        2,
      )} -> Range ${maxRange.toFixed(1)} m`}
      onSaveObservation={onSaveObservation}
    />
  );
}

function drawVec(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string,
) {
  if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 6 * Math.cos(ang - 0.5), y2 - 6 * Math.sin(ang - 0.5));
  ctx.lineTo(x2 - 6 * Math.cos(ang + 0.5), y2 - 6 * Math.sin(ang + 0.5));
  ctx.closePath();
  ctx.fill();

  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.fillText(label, x2 + 5, y2 + 3);
  ctx.restore();
}
