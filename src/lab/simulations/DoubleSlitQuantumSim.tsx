import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DoubleSlitQuantumSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function DoubleSlitQuantumSim({ onSaveObservation }: DoubleSlitQuantumSimProps) {
  const topic = TOPIC_MAP["double-slit-quantum"];
  const [whichPathDetector, setWhichPathDetector] = useState(false);
  const [slitSep, setSlitSep] = useState(3.2);
  const [quantaCount, setQuantaCount] = useState(120);
  const [isPlaying, setIsPlaying] = useState(true);

  const hitsRef = useRef<{ x: number; y: number }[]>([]);

  const probAtY = (u: number) => {
    // u in [-1, 1] across detector screen
    const sigma = 0.65;
    const envelope = Math.exp(-(u * u) / (2 * sigma * sigma));
    if (whichPathDetector) {
      // Classical two-slit incoherent sum
      const offset = 0.22;
      const g1 = Math.exp(-Math.pow(u - offset, 2) / 0.08);
      const g2 = Math.exp(-Math.pow(u + offset, 2) / 0.08);
      return 0.5 * (g1 + g2);
    }
    // Quantum interference fringes
    const fringe = Math.pow(Math.cos(slitSep * Math.PI * u), 2);
    return envelope * fringe;
  };

  const sampleU = () => {
    for (let k = 0; k < 25; k++) {
      const u = Math.random() * 2 - 1;
      if (Math.random() <= probAtY(u)) return u;
    }
    return 0;
  };

  // Ensure deterministic matching hits array size
  if (hitsRef.current.length !== quantaCount) {
    if (hitsRef.current.length < quantaCount) {
      while (hitsRef.current.length < quantaCount) {
        hitsRef.current.push({ x: Math.random(), y: sampleU() });
      }
    } else {
      hitsRef.current = hitsRef.current.slice(0, quantaCount);
    }
  }

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setQuantaCount((prev) => {
        if (prev >= 500) {
          setIsPlaying(false);
          return 500;
        }
        return prev + 12;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const intensityCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = (i / 120) * 2 - 1;
      const val = probAtY(u);
      const x = 44 + (i / 120) * 530;
      const y = 132 - val * 106;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [slitSep, whichPathDetector]);

  const resetQuanta = (detectorVal = whichPathDetector, sepVal = slitSep) => {
    hitsRef.current = [];
    setWhichPathDetector(detectorVal);
    setSlitSep(sepVal);
    setQuantaCount(36);
    setIsPlaying(true);
  };

  const fringeVisibility = whichPathDetector ? "0.00 (Collapsed)" : "1.00 (Coherent)";

  const metrics: MetricSnapshot[] = [
    { label: "Detected Quanta", value: String(quantaCount), unit: "e⁻ / γ" },
    { label: "Which-Path Sensor", value: whichPathDetector ? "Active" : "Off", unit: undefined },
    { label: "Fringe Visibility", value: fringeVisibility, unit: undefined },
    { label: "Slit Ratio (d/λ)", value: slitSep.toFixed(1), unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => setQuantaCount((c) => Math.min(500, c + 30))}
      onReset={() => resetQuanta(false, 3.2)}
      canvasStage={
        <div className="bg-[#070B16] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Quantum double slit detector"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {whichPathDetector
                ? "Detector ON: Path Measured → Superposition Collapses to 2 Classical Bands"
                : "Detector OFF: Single Quanta Arrive as Dots & Build Interference Fringes"}
            </text>

            {/* Source */}
            <rect x="24" y="128" width="38" height="32" rx="6" fill="#1E293B" stroke="#38BDF8" />
            <text x="43" y="148" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              e⁻
            </text>

            {/* Double-slit barrier */}
            <rect x="165" y="42" width="12" height="62" fill="#475569" />
            <rect x="165" y="124" width="12" height="38" fill="#475569" />
            <rect x="165" y="182" width="12" height="68" fill="#475569" />

            {whichPathDetector && (
              <circle
                cx="171"
                cy="114"
                r="9"
                fill="none"
                stroke="#F43F5E"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
            )}

            {/* Wave or particle trajectories */}
            {!whichPathDetector ? (
              [1, 2, 3].map((rIdx) => (
                <g key={rIdx} stroke="rgba(56, 189, 248, 0.25)" fill="none" strokeWidth="1.4">
                  <path
                    d={`M 177 ${114 - rIdx * 20} A ${rIdx * 24} ${rIdx * 24} 0 0 1 177 ${114 + rIdx * 20}`}
                  />
                  <path
                    d={`M 177 ${172 - rIdx * 20} A ${rIdx * 24} ${rIdx * 24} 0 0 1 177 ${172 + rIdx * 20}`}
                  />
                </g>
              ))
            ) : (
              <g stroke="rgba(244, 63, 94, 0.35)" strokeDasharray="4 4">
                <line x1="177" y1="114" x2="365" y2="114" />
                <line x1="177" y1="172" x2="365" y2="172" />
              </g>
            )}

            {/* Detector Screen */}
            <rect
              x="365"
              y="40"
              width="170"
              height="214"
              rx="8"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {hitsRef.current.map((pt, i) => (
              <circle
                key={i}
                cx={376 + pt.x * 148}
                cy={147 + pt.y * 96}
                r="1.9"
                fill={whichPathDetector ? "#FB7185" : "#38BDF8"}
                fillOpacity="0.85"
              />
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Probability Density P(y) = |ψ₁ + ψ₂|² Across Detector Screen
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {whichPathDetector ? "Classical Sum" : "Quantum Interference"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Quantum probability distribution"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={intensityCurve}
              fill="none"
              stroke={whichPathDetector ? "#FB7185" : "#38BDF8"}
              strokeWidth="2.4"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              −y
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Center (y = 0)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              +y
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)] cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Turn On Which-Path Slit Detector
            </span>
            <input
              type="checkbox"
              checked={whichPathDetector}
              onChange={(e) => resetQuanta(e.target.checked, slitSep)}
              className="w-4 h-4 accent-[var(--ember)]"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Slit Separation / Wavelength (d/λ)
              </span>
              <span className="font-mono text-[var(--foreground)]">{slitSep.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.6}
              max={5.0}
              step={0.4}
              value={slitSep}
              onChange={(e) => resetQuanta(whichPathDetector, Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        whichPathDetector
          ? "Measurement Collapses Interference"
          : "Single-Quantum Self-Interference"
      }
      dynamicInsightBody={
        whichPathDetector
          ? "Measuring which slit each electron passes through destroys phase coherence between ψ₁ and ψ₂, eliminating dark destructive fringes into two classical humps."
          : "Even fired one particle at a time, each quantum interferes with itself through both slits, populating bright constructive bands over time."
      }
      observationSummary={`Detector=${whichPathDetector ? "ON" : "OFF"}, d/lambda=${slitSep}, hits=${quantaCount}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
