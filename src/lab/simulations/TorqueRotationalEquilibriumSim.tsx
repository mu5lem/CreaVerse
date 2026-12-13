import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface TorqueRotationalEquilibriumSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function TorqueRotationalEquilibriumSim({
  onSaveObservation,
}: TorqueRotationalEquilibriumSimProps) {
  const topic = TOPIC_MAP["torque-rotational-equilibrium"];
  const [mLeft, setMLeft] = useState(400);
  const [dLeft, setDLeft] = useState(30);
  const [mRight, setMRight] = useState(300);
  const [dRight, setDRight] = useState(40);

  const calc = useMemo(() => {
    const g = 9.81;
    const fLeft = (mLeft / 1000) * g;
    const fRight = (mRight / 1000) * g;
    const tauCCW = fLeft * (dLeft / 100);
    const tauCW = fRight * (dRight / 100);
    const netTau = tauCW - tauCCW;
    const balanced = Math.abs(netTau) < 0.04;
    const tiltDeg = balanced ? 0 : Math.max(-18, Math.min(18, netTau * 14));
    const reactionN = fLeft + fRight;
    return { fLeft, fRight, tauCCW, tauCW, netTau, balanced, tiltDeg, reactionN };
  }, [mLeft, dLeft, mRight, dRight]);

  const metrics: MetricSnapshot[] = [
    { label: "CCW Torque (Left)", value: calc.tauCCW.toFixed(3), unit: "N·m" },
    { label: "CW Torque (Right)", value: calc.tauCW.toFixed(3), unit: "N·m" },
    {
      label: "Net Torque (Στ)",
      value: `${calc.netTau >= 0 ? "+" : ""}${calc.netTau.toFixed(3)}`,
      unit: "N·m",
    },
    {
      label: "Beam State",
      value: calc.balanced ? "Balanced" : calc.netTau > 0 ? "Tilts Right" : "Tilts Left",
      unit: `${calc.reactionN.toFixed(1)}N up`,
    },
  ];

  const pxPerCm = 4.2;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMLeft(400);
        setDLeft(30);
        setMRight(300);
        setDRight(40);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Meter rule rotational equilibrium on fulcrum"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Meter Rule Principle of Moments · ∑τ_ccw = {calc.tauCCW.toFixed(3)} N·m · ∑τ_cw ={" "}
              {calc.tauCW.toFixed(3)} N·m
            </text>

            {/* Fulcrum Stand */}
            <polygon
              points="280,152 260,225 300,225"
              fill="#475569"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <line x1="220" y1="225" x2="340" y2="225" stroke="#64748B" strokeWidth="3" />

            {/* Rotating Meter Rule around (280, 152) */}
            <g transform={`rotate(${calc.tiltDeg} 280 152)`}>
              <rect
                x="65"
                y="142"
                width="430"
                height="14"
                rx="2"
                fill="#F59E0B"
                stroke="#FEF08A"
                strokeWidth="1.2"
              />
              {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((cm) => (
                <line
                  key={cm}
                  x1={280 + cm * pxPerCm}
                  y1="142"
                  x2={280 + cm * pxPerCm}
                  y2="150"
                  stroke="#78350F"
                  strokeWidth="1.2"
                />
              ))}

              {/* Left Hanging Weight */}
              <line
                x1={280 - dLeft * pxPerCm}
                y1="156"
                x2={280 - dLeft * pxPerCm}
                y2="190"
                stroke="#38BDF8"
                strokeWidth="2"
              />
              <rect
                x={280 - dLeft * pxPerCm - 18}
                y="190"
                width="36"
                height={16 + mLeft / 35}
                rx="3"
                fill="#38BDF8"
              />
              <text
                x={280 - dLeft * pxPerCm}
                y="132"
                textAnchor="middle"
                className="fill-sky-300 text-[10px] font-mono"
              >
                {mLeft}g @ {dLeft}cm
              </text>

              {/* Right Hanging Weight */}
              <line
                x1={280 + dRight * pxPerCm}
                y1="156"
                x2={280 + dRight * pxPerCm}
                y2="190"
                stroke="#10B981"
                strokeWidth="2"
              />
              <rect
                x={280 + dRight * pxPerCm - 18}
                y="190"
                width="36"
                height={16 + mRight / 35}
                rx="3"
                fill="#10B981"
              />
              <text
                x={280 + dRight * pxPerCm}
                y="132"
                textAnchor="middle"
                className="fill-emerald-300 text-[10px] font-mono"
              >
                {mRight}g @ {dRight}cm
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Torque Balance Comparison (m₁·d₁ vs m₂·d₂)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.balanced ? "Equilibrium Reached!" : "Adjust mass or moment arm to balance"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Left Moment Product (m₁ × d₁)
              </div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {mLeft * dLeft} g·cm
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Right Moment Product (m₂ × d₂)
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {mRight * dRight} g·cm
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Left Mass</span>
                <span className="font-mono">{mLeft} g</span>
              </div>
              <input
                type="range"
                min={100}
                max={800}
                step={50}
                value={mLeft}
                onChange={(e) => setMLeft(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Left Arm (d₁)</span>
                <span className="font-mono">{dLeft} cm</span>
              </div>
              <input
                type="range"
                min={5}
                max={45}
                step={5}
                value={dLeft}
                onChange={(e) => setDLeft(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Right Mass</span>
                <span className="font-mono">{mRight} g</span>
              </div>
              <input
                type="range"
                min={100}
                max={800}
                step={50}
                value={mRight}
                onChange={(e) => setMRight(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Right Arm (d₂)</span>
                <span className="font-mono">{dRight} cm</span>
              </div>
              <input
                type="range"
                min={5}
                max={45}
                step={5}
                value={dRight}
                onChange={(e) => setDRight(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.balanced ? "Static Rotational Equilibrium Verified" : "Unbalanced Net Moment"
      }
      dynamicInsightBody={
        calc.balanced
          ? `${mLeft} g at ${dLeft} cm balances ${mRight} g at ${dRight} cm because both produce equal and opposite moments (${calc.tauCCW.toFixed(3)} N·m) around the fulcrum.`
          : `Net torque is ${calc.netTau.toFixed(3)} N·m, rotating the beam ${calc.netTau > 0 ? "clockwise" : "counter-clockwise"}. Balance occurs when m₁·d₁ = m₂·d₂.`
      }
      observationSummary={`Torque Balance: m1=${mLeft}g@${dLeft}cm, m2=${mRight}g@${dRight}cm, netTau=${calc.netTau.toFixed(3)}N·m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
