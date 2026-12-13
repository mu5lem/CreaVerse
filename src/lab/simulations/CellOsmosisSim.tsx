import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CellOsmosisSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CellOsmosisSim({ onSaveObservation }: CellOsmosisSimProps) {
  const topic = TOPIC_MAP["cell-osmosis"];
  const [cellType, setCellType] = useState<"animal" | "plant">("animal");
  const [extSolutePct, setExtSolutePct] = useState(0.9); // % NaCl (internal = 0.9%)
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const intSolutePct = 0.9;
  const tonicity = useMemo(() => {
    if (extSolutePct < 0.75) return "Hypotonic (Water Enters)";
    if (extSolutePct > 1.05) return "Hypertonic (Water Exits)";
    return "Isotonic (Equilibrium)";
  }, [extSolutePct]);

  const relVolume = useMemo(() => {
    const diff = intSolutePct - extSolutePct; // + = swells, - = shrinks
    if (cellType === "plant") {
      return Math.max(0.74, Math.min(1.12, 1 + diff * 0.14));
    }
    return Math.max(0.58, Math.min(1.42, 1 + diff * 0.42));
  }, [cellType, extSolutePct]);

  const netWaterFlux = useMemo(
    () => Number(((intSolutePct - extSolutePct) * 2.4).toFixed(2)),
    [extSolutePct],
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

      ctx.fillStyle = "#0B1324";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.52;

      // External solute salt dots
      const saltCount = Math.round(extSolutePct * 24);
      ctx.fillStyle = "#F59E0B";
      for (let i = 0; i < saltCount; i++) {
        const ang = i * 2.399 + tRef.current * 0.18;
        const rad = 112 + (i % 7) * 18;
        const sx = cx + Math.cos(ang) * rad * 1.45;
        const sy = cy + Math.sin(ang) * rad * 0.82;
        if (sx > 14 && sx < w - 14 && sy > 14 && sy < h - 14) {
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rigid outer cell wall for plant cell
      if (cellType === "plant") {
        ctx.strokeStyle = "#15803D";
        ctx.lineWidth = 6;
        ctx.strokeRect(cx - 86, cy - 68, 172, 136);
      }

      // Flexible plasma membrane
      const r = 68 * relVolume;
      ctx.beginPath();
      if (cellType === "plant") {
        const rw = 78 * relVolume;
        const rh = 60 * relVolume;
        ctx.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, 16);
      } else {
        // Crenated spiky look if hypertonic
        if (extSolutePct > 1.35) {
          for (let a = 0; a <= 40; a++) {
            const th = (a / 40) * Math.PI * 2;
            const wave = r + Math.sin(th * 12) * 5;
            const px = cx + Math.cos(th) * wave;
            const py = cy + Math.sin(th) * wave;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        } else {
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle =
        extSolutePct < 0.35 && cellType === "animal"
          ? "rgba(244, 63, 94, 0.38)"
          : "rgba(14, 165, 233, 0.34)";
      ctx.fill();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Central Vacuole / Nucleus
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * Math.max(0.65, relVolume * 0.9), 0, Math.PI * 2);
      ctx.fillStyle =
        cellType === "plant" ? "rgba(56, 189, 248, 0.45)" : "rgba(139, 92, 246, 0.55)";
      ctx.fill();

      // Animated water arrows across membrane
      if (Math.abs(netWaterFlux) > 0.15) {
        const dir = netWaterFlux > 0 ? -1 : 1; // -1 = inward, +1 = outward
        for (let k = 0; k < 4; k++) {
          const ang = k * (Math.PI / 2) + Math.PI / 4;
          const prog = (tRef.current * 0.9) % 1;
          const dist = r + (dir < 0 ? (1 - prog) * 38 - 18 : prog * 38 - 16);
          const wx = cx + Math.cos(ang) * dist;
          const wy = cy + Math.sin(ang) * dist;
          ctx.beginPath();
          ctx.arc(wx, wy, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#BAE6FD";
          ctx.fill();
        }
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Internal: 0.9% NaCl  ·  External: ${extSolutePct.toFixed(1)}% NaCl`, 18, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cellType, extSolutePct, isPlaying, netWaterFlux, relVolume]);

  const metrics: MetricSnapshot[] = [
    { label: "Solution Type", value: tonicity.split(" ")[0], unit: undefined },
    { label: "Cell Volume", value: `${Math.round(relVolume * 100)}`, unit: "%" },
    {
      label: "Net Water Flow",
      value: `${netWaterFlux > 0 ? "+" : ""}${netWaterFlux.toFixed(2)}`,
      unit: "μL/s",
    },
    {
      label: "Cell Condition",
      value:
        cellType === "plant"
          ? extSolutePct < 0.75
            ? "Turgid"
            : extSolutePct > 1.25
              ? "Plasmolyzed"
              : "Flaccid"
          : extSolutePct < 0.3
            ? "Lysis Risk"
            : extSolutePct > 1.25
              ? "Crenated"
              : "Healthy",
      unit: undefined,
    },
  ];

  // Osmotic volume curve vs external solute %
  const volCurve = useMemo(() => {
    const pts: string[] = [];
    for (let s = 0; s <= 2.4; s += 0.1) {
      const diff = 0.9 - s;
      const v =
        cellType === "plant"
          ? Math.max(0.74, Math.min(1.12, 1 + diff * 0.14))
          : Math.max(0.58, Math.min(1.42, 1 + diff * 0.42));
      const x = 44 + (s / 2.4) * 530;
      const y = 132 - ((v - 0.5) / 1.0) * 102;
      pts.push(`${s === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [cellType]);

  const curX = 44 + (extSolutePct / 2.4) * 530;
  const curY = 132 - ((relVolume - 0.5) / 1.0) * 102;

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setCellType("animal");
        setExtSolutePct(0.9);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Cell Volume vs. External Salt Concentration
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{tonicity}</span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Osmotic volume curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={volCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0.0% Pure Water
            </text>
            <text
              x="242"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              0.9% Isotonic
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              2.4% Brine
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Cell Type</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["animal", "plant"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCellType(t)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    cellType === t
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {t} Cell
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">External Salt (NaCl %)</span>
              <span className="font-mono text-[var(--foreground)]">{extSolutePct.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={0.0}
              max={2.4}
              step={0.1}
              value={extSolutePct}
              onChange={(e) => setExtSolutePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={tonicity}
      dynamicInsightBody={
        extSolutePct < 0.75
          ? `Water concentration is higher outside than inside, so water rushes inward across the membrane. ${
              cellType === "plant"
                ? "The rigid plant cell wall resists bursting and builds turgor pressure."
                : "Without a rigid wall, an animal cell swells and can burst (lysis)."
            }`
          : extSolutePct > 1.05
            ? `Higher external solute draws water out of the cell by osmosis, shrinking the membrane inward.`
            : `Internal and external solute concentrations match at 0.9%, so water crosses inward and outward at equal rates.`
      }
      observationSummary={`${cellType} cell in ${extSolutePct.toFixed(1)}% NaCl -> ${tonicity.split(" ")[0]} (${Math.round(
        relVolume * 100,
      )}% vol)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
