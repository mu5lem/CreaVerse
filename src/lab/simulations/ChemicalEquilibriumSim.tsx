import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ChemicalEquilibriumSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ChemicalEquilibriumSim({ onSaveObservation }: ChemicalEquilibriumSimProps) {
  const topic = TOPIC_MAP["chemical-equilibrium"];
  // Endothermic forward: N2O4 (colorless) + heat <-> 2 NO2 (red-brown)
  const [tempK, setTempK] = useState(298);
  const [pressureAtm, setPressureAtm] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  // Compute equilibrium Kc(T) = 0.0059 * exp(6.8 * (1 - 298/T)) scaled for clarity
  const kc = useMemo(() => 0.18 * Math.exp(6.2 * (1 - 298 / tempK)), [tempK]);

  // Solve equilibrium mole fraction for total P: alpha^2 * 4P / (1 - alpha^2) = Kp ~ Kc * T/298
  const { no2Frac, n2o4Frac } = useMemo(() => {
    const kp = kc * (tempK / 298);
    const alpha = Math.sqrt(kp / (kp + 4 * pressureAtm));
    const totalMoles = 1 + alpha;
    return {
      no2Frac: (2 * alpha) / totalMoles,
      n2o4Frac: (1 - alpha) / totalMoles,
    };
  }, [kc, pressureAtm, tempK]);

  const pistonHeightFrac = useMemo(
    () => Math.max(0.32, Math.min(0.85, 0.85 / Math.sqrt(pressureAtm))),
    [pressureAtm],
  );

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt;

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

      // Gas syringe cylinder
      const cx = w * 0.2;
      const cw = w * 0.6;
      const botY = h * 0.88;
      const maxH = h * 0.72;
      const curH = maxH * pistonHeightFrac;
      const topY = botY - curH;

      // NO2 brown tint proportional to NO2 concentration
      const brownAlpha = Math.min(0.78, 0.1 + no2Frac * 0.75 * Math.sqrt(pressureAtm));
      ctx.fillStyle = `rgba(180, 83, 9, ${brownAlpha})`;
      ctx.fillRect(cx, topY, cw, curH);

      // Cylinder walls + movable piston
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx, botY - maxH, cw, maxH);
      ctx.fillStyle = "#475569";
      ctx.fillRect(cx + 2, topY - 12, cw - 4, 12);

      // Molecules (pair = N2O4 gray-blue, single = NO2 orange-brown)
      const totalDots = 34;
      const nNO2 = Math.round(totalDots * no2Frac);
      const spd = (tempK / 298) * 1.4;

      for (let i = 0; i < totalDots; i++) {
        const px =
          cx +
          18 +
          ((Math.sin(i * 3.1 + tRef.current * spd * (1 + (i % 3) * 0.2)) + 1) / 2) * (cw - 36);
        const py =
          topY +
          14 +
          ((Math.cos(i * 2.7 + tRef.current * spd * (1 + (i % 2) * 0.3)) + 1) / 2) * (curH - 28);
        if (i < nNO2) {
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = "#F97316";
          ctx.fill();
        } else {
          ctx.fillStyle = "#CBD5E1";
          ctx.beginPath();
          ctx.arc(px - 3, py, 4, 0, Math.PI * 2);
          ctx.arc(px + 3, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText("Colorless N₂O₄ (Pairs)  ⇌  2 Brown NO₂ (Singles)", cx, 24);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, no2Frac, pistonHeightFrac, pressureAtm, tempK]);

  // Concentration curve vs temperature
  const shiftCurve = useMemo(() => {
    const pts: string[] = [];
    for (let t = 250; t <= 420; t += 8) {
      const k = 0.18 * Math.exp(6.2 * (1 - 298 / t));
      const kp = k * (t / 298);
      const alpha = Math.sqrt(kp / (kp + 4 * pressureAtm));
      const f = (2 * alpha) / (1 + alpha);
      const x = 44 + ((t - 250) / 170) * 530;
      const y = 132 - f * 106;
      pts.push(`${t === 250 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [pressureAtm]);

  const metrics: MetricSnapshot[] = [
    { label: "NO₂ (Brown)", value: `${Math.round(no2Frac * 100)}`, unit: "%" },
    { label: "N₂O₄ (Colorless)", value: `${Math.round(n2o4Frac * 100)}`, unit: "%" },
    { label: "Equilibrium K_c", value: kc.toFixed(2), unit: undefined },
    {
      label: "Shift Direction",
      value: no2Frac > 0.5 ? "Products (Right)" : "Reactants (Left)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTempK(298);
        setPressureAtm(1.0);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              NO₂ Mole Fraction vs. Temperature (at {pressureAtm.toFixed(1)} atm)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Endothermic Forward ΔH &gt; 0
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Le Chatelier temperature curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={shiftCurve} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle
              cx={44 + ((tempK - 250) / 170) * 530}
              cy={132 - no2Frac * 106}
              r="5.5"
              fill="#0284C7"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              250 K (Cold)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              420 K (Hot)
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
              max={420}
              step={5}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Total Pressure (P)</span>
              <span className="font-mono text-[var(--foreground)]">
                {pressureAtm.toFixed(1)} atm
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={5.0}
              step={0.25}
              value={pressureAtm}
              onChange={(e) => setPressureAtm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Equilibrium: ${Math.round(no2Frac * 100)}% NO₂ · ${Math.round(n2o4Frac * 100)}% N₂O₄`}
      dynamicInsightBody={`Raising temperature adds heat to the endothermic forward reaction, turning the gas deeper brown (NO₂). Compressing to ${pressureAtm.toFixed(
        1,
      )} atm favors the 1-mole N₂O₄ side to relieve pressure.`}
      observationSummary={`${tempK}K, ${pressureAtm.toFixed(1)} atm -> ${Math.round(no2Frac * 100)}% NO₂ (Kc=${kc.toFixed(2)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
