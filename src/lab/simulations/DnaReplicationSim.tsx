import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DnaReplicationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SEQUENCE = [
  "A",
  "T",
  "G",
  "C",
  "G",
  "A",
  "T",
  "C",
  "C",
  "G",
  "T",
  "A",
  "G",
  "C",
  "A",
  "T",
  "G",
  "G",
  "C",
  "A",
];
const COMPLEMENT: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const BASE_COLOR: Record<string, string> = {
  A: "#0284C7",
  T: "#D97706",
  G: "#059669",
  C: "#E11D48",
};

export function DnaReplicationSim({ onSaveObservation }: DnaReplicationSimProps) {
  const topic = TOPIC_MAP["dna-replication"];

  const [forkProgress, setForkProgress] = useState(0.55); // 0.1..0.9
  const [gcPercent, setGcPercent] = useState(55); // %
  const [tempC, setTempC] = useState(74); // C
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0.55);

  const meltingTemp = useMemo(() => 69.3 + 0.41 * gcPercent - 650 / 120, [gcPercent]);
  const denaturedFraction = useMemo(
    () => 1 / (1 + Math.exp(-(tempC - meltingTemp) / 2.8)),
    [tempC, meltingTemp],
  );

  useEffect(() => {
    progressRef.current = forkProgress;
  }, [forkProgress]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (isPlaying) {
        progressRef.current += dt * 0.09;
        if (progressRef.current > 0.88) progressRef.current = 0.22;
        setForkProgress(progressRef.current);
      }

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

      const prog = progressRef.current;
      const forkX = w * (1 - prog * 0.72 - 0.14); // helicase moves right -> left
      const midY = h * 0.5;
      const helixSpacing = (w - 80) / (SEQUENCE.length - 1);

      // Draw each base pair along the duplex / separated fork
      SEQUENCE.forEach((base, idx) => {
        const bx = 40 + idx * helixSpacing;
        const comp = COMPLEMENT[base];
        const isUnwound = bx > forkX;

        if (!isUnwound) {
          // Intact Double Helix (twisted ribbon look)
          const twist = Math.sin(idx * 0.75 + now * 0.001) * 28;
          const y1 = midY - twist;
          const y2 = midY + twist;

          // Hydrogen bonds (2 for A-T, 3 for G-C)
          ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
          ctx.lineWidth = base === "G" || base === "C" ? 2.2 : 1.3;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(bx, y1);
          ctx.lineTo(bx, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          drawBaseNode(ctx, bx, y1, base);
          drawBaseNode(ctx, bx, y2, comp);
        } else {
          // Separated Leading (top) & Lagging (bottom) template strands
          const spread = Math.min(64, (bx - forkX) * 0.42 + 16);
          const topY = midY - spread;
          const botY = midY + spread;

          drawBaseNode(ctx, bx, topY, base);
          drawBaseNode(ctx, bx, botY, comp);

          // Newly synthesized Leading strand (continuous behind fork)
          if (bx > forkX + 26) {
            drawBaseNode(ctx, bx, topY + 20, comp);
          }

          // Newly synthesized Lagging strand (Okazaki fragments with small gap)
          if (bx > forkX + 42 && idx % 5 !== 0) {
            drawBaseNode(ctx, bx, botY - 20, base);
          }
        }
      });

      // Helicase enzyme wedge at forkX
      ctx.beginPath();
      ctx.moveTo(forkX - 18, midY);
      ctx.lineTo(forkX + 18, midY - 24);
      ctx.lineTo(forkX + 18, midY + 24);
      ctx.closePath();
      ctx.fillStyle = "#F59E0B";
      ctx.fill();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#0F172A";
      ctx.textAlign = "center";
      ctx.fillText("HEL", forkX + 6, midY + 3.5);
      ctx.textAlign = "left";

      // Strand annotations
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText(
        "Parent 3′→5′ / Leading Strand (Continuous 5′→3′)",
        Math.max(20, forkX + 24),
        26,
      );
      ctx.fillText("Lagging Strand (Okazaki Fragments 5′→3′)", Math.max(20, forkX + 24), h - 18);

      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#94A3B8";
      ctx.fillText("A-T: 2 H-bonds  |  G-C: 3 H-bonds", 18, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  // Melting curve SVG
  const meltPath = useMemo(() => {
    const pts: string[] = [];
    for (let t = 50; t <= 100; t += 1) {
      const f = 1 / (1 + Math.exp(-(t - meltingTemp) / 2.8));
      const x = 44 + ((t - 50) / 50) * 536;
      const y = 144 - f * 114;
      pts.push(`${t === 50 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [meltingTemp]);

  const opX = 44 + ((tempC - 50) / 50) * 536;
  const opY = 144 - denaturedFraction * 114;

  const metrics: MetricSnapshot[] = [
    { label: "Melting Temp (Tₘ)", value: meltingTemp.toFixed(1), unit: "°C" },
    { label: "Denatured ssDNA", value: `${Math.round(denaturedFraction * 100)}`, unit: "%" },
    { label: "GC Content", value: `${gcPercent}`, unit: "%" },
    { label: "Fork Unwound", value: `${Math.round(forkProgress * 100)}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setForkProgress(0.55);
        setGcPercent(55);
        setTempC(74);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Thermal Denaturation (DNA Melting Curve vs. Temperature)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Tₘ = {meltingTemp.toFixed(1)} °C (50% Melted)
            </span>
          </div>
          <svg
            viewBox="0 0 600 162"
            className="w-full h-40 block"
            role="img"
            aria-label="DNA thermal melting curve"
          >
            <line
              x1="44"
              y1="22"
              x2="44"
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="144"
              x2="580"
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="87"
              x2="580"
              y2="87"
              stroke="#CBD5E1"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <path d={meltPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={opX} cy={opY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="158" className="fill-slate-400 text-[10px] font-mono">
              50 °C
            </text>
            <text
              x="312"
              y="158"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              75 °C
            </text>
            <text x="580" y="158" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100 °C
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">GC Base-Pair Content</span>
              <span className="font-mono text-[var(--foreground)]">{gcPercent}% GC</span>
            </div>
            <input
              type="range"
              min={20}
              max={85}
              step={1}
              value={gcPercent}
              onChange={(e) => setGcPercent(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Solution Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Helix Stability · Tₘ = ${meltingTemp.toFixed(1)} °C`}
      dynamicInsightBody={`At ${gcPercent}% GC content, triple hydrogen bonds stabilize the duplex up to ${meltingTemp.toFixed(
        1,
      )} °C. Inside cells, helicase catalyzes this strand separation enzymatically at 37 °C so leading and lagging polymerases can copy both templates.`}
      observationSummary={`GC = ${gcPercent}%, T = ${tempC} °C -> Tₘ = ${meltingTemp.toFixed(1)} °C (${Math.round(
        denaturedFraction * 100,
      )}% melted)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

function drawBaseNode(ctx: CanvasRenderingContext2D, x: number, y: number, base: string) {
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = BASE_COLOR[base] ?? "#64748B";
  ctx.fill();
  ctx.font = '700 9px "IBM Plex Mono", monospace';
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.fillText(base, x, y + 3.2);
  ctx.textAlign = "left";
}
