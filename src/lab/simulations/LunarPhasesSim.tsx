import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LunarPhasesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function getPhaseName(angleDeg: number) {
  const a = ((angleDeg % 360) + 360) % 360;
  if (a < 18 || a >= 342) return "New Moon";
  if (a < 72) return "Waxing Crescent";
  if (a < 108) return "First Quarter";
  if (a < 162) return "Waxing Gibbous";
  if (a < 198) return "Full Moon";
  if (a < 252) return "Waning Gibbous";
  if (a < 288) return "Last Quarter";
  return "Waning Crescent";
}

export function LunarPhasesSim({ onSaveObservation }: LunarPhasesSimProps) {
  const topic = TOPIC_MAP["lunar-phases"];
  const [orbitDeg, setOrbitDeg] = useState(115); // 0 = between Sun & Earth (New), 180 = Full
  const [tiltAligned, setTiltAligned] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setOrbitDeg((prev) => (prev + dt * 24) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const rad = (orbitDeg * Math.PI) / 180;
  const illumFraction = useMemo(() => (1 - Math.cos(rad)) / 2, [rad]);
  const phaseName = useMemo(() => getPhaseName(orbitDeg), [orbitDeg]);
  const dayInCycle = useMemo(() => (orbitDeg / 360) * 29.53, [orbitDeg]);

  const eclipseState = useMemo(() => {
    if (!tiltAligned) return "No Eclipse (5.1° orbital tilt)";
    if (orbitDeg < 10 || orbitDeg > 350) return "Solar Eclipse (Moon blocks Sun)";
    if (Math.abs(orbitDeg - 180) < 10) return "Lunar Eclipse (Earth shadow)";
    return "Node Aligned (Outside eclipse zone)";
  }, [orbitDeg, tiltAligned]);

  useEffect(() => {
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

    ctx.fillStyle = "#070B19";
    ctx.fillRect(0, 0, w, h);

    // Sunrays from left edge
    const rayGrad = ctx.createLinearGradient(0, 0, w * 0.24, 0);
    rayGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
    rayGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = rayGrad;
    ctx.fillRect(0, 0, w * 0.24, h);
    ctx.fillStyle = "#FACC15";
    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.fillText("SUNLIGHT →", 16, 26);

    // Left: Top-down Earth-Moon Orbit
    const cx = w * 0.36;
    const cy = h * 0.52;
    const orbitR = Math.min(w * 0.22, h * 0.36);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Earth shadow cone if aligned
    if (tiltAligned) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + orbitR + 40, cy - 28);
      ctx.lineTo(cx + orbitR + 40, cy + 28);
      ctx.lineTo(cx, cy + 16);
      ctx.closePath();
      ctx.fill();
    }

    // Earth
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#0284C7";
    ctx.fill();
    // Dark half on right side of Earth
    ctx.beginPath();
    ctx.arc(cx, cy, 16, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fill();

    // Moon position (0 deg = left toward Sun)
    const mx = cx - Math.cos(rad) * orbitR;
    const my = cy - Math.sin(rad) * orbitR;

    ctx.beginPath();
    ctx.arc(mx, my, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#E2E8F0";
    ctx.fill();
    // Moon night half always faces right away from Sun
    ctx.beginPath();
    ctx.arc(mx, my, 9, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = "#1E293B";
    ctx.fill();

    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText("Earth", cx - 15, cy + 30);

    // Right panel: View from Earth
    const vx = w * 0.78;
    const vy = h * 0.5;
    const viewR = Math.min(w * 0.14, h * 0.3);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.strokeRect(w * 0.62, 22, w * 0.34, h - 44);

    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("View from Earth", vx, 44);

    // Draw Moon disk
    const isLunarEclipse = tiltAligned && Math.abs(orbitDeg - 180) < 10;
    ctx.beginPath();
    ctx.arc(vx, vy, viewR, 0, Math.PI * 2);
    ctx.fillStyle = "#1E293B";
    ctx.fill();

    // Render illuminated hemisphere slice pixel-by-column cleanly
    const cosPhi = Math.cos(rad);
    ctx.save();
    ctx.beginPath();
    ctx.arc(vx, vy, viewR, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = isLunarEclipse ? "#991B1B" : "#F1F5F9";
    if (orbitDeg <= 180) {
      // Waxing: right side lit
      ctx.beginPath();
      ctx.arc(vx, vy, viewR, -Math.PI / 2, Math.PI / 2);
      ctx.ellipse(
        vx,
        vy,
        Math.abs(cosPhi) * viewR,
        viewR,
        0,
        Math.PI / 2,
        -Math.PI / 2,
        cosPhi < 0,
      );
      ctx.fill();
    } else {
      // Waning: left side lit
      ctx.beginPath();
      ctx.arc(vx, vy, viewR, Math.PI / 2, -Math.PI / 2);
      ctx.ellipse(
        vx,
        vy,
        Math.abs(cosPhi) * viewR,
        viewR,
        0,
        -Math.PI / 2,
        Math.PI / 2,
        cosPhi < 0,
      );
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "#FACC15";
    ctx.font = '600 12px "DM Sans", sans-serif';
    ctx.fillText(phaseName, vx, vy + viewR + 24);
    ctx.textAlign = "left";

    ctx.restore();
  }, [orbitDeg, phaseName, rad, tiltAligned]);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let deg = 0; deg <= 360; deg += 10) {
      const f = (1 - Math.cos((deg * Math.PI) / 180)) / 2;
      const x = 44 + (deg / 360) * 530;
      const y = 136 - f * 108;
      pts.push(`${deg === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const curX = 44 + (orbitDeg / 360) * 530;
  const curY = 136 - illumFraction * 108;

  const metrics: MetricSnapshot[] = [
    { label: "Lunar Phase", value: phaseName, unit: undefined },
    { label: "Illuminated", value: `${Math.round(illumFraction * 100)}`, unit: "%" },
    { label: "Cycle Day", value: dayInCycle.toFixed(1), unit: "/ 29.5 d" },
    { label: "Orbital Angle", value: `${Math.round(orbitDeg)}°`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setOrbitDeg(115);
        setTiltAligned(false);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Synodic Illumination Curve (29.5-Day Lunar Month)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{eclipseState}</span>
          </div>
          <svg
            viewBox="0 0 600 154"
            className="w-full h-36 block"
            role="img"
            aria-label="Lunar illumination cycle curve"
          >
            <line x1="44" y1="22" x2="44" y2="136" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="136" x2="574" y2="136" stroke="currentColor" strokeOpacity="0.4" />
            <path d={curvePath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="150" className="fill-slate-400 text-[10px] font-mono">
              Day 0 (New)
            </text>
            <text
              x="309"
              y="150"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Day 14.8 (Full)
            </text>
            <text x="574" y="150" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Day 29.5
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Moon Orbital Angle</span>
              <span className="font-mono text-[var(--foreground)]">{Math.round(orbitDeg)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={orbitDeg}
              onChange={(e) => {
                setIsPlaying(false);
                setOrbitDeg(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>

          <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Align Orbital Node (Enable Eclipses)
            </span>
            <input
              type="checkbox"
              checked={tiltAligned}
              onChange={(e) => setTiltAligned(e.target.checked)}
              className="accent-[var(--ember)] w-4 h-4"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${phaseName} · ${Math.round(illumFraction * 100)}% Lit`}
      dynamicInsightBody={
        tiltAligned && (orbitDeg < 10 || orbitDeg > 350 || Math.abs(orbitDeg - 180) < 10)
          ? `${eclipseState}! Because the Moon is crossing Earth’s orbital plane right at syzygy, a shadow falls squarely across Moon or Earth.`
          : `Half of the Moon is always lit by the Sun, yet from Earth we currently see ${Math.round(
              illumFraction * 100,
            )}% of that illuminated side.`
      }
      observationSummary={`${phaseName} (${Math.round(illumFraction * 100)}% lit, Day ${dayInCycle.toFixed(1)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
