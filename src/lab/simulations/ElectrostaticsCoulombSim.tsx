import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ElectrostaticsCoulombSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ElectrostaticsCoulombSim({ onSaveObservation }: ElectrostaticsCoulombSimProps) {
  const topic = TOPIC_MAP["electrostatics-coulomb"];
  const [q1MicroC, setQ1MicroC] = useState(4);
  const [q2MicroC, setQ2MicroC] = useState(-3);
  const [distanceM, setDistanceM] = useState(0.5);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const forceN = useMemo(() => {
    const k = 8.99e9;
    const f = (k * Math.abs(q1MicroC * 1e-6 * q2MicroC * 1e-6)) / (distanceM * distanceM);
    return Number(f.toFixed(3));
  }, [distanceM, q1MicroC, q2MicroC]);

  const isAttractive = q1MicroC * q2MicroC < 0;
  const isNeutral = q1MicroC === 0 || q2MicroC === 0;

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
    ctx.fillStyle = "#090F1D";
    ctx.fillRect(0, 0, w, h);

    const cy = h * 0.52;
    const halfGap = 34 + ((distanceM - 0.2) / 1.3) * (w * 0.28);
    const x1 = w * 0.5 - halfGap;
    const x2 = w * 0.5 + halfGap;

    // Electric field vector grid
    const cols = 22;
    const rows = 11;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = 28 + (c / (cols - 1)) * (w - 56);
        const py = 28 + (r / (rows - 1)) * (h - 56);
        if (Math.hypot(px - x1, py - cy) < 28 || Math.hypot(px - x2, py - cy) < 28) continue;

        let ex = 0;
        let ey = 0;
        const charges = [
          { x: x1, y: cy, q: q1MicroC },
          { x: x2, y: cy, q: q2MicroC },
        ];
        charges.forEach((ch) => {
          const dx = px - ch.x;
          const dy = py - ch.y;
          const d2 = dx * dx + dy * dy + 220;
          const d = Math.sqrt(d2);
          const mag = ch.q / d2;
          ex += (dx / d) * mag;
          ey += (dy / d) * mag;
        });

        const len = Math.hypot(ex, ey);
        if (len < 1e-6) continue;
        const ux = ex / len;
        const uy = ey / len;
        const alpha = Math.min(0.9, 0.2 + Math.sqrt(len * 4500));

        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px - ux * 6, py - uy * 6);
        ctx.lineTo(px + ux * 6, py + uy * 6);
        ctx.stroke();

        ctx.fillStyle = `rgba(245, 158, 11, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px + ux * 6, py + uy * 6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Distance ruler line
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.beginPath();
    ctx.moveTo(x1, cy + 44);
    ctx.lineTo(x2, cy + 44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText(`r = ${distanceM.toFixed(2)} m`, (x1 + x2) / 2, cy + 60);

    // Force arrows on charges
    if (!isNeutral) {
      const fLen = Math.min(54, 16 + Math.sqrt(forceN) * 18);
      const dir1 = isAttractive ? 1 : -1;
      const dir2 = isAttractive ? -1 : 1;

      const drawForceArrow = (sx: number, dir: number) => {
        const ex = sx + dir * fLen;
        ctx.strokeStyle = "#F97316";
        ctx.fillStyle = "#F97316";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(sx, cy);
        ctx.lineTo(ex, cy);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex, cy);
        ctx.lineTo(ex - dir * 8, cy - 5);
        ctx.lineTo(ex - dir * 8, cy + 5);
        ctx.closePath();
        ctx.fill();
      };
      drawForceArrow(x1, dir1);
      drawForceArrow(x2, dir2);
    }

    const drawCharge = (x: number, q: number, label: string) => {
      const radius = 16 + Math.abs(q) * 1.4;
      const fill = q > 0 ? "#EF4444" : q < 0 ? "#3B82F6" : "#64748B";
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`${q > 0 ? "+" : ""}${q} μC`, x, cy + 4);
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(label, x, cy - radius - 10);
    };

    drawCharge(x1, q1MicroC, "q₁");
    drawCharge(x2, q2MicroC, "q₂");

    ctx.textAlign = "left";
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(
      isNeutral
        ? "Zero Charge on q₁ or q₂: No Electrostatic Force"
        : isAttractive
          ? "Opposite Signs: Attractive Force Along Line Joining Charges"
          : "Like Signs: Repulsive Inverse-Square Force",
      18,
      24,
    );
    ctx.restore();
  }, [distanceM, forceN, isAttractive, isNeutral, q1MicroC, q2MicroC]);

  const invSquareCurve = useMemo(() => {
    const pts: string[] = [];
    const maxF = (8.99e9 * Math.abs(q1MicroC * 1e-6 * q2MicroC * 1e-6)) / 0.04;
    const normMax = Math.max(0.5, maxF);
    for (let r = 0.2; r <= 1.5; r += 0.04) {
      const f = (8.99e9 * Math.abs(q1MicroC * 1e-6 * q2MicroC * 1e-6)) / (r * r);
      const x = 44 + ((r - 0.2) / 1.3) * 530;
      const y = 132 - Math.min(1, f / normMax) * 106;
      pts.push(`${r === 0.2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { path: pts.join(" "), normMax };
  }, [q1MicroC, q2MicroC]);

  const metrics: MetricSnapshot[] = [
    { label: "Electrostatic Force", value: forceN.toFixed(3), unit: "N" },
    {
      label: "Interaction",
      value: isNeutral ? "None" : isAttractive ? "Attractive" : "Repulsive",
      unit: undefined,
    },
    { label: "Product |q₁q₂|", value: Math.abs(q1MicroC * q2MicroC).toFixed(0), unit: "μC²" },
    { label: "Separation (r)", value: distanceM.toFixed(2), unit: "m" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setQ1MicroC(4);
        setQ2MicroC(-3);
        setDistanceM(0.5);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Coulomb Inverse-Square Curve F(r) = k|q₁q₂| / r²
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              F = {forceN.toFixed(3)} N
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Inverse square force curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={invSquareCurve.path} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={44 + ((distanceM - 0.2) / 1.3) * 530}
              cy={132 - Math.min(1, forceN / invSquareCurve.normMax) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.20 m
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              1.50 m
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Charge q₁</span>
              <span className="font-mono text-[var(--foreground)]">
                {q1MicroC > 0 ? "+" : ""}
                {q1MicroC} μC
              </span>
            </div>
            <input
              type="range"
              min={-8}
              max={8}
              step={1}
              value={q1MicroC}
              onChange={(e) => setQ1MicroC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Charge q₂</span>
              <span className="font-mono text-[var(--foreground)]">
                {q2MicroC > 0 ? "+" : ""}
                {q2MicroC} μC
              </span>
            </div>
            <input
              type="range"
              min={-8}
              max={8}
              step={1}
              value={q2MicroC}
              onChange={(e) => setQ2MicroC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Distance (r)</span>
              <span className="font-mono text-[var(--foreground)]">{distanceM.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.5}
              step={0.05}
              value={distanceM}
              onChange={(e) => setDistanceM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        isNeutral
          ? "No Net Interaction"
          : isAttractive
            ? "Equal & Opposite Attraction"
            : "Equal & Opposite Repulsion"
      }
      dynamicInsightBody={
        isNeutral
          ? "Both charges must be nonzero to exert Coulomb forces; the nonzero charge still produces a radial electric field."
          : `Both charges experience identical ${forceN.toFixed(3)} N force magnitude regardless of differing charge sizes. Halving r multiplies F by 4×.`
      }
      observationSummary={`q1=${q1MicroC}uC, q2=${q2MicroC}uC, r=${distanceM}m -> F=${forceN.toFixed(3)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
