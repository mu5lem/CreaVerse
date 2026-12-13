import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HeatTransferSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const MATERIALS = [
  { id: "copper", name: "Copper Rod", k: 401, color: "#EA580C" },
  { id: "iron", name: "Iron Rod", k: 80, color: "#64748B" },
  { id: "glass", name: "Glass Rod", k: 1.1, color: "#38BDF8" },
];

export function HeatTransferSim({ onSaveObservation }: HeatTransferSimProps) {
  const topic = TOPIC_MAP["heat-transfer"];
  const [mode, setMode] = useState<"conduction" | "convection" | "radiation">("conduction");
  const [sourceTempC, setSourceTempC] = useState(450);
  const [materialId, setMaterialId] = useState("copper");
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const mat = useMemo(
    () => MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[0],
    [materialId],
  );
  const ambientC = 22;

  const heatRateW = useMemo(() => {
    const dt = sourceTempC - ambientC;
    if (mode === "conduction") return Number(((mat.k * 0.002 * dt) / 0.35).toFixed(1));
    if (mode === "convection") return Number((0.42 * dt).toFixed(1));
    const tK = sourceTempC + 273.15;
    const aK = ambientC + 273.15;
    return Number((5.67e-8 * 0.04 * (Math.pow(tK, 4) - Math.pow(aK, 4))).toFixed(1));
  }, [mat.k, mode, sourceTempC]);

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

      ctx.fillStyle = "#0B1120";
      ctx.fillRect(0, 0, w, h);

      const t = tRef.current;

      if (mode === "conduction") {
        // Heated metal/glass rod with vibrating atoms
        const rx = w * 0.14;
        const rw = w * 0.72;
        const ry = h * 0.38;
        const rh = 64;

        const grad = ctx.createLinearGradient(rx, 0, rx + rw, 0);
        const reach = mat.id === "copper" ? 0.9 : mat.id === "iron" ? 0.55 : 0.22;
        grad.addColorStop(0, "#EF4444");
        grad.addColorStop(reach, "#F59E0B");
        grad.addColorStop(1, "#334155");
        ctx.fillStyle = grad;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = "#94A3B8";
        ctx.strokeRect(rx, ry, rw, rh);

        const cols = 16;
        const rows = 3;
        for (let c = 0; c < cols; c++) {
          const frac = c / (cols - 1);
          const localHeat = Math.max(0, 1 - frac / Math.max(0.25, reach));
          const amp = (1 + localHeat * (sourceTempC / 120)) * 1.4;
          for (let r = 0; r < rows; r++) {
            const ax =
              rx + 18 + frac * (rw - 36) + Math.sin(t * (10 + localHeat * 14) + c * 1.3 + r) * amp;
            const ay = ry + 15 + r * 17 + Math.cos(t * (12 + localHeat * 14) + r * 2 + c) * amp;
            ctx.beginPath();
            ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = localHeat > 0.5 ? "#FEF08A" : "#CBD5E1";
            ctx.fill();
          }
        }
        ctx.fillStyle = "#F87171";
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillText(`Flame ${sourceTempC}°C`, rx - 10, ry + rh + 24);
      } else if (mode === "convection") {
        // Water tank with rising warm plume and sinking cool edges
        const bx = w * 0.2;
        const bw = w * 0.6;
        const by = h * 0.14;
        const bh = h * 0.7;
        ctx.fillStyle = "rgba(14, 165, 233, 0.22)";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = "#64748B";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        const speed = 0.4 + (sourceTempC / 600) * 1.3;
        for (let i = 0; i < 28; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const u = (t * speed * 0.35 + i * 0.09) % 1;
          const angle = u * Math.PI * 2;
          const px = bx + bw * 0.5 + side * (bw * 0.22) * (1 - Math.cos(angle)) * 0.85;
          const py = by + bh * 0.5 + Math.sin(angle) * (bh * 0.36);
          const isWarm = Math.abs(px - (bx + bw * 0.5)) < bw * 0.16;
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = isWarm ? "#F97316" : "#38BDF8";
          ctx.fill();
        }

        ctx.fillStyle = "#EF4444";
        ctx.fillRect(bx + bw * 0.35, by + bh + 4, bw * 0.3, 6);
        ctx.fillStyle = "#E2E8F0";
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillText("Warm Fluid Rises ↑   ·   Cool Fluid Sinks ↓", bx + 16, by + 22);
      } else {
        // Radiation: glowing emitter sending infrared wave packets across vacuum
        const sx = w * 0.22;
        const sy = h * 0.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 32, 0, Math.PI * 2);
        ctx.fillStyle = sourceTempC > 350 ? "#F97316" : "#DC2626";
        ctx.fill();

        for (let wave = 0; wave < 5; wave++) {
          const prog = (t * 0.8 + wave * 0.2) % 1;
          const wx = sx + 38 + prog * (w * 0.56);
          const wy = sy + (wave - 2) * 26;
          ctx.strokeStyle = `rgba(251, 146, 60, ${1 - prog * 0.7})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let dx = 0; dx < 46; dx += 3) {
            const yy = wy + Math.sin(dx * 0.32 - t * 12) * 7;
            if (dx === 0) ctx.moveTo(wx + dx, yy);
            else ctx.lineTo(wx + dx, yy);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#94A3B8";
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillText("Vacuum Gap (No Matter Required)", w * 0.38, 28);
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, mat.id, mode, sourceTempC]);

  // Temperature profile along distance (for secondary SVG)
  const profilePath = useMemo(() => {
    const pts: string[] = [];
    const kFactor =
      mode === "conduction"
        ? mat.id === "copper"
          ? 0.3
          : mat.id === "iron"
            ? 0.9
            : 2.6
        : mode === "convection"
          ? 0.45
          : 0.75;
    for (let x = 0; x <= 530; x += 15) {
      const d = x / 530;
      const tVal = ambientC + (sourceTempC - ambientC) * Math.exp(-d * kFactor);
      const py = 128 - ((tVal - ambientC) / 600) * 100;
      pts.push(`${x === 0 ? "M" : "L"} ${44 + x} ${py.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mat.id, mode, sourceTempC]);

  const metrics: MetricSnapshot[] = [
    { label: "Heat Transfer Rate", value: heatRateW.toFixed(1), unit: "W" },
    { label: "Source Temp", value: `${sourceTempC}`, unit: "°C" },
    { label: "ΔT Gradient", value: `${sourceTempC - ambientC}`, unit: "K" },
    {
      label: "Medium Needed?",
      value: mode === "radiation" ? "No (Vacuum OK)" : "Yes",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setMode("conduction");
        setSourceTempC(450);
        setMaterialId("copper");
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Temperature Profile Across Distance
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {mode === "conduction" ? `${mat.name} (k = ${mat.k} W/m·K)` : `Mode: ${mode}`}
            </span>
          </div>
          <svg
            viewBox="0 0 600 144"
            className="w-full h-32 block"
            role="img"
            aria-label="Temperature decay over distance"
          >
            <line x1="44" y1="22" x2="44" y2="128" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="128" x2="574" y2="128" stroke="currentColor" strokeOpacity="0.4" />
            <path d={profilePath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <text x="44" y="140" className="fill-slate-400 text-[10px] font-mono">
              Heat Source (0 cm)
            </text>
            <text x="574" y="140" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Far End (35 cm)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Transfer Mechanism
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["conduction", "convection", "radiation"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    mode === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {mode === "conduction" && (
            <div>
              <div className="text-xs font-medium text-[var(--foreground)] mb-2">Rod Material</div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMaterialId(m.id)}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      materialId === m.id
                        ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                        : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {m.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Heat Source Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{sourceTempC} °C</span>
            </div>
            <input
              type="range"
              min={100}
              max={600}
              step={10}
              value={sourceTempC}
              onChange={(e) => setSourceTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Heat Flow via ${mode.charAt(0).toUpperCase() + mode.slice(1)}`}
      dynamicInsightBody={
        mode === "conduction"
          ? `${mat.name} has thermal conductivity k = ${mat.k} W/m·K, transferring ${heatRateW.toFixed(
              1,
            )} W via direct particle collisions.`
          : mode === "convection"
            ? `Heated fluid expands, becomes less dense, and rises in buoyant currents while cooler fluid sinks to replace it.`
            : `Infrared photons carry ${heatRateW.toFixed(
                1,
              )} W across empty space, scaling steeply with the fourth power of absolute temperature (T⁴).`
      }
      observationSummary={`${mode} (${sourceTempC}°C) -> Heat Rate ${heatRateW.toFixed(1)} W`}
      onSaveObservation={onSaveObservation}
    />
  );
}
