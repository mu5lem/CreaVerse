import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ComplexArgandDeMoivreSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ComplexArgandDeMoivreSim({ onSaveObservation }: ComplexArgandDeMoivreSimProps) {
  const topic = TOPIC_MAP["complex-argand-de-moivre"];
  const [r, setR] = useState(1.25);
  const [thetaDeg, setThetaDeg] = useState(36);
  const [n, setN] = useState(3);

  const calc = useMemo(() => {
    const rad = (thetaDeg * Math.PI) / 180;
    const x1 = r * Math.cos(rad);
    const y1 = r * Math.sin(rad);

    const rn = r ** n;
    const nDeg = (n * thetaDeg) % 360;
    const nRad = n * rad;
    const xn = rn * Math.cos(nRad);
    const yn = rn * Math.sin(nRad);

    const powers = Array.from({ length: n }, (_, idx) => {
      const k = idx + 1;
      const rk = r ** k;
      return {
        k,
        rk,
        deg: k * thetaDeg,
        x: rk * Math.cos(k * rad),
        y: rk * Math.sin(k * rad),
      };
    });

    return { x1, y1, rn, nDeg, xn, yn, powers };
  }, [r, thetaDeg, n]);

  const ox = 280;
  const oy = 148;
  const maxR = Math.max(2.5, calc.rn, r);
  const scale = 98 / maxR;
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const metrics: MetricSnapshot[] = [
    { label: "Base z (Polar)", value: `${r.toFixed(2)}∠${thetaDeg}°`, unit: undefined },
    { label: `z^${n} Modulus (r^n)`, value: calc.rn.toFixed(2), unit: undefined },
    { label: `z^${n} Angle (nθ)`, value: `${n * thetaDeg}°`, unit: `mod ${calc.nDeg}°` },
    {
      label: `z^${n} Rectangular`,
      value: `${calc.xn.toFixed(2)}${calc.yn >= 0 ? "+" : "−"}${Math.abs(calc.yn).toFixed(2)}i`,
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setR(1.25);
        setThetaDeg(36);
        setN(3);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Complex Argand plane and De Moivre powers"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Argand Plane · z = {calc.x1.toFixed(2)} + {calc.y1.toFixed(2)}i → z^{n} ={" "}
              {calc.xn.toFixed(2)} {calc.yn >= 0 ? "+" : "−"} {Math.abs(calc.yn).toFixed(2)}i
            </text>

            {/* Axes */}
            <line x1="60" y1={oy} x2="500" y2={oy} stroke="#334155" strokeWidth="1.2" />
            <line x1={ox} y1="30" x2={ox} y2="265" stroke="#334155" strokeWidth="1.2" />
            <circle
              cx={ox}
              cy={oy}
              r={scale}
              fill="none"
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle
              cx={ox}
              cy={oy}
              r={calc.rn * scale}
              fill="none"
              stroke="#10B981"
              strokeWidth="1"
              opacity="0.35"
            />

            {/* Spiral path through z^1..z^n */}
            {calc.powers.map((p) => (
              <g key={p.k}>
                <line
                  x1={ox}
                  y1={oy}
                  x2={px(p.x)}
                  y2={py(p.y)}
                  stroke={p.k === n ? "#10B981" : p.k === 1 ? "#38BDF8" : "#64748B"}
                  strokeWidth={p.k === n ? 2.8 : p.k === 1 ? 2.5 : 1.4}
                  strokeDasharray={p.k === 1 || p.k === n ? undefined : "3 3"}
                />
                <circle
                  cx={px(p.x)}
                  cy={py(p.y)}
                  r={p.k === n ? 5.5 : 4}
                  fill={p.k === n ? "#10B981" : p.k === 1 ? "#38BDF8" : "#94A3B8"}
                />
                <text
                  x={px(p.x) + 7}
                  y={py(p.y) - 4}
                  className="fill-slate-200 text-[10px] font-mono"
                >
                  z{p.k === 1 ? "" : `^${p.k}`}
                </text>
              </g>
            ))}

            <text
              x="502"
              y={oy + 14}
              textAnchor="end"
              className="fill-slate-400 text-[9px] font-mono"
            >
              Re
            </text>
            <text x={ox + 8} y="38" className="fill-slate-400 text-[9px] font-mono">
              Im
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              De Moivre Power Chain (r^k∠kθ)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Unit circle dashed (r = 1)
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-[11px] font-mono">
            {calc.powers.map((p) => (
              <div
                key={p.k}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">z^{p.k}</div>
                <div className="font-semibold text-[var(--foreground)]">
                  {p.rk.toFixed(2)}∠{p.deg}°
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Modulus (r = |z|)</span>
              <span className="font-mono text-[var(--foreground)]">{r.toFixed(2)} units</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.5}
              step={0.05}
              value={r}
              onChange={(e) => setR(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Argument Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{thetaDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={3}
              value={thetaDeg}
              onChange={(e) => setThetaDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Exponent Power (n)</span>
              <span className="font-mono text-[var(--foreground)]">n = {n}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`De Moivre Spiral: r^${n} = ${calc.rn.toFixed(2)} at ${n * thetaDeg}°`}
      dynamicInsightBody={
        r > 1.02
          ? `Since |z| = ${r.toFixed(2)} > 1, each multiplication spirals outward by factor ${r.toFixed(2)} and rotates counter-clockwise by ${thetaDeg}°.`
          : r < 0.98
            ? `Since |z| = ${r.toFixed(2)} < 1, successive powers spiral inward toward the origin while rotating by ${thetaDeg}° each step.`
            : `On the unit circle (r = 1), powers stay on the circle and simply step around by ${thetaDeg}° per power.`
      }
      observationSummary={`De Moivre: z=${r.toFixed(2)}@${thetaDeg}°, n=${n}, z^n=${calc.rn.toFixed(2)}@${n * thetaDeg}°`}
      onSaveObservation={onSaveObservation}
    />
  );
}
