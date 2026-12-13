import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ElectrochemicalCellSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const CELLS = [
  { id: "zncu", name: "Zn | Zn²⁺ ‖ Cu²⁺ | Cu", anode: "Zn", cathode: "Cu", e0: 1.1, n: 2 },
  { id: "mgcu", name: "Mg | Mg²⁺ ‖ Cu²⁺ | Cu", anode: "Mg", cathode: "Cu", e0: 2.71, n: 2 },
  { id: "feag", name: "Fe | Fe²⁺ ‖ Ag⁺ | Ag", anode: "Fe", cathode: "Ag", e0: 1.24, n: 2 },
];

export function ElectrochemicalCellSim({ onSaveObservation }: ElectrochemicalCellSimProps) {
  const topic = TOPIC_MAP["electrochemical-cell"];
  const [cellId, setCellId] = useState("zncu");
  const [anodeConc, setAnodeConc] = useState(1.0); // M (product ion)
  const [cathodeConc, setCathodeConc] = useState(1.0); // M (reactant ion)
  const [tempK, setTempK] = useState(298);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const cell = useMemo(() => CELLS.find((c) => c.id === cellId) ?? CELLS[0], [cellId]);
  // Reaction quotient Q = [AnodeIon] / [CathodeIon]^coef (for Fe/Ag, Ag is squared)
  const q = useMemo(() => {
    return cell.id === "feag" ? anodeConc / (cathodeConc * cathodeConc) : anodeConc / cathodeConc;
  }, [anodeConc, cathodeConc, cell.id]);

  const nernstFactor = (8.314 * tempK) / (cell.n * 96485);
  const eCell = useMemo(() => cell.e0 - nernstFactor * Math.log(q), [cell.e0, nernstFactor, q]);
  const deltaG = useMemo(() => -cell.n * 96.485 * eCell, [cell.n, eCell]); // kJ/mol

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt * Math.max(0.2, eCell);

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

      ctx.fillStyle = "#0B1120";
      ctx.fillRect(0, 0, w, h);

      // Left & Right Beakers
      const b1x = w * 0.14;
      const b2x = w * 0.6;
      const bw = w * 0.26;
      const by = h * 0.42;
      const bh = h * 0.44;

      // Solutions
      ctx.fillStyle = "rgba(148, 163, 184, 0.24)";
      ctx.fillRect(b1x, by + 18, bw, bh - 18);
      ctx.fillStyle = `rgba(2, 132, 199, ${0.18 + Math.min(0.5, cathodeConc * 0.25)})`;
      ctx.fillRect(b2x, by + 18, bw, bh - 18);

      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2;
      ctx.strokeRect(b1x, by, bw, bh);
      ctx.strokeRect(b2x, by, bw, bh);

      // Electrodes
      const ex1 = b1x + bw * 0.36;
      const ex2 = b2x + bw * 0.64;
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(ex1 - 9, h * 0.26, 18, h * 0.52);
      ctx.fillStyle = cell.cathode === "Cu" ? "#D97706" : "#E2E8F0";
      ctx.fillRect(ex2 - 9, h * 0.26, 18, h * 0.52);

      // External wire + Voltmeter circle at top
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ex1, h * 0.26);
      ctx.lineTo(ex1, h * 0.16);
      ctx.lineTo(ex2, h * 0.16);
      ctx.lineTo(ex2, h * 0.26);
      ctx.stroke();

      // Animated electron dots traveling left -> right along wire
      for (let i = 0; i < 6; i++) {
        const prog = (tRef.current * 0.45 + i / 6) % 1;
        const ex = ex1 + prog * (ex2 - ex1);
        ctx.beginPath();
        ctx.arc(ex, h * 0.16, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
      }

      // Voltmeter box
      const vx = w * 0.5;
      const vy = h * 0.16;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(vx - 44, vy - 18, 88, 36);
      ctx.strokeStyle = "#F59E0B";
      ctx.strokeRect(vx - 44, vy - 18, 88, 36);
      ctx.fillStyle = "#FDE047";
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`+${eCell.toFixed(3)}V`, vx, vy + 5);

      // Salt bridge inverted U-tube
      ctx.strokeStyle = "rgba(241, 245, 249, 0.55)";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(b1x + bw * 0.78, by + 34);
      ctx.lineTo(b1x + bw * 0.78, h * 0.34);
      ctx.lineTo(b2x + bw * 0.22, h * 0.34);
      ctx.lineTo(b2x + bw * 0.22, by + 34);
      ctx.stroke();

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Anode (−): ${cell.anode} oxidizes`, b1x + bw / 2, by + bh + 18);
      ctx.fillText(`Cathode (+): ${cell.cathode} plates`, b2x + bw / 2, by + bh + 18);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cathodeConc, cell, eCell, isPlaying]);

  // Nernst voltage vs log10(Q) line
  const nernstLine = useMemo(() => {
    const pts: string[] = [];
    for (let logQ = -2; logQ <= 2; logQ += 0.5) {
      const ev = cell.e0 - nernstFactor * logQ * Math.LN10;
      const x = 44 + ((logQ + 2) / 4) * 530;
      const y = 132 - Math.max(0, Math.min(3.2, ev) / 3.2) * 106;
      pts.push(`${logQ === -2 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [cell.e0, nernstFactor]);

  const curLogQ = Math.log10(q);
  const curX = 44 + ((Math.max(-2, Math.min(2, curLogQ)) + 2) / 4) * 530;
  const curY = 132 - Math.max(0, Math.min(3.2, eCell) / 3.2) * 106;

  const metrics: MetricSnapshot[] = [
    { label: "Cell Potential (E)", value: eCell.toFixed(3), unit: "V" },
    { label: "Standard E°", value: cell.e0.toFixed(2), unit: "V" },
    { label: "Reaction Quotient Q", value: q.toFixed(2), unit: undefined },
    { label: "Gibbs Free Energy ΔG", value: deltaG.toFixed(1), unit: "kJ/mol" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setCellId("zncu");
        setAnodeConc(1.0);
        setCathodeConc(1.0);
        setTempK(298);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Nernst Potential E_cell vs. log₁₀(Q)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              log₁₀(Q) = {curLogQ.toFixed(2)}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Nernst equation graph"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={nernstLine} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Q = 0.01 (Reactant-Rich)
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Q = 1 (Standard E°)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Q = 100
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Galvanic Couple
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {CELLS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCellId(c.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    cellId === c.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {c.anode}/{c.cathode}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Anode Ion [{cell.anode}²⁺]
              </span>
              <span className="font-mono text-[var(--foreground)]">{anodeConc.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={2.0}
              step={0.05}
              value={anodeConc}
              onChange={(e) => setAnodeConc(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Cathode Ion [{cell.cathode}]
              </span>
              <span className="font-mono text-[var(--foreground)]">{cathodeConc.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={2.0}
              step={0.05}
              value={cathodeConc}
              onChange={(e) => setCathodeConc(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Temperature (T)</span>
              <span className="font-mono text-[var(--foreground)]">{tempK} K</span>
            </div>
            <input
              type="range"
              min={273}
              max={363}
              step={5}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Spontaneous Cell (ΔG = ${deltaG.toFixed(1)} kJ/mol)`}
      dynamicInsightBody={`Electrons flow spontaneously from ${cell.anode} (oxidized) to ${cell.cathode} (reduced). At Q = ${q.toFixed(
        2,
      )}, the Nernst shift moves voltage from standard ${cell.e0.toFixed(2)} V to ${eCell.toFixed(3)} V.`}
      observationSummary={`${cell.anode}/${cell.cathode}, Q=${q.toFixed(2)} -> E=${eCell.toFixed(3)}V (ΔG=${deltaG.toFixed(1)} kJ/mol)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
