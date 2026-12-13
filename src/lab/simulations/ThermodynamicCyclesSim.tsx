import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ThermodynamicCyclesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ThermodynamicCyclesSim({ onSaveObservation }: ThermodynamicCyclesSimProps) {
  const topic = TOPIC_MAP["thermodynamic-cycles"];
  const [tHot, setTHot] = useState(650); // K
  const [tCold, setTCold] = useState(300); // K
  const [compRatio, setCompRatio] = useState(2.2); // V2/V1 isothermal expansion ratio
  const [cycleU, setCycleU] = useState(0.2); // 0..1 position around 4 strokes
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCycleU((u) => (u + dt * 0.22) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const gamma = 5 / 3; // monatomic ideal gas
  const carnotEffPct = (1 - tCold / tHot) * 100;

  // Corner states (nR = 1 normalized): V1=1.0, V2=compRatio, V3=V2*(Th/Tc)^(1/(g-1)), V4=V1*(Th/Tc)^(1/(g-1))
  const states = useMemo(() => {
    const v1 = 1.0;
    const v2 = compRatio;
    const adFactor = Math.pow(tHot / tCold, 1 / (gamma - 1));
    const v3 = v2 * adFactor;
    const v4 = v1 * adFactor;
    return {
      v1,
      v2,
      v3,
      v4,
      p1: tHot / v1,
      p2: tHot / v2,
      p3: tCold / v3,
      p4: tCold / v4,
    };
  }, [compRatio, gamma, tCold, tHot]);

  // Net work W = nR (T_H - T_C) ln(V2/V1)
  const qIn = tHot * 8.314 * Math.log(compRatio); // J/mol
  const netWork = (tHot - tCold) * 8.314 * Math.log(compRatio);

  // Current point along the 4-stroke cycle
  const current = useMemo(() => {
    const u = cycleU;
    if (u < 0.25) {
      const s = u / 0.25;
      const v = states.v1 * Math.pow(states.v2 / states.v1, s);
      return { v, p: tHot / v, temp: tHot, stroke: "1→2 Isothermal Expansion (Heat In)" };
    }
    if (u < 0.5) {
      const s = (u - 0.25) / 0.25;
      const v = states.v2 * Math.pow(states.v3 / states.v2, s);
      const t = tHot * Math.pow(states.v2 / v, gamma - 1);
      return { v, p: t / v, temp: t, stroke: "2→3 Adiabatic Expansion (Q = 0)" };
    }
    if (u < 0.75) {
      const s = (u - 0.5) / 0.25;
      const v = states.v3 * Math.pow(states.v4 / states.v3, s);
      return { v, p: tCold / v, temp: tCold, stroke: "3→4 Isothermal Compression (Heat Out)" };
    }
    const s = (u - 0.75) / 0.25;
    const v = states.v4 * Math.pow(states.v1 / states.v4, s);
    const t = tCold * Math.pow(states.v4 / v, gamma - 1);
    return { v, p: t / v, temp: t, stroke: "4→1 Adiabatic Compression (Q = 0)" };
  }, [cycleU, gamma, states, tCold, tHot]);

  // Build P-V loop path in SVG space [44..574] x [22..132]
  const pvLoop = useMemo(() => {
    const maxV = Math.max(8, states.v3 * 1.08);
    const maxP = Math.max(800, states.p1 * 1.1);
    const mx = (v: number) => 44 + (v / maxV) * 520;
    const my = (p: number) => 132 - (p / maxP) * 106;

    const pts: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const v = states.v1 * Math.pow(states.v2 / states.v1, i / 12);
      pts.push(`${i === 0 ? "M" : "L"} ${mx(v).toFixed(1)} ${my(tHot / v).toFixed(1)}`);
    }
    for (let i = 1; i <= 12; i++) {
      const v = states.v2 * Math.pow(states.v3 / states.v2, i / 12);
      const t = tHot * Math.pow(states.v2 / v, gamma - 1);
      pts.push(`L ${mx(v).toFixed(1)} ${my(t / v).toFixed(1)}`);
    }
    for (let i = 1; i <= 12; i++) {
      const v = states.v3 * Math.pow(states.v4 / states.v3, i / 12);
      pts.push(`L ${mx(v).toFixed(1)} ${my(tCold / v).toFixed(1)}`);
    }
    for (let i = 1; i <= 12; i++) {
      const v = states.v4 * Math.pow(states.v1 / states.v4, i / 12);
      const t = tCold * Math.pow(states.v4 / v, gamma - 1);
      pts.push(`L ${mx(v).toFixed(1)} ${my(t / v).toFixed(1)}`);
    }
    pts.push("Z");
    return { d: pts.join(" "), cx: mx(current.v), cy: my(current.p) };
  }, [current.p, current.v, gamma, states, tCold, tHot]);

  const pistonFrac = Math.min(0.92, Math.max(0.14, current.v / states.v3));

  const metrics: MetricSnapshot[] = [
    { label: "Carnot Efficiency (η)", value: carnotEffPct.toFixed(1), unit: "%" },
    { label: "Net Work / Cycle", value: Math.round(netWork).toString(), unit: "J/mol" },
    { label: "Heat Absorbed (Q_H)", value: Math.round(qIn).toString(), unit: "J/mol" },
    { label: "Gas Temp (T)", value: `${Math.round(current.temp)}`, unit: "K" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setTHot(650);
        setTCold(300);
        setCompRatio(2.2);
        setCycleU(0.2);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 640 260"
            className="w-full h-full"
            role="img"
            aria-label="Carnot heat engine cylinder and reservoir"
          >
            {/* Cylinder on left */}
            <rect
              x="90"
              y="34"
              width="170"
              height="190"
              fill="rgba(15, 23, 42, 0.9)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {/* Gas chamber */}
            <rect
              x="92"
              y={222 - pistonFrac * 162}
              width="166"
              height={pistonFrac * 162}
              fill={current.temp > 480 ? "rgba(249, 115, 22, 0.38)" : "rgba(56, 189, 248, 0.32)"}
            />
            {/* Piston head */}
            <rect
              x="92"
              y={210 - pistonFrac * 162}
              width="166"
              height="12"
              fill="#64748B"
              stroke="#E2E8F0"
            />
            <line
              x1="175"
              y1="16"
              x2="175"
              y2={210 - pistonFrac * 162}
              stroke="#CBD5E1"
              strokeWidth="6"
            />

            {/* Reservoir thermal pad underneath */}
            <rect
              x="90"
              y="228"
              width="170"
              height="14"
              rx="4"
              fill={
                cycleU < 0.25 ? "#EF4444" : cycleU >= 0.5 && cycleU < 0.75 ? "#0284C7" : "#334155"
              }
            />

            {/* Energy flow schematic on right */}
            <rect x="330" y="36" width="240" height="44" rx="10" fill="#7F1D1D" stroke="#F87171" />
            <text x="450" y="63" textAnchor="middle" className="fill-white text-xs font-mono">
              Hot Reservoir T_H = {tHot} K
            </text>

            <circle cx="450" cy="134" r="28" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
            <text x="450" y="138" textAnchor="middle" className="fill-amber-300 text-xs font-mono">
              W = {Math.round(netWork)}J
            </text>

            <rect x="330" y="186" width="240" height="44" rx="10" fill="#0C4A6E" stroke="#38BDF8" />
            <text x="450" y="213" textAnchor="middle" className="fill-white text-xs font-mono">
              Cold Reservoir T_C = {tCold} K
            </text>

            <text
              x="175"
              y="256"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-semibold"
            >
              {current.stroke}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Pressure–Volume (P–V) Carnot Cycle Loop (Enclosed Area = Net Work W)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              η_max = {carnotEffPct.toFixed(1)}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Carnot PV diagram"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={pvLoop.d}
              fill="rgba(217, 119, 6, 0.22)"
              stroke="var(--ember)"
              strokeWidth="2.3"
            />
            <circle
              cx={pvLoop.cx}
              cy={pvLoop.cy}
              r="5.5"
              fill="#0284C7"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Volume V →
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Hot Reservoir (T_H)</span>
              <span className="font-mono text-[var(--foreground)]">{tHot} K</span>
            </div>
            <input
              type="range"
              min={Math.max(400, tCold + 80)}
              max={900}
              step={10}
              value={tHot}
              onChange={(e) => setTHot(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cold Reservoir (T_C)</span>
              <span className="font-mono text-[var(--foreground)]">{tCold} K</span>
            </div>
            <input
              type="range"
              min={150}
              max={Math.min(450, tHot - 80)}
              step={10}
              value={tCold}
              onChange={(e) => setTCold(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Isothermal Expansion Ratio (V₂/V₁)
              </span>
              <span className="font-mono text-[var(--foreground)]">{compRatio.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={1.4}
              max={3.5}
              step={0.1}
              value={compRatio}
              onChange={(e) => setCompRatio(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${current.stroke}`}
      dynamicInsightBody={`Operating between ${tHot} K and ${tCold} K caps ideal thermal efficiency at ${carnotEffPct.toFixed(
        1,
      )}%. Only the ${Math.round(netWork)} J/mol enclosed inside the P–V loop becomes useful mechanical work.`}
      observationSummary={`T_H=${tHot}K, T_C=${tCold}K, V₂/V₁=${compRatio.toFixed(1)} -> η=${carnotEffPct.toFixed(
        1,
      )}%, W=${Math.round(netWork)} J/mol`}
      onSaveObservation={onSaveObservation}
    />
  );
}
