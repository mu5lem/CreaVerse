import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MagneticFieldsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MagneticFieldsSim({ onSaveObservation }: MagneticFieldsSimProps) {
  const topic = TOPIC_MAP["magnetic-fields"];
  const [rightPolarity, setRightPolarity] = useState<"attract" | "repel">("attract");
  const [separationCm, setSeparationCm] = useState(6.0);
  const [magnetStrength, setMagnetStrength] = useState(1.0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Relative dipole force ~ strength^2 / r^4 (scaled cleanly to Newtons)
  const forceN = useMemo(() => {
    const f = (magnetStrength * magnetStrength * 850) / Math.pow(separationCm, 3);
    return Number(f.toFixed(2));
  }, [magnetStrength, separationCm]);

  const fieldMidMt = useMemo(() => {
    const rHalf = separationCm / 2;
    const b1 = (magnetStrength * 140) / Math.pow(rHalf, 3);
    const bNet = rightPolarity === "attract" ? 2 * b1 : 0;
    return Number(bNet.toFixed(1));
  }, [magnetStrength, rightPolarity, separationCm]);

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

    const cx = w * 0.5;
    const cy = h * 0.52;
    const halfGap = 18 + (separationCm / 12) * (w * 0.17);
    const magW = 86;
    const magH = 34;

    // Left magnet: S on left, N on right
    const leftMagX = cx - halfGap - magW;
    // Right magnet: attract = S on left, N on right; repel = N on left, S on right
    const rightMagX = cx + halfGap;

    // 4 magnetic poles as pseudo-monopoles for crisp iron-filing vector field visualization
    const poles = [
      { x: leftMagX + 12, y: cy, q: -1 },
      { x: leftMagX + magW - 12, y: cy, q: +1 },
      { x: rightMagX + 12, y: cy, q: rightPolarity === "attract" ? -1 : +1 },
      { x: rightMagX + magW - 12, y: cy, q: rightPolarity === "attract" ? +1 : -1 },
    ];

    // Grid of iron filings / compass needles
    const cols = 24;
    const rows = 12;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = 28 + (c / (cols - 1)) * (w - 56);
        const py = 26 + (r / (rows - 1)) * (h - 52);

        // Skip inside magnet bodies
        if (
          py > cy - magH / 2 - 4 &&
          py < cy + magH / 2 + 4 &&
          ((px > leftMagX - 4 && px < leftMagX + magW + 4) ||
            (px > rightMagX - 4 && px < rightMagX + magW + 4))
        ) {
          continue;
        }

        let bx = 0;
        let by = 0;
        poles.forEach((p) => {
          const dx = px - p.x;
          const dy = py - p.y;
          const dist2 = dx * dx + dy * dy + 160;
          const dist = Math.sqrt(dist2);
          const mag = (p.q * magnetStrength) / dist2;
          bx += (dx / dist) * mag;
          by += (dy / dist) * mag;
        });

        const len = Math.hypot(bx, by);
        if (len < 1e-6) continue;
        const ux = bx / len;
        const uy = by / len;
        const intensity = Math.min(1, Math.sqrt(len * 4500));

        ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + intensity * 0.7})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px - ux * 7, py - uy * 7);
        ctx.lineTo(px + ux * 7, py + uy * 7);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px + ux * 6, py + uy * 6, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.35 + intensity * 0.65})`;
        ctx.fill();
      }
    }

    const drawMagnet = (x: number, leftPole: "N" | "S", rightPole: "N" | "S") => {
      ctx.fillStyle = leftPole === "N" ? "#DC2626" : "#0284C7";
      ctx.fillRect(x, cy - magH / 2, magW / 2, magH);
      ctx.fillStyle = rightPole === "N" ? "#DC2626" : "#0284C7";
      ctx.fillRect(x + magW / 2, cy - magH / 2, magW / 2, magH);
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, cy - magH / 2, magW, magH);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(leftPole, x + magW * 0.25, cy + 5);
      ctx.fillText(rightPole, x + magW * 0.75, cy + 5);
    };

    drawMagnet(leftMagX, "S", "N");
    drawMagnet(
      rightMagX,
      rightPolarity === "attract" ? "S" : "N",
      rightPolarity === "attract" ? "N" : "S",
    );

    ctx.textAlign = "left";
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(
      rightPolarity === "attract"
        ? "Opposite Poles (N ↔ S): Field Bridges & Attracts"
        : "Like Poles (N ↔ N): Field Deflects & Repels",
      20,
      24,
    );

    ctx.restore();
  }, [magnetStrength, rightPolarity, separationCm]);

  const forceCurve = useMemo(() => {
    const pts: string[] = [];
    for (let r = 2; r <= 12; r += 0.4) {
      const f = (magnetStrength * magnetStrength * 850) / Math.pow(r, 3);
      const x = 44 + ((r - 2) / 10) * 530;
      const y = 132 - Math.min(1, f / 120) * 106;
      pts.push(`${r === 2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [magnetStrength]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Interaction",
      value: rightPolarity === "attract" ? "Attraction" : "Repulsion",
      unit: undefined,
    },
    { label: "Magnetic Force", value: forceN.toFixed(2), unit: "N" },
    { label: "Midpoint Field", value: fieldMidMt.toFixed(1), unit: "mT" },
    { label: "Gap Distance", value: separationCm.toFixed(1), unit: "cm" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRightPolarity("attract");
        setSeparationCm(6.0);
        setMagnetStrength(1.0);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Dipole Force Magnitude vs. Pole Separation Distance
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              F ≈ {forceN.toFixed(2)} N
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Magnetic force decay curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={forceCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={44 + ((separationCm - 2) / 10) * 530}
              cy={132 - Math.min(1, forceN / 120) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              2.0 cm (Close)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              12.0 cm (Far)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Facing Poles</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["attract", "repel"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRightPolarity(m)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    rightPolarity === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m === "attract" ? "N ↔ S (Attract)" : "N ↔ N (Repel)"}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Separation Distance</span>
              <span className="font-mono text-[var(--foreground)]">
                {separationCm.toFixed(1)} cm
              </span>
            </div>
            <input
              type="range"
              min={2.0}
              max={12.0}
              step={0.5}
              value={separationCm}
              onChange={(e) => setSeparationCm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Magnet Strength</span>
              <span className="font-mono text-[var(--foreground)]">
                {magnetStrength.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={magnetStrength}
              onChange={(e) => setMagnetStrength(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        rightPolarity === "attract" ? "Attractive Field Bridge" : "Repulsive Null Zone"
      }
      dynamicInsightBody={
        rightPolarity === "attract"
          ? `Field lines leave the left North pole and flow directly into the right South pole, pulling the magnets together with ${forceN.toFixed(
              2,
            )} N across ${separationCm.toFixed(1)} cm.`
          : `Both North poles push field lines outward against each other, creating a dead-zone cancellation midpoint (0 mT) and ${forceN.toFixed(
              2,
            )} N repulsion.`
      }
      observationSummary={`${rightPolarity}, gap=${separationCm}cm, ${magnetStrength}× -> F=${forceN.toFixed(2)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
