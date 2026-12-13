import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface WheatstoneMeterBridgeSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const UNKNOWN_RESISTORS = [
  { id: "rx1", label: "Coil A (15 Ω)", value: 15 },
  { id: "rx2", label: "Coil B (30 Ω)", value: 30 },
  { id: "rx3", label: "Coil C (45 Ω)", value: 45 },
  { id: "rx4", label: "Coil D (60 Ω)", value: 60 },
] as const;

export function WheatstoneMeterBridgeSim({ onSaveObservation }: WheatstoneMeterBridgeSimProps) {
  const topic = TOPIC_MAP["wheatstone-meter-bridge"];
  const [coilId, setCoilId] = useState<(typeof UNKNOWN_RESISTORS)[number]["id"]>("rx2");
  const [standardR, setStandardR] = useState(20);
  const [jockeyCm, setJockeyCm] = useState(50);

  const trueRx = UNKNOWN_RESISTORS.find((u) => u.id === coilId)?.value ?? 30;

  const calc = useMemo(() => {
    const l1 = jockeyCm;
    const l2 = 100 - l1;
    // Bridge ratio balance point: l1_null / (100 - l1_null) = trueRx / standardR
    const nullL1 = (100 * trueRx) / (trueRx + standardR);

    // Bridge potential difference between node B (between Rx & R) and jockey D (between l1 & l2)
    // Supply EMF = 4 V
    const emf = 4.0;
    const vB = emf * (standardR / (trueRx + standardR));
    const vD = emf * (l2 / 100);
    const vGalv = vB - vD;
    // Galvanometer current in mA assuming R_galv = 50 Ohm
    const iGalvMa = (vGalv / 50) * 1000;
    const isNull = Math.abs(jockeyCm - nullL1) <= 0.6;
    const measuredRx = standardR * (l1 / l2);

    return {
      l1,
      l2,
      nullL1,
      iGalvMa,
      isNull,
      measuredRx,
      needleAngleDeg: Math.max(-42, Math.min(42, iGalvMa * 1.4)),
    };
  }, [jockeyCm, standardR, trueRx]);

  const metrics: MetricSnapshot[] = [
    { label: "Balance Length (l₁)", value: calc.l1.toFixed(1), unit: "cm" },
    { label: "Right Segment (100−l₁)", value: calc.l2.toFixed(1), unit: "cm" },
    {
      label: "Galvanometer I_g",
      value: `${calc.iGalvMa >= 0 ? "+" : ""}${calc.iGalvMa.toFixed(1)}`,
      unit: "mA",
    },
    { label: "Calculated R_x", value: calc.measuredRx.toFixed(1), unit: "Ω" },
  ];

  const jockeyX = 70 + (jockeyCm / 100) * 420;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCoilId("rx2");
        setStandardR(20);
        setJockeyCm(50);
      }}
      stageToolbarExtra={
        <button
          type="button"
          onClick={() => setJockeyCm(Number(calc.nullL1.toFixed(1)))}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition-colors cursor-pointer"
        >
          <span>Auto-Seek Null</span>
        </button>
      }
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Meter bridge Wheatstone circuit apparatus"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Meter Bridge Apparatus (4.0 V Supply) · Null Point at l₁ = {calc.nullL1.toFixed(1)} cm
            </text>

            {/* Thick Copper Strips (L-shaped & Center T-strip) */}
            <path
              d="M 70 205 L 70 90 L 130 90"
              fill="none"
              stroke="#D97706"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 210 90 L 350 90"
              fill="none"
              stroke="#D97706"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 430 90 L 490 90 L 490 205"
              fill="none"
              stroke="#D97706"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Left Gap: Unknown Resistor R_x */}
            <rect
              x="130"
              y="76"
              width="80"
              height="28"
              rx="6"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x="170"
              y="94"
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono font-semibold"
            >
              R_x (?)
            </text>
            <text
              x="170"
              y="66"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Unknown Gap
            </text>

            {/* Right Gap: Standard Resistance Box R */}
            <rect
              x="350"
              y="76"
              width="80"
              height="28"
              rx="6"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="390"
              y="94"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              R = {standardR} Ω
            </text>
            <text
              x="390"
              y="66"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Resistance Box
            </text>

            {/* 4V Cell across A and C */}
            <line x1="70" y1="205" x2="70" y2="245" stroke="#94A3B8" strokeWidth="2" />
            <line x1="70" y1="245" x2="255" y2="245" stroke="#94A3B8" strokeWidth="2" />
            <line x1="255" y1="234" x2="255" y2="256" stroke="#38BDF8" strokeWidth="3" />
            <line x1="265" y1="240" x2="265" y2="250" stroke="#F59E0B" strokeWidth="3" />
            <text
              x="260"
              y="268"
              textAnchor="middle"
              className="fill-slate-300 text-[10px] font-mono"
            >
              4.0 V DC Cell
            </text>
            <line x1="265" y1="245" x2="490" y2="245" stroke="#94A3B8" strokeWidth="2" />
            <line x1="490" y1="245" x2="490" y2="205" stroke="#94A3B8" strokeWidth="2" />

            {/* Galvanometer connected from Center Terminal (x=280, y=90) to Jockey */}
            <line x1="280" y1="90" x2="280" y2="124" stroke="#CBD5E1" strokeWidth="2" />
            <circle
              cx="280"
              cy="148"
              r="24"
              fill="#0F172A"
              stroke={calc.isNull ? "#10B981" : "#F43F5E"}
              strokeWidth="2.5"
            />
            <text
              x="280"
              y="164"
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              G
            </text>
            {/* Galvanometer Scale & Deflecting Needle */}
            <path
              d="M 263 142 A 19 19 0 0 1 297 142"
              fill="none"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line
              x1="280"
              y1="154"
              x2={280 + 18 * Math.sin((calc.needleAngleDeg * Math.PI) / 180)}
              y2={154 - 18 * Math.cos((calc.needleAngleDeg * Math.PI) / 180)}
              stroke={calc.isNull ? "#34D399" : "#FB7185"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="280"
              y1="172"
              x2={jockeyX}
              y2="196"
              stroke="#CBD5E1"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />

            {/* Wooden Meter Scale & Constantan Wire */}
            <rect
              x="65"
              y="206"
              width="430"
              height="18"
              rx="2"
              fill="#78350F"
              stroke="#B45309"
              strokeWidth="1"
            />
            {Array.from({ length: 11 }).map((_, idx) => {
              const x = 70 + idx * 42;
              return (
                <g key={idx}>
                  <line x1={x} y1="206" x2={x} y2="213" stroke="#FDE68A" strokeWidth="1.2" />
                  <text
                    x={x}
                    y="222"
                    textAnchor="middle"
                    className="fill-amber-200 text-[8px] font-mono"
                  >
                    {idx * 10}
                  </text>
                </g>
              );
            })}
            {/* Resistance wire */}
            <line x1="70" y1="203" x2={jockeyX} y2="203" stroke="#38BDF8" strokeWidth="3" />
            <line x1={jockeyX} y1="203" x2="490" y2="203" stroke="#F59E0B" strokeWidth="3" />

            {/* Sliding Jockey Marker */}
            <polygon
              points={`${jockeyX},202 ${jockeyX - 7},188 ${jockeyX + 7},188`}
              fill={calc.isNull ? "#10B981" : "#E2E8F0"}
            />
            <text
              x={jockeyX}
              y="182"
              textAnchor="middle"
              className={`text-[10px] font-mono ${calc.isNull ? "fill-emerald-300" : "fill-slate-200"}`}
            >
              J ({jockeyCm.toFixed(1)} cm)
            </text>

            {/* Balance Status Banner inside Canvas */}
            <rect
              x="355"
              y="132"
              width="175"
              height="38"
              rx="8"
              fill={calc.isNull ? "rgba(16, 185, 129, 0.16)" : "rgba(244, 63, 94, 0.14)"}
              stroke={calc.isNull ? "#10B981" : "#F43F5E"}
              strokeWidth="1.4"
            />
            <text
              x="442"
              y="149"
              textAnchor="middle"
              className={`text-[11px] font-mono font-semibold ${calc.isNull ? "fill-emerald-300" : "fill-rose-300"}`}
            >
              {calc.isNull ? "NULL POINT BALANCED!" : "UNBALANCED BRIDGE"}
            </text>
            <text
              x="442"
              y="163"
              textAnchor="middle"
              className="fill-slate-300 text-[9.5px] font-mono"
            >
              {calc.isNull
                ? `R_x ≈ ${calc.measuredRx.toFixed(1)} Ω (True: ${trueRx} Ω)`
                : `Slide jockey toward ${calc.nullL1.toFixed(1)} cm`}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Galvanometer Deflection Curve vs. Jockey Position (0–100 cm)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Null at l₁ = {calc.nullL1.toFixed(1)} cm
            </span>
          </div>
          <svg viewBox="0 0 500 108" className="w-full h-28 block">
            <line
              x1="40"
              y1="54"
              x2="480"
              y2="54"
              stroke="var(--border)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <path
              d={Array.from({ length: 45 })
                .map((_, i) => {
                  const cm = 5 + i * 2;
                  const vB = 4 * (standardR / (trueRx + standardR));
                  const vD = 4 * ((100 - cm) / 100);
                  const ig = ((vB - vD) / 50) * 1000;
                  const x = 40 + (cm / 100) * 440;
                  const y = Math.max(8, Math.min(100, 54 - ig * 0.95));
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="var(--ember)"
              strokeWidth="2.5"
            />
            <circle cx={40 + (calc.nullL1 / 100) * 440} cy="54" r="4.5" fill="#10B981" />
            <circle
              cx={40 + (jockeyCm / 100) * 440}
              cy={Math.max(8, Math.min(100, 54 - calc.iGalvMa * 0.95))}
              r="5"
              fill="#38BDF8"
            />
            <text x="42" y="16" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              +I_g (mA)
            </text>
            <text x="42" y="98" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              −I_g (mA)
            </text>
            <text x="440" y="98" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              100 cm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Unknown Test Coil (R_x)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {UNKNOWN_RESISTORS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setCoilId(u.id)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    coilId === u.id
                      ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)] shadow-xs"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Known Resistance Box (R)</span>
              <span className="font-mono text-[var(--foreground)]">{standardR} Ω</span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={5}
              value={standardR}
              onChange={(e) => setStandardR(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Jockey Position (l₁)</span>
              <span className="font-mono text-[var(--foreground)]">{jockeyCm.toFixed(1)} cm</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              step={0.5}
              value={jockeyCm}
              onChange={(e) => setJockeyCm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        calc.isNull ? "Wheatstone Null Balance Achieved" : "Galvanometer Current Active"
      }
      dynamicInsightBody={
        calc.isNull
          ? `At l₁ = ${calc.l1.toFixed(1)} cm and l₂ = ${calc.l2.toFixed(1)} cm, bridge nodes are equipotential (I_g ≈ 0 mA), giving R_x = ${standardR} × (${calc.l1.toFixed(1)}/${calc.l2.toFixed(1)}) = ${calc.measuredRx.toFixed(1)} Ω.`
          : `Potential imbalance drives ${calc.iGalvMa.toFixed(1)} mA through the galvanometer. Slide the jockey toward ${calc.nullL1.toFixed(1)} cm to zero the needle.`
      }
      observationSummary={`Meter Bridge: R=${standardR}Ω, l1=${calc.l1.toFixed(1)}cm, l2=${calc.l2.toFixed(1)}cm, Ig=${calc.iGalvMa.toFixed(1)}mA, Rx=${calc.measuredRx.toFixed(1)}Ω`}
      onSaveObservation={onSaveObservation}
    />
  );
}
