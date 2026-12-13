import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BohrEffectSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface RedBloodCell {
  x: number;
  y: number;
  vx: number;
  boundO2: number; // 0..4
}

interface FloatingMolecule {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "O2" | "CO2";
  alpha: number;
}

function computeP50(ph: number, pco2: number, tempC: number) {
  // Standard physiological Bohr + temperature shift around P50 = 26.8 mmHg
  const phFactor = Math.pow(10, -0.48 * (ph - 7.4));
  const co2Factor = 1 + 0.004 * (pco2 - 40);
  const tempFactor = Math.pow(1.045, tempC - 37);
  return Math.max(10, Math.min(68, 26.8 * phFactor * co2Factor * tempFactor));
}

function hillSaturation(po2: number, p50: number, n = 2.7) {
  if (po2 <= 0) return 0;
  const num = Math.pow(po2, n);
  const den = Math.pow(p50, n) + num;
  return (num / den) * 100;
}

export function BohrEffectSim({ onSaveObservation }: BohrEffectSimProps) {
  const topic = TOPIC_MAP["bohr-effect"];

  const [ph, setPh] = useState(7.4);
  const [pco2, setPco2] = useState(40); // mmHg
  const [tempC, setTempC] = useState(37.0); // Celsius
  const [po2Probe, setPo2Probe] = useState(40); // mmHg
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rbcsRef = useRef<RedBloodCell[]>([]);
  const molsRef = useRef<FloatingMolecule[]>([]);

  const p50 = useMemo(() => computeP50(ph, pco2, tempC), [ph, pco2, tempC]);
  const currentSat = useMemo(() => hillSaturation(po2Probe, p50), [po2Probe, p50]);
  const baselineSat = useMemo(() => hillSaturation(po2Probe, 26.8), [po2Probe]);
  const deltaSat = currentSat - baselineSat;

  useEffect(() => {
    // Initialize RBCs and molecules once
    const rbcs: RedBloodCell[] = [];
    for (let i = 0; i < 8; i++) {
      rbcs.push({
        x: i * 110 + 30,
        y: 65 + (i % 2 === 0 ? -12 : 14),
        vx: 48 + (i % 3) * 8,
        boundO2: 4,
      });
    }
    rbcsRef.current = rbcs;

    const mols: FloatingMolecule[] = [];
    for (let i = 0; i < 24; i++) {
      mols.push({
        x: Math.random() * 760,
        y: 120 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 18,
        vy: -10 - Math.random() * 14,
        kind: i % 2 === 0 ? "CO2" : "O2",
        alpha: 0.85,
      });
    }
    molsRef.current = mols;
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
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
      const targetH = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = rect.width;
      const h = rect.height;

      // Update particles when playing
      if (isPlaying) {
        const targetBoundFloat = (currentSat / 100) * 4;
        const flowSpeedScale = po2Probe < 30 ? 1.35 : 1.0;

        rbcsRef.current.forEach((rbc) => {
          rbc.x += rbc.vx * flowSpeedScale * dt;
          if (rbc.x > w + 45) {
            rbc.x = -45;
            rbc.boundO2 = 4; // Re-oxygenated returning from lungs
          }

          // As RBC moves across the tissue capillary (left -> right), saturation approaches equilibrium
          const progress = Math.max(0, Math.min(1, rbc.x / w));
          const expectedO2 = Math.round(4 - progress * (4 - targetBoundFloat));
          if (expectedO2 < rbc.boundO2 && Math.random() < 0.16) {
            rbc.boundO2 -= 1;
            molsRef.current.push({
              x: rbc.x,
              y: rbc.y + 16,
              vx: (Math.random() - 0.5) * 26,
              vy: 28 + Math.random() * 24,
              kind: "O2",
              alpha: 1,
            });
          } else if (expectedO2 > rbc.boundO2 && Math.random() < 0.12) {
            rbc.boundO2 += 1;
          }
        });

        // Tissue CO2 emission scales with pCO2
        if (Math.random() < (pco2 / 80) * 0.28) {
          molsRef.current.push({
            x: 30 + Math.random() * (w - 60),
            y: h - 38,
            vx: (Math.random() - 0.5) * 18,
            vy: -22 - Math.random() * 18,
            kind: "CO2",
            alpha: 1,
          });
        }

        molsRef.current.forEach((m) => {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.alpha -= dt * 0.24;
        });
        molsRef.current = molsRef.current.filter((m) => m.alpha > 0.05 && m.y > 10 && m.y < h - 8);
        if (molsRef.current.length > 75) {
          molsRef.current.splice(0, molsRef.current.length - 75);
        }
      }

      // Draw frame
      ctx.save();
      ctx.scale(dpr, dpr);

      // Background: Tissue bed (bottom) + Capillary lumen (top)
      const vesselBottom = h * 0.58;
      ctx.fillStyle = "#FFF1F2"; // Soft capillary lumen
      ctx.fillRect(0, 0, w, vesselBottom);

      ctx.fillStyle = "#F8FAFC"; // Tissue interstitium
      ctx.fillRect(0, vesselBottom, w, h - vesselBottom);

      // Endothelial vessel wall
      ctx.strokeStyle = "#FDA4AF";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, vesselBottom);
      ctx.lineTo(w, vesselBottom);
      ctx.stroke();

      // Tissue cells along bottom
      const cellCount = Math.max(5, Math.floor(w / 110));
      const cellW = w / cellCount;
      for (let i = 0; i < cellCount; i++) {
        const cx = i * cellW + cellW * 0.5;
        const cy = h - 34;
        ctx.fillStyle = ph < 7.25 ? "#FEF3C7" : "#E2E8F0";
        ctx.strokeStyle = ph < 7.25 ? "#F59E0B" : "#CBD5E1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - cellW * 0.42, cy - 22, cellW * 0.84, 44, 12);
        ctx.fill();
        ctx.stroke();

        // Cell nucleus
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fillStyle = ph < 7.25 ? "#D97706" : "#94A3B8";
        ctx.fill();
      }

      // Draw O2 and CO2 molecules
      molsRef.current.forEach((m) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, m.alpha);
        if (m.kind === "O2") {
          ctx.fillStyle = "#0284C7";
          ctx.beginPath();
          ctx.arc(m.x - 2.5, m.y, 3.2, 0, Math.PI * 2);
          ctx.arc(m.x + 2.5, m.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#D97706";
          ctx.beginPath();
          ctx.arc(m.x, m.y, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = '700 7px "IBM Plex Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText("H⁺", m.x, m.y + 2.5);
        }
        ctx.restore();
      });

      // Draw Red Blood Cells with 4 heme O2 pockets
      rbcsRef.current.forEach((rbc) => {
        const rx = rbc.x;
        const ry = (rbc.y / 140) * vesselBottom;
        ctx.save();
        ctx.translate(rx, ry);

        // RBC body
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = rbc.boundO2 >= 3 ? "#DC2626" : rbc.boundO2 >= 1 ? "#B91C1C" : "#7F1D1D";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#991B1B";
        ctx.stroke();

        // 4 Heme binding sites
        const offsets = [
          [-10, -5],
          [10, -5],
          [-10, 5],
          [10, 5],
        ];
        offsets.forEach(([ox, oy], idx) => {
          const filled = idx < rbc.boundO2;
          ctx.beginPath();
          ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = filled ? "#38BDF8" : "rgba(255,255,255,0.22)";
          ctx.fill();
          if (filled) {
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });

        ctx.restore();
      });

      // Clear region labels
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillStyle = "#881337";
      ctx.fillText("Capillary Bloodstream (Hemoglobin Carriers)", 14, 20);
      ctx.fillStyle = "#475569";
      ctx.fillText(
        ph < 7.25
          ? "Metabolically Active Tissue (High H⁺ / CO₂ -> Rapid O₂ Offloading)"
          : "Resting Tissue Interstitium (O₂ Diffusion Zone)",
        14,
        vesselBottom + 20,
      );

      // Legend top-right
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#0284C7";
      ctx.fillText("● O₂ Molecule", w - 210, 20);
      ctx.fillStyle = "#D97706";
      ctx.fillText("● CO₂ / H⁺ Acid", w - 110, 20);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, currentSat, pco2, ph, po2Probe]);

  // Build Dissociation Curve SVG paths
  const { baselinePath, shiftedPath } = useMemo(() => {
    const buildCurve = (p50Val: number) => {
      const pts: string[] = [];
      for (let p = 0; p <= 105; p += 2) {
        const sat = hillSaturation(p, p50Val);
        const sx = 44 + (p / 105) * 536;
        const sy = 152 - (sat / 100) * 126;
        pts.push(`${p === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
      return pts.join(" ");
    };
    return {
      baselinePath: buildCurve(26.8),
      shiftedPath: buildCurve(p50),
    };
  }, [p50]);

  const probeX = 44 + (po2Probe / 105) * 536;
  const probeY = 152 - (currentSat / 100) * 126;

  const shiftDirection =
    p50 > 28.5
      ? "Right Shift (Lower Affinity)"
      : p50 < 25.0
        ? "Left Shift (Higher Affinity)"
        : "Nominal Baseline";

  const metrics: MetricSnapshot[] = [
    { label: "Hb Saturation (SO₂)", value: currentSat.toFixed(1), unit: "%" },
    { label: "Half-Sat (P₅₀)", value: p50.toFixed(1), unit: "mmHg" },
    {
      label: "Shift vs Normal",
      value: `${deltaSat >= 0 ? "+" : ""}${deltaSat.toFixed(1)}`,
      unit: "%",
    },
    {
      label: "Curve State",
      value: p50 > 28.5 ? "Right Shift" : p50 < 25 ? "Left Shift" : "Nominal",
      unit: undefined,
    },
  ];

  const applyStage = (stage: "alveoli" | "resting" | "sprint") => {
    if (stage === "alveoli") {
      setPh(7.45);
      setPco2(35);
      setTempC(36.8);
      setPo2Probe(100);
    } else if (stage === "resting") {
      setPh(7.4);
      setPco2(40);
      setTempC(37.0);
      setPo2Probe(40);
    } else {
      setPh(7.12);
      setPco2(68);
      setTempC(39.4);
      setPo2Probe(22);
    }
  };

  const dynamicInsight =
    p50 > 29
      ? {
          title: `${shiftDirection} · Enhanced O₂ Delivery`,
          body: `Elevated H⁺ (pH ${ph.toFixed(2)}), CO₂ (${pco2} mmHg), and temperature stabilize deoxyhemoglobin (T-state). At pO₂ = ${po2Probe} mmHg, hemoglobin releases ${Math.abs(
            deltaSat,
          ).toFixed(1)}% additional O₂ compared to baseline.`,
        }
      : p50 < 25
        ? {
            title: `${shiftDirection} · Enhanced O₂ Loading`,
            body: `Alkaline pH (${ph.toFixed(2)}) and low CO₂ stabilize oxyhemoglobin (R-state), increasing oxygen binding in pulmonary capillaries.`,
          }
        : {
            title: "Physiological Resting Equilibrium",
            body: "At pH 7.40 and 37.0 °C, P₅₀ sits near 26.8 mmHg. The steep middle slope (20–50 mmHg) enables rapid O₂ unloading to tissues with modest drops in partial pressure.",
          };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => applyStage("resting")}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[270px] sm:h-[300px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Oxygen–Hemoglobin Dissociation Curve (% Saturation vs. pO₂)
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-[var(--muted-foreground)]">- - Normal (pH 7.4)</span>
              <span
                className={
                  p50 > 28.5 ? "text-rose-600 dark:text-rose-400" : "text-sky-600 dark:text-sky-400"
                }
              >
                — Active Curve (P₅₀ = {p50.toFixed(1)} mmHg)
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 600 176"
            className="w-full h-44 block"
            role="img"
            aria-label="Oxygen hemoglobin dissociation curve"
          >
            {[26, 58, 89, 120, 152].map((yPos, idx) => (
              <g key={yPos}>
                <line
                  x1="44"
                  y1={yPos}
                  x2="580"
                  y2={yPos}
                  stroke="currentColor"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
                <text
                  x="36"
                  y={yPos + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {100 - idx * 25}%
                </text>
              </g>
            ))}

            {[0, 20, 40, 60, 80, 100].map((pVal) => {
              const xPos = 44 + (pVal / 105) * 536;
              return (
                <g key={pVal}>
                  <line
                    x1={xPos}
                    y1="26"
                    x2={xPos}
                    y2="152"
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                  />
                  <text
                    x={xPos}
                    y="168"
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {pVal}
                  </text>
                </g>
              );
            })}

            <line
              x1="44"
              y1="22"
              x2="44"
              y2="152"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="152"
              x2="580"
              y2="152"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />

            <path
              d={baselinePath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.75"
              strokeDasharray="4 4"
            />

            <path
              d={shiftedPath}
              fill="none"
              stroke={p50 > 28.5 ? "#DC2626" : "#0284C7"}
              strokeWidth="2.5"
            />

            <line
              x1={probeX}
              y1="26"
              x2={probeX}
              y2="152"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
              strokeOpacity="0.45"
            />
            <line
              x1="44"
              y1={probeY}
              x2={probeX}
              y2={probeY}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
              strokeOpacity="0.45"
            />
            <circle
              cx={probeX}
              cy={probeY}
              r="5.5"
              fill={p50 > 28.5 ? "#DC2626" : "#0284C7"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text
              x={Math.min(520, probeX + 10)}
              y={Math.max(38, probeY - 8)}
              className="fill-current text-[11px] font-mono font-semibold"
            >
              ({po2Probe} mmHg, {currentSat.toFixed(1)}%)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--muted-foreground)] mb-2">
              Physiological Stages
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => applyStage("alveoli")}
                className="px-2 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
              >
                Alveoli
              </button>
              <button
                type="button"
                onClick={() => applyStage("resting")}
                className="px-2 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
              >
                Resting
              </button>
              <button
                type="button"
                onClick={() => applyStage("sprint")}
                className="px-2 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
              >
                Sprint Acidosis
              </button>
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Tissue pO₂ Probe</span>
              <span className="font-mono text-[var(--foreground)]">{po2Probe} mmHg</span>
            </div>
            <input
              type="range"
              min={5}
              max={105}
              step={1}
              value={po2Probe}
              onChange={(e) => setPo2Probe(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Blood pH Level</span>
              <span className="font-mono text-[var(--foreground)]">{ph.toFixed(2)} pH</span>
            </div>
            <input
              type="range"
              min={6.9}
              max={7.65}
              step={0.01}
              value={ph}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Partial Pressure pCO₂</span>
              <span className="font-mono text-[var(--foreground)]">{pco2} mmHg</span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={1}
              value={pco2}
              onChange={(e) => setPco2(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Body Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min={35.0}
              max={41.0}
              step={0.1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`pH ${ph.toFixed(2)}, pCO₂ = ${pco2} mmHg, pO₂ = ${po2Probe} mmHg -> SO₂ = ${currentSat.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
