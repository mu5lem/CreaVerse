import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface KeplersOrbitalPeriodsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const PRESET_BODIES = [
  { name: "Mercury", au: 0.39 },
  { name: "Earth", au: 1.0 },
  { name: "Mars", au: 1.52 },
  { name: "Jupiter", au: 5.2 },
];

export function KeplersOrbitalPeriodsSim({ onSaveObservation }: KeplersOrbitalPeriodsSimProps) {
  const topic = TOPIC_MAP["keplers-orbital-periods"];
  const [semiMajorAu, setSemiMajorAu] = useState(1.52);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);

  const periodYr = useMemo(() => Math.pow(semiMajorAu, 1.5), [semiMajorAu]);
  const orbitalSpeedKmS = useMemo(() => 29.78 / Math.sqrt(semiMajorAu), [semiMajorAu]);
  const t2 = Number((periodYr * periodYr).toFixed(2));
  const a3 = Number(Math.pow(semiMajorAu, 3).toFixed(2));

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        angleRef.current = (angleRef.current + (dt * 1.4) / periodYr) % (Math.PI * 2);
      }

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

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = "#070B16";
          ctx.fillRect(0, 0, w, h);

          // Reference Earth 1 AU circle
          const scalePx = (Math.min(w, h) * 0.4) / 5.5;
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.beginPath();
          ctx.arc(cx, cy, 1.0 * scalePx, 0, Math.PI * 2);
          ctx.stroke();

          // Custom planet orbit
          const rPx = Math.max(18, semiMajorAu * scalePx);
          ctx.setLineDash([]);
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
          ctx.stroke();

          // Sun
          ctx.fillStyle = "#FACC15";
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting Planet
          const px = cx + rPx * Math.cos(angleRef.current);
          const py = cy + rPx * Math.sin(angleRef.current);
          ctx.fillStyle = "#38BDF8";
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#E2E8F0";
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.fillText(
            `a = ${semiMajorAu.toFixed(2)} AU · T = ${periodYr.toFixed(2)} yr · v = ${orbitalSpeedKmS.toFixed(1)} km/s`,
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
  }, [isPlaying, orbitalSpeedKmS, periodYr, semiMajorAu]);

  const keplerCurve = useMemo(() => {
    const pts: string[] = [];
    const maxT = Math.pow(5.5, 1.5);
    for (let a = 0.3; a <= 5.5; a += 0.2) {
      const t = Math.pow(a, 1.5);
      const x = 44 + ((a - 0.3) / 5.2) * 530;
      const y = 132 - (t / maxT) * 106;
      pts.push(`${a === 0.3 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { path: pts.join(" "), maxT };
  }, []);

  const metrics: MetricSnapshot[] = [
    { label: "Semi-Major Axis (a)", value: semiMajorAu.toFixed(2), unit: "AU" },
    { label: "Orbital Period (T)", value: periodYr.toFixed(2), unit: "yr" },
    { label: "Mean Speed (v)", value: orbitalSpeedKmS.toFixed(1), unit: "km/s" },
    { label: "T² / a³ Ratio", value: `${t2} / ${a3}`, unit: "≈ 1.00" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setSemiMajorAu(1.52);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Kepler&apos;s Third Law Curve T(a) = a^(3/2)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              T² = {t2} · a³ = {a3}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Kepler third law curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={keplerCurve.path} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <circle
              cx={44 + ((semiMajorAu - 0.3) / 5.2) * 530}
              cy={132 - (periodYr / keplerCurve.maxT) * 106}
              r="5.5"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.3 AU
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              5.5 AU (Jupiter)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Orbital Distance (a)</span>
              <span className="font-mono text-[var(--foreground)]">
                {semiMajorAu.toFixed(2)} AU
              </span>
            </div>
            <input
              type="range"
              min={0.39}
              max={5.2}
              step={0.05}
              value={semiMajorAu}
              onChange={(e) => setSemiMajorAu(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_BODIES.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setSemiMajorAu(p.au)}
                className="py-1.5 px-2 text-xs rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {p.name} ({p.au} AU)
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="T² = a³ Harmonic Proportionality"
      dynamicInsightBody={`At a = ${semiMajorAu.toFixed(2)} AU from the Sun, orbital speed slows to ${orbitalSpeedKmS.toFixed(1)} km/s while circumference expands, extending one orbital year to ${periodYr.toFixed(2)} Earth years.`}
      observationSummary={`a=${semiMajorAu}AU -> T=${periodYr.toFixed(2)}yr, v=${orbitalSpeedKmS.toFixed(1)}km/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
