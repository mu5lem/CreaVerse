import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BuoyancyDensitySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const FLUIDS = [
  { id: "oil", name: "Vegetable Oil", density: 0.92, color: "rgba(234, 179, 8, 0.38)" },
  { id: "water", name: "Fresh Water", density: 1.0, color: "rgba(14, 165, 233, 0.35)" },
  { id: "salt", name: "Dead Sea Brine", density: 1.24, color: "rgba(6, 182, 212, 0.42)" },
  { id: "mercury", name: "Liquid Mercury", density: 13.6, color: "rgba(148, 163, 184, 0.65)" },
];

export function BuoyancyDensitySim({ onSaveObservation }: BuoyancyDensitySimProps) {
  const topic = TOPIC_MAP["buoyancy-density"];
  const [fluidId, setFluidId] = useState("water");
  const [objDensity, setObjDensity] = useState(0.65); // g/cm3
  const [objVolumeL, setObjVolumeL] = useState(4.0); // Liters

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blockYRef = useRef(0.4);

  const fluid = useMemo(() => FLUIDS.find((f) => f.id === fluidId) ?? FLUIDS[1], [fluidId]);

  const g = 9.81;
  const massKg = objDensity * objVolumeL; // since 1 g/cm3 = 1 kg/L
  const weightN = massKg * g;
  const submergedFrac = Math.min(1, objDensity / fluid.density);
  const displacedVolL = objVolumeL * submergedFrac;
  const buoyantN = fluid.density * displacedVolL * g;
  const floats = objDensity <= fluid.density;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      // Target normalized Y for top of block inside beaker (waterline at 0.38)
      const targetTopY = floats ? 0.38 - (1 - submergedFrac) * 0.24 : 0.62;
      blockYRef.current += (targetTopY - blockYRef.current) * 0.1;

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

      // Tank geometry
      const tx = w * 0.22;
      const tw = w * 0.42;
      const topY = h * 0.14;
      const botY = h * 0.88;
      const waterLevelRise = (displacedVolL / 10) * 18;
      const waterY = h * 0.38 - waterLevelRise;

      // Fluid fill
      ctx.fillStyle = fluid.color;
      ctx.fillRect(tx, waterY, tw, botY - waterY);

      // Tank walls
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx, topY);
      ctx.lineTo(tx, botY);
      ctx.lineTo(tx + tw, botY);
      ctx.lineTo(tx + tw, topY);
      ctx.stroke();

      // Block
      const blockSize = 62 + (objVolumeL / 10) * 28;
      const bx = tx + tw / 2 - blockSize / 2;
      const by = blockYRef.current * h;

      ctx.fillStyle = objDensity > 2.5 ? "#64748B" : objDensity > 0.9 ? "#D97706" : "#B45309";
      ctx.fillRect(bx, by, blockSize, blockSize);
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, blockSize, blockSize);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`${massKg.toFixed(1)} kg`, bx + blockSize / 2, by + blockSize / 2 + 4);
      ctx.textAlign = "left";

      // Force Vectors on right side
      const vx = w * 0.76;
      const vy = h * 0.52;
      const maxVec = Math.max(weightN, buoyantN, 120);
      const downLen = (weightN / maxVec) * 75;
      const upLen = (buoyantN / maxVec) * 75;

      // Gravity downward
      ctx.strokeStyle = "#F43F5E";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx, vy + downLen);
      ctx.stroke();
      ctx.fillStyle = "#FB7185";
      ctx.fillText(`Fg = ${weightN.toFixed(1)} N`, vx + 10, vy + downLen);

      // Buoyancy upward
      ctx.strokeStyle = "#38BDF8";
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx, vy - upLen);
      ctx.stroke();
      ctx.fillStyle = "#38BDF8";
      ctx.fillText(`Fb = ${buoyantN.toFixed(1)} N`, vx + 10, vy - upLen + 6);

      // Center dot
      ctx.beginPath();
      ctx.arc(vx, vy, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#E2E8F0";
      ctx.fill();

      ctx.fillStyle = "#CBD5E1";
      ctx.font = '500 11px "DM Sans", sans-serif';
      ctx.fillText(`${fluid.name} (ρ = ${fluid.density} g/cm³)`, tx + 10, botY - 12);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [
    buoyantN,
    displacedVolL,
    floats,
    fluid,
    massKg,
    objDensity,
    objVolumeL,
    submergedFrac,
    weightN,
  ]);

  const maxForce = Math.max(150, weightN, buoyantN);
  const wBar = (weightN / maxForce) * 390;
  const bBar = (buoyantN / maxForce) * 390;

  const metrics: MetricSnapshot[] = [
    { label: "Buoyant Force", value: buoyantN.toFixed(1), unit: "N" },
    { label: "Object Weight", value: weightN.toFixed(1), unit: "N" },
    { label: "Submerged Volume", value: `${Math.round(submergedFrac * 100)}`, unit: "%" },
    { label: "Outcome", value: floats ? "Floats" : "Sinks", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setFluidId("water");
        setObjDensity(0.65);
        setObjVolumeL(4.0);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Upward Buoyancy vs. Downward Gravity
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Displaced: {displacedVolL.toFixed(2)} L
            </span>
          </div>
          <svg
            viewBox="0 0 600 84"
            className="w-full h-20 block"
            role="img"
            aria-label="Buoyancy vs gravity comparison"
          >
            <text x="8" y="28" className="fill-sky-600 dark:fill-sky-400 text-xs font-mono">
              Buoyancy F_B
            </text>
            <rect x="120" y="14" width={bBar} height="18" rx="4" fill="#0284C7" />
            <text x={128 + bBar} y="28" className="fill-current text-xs font-mono">
              {buoyantN.toFixed(1)} N
            </text>

            <text x="8" y="64" className="fill-rose-600 dark:fill-rose-400 text-xs font-mono">
              Weight F_g
            </text>
            <rect x="120" y="50" width={wBar} height="18" rx="4" fill="#DC2626" />
            <text x={128 + wBar} y="64" className="fill-current text-xs font-mono">
              {weightN.toFixed(1)} N
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Fluid Medium</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {FLUIDS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFluidId(f.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    fluidId === f.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Block Density</span>
              <span className="font-mono text-[var(--foreground)]">
                {objDensity.toFixed(2)} g/cm³
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={8.0}
              step={0.05}
              value={objDensity}
              onChange={(e) => setObjDensity(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Block Volume</span>
              <span className="font-mono text-[var(--foreground)]">{objVolumeL.toFixed(1)} L</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={objVolumeL}
              onChange={(e) => setObjVolumeL(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        floats ? "Floating Equilibrium (F_B = F_g)" : "Sinking Regime (F_g > F_B)"
      }
      dynamicInsightBody={
        floats
          ? `Because the block (${objDensity.toFixed(2)} g/cm³) is less dense than ${fluid.name} (${
              fluid.density
            } g/cm³), it floats with ${Math.round(submergedFrac * 100)}% submerged.`
          : `Even when 100% submerged, the ${displacedVolL.toFixed(1)} L of displaced ${
              fluid.name
            } weighs only ${buoyantN.toFixed(1)} N—less than the block’s ${weightN.toFixed(1)} N weight.`
      }
      observationSummary={`${fluid.name}, block ρ=${objDensity.toFixed(2)} g/cm³ -> ${
        floats ? `${Math.round(submergedFrac * 100)}% submerged` : "Sinks"
      }`}
      onSaveObservation={onSaveObservation}
    />
  );
}
