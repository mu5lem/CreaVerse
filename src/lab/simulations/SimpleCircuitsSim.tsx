import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SimpleCircuitsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SimpleCircuitsSim({ onSaveObservation }: SimpleCircuitsSimProps) {
  const topic = TOPIC_MAP["simple-circuits"];
  const [topology, setTopology] = useState<"series" | "parallel">("series");
  const [voltageV, setVoltageV] = useState(9);
  const [bulbCount, setBulbCount] = useState(2);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offsetRef = useRef(0);

  const bulbR = 6; // Ohms per bulb
  const totalR = useMemo(
    () => (topology === "series" ? bulbCount * bulbR : bulbR / bulbCount),
    [bulbCount, topology],
  );
  const totalCurrent = useMemo(() => voltageV / totalR, [totalR, voltageV]);
  const perBulbVoltage = useMemo(
    () => (topology === "series" ? voltageV / bulbCount : voltageV),
    [bulbCount, topology, voltageV],
  );
  const perBulbWatts = useMemo(() => (perBulbVoltage * perBulbVoltage) / bulbR, [perBulbVoltage]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        offsetRef.current = (offsetRef.current + dt * totalCurrent * 24) % 40;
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

      const leftX = w * 0.16;
      const rightX = w * 0.84;
      const topY = h * 0.24;
      const botY = h * 0.78;
      const midY = (topY + botY) / 2;

      // Wire frame
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 3;
      if (topology === "series") {
        ctx.strokeRect(leftX, topY, rightX - leftX, botY - topY);
      } else {
        // Battery loop + parallel rungs
        ctx.beginPath();
        ctx.moveTo(leftX, topY);
        ctx.lineTo(leftX, botY);
        ctx.lineTo(rightX, botY);
        ctx.moveTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.stroke();

        for (let i = 0; i < bulbCount; i++) {
          const bx = leftX + ((i + 1) / (bulbCount + 0.3)) * (rightX - leftX);
          ctx.beginPath();
          ctx.moveTo(bx, topY);
          ctx.lineTo(bx, botY);
          ctx.stroke();
        }
      }

      // Animated electron pulses along top & bottom wire
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 15]);
      ctx.lineDashOffset = -offsetRef.current;
      ctx.beginPath();
      ctx.moveTo(leftX, topY);
      ctx.lineTo(rightX, topY);
      ctx.lineTo(rightX, botY);
      ctx.lineTo(leftX, botY);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Battery on left wire
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(leftX - 14, midY - 18, 28, 36);
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(leftX - 14, midY - 6);
      ctx.lineTo(leftX + 14, midY - 6);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(leftX - 8, midY + 7);
      ctx.lineTo(leftX + 8, midY + 7);
      ctx.stroke();

      ctx.fillStyle = "#FCD34D";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`${voltageV} V`, leftX - 44, midY + 4);

      // Draw Light Bulbs
      const glowAlpha = Math.min(0.95, Math.sqrt(perBulbWatts / 24));
      for (let i = 0; i < bulbCount; i++) {
        const bx =
          topology === "series"
            ? leftX + ((i + 1) / (bulbCount + 1)) * (rightX - leftX)
            : leftX + ((i + 1) / (bulbCount + 0.3)) * (rightX - leftX);
        const by = topology === "series" ? topY : midY;

        if (glowAlpha > 0.05) {
          ctx.beginPath();
          ctx.arc(bx, by, 26 + glowAlpha * 14, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(250, 204, 21, ${glowAlpha * 0.42})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(bx, by, 14, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${0.25 + glowAlpha * 0.75})`;
        ctx.fill();
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#E2E8F0";
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`${perBulbWatts.toFixed(1)}W`, bx, by + 28);
      }
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bulbCount, isPlaying, perBulbWatts, topology, totalCurrent, voltageV]);

  // Comparison curves for 1, 2, 3 bulbs
  const points = [1, 2, 3].map((n) => {
    const iSeries = voltageV / (n * bulbR);
    const iParallel = voltageV / (bulbR / n);
    return { n, iSeries, iParallel };
  });
  const maxI = Math.max(4, points[2].iParallel * 1.1);
  const mapX = (n: number) => 60 + ((n - 1) / 2) * 480;
  const mapY = (iVal: number) => 126 - (iVal / maxI) * 96;

  const seriesLine = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${mapX(p.n)} ${mapY(p.iSeries).toFixed(1)}`)
    .join(" ");
  const parallelLine = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${mapX(p.n)} ${mapY(p.iParallel).toFixed(1)}`)
    .join(" ");

  const metrics: MetricSnapshot[] = [
    { label: "Total Current", value: totalCurrent.toFixed(2), unit: "A" },
    { label: "Equivalent R", value: totalR.toFixed(1), unit: "Ω" },
    { label: "Voltage / Bulb", value: perBulbVoltage.toFixed(1), unit: "V" },
    { label: "Power / Bulb", value: perBulbWatts.toFixed(1), unit: "W" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTopology("series");
        setVoltageV(9);
        setBulbCount(2);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Total Current vs. Number of Bulbs (Series vs. Parallel)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">6 Ω per bulb</span>
          </div>
          <svg
            viewBox="0 0 600 144"
            className="w-full h-32 block"
            role="img"
            aria-label="Series vs Parallel current comparison"
          >
            <line x1="60" y1="22" x2="60" y2="126" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="60" y1="126" x2="540" y2="126" stroke="currentColor" strokeOpacity="0.4" />
            <path d={parallelLine} fill="none" stroke="#0284C7" strokeWidth="2.3" />
            <path d={seriesLine} fill="none" stroke="var(--ember)" strokeWidth="2.3" />
            <circle
              cx={mapX(bulbCount)}
              cy={mapY(totalCurrent)}
              r="5"
              fill={topology === "parallel" ? "#0284C7" : "var(--ember)"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {[1, 2, 3].map((n) => (
              <text
                key={n}
                x={mapX(n)}
                y="140"
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {n} {n === 1 ? "Bulb" : "Bulbs"}
              </text>
            ))}
            <text x="540" y="34" textAnchor="end" className="fill-sky-500 text-[10px] font-mono">
              Parallel (I rises)
            </text>
            <text x="540" y="96" textAnchor="end" className="fill-amber-500 text-[10px] font-mono">
              Series (I drops)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Circuit Wiring</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["series", "parallel"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTopology(mode)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    topology === mode
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Battery Voltage (V)</span>
              <span className="font-mono text-[var(--foreground)]">{voltageV} V</span>
            </div>
            <input
              type="range"
              min={3}
              max={18}
              step={1.5}
              value={voltageV}
              onChange={(e) => setVoltageV(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Number of Bulbs</span>
              <span className="font-mono text-[var(--foreground)]">{bulbCount}</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={bulbCount}
              onChange={(e) => setBulbCount(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        topology === "series" ? "Series Loop · Shared Voltage" : "Parallel Branches · Full Voltage"
      }
      dynamicInsightBody={
        topology === "series"
          ? `With ${bulbCount} bulbs in series, total resistance climbs to ${totalR.toFixed(
              1,
            )} Ω, dropping voltage across each bulb to ${perBulbVoltage.toFixed(1)} V (${perBulbWatts.toFixed(
              1,
            )} W).`
          : `Every parallel branch receives the full ${voltageV} V battery voltage, keeping each bulb bright at ${perBulbWatts.toFixed(
              1,
            )} W while total battery current rises to ${totalCurrent.toFixed(2)} A.`
      }
      observationSummary={`${topology}, ${voltageV}V, ${bulbCount} bulbs -> I=${totalCurrent.toFixed(2)}A, ${perBulbWatts.toFixed(1)}W/bulb`}
      onSaveObservation={onSaveObservation}
    />
  );
}
