import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MolecularPolaritySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface MoleculeSpec {
  id: string;
  formula: string;
  shape: string;
  angle: string;
  centralAtom: string;
  centerX: number;
  centerY: number;
  bonds: { dx: number; dy: number; atom: string; dipoleMag: number }[];
  lonePairs: { dx: number; dy: number }[];
  netDipoleD: number;
  polar: boolean;
}

const MOLECULES: MoleculeSpec[] = [
  {
    id: "co2",
    formula: "CO₂",
    shape: "Linear",
    angle: "180°",
    centralAtom: "C",
    centerX: 280,
    centerY: 145,
    bonds: [
      { dx: -95, dy: 0, atom: "O", dipoleMag: 1.0 },
      { dx: 95, dy: 0, atom: "O", dipoleMag: 1.0 },
    ],
    lonePairs: [],
    netDipoleD: 0.0,
    polar: false,
  },
  {
    id: "h2o",
    formula: "H₂O",
    shape: "Bent",
    angle: "104.5°",
    centralAtom: "O",
    centerX: 280,
    centerY: 125,
    bonds: [
      { dx: -72, dy: 56, atom: "H", dipoleMag: -0.95 },
      { dx: 72, dy: 56, atom: "H", dipoleMag: -0.95 },
    ],
    lonePairs: [
      { dx: -26, dy: -46 },
      { dx: 26, dy: -46 },
    ],
    netDipoleD: 1.85,
    polar: true,
  },
  {
    id: "bf3",
    formula: "BF₃",
    shape: "Trigonal Planar",
    angle: "120°",
    centralAtom: "B",
    centerX: 280,
    centerY: 150,
    bonds: [
      { dx: 0, dy: -88, atom: "F", dipoleMag: 1.0 },
      { dx: -76, dy: 44, atom: "F", dipoleMag: 1.0 },
      { dx: 76, dy: 44, atom: "F", dipoleMag: 1.0 },
    ],
    lonePairs: [],
    netDipoleD: 0.0,
    polar: false,
  },
  {
    id: "nh3",
    formula: "NH₃",
    shape: "Trigonal Pyramidal",
    angle: "107°",
    centralAtom: "N",
    centerX: 280,
    centerY: 132,
    bonds: [
      { dx: -74, dy: 52, atom: "H", dipoleMag: -0.75 },
      { dx: 0, dy: 68, atom: "H", dipoleMag: -0.75 },
      { dx: 74, dy: 52, atom: "H", dipoleMag: -0.75 },
    ],
    lonePairs: [{ dx: 0, dy: -48 }],
    netDipoleD: 1.47,
    polar: true,
  },
  {
    id: "ch3cl",
    formula: "CH₃Cl",
    shape: "Tetrahedral (Asymmetric)",
    angle: "109.5°",
    centralAtom: "C",
    centerX: 280,
    centerY: 150,
    bonds: [
      { dx: 0, dy: -86, atom: "Cl", dipoleMag: 1.1 },
      { dx: -72, dy: 48, atom: "H", dipoleMag: -0.15 },
      { dx: 0, dy: 66, atom: "H", dipoleMag: -0.15 },
      { dx: 72, dy: 48, atom: "H", dipoleMag: -0.15 },
    ],
    lonePairs: [],
    netDipoleD: 1.87,
    polar: true,
  },
];

export function MolecularPolaritySim({ onSaveObservation }: MolecularPolaritySimProps) {
  const topic = TOPIC_MAP["molecular-polarity"];
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [showVectors, setShowVectors] = useState(true);

  const mol = MOLECULES[selectedIdx];

  const netVec = useMemo(() => {
    let sx = 0;
    let sy = 0;
    mol.bonds.forEach((b) => {
      const len = Math.hypot(b.dx, b.dy);
      sx += (b.dx / len) * b.dipoleMag;
      sy += (b.dy / len) * b.dipoleMag;
    });
    return { sx, sy, mag: Math.hypot(sx, sy) };
  }, [mol]);

  const metrics: MetricSnapshot[] = [
    { label: "VSEPR Geometry", value: mol.shape, unit: undefined },
    { label: "Bond Angle", value: mol.angle, unit: undefined },
    { label: "Net Dipole", value: mol.netDipoleD.toFixed(2), unit: "D" },
    { label: "Overall Polarity", value: mol.polar ? "Polar" : "Nonpolar", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSelectedIdx(1);
        setShowVectors(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label={`${mol.formula} VSEPR structure`}
          >
            <defs>
              <marker
                id="dipole-head"
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
              </marker>
              <marker
                id="net-dipole-head"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <polygon points="0 0, 8 4, 0 8" fill="#F97316" />
              </marker>
            </defs>

            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {mol.formula} · {mol.shape} ({mol.angle})
            </text>

            {/* Lone pairs */}
            {mol.lonePairs.map((lp, i) => (
              <g
                key={`lp-${i}`}
                transform={`translate(${mol.centerX + lp.dx}, ${mol.centerY + lp.dy})`}
              >
                <ellipse
                  rx="14"
                  ry="9"
                  fill="rgba(167, 139, 250, 0.2)"
                  stroke="#A78BFA"
                  strokeDasharray="3 2"
                />
                <circle cx="-4" cy="0" r="2.3" fill="#C4B5FD" />
                <circle cx="4" cy="0" r="2.3" fill="#C4B5FD" />
              </g>
            ))}

            {/* Bonds & Individual Bond Dipoles */}
            {mol.bonds.map((b, i) => {
              const bx = mol.centerX + b.dx;
              const by = mol.centerY + b.dy;
              const ux = b.dx / Math.hypot(b.dx, b.dy);
              const uy = b.dy / Math.hypot(b.dx, b.dy);
              const dir = b.dipoleMag >= 0 ? 1 : -1;
              const mx = mol.centerX + b.dx * 0.5;
              const my = mol.centerY + b.dy * 0.5;
              return (
                <g key={`b-${i}`}>
                  <line
                    x1={mol.centerX}
                    y1={mol.centerY}
                    x2={bx}
                    y2={by}
                    stroke="#94A3B8"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {showVectors && (
                    <line
                      x1={mx - dir * ux * 20}
                      y1={my - dir * uy * 20}
                      x2={mx + dir * ux * 20}
                      y2={my + dir * uy * 20}
                      stroke="#38BDF8"
                      strokeWidth="2.2"
                      markerEnd="url(#dipole-head)"
                    />
                  )}
                  <circle
                    cx={bx}
                    cy={by}
                    r={b.atom === "H" ? 16 : 20}
                    fill={
                      b.atom === "O"
                        ? "#EF4444"
                        : b.atom === "F"
                          ? "#22C55E"
                          : b.atom === "Cl"
                            ? "#10B981"
                            : "#E2E8F0"
                    }
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  <text
                    x={bx}
                    y={by + 4}
                    textAnchor="middle"
                    className={`text-[12px] font-bold font-mono ${b.atom === "H" ? "fill-slate-900" : "fill-white"}`}
                  >
                    {b.atom}
                  </text>
                </g>
              );
            })}

            {/* Central Atom */}
            <circle
              cx={mol.centerX}
              cy={mol.centerY}
              r="24"
              fill="#3B82F6"
              stroke="#F8FAFC"
              strokeWidth="2"
            />
            <text
              x={mol.centerX}
              y={mol.centerY + 5}
              textAnchor="middle"
              className="fill-white text-[14px] font-bold font-mono"
            >
              {mol.centralAtom}
            </text>

            {/* Net Molecular Dipole Overlay */}
            {showVectors && mol.polar && netVec.mag > 0.05 && (
              <g>
                <line
                  x1={445}
                  y1={170}
                  x2={445 + (netVec.sx / netVec.mag) * 52}
                  y2={170 + (netVec.sy / netVec.mag) * 52}
                  stroke="#F97316"
                  strokeWidth="3.5"
                  markerEnd="url(#net-dipole-head)"
                />
                <text
                  x="445"
                  y="102"
                  textAnchor="middle"
                  className="fill-amber-400 text-[11px] font-mono"
                >
                  Net Dipole μ = {mol.netDipoleD.toFixed(2)} D
                </text>
              </g>
            )}
            {showVectors && !mol.polar && (
              <text
                x="455"
                y="150"
                textAnchor="middle"
                className="fill-emerald-400 text-[11px] font-mono"
              >
                ∑ Dipoles = 0.00 D (Canceled)
              </text>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Measured Molecular Dipole Moment Comparison (Debye, D)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {mol.formula}: {mol.netDipoleD.toFixed(2)} D
            </span>
          </div>
          <svg
            viewBox="0 0 600 132"
            className="w-full h-28 block"
            role="img"
            aria-label="Molecular dipole bar chart"
          >
            {MOLECULES.map((m, idx) => {
              const bx = 38 + idx * 110;
              const barH = (m.netDipoleD / 2.2) * 84;
              const active = idx === selectedIdx;
              return (
                <g key={m.id}>
                  <rect
                    x={bx}
                    y={104 - barH}
                    width="64"
                    height={Math.max(4, barH)}
                    rx="6"
                    fill={active ? "#F97316" : m.polar ? "#38BDF8" : "#64748B"}
                  />
                  <text
                    x={bx + 32}
                    y="122"
                    textAnchor="middle"
                    className="fill-current text-[11px] font-mono"
                  >
                    {m.formula}
                  </text>
                  <text
                    x={bx + 32}
                    y={98 - barH}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {m.netDipoleD.toFixed(2)} D
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Select Molecule
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {MOLECULES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`py-2 px-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                    selectedIdx === idx
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--foreground)]"
                  }`}
                >
                  {m.formula}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between pt-2 border-t border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Show Bond Dipole Arrows
            </span>
            <input
              type="checkbox"
              checked={showVectors}
              onChange={(e) => setShowVectors(e.target.checked)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        mol.polar ? "Asymmetric Dipole Addition" : "Symmetric Vector Cancellation"
      }
      dynamicInsightBody={
        mol.polar
          ? `${mol.formula} adopts a ${mol.shape.toLowerCase()} geometry (${mol.angle}), so individual bond dipoles add rather than cancel, producing a ${mol.netDipoleD.toFixed(2)} D dipole.`
          : `Although individual bonds in ${mol.formula} are polar covalent, its symmetric ${mol.shape.toLowerCase()} geometry cancels every dipole vector cleanly to 0.00 D.`
      }
      observationSummary={`${mol.formula} (${mol.shape}) -> μ=${mol.netDipoleD.toFixed(2)} D (${mol.polar ? "Polar" : "Nonpolar"})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
