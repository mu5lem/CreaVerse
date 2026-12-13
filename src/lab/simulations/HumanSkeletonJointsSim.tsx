import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HumanSkeletonJointsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HumanSkeletonJointsSim({ onSaveObservation }: HumanSkeletonJointsSimProps) {
  const topic = TOPIC_MAP["human-skeleton-joints"];
  const [elbowAngleDeg, setElbowAngleDeg] = useState(55);
  const [dumbbellKg, setDumbbellKg] = useState(4);

  const calc = useMemo(() => {
    // 0 deg = straight arm (extended), 110 deg = tightly flexed
    const rad = (elbowAngleDeg * Math.PI) / 180;
    const loadWeightN = dumbbellKg * 9.81;
    const forearmLenM = 0.34;
    const bicepInsertM = 0.045;
    // Torque balance around elbow hinge
    const effectiveArm = Math.cos(rad - Math.PI / 2); // peak torque at 90 deg bend
    const loadTorqueNm = loadWeightN * forearmLenM * Math.abs(Math.sin(Math.max(0.15, rad)));
    const bicepForceN = loadTorqueNm / bicepInsertM;
    const bicepsState = elbowAngleDeg > 50 ? "Contracted (Short & Thick)" : "Relaxed (Lengthened)";
    const tricepsState = elbowAngleDeg < 40 ? "Contracted (Extending)" : "Relaxed (Passive)";
    return { rad, loadWeightN, loadTorqueNm, bicepForceN, bicepsState, tricepsState, effectiveArm };
  }, [elbowAngleDeg, dumbbellKg]);

  // Elbow hinge at (205, 195), upper arm vertical from shoulder (205, 65) to elbow (205, 195)
  const shoulder = { x: 205, y: 65 };
  const elbow = { x: 205, y: 195 };
  const foreLen = 145;
  // Angle 0 = straight down-right? Let's make 0 = horizontal/straight down: 0 = pointing down (90deg from +x), wait: human arm vertical upper arm, forearm swings from 15° (nearly straight down) to 130° (flexed up toward shoulder)
  const foreRad = ((90 - elbowAngleDeg) * Math.PI) / 180;
  const hand = {
    x: elbow.x + foreLen * Math.sin(elbowAngleDeg * (Math.PI / 180)),
    y: elbow.y + foreLen * Math.cos(elbowAngleDeg * (Math.PI / 180)),
  };
  void foreRad;

  const bicepBulge = 10 + (elbowAngleDeg / 120) * 14;
  const tricepBulge = 22 - (elbowAngleDeg / 120) * 12;

  const metrics: MetricSnapshot[] = [
    { label: "Elbow Bend Angle", value: `${elbowAngleDeg}°`, unit: "flexion" },
    { label: "Load Torque", value: calc.loadTorqueNm.toFixed(1), unit: "N·m" },
    { label: "Biceps Pull Force", value: calc.bicepForceN.toFixed(0), unit: "N" },
    {
      label: "Active Muscle",
      value: elbowAngleDeg >= 45 ? "Biceps Pull" : "Triceps Extend",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setElbowAngleDeg(55);
        setDumbbellKg(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Human arm hinge joint with antagonistic biceps and triceps"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Hinge Joint Lever · Biceps: {calc.bicepsState} · Triceps: {calc.tricepsState}
            </text>

            {/* Biceps (front of humerus, contracts to pull radius up) */}
            <path
              d={`M ${shoulder.x + 8} ${shoulder.y + 18} Q ${shoulder.x + 12 + bicepBulge} 130 ${elbow.x + 28 * Math.sin((elbowAngleDeg * Math.PI) / 180)} ${elbow.y + 28 * Math.cos((elbowAngleDeg * Math.PI) / 180)}`}
              fill="none"
              stroke="#EC4899"
              strokeWidth={4 + (elbowAngleDeg / 120) * 7}
              strokeLinecap="round"
            />
            {/* Triceps (back of humerus, contracts to extend) */}
            <path
              d={`M ${shoulder.x - 10} ${shoulder.y + 22} Q ${shoulder.x - 10 - tricepBulge} 135 ${elbow.x - 8} ${elbow.y + 8}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={4 + ((120 - elbowAngleDeg) / 120) * 6}
              strokeLinecap="round"
            />

            {/* Humerus bone */}
            <line
              x1={shoulder.x}
              y1={shoulder.y}
              x2={elbow.x}
              y2={elbow.y}
              stroke="#E2E8F0"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {/* Radius/Ulna forearm */}
            <line
              x1={elbow.x}
              y1={elbow.y}
              x2={hand.x}
              y2={hand.y}
              stroke="#CBD5E1"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Elbow Hinge Joint */}
            <circle cx={elbow.x} cy={elbow.y} r="9" fill="#F59E0B" />

            {/* Dumbbell */}
            <circle
              cx={hand.x}
              cy={hand.y}
              r={8 + dumbbellKg * 1.1}
              fill="#10B981"
              stroke="#34D399"
              strokeWidth="2"
            />
            <text x={hand.x + 18} y={hand.y + 4} className="fill-emerald-300 text-[11px] font-mono">
              {dumbbellKg} kg ({calc.loadWeightN.toFixed(0)} N)
            </text>

            <text x="410" y="96" className="fill-pink-300 text-[11px] font-mono">
              Biceps (Flexor)
            </text>
            <text x="410" y="118" className="fill-sky-300 text-[11px] font-mono">
              Triceps (Extensor)
            </text>
            <text x="410" y="140" className="fill-amber-300 text-[11px] font-mono">
              Fulcrum: Elbow Hinge
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Antagonistic Muscle State
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Class-3 Biomechanical Lever
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Biceps (Front)</div>
              <div className="font-semibold text-pink-600 dark:text-pink-400">
                {calc.bicepsState}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Triceps (Back)</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {calc.tricepsState}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Elbow Flexion Angle</span>
              <span className="font-mono text-[var(--foreground)]">{elbowAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={10}
              max={125}
              step={5}
              value={elbowAngleDeg}
              onChange={(e) => setElbowAngleDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Dumbbell Mass</span>
              <span className="font-mono text-[var(--foreground)]">{dumbbellKg} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={dumbbellKg}
              onChange={(e) => setDumbbellKg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why Biceps Pulls ${calc.bicepForceN.toFixed(0)} N for a ${calc.loadWeightN.toFixed(0)} N Load`}
      dynamicInsightBody={`Because the biceps tendon attaches only ~4.5 cm past the elbow fulcrum while the ${dumbbellKg} kg dumbbell hangs 34 cm out, the biceps must exert roughly 7.5× the weight in exchange for high-speed hand reach.`}
      observationSummary={`Arm Lever: angle=${elbowAngleDeg}°, load=${dumbbellKg}kg, bicepsForce=${calc.bicepForceN.toFixed(0)}N`}
      onSaveObservation={onSaveObservation}
    />
  );
}
