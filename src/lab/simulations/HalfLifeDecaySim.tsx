import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HalfLifeDecaySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const TOTAL_NUCLEI = 200;

interface IsotopePreset {
  name: string;
  halfLife: number;
  unit: string;
  product: string;
}

const ISOTOPES: IsotopePreset[] = [
  { name: "Carbon-14", halfLife: 5730, unit: "yr", product: "Nitrogen-14" },
  { name: "Iodine-131", halfLife: 8.0, unit: "days", product: "Xenon-131" },
  { name: "Cobalt-60", halfLife: 5.27, unit: "yr", product: "Nickel-60" },
];

export function HalfLifeDecaySim({ onSaveObservation }: HalfLifeDecaySimProps) {
  const topic = TOPIC_MAP["half-life-decay"];
  const [isotopeIdx, setIsotopeIdx] = useState(1);
  const [elapsedHalfLives, setElapsedHalfLives] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Pre-assigned random decay times (in half-lives) drawn from exponential distribution: -log2(u)
  const decayTimesRef = useRef<number[]>(
    Array.from({ length: TOTAL_NUCLEI }, () => -Math.log2(Math.max(0.0005, Math.random()))),
  );

  const isotope = ISOTOPES[isotopeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setElapsedHalfLives((prev) => {
        const next = prev + dt * 0.45;
        if (next >= 5.0) {
          setIsPlaying(false);
          return 5.0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const remainingParent = useMemo(
    () => decayTimesRef.current.filter((t) => t > elapsedHalfLives).length,
    [elapsedHalfLives],
  );
  const daughterCount = TOTAL_NUCLEI - remainingParent;
  const theoreticalRemaining = TOTAL_NUCLEI * Math.pow(0.5, elapsedHalfLives);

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

    const cols = 20;
    const rows = 10;
    const padX = 34;
    const padY = 44;
    const cellW = (w - padX * 2) / cols;
    const cellH = (h - padY - 26) / rows;
    const r = Math.min(cellW, cellH) * 0.34;

    decayTimesRef.current.forEach((decayT, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = padX + (col + 0.5) * cellW;
      const cy = padY + (row + 0.5) * cellH;
      const decayed = decayT <= elapsedHalfLives;
      const justDecayed = decayed && elapsedHalfLives - decayT < 0.25;

      if (justDecayed) {
        ctx.strokeStyle = "rgba(245, 158, 11, 0.8)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = decayed ? "#475569" : "#22C55E";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(
      `Parent ${isotope.name}: ${remainingParent}  ·  Daughter ${isotope.product}: ${daughterCount}`,
      18,
      24,
    );
    ctx.restore();
  }, [daughterCount, elapsedHalfLives, isotope.name, isotope.product, remainingParent]);

  const resetSample = () => {
    decayTimesRef.current = Array.from(
      { length: TOTAL_NUCLEI },
      () => -Math.log2(Math.max(0.0005, Math.random())),
    );
    setElapsedHalfLives(0);
    setIsPlaying(true);
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 5; t += 0.1) {
      const n = TOTAL_NUCLEI * Math.pow(0.5, t);
      const x = 44 + (t / 5) * 530;
      const y = 132 - (n / TOTAL_NUCLEI) * 108;
      pts.push(`${t === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const elapsedRealTime = (elapsedHalfLives * isotope.halfLife).toFixed(1);

  const metrics: MetricSnapshot[] = [
    { label: "Parent Nuclei", value: `${remainingParent}/${TOTAL_NUCLEI}`, unit: undefined },
    { label: "Remaining %", value: ((remainingParent / TOTAL_NUCLEI) * 100).toFixed(1), unit: "%" },
    { label: "Elapsed Half-Lives", value: elapsedHalfLives.toFixed(2), unit: "t½" },
    { label: "Sample Age", value: elapsedRealTime, unit: isotope.unit },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => setElapsedHalfLives((t) => Math.min(5, Number((t + 0.5).toFixed(2))))}
      onReset={resetSample}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Exponential Decay Curve N(t) = N₀ (1/2)^(t / t½)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Theory: {theoreticalRemaining.toFixed(1)} · Actual: {remainingParent}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Half-life decay curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            {[1, 2, 3, 4].map((hl) => (
              <line
                key={hl}
                x1={44 + (hl / 5) * 530}
                y1="20"
                x2={44 + (hl / 5) * 530}
                y2="132"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeDasharray="3 3"
              />
            ))}
            <path d={curvePath} fill="none" stroke="#22C55E" strokeWidth="2.4" />
            <circle
              cx={44 + (elapsedHalfLives / 5) * 530}
              cy={132 - (remainingParent / TOTAL_NUCLEI) * 108}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 t½
            </text>
            <text
              x={44 + 0.2 * 530}
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              1 t½ (50%)
            </text>
            <text
              x={44 + 0.4 * 530}
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              2 t½ (25%)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              5 t½
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Radioisotope</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {ISOTOPES.map((iso, idx) => (
                <button
                  key={iso.name}
                  type="button"
                  onClick={() => setIsotopeIdx(idx)}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    isotopeIdx === idx
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {iso.name}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Scrub Time (Half-Lives)</span>
              <span className="font-mono text-[var(--foreground)]">
                {elapsedHalfLives.toFixed(2)} t½
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.05}
              value={elapsedHalfLives}
              onChange={(e) => {
                setIsPlaying(false);
                setElapsedHalfLives(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Stochastic Exponential Decay"
      dynamicInsightBody={`At ${elapsedHalfLives.toFixed(2)} half-lives (${elapsedRealTime} ${isotope.unit}), ${remainingParent} of ${TOTAL_NUCLEI} ${isotope.name} nuclei remain undecayed while ${daughterCount} have transmuted into ${isotope.product}.`}
      observationSummary={`${isotope.name} at ${elapsedHalfLives.toFixed(2)} t1/2 -> ${remainingParent}/${TOTAL_NUCLEI} left`}
      onSaveObservation={onSaveObservation}
    />
  );
}
