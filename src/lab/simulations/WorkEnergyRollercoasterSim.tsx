import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface WorkEnergyRollercoasterSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function trackHeight(xNorm: number): number {
  // Smooth valley + middle hill: xNorm in [0, 1], height in meters [1.5 .. 16]
  return 10.5 * Math.cos(Math.PI * 1.65 * xNorm) ** 2 + 5.5 * (1 - xNorm);
}

export function WorkEnergyRollercoasterSim({ onSaveObservation }: WorkEnergyRollercoasterSimProps) {
  const topic = TOPIC_MAP["work-energy-rollercoaster"];
  const [massKg, setMassKg] = useState(60);
  const [frictionCoeff, setFrictionCoeff] = useState(0.0);
  const [progress, setProgress] = useState(0.18);
  const [isPlaying, setIsPlaying] = useState(false);

  const g = 9.81;
  const hStart = useMemo(() => trackHeight(0), []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        const next = p + 0.018;
        return next > 1 ? 0 : Number(next.toFixed(3));
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const calc = useMemo(() => {
    const h = trackHeight(progress);
    const eTotal = massKg * g * hStart;
    const pe = massKg * g * h;
    const thermal = Math.min(eTotal - pe, frictionCoeff * eTotal * progress * 0.9);
    const ke = Math.max(0, eTotal - pe - thermal);
    const speed = Math.sqrt((2 * ke) / massKg);
    return { h, eTotal, pe, ke, thermal, speed };
  }, [massKg, frictionCoeff, progress, hStart]);

  const trackPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 50 + u * 450;
      const y = 245 - (trackHeight(u) / 18) * 180;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const cartX = 50 + progress * 450;
  const cartY = 245 - (calc.h / 18) * 180;

  const metrics: MetricSnapshot[] = [
    { label: "Track Height (h)", value: calc.h.toFixed(1), unit: "m" },
    { label: "Cart Speed (v)", value: calc.speed.toFixed(1), unit: "m/s" },
    { label: "Kinetic (½mv²)", value: (calc.ke / 1000).toFixed(2), unit: "kJ" },
    { label: "Potential (mgh)", value: (calc.pe / 1000).toFixed(2), unit: "kJ" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((v) => !v)}
      onStep={() => setProgress((p) => (p >= 1 ? 0 : Number((p + 0.05).toFixed(3))))}
      onReset={() => {
        setIsPlaying(false);
        setMassKg(60);
        setFrictionCoeff(0.0);
        setProgress(0.18);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Roller coaster track with kinetic and potential energy exchange"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Total E = {(calc.eTotal / 1000).toFixed(2)} kJ · KE = {(calc.ke / 1000).toFixed(2)} kJ
              · PE = {(calc.pe / 1000).toFixed(2)} kJ · v = {calc.speed.toFixed(1)} m/s
            </text>

            {/* Ground reference */}
            <line x1="40" y1="245" x2="515" y2="245" stroke="#334155" strokeWidth="1.5" />
            {/* Support struts */}
            {[0.25, 0.6, 0.9].map((u) => {
              const sx = 50 + u * 450;
              const sy = 245 - (trackHeight(u) / 18) * 180;
              return (
                <line key={u} x1={sx} y1={sy} x2={sx} y2="245" stroke="#1E293B" strokeWidth="3" />
              );
            })}

            {/* Track Curve */}
            <path
              d={trackPath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Cart */}
            <circle
              cx={cartX}
              cy={cartY - 8}
              r="10"
              fill="#F59E0B"
              stroke="#FEF08A"
              strokeWidth="2"
            />
            <text
              x={cartX}
              y={cartY - 24}
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              {calc.speed.toFixed(1)} m/s
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Live Mechanical Energy Bars (KE + PE + Thermal = Total)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Total = {(calc.eTotal / 1000).toFixed(2)} kJ
            </span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            {[
              { label: "Kinetic Energy (KE)", val: calc.ke, color: "bg-emerald-500" },
              { label: "Potential Energy (PE)", val: calc.pe, color: "bg-sky-500" },
              { label: "Thermal Heat Loss", val: calc.thermal, color: "bg-rose-500" },
            ].map((bar) => (
              <div key={bar.label} className="flex items-center gap-2">
                <span className="w-36 truncate text-[var(--muted-foreground)]">{bar.label}</span>
                <div className="flex-1 h-3 rounded-full bg-[var(--parchment)] border border-[var(--border)] overflow-hidden">
                  <div
                    className={`h-full ${bar.color} transition-all`}
                    style={{ width: `${(bar.val / calc.eTotal) * 100}%` }}
                  />
                </div>
                <span className="w-16 text-right text-[var(--foreground)]">
                  {(bar.val / 1000).toFixed(2)} kJ
                </span>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Track Position</span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cart Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{massKg} kg</span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Track Friction Loss</span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(frictionCoeff * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.6}
              step={0.05}
              value={frictionCoeff}
              onChange={(e) => setFrictionCoeff(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Speed = ${calc.speed.toFixed(1)} m/s at h = ${calc.h.toFixed(1)} m`}
      dynamicInsightBody={
        frictionCoeff === 0
          ? `With zero friction, changing cart mass (${massKg} kg) scales both KE and PE equally—so speed v = √(2gΔh) stays identical regardless of mass.`
          : `Friction converts ${(calc.thermal / 1000).toFixed(2)} kJ into track heat, reducing remaining mechanical energy available for speed.`
      }
      observationSummary={`Coaster Energy: h=${calc.h.toFixed(1)}m, v=${calc.speed.toFixed(1)}m/s, KE=${(calc.ke / 1000).toFixed(2)}kJ, PE=${(calc.pe / 1000).toFixed(2)}kJ`}
      onSaveObservation={onSaveObservation}
    />
  );
}
