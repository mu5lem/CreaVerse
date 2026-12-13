import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PlateTectonicsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PlateTectonicsSim({ onSaveObservation }: PlateTectonicsSimProps) {
  const topic = TOPIC_MAP["plate-tectonics"];
  const [boundary, setBoundary] = useState<"convergent" | "divergent" | "transform">("convergent");
  const [plateSpeed, setPlateSpeed] = useState(5.5); // cm/yr
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const quakeRisk = useMemo(() => {
    if (boundary === "convergent") return plateSpeed > 6 ? "High (Megathrust)" : "Moderate–High";
    if (boundary === "transform") return plateSpeed > 5 ? "High (Shallow Strike-Slip)" : "Moderate";
    return "Low–Moderate (Rift)";
  }, [boundary, plateSpeed]);

  const landform = useMemo(() => {
    if (boundary === "convergent") return "Ocean Trench & Volcanic Arc";
    if (boundary === "divergent") return "Mid-Ocean Rift Ridge";
    return "Linear Fault Valley";
  }, [boundary]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt * (plateSpeed / 5);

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

      // Background
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      const t = tRef.current;

      // Asthenosphere / Magma mantle layer
      const mantleGrad = ctx.createLinearGradient(0, h * 0.5, 0, h);
      mantleGrad.addColorStop(0, "#9A3412");
      mantleGrad.addColorStop(1, "#450A0A");
      ctx.fillStyle = mantleGrad;
      ctx.fillRect(0, h * 0.54, w, h * 0.46);

      // Mantle convection arrows
      ctx.strokeStyle = "rgba(251, 146, 60, 0.5)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const cx = i === 0 ? w * 0.27 : w * 0.73;
        const cy = h * 0.77;
        ctx.beginPath();
        ctx.ellipse(cx, cy, w * 0.16, h * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (boundary === "convergent") {
        // Ocean water on left
        ctx.fillStyle = "rgba(14, 165, 233, 0.36)";
        ctx.fillRect(0, h * 0.34, w * 0.48, h * 0.22);

        // Subducting oceanic crust dipping down right
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.moveTo(0, h * 0.44);
        ctx.lineTo(w * 0.42, h * 0.48);
        ctx.lineTo(w * 0.65, h * 0.88);
        ctx.lineTo(w * 0.56, h * 0.92);
        ctx.lineTo(w * 0.36, h * 0.54);
        ctx.lineTo(0, h * 0.54);
        ctx.closePath();
        ctx.fill();

        // Overriding continental plate + mountain/volcano
        ctx.fillStyle = "#64748B";
        ctx.beginPath();
        ctx.moveTo(w * 0.43, h * 0.46);
        ctx.lineTo(w * 0.6, h * 0.38);
        ctx.lineTo(w * 0.65, h * 0.24);
        ctx.lineTo(w * 0.71, h * 0.38);
        ctx.lineTo(w, h * 0.38);
        ctx.lineTo(w, h * 0.56);
        ctx.lineTo(w * 0.43, h * 0.56);
        ctx.closePath();
        ctx.fill();

        // Rising magma plume from subducted slab
        const rise = (t * 40) % (h * 0.35);
        ctx.fillStyle = "#FB923C";
        ctx.beginPath();
        ctx.arc(w * 0.65, h * 0.72 - rise, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.65, h * 0.22 - ((t * 25) % 18), 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (boundary === "divergent") {
        const gap = 14 + Math.sin(t * 2) * 3;
        ctx.fillStyle = "rgba(14, 165, 233, 0.35)";
        ctx.fillRect(0, h * 0.32, w, h * 0.24);

        // Left & right separating plates
        ctx.fillStyle = "#475569";
        ctx.fillRect(0, h * 0.44, w * 0.5 - gap, h * 0.14);
        ctx.fillRect(w * 0.5 + gap, h * 0.44, w * 0.5 - gap, h * 0.14);

        // Rising magma forming new crust
        ctx.fillStyle = "#F97316";
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - gap - 10, h * 0.58);
        ctx.lineTo(w * 0.5, h * 0.4);
        ctx.lineTo(w * 0.5 + gap + 10, h * 0.58);
        ctx.closePath();
        ctx.fill();
      } else {
        // Transform top-down view
        const shift = ((t * 36) % 70) - 35;
        ctx.fillStyle = "#475569";
        ctx.fillRect(w * 0.08, h * 0.16, w * 0.4, h * 0.68);
        ctx.fillStyle = "#64748B";
        ctx.fillRect(w * 0.52, h * 0.16, w * 0.4, h * 0.68);

        // Offset marker river lines showing shear slip
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * 0.5 + shift * 0.5);
        ctx.lineTo(w * 0.48, h * 0.5 + shift * 0.5);
        ctx.moveTo(w * 0.52, h * 0.5 - shift * 0.5);
        ctx.lineTo(w * 0.92, h * 0.5 - shift * 0.5);
        ctx.stroke();

        // Fault line
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.14);
        ctx.lineTo(w * 0.5, h * 0.86);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = "#F8FAFC";
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.fillText(`${landform} (${plateSpeed.toFixed(1)} cm/yr)`, 16, 24);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [boundary, isPlaying, landform, plateSpeed]);

  // Crustal elevation cross-section profile
  const elevPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = 44 + (i / 40) * 530;
      const u = i / 40;
      let elev = 0;
      if (boundary === "convergent") {
        // Trench dip around u=0.42, volcano peak at u=0.65
        elev =
          -34 * Math.exp(-Math.pow((u - 0.42) / 0.06, 2)) +
          52 * Math.exp(-Math.pow((u - 0.65) / 0.08, 2));
      } else if (boundary === "divergent") {
        // Ridge flanks with central rift valley
        elev =
          26 * Math.exp(-Math.pow((u - 0.5) / 0.14, 2)) -
          22 * Math.exp(-Math.pow((u - 0.5) / 0.035, 2));
      } else {
        elev = 6 * Math.sin(u * 10) - 10 * Math.exp(-Math.pow((u - 0.5) / 0.04, 2));
      }
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${(82 - elev).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [boundary]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Boundary Type",
      value: boundary.charAt(0).toUpperCase() + boundary.slice(1),
      unit: undefined,
    },
    { label: "Relative Speed", value: plateSpeed.toFixed(1), unit: "cm/yr" },
    { label: "1 Myr Motion", value: `${Math.round((plateSpeed * 1e6) / 100000)}`, unit: "km" },
    { label: "Seismic Hazard", value: quakeRisk.split(" ")[0], unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBoundary("convergent");
        setPlateSpeed(5.5);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Topographic Elevation Cross-Section
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{landform}</span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Crustal elevation profile"
          >
            <line
              x1="44"
              y1="82"
              x2="574"
              y2="82"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeDasharray="3 3"
            />
            <path d={elevPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <text x="44" y="124" className="fill-slate-400 text-[10px] font-mono">
              Left Plate
            </text>
            <text x="574" y="124" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Right Plate
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Plate Boundary</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["convergent", "divergent", "transform"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBoundary(b)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    boundary === b
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Plate Drift Speed</span>
              <span className="font-mono text-[var(--foreground)]">
                {plateSpeed.toFixed(1)} cm/yr
              </span>
            </div>
            <input
              type="range"
              min={1.0}
              max={12.0}
              step={0.5}
              value={plateSpeed}
              onChange={(e) => setPlateSpeed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${landform} · ${quakeRisk}`}
      dynamicInsightBody={
        boundary === "convergent"
          ? `Dense oceanic crust dives under buoyant continental crust at ${plateSpeed.toFixed(
              1,
            )} cm/yr, carving a deep trench and melting rock into volcanic magma.`
          : boundary === "divergent"
            ? `Plates pull apart at ${plateSpeed.toFixed(
                1,
              )} cm/yr, letting mantle magma well upward to build new oceanic basalt crust.`
            : `Two plates grind horizontally past one another; locked friction builds stress until sudden slip releases seismic waves.`
      }
      observationSummary={`${boundary} boundary @ ${plateSpeed.toFixed(1)} cm/yr -> ${landform}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
