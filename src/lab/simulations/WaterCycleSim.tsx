import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface WaterCycleSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface Drop {
  x: number;
  y: number;
  kind: "vapor" | "rain" | "runoff";
  speed: number;
}

export function WaterCycleSim({ onSaveObservation }: WaterCycleSimProps) {
  const topic = TOPIC_MAP["water-cycle"];
  const [solarPower, setSolarPower] = useState(72); // %
  const [airTempC, setAirTempC] = useState(24); // °C
  const [humidityPct, setHumidityPct] = useState(65); // %
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dropsRef = useRef<Drop[]>([]);

  const evapRate = useMemo(() => {
    const tempFactor = Math.max(0.2, (airTempC + 10) / 35);
    return Number((0.8 * (solarPower / 100) * tempFactor * (1.25 - humidityPct / 160)).toFixed(2));
  }, [solarPower, airTempC, humidityPct]);

  const condRate = useMemo(() => {
    return Number((evapRate * (0.55 + (humidityPct / 100) * 0.65)).toFixed(2));
  }, [evapRate, humidityPct]);

  const precipRate = useMemo(() => {
    return Number((condRate * (0.45 + (1 - Math.min(40, Math.max(0, airTempC)) / 90))).toFixed(2));
  }, [condRate, airTempC]);

  const runoffRate = useMemo(() => Number((precipRate * 0.88).toFixed(2)), [precipRate]);

  useEffect(() => {
    const arr: Drop[] = [];
    for (let i = 0; i < 48; i++) {
      const kind = i < 18 ? "vapor" : i < 36 ? "rain" : "runoff";
      arr.push({
        x:
          kind === "vapor"
            ? 0.56 + Math.random() * 0.36
            : kind === "rain"
              ? 0.1 + Math.random() * 0.38
              : 0.18 + Math.random() * 0.36,
        y:
          kind === "vapor"
            ? 0.45 + Math.random() * 0.35
            : kind === "rain"
              ? 0.24 + Math.random() * 0.45
              : 0.72 + Math.random() * 0.12,
        kind,
        speed: 0.6 + Math.random() * 0.6,
      });
    }
    dropsRef.current = arr;
  }, []);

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

      if (isPlaying) {
        dropsRef.current.forEach((d) => {
          if (d.kind === "vapor") {
            d.y -= dt * 0.16 * Math.max(0.25, evapRate) * d.speed;
            d.x -= dt * 0.04 * d.speed;
            if (d.y < 0.22) {
              d.y = 0.78;
              d.x = 0.56 + Math.random() * 0.36;
            }
          } else if (d.kind === "rain") {
            d.y += dt * 0.35 * Math.max(0.2, precipRate) * d.speed;
            if (d.y > 0.74) {
              d.y = 0.23;
              d.x = 0.1 + Math.random() * 0.38;
            }
          } else {
            d.x += dt * 0.14 * Math.max(0.2, runoffRate) * d.speed;
            d.y = 0.68 + (d.x - 0.18) * 0.34;
            if (d.x > 0.55) {
              d.x = 0.16 + Math.random() * 0.06;
              d.y = 0.68;
            }
          }
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Sky background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#0C4A6E");
      skyGrad.addColorStop(0.7, "#38BDF8");
      skyGrad.addColorStop(1, "#BAE6FD");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun
      const sunR = 18 + (solarPower / 100) * 16;
      const sunX = w * 0.86;
      const sunY = h * 0.18;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR + 10, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${0.18 + (solarPower / 100) * 0.25})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = "#FACC15";
      ctx.fill();

      // Mountain & Land
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.45);
      ctx.lineTo(w * 0.18, h * 0.38);
      ctx.lineTo(w * 0.36, h * 0.64);
      ctx.lineTo(w * 0.56, h * 0.78);
      ctx.lineTo(w * 0.56, h);
      ctx.closePath();
      ctx.fillStyle = "#475569";
      ctx.fill();

      // Green vegetation slope
      ctx.beginPath();
      ctx.moveTo(w * 0.22, h * 0.56);
      ctx.lineTo(w * 0.56, h * 0.78);
      ctx.lineTo(w * 0.56, h * 0.85);
      ctx.lineTo(w * 0.18, h * 0.64);
      ctx.closePath();
      ctx.fillStyle = "#15803D";
      ctx.fill();

      // Ocean
      ctx.fillStyle = "#0369A1";
      ctx.fillRect(w * 0.52, h * 0.78, w * 0.48, h * 0.22);

      // Cloud bank (grows with condensation)
      const cloudAlpha = Math.min(0.95, 0.4 + condRate * 0.38);
      ctx.fillStyle = `rgba(241, 245, 249, ${cloudAlpha})`;
      const cx = w * 0.28;
      const cy = h * 0.2;
      [0, -34, 34, -18, 18].forEach((dx, i) => {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + (i % 2 === 0 ? -4 : 6), 24 + (i === 0 ? 6 : 0), 0, Math.PI * 2);
        ctx.fill();
      });

      // Particles
      dropsRef.current.forEach((d) => {
        const px = d.x * w;
        const py = d.y * h;
        if (d.kind === "vapor") {
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
          ctx.fill();
        } else if (d.kind === "rain") {
          ctx.strokeStyle = airTempC <= 0 ? "#F8FAFC" : "#E0F2FE";
          ctx.lineWidth = airTempC <= 0 ? 2.5 : 1.7;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 2, py + 9);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#38BDF8";
          ctx.fill();
        }
      });

      // Labels
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText("Condensation", w * 0.21, h * 0.11);
      ctx.fillText(airTempC <= 0 ? "Snowfall" : "Precipitation", w * 0.14, h * 0.49);
      ctx.fillText("Surface Runoff", w * 0.34, h * 0.72);
      ctx.fillText("Evaporation ↑", w * 0.67, h * 0.56);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [airTempC, condRate, evapRate, isPlaying, precipRate, runoffRate, solarPower]);

  const metrics: MetricSnapshot[] = [
    { label: "Evaporation Flux", value: evapRate.toFixed(2), unit: "mm/hr" },
    { label: "Condensation", value: condRate.toFixed(2), unit: "mm/hr" },
    { label: "Precipitation", value: precipRate.toFixed(2), unit: "mm/hr" },
    { label: "Precip Type", value: airTempC <= 0 ? "Snow" : "Rain", unit: undefined },
  ];

  const maxBar = Math.max(1.8, evapRate, condRate, precipRate, runoffRate);
  const bars = [
    { label: "Evaporation", val: evapRate, color: "#F59E0B" },
    { label: "Condensation", val: condRate, color: "#94A3B8" },
    { label: "Precipitation", val: precipRate, color: "#0284C7" },
    { label: "Runoff", val: runoffRate, color: "#059669" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setSolarPower(72);
        setAirTempC(24);
        setHumidityPct(65);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Hydrologic Mass Flux Comparison
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Vapor Capacity ~ {Math.round(4.8 * Math.exp(0.062 * airTempC))} g/m³
            </span>
          </div>
          <svg
            viewBox="0 0 600 118"
            className="w-full h-28 block"
            role="img"
            aria-label="Water cycle flux bars"
          >
            {bars.map((b, idx) => {
              const y = 12 + idx * 26;
              const bw = (b.val / maxBar) * 390;
              return (
                <g key={b.label}>
                  <text x="8" y={y + 13} className="fill-current text-xs font-mono">
                    {b.label}
                  </text>
                  <rect x="120" y={y} width={bw} height="16" rx="4" fill={b.color} />
                  <text x={128 + bw} y={y + 13} className="fill-current text-xs font-mono">
                    {b.val.toFixed(2)} mm/hr
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solar Heating</span>
              <span className="font-mono text-[var(--foreground)]">{solarPower}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              step={1}
              value={solarPower}
              onChange={(e) => setSolarPower(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Air Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{airTempC} °C</span>
            </div>
            <input
              type="range"
              min={-10}
              max={40}
              step={1}
              value={airTempC}
              onChange={(e) => setAirTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Relative Humidity</span>
              <span className="font-mono text-[var(--foreground)]">{humidityPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              step={1}
              value={humidityPct}
              onChange={(e) => setHumidityPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        airTempC <= 0 ? "Freezing Condensing Clouds (Snow Regime)" : "Solar-Driven Vapor Transport"
      }
      dynamicInsightBody={
        airTempC <= 0
          ? `At ${airTempC} °C, cloud droplets freeze into snow crystals before reaching the mountain slope, storing fresh water as snowpack.`
          : `At ${solarPower}% sunlight and ${airTempC} °C, ocean evaporation (${evapRate.toFixed(
              2,
            )} mm/hr) feeds clouds that condense and precipitate back over land.`
      }
      observationSummary={`Solar ${solarPower}%, ${airTempC}°C, ${humidityPct}% RH -> Evap ${evapRate.toFixed(
        2,
      )}, Precip ${precipRate.toFixed(2)} mm/hr`}
      onSaveObservation={onSaveObservation}
    />
  );
}
