import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DopplerEffectSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface Wavefront {
  x: number;
  y: number;
  bornAt: number;
}

export function DopplerEffectSim({ onSaveObservation }: DopplerEffectSimProps) {
  const topic = TOPIC_MAP["doppler-effect"];
  const [mach, setMach] = useState(0.55); // v_source / v_wave
  const [baseFreq, setBaseFreq] = useState(400);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wavesRef = useRef<Wavefront[]>([]);
  const timeRef = useRef(0);
  const lastEmitRef = useRef(0);
  const srcXRef = useRef(0.2);

  const fAhead = useMemo(() => (mach >= 1 ? Infinity : baseFreq / (1 - mach)), [baseFreq, mach]);
  const fBehind = useMemo(() => baseFreq / (1 + mach), [baseFreq, mach]);
  const machAngleDeg = useMemo(
    () => (mach > 1 ? (Math.asin(1 / mach) * 180) / Math.PI : null),
    [mach],
  );

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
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
      const waveSpeedPx = 115;

      if (isPlaying) {
        timeRef.current += dt;
        srcXRef.current += (mach * waveSpeedPx * dt) / w;
        if (srcXRef.current > 0.92) {
          srcXRef.current = 0.08;
          wavesRef.current = [];
        }
        if (timeRef.current - lastEmitRef.current > 0.16) {
          lastEmitRef.current = timeRef.current;
          wavesRef.current.push({
            x: srcXRef.current * w,
            y: h * 0.52,
            bornAt: timeRef.current,
          });
          if (wavesRef.current.length > 26) wavesRef.current.shift();
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#070B16";
      ctx.fillRect(0, 0, w, h);

      // Wavefronts
      wavesRef.current.forEach((wf) => {
        const radius = (timeRef.current - wf.bornAt) * waveSpeedPx;
        if (radius <= 0) return;
        const alpha = Math.max(0.08, 1 - radius / (w * 0.65));
        ctx.beginPath();
        ctx.arc(wf.x, wf.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });

      // Mach cone tangent lines when supersonic
      const sx = srcXRef.current * w;
      const sy = h * 0.52;
      if (mach >= 1) {
        const halfAng = mach > 1 ? Math.asin(1 / mach) : Math.PI / 2;
        const len = 240;
        ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - Math.cos(halfAng) * len, sy - Math.sin(halfAng) * len);
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - Math.cos(halfAng) * len, sy + Math.sin(halfAng) * len);
        ctx.stroke();
      }

      // Moving emitter dot
      ctx.beginPath();
      ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#F59E0B";
      ctx.fill();

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Source Speed: Mach ${mach.toFixed(2)}`, 16, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, mach]);

  // Observed frequency curve vs Mach
  const freqCurve = useMemo(() => {
    const pts: string[] = [];
    for (let m = 0; m <= 0.88; m += 0.04) {
      const ratio = 1 / (1 - m);
      const x = 44 + (m / 1.5) * 530;
      const y = 132 - Math.min(1, (ratio - 0.5) / 5.5) * 104;
      pts.push(`${m === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const metrics: MetricSnapshot[] = [
    { label: "Mach Number", value: mach.toFixed(2), unit: "M" },
    {
      label: "Approaching Freq",
      value: isFinite(fAhead) ? `${Math.round(fAhead)}` : "Shock",
      unit: isFinite(fAhead) ? "Hz" : undefined,
    },
    { label: "Receding Freq", value: `${Math.round(fBehind)}`, unit: "Hz" },
    {
      label: "Mach Half-Angle",
      value: machAngleDeg ? `${machAngleDeg.toFixed(1)}°` : "Subsonic",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setMach(0.55);
        setBaseFreq(400);
        srcXRef.current = 0.2;
        wavesRef.current = [];
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Approaching Frequency Boost Ratio (f_obs / f₀) vs. Mach Number
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Mach 1.0 = Sonic Barrier
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Doppler shift curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line
              x1={44 + (1.0 / 1.5) * 530}
              y1="22"
              x2={44 + (1.0 / 1.5) * 530}
              y2="132"
              stroke="#F59E0B"
              strokeDasharray="3 3"
            />
            <path d={freqCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            {mach <= 0.88 && (
              <circle
                cx={44 + (mach / 1.5) * 530}
                cy={132 - Math.min(1, (1 / (1 - mach) - 0.5) / 5.5) * 104}
                r="5.5"
                fill="var(--ember)"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              M = 0
            </text>
            <text
              x={44 + (1.0 / 1.5) * 530}
              y="144"
              textAnchor="middle"
              className="fill-amber-400 text-[10px] font-mono"
            >
              Mach 1
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Mach 1.5
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Source Speed (Mach v_s / v)
              </span>
              <span className="font-mono text-[var(--foreground)]">{mach.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.0}
              max={1.5}
              step={0.05}
              value={mach}
              onChange={(e) => setMach(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Emitted Frequency (f₀)</span>
              <span className="font-mono text-[var(--foreground)]">{baseFreq} Hz</span>
            </div>
            <input
              type="range"
              min={200}
              max={800}
              step={20}
              value={baseFreq}
              onChange={(e) => setBaseFreq(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        mach > 1
          ? `Supersonic Mach Cone (α = ${machAngleDeg!.toFixed(1)}°)`
          : `Subsonic Compression (${mach.toFixed(2)} M)`
      }
      dynamicInsightBody={
        mach >= 1
          ? `At Mach ${mach.toFixed(
              2,
            )}, the source outruns its own sound waves, piling crests along a V-shaped shock envelope heard as a sonic boom.`
          : `Ahead of the emitter, wavelengths compress so a stationary listener hears ${Math.round(
              fAhead,
            )} Hz; behind it, wavelengths stretch to ${Math.round(fBehind)} Hz.`
      }
      observationSummary={`Mach ${mach.toFixed(2)}, f₀=${baseFreq}Hz -> Ahead ${
        isFinite(fAhead) ? `${Math.round(fAhead)}Hz` : "Sonic Cone"
      }, Behind ${Math.round(fBehind)}Hz`}
      onSaveObservation={onSaveObservation}
    />
  );
}
