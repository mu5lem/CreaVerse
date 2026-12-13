import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface AtomicOrbitalsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface OrbitalPreset {
  id: string;
  label: string;
  n: number;
  l: number;
  m: number;
  subshellName: string;
}

const ORBITALS: OrbitalPreset[] = [
  { id: "1s", label: "1s", n: 1, l: 0, m: 0, subshellName: "1s (Spherical)" },
  { id: "2s", label: "2s", n: 2, l: 0, m: 0, subshellName: "2s (1 Radial Node)" },
  { id: "2pz", label: "2p_z", n: 2, l: 1, m: 0, subshellName: "2p_z (Axial Dumbbell)" },
  { id: "3s", label: "3s", n: 3, l: 0, m: 0, subshellName: "3s (2 Radial Nodes)" },
  { id: "3pz", label: "3p_z", n: 3, l: 1, m: 0, subshellName: "3p_z (Nested Lobes)" },
  { id: "3dz2", label: "3d_z²", n: 3, l: 2, m: 0, subshellName: "3d_z² (Torus + Lobes)" },
  { id: "3dxz", label: "3d_xz", n: 3, l: 2, m: 1, subshellName: "3d_xz (Cloverleaf)" },
  { id: "4dz2", label: "4d_z²", n: 4, l: 2, m: 0, subshellName: "4d_z² (1 Radial Node)" },
];

// Analytical hydrogenic radial wavefunction R_{nl}(r) in atomic units (a_0 = 1)
function radialWavefunction(n: number, l: number, r: number): number {
  const rho = (2 * r) / n;
  if (n === 1 && l === 0) return 2 * Math.exp(-r);
  if (n === 2 && l === 0) return (1 / Math.SQRT2) * (1 - 0.5 * r) * Math.exp(-r / 2);
  if (n === 2 && l === 1) return (1 / (2 * Math.sqrt(6))) * r * Math.exp(-r / 2);
  if (n === 3 && l === 0) {
    return (2 / (3 * Math.sqrt(3))) * (1 - (2 * r) / 3 + (2 * r * r) / 27) * Math.exp(-r / 3);
  }
  if (n === 3 && l === 1) {
    return (8 / (27 * Math.sqrt(6))) * (1 - r / 6) * rho * Math.exp(-r / 3);
  }
  if (n === 3 && l === 2) {
    return (4 / (81 * Math.sqrt(30))) * r * r * Math.exp(-r / 3);
  }
  if (n === 4 && l === 2) {
    return (1 / (768 * Math.sqrt(5))) * (12 - r) * r * r * Math.exp(-r / 4);
  }
  return 0;
}

// Real angular part in xz-plane (phi = 0, cos(theta) = z/r, sin(theta) = x/r)
function angularFactor(l: number, m: number, cosT: number, sinT: number): number {
  if (l === 0) return 0.28209; // 1 / sqrt(4pi)
  if (l === 1 && m === 0) return 0.4886 * cosT;
  if (l === 2 && m === 0) return 0.31539 * (3 * cosT * cosT - 1);
  if (l === 2 && m === 1) return 1.09255 * sinT * cosT;
  return 0.28209;
}

export function AtomicOrbitalsSim({ onSaveObservation }: AtomicOrbitalsSimProps) {
  const topic = TOPIC_MAP["atomic-orbitals"];

  const [selectedId, setSelectedId] = useState("3dz2");
  const [viewMode, setViewMode] = useState<"density" | "phase">("phase");
  const [bohrWindow, setBohrWindow] = useState(22); // half-width in a0

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbital = useMemo(
    () => ORBITALS.find((o) => o.id === selectedId) ?? ORBITALS[0],
    [selectedId],
  );

  // Render crisp cross-section slice on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    // Compute pixel buffer at 240x160 for instantaneous crisp rendering
    const bufW = 260;
    const bufH = 176;
    const off = document.createElement("canvas");
    off.width = bufW;
    off.height = bufH;
    const offCtx = off.getContext("2d");
    if (!offCtx) return;

    const grid = new Float32Array(bufW * bufH);
    let maxAbs = 1e-9;

    const aspect = bufW / bufH;
    const halfZ = bohrWindow;
    const halfX = bohrWindow * aspect;

    for (let py = 0; py < bufH; py++) {
      const z = halfZ - (py / (bufH - 1)) * 2 * halfZ;
      for (let px = 0; px < bufW; px++) {
        const x = -halfX + (px / (bufW - 1)) * 2 * halfX;
        const r = Math.sqrt(x * x + z * z);
        const cosT = r > 1e-6 ? z / r : 1;
        const sinT = r > 1e-6 ? x / r : 0;

        const psi =
          radialWavefunction(orbital.n, orbital.l, r) *
          angularFactor(orbital.l, orbital.m, cosT, sinT);
        const val = viewMode === "density" ? psi * psi : psi;
        grid[py * bufW + px] = val;
        if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
      }
    }

    const img = offCtx.createImageData(bufW, bufH);
    const data = img.data;

    for (let i = 0; i < grid.length; i++) {
      const norm = grid[i] / maxAbs;
      const idx = i * 4;

      if (viewMode === "density") {
        // Gamma-boosted density ramp on deep obsidian slate (#090D16 -> cyan -> bright white-gold)
        const intensity = Math.pow(Math.max(0, norm), 0.42);
        data[idx] = Math.round(9 + intensity * 235);
        data[idx + 1] = Math.round(13 + Math.pow(intensity, 0.78) * 235);
        data[idx + 2] = Math.round(24 + Math.pow(intensity, 0.45) * 228);
      } else {
        // Phase-signed wavefunction (+psi = sky/cyan, -psi = amber/coral, 0 = obsidian)
        const mag = Math.pow(Math.abs(norm), 0.48);
        if (norm >= 0) {
          data[idx] = Math.round(11 + mag * 45);
          data[idx + 1] = Math.round(17 + mag * 172);
          data[idx + 2] = Math.round(32 + mag * 216);
        } else {
          data[idx] = Math.round(11 + mag * 234);
          data[idx + 1] = Math.round(17 + mag * 102);
          data[idx + 2] = Math.round(32 + mag * 52);
        }
      }
      data[idx + 3] = 255;
    }

    offCtx.putImageData(img, 0, 0);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, w, h);

    // Coordinate crosshairs & nucleus marker
    ctx.strokeStyle = "rgba(226, 232, 240, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Scale bar & Phase Legend
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = "#CBD5E1";
    ctx.fillText(`xz-Cross Section (±${bohrWindow} a₀)`, 14, 22);

    if (viewMode === "phase") {
      ctx.fillStyle = "#38BDF8";
      ctx.fillText("■ +ψ Phase", w - 185, 22);
      ctx.fillStyle = "#FB923C";
      ctx.fillText("■ −ψ Phase", w - 95, 22);
    } else {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText("Probability Density |ψ|²", w - 190, 22);
    }

    ctx.restore();
  }, [orbital, viewMode, bohrWindow]);

  // Radial probability distribution P(r) = r^2 * |R_nl(r)|^2
  const radialData = useMemo(() => {
    const rMax = Math.max(18, bohrWindow * 1.15);
    const pts: { r: number; p: number }[] = [];
    let maxP = 1e-9;
    for (let i = 0; i <= 120; i++) {
      const r = (i / 120) * rMax;
      const R = radialWavefunction(orbital.n, orbital.l, r);
      const p = r * r * R * R;
      if (p > maxP) maxP = p;
      pts.push({ r, p });
    }
    return { pts, maxP, rMax };
  }, [orbital, bohrWindow]);

  const radialPath = radialData.pts
    .map((pt, idx) => {
      const x = 40 + (pt.r / radialData.rMax) * 540;
      const y = 110 - (pt.p / radialData.maxP) * 84;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const radialNodes = orbital.n - orbital.l - 1;
  const angularNodes = orbital.l;
  const energyEv = -13.6 / (orbital.n * orbital.n);

  const metrics: MetricSnapshot[] = [
    {
      label: "Quantum Numbers",
      value: `(${orbital.n}, ${orbital.l}, ${orbital.m})`,
      unit: "n,l,m",
    },
    { label: "Orbital Energy (Eₙ)", value: energyEv.toFixed(2), unit: "eV" },
    { label: "Radial Nodes", value: `${radialNodes}`, unit: "shells" },
    { label: "Angular Nodes", value: `${angularNodes}`, unit: "planes" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSelectedId("3dz2");
        setViewMode("phase");
        setBohrWindow(22);
      }}
      stageToolbarExtra={
        <div className="flex items-center gap-1 p-1 bg-[var(--parchment)] rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode("phase")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "phase"
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                : "text-[var(--muted-foreground)]"
            }`}
          >
            Wavefunction (±ψ)
          </button>
          <button
            type="button"
            onClick={() => setViewMode("density")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "density"
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                : "text-[var(--muted-foreground)]"
            }`}
          >
            Probability (|ψ|²)
          </button>
        </div>
      }
      canvasStage={<canvas ref={canvasRef} className="w-full h-[350px] sm:h-[385px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Radial Probability Distribution P(r) = 4πr² |Rₙₗ(r)|²
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Radius r (Bohr radii a₀)
            </span>
          </div>
          <svg
            viewBox="0 0 600 130"
            className="w-full h-32 block"
            role="img"
            aria-label="Radial probability distribution curve"
          >
            <line
              x1="40"
              y1="110"
              x2="580"
              y2="110"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="40"
              y1="20"
              x2="40"
              y2="110"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path d={`${radialPath} L 580 110 L 40 110 Z`} fill="rgba(2, 132, 199, 0.14)" />
            <path d={radialPath} fill="none" stroke="#0284C7" strokeWidth="2.2" />
            <text x="40" y="125" className="fill-slate-400 text-[10px] font-mono">
              0 a₀
            </text>
            <text
              x="310"
              y="125"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              {(radialData.rMax / 2).toFixed(0)} a₀
            </text>
            <text x="580" y="125" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {radialData.rMax.toFixed(0)} a₀
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Select Hydrogenic Orbital
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ORBITALS.map((orb) => (
                <button
                  key={orb.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(orb.id);
                    setBohrWindow(orb.n === 1 ? 8 : orb.n === 2 ? 14 : orb.n === 3 ? 22 : 30);
                  }}
                  className={`px-2 py-2 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                    selectedId === orb.id
                      ? "bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]"
                      : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
                  }`}
                >
                  {orb.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Spatial Scale (±r Window)
              </span>
              <span className="font-mono text-[var(--foreground)]">±{bohrWindow} a₀</span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              step={2}
              value={bohrWindow}
              onChange={(e) => setBohrWindow(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${orbital.subshellName} · ${radialNodes + angularNodes} Total Nodes`}
      dynamicInsightBody={`This state contains ${radialNodes} spherical radial node${
        radialNodes === 1 ? "" : "s"
      } (visible as zeros in P(r)) and ${angularNodes} angular nodal surface${
        angularNodes === 1 ? "" : "s"
      } where wavefunction phase flips sign between +ψ (cyan) and −ψ (amber).`}
      observationSummary={`Orbital ${orbital.label} (n=${orbital.n}, l=${orbital.l}, m=${orbital.m}), E = ${energyEv.toFixed(
        2,
      )} eV`}
      onSaveObservation={onSaveObservation}
    />
  );
}
