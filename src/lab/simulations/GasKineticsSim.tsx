import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GasKineticsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface GasAtom {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const GAS_SPECIES = [
  { id: "He", name: "Helium (He)", molarMass: 4.0026, color: "#0EA5E9" },
  { id: "Ne", name: "Neon (Ne)", molarMass: 20.18, color: "#10B981" },
  { id: "Ar", name: "Argon (Ar)", molarMass: 39.95, color: "#D97706" },
];

export function GasKineticsSim({ onSaveObservation }: GasKineticsSimProps) {
  const topic = TOPIC_MAP["gas-kinetics"];

  const [temperature, setTemperature] = useState(300); // Kelvin
  const [volumePct, setVolumePct] = useState(72); // % of chamber width
  const [moles, setMoles] = useState(1.2); // mol
  const [gasId, setGasId] = useState("He");
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atomsRef = useRef<GasAtom[]>([]);

  const species = useMemo(() => GAS_SPECIES.find((g) => g.id === gasId) ?? GAS_SPECIES[0], [gasId]);

  // Physical derived quantities
  const volumeLiters = useMemo(() => (volumePct / 100) * 10, [volumePct]); // 3..10 L
  const pressureAtm = useMemo(
    () => (moles * 0.082057 * temperature) / volumeLiters,
    [moles, temperature, volumeLiters],
  );
  // v_rms in m/s = sqrt(3 R T / M_kg)
  const vRms = useMemo(
    () => Math.sqrt((3 * 8.3145 * temperature) / (species.molarMass * 0.001)),
    [temperature, species],
  );
  const vMp = useMemo(() => vRms * Math.sqrt(2 / 3), [vRms]);

  useEffect(() => {
    const count = Math.round(14 + moles * 22);
    const current = atomsRef.current;
    while (current.length < count) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 0.8;
      current.push({
        x: 0.1 + Math.random() * 0.5,
        y: 0.1 + Math.random() * 0.8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
      });
    }
    if (current.length > count) {
      current.splice(count);
    }
  }, [moles]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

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

      const pad = 28;
      const chamberLeft = pad;
      const chamberTop = pad;
      const chamberH = h - pad * 2;
      const maxChamberW = w - pad * 2 - 42;
      const pistonX = chamberLeft + Math.max(95, (volumePct / 100) * maxChamberW);

      // Visual speed factor proportional to v_rms
      const speedScale = (vRms / 1350) * 165;

      if (isPlaying) {
        atomsRef.current.forEach((a) => {
          a.x += (a.vx * speedScale * dt) / maxChamberW;
          a.y += (a.vy * speedScale * dt) / chamberH;

          const relMaxX = (pistonX - chamberLeft - 8) / maxChamberW;
          if (a.x < 0.02) {
            a.x = 0.02;
            a.vx = Math.abs(a.vx);
          } else if (a.x > relMaxX) {
            a.x = relMaxX;
            a.vx = -Math.abs(a.vx);
          }
          if (a.y < 0.04) {
            a.y = 0.04;
            a.vy = Math.abs(a.vy);
          } else if (a.y > 0.96) {
            a.y = 0.96;
            a.vy = -Math.abs(a.vy);
          }
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep lab chamber backdrop
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      // Chamber interior
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(chamberLeft, chamberTop, pistonX - chamberLeft, chamberH);

      // Chamber walls
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pistonX, chamberTop);
      ctx.lineTo(chamberLeft, chamberTop);
      ctx.lineTo(chamberLeft, chamberTop + chamberH);
      ctx.lineTo(pistonX, chamberTop + chamberH);
      ctx.stroke();

      // Movable Piston Head & Rod
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(pistonX, chamberTop - 2, 14, chamberH + 4);
      ctx.fillStyle = "#475569";
      ctx.fillRect(pistonX + 14, h / 2 - 8, w - pistonX - 18, 16);

      // Draw gas atoms colored by instantaneous speed relative to thermal mean
      atomsRef.current.forEach((a) => {
        const px = chamberLeft + 6 + a.x * maxChamberW;
        const py = chamberTop + a.y * chamberH;
        const relSpeed = Math.hypot(a.vx, a.vy) * (vRms / 900);

        ctx.beginPath();
        ctx.arc(
          px,
          py,
          species.id === "He" ? 4.2 : species.id === "Ne" ? 5.2 : 6.2,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = relSpeed > 1.35 ? "#F59E0B" : relSpeed > 0.75 ? "#38BDF8" : "#818CF8";
        ctx.fill();
      });

      // Thermal glow bar on bottom wall
      const heatGlow = Math.max(0, Math.min(1, (temperature - 150) / 700));
      ctx.fillStyle = `rgba(245, 158, 11, ${0.18 + heatGlow * 0.65})`;
      ctx.fillRect(chamberLeft, chamberTop + chamberH + 4, pistonX - chamberLeft, 5);

      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#CBD5E1";
      ctx.fillText(
        `${species.name}  |  V = ${volumeLiters.toFixed(1)} L  |  P = ${pressureAtm.toFixed(2)} atm`,
        chamberLeft + 10,
        chamberTop + 20,
      );

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, pressureAtm, species, temperature, vRms, volumeLiters, volumePct]);

  // Maxwell-Boltzmann 2D/3D speed distribution curve up to 3200 m/s
  const mbPath = useMemo(() => {
    const mKg = species.molarMass / 1000 / 6.022e23;
    const kT = 1.380649e-23 * temperature;
    const a = mKg / (2 * kT);
    const maxV = 3000;
    const rawPts: { v: number; f: number }[] = [];
    let maxF = 1e-12;
    for (let v = 0; v <= maxV; v += 50) {
      const f = 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
      if (f > maxF) maxF = f;
      rawPts.push({ v, f });
    }
    return {
      path: rawPts
        .map((pt, i) => {
          const x = 44 + (pt.v / maxV) * 536;
          const y = 144 - (pt.f / maxF) * 114;
          return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(" "),
      vRmsX: 44 + Math.min(1, vRms / maxV) * 536,
      vMpX: 44 + Math.min(1, vMp / maxV) * 536,
    };
  }, [species, temperature, vRms, vMp]);

  const metrics: MetricSnapshot[] = [
    { label: "Pressure (P)", value: pressureAtm.toFixed(2), unit: "atm" },
    { label: "RMS Speed (v_rms)", value: Math.round(vRms).toString(), unit: "m/s" },
    { label: "Most Probable (v_mp)", value: Math.round(vMp).toString(), unit: "m/s" },
    { label: "Volume (V)", value: volumeLiters.toFixed(1), unit: "L" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTemperature(300);
        setVolumePct(72);
        setMoles(1.2);
        setGasId("He");
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Maxwell–Boltzmann Molecular Speed Distribution f(v)
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-sky-600 dark:text-sky-400">v_mp = {Math.round(vMp)} m/s</span>
              <span className="text-amber-600 dark:text-amber-400">
                v_rms = {Math.round(vRms)} m/s
              </span>
            </div>
          </div>
          <svg
            viewBox="0 0 600 162"
            className="w-full h-40 block"
            role="img"
            aria-label="Maxwell-Boltzmann speed distribution curve"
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
            <path d={`${mbPath.path} L 580 144 L 44 144 Z`} fill="rgba(217, 119, 6, 0.16)" />
            <path d={mbPath.path} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <line
              x1={mbPath.vMpX}
              y1="26"
              x2={mbPath.vMpX}
              y2="144"
              stroke="#0284C7"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            <line
              x1={mbPath.vRmsX}
              y1="26"
              x2={mbPath.vRmsX}
              y2="144"
              stroke="#D97706"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            <text x="44" y="158" className="fill-slate-400 text-[10px] font-mono">
              0 m/s
            </text>
            <text
              x="312"
              y="158"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              1500 m/s
            </text>
            <text x="580" y="158" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              3000 m/s
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Noble Gas Species
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {GAS_SPECIES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGasId(g.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    gasId === g.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {g.id} ({Math.round(g.molarMass)}g)
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Temperature (T)</span>
              <span className="font-mono text-[var(--foreground)]">{temperature} K</span>
            </div>
            <input
              type="range"
              min={120}
              max={850}
              step={10}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Piston Volume (V)</span>
              <span className="font-mono text-[var(--foreground)]">
                {volumeLiters.toFixed(1)} L
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={100}
              step={2}
              value={volumePct}
              onChange={(e) => setVolumePct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Amount of Gas (n)</span>
              <span className="font-mono text-[var(--foreground)]">{moles.toFixed(1)} mol</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.4}
              step={0.1}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Ideal Gas State · P = ${pressureAtm.toFixed(2)} atm`}
      dynamicInsightBody={`At ${temperature} K, ${species.name} atoms move at an RMS speed of ${Math.round(
        vRms,
      )} m/s. Compressing the piston reduces wall collision spacing, raising pressure inversely with volume.`}
      observationSummary={`${species.id}, T = ${temperature} K, V = ${volumeLiters.toFixed(1)} L -> P = ${pressureAtm.toFixed(2)} atm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
