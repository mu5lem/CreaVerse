import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HarmonicOscillatorSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface PhasePt {
  x: number;
  v: number;
}

export function HarmonicOscillatorSim({ onSaveObservation }: HarmonicOscillatorSimProps) {
  const topic = TOPIC_MAP["harmonic-oscillator"];

  const [mass, setMass] = useState(1.5); // kg
  const [stiffness, setStiffness] = useState(24); // N/m
  const [damping, setDamping] = useState(0.6); // N*s/m
  const [driveFreq, setDriveFreq] = useState(0); // 0 = Free damped, >0 = Driven frequency rad/s
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const physRef = useRef({
    x: 1.0,
    v: 0,
    t: 0,
    phaseTrail: [] as PhasePt[],
    xHistory: [] as number[],
  });

  const [liveState, setLiveState] = useState({
    x: 1.0,
    v: 0,
    trail: [] as PhasePt[],
    xHistory: [] as number[],
  });

  const omega0 = useMemo(() => Math.sqrt(stiffness / mass), [stiffness, mass]);
  const criticalC = useMemo(() => 2 * Math.sqrt(stiffness * mass), [stiffness, mass]);
  const dampingRatio = damping / criticalC; // zeta

  const regime =
    driveFreq > 0
      ? Math.abs(driveFreq - omega0) < 0.4
        ? "Forced Resonance"
        : "Forced Steady-State"
      : dampingRatio < 0.98
        ? "Underdamped"
        : dampingRatio <= 1.04
          ? "Critically Damped"
          : "Overdamped";

  const resetOscillator = useCallback(() => {
    physRef.current = {
      x: 1.0,
      v: 0,
      t: 0,
      phaseTrail: [{ x: 1.0, v: 0 }],
      xHistory: [1.0],
    };
    setLiveState({ x: 1.0, v: 0, trail: [{ x: 1.0, v: 0 }], xHistory: [1.0] });
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;

      const s = physRef.current;
      if (isPlaying) {
        const sub = 6;
        const h = dt / sub;
        for (let i = 0; i < sub; i++) {
          s.t += h;
          const driveForce = driveFreq > 0 ? 6.5 * Math.cos(driveFreq * s.t) : 0;
          const a = (driveForce - damping * s.v - stiffness * s.x) / mass;
          s.v += a * h;
          s.x += s.v * h;
        }
        s.phaseTrail.push({ x: s.x, v: s.v });
        if (s.phaseTrail.length > 220) s.phaseTrail.shift();
        s.xHistory.push(s.x);
        if (s.xHistory.length > 140) s.xHistory.shift();

        setLiveState({
          x: s.x,
          v: s.v,
          trail: [...s.phaseTrail],
          xHistory: [...s.xHistory],
        });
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

      // Left half: Spring-Mass System; Right half: Live Phase-Space Portrait (v vs x)
      const springWallX = 36;
      const eqX = w * 0.27;
      const massY = h * 0.52;
      const pxPerMeter = Math.min(72, w * 0.12);
      const massX = Math.max(springWallX + 42, Math.min(w * 0.48, eqX + s.x * pxPerMeter));

      // Equilibrium dashed line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(eqX, 34);
      ctx.lineTo(eqX, h - 34);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wall
      ctx.fillStyle = "#475569";
      ctx.fillRect(springWallX - 8, massY - 54, 8, 108);

      // Zig-zag Spring coils
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const coils = 12;
      const span = massX - 22 - springWallX;
      ctx.moveTo(springWallX, massY);
      for (let i = 1; i < coils; i++) {
        const cx = springWallX + (i / coils) * span;
        const cy = massY + (i % 2 === 0 ? -14 : 14);
        ctx.lineTo(cx, cy);
      }
      ctx.lineTo(massX - 22, massY);
      ctx.stroke();

      // Mass block
      const blockSize = 36 + mass * 4;
      ctx.fillStyle = "#0284C7";
      ctx.fillRect(massX - blockSize / 2, massY - blockSize / 2, blockSize, blockSize);
      ctx.strokeStyle = "#E0F2FE";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(massX - blockSize / 2, massY - blockSize / 2, blockSize, blockSize);

      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(`${mass.toFixed(1)}kg`, massX, massY + 4);

      // Right half: Phase Space Portrait (x vs v)
      const psCx = w * 0.75;
      const psCy = h * 0.52;
      const psR = Math.min(w * 0.2, h * 0.38);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(psCx - psR, psCy);
      ctx.lineTo(psCx + psR, psCy);
      ctx.moveTo(psCx, psCy - psR);
      ctx.lineTo(psCx, psCy + psR);
      ctx.stroke();

      if (s.phaseTrail.length > 1) {
        ctx.beginPath();
        s.phaseTrail.forEach((pt, idx) => {
          const px = psCx + Math.max(-1.2, Math.min(1.2, pt.x / 1.4)) * psR;
          const py = psCy - Math.max(-1.2, Math.min(1.2, pt.v / (1.4 * omega0))) * psR;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2;
        ctx.stroke();

        const lastPt = s.phaseTrail[s.phaseTrail.length - 1];
        const lx = psCx + Math.max(-1.2, Math.min(1.2, lastPt.x / 1.4)) * psR;
        const ly = psCy - Math.max(-1.2, Math.min(1.2, lastPt.v / (1.4 * omega0))) * psR;
        ctx.beginPath();
        ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }

      ctx.textAlign = "left";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#CBD5E1";
      ctx.fillText(`Spring Oscillator (${regime})`, 18, 22);
      ctx.fillText("Phase-Space Trajectory (v vs. x)", psCx - psR, 22);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [damping, driveFreq, isPlaying, mass, omega0, regime, stiffness]);

  // Displacement history SVG path
  const xHist = liveState.xHistory;
  const maxAmp = Math.max(1.2, ...xHist.map((v) => Math.abs(v)));
  const dispPath = xHist
    .map((val, i) => {
      const sx = 44 + (i / Math.max(1, xHist.length - 1)) * 536;
      const sy = 64 - (val / maxAmp) * 46;
      return `${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    })
    .join(" ");

  const metrics: MetricSnapshot[] = [
    { label: "Natural Freq (ω₀)", value: omega0.toFixed(2), unit: "rad/s" },
    { label: "Damping Ratio (ζ)", value: dampingRatio.toFixed(2), unit: undefined },
    { label: "Displacement (x)", value: liveState.x.toFixed(2), unit: "m" },
    { label: "Regime", value: regime.split(" ")[0], unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setMass(1.5);
        setStiffness(24);
        setDamping(0.6);
        setDriveFreq(0);
        resetOscillator();
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[300px] sm:h-[330px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Oscillation Displacement Trace x(t)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              ω₀ = {omega0.toFixed(2)} rad/s · ζ = {dampingRatio.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 128"
            className="w-full h-32 block"
            role="img"
            aria-label="Harmonic oscillator displacement trace"
          >
            <line
              x1="44"
              y1="64"
              x2="580"
              y2="64"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            <line
              x1="44"
              y1="16"
              x2="44"
              y2="112"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            {xHist.length > 1 && (
              <path d={dispPath} fill="none" stroke="var(--ember)" strokeWidth="2.2" />
            )}
          </svg>
        </div>
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDamping(0.6);
                setDriveFreq(0);
                resetOscillator();
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] text-[var(--foreground)] cursor-pointer"
            >
              Underdamped
            </button>
            <button
              type="button"
              onClick={() => {
                setDamping(Number(criticalC.toFixed(1)));
                setDriveFreq(0);
                resetOscillator();
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] text-[var(--foreground)] cursor-pointer"
            >
              Critical
            </button>
            <button
              type="button"
              onClick={() => {
                setDamping(0.5);
                setDriveFreq(Number(omega0.toFixed(1)));
                resetOscillator();
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] text-[var(--foreground)] cursor-pointer"
            >
              Resonance
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Spring Constant (k)</span>
              <span className="font-mono text-[var(--foreground)]">{stiffness} N/m</span>
            </div>
            <input
              type="range"
              min={8}
              max={60}
              step={2}
              value={stiffness}
              onChange={(e) => setStiffness(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{mass.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Damping (c)</span>
              <span className="font-mono text-[var(--foreground)]">{damping.toFixed(1)} N·s/m</span>
            </div>
            <input
              type="range"
              min={0}
              max={18}
              step={0.2}
              value={damping}
              onChange={(e) => setDamping(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Driving Freq (ω_d)</span>
              <span className="font-mono text-[var(--foreground)]">
                {driveFreq === 0 ? "Free (0)" : `${driveFreq.toFixed(1)} rad/s`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={9.0}
              step={0.2}
              value={driveFreq}
              onChange={(e) => setDriveFreq(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${regime} · ζ = ${dampingRatio.toFixed(2)}`}
      dynamicInsightBody={
        driveFreq > 0 && Math.abs(driveFreq - omega0) < 0.4
          ? `Driving frequency (${driveFreq.toFixed(1)} rad/s) matches natural frequency ω₀ (${omega0.toFixed(
              2,
            )} rad/s), pumping energy in phase and expanding the phase-space orbit!`
          : dampingRatio < 0.98
            ? "With ζ < 1, inertia overshoots equilibrium repeatedly while viscous damping spirals the phase-space trajectory inward."
            : "With ζ ≥ 1, damping suppresses oscillation so the block settles back toward equilibrium without overshooting."
      }
      observationSummary={`k=${stiffness}, m=${mass}, c=${damping} -> ω₀=${omega0.toFixed(2)}, ${regime}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
