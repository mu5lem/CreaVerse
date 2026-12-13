import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MomentumCollisionsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MomentumCollisionsSim({ onSaveObservation }: MomentumCollisionsSimProps) {
  const topic = TOPIC_MAP["momentum-collisions"];
  const [m1, setM1] = useState(3.0);
  const [m2, setM2] = useState(2.0);
  const [v1Init, setV1Init] = useState(4.0);
  const [v2Init, setV2Init] = useState(-1.5);
  const [restitution, setRestitution] = useState(1.0); // 1 = elastic, 0 = perfectly inelastic
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ x1: 0.25, x2: 0.72, v1: 4.0, v2: -1.5, collided: false });

  const resetCarts = () => {
    stateRef.current = { x1: 0.22, x2: 0.76, v1: v1Init, v2: v2Init, collided: false };
  };

  useEffect(() => {
    resetCarts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m1, m2, v1Init, v2Init, restitution]);

  const postVelocities = useMemo(() => {
    const v1p = (m1 * v1Init + m2 * v2Init + m2 * restitution * (v2Init - v1Init)) / (m1 + m2);
    const v2p = (m1 * v1Init + m2 * v2Init + m1 * restitution * (v1Init - v2Init)) / (m1 + m2);
    return { v1p, v2p };
  }, [m1, m2, restitution, v1Init, v2Init]);

  const totalP = m1 * v1Init + m2 * v2Init;
  const keBefore = 0.5 * m1 * v1Init * v1Init + 0.5 * m2 * v2Init * v2Init;
  const keAfter =
    0.5 * m1 * postVelocities.v1p * postVelocities.v1p +
    0.5 * m2 * postVelocities.v2p * postVelocities.v2p;
  const keLostPct = keBefore > 0 ? ((keBefore - keAfter) / keBefore) * 100 : 0;

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;

      const s = stateRef.current;
      if (isPlaying) {
        s.x1 += s.v1 * dt * 0.055;
        s.x2 += s.v2 * dt * 0.055;

        // Cart-cart collision check (cart width ~0.09 normalized)
        if (!s.collided && s.x1 + 0.08 >= s.x2) {
          const overlap = s.x1 + 0.08 - s.x2;
          s.x1 -= overlap / 2;
          s.x2 += overlap / 2;
          s.v1 = postVelocities.v1p;
          s.v2 = postVelocities.v2p;
          s.collided = true;
        }
        // Loop back cleanly if carts leave track
        if (s.x1 < 0.04 || s.x2 > 0.92 || s.x2 < 0.04 || s.x1 > 0.92) {
          resetCarts();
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

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      const trackY = h * 0.68;
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, trackY);
      ctx.lineTo(w - 24, trackY);
      ctx.stroke();

      const drawCart = (nx: number, mass: number, vel: number, color: string, label: string) => {
        const cw = 42 + mass * 6;
        const ch = 32 + mass * 4;
        const cx = nx * w;
        const cy = trackY - ch - 6;

        ctx.fillStyle = color;
        ctx.fillRect(cx, cy, cw, ch);
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx, cy, cw, ch);

        // Wheels
        [cx + 10, cx + cw - 10].forEach((wx) => {
          ctx.beginPath();
          ctx.arc(wx, trackY - 4, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = "#CBD5E1";
          ctx.fill();
        });

        ctx.fillStyle = "#FFFFFF";
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`${label} (${mass.toFixed(1)}kg)`, cx + cw / 2, cy + ch / 2 + 4);
        ctx.fillStyle = "#FCD34D";
        ctx.fillText(`v=${vel.toFixed(2)}m/s`, cx + cw / 2, cy - 10);
      };

      drawCart(s.x1, m1, s.v1, "#0284C7", "m₁");
      drawCart(s.x2, m2, s.v2, "#EA580C", "m₂");

      ctx.textAlign = "left";
      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(s.collided ? "POST-COLLISION STATE" : "PRE-COLLISION APPROACH", 24, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, m1, m2, postVelocities]);

  const metrics: MetricSnapshot[] = [
    { label: "Total Momentum (p)", value: totalP.toFixed(2), unit: "kg·m/s" },
    { label: "v₁′ After Impact", value: postVelocities.v1p.toFixed(2), unit: "m/s" },
    { label: "v₂′ After Impact", value: postVelocities.v2p.toFixed(2), unit: "m/s" },
    { label: "KE Lost", value: `${Math.round(keLostPct)}`, unit: "%" },
  ];

  const maxK = Math.max(10, keBefore);
  const b1 = (keBefore / maxK) * 380;
  const b2 = (keAfter / maxK) * 380;

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setM1(3.0);
        setM2(2.0);
        setV1Init(4.0);
        setV2Init(-1.5);
        setRestitution(1.0);
        resetCarts();
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Kinetic Energy Conservation vs. Momentum Conservation
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              p_before = p_after = {totalP.toFixed(2)} kg·m/s
            </span>
          </div>
          <svg
            viewBox="0 0 600 84"
            className="w-full h-20 block"
            role="img"
            aria-label="Kinetic energy before and after collision"
          >
            <text x="8" y="28" className="fill-sky-600 dark:fill-sky-400 text-xs font-mono">
              KE Before
            </text>
            <rect x="108" y="14" width={b1} height="18" rx="4" fill="#0284C7" />
            <text x={116 + b1} y="28" className="fill-current text-xs font-mono">
              {keBefore.toFixed(1)} J
            </text>

            <text x="8" y="64" className="fill-amber-600 dark:fill-amber-400 text-xs font-mono">
              KE After
            </text>
            <rect x="108" y="50" width={b2} height="18" rx="4" fill="#D97706" />
            <text x={116 + b2} y="64" className="fill-current text-xs font-mono">
              {keAfter.toFixed(1)} J
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cart 1 Mass (m₁)</span>
              <span className="font-mono text-[var(--foreground)]">{m1.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={m1}
              onChange={(e) => setM1(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cart 2 Mass (m₂)</span>
              <span className="font-mono text-[var(--foreground)]">{m2.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={m2}
              onChange={(e) => setM2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Initial Velocity v₁</span>
              <span className="font-mono text-[var(--foreground)]">{v1Init.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={v1Init}
              onChange={(e) => setV1Init(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Elasticity (Restitution e)
              </span>
              <span className="font-mono text-[var(--foreground)]">{restitution.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={restitution}
              onChange={(e) => setRestitution(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        restitution === 1
          ? "Elastic Collision (100% KE Conserved)"
          : restitution === 0
            ? "Perfectly Inelastic (Carts Stick Together)"
            : `Partially Inelastic (e = ${restitution.toFixed(1)})`
      }
      dynamicInsightBody={`Total momentum stays locked at ${totalP.toFixed(
        2,
      )} kg·m/s regardless of elasticity. At e = ${restitution.toFixed(
        1,
      )}, ${Math.round(keLostPct)}% of kinetic energy converts into heat/sound during impact.`}
      observationSummary={`m1=${m1}kg, m2=${m2}kg, e=${restitution.toFixed(1)} -> v1'=${postVelocities.v1p.toFixed(
        2,
      )}, v2'=${postVelocities.v2p.toFixed(2)} m/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
