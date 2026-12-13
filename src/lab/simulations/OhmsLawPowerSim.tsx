import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface OhmsLawPowerSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function OhmsLawPowerSim({ onSaveObservation }: OhmsLawPowerSimProps) {
  const topic = TOPIC_MAP["ohms-law-power"];
  const [emfV, setEmfV] = useState(12);
  const [internalR, setInternalR] = useState(2.0);
  const [loadR, setLoadR] = useState(4.0);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dashRef = useRef(0);

  const currentA = useMemo(() => emfV / (loadR + internalR), [emfV, internalR, loadR]);
  const terminalV = useMemo(() => emfV - currentA * internalR, [currentA, emfV, internalR]);
  const loadPowerW = useMemo(() => currentA * currentA * loadR, [currentA, loadR]);
  const efficiencyPct = useMemo(() => (loadR / (loadR + internalR)) * 100, [internalR, loadR]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) dashRef.current = (dashRef.current + dt * currentA * 22) % 36;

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

      const lx = w * 0.16;
      const rx = w * 0.84;
      const ty = h * 0.24;
      const by = h * 0.78;

      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 3;
      ctx.strokeRect(lx, ty, rx - lx, by - ty);

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 14]);
      ctx.lineDashOffset = -dashRef.current;
      ctx.strokeRect(lx, ty, rx - lx, by - ty);
      ctx.setLineDash([]);

      // Battery dashed enclosure showing EMF + internal resistance r
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(lx - 38, ty + 16, 76, by - ty - 32);
      ctx.setLineDash([]);
      ctx.fillStyle = "#FCD34D";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`ℰ=${emfV}V`, lx - 30, ty + 42);
      ctx.fillText(`r=${internalR.toFixed(1)}Ω`, lx - 30, by - 26);

      // Load Resistor on right branch glowing proportionally to P_load
      const glow = Math.min(1, loadPowerW / 24);
      const midY = (ty + by) / 2;
      ctx.fillStyle = `rgba(249, 115, 22, ${0.15 + glow * 0.65})`;
      ctx.fillRect(rx - 22, midY - 36, 44, 72);
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = 2;
      ctx.strokeRect(rx - 22, midY - 36, 44, 72);

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(`R=${loadR.toFixed(1)}Ω`, rx, midY - 4);
      ctx.fillStyle = "#FDBA74";
      ctx.fillText(`${loadPowerW.toFixed(1)}W`, rx, midY + 14);

      // Terminal voltage label across top wire
      ctx.fillStyle = "#38BDF8";
      ctx.fillText(
        `V_term = ${terminalV.toFixed(2)} V   ·   I = ${currentA.toFixed(2)} A`,
        w * 0.52,
        ty - 14,
      );
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [currentA, emfV, internalR, isPlaying, loadPowerW, loadR, terminalV]);

  // Power transfer curve P(R)
  const maxTheoreticalP = (emfV * emfV) / (4 * internalR);
  const powerCurve = useMemo(() => {
    const pts: string[] = [];
    for (let r = 0.2; r <= 16; r += 0.4) {
      const p = Math.pow(emfV / (r + internalR), 2) * r;
      const x = 44 + (r / 16) * 530;
      const y = 132 - (p / Math.max(1, maxTheoreticalP * 1.1)) * 104;
      pts.push(`${r === 0.2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [emfV, internalR, maxTheoreticalP]);

  const curX = 44 + (loadR / 16) * 530;
  const curY = 132 - (loadPowerW / Math.max(1, maxTheoreticalP * 1.1)) * 104;

  const metrics: MetricSnapshot[] = [
    { label: "Circuit Current (I)", value: currentA.toFixed(2), unit: "A" },
    { label: "Terminal Voltage", value: terminalV.toFixed(2), unit: "V" },
    { label: "Load Power (P)", value: loadPowerW.toFixed(2), unit: "W" },
    { label: "Efficiency (η)", value: `${Math.round(efficiencyPct)}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setEmfV(12);
        setInternalR(2.0);
        setLoadR(4.0);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Load Power P(R) vs. Load Resistance (Peak at R = r = {internalR.toFixed(1)} Ω)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Max P = {maxTheoreticalP.toFixed(1)} W
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Power transfer curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line
              x1={44 + (internalR / 16) * 530}
              y1="22"
              x2={44 + (internalR / 16) * 530}
              y2="132"
              stroke="#F59E0B"
              strokeDasharray="3 3"
            />
            <path d={powerCurve} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 Ω (Short)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              16 Ω Load
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Battery EMF (ℰ)</span>
              <span className="font-mono text-[var(--foreground)]">{emfV} V</span>
            </div>
            <input
              type="range"
              min={3}
              max={24}
              step={1}
              value={emfV}
              onChange={(e) => setEmfV(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Internal Resistance (r)</span>
              <span className="font-mono text-[var(--foreground)]">{internalR.toFixed(1)} Ω</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6.0}
              step={0.5}
              value={internalR}
              onChange={(e) => setInternalR(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">External Load (R)</span>
              <span className="font-mono text-[var(--foreground)]">{loadR.toFixed(1)} Ω</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={16.0}
              step={0.5}
              value={loadR}
              onChange={(e) => setLoadR(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        Math.abs(loadR - internalR) < 0.6
          ? "Impedance Matched (Peak Power!)"
          : `Terminal Drop = ${(emfV - terminalV).toFixed(2)} V`
      }
      dynamicInsightBody={`At R = ${loadR.toFixed(1)} Ω, the circuit draws ${currentA.toFixed(
        2,
      )} A, losing ${(emfV - terminalV).toFixed(
        2,
      )} V across internal resistance r = ${internalR.toFixed(
        1,
      )} Ω. Load power peaks when R = r (50% efficiency).`}
      observationSummary={`ℰ=${emfV}V, r=${internalR}Ω, R=${loadR}Ω -> V_term=${terminalV.toFixed(2)}V, P=${loadPowerW.toFixed(
        1,
      )}W`}
      onSaveObservation={onSaveObservation}
    />
  );
}
