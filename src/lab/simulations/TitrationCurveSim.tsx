import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface TitrationCurveSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const ACIDS = [
  { id: "acetic", name: "Weak Acid (CH₃COOH)", pka: 4.76, isWeak: true },
  { id: "formic", name: "Weak Acid (HCOOH)", pka: 3.75, isWeak: true },
  { id: "hcl", name: "Strong Acid (HCl)", pka: -6, isWeak: false },
];

// Exact equilibrium pH calculation for 25 mL of 0.10 M acid titrated with 0.10 M NaOH
function computeTitrationPh(volBaseMl: number, acidPka: number, isWeak: boolean): number {
  const va = 25.0; // mL
  const ca = 0.1; // M
  const cb = 0.1; // M
  const kw = 1e-14;
  const vb = Math.max(0, volBaseMl);
  const vTotal = va + vb;

  if (!isWeak) {
    // Strong Acid + Strong Base exact charge balance: [H+] - Kw/[H+] = (ca*va - cb*vb)/vTotal
    const net = (ca * va - cb * vb) / vTotal;
    const hPlus = 0.5 * (net + Math.sqrt(net * net + 4 * kw));
    return Math.max(0.5, Math.min(13.5, -Math.log10(hPlus)));
  }

  // Weak Acid + Strong Base exact cubic / quadratic root via binary search on pH (0..14)
  const ka = Math.pow(10, -acidPka);
  const cAcidTot = (ca * va) / vTotal;
  const cNa = (cb * vb) / vTotal;

  let lo = 0;
  let hi = 14;
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    const h = Math.pow(10, -mid);
    const oh = kw / h;
    const alphaA = ka / (ka + h);
    // Charge balance: [H+] + [Na+] - [OH-] - [A-] = 0
    const f = h + cNa - oh - cAcidTot * alphaA;
    if (f > 0)
      lo = mid; // too much H+, raise pH
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export function TitrationCurveSim({ onSaveObservation }: TitrationCurveSimProps) {
  const topic = TOPIC_MAP["titration-curve"];

  const [acidId, setAcidId] = useState("acetic");
  const [baseAddedMl, setBaseAddedMl] = useState(12.5); // half-equivalence default!
  const [indicator, setIndicator] = useState<"phenolphthalein" | "bromothymol">("phenolphthalein");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const acid = useMemo(() => ACIDS.find((a) => a.id === acidId) ?? ACIDS[0], [acidId]);

  const currentPh = useMemo(
    () => computeTitrationPh(baseAddedMl, acid.pka, acid.isWeak),
    [baseAddedMl, acid],
  );

  const equivPh = useMemo(() => computeTitrationPh(25.0, acid.pka, acid.isWeak), [acid]);

  // Indicator color in flask
  const flaskColor = useMemo(() => {
    if (indicator === "phenolphthalein") {
      if (currentPh < 8.2) return "rgba(226, 232, 240, 0.35)";
      const intensity = Math.min(1, (currentPh - 8.2) / 1.8);
      return `rgba(219, 39, 119, ${0.15 + intensity * 0.65})`;
    }
    // Bromothymol blue: yellow (<6.0) -> green (6.0-7.6) -> blue (>7.6)
    if (currentPh < 6.0) return "rgba(250, 204, 21, 0.55)";
    if (currentPh <= 7.6) return "rgba(16, 185, 129, 0.55)";
    return "rgba(2, 132, 199, 0.65)";
  }, [currentPh, indicator]);

  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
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

      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.34;
      // Burette above flask
      const buretteTop = 18;
      const buretteBot = h * 0.42;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 12, buretteTop, 24, buretteBot - buretteTop);

      // Burette NaOH liquid level (starts full at 50mL, empties as baseAddedMl increases)
      const fillFrac = Math.max(0, 1 - baseAddedMl / 50);
      const liqH = (buretteBot - buretteTop - 8) * fillFrac;
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(cx - 10, buretteBot - liqH - 2, 20, liqH);

      // Burette tip
      ctx.beginPath();
      ctx.moveTo(cx - 5, buretteBot);
      ctx.lineTo(cx, buretteBot + 18);
      ctx.lineTo(cx + 5, buretteBot);
      ctx.fillStyle = "#475569";
      ctx.fill();

      // Animated droplet when baseAddedMl > 0
      if (baseAddedMl > 0 && baseAddedMl < 50) {
        const dropY = buretteBot + 22 + ((now * 0.08) % 36);
        ctx.beginPath();
        ctx.arc(cx, dropY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#0284C7";
        ctx.fill();
      }

      // Erlenmeyer Flask
      const flaskTop = h * 0.52;
      const flaskBot = h * 0.88;
      ctx.beginPath();
      ctx.moveTo(cx - 16, flaskTop);
      ctx.lineTo(cx - 64, flaskBot - 10);
      ctx.quadraticCurveTo(cx - 66, flaskBot, cx - 54, flaskBot);
      ctx.lineTo(cx + 54, flaskBot);
      ctx.quadraticCurveTo(cx + 66, flaskBot, cx + 64, flaskBot - 10);
      ctx.lineTo(cx + 16, flaskTop);
      ctx.closePath();

      ctx.fillStyle = flaskColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#334155";
      ctx.stroke();

      // Live digital pH meter probe on the right side
      const meterX = w * 0.62;
      const meterY = h * 0.28;
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.roundRect(meterX, meterY, 156, 108, 12);
      ctx.fill();

      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#94A3B8";
      ctx.fillText("DIGITAL pH PROBE", meterX + 14, meterY + 24);

      ctx.font = '700 28px "IBM Plex Mono", monospace';
      ctx.fillStyle = currentPh < 6.5 ? "#F59E0B" : currentPh > 7.5 ? "#EC4899" : "#34D399";
      ctx.fillText(`pH ${currentPh.toFixed(2)}`, meterX + 14, meterY + 62);

      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#CBD5E1";
      ctx.fillText(`NaOH Added: ${baseAddedMl.toFixed(1)} mL`, meterX + 14, meterY + 88);

      // Labels
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillStyle = "#334155";
      ctx.fillText("0.10 M NaOH Titrant", cx + 22, buretteTop + 26);
      ctx.fillText(
        `25.0 mL of 0.10 M ${acid.name.split("(")[1].replace(")", "")}`,
        cx - 72,
        flaskBot + 18,
      );

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [acid, baseAddedMl, currentPh, flaskColor]);

  // Titration Curve SVG
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let v = 0; v <= 50; v += 0.5) {
      const ph = computeTitrationPh(v, acid.pka, acid.isWeak);
      const x = 44 + (v / 50) * 536;
      const y = 148 - (ph / 14) * 124;
      pts.push(`${v === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [acid]);

  const opX = 44 + (baseAddedMl / 50) * 536;
  const opY = 148 - (currentPh / 14) * 124;
  const eqX = 44 + (25 / 50) * 536;
  const eqY = 148 - (equivPh / 14) * 124;

  const metrics: MetricSnapshot[] = [
    { label: "Solution pH", value: currentPh.toFixed(2), unit: "pH" },
    { label: "NaOH Added", value: baseAddedMl.toFixed(1), unit: "mL" },
    { label: "Equiv. Point pH", value: equivPh.toFixed(2), unit: "@ 25 mL" },
    { label: "Acid pKₐ", value: acid.isWeak ? acid.pka.toFixed(2) : "Strong", unit: undefined },
  ];

  const isBufferZone = acid.isWeak && baseAddedMl > 2 && baseAddedMl < 22;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAcidId("acetic");
        setBaseAddedMl(12.5);
        setIndicator("phenolphthalein");
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Titration Curve (pH vs. Volume of 0.10 M NaOH Added)
            </h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Equivalence = 25.0 mL (pH {equivPh.toFixed(2)})
            </span>
          </div>
          <svg
            viewBox="0 0 600 166"
            className="w-full h-40 block"
            role="img"
            aria-label="Acid-base titration pH curve"
          >
            <line
              x1="44"
              y1="24"
              x2="44"
              y2="148"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1="148"
              x2="580"
              y2="148"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <line
              x1="44"
              y1={148 - (7 / 14) * 124}
              x2="580"
              y2={148 - (7 / 14) * 124}
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeDasharray="3 3"
            />
            <path d={curvePath} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={eqX} cy={eqY} r="4" fill="#059669" />
            <circle cx={opX} cy={opY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x="36"
              y={148 - (7 / 14) * 124 + 3}
              textAnchor="end"
              className="fill-slate-400 text-[10px] font-mono"
            >
              pH 7
            </text>
            <text x="44" y="162" className="fill-slate-400 text-[10px] font-mono">
              0 mL
            </text>
            <text
              x={eqX}
              y="162"
              textAnchor="middle"
              className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-mono"
            >
              25 mL (Eq)
            </text>
            <text x="580" y="162" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              50 mL
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Analyte Acid (25 mL, 0.10 M)
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {ACIDS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAcidId(a.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    acidId === a.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {a.id === "acetic" ? "CH₃COOH" : a.id === "formic" ? "HCOOH" : "HCl"}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">NaOH Titrant Added</span>
              <span className="font-mono text-[var(--foreground)]">
                {baseAddedMl.toFixed(1)} mL
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={0.5}
              value={baseAddedMl}
              onChange={(e) => setBaseAddedMl(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[var(--muted-foreground)]">Indicator</span>
            <div className="flex items-center gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              <button
                type="button"
                onClick={() => setIndicator("phenolphthalein")}
                className={`px-2 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  indicator === "phenolphthalein"
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Phenolphthalein
              </button>
              <button
                type="button"
                onClick={() => setIndicator("bromothymol")}
                className={`px-2 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  indicator === "bromothymol"
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                Bromothymol
              </button>
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        Math.abs(baseAddedMl - 12.5) < 1 && acid.isWeak
          ? "Half-Equivalence Buffer Peak (pH = pKₐ)"
          : Math.abs(baseAddedMl - 25) < 0.8
            ? "Stoichiometric Equivalence Point"
            : isBufferZone
              ? "Henderson–Hasselbalch Buffer Region"
              : "Titration Trajectory"
      }
      dynamicInsightBody={
        Math.abs(baseAddedMl - 12.5) < 1 && acid.isWeak
          ? `Half of the weak acid has been neutralized, making [HA] = [A⁻]. By Henderson–Hasselbalch, pH equals pKₐ (${acid.pka}).`
          : Math.abs(baseAddedMl - 25) < 0.8
            ? `Exact neutralization at 25.0 mL! ${
                acid.isWeak
                  ? `Because conjugate base A⁻ hydrolyzes water, equivalence pH is basic (${equivPh.toFixed(2)}).`
                  : "Strong acid + strong base yields neutral equivalence pH = 7.00."
              }`
            : isBufferZone
              ? "Both weak acid and its conjugate base coexist, resisting sharp swings in pH as you add NaOH."
              : "Beyond equivalence, excess OH⁻ dominates solution pH."
      }
      observationSummary={`${acid.name}, ${baseAddedMl.toFixed(1)} mL NaOH -> pH ${currentPh.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
