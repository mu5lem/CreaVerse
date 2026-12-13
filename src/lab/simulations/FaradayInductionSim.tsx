import React, { useCallback, useEffect, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface FaradayInductionSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

interface TraceSample {
  flux: number;
  emf: number;
}

export function FaradayInductionSim({ onSaveObservation }: FaradayInductionSimProps) {
  const topic = TOPIC_MAP["faraday-induction"];

  const [turns, setTurns] = useState(5);
  const [oscSpeed, setOscSpeed] = useState(1.2);
  const [polarityFlipped, setPolarityFlipped] = useState(false);
  const [autoOscillate, setAutoOscillate] = useState(true);
  const [showFieldLines, setShowFieldLines] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    magnetX: 0.25, // normalized 0..1 across track
    prevFlux: 0,
    emf: 0,
    flux: 0,
    chargePhase: 0,
    time: 0,
    dragging: false,
    history: [] as TraceSample[],
  });

  const [readout, setReadout] = useState({
    flux: 0,
    emf: 0,
    currentMa: 0,
    history: [] as TraceSample[],
  });

  // Compute magnetic flux through coil centered at x = 0.62
  const computeFlux = useCallback(
    (mx: number) => {
      const coilX = 0.62;
      const dist = mx - coilX;
      const sign = polarityFlipped ? -1 : 1;
      // Smooth dipole flux envelope peaking when magnet center sits inside solenoid
      return sign * Math.exp(-Math.pow(dist / 0.14, 2)) * 100;
    },
    [polarityFlipped],
  );

  const stepSim = useCallback(
    (dt: number) => {
      const s = stateRef.current;
      s.time += dt;

      if (autoOscillate && !s.dragging) {
        s.magnetX = 0.45 + 0.27 * Math.sin(s.time * oscSpeed * 2.1);
      }

      const newFlux = computeFlux(s.magnetX);
      const dFluxDt = (newFlux - s.prevFlux) / Math.max(0.008, dt);
      s.prevFlux = newFlux;

      // Faraday's Law: EMF = -N * dPhi/dt (scaled to Volts for display)
      const rawEmf = (-turns * dFluxDt) / 140;
      s.emf = s.emf * 0.7 + rawEmf * 0.3; // slight physical smoothing
      s.flux = newFlux;
      s.chargePhase += s.emf * dt * 24;

      s.history.push({ flux: s.flux, emf: s.emf });
      if (s.history.length > 120) s.history.shift();

      setReadout({
        flux: s.flux,
        emf: s.emf,
        currentMa: (s.emf / 12) * 1000,
        history: [...s.history],
      });
    },
    [autoOscillate, computeFlux, oscSpeed, turns],
  );

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(300, Math.round(rect.width * dpr));
    const targetH = Math.max(200, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const w = rect.width;
    const h = rect.height;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clean laboratory canvas
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, w, h);

    const s = stateRef.current;
    const axisY = h * 0.56;
    const coilCenterX = w * 0.62;
    const coilWidth = 90 + turns * 8;
    const coilHalfW = coilWidth / 2;
    const coilR = 54;

    // Guide rail for magnet
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(32, axisY);
    ctx.lineTo(w - 32, axisY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Circuit Loop & Galvanometer / Bulb above coil
    const circuitTopY = h * 0.17;
    const leftLeadX = coilCenterX - coilHalfW + 10;
    const rightLeadX = coilCenterX + coilHalfW - 10;

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftLeadX, axisY - coilR);
    ctx.lineTo(leftLeadX, circuitTopY);
    ctx.lineTo(rightLeadX, circuitTopY);
    ctx.lineTo(rightLeadX, axisY - coilR);
    ctx.stroke();

    // Moving electron current pulses along circuit wire
    const emfMag = Math.min(1, Math.abs(s.emf) / 8);
    if (emfMag > 0.03) {
      const pulseCount = 12;
      const perimeterPts = [
        { x: leftLeadX, y: axisY - coilR },
        { x: leftLeadX, y: circuitTopY },
        { x: rightLeadX, y: circuitTopY },
        { x: rightLeadX, y: axisY - coilR },
      ];
      const seg1 = Math.abs(axisY - coilR - circuitTopY);
      const seg2 = rightLeadX - leftLeadX;
      const totalLen = seg1 * 2 + seg2;

      for (let i = 0; i < pulseCount; i++) {
        let pos = (i / pulseCount + s.chargePhase * 0.02) % 1;
        if (pos < 0) pos += 1;
        const d = pos * totalLen;
        let px = 0;
        let py = 0;
        if (d < seg1) {
          px = perimeterPts[0].x;
          py = perimeterPts[0].y - d;
        } else if (d < seg1 + seg2) {
          px = perimeterPts[1].x + (d - seg1);
          py = circuitTopY;
        } else {
          px = perimeterPts[2].x;
          py = circuitTopY + (d - seg1 - seg2);
        }

        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = s.emf > 0 ? "#0284C7" : "#D97706";
        ctx.fill();
      }
    }

    // Incandescent Bulb + Galvanometer Dial on top wire
    const bulbX = coilCenterX - 42;
    const meterX = coilCenterX + 42;

    // Bulb glow
    if (emfMag > 0.04) {
      const glow = ctx.createRadialGradient(
        bulbX,
        circuitTopY,
        3,
        bulbX,
        circuitTopY,
        44 * emfMag + 12,
      );
      glow.addColorStop(0, `rgba(250, 204, 21, ${0.85 * emfMag})`);
      glow.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bulbX, circuitTopY, 44 * emfMag + 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(bulbX, circuitTopY, 16, 0, Math.PI * 2);
    ctx.fillStyle = emfMag > 0.08 ? `rgba(254, 240, 138, ${0.4 + 0.6 * emfMag})` : "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#334155";
    ctx.stroke();
    // Filament
    ctx.beginPath();
    ctx.moveTo(bulbX - 6, circuitTopY + 4);
    ctx.lineTo(bulbX - 3, circuitTopY - 4);
    ctx.lineTo(bulbX, circuitTopY + 2);
    ctx.lineTo(bulbX + 3, circuitTopY - 4);
    ctx.lineTo(bulbX + 6, circuitTopY + 4);
    ctx.strokeStyle = emfMag > 0.1 ? "#D97706" : "#64748B";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Galvanometer dial
    ctx.beginPath();
    ctx.arc(meterX, circuitTopY, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#334155";
    ctx.stroke();

    // Needle deflection (-60deg to +60deg)
    const clampedDeflect = Math.max(-1, Math.min(1, s.emf / 9));
    const needleAngle = -Math.PI / 2 + clampedDeflect * (Math.PI / 2.6);
    ctx.beginPath();
    ctx.moveTo(meterX, circuitTopY + 6);
    ctx.lineTo(meterX + Math.cos(needleAngle) * 16, circuitTopY + 6 + Math.sin(needleAngle) * 16);
    ctx.strokeStyle = clampedDeflect >= 0 ? "#0284C7" : "#D97706";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '600 9px "IBM Plex Mono", monospace';
    ctx.fillStyle = "#64748B";
    ctx.textAlign = "center";
    ctx.fillText("EMF", meterX, circuitTopY + 17);
    ctx.textAlign = "left";

    // Back halves of copper coil loops
    for (let i = 0; i < turns; i++) {
      const lx = coilCenterX - coilHalfW + 12 + (i / Math.max(1, turns - 1)) * (coilWidth - 24);
      ctx.beginPath();
      ctx.ellipse(lx, axisY, 10, coilR, 0, Math.PI * 0.5, Math.PI * 1.5);
      ctx.strokeStyle = "#9A3412";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Magnet Position & Field Lines
    const magX = s.magnetX * w;
    const magW = 112;
    const magH = 34;

    if (showFieldLines) {
      ctx.save();
      ctx.strokeStyle = "rgba(2, 132, 199, 0.28)";
      ctx.lineWidth = 1.25;
      [-26, -14, 14, 26].forEach((offsetY) => {
        ctx.beginPath();
        const span = Math.abs(offsetY) * 3.8 + 40;
        ctx.ellipse(
          magX,
          axisY + offsetY * 1.8,
          magW * 0.72 + span * 0.25,
          Math.abs(offsetY) * 2.2,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      });
      // Axial field line
      ctx.beginPath();
      ctx.moveTo(magX - magW * 1.15, axisY);
      ctx.lineTo(magX + magW * 1.15, axisY);
      ctx.stroke();
      ctx.restore();
    }

    // Bar Magnet body
    const leftPole = polarityFlipped ? "N" : "S";
    const rightPole = polarityFlipped ? "S" : "N";
    const leftColor = leftPole === "N" ? "#DC2626" : "#0284C7";
    const rightColor = rightPole === "N" ? "#DC2626" : "#0284C7";

    ctx.fillStyle = leftColor;
    ctx.fillRect(magX - magW / 2, axisY - magH / 2, magW / 2, magH);
    ctx.fillStyle = rightColor;
    ctx.fillRect(magX, axisY - magH / 2, magW / 2, magH);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(magX - magW / 2, axisY - magH / 2, magW, magH);

    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText(leftPole, magX - magW / 4, axisY + 5);
    ctx.fillText(rightPole, magX + magW / 4, axisY + 5);
    ctx.textAlign = "left";

    // Front halves of copper coil loops (overlap magnet!)
    for (let i = 0; i < turns; i++) {
      const lx = coilCenterX - coilHalfW + 12 + (i / Math.max(1, turns - 1)) * (coilWidth - 24);
      ctx.beginPath();
      ctx.ellipse(lx, axisY, 10, coilR, 0, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.strokeStyle = "#EA580C";
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }

    // Helper label
    ctx.font = '500 11px "DM Sans", sans-serif';
    ctx.fillStyle = "#64748B";
    ctx.fillText(
      autoOscillate
        ? "Auto-oscillating or drag magnet horizontally"
        : "Drag the bar magnet through the coil",
      16,
      h - 14,
    );

    ctx.restore();
  }, [autoOscillate, polarityFlipped, showFieldLines, turns]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepSim(dt);
      drawCanvas();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stepSim, drawCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.dragging = true;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.magnetX = Math.max(0.14, Math.min(0.86, (e.clientX - rect.left) / rect.width));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.magnetX = Math.max(0.14, Math.min(0.86, (e.clientX - rect.left) / rect.width));
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
  };

  const metrics: MetricSnapshot[] = [
    { label: "Magnetic Flux (Φ_B)", value: readout.flux.toFixed(1), unit: "mWb" },
    {
      label: "Induced EMF (ℰ)",
      value: `${readout.emf >= 0 ? "+" : ""}${readout.emf.toFixed(2)}`,
      unit: "V",
    },
    {
      label: "Induced Current (I)",
      value: `${readout.currentMa >= 0 ? "+" : ""}${readout.currentMa.toFixed(0)}`,
      unit: "mA",
    },
    { label: "Coil Loops (N)", value: `${turns}`, unit: "turns" },
  ];

  // Oscilloscope SVG paths
  const hist = readout.history;
  const fluxPath = hist
    .map((pt, i) => {
      const x = 36 + (i / Math.max(1, hist.length - 1)) * 544;
      const y = 60 - (pt.flux / 110) * 44;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const emfPath = hist
    .map((pt, i) => {
      const x = 36 + (i / Math.max(1, hist.length - 1)) * 544;
      const y = 60 - Math.max(-46, Math.min(46, (pt.emf / 10) * 44));
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const dynamicInsight =
    Math.abs(readout.emf) < 0.25
      ? {
          title: "Zero Flux Derivative (dΦ_B / dt ≈ 0)",
          body: "Even when magnetic flux through the coil is at its peak, zero relative motion produces zero induced voltage. Induction depends strictly on the rate of change of flux.",
        }
      : readout.emf > 0
        ? {
            title: "Positive Induced EMF (Lenz Opposition)",
            body: "Flux change induces a clockwise current (blue charge pulses) whose own magnetic field opposes the approaching or departing pole.",
          }
        : {
            title: "Negative Induced EMF (Reversed Current)",
            body: "Reversing the direction of magnet motion or flipping its poles reverses dΦ_B/dt, driving current in the opposite direction (amber charge pulses).",
          };

  return (
    <SimulationShell
      topic={topic}
      isPlaying={autoOscillate}
      onTogglePlay={() => setAutoOscillate((p) => !p)}
      onReset={() => {
        setTurns(5);
        setOscSpeed(1.2);
        setPolarityFlipped(false);
        setAutoOscillate(true);
        setShowFieldLines(true);
      }}
      stageToolbarExtra={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPolarityFlipped((v) => !v)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Flip N/S Poles
          </button>
          <button
            type="button"
            onClick={() => setShowFieldLines((v) => !v)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showFieldLines
                ? "bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
            }`}
          >
            {showFieldLines ? "Hide Field Lines" : "Show Field Lines"}
          </button>
        </div>
      }
      canvasStage={
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full h-[350px] sm:h-[385px] block cursor-grab active:cursor-grabbing touch-none"
        />
      }
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Live Flux & Induced EMF Oscilloscope
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-sky-600 dark:text-sky-400">- - Flux Φ_B(t)</span>
              <span className="text-[var(--ember-text)]">— Induced EMF ℰ(t)</span>
            </div>
          </div>
          <svg
            viewBox="0 0 600 120"
            className="w-full h-30 block"
            role="img"
            aria-label="Oscilloscope trace of magnetic flux and induced EMF"
          >
            <line
              x1="36"
              y1="60"
              x2="580"
              y2="60"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            <line
              x1="36"
              y1="16"
              x2="580"
              y2="16"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <line
              x1="36"
              y1="104"
              x2="580"
              y2="104"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <text x="6" y="64" className="fill-slate-400 text-[10px] font-mono">
              0
            </text>
            <text x="6" y="20" className="fill-slate-400 text-[10px] font-mono">
              +
            </text>
            <text x="6" y="106" className="fill-slate-400 text-[10px] font-mono">
              −
            </text>
            {hist.length > 1 && (
              <>
                <path
                  d={fluxPath}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="1.75"
                  strokeDasharray="4 3"
                />
                <path d={emfPath} fill="none" stroke="var(--ember)" strokeWidth="2.25" />
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Coil Turns (N)</span>
              <span className="font-mono text-[var(--foreground)]">{turns} loops</span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              step={1}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Oscillation Speed (ω)</span>
              <span className="font-mono text-[var(--foreground)]">{oscSpeed.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.6}
              step={0.1}
              value={oscSpeed}
              onChange={(e) => setOscSpeed(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div className="pt-1 flex items-center justify-between text-xs">
            <span className="text-[var(--muted-foreground)]">Motion Mode</span>
            <div className="flex items-center gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              <button
                type="button"
                onClick={() => setAutoOscillate(true)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  autoOscillate
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Auto
              </button>
              <button
                type="button"
                onClick={() => setAutoOscillate(false)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  !autoOscillate
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Manual Drag
              </button>
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={dynamicInsight.title}
      dynamicInsightBody={dynamicInsight.body}
      observationSummary={`N = ${turns} turns, Φ_B = ${readout.flux.toFixed(1)} mWb, ℰ = ${readout.emf.toFixed(2)} V`}
      onSaveObservation={onSaveObservation}
    />
  );
}
