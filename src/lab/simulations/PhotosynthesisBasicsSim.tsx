import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PhotosynthesisBasicsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PhotosynthesisBasicsSim({ onSaveObservation }: PhotosynthesisBasicsSimProps) {
  const topic = TOPIC_MAP["photosynthesis-basics"];
  const [lightPct, setLightPct] = useState(75);
  const [co2Ppm, setCo2Ppm] = useState(420);
  const [tempC, setTempC] = useState(25);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const computeRate = (light: number, co2: number, temp: number) => {
    const lightF = light / (light + 28);
    const co2F = co2 / (co2 + 260);
    const tempF = Math.exp(-Math.pow((temp - 28) / 15, 2));
    return Math.min(lightF, co2F * 1.15) * tempF * 34;
  };

  const photoRate = useMemo(() => computeRate(lightPct, co2Ppm, tempC), [co2Ppm, lightPct, tempC]);
  const o2Output = useMemo(() => photoRate * 1.0, [photoRate]);
  const glucoseRate = useMemo(() => photoRate / 6, [photoRate]);

  const limitingFactor = useMemo(() => {
    if (tempC < 8 || tempC > 40) return "Enzyme Temperature";
    if (lightPct < 35) return "Light Intensity";
    if (co2Ppm < 300) return "CO₂ Concentration";
    return "Near Optimal Balance";
  }, [co2Ppm, lightPct, tempC]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt * (0.4 + photoRate / 18);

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

      ctx.fillStyle = "#071510";
      ctx.fillRect(0, 0, w, h);

      const t = tRef.current;

      // Sunlight beams from top-left
      const sunAlpha = 0.08 + (lightPct / 100) * 0.28;
      ctx.fillStyle = `rgba(253, 224, 71, ${sunAlpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.25, 0);
      ctx.lineTo(w * 0.62, h * 0.56);
      ctx.lineTo(w * 0.34, h * 0.56);
      ctx.closePath();
      ctx.fill();

      // Leaf / Chloroplast cross-section vessel
      const cx = w * 0.5;
      const cy = h * 0.52;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.24, h * 0.25, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#14532D";
      ctx.fill();
      ctx.strokeStyle = "#4ADE80";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Thylakoid grana stacks inside chloroplast
      ctx.fillStyle = "#22C55E";
      [-48, 0, 48].forEach((dx) => {
        for (let k = -1; k <= 1; k++) {
          ctx.fillRect(cx + dx - 12, cy + k * 10 - 3, 24, 5);
        }
      });

      // Incoming CO2 & H2O particles on left
      for (let i = 0; i < 6; i++) {
        const prog = (t * 0.45 + i * 0.16) % 1;
        const px = 28 + prog * (cx - w * 0.22 - 28);
        const py = cy - 36 + (i % 3) * 36;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "#94A3B8" : "#38BDF8";
        ctx.fill();
      }

      // Outgoing O2 bubbles & glucose hexagons on right
      const outCount = Math.max(1, Math.round((photoRate / 28) * 8));
      for (let i = 0; i < outCount; i++) {
        const prog = (t * 0.5 + i / outCount) % 1;
        const px = cx + w * 0.22 + prog * (w - 36 - (cx + w * 0.22));
        const py = cy - 40 + ((i * 29) % 84);
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "#FACC15" : "#A7F3D0";
        ctx.fill();
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("IN: CO₂ + H₂O + Light", 18, 26);
      ctx.textAlign = "right";
      ctx.fillText("OUT: Glucose + O₂", w - 18, 26);
      ctx.textAlign = "center";
      ctx.fillStyle = "#86EFAC";
      ctx.fillText("Chloroplast Reaction Center", cx, cy + h * 0.32);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, lightPct, photoRate]);

  // Light saturation curve
  const lightCurve = useMemo(() => {
    const pts: string[] = [];
    for (let l = 0; l <= 100; l += 5) {
      const r = computeRate(l, co2Ppm, tempC);
      const x = 44 + (l / 100) * 530;
      const y = 132 - (r / 30) * 102;
      pts.push(`${l === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [co2Ppm, tempC]);

  const curX = 44 + (lightPct / 100) * 530;
  const curY = 132 - (photoRate / 30) * 102;

  const metrics: MetricSnapshot[] = [
    { label: "O₂ Production", value: o2Output.toFixed(1), unit: "mmol/hr" },
    { label: "Glucose Made", value: glucoseRate.toFixed(2), unit: "mmol/hr" },
    { label: "Leaf Temp", value: `${tempC}`, unit: "°C" },
    { label: "Limiting Factor", value: limitingFactor.split(" ")[0], unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setLightPct(75);
        setCo2Ppm(420);
        setTempC(25);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Photosynthesis Rate vs. Light Intensity
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Limiting: {limitingFactor}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Photosynthesis rate saturation curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={lightCurve} fill="none" stroke="#16A34A" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0% Light (Dark)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100% Full Sun
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Light Intensity</span>
              <span className="font-mono text-[var(--foreground)]">{lightPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={lightPct}
              onChange={(e) => setLightPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">CO₂ Concentration</span>
              <span className="font-mono text-[var(--foreground)]">{co2Ppm} ppm</span>
            </div>
            <input
              type="range"
              min={100}
              max={1000}
              step={20}
              value={co2Ppm}
              onChange={(e) => setCo2Ppm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Leaf Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={2}
              max={46}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Limiting Factor: ${limitingFactor}`}
      dynamicInsightBody={`At ${lightPct}% light, ${co2Ppm} ppm CO₂, and ${tempC} °C, chloroplasts generate ${o2Output.toFixed(
        1,
      )} mmol/hr of O₂. Increasing ${limitingFactor.toLowerCase()} has the strongest boost on sugar output.`}
      observationSummary={`Light ${lightPct}%, ${co2Ppm}ppm CO₂, ${tempC}°C -> O₂ ${o2Output.toFixed(1)} mmol/hr`}
      onSaveObservation={onSaveObservation}
    />
  );
}
