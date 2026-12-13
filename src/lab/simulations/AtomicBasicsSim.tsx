import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface AtomicBasicsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const ELEMENTS = [
  { z: 1, symbol: "H", name: "Hydrogen", stableN: [0, 1] },
  { z: 2, symbol: "He", name: "Helium", stableN: [1, 2] },
  { z: 3, symbol: "Li", name: "Lithium", stableN: [3, 4] },
  { z: 4, symbol: "Be", name: "Beryllium", stableN: [5] },
  { z: 5, symbol: "B", name: "Boron", stableN: [5, 6] },
  { z: 6, symbol: "C", name: "Carbon", stableN: [6, 7] },
  { z: 7, symbol: "N", name: "Nitrogen", stableN: [7, 8] },
  { z: 8, symbol: "O", name: "Oxygen", stableN: [8, 9, 10] },
  { z: 9, symbol: "F", name: "Fluorine", stableN: [10] },
  { z: 10, symbol: "Ne", name: "Neon", stableN: [10, 11, 12] },
];

export function AtomicBasicsSim({ onSaveObservation }: AtomicBasicsSimProps) {
  const topic = TOPIC_MAP["atomic-basics"];
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const [electrons, setElectrons] = useState(6);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);

  const elem = useMemo(() => ELEMENTS.find((e) => e.z === protons) ?? ELEMENTS[5], [protons]);
  const massNumber = protons + neutrons;
  const netCharge = protons - electrons;
  const isStable = elem.stableN.includes(neutrons);

  const ionLabel =
    netCharge === 0
      ? "Neutral Atom"
      : netCharge > 0
        ? `+${netCharge} Cation`
        : `${netCharge} Anion`;

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) angleRef.current += dt * 1.1;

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

      ctx.fillStyle = "#090F1E";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.44;
      const cy = h * 0.52;

      // Bohr energy shells
      [56, 98].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Nucleus nucleons (protons & neutrons packed via golden angle)
      const totalNuc = protons + neutrons;
      const jitter = isStable ? 0 : Math.sin(now * 0.03) * 1.8;
      for (let i = 0; i < totalNuc; i++) {
        const isProton = i % 2 === 0 ? i / 2 < protons : totalNuc - 1 - i < protons;
        const ang = i * 2.399;
        const rad = 5.5 * Math.sqrt(i + 0.4);
        const nx = cx + Math.cos(ang) * rad + jitter;
        const ny = cy + Math.sin(ang) * rad;
        ctx.beginPath();
        ctx.arc(nx, ny, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = i < protons ? "#EF4444" : "#94A3B8";
        ctx.fill();
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 1;
        ctx.stroke();
        void isProton;
      }

      // Electrons on shell 1 (up to 2) & shell 2 (up to 8)
      const shell1 = Math.min(2, electrons);
      const shell2 = Math.max(0, electrons - 2);

      for (let i = 0; i < shell1; i++) {
        const a = angleRef.current + (i * Math.PI * 2) / shell1;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
      }
      for (let i = 0; i < shell2; i++) {
        const a = -angleRef.current * 0.65 + (i * Math.PI * 2) / Math.max(1, shell2);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 98, cy + Math.sin(a) * 98, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
      }

      // Element Card readout inside right side of canvas
      const cardX = w * 0.72;
      const cardY = h * 0.24;
      ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(cardX, cardY, 108, 126);
      ctx.strokeRect(cardX, cardY, 108, 126);

      ctx.fillStyle = "#94A3B8";
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText(`${massNumber}`, cardX + 12, cardY + 24);
      ctx.fillText(`${protons}`, cardX + 12, cardY + 42);
      ctx.textAlign = "right";
      ctx.fillStyle = "#38BDF8";
      ctx.fillText(
        netCharge === 0 ? "0" : netCharge > 0 ? `+${netCharge}` : `${netCharge}`,
        cardX + 96,
        cardY + 24,
      );

      ctx.textAlign = "center";
      ctx.fillStyle = "#F8FAFC";
      ctx.font = '700 34px "Fraunces", serif';
      ctx.fillText(elem.symbol, cardX + 54, cardY + 78);
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillStyle = "#FCD34D";
      ctx.fillText(elem.name, cardX + 54, cardY + 106);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [electrons, elem, isPlaying, isStable, massNumber, netCharge, neutrons, protons]);

  const metrics: MetricSnapshot[] = [
    { label: "Element", value: `${elem.name} (${elem.symbol})`, unit: undefined },
    { label: "Mass Number (A)", value: `${massNumber}`, unit: "u" },
    {
      label: "Net Charge",
      value: netCharge === 0 ? "0" : netCharge > 0 ? `+${netCharge}` : `${netCharge}`,
      unit: "e",
    },
    { label: "Nucleus Stability", value: isStable ? "Stable" : "Radioactive", unit: undefined },
  ];

  const shell1Count = Math.min(2, electrons);
  const shell2Count = Math.max(0, electrons - 2);

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setProtons(6);
        setNeutrons(6);
        setElectrons(6);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Subatomic Tally & Valence Shell Occupancy
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{ionLabel}</span>
          </div>
          <svg
            viewBox="0 0 600 94"
            className="w-full h-24 block"
            role="img"
            aria-label="Subatomic particle count bars"
          >
            {[
              { label: "Protons (+)", count: protons, max: 12, color: "#EF4444" },
              { label: "Neutrons (0)", count: neutrons, max: 14, color: "#64748B" },
              { label: "Electrons (−)", count: electrons, max: 12, color: "#0284C7" },
            ].map((row, i) => {
              const y = 10 + i * 26;
              const bw = (row.count / row.max) * 340;
              return (
                <g key={row.label}>
                  <text x="8" y={y + 13} className="fill-current text-xs font-mono">
                    {row.label}
                  </text>
                  <rect x="128" y={y} width={bw} height="16" rx="4" fill={row.color} />
                  <text x={136 + bw} y={y + 13} className="fill-current text-xs font-mono">
                    {row.count}
                    {i === 2 ? ` (Shells: ${shell1Count}, ${shell2Count})` : ""}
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
              <span className="font-medium text-[var(--foreground)]">Protons (Atomic # Z)</span>
              <span className="font-mono text-[var(--foreground)]">{protons}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={protons}
              onChange={(e) => setProtons(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Neutrons (N)</span>
              <span className="font-mono text-[var(--foreground)]">{neutrons}</span>
            </div>
            <input
              type="range"
              min={0}
              max={14}
              step={1}
              value={neutrons}
              onChange={(e) => setNeutrons(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Electrons (e⁻)</span>
              <span className="font-mono text-[var(--foreground)]">{electrons}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={electrons}
              onChange={(e) => setElectrons(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${elem.name}-${massNumber} · ${ionLabel}`}
      dynamicInsightBody={`${protons} protons uniquely identify this atom as ${
        elem.name
      }. With ${neutrons} neutrons, the isotope ${elem.symbol}-${massNumber} is ${
        isStable ? "stable" : "unstable/radioactive"
      }, and ${electrons} electrons leave a net charge of ${netCharge === 0 ? "0" : netCharge}.`}
      observationSummary={`${elem.name}-${massNumber} (Z=${protons}, N=${neutrons}, e=${electrons}) -> ${ionLabel}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
