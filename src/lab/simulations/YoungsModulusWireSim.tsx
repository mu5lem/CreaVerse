import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface YoungsModulusWireSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const WIRE_MATERIALS = {
  steel: { name: "High-Carbon Steel", Y_gpa: 200, yieldMpa: 420, utsMpa: 580, color: "#38BDF8" },
  copper: { name: "Annealed Copper", Y_gpa: 120, yieldMpa: 210, utsMpa: 320, color: "#F59E0B" },
  aluminum: { name: "Aluminum Alloy", Y_gpa: 70, yieldMpa: 180, utsMpa: 260, color: "#A78BFA" },
} as const;

export function YoungsModulusWireSim({ onSaveObservation }: YoungsModulusWireSimProps) {
  const topic = TOPIC_MAP["youngs-modulus-wire"];
  const [material, setMaterial] = useState<keyof typeof WIRE_MATERIALS>("steel");
  const [loadN, setLoadN] = useState(140);
  const [diameterMm, setDiameterMm] = useState(0.8);
  const [lengthM, setLengthM] = useState(2.5);

  const mat = WIRE_MATERIALS[material];

  const calc = useMemo(() => {
    const areaM2 = Math.PI * Math.pow(diameterMm / 1000 / 2, 2);
    const stressPa = loadN / areaM2;
    const stressMpa = stressPa / 1e6;
    const yPa = mat.Y_gpa * 1e9;

    const isYielded = stressMpa > mat.yieldMpa;
    const isFractured = stressMpa >= mat.utsMpa;

    // Elastic strain + plastic extra strain above yield point
    let strain = stressPa / yPa;
    if (isYielded) {
      const excessRatio = (stressMpa - mat.yieldMpa) / (mat.utsMpa - mat.yieldMpa);
      strain += 0.008 * Math.pow(Math.min(1.2, excessRatio), 1.8);
    }
    const deltaLMm = strain * lengthM * 1000;
    const regime = isFractured
      ? "Wire Snapped (UTS Exceeded)"
      : isYielded
        ? "Plastic Deformation"
        : "Hookean Elastic Region";

    return {
      areaMm2: areaM2 * 1e6,
      stressMpa,
      strainPct: strain * 100,
      deltaLMm,
      isYielded,
      isFractured,
      regime,
    };
  }, [diameterMm, lengthM, loadN, mat]);

  const metrics: MetricSnapshot[] = [
    { label: "Tensile Stress (σ)", value: calc.stressMpa.toFixed(1), unit: "MPa" },
    {
      label: "Extension (ΔL)",
      value: calc.isFractured ? "SNAPPED" : calc.deltaLMm.toFixed(2),
      unit: calc.isFractured ? "" : "mm",
    },
    { label: "Strain (ε)", value: calc.strainPct.toFixed(3), unit: "%" },
    { label: "Young's Modulus Y", value: `${mat.Y_gpa}`, unit: "GPa" },
  ];

  // Visual stretch clamped for clear illustration
  const visualStretchPx = calc.isFractured ? 46 : Math.min(48, calc.deltaLMm * 4.2);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMaterial("steel");
        setLoadN(140);
        setDiameterMm(0.8);
        setLengthM(2.5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Searle's Young's Modulus wire extension apparatus"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {mat.name} (Y = {mat.Y_gpa} GPa) · {calc.regime}
            </text>

            {/* Rigid Ceiling Beam */}
            <rect
              x="90"
              y="34"
              width="380"
              height="12"
              rx="3"
              fill="#334155"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />

            {/* Left Reference Wire (Searle's Apparatus) */}
            <line x1="190" y1="46" x2="190" y2="178" stroke="#64748B" strokeWidth="2" />
            <rect x="172" y="178" width="36" height="22" rx="4" fill="#1E293B" stroke="#64748B" />
            <text
              x="190"
              y="193"
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              Ref
            </text>
            <text
              x="148"
              y="114"
              textAnchor="end"
              className="fill-slate-400 text-[9.5px] font-mono"
            >
              L₀ = {lengthM.toFixed(1)} m
            </text>

            {/* Right Test Wire */}
            {calc.isFractured ? (
              <>
                <line
                  x1="330"
                  y1="46"
                  x2="330"
                  y2="128"
                  stroke="#FB7185"
                  strokeWidth={Math.max(1.5, diameterMm * 2.4)}
                />
                <line
                  x1="330"
                  y1="158"
                  x2="330"
                  y2={178 + visualStretchPx}
                  stroke="#FB7185"
                  strokeWidth={Math.max(1.5, diameterMm * 2.4)}
                />
                <text x="348" y="145" className="fill-rose-400 text-[11px] font-mono font-semibold">
                  FRACTURE!
                </text>
              </>
            ) : (
              <line
                x1="330"
                y1="46"
                x2="330"
                y2={178 + visualStretchPx}
                stroke={calc.isYielded ? "#F97316" : mat.color}
                strokeWidth={Math.max(1.5, diameterMm * 2.6)}
              />
            )}

            {/* Hanging Mass Slotted Weights */}
            <g transform={`translate(330, ${178 + visualStretchPx})`}>
              <rect
                x="-24"
                y="0"
                width="48"
                height="32"
                rx="6"
                fill="#1E293B"
                stroke="#F59E0B"
                strokeWidth="1.8"
              />
              <text
                x="0"
                y="20"
                textAnchor="middle"
                className="fill-amber-300 text-[11px] font-mono font-semibold"
              >
                {loadN} N
              </text>
            </g>

            {/* Micrometer Vernier Extension Indicator */}
            <line
              x1="208"
              y1="189"
              x2="306"
              y2={189 + visualStretchPx}
              stroke="#10B981"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x="385"
              y={185 + visualStretchPx * 0.5}
              className="fill-emerald-300 text-[10.5px] font-mono"
            >
              ΔL = {calc.isFractured ? "—" : `${calc.deltaLMm.toFixed(2)} mm`}
            </text>

            {/* Stress Gauge Summary Card */}
            <rect
              x="40"
              y="218"
              width="225"
              height="44"
              rx="8"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.2"
            />
            <text x="52" y="236" className="fill-slate-300 text-[10px] font-mono">
              Area = {calc.areaMm2.toFixed(2)} mm² · σ = {calc.stressMpa.toFixed(1)} MPa
            </text>
            <text x="52" y="252" className="fill-slate-400 text-[9.5px] font-mono">
              Yield: {mat.yieldMpa} MPa · Fracture (UTS): {mat.utsMpa} MPa
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Engineering Stress–Strain Curve ({mat.name})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Slope = Y = {mat.Y_gpa} GPa
            </span>
          </div>
          <svg viewBox="0 0 500 116" className="w-full h-28 block">
            <line x1="42" y1="96" x2="475" y2="96" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="42" y1="10" x2="42" y2="96" stroke="var(--border)" strokeWidth="1.2" />
            {/* Linear Elastic + Plastic Curve */}
            {(() => {
              const yieldStrain = mat.yieldMpa / (mat.Y_gpa * 1000);
              const xYield = 42 + Math.min(220, yieldStrain * 40000);
              const yYield = 96 - (mat.yieldMpa / 620) * 78;
              const xUts = xYield + 135;
              const yUts = 96 - (mat.utsMpa / 620) * 78;
              const curX = Math.min(xUts + 12, 42 + (calc.strainPct / 100) * 40000);
              const curY = Math.max(12, 96 - (calc.stressMpa / 620) * 78);
              return (
                <>
                  <path
                    d={`M 42 96 L ${xYield.toFixed(1)} ${yYield.toFixed(1)} Q ${(xYield + 55).toFixed(1)} ${(yUts - 4).toFixed(1)} ${xUts.toFixed(1)} ${yUts.toFixed(1)}`}
                    fill="none"
                    stroke={mat.color}
                    strokeWidth="2.5"
                  />
                  <circle cx={xYield} cy={yYield} r="3.5" fill="#F97316" />
                  <circle
                    cx={curX}
                    cy={curY}
                    r="5.5"
                    fill={calc.isFractured ? "#FB7185" : "#10B981"}
                  />
                </>
              );
            })()}
            <text x="48" y="20" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              Stress σ (MPa)
            </text>
            <text x="415" y="109" className="fill-[var(--muted-foreground)] text-[9px] font-mono">
              Strain ε (%)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Wire Specimen Material
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["steel", "copper", "aluminum"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaterial(m)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    material === m
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Applied Tensile Load (F)</span>
              <span className="font-mono text-[var(--foreground)]">{loadN} N</span>
            </div>
            <input
              type="range"
              min={20}
              max={320}
              step={10}
              value={loadN}
              onChange={(e) => setLoadN(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Wire Diameter (d)</span>
              <span className="font-mono text-[var(--foreground)]">{diameterMm.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.6}
              step={0.1}
              value={diameterMm}
              onChange={(e) => setDiameterMm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Original Wire Length (L₀)
              </span>
              <span className="font-mono text-[var(--foreground)]">{lengthM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={4.0}
              step={0.5}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={calc.regime}
      dynamicInsightBody={
        calc.isFractured
          ? `Applied tensile stress (${calc.stressMpa.toFixed(1)} MPa) exceeded ${mat.name}'s ultimate tensile strength (${mat.utsMpa} MPa), snapping the wire.`
          : calc.isYielded
            ? `Stress passed the ${mat.yieldMpa} MPa elastic limit; unloading now would leave permanent plastic elongation.`
            : `Stress (${calc.stressMpa.toFixed(1)} MPa) remains proportional to strain (${calc.strainPct.toFixed(3)}%), obeying Hooke's Law with slope Y = ${mat.Y_gpa} GPa.`
      }
      observationSummary={`${mat.name}: F=${loadN}N, d=${diameterMm}mm, L=${lengthM}m, stress=${calc.stressMpa.toFixed(1)}MPa, dL=${calc.deltaLMm.toFixed(2)}mm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
