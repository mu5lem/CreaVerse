import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface EnzymeKineticsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type InhibitorMode = "none" | "competitive" | "noncompetitive";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "substrate" | "product" | "inhibitor";
  life: number;
}

interface EnzymeNode {
  x: number;
  y: number;
  angle: number;
  busyTimer: number;
  allostericLocked: number;
}

const BASE_VMAX = 120; // uM/s
const BASE_KM = 25; // mM
const KI = 20; // mM

export function EnzymeKineticsSim({ onSaveObservation }: EnzymeKineticsSimProps) {
  const topic = TOPIC_MAP["enzyme-kinetics"];

  const [substrateConc, setSubstrateConc] = useState(35); // mM
  const [inhibitorMode, setInhibitorMode] = useState<InhibitorMode>("none");
  const [inhibitorConc, setInhibitorConc] = useState(25); // mM
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const enzymesRef = useRef<EnzymeNode[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  const { apparentVmax, apparentKm, velocity } = useMemo(() => {
    const alpha = inhibitorMode === "competitive" ? 1 + inhibitorConc / KI : 1;
    const alphaPrime = inhibitorMode === "noncompetitive" ? 1 + inhibitorConc / KI : 1;

    const vMaxApp = BASE_VMAX / alphaPrime;
    const kmApp = BASE_KM * alpha;
    const v = (vMaxApp * substrateConc) / (kmApp + substrateConc);
    return { apparentVmax: vMaxApp, apparentKm: kmApp, velocity: v };
  }, [substrateConc, inhibitorMode, inhibitorConc]);

  useEffect(() => {
    enzymesRef.current = [
      { x: 0.24, y: 0.34, angle: 0.2, busyTimer: 0, allostericLocked: 0 },
      { x: 0.52, y: 0.28, angle: -0.4, busyTimer: 0, allostericLocked: 0 },
      { x: 0.78, y: 0.38, angle: 0.6, busyTimer: 0, allostericLocked: 0 },
      { x: 0.36, y: 0.68, angle: -0.2, busyTimer: 0, allostericLocked: 0 },
      { x: 0.66, y: 0.7, angle: 0.3, busyTimer: 0, allostericLocked: 0 },
    ];
    particlesRef.current = [];
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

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

      // Sync target particle counts with concentrations
      const targetS = Math.round(6 + (substrateConc / 100) * 34);
      const targetI = inhibitorMode === "none" ? 0 : Math.round(3 + (inhibitorConc / 60) * 14);

      if (isPlaying) {
        const sCount = particlesRef.current.filter((p) => p.kind === "substrate").length;
        const iCount = particlesRef.current.filter((p) => p.kind === "inhibitor").length;

        if (sCount < targetS) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 95,
            vy: (Math.random() - 0.5) * 95,
            kind: "substrate",
            life: 999,
          });
        } else if (sCount > targetS) {
          const idx = particlesRef.current.findIndex((p) => p.kind === "substrate");
          if (idx >= 0) particlesRef.current.splice(idx, 1);
        }

        if (iCount < targetI) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 85,
            vy: (Math.random() - 0.5) * 85,
            kind: "inhibitor",
            life: 999,
          });
        } else if (iCount > targetI) {
          const idx = particlesRef.current.findIndex((p) => p.kind === "inhibitor");
          if (idx >= 0) particlesRef.current.splice(idx, 1);
        }

        // Move particles & interact with enzymes
        enzymesRef.current.forEach((enz) => {
          enz.angle += dt * 0.25;
          if (enz.busyTimer > 0) enz.busyTimer = Math.max(0, enz.busyTimer - dt);
          if (enz.allostericLocked > 0)
            enz.allostericLocked = Math.max(0, enz.allostericLocked - dt);
        });

        particlesRef.current.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < 10 || p.x > w - 10) p.vx *= -1;
          if (p.y < 10 || p.y > h - 10) p.vy *= -1;
          p.x = Math.max(10, Math.min(w - 10, p.x));
          p.y = Math.max(10, Math.min(h - 10, p.y));

          if (p.kind === "product") {
            p.life -= dt;
            return;
          }

          // Check collision with enzymes
          for (const enz of enzymesRef.current) {
            const ex = enz.x * w;
            const ey = enz.y * h;
            const dist = Math.hypot(p.x - ex, p.y - ey);
            if (dist < 28) {
              if (p.kind === "substrate" && enz.busyTimer <= 0 && enz.allostericLocked <= 0) {
                enz.busyTimer = 0.55;
                p.kind = "product";
                p.life = 2.4;
                p.vx = (Math.random() - 0.5) * 110;
                p.vy = (Math.random() - 0.5) * 110;
                break;
              } else if (p.kind === "inhibitor") {
                if (inhibitorMode === "competitive" && enz.busyTimer <= 0) {
                  enz.busyTimer = 1.4; // occupies active site temporarily
                  p.x = ex + 34;
                } else if (inhibitorMode === "noncompetitive" && enz.allostericLocked <= 0) {
                  enz.allostericLocked = 2.0; // distorts active site
                  p.x = ex - 34;
                }
              }
            }
          }
        });

        particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      }

      // Draw frame
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);

      // Draw Enzymes
      enzymesRef.current.forEach((enz) => {
        const ex = enz.x * w;
        const ey = enz.y * h;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(enz.angle);

        const distorted = enz.allostericLocked > 0;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0.35, Math.PI * 2 - 0.35);
        ctx.lineTo(distorted ? 6 : 0, 0);
        ctx.closePath();

        ctx.fillStyle = distorted ? "#FFE4E6" : enz.busyTimer > 0 ? "#E0F2FE" : "#E2E8F0";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = distorted ? "#E11D48" : "#475569";
        ctx.stroke();

        // Allosteric pocket indicator on back
        ctx.beginPath();
        ctx.arc(-22, 0, 6, -Math.PI / 2, Math.PI / 2);
        ctx.fillStyle = distorted ? "#E11D48" : "#CBD5E1";
        ctx.fill();

        ctx.restore();
      });

      // Draw Particles
      particlesRef.current.forEach((p) => {
        if (p.kind === "substrate") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = "#0284C7";
          ctx.fill();
        } else if (p.kind === "product") {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life / 1.5);
          ctx.fillStyle = "#059669";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 6);
          ctx.lineTo(p.x + 5.5, p.y + 4.5);
          ctx.lineTo(p.x - 5.5, p.y + 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = inhibitorMode === "competitive" ? "#D97706" : "#E11D48";
          ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        }
      });

      // Legend overlay
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#0284C7";
      ctx.fillText("● Substrate [S]", 14, 20);
      ctx.fillStyle = "#059669";
      ctx.fillText("▲ Product [P]", 125, 20);
      if (inhibitorMode !== "none") {
        ctx.fillStyle = inhibitorMode === "competitive" ? "#D97706" : "#E11D48";
        ctx.fillText(
          inhibitorMode === "competitive" ? "■ Competitive [I]" : "■ Allosteric [I]",
          225,
          20,
        );
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, substrateConc, inhibitorMode, inhibitorConc]);

  // Michaelis-Menten curves
  const { basePath, activePath } = useMemo(() => {
    const build = (vMax: number, km: number) => {
      const pts: string[] = [];
      for (let s = 0; s <= 105; s += 2) {
        const v = (vMax * s) / (km + s);
        const x = 44 + (s / 105) * 536;
        const y = 148 - (v / BASE_VMAX) * 116;
        pts.push(`${s === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return pts.join(" ");
    };
    return {
      basePath: build(BASE_VMAX, BASE_KM),
      activePath: build(apparentVmax, apparentKm),
    };
  }, [apparentVmax, apparentKm]);

  const opX = 44 + (substrateConc / 105) * 536;
  const opY = 148 - (velocity / BASE_VMAX) * 116;
  const vMaxY = 148 - (apparentVmax / BASE_VMAX) * 116;

  const metrics: MetricSnapshot[] = [
    { label: "Reaction Rate (v₀)", value: velocity.toFixed(1), unit: "μM/s" },
    { label: "Apparent Vₘₐₓ", value: apparentVmax.toFixed(1), unit: "μM/s" },
    { label: "Apparent Kₘ", value: apparentKm.toFixed(1), unit: "mM" },
    { label: "Saturation", value: ((velocity / apparentVmax) * 100).toFixed(0), unit: "%" },
  ];

  const dynamicInsight =
    inhibitorMode === "competitive"
      ? {
          title: "Competitive Inhibition (Kₘ Increases, Vₘₐₓ Unchanged)",
          body: `Inhibitor competes directly for the active site, raising apparent Kₘ to ${apparentKm.toFixed(
            1,
          )} mM. High substrate concentrations can still outcompete the inhibitor to approach full Vₘₐₓ.`,
        }
      : inhibitorMode === "noncompetitive"
        ? {
            title: "Non-Competitive Allosteric Inhibition (Vₘₐₓ Drops)",
            body: `Inhibitor binds an allosteric pocket, deforming the active site regardless of substrate level. Apparent Vₘₐₓ drops to ${apparentVmax.toFixed(
              1,
            )} μM/s while Kₘ remains unchanged.`,
          }
        : {
            title: "Uninhibited Michaelis–Menten Kinetics",
            body: `At [S] = ${substrateConc} mM (Kₘ = ${BASE_KM} mM), enzymes run at ${(
              (velocity / BASE_VMAX) *
              100
            ).toFixed(0)}% of maximum catalytic velocity.`,
          };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setSubstrateConc(35);
        setInhibitorMode("none");
        setInhibitorConc(25);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[270px] sm:h-[300px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Michaelis–Menten Saturation Curve (v₀ vs. [S])
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-[var(--muted-foreground)]">- - Uninhibited</span>
              <span
                className={
                  inhibitorMode === "competitive"
                    ? "text-[var(--ember-text)]"
                    : inhibitorMode === "noncompetitive"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-sky-600 dark:text-sky-400"
                }
              >
                — Active Model
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 600 168"
            className="w-full h-42 block"
            role="img"
            aria-label="Michaelis-Menten kinetics curve"
          >
            <line
              x1="44"
              y1={vMaxY}
              x2="580"
              y2={vMaxY}
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x="576"
              y={vMaxY - 4}
              textAnchor="end"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Vmax = {apparentVmax.toFixed(0)} μM/s
            </text>

            <line
              x1="44"
              y1="22"
              x2="44"
              y2="148"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="148"
              x2="580"
              y2="148"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />

            <path
              d={basePath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <path
              d={activePath}
              fill="none"
              stroke={
                inhibitorMode === "competitive"
                  ? "#D97706"
                  : inhibitorMode === "noncompetitive"
                    ? "#E11D48"
                    : "#0284C7"
              }
              strokeWidth="2.4"
            />

            <circle
              cx={opX}
              cy={opY}
              r="5.5"
              fill={
                inhibitorMode === "competitive"
                  ? "#D97706"
                  : inhibitorMode === "noncompetitive"
                    ? "#E11D48"
                    : "#0284C7"
              }
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="162" className="fill-slate-400 text-[10px] font-mono">
              0 mM
            </text>
            <text x="580" y="162" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100 mM [S]
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Inhibition Mechanism
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  ["none", "None"],
                  ["competitive", "Competitive"],
                  ["noncompetitive", "Allosteric"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setInhibitorMode(mode)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    inhibitorMode === mode
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Substrate Concentration [S]
              </span>
              <span className="font-mono text-[var(--foreground)]">{substrateConc} mM</span>
            </div>
            <input
              type="range"
              min={2}
              max={100}
              step={1}
              value={substrateConc}
              onChange={(e) => setSubstrateConc(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          {inhibitorMode !== "none" && (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">
                  Inhibitor Concentration [I]
                </span>
                <span className="font-mono text-[var(--foreground)]">{inhibitorConc} mM</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={1}
                value={inhibitorConc}
                onChange={(e) => setInhibitorConc(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`${inhibitorMode} mode, [S] = ${substrateConc} mM -> v₀ = ${velocity.toFixed(
        1,
      )} μM/s, Kₘ = ${apparentKm.toFixed(1)} mM`}
      onSaveObservation={onSaveObservation}
    />
  );
}
