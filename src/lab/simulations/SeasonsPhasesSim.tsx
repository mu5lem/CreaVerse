import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SeasonsPhasesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SeasonsPhasesSim({ onSaveObservation }: SeasonsPhasesSimProps) {
  const topic = TOPIC_MAP["seasons-phases"];

  const [dayOfYear, setDayOfYear] = useState(172); // ~June 21 Summer Solstice
  const [axialTiltDeg, setAxialTiltDeg] = useState(23.5);
  const [isPlaying, setIsPlaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dayRef = useRef(172);

  useEffect(() => {
    dayRef.current = dayOfYear;
  }, [dayOfYear]);

  // Solar declination angle delta(day)
  const declinationDeg = useMemo(() => {
    // Day 172 (~June 21) -> +tilt, Day 355 (~Dec 21) -> -tilt
    return axialTiltDeg * Math.cos(((dayOfYear - 172) / 365) * Math.PI * 2);
  }, [dayOfYear, axialTiltDeg]);

  // Northern Hemisphere (40°N) solar intensity & daylight hours
  const northFluxPct = useMemo(() => {
    const zenithRad = ((40 - declinationDeg) * Math.PI) / 180;
    return Math.max(0, Math.cos(zenithRad) * 100);
  }, [declinationDeg]);

  const southFluxPct = useMemo(() => {
    const zenithRad = ((-40 - declinationDeg) * Math.PI) / 180;
    return Math.max(0, Math.cos(zenithRad) * 100);
  }, [declinationDeg]);

  const seasonLabel = useMemo(() => {
    if (dayOfYear >= 135 && dayOfYear <= 225) return "N. Summer / S. Winter";
    if (dayOfYear >= 315 || dayOfYear <= 45) return "N. Winter / S. Summer";
    if (dayOfYear > 45 && dayOfYear < 135) return "N. Spring / S. Autumn";
    return "N. Autumn / S. Spring";
  }, [dayOfYear]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (isPlaying) {
        dayRef.current = (dayRef.current + dt * 36) % 365;
        setDayOfYear(Math.round(dayRef.current));
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(tick);
        return;
      }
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

      ctx.fillStyle = "#090D16";
      ctx.fillRect(0, 0, w, h);

      // Sun rays incoming from left
      const sunX = w * 0.14;
      const earthX = w * 0.64;
      const cy = h * 0.52;

      const sunGrad = ctx.createRadialGradient(sunX, cy, 8, sunX, cy, 72);
      sunGrad.addColorStop(0, "#FEF08A");
      sunGrad.addColorStop(0.45, "#F59E0B");
      sunGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, cy, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sunX, cy, 26, 0, Math.PI * 2);
      ctx.fillStyle = "#FBBF24";
      ctx.fill();

      // Parallel solar beam arrows hitting Earth
      ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = 1.6;
      [-55, -28, 0, 28, 55].forEach((dy) => {
        ctx.beginPath();
        ctx.moveTo(sunX + 42, cy + dy);
        ctx.lineTo(earthX - 78, cy + dy);
        ctx.stroke();
      });

      // Earth Globe
      const earthR = 70;
      ctx.save();
      ctx.translate(earthX, cy);

      // Day side (left half lit) & Night side (right half shaded)
      ctx.beginPath();
      ctx.arc(0, 0, earthR, 0, Math.PI * 2);
      ctx.fillStyle = "#1E293B";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, earthR, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fillStyle = "#0284C7";
      ctx.fill();

      // Rotate axis by solar declination relative to sun-earth plane
      const effTiltRad = (-declinationDeg * Math.PI) / 180;
      ctx.rotate(effTiltRad);

      // Equator line
      ctx.strokeStyle = "rgba(248, 250, 252, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-earthR, 0);
      ctx.lineTo(earthR, 0);
      ctx.stroke();

      // 40N & 40S markers
      ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(-earthR * 0.76, -earthR * 0.64);
      ctx.lineTo(earthR * 0.76, -earthR * 0.64);
      ctx.moveTo(-earthR * 0.76, earthR * 0.64);
      ctx.lineTo(earthR * 0.76, earthR * 0.64);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rotational Axis Rod
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -earthR - 22);
      ctx.lineTo(0, earthR + 22);
      ctx.stroke();

      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#FEF3C7";
      ctx.textAlign = "center";
      ctx.fillText("N", 0, -earthR - 28);
      ctx.fillText("S", 0, earthR + 34);
      ctx.restore();

      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#CBD5E1";
      ctx.fillText(
        `Day ${dayOfYear}/365 · Declination ${declinationDeg >= 0 ? "+" : ""}${declinationDeg.toFixed(1)}°`,
        18,
        24,
      );
      ctx.fillText(`${seasonLabel}`, w - 18, 24);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dayOfYear, declinationDeg, isPlaying, seasonLabel]);

  // Annual solar flux curves for 40N and 40S
  const { northPath, southPath } = useMemo(() => {
    const build = (lat: number) => {
      const pts: string[] = [];
      for (let d = 0; d <= 365; d += 10) {
        const dec = axialTiltDeg * Math.cos(((d - 172) / 365) * Math.PI * 2);
        const flux = Math.max(0, Math.cos(((lat - dec) * Math.PI) / 180) * 100);
        const x = 44 + (d / 365) * 536;
        const y = 144 - (flux / 100) * 114;
        pts.push(`${d === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return pts.join(" ");
    };
    return { northPath: build(40), southPath: build(-40) };
  }, [axialTiltDeg]);

  const curX = 44 + (dayOfYear / 365) * 536;

  const metrics: MetricSnapshot[] = [
    {
      label: "Solar Declination",
      value: `${declinationDeg >= 0 ? "+" : ""}${declinationDeg.toFixed(1)}`,
      unit: "deg",
    },
    { label: "40°N Solar Intensity", value: northFluxPct.toFixed(0), unit: "%" },
    { label: "40°S Solar Intensity", value: southFluxPct.toFixed(0), unit: "%" },
    { label: "Axial Tilt", value: axialTiltDeg.toFixed(1), unit: "deg" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setDayOfYear(172);
        setAxialTiltDeg(23.5);
        setIsPlaying(false);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Annual Noon Solar Intensity at 40°N vs. 40°S
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-[var(--ember-text)]">— Northern (40°N)</span>
              <span className="text-sky-600 dark:text-sky-400">- - Southern (40°S)</span>
            </div>
          </div>
          <svg
            viewBox="0 0 600 162"
            className="w-full h-40 block"
            role="img"
            aria-label="Annual solar intensity curve by hemisphere"
          >
            <line
              x1="44"
              y1="22"
              x2="44"
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="144"
              x2="580"
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path d={northPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <path
              d={southPath}
              fill="none"
              stroke="#0284C7"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <line
              x1={curX}
              y1="24"
              x2={curX}
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <text x="44" y="158" className="fill-slate-400 text-[10px] font-mono">
              Jan 1
            </text>
            <text
              x={44 + (172 / 365) * 536}
              y="158"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Jun 21
            </text>
            <text x="580" y="158" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Dec 31
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setDayOfYear(172)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] text-[var(--foreground)] cursor-pointer"
            >
              June Solstice
            </button>
            <button
              type="button"
              onClick={() => setDayOfYear(355)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] text-[var(--foreground)] cursor-pointer"
            >
              Dec Solstice
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Day of Year</span>
              <span className="font-mono text-[var(--foreground)]">Day {dayOfYear}</span>
            </div>
            <input
              type="range"
              min={1}
              max={365}
              step={1}
              value={dayOfYear}
              onChange={(e) => setDayOfYear(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Earth Axial Tilt</span>
              <span className="font-mono text-[var(--foreground)]">{axialTiltDeg.toFixed(1)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              step={0.5}
              value={axialTiltDeg}
              onChange={(e) => setAxialTiltDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={axialTiltDeg < 2 ? "Zero Tilt -> No Seasons" : seasonLabel}
      dynamicInsightBody={
        axialTiltDeg < 2
          ? "At 0° axial tilt, sunlight always strikes the equator straight-on, eliminating seasonal swings completely."
          : `With ${axialTiltDeg.toFixed(
              1,
            )}° tilt on Day ${dayOfYear}, 40°N receives ${northFluxPct.toFixed(
              0,
            )}% noon solar concentration while 40°S receives ${southFluxPct.toFixed(0)}%.`
      }
      observationSummary={`Day ${dayOfYear}, Tilt ${axialTiltDeg.toFixed(1)}° -> ${seasonLabel}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
