import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface FoodWebEnergySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function FoodWebEnergySim({ onSaveObservation }: FoodWebEnergySimProps) {
  const topic = TOPIC_MAP["food-web-energy"];
  const [producerKcal, setProducerKcal] = useState(10000);
  const [transferPct, setTransferPct] = useState(10);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const levels = useMemo(() => {
    const r = transferPct / 100;
    return [
      { name: "Producers (Plants)", energy: producerKcal, color: "#16A34A" },
      { name: "Primary Consumers", energy: producerKcal * r, color: "#0284C7" },
      { name: "Secondary Consumers", energy: producerKcal * r * r, color: "#D97706" },
      { name: "Apex Predators", energy: producerKcal * r * r * r, color: "#DC2626" },
    ];
  }, [producerKcal, transferPct]);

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

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.44;
      const tierH = 44;
      const gap = 10;
      const baseY = h * 0.84;

      // Draw 4 trophic pyramid blocks from bottom (Producers) to top (Apex)
      levels.forEach((lvl, idx) => {
        const y = baseY - (idx + 1) * tierH - idx * gap;
        const bw = w * (0.62 - idx * 0.14);
        const bx = cx - bw / 2;

        ctx.fillStyle = lvl.color;
        ctx.fillRect(bx, y, bw, tierH);
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx, y, bw, tierH);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = '600 11px "DM Sans", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(`${lvl.name}: ${Math.round(lvl.energy).toLocaleString()} kcal`, cx, y + 26);

        // Heat loss arrows radiating outward to the right
        if (idx < 3) {
          const loss = lvl.energy * (1 - transferPct / 100);
          const arrowOff = (tRef.current * 24) % 18;
          ctx.strokeStyle = "#FB923C";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx + bw + 8, y + tierH / 2);
          ctx.lineTo(bx + bw + 34 + arrowOff * 0.4, y + tierH / 2 - 8);
          ctx.stroke();

          ctx.fillStyle = "#FDBA74";
          ctx.font = '500 10px "IBM Plex Mono", monospace';
          ctx.textAlign = "left";
          ctx.fillText(
            `-${Math.round(loss).toLocaleString()} kcal heat`,
            bx + bw + 44,
            y + tierH / 2 - 4,
          );
        }
      });

      ctx.textAlign = "left";
      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, levels, transferPct]);

  const metrics: MetricSnapshot[] = [
    { label: "Producers", value: `${Math.round(levels[0].energy)}`, unit: "kcal" },
    { label: "Primary Cons.", value: `${Math.round(levels[1].energy)}`, unit: "kcal" },
    { label: "Secondary Cons.", value: `${Math.round(levels[2].energy)}`, unit: "kcal" },
    { label: "Apex Predators", value: `${levels[3].energy.toFixed(1)}`, unit: "kcal" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setProducerKcal(10000);
        setTransferPct(10);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Logarithmic Energy Retention Across Trophic Levels
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Heat Loss / Step: {100 - transferPct}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 112"
            className="w-full h-28 block"
            role="img"
            aria-label="Trophic energy decay chart"
          >
            {levels.map((l, idx) => {
              const y = 10 + idx * 25;
              const logW = Math.max(8, (Math.log10(Math.max(1, l.energy)) / 4.5) * 390);
              return (
                <g key={l.name}>
                  <text x="8" y={y + 13} className="fill-current text-[11px] font-mono">
                    Level {idx + 1}
                  </text>
                  <rect x="88" y={y} width={logW} height="16" rx="4" fill={l.color} />
                  <text x={96 + logW} y={y + 13} className="fill-current text-xs font-mono">
                    {l.energy >= 10 ? Math.round(l.energy).toLocaleString() : l.energy.toFixed(1)}{" "}
                    kcal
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
              <span className="font-medium text-[var(--foreground)]">Producer Energy Base</span>
              <span className="font-mono text-[var(--foreground)]">
                {producerKcal.toLocaleString()} kcal
              </span>
            </div>
            <input
              type="range"
              min={2000}
              max={25000}
              step={1000}
              value={producerKcal}
              onChange={(e) => setProducerKcal(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Trophic Transfer Efficiency
              </span>
              <span className="font-mono text-[var(--foreground)]">{transferPct}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={20}
              step={1}
              value={transferPct}
              onChange={(e) => setTransferPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${transferPct}% Passed Up · ${100 - transferPct}% Heat Loss`}
      dynamicInsightBody={`Out of ${producerKcal.toLocaleString()} kcal captured by producers, only ${levels[3].energy.toFixed(
        1,
      )} kcal reaches apex predators after three ${transferPct}% transfers.`}
      observationSummary={`Base ${producerKcal} kcal @ ${transferPct}% efficiency -> Apex ${levels[3].energy.toFixed(1)} kcal`}
      onSaveObservation={onSaveObservation}
    />
  );
}
