import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ProjectileAirDragTerminalSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ProjectileAirDragTerminalSim({
  onSaveObservation,
}: ProjectileAirDragTerminalSimProps) {
  const topic = TOPIC_MAP["projectile-air-drag-terminal"];
  const [v0, setV0] = useState(42);
  const [angleDeg, setAngleDeg] = useState(45);
  const [dragCoeff, setDragCoeff] = useState(0.45);
  const [massKg, setMassKg] = useState(2.0);

  const g = 9.81;

  const sim = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const vx0 = v0 * Math.cos(rad);
    const vy0 = v0 * Math.sin(rad);

    // Effective k = 0.5 * rho * Cd * A (using A = 0.015 m^2, rho = 1.225 kg/m^3)
    const k = 0.5 * 1.225 * dragCoeff * 0.015;
    const vt = k > 1e-6 ? Math.sqrt((massKg * g) / k) : 999;

    // Ideal vacuum trajectory
    const idealPts: { x: number; y: number }[] = [];
    const tFlightIdeal = (2 * vy0) / g;
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * tFlightIdeal;
      idealPts.push({ x: vx0 * t, y: Math.max(0, vy0 * t - 0.5 * g * t * t) });
    }
    const idealRange = vx0 * tFlightIdeal;
    const idealMaxH = (vy0 * vy0) / (2 * g);

    // Drag numerical RK2 trajectory
    const dragPts: { x: number; y: number; v: number; t: number }[] = [{ x: 0, y: 0, v: v0, t: 0 }];
    let x = 0;
    let y = 0;
    let vx = vx0;
    let vy = vy0;
    let t = 0;
    const dt = 0.04;
    let dragMaxH = 0;
    while (y >= 0 && t < 30) {
      const v = Math.hypot(vx, vy);
      const ax = -(k / massKg) * v * vx;
      const ay = -g - (k / massKg) * v * vy;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      t += dt;
      if (y > dragMaxH) dragMaxH = y;
      if (y >= 0) dragPts.push({ x, y, v: Math.hypot(vx, vy), t });
    }

    // Free-fall velocity vs time up to 8s
    const fallCurve: { t: number; v: number }[] = [];
    let vf = 0;
    for (let i = 0; i <= 40; i++) {
      const tf = (i / 40) * 8;
      // Analytical 1D vertical drop from rest: v(t) = vt * tanh(g * t / vt)
      vf = k > 1e-6 ? vt * Math.tanh((g * tf) / vt) : g * tf;
      fallCurve.push({ t: tf, v: vf });
    }

    return { idealPts, dragPts, idealRange, idealMaxH, dragRange: x, dragMaxH, vt, fallCurve };
  }, [angleDeg, dragCoeff, massKg, v0]);

  const scaleX = 480 / Math.max(40, sim.idealRange * 1.08);
  const scaleY = 185 / Math.max(20, sim.idealMaxH * 1.15);

  const idealPath = sim.idealPts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${(50 + p.x * scaleX).toFixed(1)} ${(236 - p.y * scaleY).toFixed(1)}`,
    )
    .join(" ");
  const dragPath = sim.dragPts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${(50 + p.x * scaleX).toFixed(1)} ${(236 - p.y * scaleY).toFixed(1)}`,
    )
    .join(" ");

  const vMaxGraph = Math.max(80, sim.vt * 1.25);
  const fallPath = sim.fallCurve
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${(48 + (p.t / 8) * 518).toFixed(1)} ${(132 - Math.min(1, p.v / vMaxGraph) * 102).toFixed(1)}`,
    )
    .join(" ");
  const vtY = 132 - Math.min(1, sim.vt / vMaxGraph) * 102;

  const metrics: MetricSnapshot[] = [
    { label: "Vacuum Range", value: sim.idealRange.toFixed(1), unit: "m" },
    { label: "Air-Drag Range", value: sim.dragRange.toFixed(1), unit: "m" },
    {
      label: "Range Loss",
      value: `${(((sim.idealRange - sim.dragRange) / Math.max(1, sim.idealRange)) * 100).toFixed(0)}%`,
      unit: "shorter",
    },
    {
      label: "Terminal Speed (v_t)",
      value: dragCoeff === 0 ? "∞" : sim.vt.toFixed(1),
      unit: dragCoeff === 0 ? "" : "m/s",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setV0(42);
        setAngleDeg(45);
        setDragCoeff(0.45);
        setMassKg(2.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Projectile trajectories comparing vacuum vs air drag"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Quadratic Air Drag Trajectory · C_d = {dragCoeff.toFixed(2)} · m = {massKg.toFixed(1)}{" "}
              kg
            </text>

            {/* Ground */}
            <line x1="32" y1="236" x2="554" y2="236" stroke="#475569" strokeWidth="2" />

            {/* Vacuum parabola */}
            <path
              d={idealPath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />

            {/* Air Drag path */}
            <path d={dragPath} fill="none" stroke="#F59E0B" strokeWidth="3" />

            <circle cx={50 + sim.idealRange * scaleX} cy="236" r="4.5" fill="#38BDF8" />
            <circle cx={50 + sim.dragRange * scaleX} cy="236" r="5" fill="#F59E0B" />

            <text x="390" y="54" className="fill-sky-300 text-[10px] font-mono">
              -- Vacuum ({sim.idealRange.toFixed(1)} m)
            </text>
            <text x="390" y="70" className="fill-amber-300 text-[10px] font-mono">
              — Quadratic Drag ({sim.dragRange.toFixed(1)} m)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Vertical Free-Fall Speed Approaching Terminal Velocity v_t
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              v_t = {dragCoeff === 0 ? "Unbounded" : `${sim.vt.toFixed(1)} m/s`}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Vertical drop speed vs time approaching terminal velocity"
          >
            <line x1="48" y1="20" x2="48" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="48" y1="132" x2="566" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            {dragCoeff > 0 && (
              <line x1="48" y1={vtY} x2="566" y2={vtY} stroke="#10B981" strokeDasharray="4 3" />
            )}
            <path d={fallPath} fill="none" stroke="#F59E0B" strokeWidth="2.5" />
            <text x="48" y="144" className="fill-slate-400 text-[10px] font-mono">
              t = 0 s
            </text>
            <text x="566" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              t = 8 s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Drag Coefficient (C_d)</span>
              <span className="font-mono text-[var(--foreground)]">{dragCoeff.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1.2}
              step={0.05}
              value={dragCoeff}
              onChange={(e) => setDragCoeff(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Launch Speed (v₀)</span>
              <span className="font-mono text-[var(--foreground)]">{v0} m/s</span>
            </div>
            <input
              type="range"
              min={15}
              max={60}
              step={1}
              value={v0}
              onChange={(e) => setV0(Number(e.target.value))}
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
              min={15}
              max={75}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Projectile Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{massKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={8}
              step={0.5}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Asymmetric Descent & Terminal Limit (${sim.vt.toFixed(1)} m/s)`}
      dynamicInsightBody={`Because quadratic air resistance scales as v², heavier projectiles experience smaller deceleration a = F_drag/m and retain ${((sim.dragRange / Math.max(1, sim.idealRange)) * 100).toFixed(0)}% of vacuum horizontal range.`}
      observationSummary={`v0=${v0}m/s, θ=${angleDeg}°, Cd=${dragCoeff.toFixed(2)}, m=${massKg}kg -> Range=${sim.dragRange.toFixed(1)}m vs ${sim.idealRange.toFixed(1)}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
