import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface GaussCapacitorDielectricSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const DIELECTRICS = [
  { name: "Vacuum / Air", kappa: 1.0, color: "#1E293B" },
  { name: "Paper", kappa: 3.7, color: "#78350F" },
  { name: "Glass", kappa: 5.5, color: "#0369A1" },
  { name: "Titanium Dioxide", kappa: 12.0, color: "#4C1D95" },
];

export function GaussCapacitorDielectricSim({
  onSaveObservation,
}: GaussCapacitorDielectricSimProps) {
  const topic = TOPIC_MAP["gauss-capacitor-dielectric"];
  const [dielectricIdx, setDielectricIdx] = useState(2);
  const [separationMm, setSeparationMm] = useState(2.5);
  const [voltageV, setVoltageV] = useState(12);

  const d = DIELECTRICS[dielectricIdx];
  const areaCm2 = 120; // 0.012 m^2 fixed plate area
  const capacitanceNf = useMemo(() => {
    const eps0 = 8.854e-12;
    const c = (d.kappa * eps0 * (areaCm2 * 1e-4)) / (separationMm * 1e-3);
    return Number((c * 1e9).toFixed(3));
  }, [d.kappa, separationMm]);

  const chargeNc = Number((capacitanceNf * voltageV).toFixed(2));
  const energyUj = Number((0.5 * capacitanceNf * voltageV * voltageV * 1e-3).toFixed(3));
  const eFieldKVm = Number((voltageV / (separationMm * 1e-3) / 1000).toFixed(2));

  const capCurve = useMemo(() => {
    const pts: string[] = [];
    const eps0 = 8.854e-12;
    const maxC = (d.kappa * eps0 * 0.012) / 0.001;
    for (let sep = 1.0; sep <= 6.0; sep += 0.2) {
      const c = (d.kappa * eps0 * 0.012) / (sep * 1e-3);
      const x = 44 + ((sep - 1) / 5) * 530;
      const y = 132 - (c / maxC) * 106;
      pts.push(`${sep === 1.0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { path: pts.join(" "), maxC_nF: maxC * 1e9 };
  }, [d.kappa]);

  const gapPx = 28 + ((separationMm - 1.0) / 5.0) * 68;
  const topY = 148 - gapPx / 2;
  const botY = 148 + gapPx / 2;

  const metrics: MetricSnapshot[] = [
    { label: "Capacitance (C)", value: capacitanceNf.toFixed(3), unit: "nF" },
    { label: "Stored Charge (Q)", value: chargeNc.toFixed(2), unit: "nC" },
    { label: "Stored Energy (U)", value: energyUj.toFixed(3), unit: "μJ" },
    { label: "Electric Field", value: eFieldKVm.toFixed(2), unit: "kV/m" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setDielectricIdx(2);
        setSeparationMm(2.5);
        setVoltageV(12);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Parallel plate capacitor with dielectric"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Dielectric: {d.name} (κ = {d.kappa.toFixed(1)}) · V = {voltageV} V · d ={" "}
              {separationMm.toFixed(1)} mm
            </text>

            {/* Dielectric slab */}
            <rect
              x="125"
              y={topY + 12}
              width="310"
              height={Math.max(10, gapPx - 24)}
              fill={d.color}
              fillOpacity={d.kappa === 1 ? 0.25 : 0.65}
              stroke="#475569"
              strokeWidth="1"
            />

            {/* Aligned molecular dipoles inside dielectric */}
            {d.kappa > 1 &&
              [170, 225, 280, 335, 390].map((dx) => (
                <g key={dx} transform={`translate(${dx}, 148)`}>
                  <ellipse
                    rx="14"
                    ry="8"
                    fill="rgba(248, 250, 252, 0.14)"
                    stroke="#94A3B8"
                    strokeWidth="1"
                  />
                  <text
                    x="-6"
                    y="3"
                    textAnchor="middle"
                    className="fill-rose-400 text-[10px] font-bold font-mono"
                  >
                    −
                  </text>
                  <text
                    x="6"
                    y="3"
                    textAnchor="middle"
                    className="fill-sky-400 text-[10px] font-bold font-mono"
                  >
                    +
                  </text>
                </g>
              ))}

            {/* Top Plate (+Q) */}
            <rect
              x="115"
              y={topY - 12}
              width="330"
              height="14"
              rx="4"
              fill="#EF4444"
              stroke="#FCA5A5"
            />
            <text
              x="280"
              y={topY - 20}
              textAnchor="middle"
              className="fill-rose-300 text-[11px] font-mono"
            >
              Top Plate (+Q = +{chargeNc.toFixed(1)} nC)
            </text>

            {/* Bottom Plate (-Q) */}
            <rect x="115" y={botY} width="330" height="14" rx="4" fill="#3B82F6" stroke="#93C5FD" />
            <text
              x="280"
              y={botY + 30}
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono"
            >
              Bottom Plate (−Q = −{chargeNc.toFixed(1)} nC)
            </text>

            {/* External E-field arrows */}
            {[145, 215, 280, 345, 415].map((ex) => (
              <line
                key={ex}
                x1={ex}
                y1={topY + 6}
                x2={ex}
                y2={botY - 6}
                stroke="rgba(250, 204, 21, 0.45)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Capacitance vs. Plate Separation C(d) = κε₀A / d
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              C = {capacitanceNf.toFixed(3)} nF
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Capacitance vs plate separation"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={capCurve.path} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
            <circle
              cx={44 + ((separationMm - 1) / 5) * 530}
              cy={132 - (capacitanceNf / capCurve.maxC_nF) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              1.0 mm
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              6.0 mm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Dielectric Slab (κ)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DIELECTRICS.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setDielectricIdx(idx)}
                  className={`py-1.5 px-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                    dielectricIdx === idx
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--foreground)]"
                  }`}
                >
                  {item.name} ({item.kappa})
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Plate Separation (d)</span>
              <span className="font-mono text-[var(--foreground)]">
                {separationMm.toFixed(1)} mm
              </span>
            </div>
            <input
              type="range"
              min={1.0}
              max={6.0}
              step={0.5}
              value={separationMm}
              onChange={(e) => setSeparationMm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Supply Voltage (V)</span>
              <span className="font-mono text-[var(--foreground)]">{voltageV} V</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={2}
              value={voltageV}
              onChange={(e) => setVoltageV(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        d.kappa === 1
          ? "Vacuum Baseline Capacitance"
          : `Dielectric Polarization Boost (${d.kappa}×)`
      }
      dynamicInsightBody={`At constant ${voltageV} V across ${separationMm.toFixed(1)} mm, ${d.name} (κ=${d.kappa.toFixed(1)}) stores ${chargeNc.toFixed(2)} nC of charge and ${energyUj.toFixed(3)} μJ of electrostatic energy.`}
      observationSummary={`${d.name} (k=${d.kappa}), d=${separationMm}mm, V=${voltageV}V -> C=${capacitanceNf.toFixed(3)}nF`}
      onSaveObservation={onSaveObservation}
    />
  );
}
