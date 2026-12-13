import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ExoplanetTransitsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ExoplanetTransitsSim({ onSaveObservation }: ExoplanetTransitsSimProps) {
  const topic = TOPIC_MAP["exoplanet-transits"];
  const [radiusRatio, setRadiusRatio] = useState(0.14); // Rp / R*
  const [impactParam, setImpactParam] = useState(0.2); // b in [0, 0.85]
  const [phase, setPhase] = useState(0.5); // 0 to 1 across transit window
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.18) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Compute transit flux at normalized phase x in [-1.6, 1.6]
  const fluxAtPhase = (p: number, rr: number, b: number) => {
    const xOffset = (p - 0.5) * 3.2;
    const d = Math.hypot(xOffset, b);
    if (d >= 1 + rr) return 1.0;
    if (d <= 1 - rr) return 1 - rr * rr;
    // Partial ingress/egress chord overlap approximation
    const overlap = Math.max(0, Math.min(1, (1 + rr - d) / (2 * rr)));
    return 1 - overlap * (rr * rr);
  };

  const currentFlux = fluxAtPhase(phase, radiusRatio, impactParam);
  const maxDepthPct = radiusRatio * radiusRatio * 100;
  const currentDipPct = (1 - currentFlux) * 100;

  useEffect(() => {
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
    ctx.fillStyle = "#070B16";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const starR = Math.min(w, h) * 0.34;
    const planetR = starR * radiusRatio;
    const px = cx + (phase - 0.5) * 3.2 * starR;
    const py = cy + impactParam * starR;

    // Stellar limb-darkened disk
    const grad = ctx.createRadialGradient(cx, cy, starR * 0.15, cx, cy, starR);
    grad.addColorStop(0, "#FEF08A");
    grad.addColorStop(0.65, "#F59E0B");
    grad.addColorStop(1, "#B45309");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, starR, 0, Math.PI * 2);
    ctx.fill();

    // Orbit chord guide
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.3)";
    ctx.beginPath();
    ctx.moveTo(cx - starR * 1.6, py);
    ctx.lineTo(cx + starR * 1.6, py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Transiting Exoplanet silhouette
    ctx.fillStyle = "#090D16";
    ctx.beginPath();
    ctx.arc(px, py, planetR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(
      `Host Star Brightness: ${(currentFlux * 100).toFixed(2)}%  ·  Transit Dip: ${currentDipPct.toFixed(2)}%`,
      18,
      24,
    );
    ctx.restore();
  }, [currentDipPct, currentFlux, impactParam, phase, radiusRatio]);

  const lightCurve = useMemo(() => {
    const pts: string[] = [];
    const maxScale = 0.08;
    for (let i = 0; i <= 100; i++) {
      const p = i / 100;
      const f = fluxAtPhase(p, radiusRatio, impactParam);
      const dip = 1 - f;
      const x = 44 + p * 530;
      const y = 26 + Math.min(1, dip / maxScale) * 102;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [impactParam, radiusRatio]);

  const metrics: MetricSnapshot[] = [
    { label: "Max Transit Depth", value: maxDepthPct.toFixed(2), unit: "%" },
    { label: "Live Flux", value: (currentFlux * 100).toFixed(2), unit: "%" },
    { label: "Radius Ratio (Rp/R★)", value: radiusRatio.toFixed(2), unit: undefined },
    { label: "Impact Param (b)", value: impactParam.toFixed(2), unit: "R★" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setRadiusRatio(0.14);
        setImpactParam(0.2);
        setPhase(0.5);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Photometric Transit Light Curve (Relative Stellar Flux)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              ΔF/F = {maxDepthPct.toFixed(2)}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Exoplanet transit light curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line
              x1="44"
              y1="26"
              x2="574"
              y2="26"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeDasharray="3 3"
            />
            <path d={lightCurve} fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <circle
              cx={44 + phase * 530}
              cy={26 + Math.min(1, (1 - currentFlux) / 0.08) * 102}
              r="5.5"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Ingress
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Mid-Transit
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Egress
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Planet / Star Radius Ratio
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {radiusRatio.toFixed(2)} R★
              </span>
            </div>
            <input
              type="range"
              min={0.04}
              max={0.25}
              step={0.01}
              value={radiusRatio}
              onChange={(e) => setRadiusRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Impact Parameter (b)</span>
              <span className="font-mono text-[var(--foreground)]">{impactParam.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.85}
              step={0.05}
              value={impactParam}
              onChange={(e) => setImpactParam(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Orbital Transit Phase</span>
              <span className="font-mono text-[var(--foreground)]">{Math.round(phase * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={phase}
              onChange={(e) => {
                setIsPlaying(false);
                setPhase(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Area Ratio Sets Transit Depth"
      dynamicInsightBody={`An exoplanet of radius ${radiusRatio.toFixed(2)} R★ blocks (Rp/R★)² = ${maxDepthPct.toFixed(2)}% of the star's disk area. High impact parameter b=${impactParam.toFixed(2)} shortens flat-bottom duration and makes ingress slopes gentler.`}
      observationSummary={`Rp/R*=${radiusRatio.toFixed(2)}, b=${impactParam.toFixed(2)} -> depth=${maxDepthPct.toFixed(2)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
