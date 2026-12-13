import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BlackbodySpectraSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const STAR_PRESETS = [
  { name: "Red Dwarf (M)", temp: 3200 },
  { name: "The Sun (G2V)", temp: 5778 },
  { name: "Sirius A (A1V)", temp: 9940 },
  { name: "Rigel (B8Ia)", temp: 12100 },
];

// Approximate Planckian color from Kelvin (2000..15000 K)
function kelvinToRgb(temp: number): [number, number, number] {
  const t = temp / 100;
  let r = 255;
  let g = 255;
  let b = 255;

  if (t <= 66) {
    r = 255;
    g = Math.max(0, Math.min(255, 99.4708 * Math.log(t) - 161.1196));
    b = t <= 19 ? 0 : Math.max(0, Math.min(255, 138.5177 * Math.log(t - 10) - 305.0448));
  } else {
    r = Math.max(0, Math.min(255, 329.6987 * Math.pow(t - 60, -0.1332)));
    g = Math.max(0, Math.min(255, 288.1221 * Math.pow(t - 60, -0.0755)));
    b = 255;
  }
  return [Math.round(r), Math.round(g), Math.round(b)];
}

// Planck Spectral Radiance (relative units) at wavelength nm
function planckRadiance(lambdaNm: number, tempK: number) {
  const hcOverK = 1.438777e7; // nm * K
  const x = hcOverK / (lambdaNm * tempK);
  if (x > 100) return 0;
  return 1e14 / (Math.pow(lambdaNm, 5) * (Math.exp(x) - 1));
}

export function BlackbodySpectraSim({ onSaveObservation }: BlackbodySpectraSimProps) {
  const topic = TOPIC_MAP["blackbody-spectra"];
  const [tempK, setTempK] = useState(5778);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const lambdaMaxNm = useMemo(() => 2897772 / tempK, [tempK]);
  const solarFluxRatio = useMemo(() => Math.pow(tempK / 5778, 4), [tempK]);
  const rgb = useMemo(() => kelvinToRgb(tempK), [tempK]);

  const spectralClass = useMemo(() => {
    if (tempK >= 10000) return "B-Type Blue-White";
    if (tempK >= 7500) return "A-Type White";
    if (tempK >= 6000) return "F-Type Yellow-White";
    if (tempK >= 5200) return "G-Type Solar";
    if (tempK >= 3800) return "K-Type Orange";
    return "M-Type Red";
  }, [tempK]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "#070B14";
    ctx.fillRect(0, 0, w, h);

    // Subtle background starfield
    for (let i = 0; i < 42; i++) {
      const sx = (((i * 173) % 997) / 997) * w;
      const sy = (((i * 311) % 787) / 787) * h;
      ctx.fillStyle = "rgba(226, 232, 240, 0.35)";
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    const starX = w * 0.34;
    const starY = h * 0.48;
    const starR = 64;

    // Corona glow
    const [r, g, b] = rgb;
    const corona = ctx.createRadialGradient(starX, starY, starR * 0.7, starX, starY, starR * 2.1);
    corona.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.72)`);
    corona.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.22)`);
    corona.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(starX, starY, starR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Photosphere limb darkening
    const disc = ctx.createRadialGradient(starX - 14, starY - 14, 8, starX, starY, starR);
    disc.addColorStop(0, "#FFFFFF");
    disc.addColorStop(0.55, `rgb(${r}, ${g}, ${b})`);
    disc.addColorStop(
      1,
      `rgb(${Math.round(r * 0.55)}, ${Math.round(g * 0.5)}, ${Math.round(b * 0.5)})`,
    );
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(starX, starY, starR, 0, Math.PI * 2);
    ctx.fill();

    // Dispersed Optical Spectrometer Bar on the right
    const specX = w * 0.58;
    const specY = h * 0.32;
    const specW = Math.min(260, w * 0.36);
    const specH = 54;

    const grad = ctx.createLinearGradient(specX, 0, specX + specW, 0);
    grad.addColorStop(0.0, "#4C1D95"); // 380nm violet
    grad.addColorStop(0.18, "#2563EB"); // 450nm blue
    grad.addColorStop(0.4, "#10B981"); // 520nm green
    grad.addColorStop(0.62, "#EAB308"); // 580nm yellow
    grad.addColorStop(0.8, "#EA580C"); // 630nm orange
    grad.addColorStop(1.0, "#B91C1C"); // 740nm red
    ctx.fillStyle = grad;
    ctx.fillRect(specX, specY, specW, specH);

    // Modulate brightness across visible spectrum according to Planck radiance
    for (let i = 0; i < specW; i += 3) {
      const lam = 380 + (i / specW) * 360;
      const rad = planckRadiance(lam, tempK);
      const maxVis = Math.max(
        planckRadiance(380, tempK),
        planckRadiance(550, tempK),
        planckRadiance(740, tempK),
      );
      const dim = 1 - Math.min(1, rad / Math.max(1e-9, maxVis));
      ctx.fillStyle = `rgba(7, 11, 20, ${dim * 0.72})`;
      ctx.fillRect(specX + i, specY, 3, specH);
    }

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(specX, specY, specW, specH);

    // Mark lambdaMax if inside visible range
    if (lambdaMaxNm >= 380 && lambdaMaxNm <= 740) {
      const mx = specX + ((lambdaMaxNm - 380) / 360) * specW;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx, specY - 6);
      ctx.lineTo(mx, specY + specH + 6);
      ctx.stroke();
    }

    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = "#CBD5E1";
    ctx.fillText("Visible Spectrum Dispersion (380–740 nm)", specX, specY - 14);
    ctx.fillStyle = "#94A3B8";
    ctx.fillText(`Peak λ_max: ${Math.round(lambdaMaxNm)} nm`, specX, specY + specH + 24);
    ctx.fillText(`${spectralClass}`, specX, specY + specH + 42);

    ctx.restore();
  }, [tempK, rgb, lambdaMaxNm, spectralClass]);

  // Planck curve SVG (100 nm to 2200 nm)
  const { planckPath, peakX, peakY } = useMemo(() => {
    const maxLam = 2200;
    const pts: { lam: number; r: number }[] = [];
    let peakVal = 1e-12;
    for (let lam = 100; lam <= maxLam; lam += 25) {
      const val = planckRadiance(lam, tempK);
      if (val > peakVal) peakVal = val;
      pts.push({ lam, r: val });
    }
    const path = pts
      .map((pt, i) => {
        const x = 44 + ((pt.lam - 100) / (maxLam - 100)) * 536;
        const y = 144 - (pt.r / peakVal) * 112;
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
    const clampedPeak = Math.max(100, Math.min(maxLam, lambdaMaxNm));
    return {
      planckPath: path,
      peakX: 44 + ((clampedPeak - 100) / (maxLam - 100)) * 536,
      peakY: 32,
    };
  }, [tempK, lambdaMaxNm]);

  const visLeftX = 44 + ((380 - 100) / 2100) * 536;
  const visRightX = 44 + ((740 - 100) / 2100) * 536;

  const metrics: MetricSnapshot[] = [
    { label: "Surface Temp (T)", value: `${tempK}`, unit: "K" },
    { label: "Peak Wavelength (λₘ)", value: `${Math.round(lambdaMaxNm)}`, unit: "nm" },
    { label: "Flux vs Sun (T/T☉)⁴", value: solarFluxRatio.toFixed(2), unit: "×" },
    {
      label: "Band of Peak",
      value: lambdaMaxNm < 380 ? "Ultraviolet" : lambdaMaxNm <= 740 ? "Visible" : "Infrared",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setTempK(5778)}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Planck Spectral Radiance B_λ(T) · Normalized to Peak
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Visible Window: 380–740 nm
            </span>
          </div>
          <svg
            viewBox="0 0 600 162"
            className="w-full h-40 block"
            role="img"
            aria-label="Planck blackbody radiation spectrum"
          >
            <defs>
              <linearGradient id="visRainbow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.22" />
                <stop offset="35%" stopColor="#0EA5E9" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#22C55E" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0.22" />
              </linearGradient>
            </defs>
            <rect
              x={visLeftX}
              y="24"
              width={visRightX - visLeftX}
              height="120"
              fill="url(#visRainbow)"
            />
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
            <path d={planckPath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <line
              x1={peakX}
              y1={peakY}
              x2={peakX}
              y2="144"
              stroke="currentColor"
              strokeOpacity="0.4"
              strokeDasharray="3 3"
            />
            <circle cx={peakX} cy={peakY} r="4.5" fill="var(--ember)" />
            <text x="44" y="158" className="fill-slate-400 text-[10px] font-mono">
              100 nm (UV)
            </text>
            <text
              x={(visLeftX + visRightX) / 2}
              y="158"
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-mono"
            >
              Visible
            </text>
            <text x="580" y="158" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              2200 nm (IR)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {STAR_PRESETS.map((star) => (
              <button
                key={star.name}
                type="button"
                onClick={() => setTempK(star.temp)}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--parchment)] hover:opacity-90 text-[var(--foreground)] cursor-pointer text-left"
              >
                {star.name}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Blackbody Temperature (T)
              </span>
              <span className="font-mono text-[var(--foreground)]">{tempK} K</span>
            </div>
            <input
              type="range"
              min={2200}
              max={15000}
              step={100}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${spectralClass} · Wien Peak ${Math.round(lambdaMaxNm)} nm`}
      dynamicInsightBody={`At ${tempK} K, peak thermal emission lies in the ${
        lambdaMaxNm < 380 ? "ultraviolet" : lambdaMaxNm <= 740 ? "visible" : "infrared"
      } band, radiating ${solarFluxRatio.toFixed(2)}× the surface flux of our Sun.`}
      observationSummary={`T = ${tempK} K (${spectralClass}), λ_max = ${Math.round(lambdaMaxNm)} nm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
