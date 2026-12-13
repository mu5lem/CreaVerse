import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MagneticLorentzSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MagneticLorentzSim({ onSaveObservation }: MagneticLorentzSimProps) {
  const topic = TOPIC_MAP["magnetic-lorentz"];
  const [bFieldT, setBFieldT] = useState(0.8); // positive = into page
  const [speedScale, setSpeedScale] = useState(1.2); // ×10^6 m/s
  const [chargeSign, setChargeSign] = useState<1 | -1>(1);
  const [massRatio, setMassRatio] = useState(1); // 1 = proton, 2 = deuteron, 4 = alpha/q=2->2
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);

  // Dimensionless normalized cyclotron radius
  const radiusM = useMemo(() => {
    const r = (massRatio * speedScale * 0.0104) / bFieldT;
    return Number(r.toFixed(4));
  }, [bFieldT, massRatio, speedScale]);

  const lorentzForceScaled = useMemo(() => {
    // 10^-13 N scale for proton at 10^6 m/s in ~0.8T
    return Number((1.602 * speedScale * bFieldT).toFixed(2));
  }, [bFieldT, speedScale]);

  const cyclotronFreqMHz = useMemo(() => {
    return Number(((15.25 * bFieldT) / massRatio).toFixed(2));
  }, [bFieldT, massRatio]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        const omega = (bFieldT / massRatio) * 2.2 * chargeSign;
        angleRef.current = (angleRef.current + omega * dt) % (Math.PI * 2);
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

          // Uniform B-field × markers
          ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
          ctx.lineWidth = 1.4;
          for (let gx = 40; gx < w - 25; gx += 46) {
            for (let gy = 40; gy < h - 20; gy += 42) {
              ctx.beginPath();
              ctx.moveTo(gx - 4, gy - 4);
              ctx.lineTo(gx + 4, gy + 4);
              ctx.moveTo(gx + 4, gy - 4);
              ctx.lineTo(gx - 4, gy + 4);
              ctx.stroke();
            }
          }

          const cx = w * 0.5;
          const cy = h * 0.52;
          const rPx = Math.min(Math.min(w, h) * 0.4, Math.max(22, (radiusM / 0.06) * 95));

          // Cyclotron orbit path
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          const a = angleRef.current;
          const px = cx + rPx * Math.cos(a);
          const py = cy + rPx * Math.sin(a);

          // Tangential velocity vector
          const vxDir = -Math.sin(a) * chargeSign;
          const vyDir = Math.cos(a) * chargeSign;
          const vLen = 28 + speedScale * 14;
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + vxDir * vLen, py + vyDir * vLen);
          ctx.stroke();

          // Inward Lorentz force vector
          const fLen = Math.min(rPx * 0.85, 24 + lorentzForceScaled * 10);
          ctx.strokeStyle = "#F97316";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - Math.cos(a) * fLen, py - Math.sin(a) * fLen);
          ctx.stroke();

          // Charged particle
          ctx.fillStyle = chargeSign > 0 ? "#EF4444" : "#3B82F6";
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.fillStyle = "#FFFFFF";
          ctx.font = '700 11px "IBM Plex Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText(chargeSign > 0 ? "+" : "−", px, py + 4);

          ctx.textAlign = "left";
          ctx.fillStyle = "#E2E8F0";
          ctx.fillText(
            `B = ${bFieldT.toFixed(1)} T (⊗ into page) · q = ${chargeSign > 0 ? "+e (CCW)" : "−e (CW)"} · r = ${(radiusM * 100).toFixed(2)} cm`,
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
  }, [bFieldT, chargeSign, isPlaying, lorentzForceScaled, massRatio, radiusM, speedScale]);

  const radiusCurve = useMemo(() => {
    const pts: string[] = [];
    for (let b = 0.2; b <= 2.0; b += 0.06) {
      const rCm = ((massRatio * speedScale * 0.0104) / b) * 100;
      const x = 44 + ((b - 0.2) / 1.8) * 530;
      const y = 132 - Math.min(1, rCm / 12) * 106;
      pts.push(`${b === 0.2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [massRatio, speedScale]);

  const metrics: MetricSnapshot[] = [
    { label: "Cyclotron Radius", value: (radiusM * 100).toFixed(2), unit: "cm" },
    { label: "Cyclotron Freq.", value: cyclotronFreqMHz.toFixed(2), unit: "MHz" },
    { label: "Lorentz Force", value: lorentzForceScaled.toFixed(2), unit: "×10⁻¹³ N" },
    { label: "Sense of Orbit", value: chargeSign > 0 ? "CCW (+)" : "CW (−)", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBFieldT(0.8);
        setSpeedScale(1.2);
        setChargeSign(1);
        setMassRatio(1);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Cyclotron Orbit Radius vs. Magnetic Flux Density r(B) = mv / (|q|B)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              r = {(radiusM * 100).toFixed(2)} cm
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Cyclotron radius curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={radiusCurve} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={44 + ((bFieldT - 0.2) / 1.8) * 530}
              cy={132 - Math.min(1, (radiusM * 100) / 12) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.2 T
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              2.0 T
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Particle Charge Sign
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {([1, -1] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setChargeSign(s)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    chargeSign === s
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s > 0 ? "+e (Positive)" : "−e (Negative)"}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Magnetic Field (B)</span>
              <span className="font-mono text-[var(--foreground)]">{bFieldT.toFixed(1)} T</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.0}
              step={0.1}
              value={bFieldT}
              onChange={(e) => setBFieldT(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Particle Speed (v)</span>
              <span className="font-mono text-[var(--foreground)]">
                {speedScale.toFixed(1)} ×10⁶ m/s
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.4}
              step={0.2}
              value={speedScale}
              onChange={(e) => setSpeedScale(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Ion Mass Ratio (m / mₚ)</span>
              <span className="font-mono text-[var(--foreground)]">{massRatio} u</span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={massRatio}
              onChange={(e) => setMassRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Zero Work, Pure Centripetal Deflection"
      dynamicInsightBody={`Because Lorentz force F = q(v × B) is always perpendicular to velocity, kinetic energy stays constant while the particle curves with radius ${(radiusM * 100).toFixed(2)} cm at ${cyclotronFreqMHz.toFixed(2)} MHz.`}
      observationSummary={`B=${bFieldT}T, v=${speedScale}e6m/s, m=${massRatio}u -> r=${(radiusM * 100).toFixed(2)}cm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
