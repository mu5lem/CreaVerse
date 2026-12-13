import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BoylesCharlesLawsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function BoylesCharlesLawsSim({ onSaveObservation }: BoylesCharlesLawsSimProps) {
  const topic = TOPIC_MAP["boyles-charles-laws"];
  const [lawMode, setLawMode] = useState<"boyle" | "charles">("boyle");
  const [volumeL, setVolumeL] = useState(4.0); // Boyle mode input
  const [tempK, setTempK] = useState(300); // Charles mode input

  // 1 mole constant n*R ≈ 0.0821 L·atm/(mol·K) -> use P*V = 8.0 L·atm at 300K for clean numbers
  const pressureAtm = lawMode === "boyle" ? Number((8.0 / volumeL).toFixed(2)) : 1.5;
  const charlesVolL = Number(((tempK / 300) * 4.0).toFixed(2));
  const activeVolL = lawMode === "boyle" ? volumeL : charlesVolL;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    if (lawMode === "boyle") {
      for (let v = 1.0; v <= 8.0; v += 0.25) {
        const p = 8.0 / v;
        const x = 44 + ((v - 1) / 7) * 530;
        const y = 132 - Math.min(1, p / 8.5) * 106;
        pts.push(`${v === 1.0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
    } else {
      for (let t = 150; t <= 600; t += 15) {
        const v = (t / 300) * 4.0;
        const x = 44 + ((t - 150) / 450) * 530;
        const y = 132 - (v / 8.5) * 106;
        pts.push(`${t === 150 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
    }
    return pts.join(" ");
  }, [lawMode]);

  const pistonY = 235 - Math.min(165, Math.max(28, (activeVolL / 8.0) * 165));

  const metrics: MetricSnapshot[] = [
    {
      label: "Active Law",
      value: lawMode === "boyle" ? "Boyle's (P∝1/V)" : "Charles's (V∝T)",
      unit: undefined,
    },
    { label: "Gas Pressure (P)", value: pressureAtm.toFixed(2), unit: "atm" },
    { label: "Cylinder Volume (V)", value: activeVolL.toFixed(2), unit: "L" },
    {
      label: "Temperature (T)",
      value: lawMode === "boyle" ? "300 (Const)" : `${tempK}`,
      unit: "K",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLawMode("boyle");
        setVolumeL(4.0);
        setTempK(300);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Gas piston cylinder cylinder for Boyle and Charles laws"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {lawMode === "boyle"
                ? `Boyle's Law (T = 300 K Fixed): P·V = ${(pressureAtm * activeVolL).toFixed(2)} L·atm`
                : `Charles's Law (P = 1.50 atm Fixed): V/T = ${(activeVolL / tempK).toFixed(4)} L/K`}
            </text>

            {/* Cylinder Chamber */}
            <rect
              x="200"
              y="56"
              width="160"
              height="182"
              fill="rgba(56, 189, 248, 0.08)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <rect
              x="202"
              y={pistonY}
              width="156"
              height={236 - pistonY}
              fill="rgba(56, 189, 248, 0.22)"
            />

            {/* Gas Molecules */}
            {Array.from({ length: 18 }).map((_, i) => {
              const mx = 216 + ((i * 37) % 128);
              const spanY = Math.max(20, 230 - pistonY - 12);
              const my = pistonY + 10 + ((i * 53) % spanY);
              return (
                <circle
                  key={i}
                  cx={mx}
                  cy={my}
                  r="4"
                  fill={lawMode === "charles" && tempK > 380 ? "#F97316" : "#38BDF8"}
                />
              );
            })}

            {/* Piston Head & Rod */}
            <rect
              x="202"
              y={pistonY - 14}
              width="156"
              height="14"
              fill="#64748B"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <rect x="272" y="28" width="16" height={Math.max(8, pistonY - 42)} fill="#94A3B8" />

            {/* Pressure Gauge Readout */}
            <g transform="translate(415, 118)">
              <circle r="38" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
              <text
                x="0"
                y="-6"
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                PRESSURE
              </text>
              <text
                x="0"
                y="10"
                textAnchor="middle"
                className="fill-amber-300 text-[13px] font-bold font-mono"
              >
                {pressureAtm.toFixed(2)}
              </text>
              <text
                x="0"
                y="22"
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                atm
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              {lawMode === "boyle"
                ? "Inverse Hyperbola P(V) at Constant T"
                : "Linear Charles Expansion V(T) at Constant P"}
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {lawMode === "boyle"
                ? `P = ${pressureAtm.toFixed(2)} atm`
                : `V = ${activeVolL.toFixed(2)} L`}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Boyle and Charles law curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={
                lawMode === "boyle"
                  ? 44 + ((volumeL - 1) / 7) * 530
                  : 44 + ((tempK - 150) / 450) * 530
              }
              cy={
                lawMode === "boyle"
                  ? 132 - Math.min(1, pressureAtm / 8.5) * 106
                  : 132 - (activeVolL / 8.5) * 106
              }
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              {lawMode === "boyle" ? "1.0 L" : "150 K"}
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {lawMode === "boyle" ? "8.0 L" : "600 K"}
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Gas Law Experiment
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(
                [
                  { id: "boyle", label: "Boyle's (P vs V)" },
                  { id: "charles", label: "Charles's (V vs T)" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLawMode(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lawMode === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          {lawMode === "boyle" ? (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">Piston Volume (V)</span>
                <span className="font-mono text-[var(--foreground)]">{volumeL.toFixed(1)} L</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={8.0}
                step={0.5}
                value={volumeL}
                onChange={(e) => setVolumeL(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          ) : (
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--foreground)]">
                  Absolute Temperature (T)
                </span>
                <span className="font-mono text-[var(--foreground)]">{tempK} K</span>
              </div>
              <input
                type="range"
                min={150}
                max={600}
                step={15}
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        lawMode === "boyle"
          ? "Isothermal Inverse Pressure Law"
          : "Isobaric Thermal Volume Expansion"
      }
      dynamicInsightBody={
        lawMode === "boyle"
          ? `Compressing the gas into ${volumeL.toFixed(1)} L at constant temperature crowds molecules against the walls, raising pressure to ${pressureAtm.toFixed(2)} atm so P·V stays constant.`
          : `Heating the gas to ${tempK} K at steady 1.50 atm increases molecular collision speed, expanding piston volume linearly to ${activeVolL.toFixed(2)} L.`
      }
      observationSummary={`${lawMode}: P=${pressureAtm}atm, V=${activeVolL}L, T=${lawMode === "boyle" ? 300 : tempK}K`}
      onSaveObservation={onSaveObservation}
    />
  );
}
