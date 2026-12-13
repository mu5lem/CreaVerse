import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface WaveInterferenceSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const SIM_W = 240;
const SIM_H = 140;

export function WaveInterferenceSim({ onSaveObservation }: WaveInterferenceSimProps) {
  const topic = TOPIC_MAP["wave-interference"];

  const [separation, setSeparation] = useState(56); // mm
  const [wavelength, setWavelength] = useState(22); // mm
  const [phaseDeg, setPhaseDeg] = useState(0); // degrees
  const [frequency, setFrequency] = useState(1.4); // Hz
  const [showNodalLines, setShowNodalLines] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [probe, setProbe] = useState<{ x: number; y: number } | null>({ x: 0.72, y: 0.34 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const phaseTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const renderFrame = (tPhase: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!offscreenRef.current) {
      const off = document.createElement("canvas");
      off.width = SIM_W;
      off.height = SIM_H;
      offscreenRef.current = off;
    }
    const off = offscreenRef.current;
    const offCtx = off.getContext("2d");
    if (!offCtx) return;

    const img = offCtx.createImageData(SIM_W, SIM_H);
    const data = img.data;

    // Physical tank mapping: width = 240mm, height = 140mm
    const s1x = 28;
    const s1y = SIM_H / 2 - separation / 2;
    const s2x = 28;
    const s2y = SIM_H / 2 + separation / 2;

    const k = (2 * Math.PI) / wavelength;
    const dPhi = (phaseDeg * Math.PI) / 180;

    for (let y = 0; y < SIM_H; y++) {
      const dy1 = y - s1y;
      const dy2 = y - s2y;
      const dy1Sq = dy1 * dy1;
      const dy2Sq = dy2 * dy2;

      for (let x = 0; x < SIM_W; x++) {
        const dx1 = x - s1x;
        const dx2 = x - s2x;
        const r1 = Math.sqrt(dx1 * dx1 + dy1Sq);
        const r2 = Math.sqrt(dx2 * dx2 + dy2Sq);

        // Gentle 1/sqrt(r) attenuation with minimum clamp
        const a1 = 1 / Math.sqrt(Math.max(12, r1) * 0.14);
        const a2 = 1 / Math.sqrt(Math.max(12, r2) * 0.14);

        const w1 = a1 * Math.sin(k * r1 - tPhase);
        const w2 = a2 * Math.sin(k * r2 - tPhase + dPhi);
        const amp = Math.max(-1, Math.min(1, (w1 + w2) * 0.55));

        const idx = (y * SIM_W + x) * 4;
        if (amp >= 0) {
          // Crest: crisp white -> sky-500 (#0284C7)
          data[idx] = Math.round(248 - amp * (248 - 2));
          data[idx + 1] = Math.round(250 - amp * (250 - 132));
          data[idx + 2] = Math.round(252 - amp * (252 - 199));
        } else {
          // Trough: crisp white -> deep slate (#1E293B)
          const mag = -amp;
          data[idx] = Math.round(248 - mag * (248 - 30));
          data[idx + 1] = Math.round(250 - mag * (250 - 41));
          data[idx + 2] = Math.round(252 - mag * (252 - 59));
        }
        data[idx + 3] = 255;
      }
    }

    offCtx.putImageData(img, 0, 0);

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(300, Math.round(rect.width * dpr));
    const targetH = Math.max(200, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, w, h);

    const scaleX = w / SIM_W;
    const scaleY = h / SIM_H;

    // Optional nodal line curves (where path diff + phase shift = (m + 0.5) * lambda)
    if (showNodalLines) {
      ctx.save();
      ctx.strokeStyle = "rgba(217, 119, 6, 0.55)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);

      const maxOrder = Math.floor(separation / wavelength) + 1;
      for (let m = -maxOrder; m <= maxOrder; m++) {
        const deltaTarget = (m + 0.5 - phaseDeg / 360) * wavelength;
        if (Math.abs(deltaTarget) >= separation) continue;

        ctx.beginPath();
        let started = false;
        for (let xi = 28; xi <= SIM_W; xi += 3) {
          // Solve |r1 - r2| = deltaTarget along vertical line x = xi via binary search on y
          // Wait: r1 - r2 decreases monotonically with y for y between s1y..s2y and beyond
          const findY = (target: number) => {
            let lo = 0;
            let hi = SIM_H;
            for (let iter = 0; iter < 16; iter++) {
              const mid = (lo + hi) * 0.5;
              const d1 = Math.hypot(xi - s1x, mid - s1y);
              const d2 = Math.hypot(xi - s2x, mid - s2y);
              const diff = d1 - d2; // negative near top (r1 < r2), positive near bottom (r1 > r2)
              if (diff < target) lo = mid;
              else hi = mid;
            }
            return (lo + hi) * 0.5;
          };

          const ySol = findY(deltaTarget);
          const d1 = Math.hypot(xi - s1x, ySol - s1y);
          const d2 = Math.hypot(xi - s2x, ySol - s2y);
          if (Math.abs(d1 - d2 - deltaTarget) < 1.5 && ySol > 1 && ySol < SIM_H - 1) {
            const px = xi * scaleX;
            const py = ySol * scaleY;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Barrier Slit Wall at x = 28
    ctx.fillStyle = "#0F172A";
    const wallX = s1x * scaleX - 3;
    const gapHalf = 4 * scaleY;
    ctx.fillRect(wallX, 0, 6, Math.max(0, s1y * scaleY - gapHalf));
    ctx.fillRect(
      wallX,
      s1y * scaleY + gapHalf,
      6,
      Math.max(0, s2y * scaleY - gapHalf - (s1y * scaleY + gapHalf)),
    );
    ctx.fillRect(wallX, s2y * scaleY + gapHalf, 6, Math.max(0, h - (s2y * scaleY + gapHalf)));

    // Source markers S1, S2
    [
      { y: s1y, label: "S₁" },
      { y: s2y, label: "S₂" },
    ].forEach((s) => {
      const px = s1x * scaleX;
      const py = s.y * scaleY;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#0284C7";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#0F172A";
      ctx.fillText(s.label, px - 22, py + 4);
    });

    // Detector screen border on right edge
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w - 2, 0);
    ctx.lineTo(w - 2, h);
    ctx.stroke();

    // Crosshair Probe rays
    if (probe) {
      const px = probe.x * w;
      const py = probe.y * h;

      ctx.save();
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(s1x * scaleX, s1y * scaleY);
      ctx.lineTo(px, py);
      ctx.moveTo(s2x * scaleX, s2y * scaleY);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      // Crosshair reticle
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.moveTo(px - 10, py);
      ctx.lineTo(px + 10, py);
      ctx.moveTo(px, py - 10);
      ctx.lineTo(px, py + 10);
      ctx.stroke();
    }

    ctx.restore();
  };

  useEffect(() => {
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isPlaying) {
        phaseTimeRef.current += dt * frequency * Math.PI * 2;
      }
      renderFrame(phaseTimeRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  });

  // Compute screen intensity profile along x = 236mm
  const screenProfile = useMemo(() => {
    const pts: { y: number; intensity: number }[] = [];
    const xScreen = 236;
    const s1x = 28;
    const s1y = SIM_H / 2 - separation / 2;
    const s2y = SIM_H / 2 + separation / 2;
    const k = (2 * Math.PI) / wavelength;
    const dPhi = (phaseDeg * Math.PI) / 180;

    for (let y = 0; y <= SIM_H; y += 2) {
      const r1 = Math.hypot(xScreen - s1x, y - s1y);
      const r2 = Math.hypot(xScreen - s1x, y - s2y);
      const phaseDiff = k * (r1 - r2) - dPhi;
      const intensity = Math.pow(Math.cos(phaseDiff / 2), 2);
      pts.push({ y, intensity });
    }
    return pts;
  }, [separation, wavelength, phaseDeg]);

  // Probe measurements
  const probeData = useMemo(() => {
    if (!probe) return null;
    const mx = probe.x * SIM_W;
    const my = probe.y * SIM_H;
    const s1x = 28;
    const s1y = SIM_H / 2 - separation / 2;
    const s2y = SIM_H / 2 + separation / 2;
    const r1 = Math.hypot(mx - s1x, my - s1y);
    const r2 = Math.hypot(mx - s1x, my - s2y);
    const deltaR = Math.abs(r1 - r2);
    const effCycles = (r1 - r2) / wavelength - phaseDeg / 360;
    const cosVal = Math.abs(Math.cos(Math.PI * effCycles));
    const state =
      cosVal > 0.85 ? "Constructive Peak" : cosVal < 0.25 ? "Destructive Node" : "Intermediate";
    return {
      r1,
      r2,
      deltaR,
      ratio: deltaR / wavelength,
      state,
      intensityPct: Math.round(cosVal * cosVal * 100),
    };
  }, [probe, separation, wavelength, phaseDeg]);

  const firstOrderAngleDeg = useMemo(() => {
    const ratio = wavelength / separation;
    if (ratio > 1) return null;
    return (Math.asin(ratio) * 180) / Math.PI;
  }, [wavelength, separation]);

  const maxOrderCount = Math.floor(separation / wavelength);

  const metrics: MetricSnapshot[] = [
    {
      label: "Path Ratio (d / λ)",
      value: (separation / wavelength).toFixed(2),
      unit: "cycles",
    },
    {
      label: "1st Fringe Angle (θ₁)",
      value: firstOrderAngleDeg !== null ? firstOrderAngleDeg.toFixed(1) : "None",
      unit: firstOrderAngleDeg !== null ? "deg" : undefined,
    },
    {
      label: "Max Order (m_max)",
      value: `${maxOrderCount}`,
      unit: "orders",
    },
    {
      label: "Probe Intensity",
      value: probeData ? `${probeData.intensityPct}` : "—",
      unit: probeData ? "%" : undefined,
    },
  ];

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.14, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.03, Math.min(0.97, (e.clientY - rect.top) / rect.height));
    setProbe({ x, y });
  };

  const resetAll = () => {
    setSeparation(56);
    setWavelength(22);
    setPhaseDeg(0);
    setFrequency(1.4);
    setShowNodalLines(true);
    setIsPlaying(true);
    setProbe({ x: 0.72, y: 0.34 });
  };

  const svgPath = screenProfile
    .map((pt, idx) => {
      const sx = (pt.y / SIM_H) * 560 + 20;
      const sy = 105 - pt.intensity * 78;
      return `${idx === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    })
    .join(" ");

  const dynamicInsight =
    phaseDeg >= 150 && phaseDeg <= 210
      ? {
          title: "Anti-Phase Inversion (Δφ ≈ 180°)",
          body: "Because the two sources oscillate half a cycle out of phase, the central axis (Δr = 0) becomes a destructive nodal line instead of a bright central maximum.",
        }
      : separation < wavelength
        ? {
            title: "Sub-Wavelength Separation (d < λ)",
            body: "Source spacing is smaller than one wavelength, so no first-order constructive fringe forms off-axis—only the broad central interference lobe propagates.",
          }
        : {
            title: "Multi-Fringe Interference Regime",
            body: `With d/λ = ${(separation / wavelength).toFixed(2)}, ${
              2 * maxOrderCount + 1
            } distinct constructive maxima span the far-field screen, separated by amber nodal lines.`,
          };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => {
        setIsPlaying(false);
        phaseTimeRef.current += 0.45;
        renderFrame(phaseTimeRef.current);
      }}
      onReset={resetAll}
      stageToolbarExtra={
        <button
          type="button"
          onClick={() => setShowNodalLines((v) => !v)}
          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showNodalLines
              ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300"
              : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
          }`}
        >
          {showNodalLines ? "Hide Nodal Lines" : "Show Nodal Lines"}
        </button>
      }
      canvasStage={
        <div className="relative">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointer}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleCanvasPointer(e);
            }}
            className="w-full h-[340px] sm:h-[380px] block cursor-crosshair touch-none"
          />
          {probeData && (
            <div className="px-4 py-2.5 bg-[var(--card)]/95 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 text-[var(--muted-foreground)]">
                <span className="font-medium text-[var(--foreground)]">
                  Click/Drag Canvas Probe
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  r₁ = {probeData.r1.toFixed(1)} mm, r₂ = {probeData.r2.toFixed(1)} mm
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  |Δr| = {probeData.deltaR.toFixed(1)} mm ({probeData.ratio.toFixed(2)}λ)
                </span>
              </div>
              <span
                className={`font-medium ${
                  probeData.state === "Constructive Peak"
                    ? "text-sky-600 dark:text-sky-400"
                    : probeData.state === "Destructive Node"
                      ? "text-[var(--ember-text)]"
                      : "text-[var(--muted-foreground)]"
                }`}
              >
                {probeData.state} ({probeData.intensityPct}% Intensity)
              </span>
            </div>
          )}
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Far-Field Screen Intensity Profile I(y)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Detector Plane x = 236 mm
            </span>
          </div>
          <svg
            viewBox="0 0 600 125"
            className="w-full h-32 block"
            role="img"
            aria-label="Far-field interference intensity curve"
          >
            {[27, 66, 105].map((yPos) => (
              <line
                key={yPos}
                x1="20"
                y1={yPos}
                x2="580"
                y2={yPos}
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
            ))}
            <line
              x1="300"
              y1="18"
              x2="300"
              y2="105"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeDasharray="3 3"
            />
            <path d={`${svgPath} L 580 105 L 20 105 Z`} fill="rgba(2, 132, 199, 0.14)" />
            <path d={svgPath} fill="none" stroke="#0284C7" strokeWidth="2" />
            <text x="20" y="120" className="fill-slate-400 text-[10px] font-mono">
              Top Edge (-70 mm)
            </text>
            <text
              x="300"
              y="120"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Central Axis (0 mm)
            </text>
            <text x="580" y="120" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Bottom Edge (+70 mm)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSeparation(56);
                setWavelength(22);
                setPhaseDeg(0);
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Double Slit
            </button>
            <button
              type="button"
              onClick={() => {
                setSeparation(60);
                setWavelength(24);
                setPhaseDeg(180);
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              Anti-Phase (180°)
            </button>
            <button
              type="button"
              onClick={() => {
                setSeparation(104);
                setWavelength(16);
                setPhaseDeg(0);
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer"
            >
              High-Order Fringes
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Source Separation (d)</span>
              <span className="font-mono text-[var(--foreground)]">{separation} mm</span>
            </div>
            <input
              type="range"
              min={16}
              max={116}
              step={2}
              value={separation}
              onChange={(e) => setSeparation(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Wavelength (λ)</span>
              <span className="font-mono text-[var(--foreground)]">{wavelength} mm</span>
            </div>
            <input
              type="range"
              min={12}
              max={48}
              step={1}
              value={wavelength}
              onChange={(e) => setWavelength(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Phase Offset (Δφ)</span>
              <span className="font-mono text-[var(--foreground)]">{phaseDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={15}
              value={phaseDeg}
              onChange={(e) => setPhaseDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Wave Frequency (f)</span>
              <span className="font-mono text-[var(--foreground)]">{frequency.toFixed(1)} Hz</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`d = ${separation} mm, λ = ${wavelength} mm, Δφ = ${phaseDeg}°`}
      onSaveObservation={onSaveObservation}
    />
  );
}
