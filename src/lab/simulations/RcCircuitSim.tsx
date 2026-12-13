import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface RcCircuitSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function RcCircuitSim({ onSaveObservation }: RcCircuitSimProps) {
  const topic = TOPIC_MAP["rc-circuit"];
  const [mode, setMode] = useState<"charge" | "discharge">("charge");
  const [emfV, setEmfV] = useState(10);
  const [resKohm, setResKohm] = useState(20);
  const [capUf, setCapUf] = useState(100);
  const [timeSec, setTimeSec] = useState(2.0);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const tauSec = useMemo(() => resKohm * 1e3 * (capUf * 1e-6), [capUf, resKohm]);
  const capVoltage = useMemo(
    () =>
      mode === "charge"
        ? emfV * (1 - Math.exp(-timeSec / tauSec))
        : emfV * Math.exp(-timeSec / tauSec),
    [emfV, mode, tauSec, timeSec],
  );
  const currentMa = useMemo(
    () =>
      mode === "charge"
        ? (emfV / resKohm) * Math.exp(-timeSec / tauSec)
        : -(emfV / resKohm) * Math.exp(-timeSec / tauSec),
    [emfV, mode, resKohm, tauSec, timeSec],
  );
  const storedEnergyMj = useMemo(
    () => 0.5 * capUf * 1e-3 * capVoltage * capVoltage,
    [capUf, capVoltage],
  );

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const maxT = Math.max(5, tauSec * 5.2);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTimeSec((prev) => {
        const next = prev + dt * 0.9;
        return next > maxT ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, tauSec]);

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

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, w, h);

    const lx = w * 0.16;
    const rx = w * 0.84;
    const ty = h * 0.24;
    const by = h * 0.78;
    const capX = w * 0.62;

    // Circuit loop
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ty);
    ctx.lineTo(rx, ty);
    ctx.lineTo(rx, by);
    ctx.lineTo(lx, by);
    ctx.closePath();
    ctx.stroke();

    // Battery on left (disconnected visually in discharge mode)
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(lx - 14, h * 0.44, 28, 36);
    if (mode === "charge") {
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx - 14, h * 0.48);
      ctx.lineTo(lx + 14, h * 0.48);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx - 8, h * 0.56);
      ctx.lineTo(lx + 8, h * 0.56);
      ctx.stroke();
      ctx.fillStyle = "#FCD34D";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`ℰ=${emfV}V`, lx - 48, h * 0.53);
    } else {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, h * 0.42);
      ctx.lineTo(lx, h * 0.62);
      ctx.stroke();
      ctx.fillStyle = "#38BDF8";
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText("Shorted", lx - 46, h * 0.53);
    }

    // Resistor on top wire
    const resX = w * 0.36;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(resX - 28, ty - 12, 56, 24);
    ctx.strokeStyle = "#FB923C";
    ctx.lineWidth = 2;
    ctx.strokeRect(resX - 28, ty - 12, 56, 24);
    ctx.fillStyle = "#FDBA74";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText(`R = ${resKohm} kΩ`, resX, ty + 4);

    // Capacitor on right vertical leg (gap + parallel plates + charge +/- signs)
    const midY = (ty + by) / 2;
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(rx - 26, midY - 12, 52, 24);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx - 28, midY - 8);
    ctx.lineTo(rx + 28, midY - 8);
    ctx.moveTo(rx - 28, midY + 8);
    ctx.lineTo(rx + 28, midY + 8);
    ctx.stroke();

    // Charge density bars proportional to V_C
    const chargeCount = Math.round((capVoltage / emfV) * 6);
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    for (let i = 0; i < chargeCount; i++) {
      const px = rx - 22 + i * 9;
      ctx.fillStyle = "#F43F5E";
      ctx.fillText("+", px, midY - 14);
      ctx.fillStyle = "#38BDF8";
      ctx.fillText("−", px, midY + 24);
    }

    ctx.fillStyle = "#E2E8F0";
    ctx.textAlign = "left";
    ctx.fillText(`C = ${capUf} μF`, rx - 88, midY + 4);
    ctx.fillText(
      `τ = RC = ${tauSec.toFixed(2)} s   ·   t = ${timeSec.toFixed(2)} s`,
      capX - 180,
      by - 14,
    );

    ctx.restore();
  }, [capUf, capVoltage, emfV, mode, resKohm, tauSec, timeSec]);

  const maxT = Math.max(5, tauSec * 5);
  const vCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * maxT;
      const v =
        mode === "charge" ? emfV * (1 - Math.exp(-t / tauSec)) : emfV * Math.exp(-t / tauSec);
      const x = 44 + (t / maxT) * 530;
      const y = 132 - (v / emfV) * 104;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [emfV, maxT, mode, tauSec]);

  const curX = 44 + (Math.min(maxT, timeSec) / maxT) * 530;
  const curY = 132 - (capVoltage / emfV) * 104;

  const metrics: MetricSnapshot[] = [
    { label: "Time Constant (τ)", value: tauSec.toFixed(2), unit: "s" },
    { label: "Capacitor Voltage", value: capVoltage.toFixed(2), unit: "V" },
    { label: "Transient Current", value: currentMa.toFixed(3), unit: "mA" },
    { label: "Stored Energy", value: storedEnergyMj.toFixed(2), unit: "mJ" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setMode("charge");
        setEmfV(10);
        setResKohm(20);
        setCapUf(100);
        setTimeSec(0);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Capacitor Voltage V_C(t) Transient Curve
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              t / τ = {(timeSec / tauSec).toFixed(2)}τ
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="RC exponential voltage curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line
              x1={44 + (tauSec / maxT) * 530}
              y1="22"
              x2={44 + (tauSec / maxT) * 530}
              y2="132"
              stroke="#F59E0B"
              strokeDasharray="3 3"
            />
            <path d={vCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              t = 0 s
            </text>
            <text
              x={44 + (tauSec / maxT) * 530}
              y="144"
              textAnchor="middle"
              className="fill-amber-400 text-[10px] font-mono"
            >
              1τ ({tauSec.toFixed(1)}s)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {maxT.toFixed(1)} s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Switch Position
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["charge", "discharge"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setTimeSec(0);
                  }}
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
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Resistance (R)</span>
              <span className="font-mono text-[var(--foreground)]">{resKohm} kΩ</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={resKohm}
              onChange={(e) => setResKohm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Capacitance (C)</span>
              <span className="font-mono text-[var(--foreground)]">{capUf} μF</span>
            </div>
            <input
              type="range"
              min={20}
              max={250}
              step={10}
              value={capUf}
              onChange={(e) => setCapUf(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Elapsed Time (t)</span>
              <span className="font-mono text-[var(--foreground)]">{timeSec.toFixed(2)} s</span>
            </div>
            <input
              type="range"
              min={0}
              max={maxT}
              step={0.1}
              value={timeSec}
              onChange={(e) => {
                setIsPlaying(false);
                setTimeSec(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Time Constant τ = ${tauSec.toFixed(2)} s (${(timeSec / tauSec).toFixed(2)}τ elapsed)`}
      dynamicInsightBody={
        mode === "charge"
          ? `As plates accumulate charge, capacitor voltage rises toward ${emfV} V (currently ${capVoltage.toFixed(
              2,
            )} V) while charging current decays exponentially to ${currentMa.toFixed(3)} mA.`
          : `With the battery bypassed, stored charge flows backward through R, decaying voltage exponentially to 36.8% after one time constant τ.`
      }
      observationSummary={`${mode}, R=${resKohm}kΩ, C=${capUf}μF, t=${timeSec.toFixed(2)}s -> V_C=${capVoltage.toFixed(2)}V`}
      onSaveObservation={onSaveObservation}
    />
  );
}
