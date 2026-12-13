import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface StatesOfMatterSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface Molecule {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const SUBSTANCES = [
  { id: "water", name: "Water (H₂O)", meltC: 0, boilC: 100, color: "#0284C7" },
  { id: "nitrogen", name: "Nitrogen (N₂)", meltC: -210, boilC: -196, color: "#6366F1" },
  { id: "gallium", name: "Gallium (Ga)", meltC: 30, boilC: 240, color: "#D97706" },
];

export function StatesOfMatterSim({ onSaveObservation }: StatesOfMatterSimProps) {
  const topic = TOPIC_MAP["states-of-matter"];

  const [substanceId, setSubstanceId] = useState("water");
  // Heat progress Q from 0 to 100 (maps smoothly through Solid -> Melt Plateau -> Liquid -> Boil Plateau -> Gas)
  const [heatInput, setHeatInput] = useState(46);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const molsRef = useRef<Molecule[]>([]);

  const substance = useMemo(
    () => SUBSTANCES.find((s) => s.id === substanceId) ?? SUBSTANCES[0],
    [substanceId],
  );

  // Piecewise heating curve mapping heatInput (0..100) -> temperature & phase
  const { tempC, phase } = useMemo(() => {
    const melt = substance.meltC;
    const boil = substance.boilC;
    const low = melt - 45;
    const high = boil + 55;

    if (heatInput < 20) {
      const t = low + (heatInput / 20) * 45;
      return { tempC: t, phase: "Solid (Lattice)" as const };
    }
    if (heatInput <= 34) {
      return { tempC: melt, phase: "Melting Plateau" as const };
    }
    if (heatInput < 62) {
      const t = melt + ((heatInput - 34) / 28) * (boil - melt);
      return { tempC: t, phase: "Liquid (Fluid)" as const };
    }
    if (heatInput <= 78) {
      return { tempC: boil, phase: "Boiling Plateau" as const };
    }
    const t = boil + ((heatInput - 78) / 22) * (high - boil);
    return { tempC: t, phase: "Gas (Vapor)" as const };
  }, [heatInput, substance]);

  useEffect(() => {
    const cols = 7;
    const rows = 5;
    const pts: Molecule[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = 0.28 + c * 0.072;
        const by = 0.44 + r * 0.095;
        pts.push({
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
        });
      }
    }
    molsRef.current = pts;
  }, []);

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

      // Update particle motion according to phase
      if (isPlaying) {
        const liquidMix = heatInput < 20 ? 0 : heatInput <= 34 ? (heatInput - 20) / 14 : 1;
        const gasMix = heatInput < 62 ? 0 : heatInput <= 78 ? (heatInput - 62) / 16 : 1;

        molsRef.current.forEach((m, idx) => {
          if (gasMix > 0.35) {
            const spd = 0.55 + (heatInput / 100) * 1.1;
            m.x += m.vx * spd * dt;
            m.y += m.vy * spd * dt;
            if (m.x < 0.08 || m.x > 0.92) m.vx *= -1;
            if (m.y < 0.14 || m.y > 0.88) m.vy *= -1;
            m.x = Math.max(0.08, Math.min(0.92, m.x));
            m.y = Math.max(0.14, Math.min(0.88, m.y));
          } else if (liquidMix > 0.35) {
            // Fluid sloshing in lower half of container
            const spd = 0.32 + liquidMix * 0.25;
            m.x += m.vx * spd * dt;
            m.y += m.vy * spd * dt + 0.08 * dt;
            if (m.x < 0.12 || m.x > 0.88) m.vx *= -1;
            if (m.y < 0.45) {
              m.y = 0.45;
              m.vy = Math.abs(m.vy);
            }
            if (m.y > 0.88) {
              m.y = 0.88;
              m.vy = -Math.abs(m.vy);
            }
            m.x = Math.max(0.12, Math.min(0.88, m.x));
          } else {
            // Solid vibrating in crystal lattice
            const vib = 0.004 + (heatInput / 34) * 0.011;
            const targetX = m.baseX + Math.sin(now * 0.018 + idx * 1.7) * vib;
            const targetY = m.baseY + Math.cos(now * 0.02 + idx * 2.3) * vib;
            m.x += (targetX - m.x) * 0.35;
            m.y += (targetY - m.y) * 0.35;
          }
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      // Glass beaker frame
      const bx = w * 0.06;
      const by = h * 0.1;
      const bw = w * 0.88;
      const bh = h * 0.82;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, bw, bh);

      // Draw intermolecular bonds in Solid / early Melting state
      if (heatInput <= 34) {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < molsRef.current.length; i++) {
          for (let j = i + 1; j < molsRef.current.length; j++) {
            const a = molsRef.current[i];
            const b = molsRef.current[j];
            const dist = Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
            if (dist < 62) {
              ctx.beginPath();
              ctx.moveTo(a.x * w, a.y * h);
              ctx.lineTo(b.x * w, b.y * h);
              ctx.stroke();
            }
          }
        }
      }

      // Draw molecules
      molsRef.current.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = substance.color;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#F8FAFC";
        ctx.stroke();
      });

      // Burner heat strip at bottom
      const heatAlpha = 0.15 + (heatInput / 100) * 0.75;
      ctx.fillStyle = `rgba(245, 158, 11, ${heatAlpha})`;
      ctx.fillRect(bx + 12, by + bh + 4, bw - 24, 5);

      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText(`${substance.name}  ·  ${phase}  ·  ${tempC.toFixed(0)} °C`, bx + 14, by + 24);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [heatInput, isPlaying, phase, substance, tempC]);

  // Heating curve coordinates
  const lowT = substance.meltC - 45;
  const highT = substance.boilC + 55;
  const mapX = (q: number) => 44 + (q / 100) * 536;
  const mapY = (t: number) => 144 - ((t - lowT) / (highT - lowT)) * 116;

  const curvePts = [
    [0, lowT],
    [20, substance.meltC],
    [34, substance.meltC],
    [62, substance.boilC],
    [78, substance.boilC],
    [100, highT],
  ]
    .map(([q, t], idx) => `${idx === 0 ? "M" : "L"} ${mapX(q).toFixed(1)} ${mapY(t).toFixed(1)}`)
    .join(" ");

  const curX = mapX(heatInput);
  const curY = mapY(tempC);

  const metrics: MetricSnapshot[] = [
    { label: "Temperature", value: `${Math.round(tempC)}`, unit: "°C" },
    { label: "Physical State", value: phase.split(" ")[0], unit: undefined },
    { label: "Melting Point", value: `${substance.meltC}`, unit: "°C" },
    { label: "Boiling Point", value: `${substance.boilC}`, unit: "°C" },
  ];

  const isPlateau = phase.includes("Plateau");

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setSubstanceId("water");
        setHeatInput(46);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Heating Curve (Temperature vs. Heat Energy Added)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {isPlateau ? "Latent Heat Plateau (ΔT = 0)" : "Sensible Heating (ΔT > 0)"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 162"
            className="w-full h-40 block"
            role="img"
            aria-label="Heating curve showing melting and boiling plateaus"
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
            <path d={curvePts} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={mapX(27)}
              y={mapY(substance.meltC) - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Melt ({substance.meltC}°C)
            </text>
            <text
              x={mapX(70)}
              y={mapY(substance.boilC) - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Boil ({substance.boilC}°C)
            </text>
            <text x="44" y="158" className="fill-slate-400 text-[10px] font-mono">
              0% Heat
            </text>
            <text x="580" y="158" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              100% Heat Added
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Substance</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {SUBSTANCES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubstanceId(s.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    substanceId === s.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Heat Energy Added (Q)</span>
              <span className="font-mono text-[var(--foreground)]">{heatInput}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={heatInput}
              onChange={(e) => setHeatInput(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={isPlateau ? `${phase} · Breaking Bonds` : `${phase} · Thermal Motion`}
      dynamicInsightBody={
        isPlateau
          ? `Notice the temperature remains steady at ${tempC.toFixed(
              0,
            )} °C while you add heat! Energy is breaking intermolecular attractions rather than speeding up molecules.`
          : `Molecules are in the ${phase.toLowerCase()} state at ${tempC.toFixed(
              0,
            )} °C. Adding heat directly raises average kinetic energy.`
      }
      observationSummary={`${substance.name}, Q = ${heatInput}% -> ${phase} (${Math.round(tempC)} °C)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
