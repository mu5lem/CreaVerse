import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ReactionRatesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  product: boolean;
}

export function ReactionRatesSim({ onSaveObservation }: ReactionRatesSimProps) {
  const topic = TOPIC_MAP["reaction-rates"];
  const [tempK, setTempK] = useState(320);
  const [concFactor, setConcFactor] = useState(2); // 1=Low, 2=Med, 3=High
  const [catalyzed, setCatalyzed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const [reactedPct, setReactedPct] = useState(28);

  const eaKj = catalyzed ? 38 : 65;
  const rConstant = 8.314e-3; // kJ / mol K
  const rateConst = useMemo(
    () => Math.exp(-eaKj / (rConstant * tempK)) * 1e9 * concFactor,
    [concFactor, eaKj, rConstant, tempK],
  );
  const successFractionPct = useMemo(
    () => Math.min(98, Math.exp(-eaKj / (rConstant * tempK)) * 100 * 1.4e5),
    [eaKj, rConstant, tempK],
  );

  useEffect(() => {
    const count = concFactor === 1 ? 18 : concFactor === 2 ? 30 : 44;
    const arr: Particle[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: 0.1 + Math.random() * 0.8,
        y: 0.15 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        product: i < Math.round(count * 0.18),
      });
    }
    particlesRef.current = arr;
  }, [concFactor]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    let tickCount = 0;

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

      const speedScale = 0.25 + ((tempK - 240) / 260) * 0.85;
      const convertProb = Math.min(0.35, 0.015 * (tempK / 300) * (catalyzed ? 2.8 : 1.0));

      if (isPlaying) {
        const pts = particlesRef.current;
        pts.forEach((p) => {
          p.x += p.vx * speedScale * dt;
          p.y += p.vy * speedScale * dt;
          if (p.x < 0.08 || p.x > 0.92) p.vx *= -1;
          if (p.y < 0.14 || p.y > 0.88) p.vy *= -1;
          p.x = Math.max(0.08, Math.min(0.92, p.x));
          p.y = Math.max(0.14, Math.min(0.88, p.y));
        });

        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i];
            const b = pts[j];
            if (!a.product && !b.product) {
              const d = Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
              if (d < 14 && Math.random() < convertProb) {
                a.product = true;
              }
            }
          }
        }
        tickCount++;
        if (tickCount % 12 === 0) {
          const prod = pts.filter((p) => p.product).length;
          setReactedPct(Math.round((prod / pts.length) * 100));
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = catalyzed ? "#10B981" : "#64748B";
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.06, h * 0.1, w * 0.88, h * 0.82);

      particlesRef.current.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 6, 0, Math.PI * 2);
        ctx.fillStyle = p.product ? "#F59E0B" : "#38BDF8";
        ctx.fill();
      });

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("Blue: Reactant (A+B)   ·   Amber: Product (AB)", w * 0.08, 22);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [catalyzed, isPlaying, tempK]);

  // Reaction Coordinate Potential Energy Profile
  const uncatPath = "M 44 102 C 160 102 220 26 290 26 C 360 26 420 124 574 124";
  const catPath = "M 44 102 C 160 102 220 58 290 58 C 360 58 420 124 574 124";

  const metrics: MetricSnapshot[] = [
    { label: "Activation Barrier (E_a)", value: `${eaKj}`, unit: "kJ/mol" },
    { label: "Effective Collisions", value: `${successFractionPct.toFixed(1)}`, unit: "%" },
    { label: "Relative Rate (k)", value: rateConst.toFixed(2), unit: "×" },
    { label: "Product Yield", value: `${reactedPct}`, unit: "%" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTempK(320);
        setConcFactor(2);
        setCatalyzed(false);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Reaction Coordinate Potential Energy Diagram
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {catalyzed ? "Catalyzed Pathway (Lower E_a)" : "Uncatalyzed Pathway"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 144"
            className="w-full h-32 block"
            role="img"
            aria-label="Activation energy diagram"
          >
            <line x1="44" y1="16" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={uncatPath}
              fill="none"
              stroke="currentColor"
              strokeOpacity={catalyzed ? 0.35 : 0.9}
              strokeWidth="2.2"
              strokeDasharray={catalyzed ? "4 3" : undefined}
            />
            {catalyzed && <path d={catPath} fill="none" stroke="#10B981" strokeWidth="2.6" />}
            <text
              x="290"
              y={catalyzed ? 50 : 20}
              textAnchor="middle"
              className="fill-amber-500 text-[10px] font-mono"
            >
              E_a = {eaKj} kJ/mol
            </text>
            <text x="64" y="96" className="fill-sky-400 text-[10px] font-mono">
              Reactants
            </text>
            <text x="510" y="118" className="fill-amber-400 text-[10px] font-mono">
              Products
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Temperature (T)</span>
              <span className="font-mono text-[var(--foreground)]">{tempK} K</span>
            </div>
            <input
              type="range"
              min={250}
              max={500}
              step={10}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Reactant Concentration
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[1, 2, 3].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConcFactor(c)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    concFactor === c
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {c === 1 ? "Low (1×)" : c === 2 ? "Med (2×)" : "High (3×)"}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Add Catalyst (Lower E_a)
            </span>
            <input
              type="checkbox"
              checked={catalyzed}
              onChange={(e) => setCatalyzed(e.target.checked)}
              className="accent-[var(--ember)] w-4 h-4"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Arrhenius Rate k = ${rateConst.toFixed(2)}×`}
      dynamicInsightBody={
        catalyzed
          ? `The catalyst provides an alternate pathway lowering E_a from 65 to 38 kJ/mol, multiplying successful energetic collisions at ${tempK} K.`
          : `At ${tempK} K and ${concFactor}× concentration, molecules collide faster and more often—only collisions with energy ≥ 65 kJ/mol form products.`
      }
      observationSummary={`${tempK}K, ${concFactor}× conc, ${catalyzed ? "Catalyzed" : "Uncatalyzed"} -> Rate ${rateConst.toFixed(
        2,
      )}×`}
      onSaveObservation={onSaveObservation}
    />
  );
}
