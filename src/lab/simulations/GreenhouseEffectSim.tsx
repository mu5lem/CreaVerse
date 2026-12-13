import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GreenhouseEffectSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function GreenhouseEffectSim({ onSaveObservation }: GreenhouseEffectSimProps) {
  const topic = TOPIC_MAP["greenhouse-effect"];
  const [co2Ppm, setCo2Ppm] = useState(420); // 0 = no atmosphere greenhouse, 280 preindustrial, 420 current, 800 high
  const [albedo, setAlbedo] = useState(0.3); // 0.15 dark ocean -> 0.55 icy snowball
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  // Energy-balance model anchored so albedo=0.30, CO2=280 ppm -> ~14 °C, CO2=0 -> -18 °C
  const computeTempC = (ppm: number, alb: number) => {
    const tBareK = Math.pow(((1 - alb) * 1361) / (4 * 5.67e-8), 0.25);
    const ghWarmingK = ppm <= 5 ? 0 : 25.5 + 5.35 * Math.log(ppm / 140);
    return tBareK - 273.15 + Math.max(0, ghWarmingK);
  };

  const surfaceTempC = useMemo(() => computeTempC(co2Ppm, albedo), [albedo, co2Ppm]);
  const irTrappedPct = useMemo(
    () => (co2Ppm <= 5 ? 0 : Math.min(92, Math.round(58 + 11 * Math.log(co2Ppm / 140)))),
    [co2Ppm],
  );

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt;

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

      ctx.fillStyle = "#070B18";
      ctx.fillRect(0, 0, w, h);

      // Greenhouse gas blanket band
      const blanketAlpha = 0.04 + (irTrappedPct / 100) * 0.28;
      ctx.fillStyle = `rgba(245, 158, 11, ${blanketAlpha})`;
      ctx.fillRect(0, h * 0.34, w, h * 0.28);

      // Earth ground surface (whiter when high albedo ice)
      const iceMix = Math.max(0, (albedo - 0.2) / 0.45);
      ctx.fillStyle = iceMix > 0.5 ? "#CBD5E1" : "#14532D";
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Incoming visible solar photons (yellow) from top-left
      const t = tRef.current;
      for (let i = 0; i < 6; i++) {
        const prog = (t * 0.55 + i * 0.16) % 1;
        const sx = w * 0.14 + i * 42 + prog * 36;
        const sy = 16 + prog * (h * 0.76 - 16);
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#FACC15";
        ctx.fill();
      }

      // Outgoing / trapped Infrared heat photons (red-orange) on right side
      const nIr = 8;
      for (let i = 0; i < nIr; i++) {
        const trapped = (i / nIr) * 100 < irTrappedPct;
        const prog = (t * 0.45 + i * 0.13) % 1;
        const ix = w * 0.54 + i * 32;
        const iy = trapped
          ? prog < 0.5
            ? h * 0.76 - prog * 2 * (h * 0.34)
            : h * 0.42 + (prog - 0.5) * 2 * (h * 0.34)
          : h * 0.76 - prog * (h * 0.72);
        ctx.beginPath();
        ctx.arc(ix, iy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = trapped ? "#FB7185" : "#F97316";
        ctx.fill();
      }

      ctx.fillStyle = "#FDE047";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("Visible Sunlight In ↓", 18, 26);
      ctx.fillStyle = "#FDA4AF";
      ctx.textAlign = "right";
      ctx.fillText(`Greenhouse Layer (${irTrappedPct}% IR Trapped)`, w - 18, h * 0.46);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [albedo, irTrappedPct, isPlaying]);

  const tempCurve = useMemo(() => {
    const pts: string[] = [];
    for (let ppm = 0; ppm <= 900; ppm += 30) {
      const tc = computeTempC(ppm, albedo);
      const x = 44 + (ppm / 900) * 530;
      const y = 132 - ((tc + 30) / 60) * 106;
      pts.push(`${ppm === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [albedo]);

  const metrics: MetricSnapshot[] = [
    { label: "Surface Temp", value: surfaceTempC.toFixed(1), unit: "°C" },
    { label: "CO₂ Concentration", value: `${co2Ppm}`, unit: "ppm" },
    { label: "IR Heat Trapped", value: `${irTrappedPct}`, unit: "%" },
    { label: "Solar Reflected", value: `${Math.round(albedo * 100)}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setCo2Ppm(420);
        setAlbedo(0.3);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Equilibrium Planet Temperature vs. Atmospheric CO₂ (at {Math.round(albedo * 100)}%
              Albedo)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {surfaceTempC.toFixed(1)} °C
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Greenhouse temperature vs CO2 curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={tempCurve} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle
              cx={44 + (co2Ppm / 900) * 530}
              cy={132 - ((surfaceTempC + 30) / 60) * 106}
              r="5.5"
              fill="#0284C7"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 ppm (Airless −18°C)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              900 ppm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Greenhouse CO₂ Level</span>
              <span className="font-mono text-[var(--foreground)]">{co2Ppm} ppm</span>
            </div>
            <input
              type="range"
              min={0}
              max={900}
              step={20}
              value={co2Ppm}
              onChange={(e) => setCo2Ppm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Planetary Albedo (Ice/Cloud Reflection)
              </span>
              <span className="font-mono text-[var(--foreground)]">
                {Math.round(albedo * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={0.55}
              step={0.05}
              value={albedo}
              onChange={(e) => setAlbedo(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "No GH (0)", ppm: 0 },
              { label: "Pre-Ind (280)", ppm: 280 },
              { label: "Today (420)", ppm: 420 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setCo2Ppm(p.ppm)}
                className="py-1.5 px-1 text-[11px] font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] hover:bg-[var(--secondary)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Equilibrium = ${surfaceTempC.toFixed(1)} °C`}
      dynamicInsightBody={
        co2Ppm <= 5
          ? `With zero greenhouse gases, Earth radiates infrared heat straight into space and freezes at ${surfaceTempC.toFixed(
              1,
            )} °C.`
          : `At ${co2Ppm} ppm CO₂, ${irTrappedPct}% of outgoing infrared radiation is absorbed and re-emitted downward, holding Earth’s average temperature at ${surfaceTempC.toFixed(
              1,
            )} °C.`
      }
      observationSummary={`${co2Ppm} ppm CO₂, albedo ${Math.round(albedo * 100)}% -> T_eq=${surfaceTempC.toFixed(1)} °C`}
      onSaveObservation={onSaveObservation}
    />
  );
}
