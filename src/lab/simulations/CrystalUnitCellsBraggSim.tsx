import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CrystalUnitCellsBraggSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type LatticeType = "SC" | "BCC" | "FCC";

const LATTICE_DATA: Record<
  LatticeType,
  { name: string; atomsPerCell: number; coordNum: number; apf: number; dSpacingPm: number }
> = {
  SC: { name: "Simple Cubic (SC)", atomsPerCell: 1, coordNum: 6, apf: 52.4, dSpacingPm: 280 },
  BCC: {
    name: "Body-Centered Cubic (BCC)",
    atomsPerCell: 2,
    coordNum: 8,
    apf: 68.0,
    dSpacingPm: 242,
  },
  FCC: {
    name: "Face-Centered Cubic (FCC)",
    atomsPerCell: 4,
    coordNum: 12,
    apf: 74.0,
    dSpacingPm: 215,
  },
};

export function CrystalUnitCellsBraggSim({ onSaveObservation }: CrystalUnitCellsBraggSimProps) {
  const topic = TOPIC_MAP["crystal-unit-cells-bragg"];
  const [lattice, setLattice] = useState<LatticeType>("FCC");
  const [thetaDeg, setThetaDeg] = useState(21);
  const [wavelengthPm, setWavelengthPm] = useState(154); // Cu K-alpha X-ray

  const info = LATTICE_DATA[lattice];

  const bragg = useMemo(() => {
    const pathDiff = 2 * info.dSpacingPm * Math.sin((thetaDeg * Math.PI) / 180);
    const nExact = pathDiff / wavelengthPm;
    const nearestN = Math.max(1, Math.round(nExact));
    const phaseErr = Math.abs(nExact - nearestN);
    const isDiffracting = phaseErr < 0.08 && nExact >= 0.7;
    const intensity = Math.pow(Math.cos(Math.PI * (nExact - nearestN)), 12);
    return { pathDiff, nExact, nearestN, isDiffracting, intensity };
  }, [info.dSpacingPm, thetaDeg, wavelengthPm]);

  // Simple isometric projection helper for unit cell cube
  const iso = (x: number, y: number, z: number) => ({
    px: 145 + (x - z) * 58,
    py: 170 + (x + z) * 24 - y * 68,
  });

  const corners = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Atoms / Unit Cell (Z)", value: `${info.atomsPerCell}`, unit: "atoms" },
    {
      label: "Packing Factor (APF)",
      value: `${info.apf.toFixed(1)}%`,
      unit: `CN = ${info.coordNum}`,
    },
    { label: "2 d sin θ", value: bragg.pathDiff.toFixed(0), unit: "pm" },
    {
      label: "Bragg Ratio (2d sin θ / λ)",
      value: bragg.nExact.toFixed(2),
      unit: bragg.isDiffracting ? `Peak n=${bragg.nearestN}` : "Off-Bragg",
    },
  ];

  const rad = (thetaDeg * Math.PI) / 180;
  const rayDx = 95 * Math.cos(rad);
  const rayDy = 95 * Math.sin(rad);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLattice("FCC");
        setThetaDeg(21);
        setWavelengthPm(154);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Crystal unit cell and Bragg X-ray diffraction bench"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.name} · APF = {info.apf}% · d = {info.dSpacingPm} pm · Cu-Kα λ = {wavelengthPm}{" "}
              pm
            </text>

            {/* Left: 3D Unit Cell Cube */}
            <g>
              {edges.map(([a, b], idx) => {
                const p1 = iso(corners[a][0], corners[a][1], corners[a][2]);
                const p2 = iso(corners[b][0], corners[b][1], corners[b][2]);
                return (
                  <line
                    key={idx}
                    x1={p1.px}
                    y1={p1.py}
                    x2={p2.px}
                    y2={p2.py}
                    stroke="#475569"
                    strokeWidth="1.6"
                  />
                );
              })}
              {corners.map((c, idx) => {
                const p = iso(c[0], c[1], c[2]);
                return (
                  <circle
                    key={`c-${idx}`}
                    cx={p.px}
                    cy={p.py}
                    r="10"
                    fill="#38BDF8"
                    fillOpacity="0.85"
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                );
              })}
              {lattice === "BCC" &&
                (() => {
                  const p = iso(0.5, 0.5, 0.5);
                  return (
                    <circle
                      cx={p.px}
                      cy={p.py}
                      r="12"
                      fill="#F59E0B"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                  );
                })()}
              {lattice === "FCC" &&
                [
                  [0.5, 0.5, 0],
                  [0.5, 0.5, 1],
                  [0.5, 0, 0.5],
                  [0.5, 1, 0.5],
                  [0, 0.5, 0.5],
                  [1, 0.5, 0.5],
                ].map((f, idx) => {
                  const p = iso(f[0], f[1], f[2]);
                  return (
                    <circle
                      key={`f-${idx}`}
                      cx={p.px}
                      cy={p.py}
                      r="10"
                      fill="#10B981"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                  );
                })}
              <text
                x="145"
                y="256"
                textAnchor="middle"
                className="fill-slate-300 text-[10px] font-mono"
              >
                {lattice}: Z={info.atomsPerCell} · CN={info.coordNum}
              </text>
            </g>

            {/* Right: Bragg Crystal Planes */}
            <g>
              <line x1="315" y1="158" x2="545" y2="158" stroke="#64748B" strokeWidth="2" />
              <line x1="315" y1="204" x2="545" y2="204" stroke="#64748B" strokeWidth="2" />
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <circle cx={335 + i * 48} cy="158" r="6" fill="#38BDF8" />
                  <circle cx={335 + i * 48} cy="204" r="6" fill="#38BDF8" />
                </g>
              ))}
              {/* Incoming & Reflected X-rays */}
              <line
                x1={431 - rayDx}
                y1={158 - rayDy}
                x2="431"
                y2="158"
                stroke="#F59E0B"
                strokeWidth="2.4"
              />
              <line
                x1="431"
                y1="158"
                x2={431 + rayDx}
                y2={158 - rayDy}
                stroke={bragg.isDiffracting ? "#10B981" : "#94A3B8"}
                strokeWidth={bragg.isDiffracting ? 3.2 : 1.8}
              />

              <line
                x1={431 - rayDx}
                y1={204 - rayDy}
                x2="431"
                y2="204"
                stroke="#F59E0B"
                strokeWidth="2.4"
                strokeDasharray="4 2"
              />
              <line
                x1="431"
                y1="204"
                x2={431 + rayDx}
                y2={204 - rayDy}
                stroke={bragg.isDiffracting ? "#10B981" : "#94A3B8"}
                strokeWidth={bragg.isDiffracting ? 3.2 : 1.8}
                strokeDasharray="4 2"
              />

              <text
                x="431"
                y="256"
                textAnchor="middle"
                className={`text-[10.5px] font-mono font-semibold ${bragg.isDiffracting ? "fill-emerald-400" : "fill-slate-400"}`}
              >
                {bragg.isDiffracting
                  ? `BRAGG PEAK (n = ${bragg.nearestN}, Constructive!)`
                  : `Destructive Interference (2d sinθ/λ = ${bragg.nExact.toFixed(2)})`}
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              XRD Diffractogram Intensity vs. Grazing Angle θ
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              θ = {thetaDeg}° · Intensity {(bragg.intensity * 100).toFixed(0)}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 138"
            className="w-full h-30 block"
            role="img"
            aria-label="X-ray diffraction intensity peaks vs angle"
          >
            <line x1="48" y1="112" x2="564" y2="112" stroke="currentColor" strokeOpacity="0.4" />
            {Array.from({ length: 100 }).map((_, idx) => {
              const tDeg = 5 + (idx / 100) * 55;
              const nVal = (2 * info.dSpacingPm * Math.sin((tDeg * Math.PI) / 180)) / wavelengthPm;
              const inten =
                nVal >= 0.7 ? Math.pow(Math.cos(Math.PI * (nVal - Math.round(nVal))), 18) : 0;
              const x = 48 + ((tDeg - 5) / 55) * 516;
              return (
                <line
                  key={idx}
                  x1={x}
                  y1="112"
                  x2={x}
                  y2={112 - inten * 82}
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
              );
            })}
            <line
              x1={48 + ((thetaDeg - 5) / 55) * 516}
              y1="18"
              x2={48 + ((thetaDeg - 5) / 55) * 516}
              y2="112"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <text x="48" y="128" className="fill-slate-400 text-[10px] font-mono">
              θ = 5°
            </text>
            <text x="564" y="128" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              60°
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Cubic Crystal Lattice
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["SC", "BCC", "FCC"] as LatticeType[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLattice(l)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    lattice === l
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Grazing Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{thetaDeg}°</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={0.5}
              value={thetaDeg}
              onChange={(e) => setThetaDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">X-Ray Wavelength (λ)</span>
              <span className="font-mono text-[var(--foreground)]">{wavelengthPm} pm</span>
            </div>
            <input
              type="range"
              min={70}
              max={220}
              step={2}
              value={wavelengthPm}
              onChange={(e) => setWavelengthPm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.name}: ${bragg.isDiffracting ? `Bragg Reflection Order n=${bragg.nearestN}` : "Adjust θ for Constructive Peak"}`}
      dynamicInsightBody={`Extra path distance 2d sin θ = ${bragg.pathDiff.toFixed(0)} pm. Constructive XRD peaks flash brightly whenever 2d sin θ equals an integer multiple nλ (${wavelengthPm} pm).`}
      observationSummary={`${lattice} (d=${info.dSpacingPm}pm), θ=${thetaDeg}°, λ=${wavelengthPm}pm -> n=${bragg.nExact.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
