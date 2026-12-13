import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface AcRlcImpedanceResonanceSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function AcRlcImpedanceResonanceSim({ onSaveObservation }: AcRlcImpedanceResonanceSimProps) {
  const topic = TOPIC_MAP["ac-rlc-impedance-resonance"];
  const [freqHz, setFreqHz] = useState(160);
  const [resOhm, setResOhm] = useState(40);
  const [indMh, setIndMh] = useState(50);
  const [capUf, setCapUf] = useState(20);
  const [vRms, setVRms] = useState(24);
  const [phaseTick, setPhaseTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseTick((p) => (p + dt * 2.4) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const calc = useMemo(() => {
    const lH = indMh * 1e-3;
    const cF = capUf * 1e-6;
    const omega = 2 * Math.PI * freqHz;
    const xl = omega * lH;
    const xc = 1 / Math.max(1e-6, omega * cF);
    const netX = xl - xc;
    const z = Math.sqrt(resOhm * resOhm + netX * netX);
    const iRms = vRms / Math.max(0.1, z);
    const f0 = 1 / (2 * Math.PI * Math.sqrt(lH * cF));
    const phiDeg = (Math.atan2(netX, resOhm) * 180) / Math.PI;
    const vr = iRms * resOhm;
    const vl = iRms * xl;
    const vc = iRms * xc;
    const powerFactor = Math.cos((phiDeg * Math.PI) / 180);
    return { xl, xc, netX, z, iRms, f0, phiDeg, vr, vl, vc, powerFactor };
  }, [capUf, freqHz, indMh, resOhm, vRms]);

  const maxF = 400;
  const resonanceCurve = useMemo(() => {
    const lH = indMh * 1e-3;
    const cF = capUf * 1e-6;
    const maxI = vRms / resOhm;
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const f = 20 + (i / 80) * (maxF - 20);
      const w = 2 * Math.PI * f;
      const z = Math.sqrt(resOhm * resOhm + Math.pow(w * lH - 1 / (w * cF), 2));
      const cur = vRms / z;
      const x = 44 + ((f - 20) / (maxF - 20)) * 526;
      const y = 132 - Math.min(1, cur / Math.max(0.05, maxI)) * 104;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [capUf, indMh, resOhm, vRms]);

  const maxI = vRms / resOhm;
  const curX = 44 + ((freqHz - 20) / (maxF - 20)) * 526;
  const curY = 132 - Math.min(1, calc.iRms / Math.max(0.05, maxI)) * 104;
  const resX = 44 + ((Math.min(maxF, Math.max(20, calc.f0)) - 20) / (maxF - 20)) * 526;

  // Phasor scale
  const vMax = Math.max(vRms * 1.4, calc.vr, calc.vl, calc.vc, 10);
  const phScale = 74 / vMax;
  const cx = 420;
  const cy = 148;
  const vrPx = calc.vr * phScale;
  const vlPx = calc.vl * phScale;
  const vcPx = calc.vc * phScale;
  const netPx = (calc.vl - calc.vc) * phScale;

  const isNearResonance = Math.abs(freqHz - calc.f0) <= 10;

  const metrics: MetricSnapshot[] = [
    { label: "Impedance (Z)", value: calc.z.toFixed(1), unit: "Ω" },
    { label: "Current (I_rms)", value: (calc.iRms * 1000).toFixed(0), unit: "mA" },
    { label: "Resonance (f₀)", value: calc.f0.toFixed(1), unit: "Hz" },
    {
      label: "Phase Angle (φ)",
      value: `${calc.phiDeg >= 0 ? "+" : ""}${calc.phiDeg.toFixed(1)}°`,
      unit: `PF ${calc.powerFactor.toFixed(2)}`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setFreqHz(160);
        setResOhm(40);
        setIndMh(50);
        setCapUf(20);
        setVRms(24);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="AC RLC series circuit and voltage phasor diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              AC Series RLC Circuit · V_rms = {vRms} V · f = {freqHz} Hz · f₀ = {calc.f0.toFixed(1)}{" "}
              Hz
            </text>

            {/* Circuit Loop */}
            <rect
              x="38"
              y="64"
              width="236"
              height="162"
              rx="12"
              fill="none"
              stroke="#475569"
              strokeWidth="3"
            />
            {/* Animated AC current wave carrier dots */}
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const frac =
                (idx / 6 + Math.sin(phaseTick) * 0.08 * (calc.iRms / Math.max(0.1, maxI)) + 1) % 1;
              const px = 46 + frac * 220;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy="226"
                  r="3.5"
                  fill={isNearResonance ? "#10B981" : "#38BDF8"}
                />
              );
            })}

            {/* AC Source Left */}
            <circle cx="38" cy="145" r="20" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
            <path
              d="M 27 145 Q 32 135 38 145 T 49 145"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2"
            />
            <text
              x="38"
              y="180"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              {vRms}V AC
            </text>

            {/* Resistor Top */}
            <rect
              x="74"
              y="52"
              width="56"
              height="24"
              rx="5"
              fill="#1E293B"
              stroke="#FB923C"
              strokeWidth="2"
            />
            <text
              x="102"
              y="68"
              textAnchor="middle"
              className="fill-orange-300 text-[10px] font-mono"
            >
              R={resOhm}Ω
            </text>

            {/* Inductor Top Right */}
            <rect
              x="150"
              y="52"
              width="60"
              height="24"
              rx="5"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text x="180" y="68" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              X_L={calc.xl.toFixed(0)}Ω
            </text>

            {/* Capacitor Right */}
            <rect
              x="242"
              y="128"
              width="64"
              height="34"
              rx="5"
              fill="#1E293B"
              stroke="#A78BFA"
              strokeWidth="2"
            />
            <text
              x="274"
              y="149"
              textAnchor="middle"
              className="fill-violet-300 text-[10px] font-mono"
            >
              X_C={calc.xc.toFixed(0)}Ω
            </text>

            {/* Voltage Bar Summary inside loop */}
            <text
              x="156"
              y="116"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              V_R={calc.vr.toFixed(1)}V · V_L={calc.vl.toFixed(1)}V · V_C={calc.vc.toFixed(1)}V
            </text>
            <text
              x="156"
              y="198"
              textAnchor="middle"
              className={`text-[11px] font-mono font-semibold ${isNearResonance ? "fill-emerald-400" : "fill-slate-300"}`}
            >
              {isNearResonance
                ? "RESONANCE (X_L ≈ X_C, Z = R)"
                : calc.xl > calc.xc
                  ? "Inductive (V leads I)"
                  : "Capacitive (I leads V)"}
            </text>

            {/* Phasor Diagram Panel */}
            <rect
              x="330"
              y="42"
              width="226"
              height="214"
              rx="14"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <text x="344" y="62" className="fill-slate-200 text-[11px] font-mono font-semibold">
              Voltage Phasor Triangle
            </text>

            {/* Axes */}
            <line x1="352" y1={cy} x2="538" y2={cy} stroke="#334155" strokeDasharray="3 3" />
            <line x1={cx} y1="74" x2={cx} y2="232" stroke="#334155" strokeDasharray="3 3" />

            {/* V_R horizontal */}
            <line x1={cx} y1={cy} x2={cx + vrPx} y2={cy} stroke="#FB923C" strokeWidth="3.5" />
            {/* V_L up */}
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy - vlPx}
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            {/* V_C down */}
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy + vcPx}
              stroke="#A78BFA"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            {/* Net V_L - V_C vertical */}
            <line
              x1={cx + vrPx}
              y1={cy}
              x2={cx + vrPx}
              y2={cy - netPx}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Resultant V_source */}
            <line
              x1={cx}
              y1={cy}
              x2={cx + vrPx}
              y2={cy - netPx}
              stroke="#10B981"
              strokeWidth="3.5"
            />
            <circle cx={cx + vrPx} cy={cy - netPx} r="4.5" fill="#10B981" />

            <text x={cx + vrPx + 6} y={cy + 14} className="fill-orange-300 text-[10px] font-mono">
              V_R
            </text>
            <text x={cx - 24} y={cy - vlPx + 4} className="fill-sky-300 text-[10px] font-mono">
              V_L
            </text>
            <text x={cx - 24} y={cy + vcPx + 4} className="fill-violet-300 text-[10px] font-mono">
              V_C
            </text>
            <text x="344" y="244" className="fill-emerald-300 text-[10px] font-mono">
              |V_S| = √(V_R² + (V_L−V_C)²) = {vRms}V
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              RLC Resonance Curve: Current Amplitude I(f)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Peak f₀ = {calc.f0.toFixed(1)} Hz · I_max = {((vRms / resOhm) * 1000).toFixed(0)} mA
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="RLC current resonance curve vs frequency"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1={resX} y1="22" x2={resX} y2="132" stroke="#10B981" strokeDasharray="3 3" />
            <path d={resonanceCurve} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <circle
              cx={curX}
              cy={curY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              20 Hz
            </text>
            <text
              x={resX}
              y="144"
              textAnchor="middle"
              className="fill-emerald-400 text-[10px] font-mono"
            >
              f₀={calc.f0.toFixed(0)} Hz
            </text>
            <text x="570" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {maxF} Hz
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">AC Frequency (f)</span>
              <span className="font-mono text-[var(--foreground)]">{freqHz} Hz</span>
            </div>
            <input
              type="range"
              min={20}
              max={400}
              step={2}
              value={freqHz}
              onChange={(e) => setFreqHz(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Resistance (R)</span>
              <span className="font-mono text-[var(--foreground)]">{resOhm} Ω</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={resOhm}
              onChange={(e) => setResOhm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Inductance (L)</span>
              <span className="font-mono text-[var(--foreground)]">{indMh} mH</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={indMh}
              onChange={(e) => setIndMh(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Capacitance (C)</span>
              <span className="font-mono text-[var(--foreground)]">{capUf} μF</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={capUf}
              onChange={(e) => setCapUf(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        isNearResonance
          ? "Series Resonance Locked (X_L ≈ X_C)"
          : calc.xl > calc.xc
            ? "Inductive Regime (X_L > X_C)"
            : "Capacitive Regime (X_C > X_L)"
      }
      dynamicInsightBody={`At f = ${freqHz} Hz, inductive reactance X_L = ${calc.xl.toFixed(1)} Ω vs capacitive reactance X_C = ${calc.xc.toFixed(1)} Ω yields total impedance Z = ${calc.z.toFixed(1)} Ω and current ${(calc.iRms * 1000).toFixed(0)} mA.`}
      observationSummary={`f=${freqHz}Hz, R=${resOhm}Ω, L=${indMh}mH, C=${capUf}μF -> Z=${calc.z.toFixed(1)}Ω, I=${(calc.iRms * 1000).toFixed(0)}mA, f0=${calc.f0.toFixed(1)}Hz`}
      onSaveObservation={onSaveObservation}
    />
  );
}
