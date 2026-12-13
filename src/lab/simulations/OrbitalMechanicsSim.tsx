import React, { useCallback, useEffect, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface OrbitalMechanicsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface OrbitState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
  sectors: { pts: { x: number; y: number }[]; parity: number }[];
  currentSector: { x: number; y: number }[];
  sectorTimer: number;
  sectorParity: number;
  energyHistory: { k: number; u: number; e: number }[];
}

const G_CONST = 180000;

export function OrbitalMechanicsSim({ onSaveObservation }: OrbitalMechanicsSimProps) {
  const topic = TOPIC_MAP["orbital-mechanics"];

  const [starMass, setStarMass] = useState(1.0); // Solar mass multiplier
  const [launchSpeed, setLaunchSpeed] = useState(33.5); // km/s scaled
  const [showSweptAreas, setShowSweptAreas] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [liveStats, setLiveStats] = useState({
    r: 120,
    v: 33.5,
    eccentricity: 0.25,
    kinetic: 0,
    potential: 0,
    total: 0,
    isBound: true,
    history: [] as { k: number; u: number; e: number }[],
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<OrbitState>({
    x: 120,
    y: 0,
    vx: 0,
    vy: -33.5,
    trail: [{ x: 120, y: 0 }],
    sectors: [],
    currentSector: [{ x: 120, y: 0 }],
    sectorTimer: 0,
    sectorParity: 0,
    energyHistory: [],
  });

  const initOrbit = useCallback((v0: number, m: number) => {
    const r0 = 120;
    const mu = G_CONST * m;
    const k0 = 0.5 * v0 * v0;
    const u0 = -mu / r0;
    const e0 = k0 + u0;
    simRef.current = {
      x: r0,
      y: 0,
      vx: 0,
      vy: -v0,
      trail: [{ x: r0, y: 0 }],
      sectors: [],
      currentSector: [{ x: r0, y: 0 }],
      sectorTimer: 0,
      sectorParity: 0,
      energyHistory: [{ k: k0, u: u0, e: e0 }],
    };
    const h = r0 * v0;
    const ecc = Math.sqrt(Math.max(0, 1 + (2 * e0 * h * h) / (mu * mu)));
    setLiveStats({
      r: r0,
      v: v0,
      eccentricity: ecc,
      kinetic: k0,
      potential: u0,
      total: e0,
      isBound: e0 < 0,
      history: [{ k: k0, u: u0, e: e0 }],
    });
  }, []);

  const stepPhysics = useCallback(
    (dt: number) => {
      const s = simRef.current;
      const mu = G_CONST * starMass;
      // Sub-step Velocity Verlet for high orbital accuracy
      const subSteps = 6;
      const h = dt / subSteps;

      for (let i = 0; i < subSteps; i++) {
        const r2 = s.x * s.x + s.y * s.y;
        const r = Math.max(18, Math.sqrt(r2));
        const ax = (-mu * s.x) / (r * r * r);
        const ay = (-mu * s.y) / (r * r * r);

        const nx = s.x + s.vx * h + 0.5 * ax * h * h;
        const ny = s.y + s.vy * h + 0.5 * ay * h * h;

        const nr2 = nx * nx + ny * ny;
        const nr = Math.max(18, Math.sqrt(nr2));
        const nax = (-mu * nx) / (nr * nr * nr);
        const nay = (-mu * ny) / (nr * nr * nr);

        s.vx += 0.5 * (ax + nax) * h;
        s.vy += 0.5 * (ay + nay) * h;
        s.x = nx;
        s.y = ny;
      }

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 340) s.trail.shift();

      // Kepler equal-area sector tracking (every 0.65s of sim time)
      s.sectorTimer += dt;
      s.currentSector.push({ x: s.x, y: s.y });
      if (s.sectorTimer >= 0.65) {
        s.sectors.push({ pts: [...s.currentSector], parity: s.sectorParity });
        if (s.sectors.length > 6) s.sectors.shift();
        s.currentSector = [{ x: s.x, y: s.y }];
        s.sectorTimer = 0;
        s.sectorParity = (s.sectorParity + 1) % 2;
      }

      const r = Math.sqrt(s.x * s.x + s.y * s.y);
      const v = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
      const k = 0.5 * v * v;
      const u = -mu / Math.max(18, r);
      const e = k + u;
      const angMom = Math.abs(s.x * s.vy - s.y * s.vx);
      const ecc = Math.sqrt(Math.max(0, 1 + (2 * e * angMom * angMom) / (mu * mu)));

      s.energyHistory.push({ k, u, e });
      if (s.energyHistory.length > 90) s.energyHistory.shift();

      setLiveStats({
        r,
        v,
        eccentricity: ecc,
        kinetic: k,
        potential: u,
        total: e,
        isBound: e < 0,
        history: [...s.energyHistory],
      });
    },
    [starMass],
  );

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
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

    // Deep space observatory dark backdrop
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate grid
    const cx = w * 0.48;
    const cy = h * 0.5;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1;
    for (let rad = 60; rad <= 300; rad += 60) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    const s = simRef.current;

    // Draw Kepler swept sectors
    if (showSweptAreas) {
      s.sectors.forEach((sec) => {
        if (sec.pts.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        sec.pts.forEach((pt) => ctx.lineTo(cx + pt.x, cy + pt.y));
        ctx.closePath();
        ctx.fillStyle = sec.parity === 0 ? "rgba(56, 189, 248, 0.18)" : "rgba(245, 158, 11, 0.16)";
        ctx.fill();
        ctx.strokeStyle =
          sec.parity === 0 ? "rgba(56, 189, 248, 0.35)" : "rgba(245, 158, 11, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (s.currentSector.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        s.currentSector.forEach((pt) => ctx.lineTo(cx + pt.x, cy + pt.y));
        ctx.closePath();
        ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
        ctx.fill();
      }
    }

    // Orbit trail
    if (s.trail.length > 1) {
      ctx.beginPath();
      s.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(cx + pt.x, cy + pt.y);
        else ctx.lineTo(cx + pt.x, cy + pt.y);
      });
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.75;
      ctx.stroke();
    }

    // Focal Star
    const starRadius = 11 + starMass * 4;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, starRadius * 2.2);
    grad.addColorStop(0, "#FEF08A");
    grad.addColorStop(0.4, "#F59E0B");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, starRadius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.arc(cx, cy, starRadius, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Planet
    const px = cx + s.x;
    const py = cy + s.y;

    // Radius line to focal star
    ctx.strokeStyle = "rgba(226, 232, 240, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Vectors
    if (showVectors) {
      // Velocity vector (emerald)
      const vScale = 1.35;
      const vxEnd = px + s.vx * vScale;
      const vyEnd = py + s.vy * vScale;
      drawArrow(ctx, px, py, vxEnd, vyEnd, "#34D399", "v");

      // Gravitational Force vector (rose)
      const r = Math.max(18, Math.hypot(s.x, s.y));
      const fMag = Math.min(75, ((G_CONST * starMass) / (r * r)) * 3.5);
      const fxEnd = px - (s.x / r) * fMag;
      const fyEnd = py - (s.y / r) * fMag;
      drawArrow(ctx, px, py, fxEnd, fyEnd, "#FB7185", "Fg");
    }

    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#38BDF8";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#F8FAFC";
    ctx.stroke();

    // HUD Legend top-left
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("1 AU = 120 px  |  EQUAL-AREA SECTORS: Δt = 0.65 s", 16, 22);

    ctx.restore();
  }, [showSweptAreas, showVectors, starMass]);

  useEffect(() => {
    let last = performance.now();
    let rafId = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        stepPhysics(dt * 1.45);
      }
      drawCanvas();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, stepPhysics, drawCanvas]);

  const applyPreset = (v0: number, m: number) => {
    setStarMass(m);
    setLaunchSpeed(v0);
    initOrbit(v0, m);
  };

  const escapeVel = Math.sqrt((2 * G_CONST * starMass) / 120);
  const circularVel = Math.sqrt((G_CONST * starMass) / 120);

  const metrics: MetricSnapshot[] = [
    { label: "Orbital Radius (r)", value: (liveStats.r / 120).toFixed(2), unit: "AU" },
    { label: "Speed (v)", value: liveStats.v.toFixed(1), unit: "km/s" },
    { label: "Eccentricity (e)", value: liveStats.eccentricity.toFixed(2), unit: undefined },
    {
      label: "Trajectory Type",
      value:
        liveStats.eccentricity < 0.05 ? "Circular" : liveStats.isBound ? "Elliptical" : "Escape",
      unit: undefined,
    },
  ];

  // Energy SVG plot path builders
  const hist = liveStats.history;
  const maxE = Math.max(
    1800,
    ...hist.map((p) => Math.max(Math.abs(p.k), Math.abs(p.u), Math.abs(p.e))),
  );
  const mapEY = (val: number) => 62 - (val / maxE) * 48;
  const makePath = (key: "k" | "u" | "e") =>
    hist
      .map((p, i) => {
        const x = 36 + (i / Math.max(1, hist.length - 1)) * 540;
        const y = mapEY(p[key]);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");

  const dynamicInsight = !liveStats.isBound
    ? {
        title: "Hyperbolic Escape Trajectory (E ≥ 0)",
        body: `Launch velocity exceeds local escape velocity (${escapeVel.toFixed(
          1,
        )} km/s). Kinetic energy outweighs gravitational binding energy, so the body never returns.`,
      }
    : liveStats.eccentricity < 0.08
      ? {
          title: "Near-Circular Resonance (e ≈ 0)",
          body: `Tangential speed matches circular orbital speed (${circularVel.toFixed(
            1,
          )} km/s). Gravitational force remains perpendicular to velocity, keeping kinetic and potential energy constant.`,
        }
      : {
          title: "Kepler's Second Law in Action",
          body: "Alternating cyan and amber wedges represent equal time intervals. Near periapsis, potential energy converts into speed, widening the wedge while preserving area.",
        };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => {
        setIsPlaying(false);
        stepPhysics(0.08);
        drawCanvas();
      }}
      onReset={() => applyPreset(33.5, 1.0)}
      stageToolbarExtra={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSweptAreas((v) => !v)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showSweptAreas
                ? "bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
            }`}
          >
            {showSweptAreas ? "Hide Equal Areas" : "Show Equal Areas"}
          </button>
          <button
            type="button"
            onClick={() => setShowVectors((v) => !v)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showVectors
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
            }`}
          >
            {showVectors ? "Hide Vectors" : "Show Vectors"}
          </button>
        </div>
      }
      canvasStage={<canvas ref={canvasRef} className="w-full h-[360px] sm:h-[400px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Mechanical Energy Conservation (Specific Energy)
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-emerald-600 dark:text-emerald-400">— Kinetic (K)</span>
              <span className="text-rose-600 dark:text-rose-400">— Potential (U)</span>
              <span className="text-[var(--foreground)]">- - Total (E = K + U)</span>
            </div>
          </div>
          <svg
            viewBox="0 0 600 124"
            className="w-full h-32 block"
            role="img"
            aria-label="Orbital energy conservation graph"
          >
            <line
              x1="36"
              y1="62"
              x2="576"
              y2="62"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            <line
              x1="36"
              y1="14"
              x2="576"
              y2="14"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <line
              x1="36"
              y1="110"
              x2="576"
              y2="110"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <text x="6" y="66" className="fill-slate-400 text-[10px] font-mono">
              0
            </text>
            <text x="6" y="18" className="fill-slate-400 text-[10px] font-mono">
              +E
            </text>
            <text x="6" y="112" className="fill-slate-400 text-[10px] font-mono">
              −E
            </text>
            {hist.length > 1 && (
              <>
                <path d={makePath("k")} fill="none" stroke="#059669" strokeWidth="2" />
                <path d={makePath("u")} fill="none" stroke="#E11D48" strokeWidth="2" />
                <path
                  d={makePath("e")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeDasharray="4 3"
                />
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset(Number(circularVel.toFixed(1)), starMass)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Circular
            </button>
            <button
              type="button"
              onClick={() => applyPreset(33.5, 1.0)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Elliptical
            </button>
            <button
              type="button"
              onClick={() => applyPreset(26.5, 1.0)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Comet (High e)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(Number((escapeVel + 2).toFixed(1)), starMass)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Escape
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Initial Tangential Speed (v₀)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {launchSpeed.toFixed(1)} km/s
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={64}
              step={0.5}
              value={launchSpeed}
              onChange={(e) => {
                const val = Number(e.target.value);
                setLaunchSpeed(val);
                initOrbit(val, starMass);
              }}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Central Star Mass (M)</span>
              <span className="font-mono text-[var(--foreground)]">{starMass.toFixed(2)} M☉</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={starMass}
              onChange={(e) => {
                const m = Number(e.target.value);
                setStarMass(m);
                initOrbit(launchSpeed, m);
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`M = ${starMass.toFixed(2)} M☉, v₀ = ${launchSpeed.toFixed(1)} km/s, e = ${liveStats.eccentricity.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string,
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 3) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const head = 7;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  ctx.font = '600 11px "IBM Plex Mono", monospace';
  ctx.fillText(label, x2 + 6, y2 + 4);
  ctx.restore();
}
