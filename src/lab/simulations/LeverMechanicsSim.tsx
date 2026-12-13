import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LeverMechanicsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function LeverMechanicsSim({ onSaveObservation }: LeverMechanicsSimProps) {
  const topic = TOPIC_MAP["lever-mechanics"];

  const [effortForce, setEffortForce] = useState(40); // N
  const [effortArm, setEffortArm] = useState(2.5); // m (left of fulcrum)
  const [loadWeight, setLoadWeight] = useState(100); // N
  const [loadArm, setLoadArm] = useState(1.0); // m (right of fulcrum)

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);

  const effortTorque = useMemo(() => effortForce * effortArm, [effortForce, effortArm]);
  const loadTorque = useMemo(() => loadWeight * loadArm, [loadWeight, loadArm]);
  const netTorque = effortTorque - loadTorque; // positive = effort side (left) drops CCW
  const ima = useMemo(() => effortArm / loadArm, [effortArm, loadArm]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      // Smoothly tilt beam toward net torque (-0.28 rad to +0.28 rad)
      const targetAngle =
        Math.abs(netTorque) < 1.5 ? 0 : Math.max(-0.26, Math.min(0.26, (-netTorque / 120) * 0.26));
      angleRef.current += (targetAngle - angleRef.current) * 0.14;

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

      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);

      const groundY = h * 0.84;
      const fulcrumX = w * 0.5;
      const fulcrumY = groundY - 62;
      const pxPerMeter = Math.min(82, (w * 0.42) / 3);

      // Ground plane
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, groundY);
      ctx.lineTo(w - 24, groundY);
      ctx.stroke();

      // Fulcrum Triangle
      ctx.beginPath();
      ctx.moveTo(fulcrumX, fulcrumY);
      ctx.lineTo(fulcrumX - 28, groundY);
      ctx.lineTo(fulcrumX + 28, groundY);
      ctx.closePath();
      ctx.fillStyle = "#334155";
      ctx.fill();

      // Tilted Lever Beam
      ctx.save();
      ctx.translate(fulcrumX, fulcrumY);
      ctx.rotate(angleRef.current);

      const leftLen = 3.0 * pxPerMeter;
      const rightLen = 3.0 * pxPerMeter;

      ctx.fillStyle = "#D97706";
      ctx.fillRect(-leftLen, -6, leftLen + rightLen, 12);
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-leftLen, -6, leftLen + rightLen, 12);

      // Meter tick marks along beam
      ctx.fillStyle = "#0F172A";
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      for (let m = -3; m <= 3; m++) {
        if (m === 0) continue;
        const tx = m * pxPerMeter;
        ctx.fillRect(tx - 0.75, -6, 1.5, 6);
        ctx.fillText(`${Math.abs(m)}m`, tx, 20);
      }

      // Effort Force Arrow (left side pushing down)
      const ex = -effortArm * pxPerMeter;
      const effortArrowH = 24 + (effortForce / 150) * 44;
      ctx.strokeStyle = "#0284C7";
      ctx.fillStyle = "#0284C7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, -8 - effortArrowH);
      ctx.lineTo(ex, -10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex, -7);
      ctx.lineTo(ex - 6, -17);
      ctx.lineTo(ex + 6, -17);
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Effort ${effortForce}N`, ex, -14 - effortArrowH);

      // Load Mass Box (right side)
      const lx = loadArm * pxPerMeter;
      const boxSize = 22 + (loadWeight / 180) * 24;
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(lx - boxSize / 2, -6 - boxSize, boxSize, boxSize);
      ctx.strokeStyle = "#7F1D1D";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lx - boxSize / 2, -6 - boxSize, boxSize, boxSize);

      ctx.fillStyle = "#991B1B";
      ctx.fillText(`Load ${loadWeight}N`, lx, -14 - boxSize);

      ctx.restore();

      // Status banner top-left
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.fillStyle = Math.abs(netTorque) < 1.5 ? "#059669" : "#0F172A";
      ctx.textAlign = "left";
      const statusText =
        Math.abs(netTorque) < 1.5
          ? "● Balanced Equilibrium (τ_left = τ_right)"
          : netTorque > 0
            ? "◀ Effort Wins (Counter-Clockwise Rotation)"
            : "▶ Load Wins (Clockwise Rotation)";
      ctx.fillText(statusText, 20, 26);

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [effortArm, effortForce, loadArm, loadWeight, netTorque]);

  const maxTorqueBar = Math.max(250, effortTorque, loadTorque);
  const effortBarW = (effortTorque / maxTorqueBar) * 420;
  const loadBarW = (loadTorque / maxTorqueBar) * 420;

  const metrics: MetricSnapshot[] = [
    { label: "Effort Torque (τ_E)", value: effortTorque.toFixed(1), unit: "N·m" },
    { label: "Load Torque (τ_L)", value: loadTorque.toFixed(1), unit: "N·m" },
    { label: "Ideal Mech. Adv.", value: ima.toFixed(2), unit: "×" },
    {
      label: "Balance State",
      value: Math.abs(netTorque) < 1.5 ? "Balanced" : netTorque > 0 ? "Lifting" : "Overloaded",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setEffortForce(40);
        setEffortArm(2.5);
        setLoadWeight(100);
        setLoadArm(1.0);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Torque Comparison (Counter-Clockwise Effort vs. Clockwise Load)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Net τ = {netTorque >= 0 ? "+" : ""}
              {netTorque.toFixed(1)} N·m
            </span>
          </div>
          <svg
            viewBox="0 0 600 94"
            className="w-full h-24 block"
            role="img"
            aria-label="Torque comparison bar chart"
          >
            <text x="12" y="34" className="fill-sky-600 dark:fill-sky-400 text-xs font-mono">
              Effort τ
            </text>
            <rect x="100" y="20" width={effortBarW} height="18" rx="4" fill="#0284C7" />
            <text x={108 + effortBarW} y="34" className="fill-current text-xs font-mono">
              {effortTorque.toFixed(1)} N·m
            </text>

            <text x="12" y="70" className="fill-rose-600 dark:fill-rose-400 text-xs font-mono">
              Load τ
            </text>
            <rect x="100" y="56" width={loadBarW} height="18" rx="4" fill="#DC2626" />
            <text x={108 + loadBarW} y="70" className="fill-current text-xs font-mono">
              {loadTorque.toFixed(1)} N·m
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Effort Force (F_E)</span>
              <span className="font-mono text-[var(--foreground)]">{effortForce} N</span>
            </div>
            <input
              type="range"
              min={10}
              max={150}
              step={5}
              value={effortForce}
              onChange={(e) => setEffortForce(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Effort Arm Distance (d_E)
              </span>
              <span className="font-mono text-[var(--foreground)]">{effortArm.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={effortArm}
              onChange={(e) => setEffortArm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Load Weight (F_L)</span>
              <span className="font-mono text-[var(--foreground)]">{loadWeight} N</span>
            </div>
            <input
              type="range"
              min={20}
              max={180}
              step={5}
              value={loadWeight}
              onChange={(e) => setLoadWeight(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Load Arm Distance (d_L)</span>
              <span className="font-mono text-[var(--foreground)]">{loadArm.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={loadArm}
              onChange={(e) => setLoadArm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Mechanical Advantage = ${ima.toFixed(2)}×`}
      dynamicInsightBody={
        Math.abs(netTorque) < 1.5
          ? `Exact equilibrium! A ${effortForce} N effort at ${effortArm.toFixed(
              1,
            )} m balances a ${loadWeight} N load at ${loadArm.toFixed(1)} m.`
          : netTorque > 0
            ? `Effort torque (${effortTorque.toFixed(1)} N·m) exceeds load torque (${loadTorque.toFixed(
                1,
              )} N·m), lifting the load.`
            : `Load torque (${loadTorque.toFixed(1)} N·m) is larger than effort torque. Increase effort force or slide the effort farther from the fulcrum.`
      }
      observationSummary={`Effort ${effortForce}N @ ${effortArm}m vs Load ${loadWeight}N @ ${loadArm}m -> IMA ${ima.toFixed(2)}x`}
      onSaveObservation={onSaveObservation}
    />
  );
}
