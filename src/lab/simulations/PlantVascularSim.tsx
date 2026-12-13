import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PlantVascularSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface FlowParticle {
  t: number;
  lane: "xylem" | "phloem";
  offset: number;
}

function calcPhotosynthesisRate(light: number, co2: number, moisture: number, tempC: number) {
  // Rectangular hyperbola Light * CO2 co-limitation with stomatal moisture & thermal envelope
  const lightTerm = light / (light + 220);
  const co2Term = Math.max(0, (co2 - 50) / (co2 + 190));
  const stomatalFactor = Math.min(1, Math.max(0.08, (moisture - 10) / 55));
  const tempFactor = Math.exp(-Math.pow((tempC - 26) / 14, 2));
  return Math.max(0, 34 * lightTerm * co2Term * stomatalFactor * tempFactor);
}

export function PlantVascularSim({ onSaveObservation }: PlantVascularSimProps) {
  const topic = TOPIC_MAP["plant-vascular"];

  const [light, setLight] = useState(550); // umol/m2/s
  const [co2, setCo2] = useState(420); // ppm
  const [moisture, setMoisture] = useState(72); // %
  const [tempC, setTempC] = useState(25); // C
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FlowParticle[]>([]);

  const photoRate = useMemo(
    () => calcPhotosynthesisRate(light, co2, moisture, tempC),
    [light, co2, moisture, tempC],
  );

  const transpirationRate = useMemo(() => {
    const stomatalOpen = Math.min(1, Math.max(0.08, (moisture - 10) / 55));
    const vpdDrive = Math.max(0.3, (tempC - 5) / 22);
    return 4.8 * stomatalOpen * vpdDrive * (0.4 + 0.6 * (light / 1000));
  }, [moisture, tempC, light]);

  const stomatalPct = useMemo(
    () => Math.round(Math.min(100, Math.max(8, ((moisture - 10) / 60) * 100))),
    [moisture],
  );

  useEffect(() => {
    const pts: FlowParticle[] = [];
    for (let i = 0; i < 24; i++) {
      pts.push({
        t: i / 24,
        lane: "xylem",
        offset: ((i * 7) % 11) - 5,
      });
    }
    for (let i = 0; i < 20; i++) {
      pts.push({
        t: i / 20,
        lane: "phloem",
        offset: ((i * 5) % 9) - 4,
      });
    }
    particlesRef.current = pts;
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

      const xylemSpeed = 0.08 + (transpirationRate / 8) * 0.34;
      const phloemSpeed = 0.05 + (photoRate / 30) * 0.32;

      if (isPlaying) {
        particlesRef.current.forEach((p) => {
          if (p.lane === "xylem") {
            p.t = (p.t + xylemSpeed * dt) % 1; // upward: 0 (roots) -> 1 (leaf)
          } else {
            p.t = (p.t + phloemSpeed * dt) % 1; // downward: 0 (leaf) -> 1 (roots/sink)
          }
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background zones: Sky/Leaf (top) -> Stem (middle) -> Soil (bottom)
      const leafBottom = h * 0.34;
      const soilTop = h * 0.8;

      // Sky gradient modulated by light intensity
      const lightNorm = light / 1000;
      ctx.fillStyle = lightNorm > 0.45 ? "#F0F9FF" : "#E2E8F0";
      ctx.fillRect(0, 0, w, leafBottom);

      ctx.fillStyle = "#FAF5EC";
      ctx.fillRect(0, leafBottom, w, soilTop - leafBottom);

      ctx.fillStyle = moisture > 30 ? "#443326" : "#6B5344";
      ctx.fillRect(0, soilTop, w, h - soilTop);

      // Sun / Light rays indicator top-left
      const sunX = 56;
      const sunY = 44;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 16 + lightNorm * 8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${0.22 + 0.72 * lightNorm})`;
      ctx.fill();

      // Leaf Mesophyll Canopy across top center
      const centerX = w * 0.5;
      ctx.beginPath();
      ctx.roundRect(centerX - 165, 18, 330, leafBottom - 24, 24);
      ctx.fillStyle = photoRate > 12 ? "#DCFCE7" : "#ECFCCB";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#15803D";
      ctx.stroke();

      // Stomata aperture on leaf edge
      const stomaGap = 3 + (stomatalPct / 100) * 11;
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.ellipse(centerX + 125, leafBottom - 8, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(centerX + 125 - stomaGap / 2, leafBottom - 10, stomaGap, 4);

      // Stem Outer Cylinder
      const stemLeft = centerX - 66;
      const stemRight = centerX + 66;
      ctx.fillStyle = "#ECFDF5";
      ctx.fillRect(stemLeft, leafBottom - 6, 132, soilTop - leafBottom + 10);
      ctx.strokeStyle = "#16A34A";
      ctx.lineWidth = 2;
      ctx.strokeRect(stemLeft, leafBottom - 6, 132, soilTop - leafBottom + 10);

      // Xylem Vessel (left side of stem: water UP)
      const xylemX = centerX - 28;
      ctx.fillStyle = "#E0F2FE";
      ctx.fillRect(xylemX - 18, leafBottom, 36, soilTop - leafBottom);
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(xylemX - 18, leafBottom, 36, soilTop - leafBottom);

      // Phloem Sieve Tube (right side of stem: sugar DOWN)
      const phloemX = centerX + 28;
      ctx.fillStyle = "#FEF3C7";
      ctx.fillRect(phloemX - 18, leafBottom, 36, soilTop - leafBottom);
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(phloemX - 18, leafBottom, 36, soilTop - leafBottom);

      // Sieve plates inside phloem
      for (let sy = leafBottom + 28; sy < soilTop - 16; sy += 34) {
        ctx.strokeStyle = "rgba(217, 119, 6, 0.45)";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(phloemX - 17, sy);
        ctx.lineTo(phloemX + 17, sy);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw moving Xylem (H2O) and Phloem (Sucrose) particles
      const travelTop = leafBottom - 10;
      const travelBottom = soilTop + 14;
      const span = travelBottom - travelTop;

      particlesRef.current.forEach((p) => {
        if (p.lane === "xylem") {
          const py = travelBottom - p.t * span;
          const px = xylemX + p.offset;
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = "#0284C7";
          ctx.fill();
        } else {
          const py = travelTop + p.t * span;
          const px = phloemX + p.offset;
          ctx.fillStyle = "#D97706";
          ctx.beginPath();
          ctx.moveTo(px, py - 4.5);
          ctx.lineTo(px + 4.5, py);
          ctx.lineTo(px, py + 4.5);
          ctx.lineTo(px - 4.5, py);
          ctx.closePath();
          ctx.fill();
        }
      });

      // Clear text annotations
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillStyle = "#14532D";
      ctx.textAlign = "center";
      ctx.fillText(`Leaf Source · Photosynthesis ${photoRate.toFixed(1)} μmol/m²/s`, centerX, 46);
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#0369A1";
      ctx.fillText("XYLEM ↑ H₂O", xylemX, soilTop - 10);
      ctx.fillStyle = "#B45309";
      ctx.fillText("PHLOEM ↓ Sugar", phloemX, soilTop - 10);

      ctx.fillStyle = "#F8FAFC";
      ctx.fillText(`Root Sink · Soil Moisture ${moisture}%`, centerX, soilTop + 26);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, light, moisture, photoRate, stomatalPct, transpirationRate]);

  // Light response curve SVG
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let l = 0; l <= 1000; l += 25) {
      const r = calcPhotosynthesisRate(l, co2, moisture, tempC);
      const x = 44 + (l / 1000) * 536;
      const y = 148 - (r / 32) * 118;
      pts.push(`${l === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [co2, moisture, tempC]);

  const opX = 44 + (light / 1000) * 536;
  const opY = 148 - (photoRate / 32) * 118;

  const metrics: MetricSnapshot[] = [
    { label: "Assimilation Rate", value: photoRate.toFixed(1), unit: "μmol/m²/s" },
    { label: "Transpiration Pull", value: transpirationRate.toFixed(2), unit: "mmol/m²/s" },
    { label: "Stomatal Aperture", value: `${stomatalPct}`, unit: "%" },
    {
      label: "Limiting Factor",
      value: moisture < 30 ? "Water" : light < 260 ? "Light" : co2 < 260 ? "CO₂" : "Optimal",
      unit: undefined,
    },
  ];

  const dynamicInsight =
    moisture < 30
      ? {
          title: "Drought Stomatal Closure",
          body: "Low soil moisture triggers abscisic acid signaling, narrowing leaf stomata. While this conserves xylem water, restricted CO₂ entry throttles sugar export through the phloem.",
        }
      : light < 250
        ? {
            title: "Light-Limited Photosynthesis",
            body: "Low photon flux limits ATP and NADPH generation in chloroplasts, slowing sucrose loading into the phloem sieve tubes.",
          }
        : {
            title: "Coupled Xylem–Phloem Mass Flow",
            body: "Evaporation at open stomata generates negative xylem tension pulling water upward, while leaf chloroplasts load sucrose into phloem to create osmotic pressure toward root sinks.",
          };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setLight(550);
        setCo2(420);
        setMoisture(72);
        setTempC(25);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[310px] sm:h-[340px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Photosynthetic Light-Response Curve (A vs. Irradiance)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              CO₂ = {co2} ppm · Moisture = {moisture}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 166"
            className="w-full h-40 block"
            role="img"
            aria-label="Photosynthetic light response curve"
          >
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
            <path d={`${curvePath} L 580 148 L 44 148 Z`} fill="rgba(22, 163, 74, 0.14)" />
            <path d={curvePath} fill="none" stroke="#16A34A" strokeWidth="2.4" />
            <circle cx={opX} cy={opY} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="162" className="fill-slate-400 text-[10px] font-mono">
              0 μmol
            </text>
            <text x="580" y="162" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              1000 μmol/m²/s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Sunlight Irradiance</span>
              <span className="font-mono text-[var(--foreground)]">{light} μmol/m²/s</span>
            </div>
            <input
              type="range"
              min={0}
              max={1000}
              step={20}
              value={light}
              onChange={(e) => setLight(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Atmospheric CO₂</span>
              <span className="font-mono text-[var(--foreground)]">{co2} ppm</span>
            </div>
            <input
              type="range"
              min={100}
              max={800}
              step={10}
              value={co2}
              onChange={(e) => setCo2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Soil Water Availability</span>
              <span className="font-mono text-[var(--foreground)]">{moisture}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={2}
              value={moisture}
              onChange={(e) => setMoisture(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Ambient Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={8}
              max={42}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`Light ${light} μmol, CO₂ ${co2} ppm, Moisture ${moisture}% -> Assimilation ${photoRate.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
