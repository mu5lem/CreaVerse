import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PendulumTimePeriodSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PendulumTimePeriodSim({ onSaveObservation }: PendulumTimePeriodSimProps) {
  const topic = TOPIC_MAP["pendulum-time-period"];
  const [lengthM, setLengthM] = useState(1.0);
  const [bobMassG, setBobMassG] = useState(100);
  const [gravityMs2, setGravityMs2] = useState(9.8);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);

  const periodS = useMemo(
    () => 2 * Math.PI * Math.sqrt(lengthM / gravityMs2),
    [gravityMs2, lengthM],
  );
  const freqHz = useMemo(() => 1 / periodS, [periodS]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        timeRef.current += dt;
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

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = "#090F1D";
          ctx.fillRect(0, 0, w, h);

          const pivotX = w * 0.5;
          const pivotY = 42;
          const pxLen = 58 + ((lengthM - 0.2) / 2.3) * (h - 110);
          const omega = (2 * Math.PI) / periodS;
          const maxTheta = 0.38;
          const theta = maxTheta * Math.cos(omega * timeRef.current);

          const bobX = pivotX + pxLen * Math.sin(theta);
          const bobY = pivotY + pxLen * Math.cos(theta);

          // Support beam
          ctx.fillStyle = "#334155";
          ctx.fillRect(pivotX - 90, pivotY - 10, 180, 10);

          // Vertical equilibrium dotted line
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(pivotX, pivotY + pxLen + 18);
          ctx.stroke();
          ctx.setLineDash([]);

          // Swing arc
          ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, pxLen, Math.PI / 2 - maxTheta, Math.PI / 2 + maxTheta);
          ctx.stroke();

          // String
          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(bobX, bobY);
          ctx.stroke();

          // Bob scaled subtly by mass
          const bobR = 11 + ((bobMassG - 50) / 250) * 10;
          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FEF3C7";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.fillStyle = "#E2E8F0";
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.fillText(
            `L = ${lengthM.toFixed(2)} m · m = ${bobMassG} g · Period T = ${periodS.toFixed(2)} s`,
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
  }, [bobMassG, isPlaying, lengthM, periodS]);

  const periodCurve = useMemo(() => {
    const pts: string[] = [];
    const maxT = 2 * Math.PI * Math.sqrt(2.5 / gravityMs2);
    for (let l = 0.2; l <= 2.5; l += 0.1) {
      const t = 2 * Math.PI * Math.sqrt(l / gravityMs2);
      const x = 44 + ((l - 0.2) / 2.3) * 530;
      const y = 132 - (t / maxT) * 106;
      pts.push(`${l === 0.2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { path: pts.join(" "), maxT };
  }, [gravityMs2]);

  const metrics: MetricSnapshot[] = [
    { label: "Time Period (T)", value: periodS.toFixed(2), unit: "s" },
    { label: "10 Oscillations", value: (periodS * 10).toFixed(1), unit: "s" },
    { label: "Frequency (f)", value: freqHz.toFixed(2), unit: "Hz" },
    { label: "String Length (L)", value: lengthM.toFixed(2), unit: "m" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setLengthM(1.0);
        setBobMassG(100);
        setGravityMs2(9.8);
        timeRef.current = 0;
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Time Period vs. String Length T = 2π√(L / g)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              T = {periodS.toFixed(2)} s
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Pendulum period vs length"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={periodCurve.path} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <circle
              cx={44 + ((lengthM - 0.2) / 2.3) * 530}
              cy={132 - (periodS / periodCurve.maxT) * 106}
              r="5.5"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.2 m
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              2.5 m
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">String Length (L)</span>
              <span className="font-mono text-[var(--foreground)]">{lengthM.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.5}
              step={0.1}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Bob Mass (m)</span>
              <span className="font-mono text-[var(--foreground)]">{bobMassG} g</span>
            </div>
            <input
              type="range"
              min={50}
              max={300}
              step={25}
              value={bobMassG}
              onChange={(e) => setBobMassG(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Gravity Environment (g)
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[
                { label: "Moon (1.6)", g: 1.62 },
                { label: "Earth (9.8)", g: 9.8 },
                { label: "Jupiter (24.8)", g: 24.8 },
              ].map((env) => (
                <button
                  key={env.label}
                  type="button"
                  onClick={() => setGravityMs2(env.g)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    Math.abs(gravityMs2 - env.g) < 0.2
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {env.label}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Mass Independence of Simple Pendulum"
      dynamicInsightBody={`Even if you change bob mass to ${bobMassG} g, time period remains ${periodS.toFixed(2)} s because gravitational force and inertia both scale with mass. Only L (${lengthM.toFixed(2)} m) and g (${gravityMs2} m/s²) alter T.`}
      observationSummary={`L=${lengthM}m, m=${bobMassG}g, g=${gravityMs2} -> T=${periodS.toFixed(2)}s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
