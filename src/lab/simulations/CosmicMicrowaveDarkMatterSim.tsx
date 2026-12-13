import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CosmicMicrowaveDarkMatterSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CosmicMicrowaveDarkMatterSim({
  onSaveObservation,
}: CosmicMicrowaveDarkMatterSimProps) {
  const topic = TOPIC_MAP["cosmic-microwave-dark-matter"];
  const [darkHaloMass, setDarkHaloMass] = useState(5.5); // 0..10 (10^11 solar mass units scale)
  const [diskMass, setDiskMass] = useState(1.2); // luminous stellar disk
  const [probeKpc, setProbeKpc] = useState(18);
  const [spinAngle, setSpinAngle] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSpinAngle((a) => (a + dt * 0.8) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const evalVelocity = (rKpc: number) => {
    // Exponential luminous disk enclosed mass profile + isothermal/NFW dark halo
    const rDisk = 4.5;
    const x = rKpc / rDisk;
    const mLumEnc = diskMass * (1 - Math.exp(-x) * (1 + x));
    const vLum = Math.sqrt(Math.max(0, (43000 * mLumEnc) / Math.max(0.5, rKpc)));

    const rHalo = 6.0;
    const mHaloEnc = darkHaloMass * 3.8 * (rKpc / rHalo - Math.atan(rKpc / rHalo));
    const vTotal = Math.sqrt(Math.max(0, (43000 * (mLumEnc + mHaloEnc)) / Math.max(0.5, rKpc)));
    return { vLum, vTotal, mLumEnc, mHaloEnc };
  };

  const probe = evalVelocity(probeKpc);
  const darkFractionPct =
    probe.mLumEnc + probe.mHaloEnc > 0
      ? (probe.mHaloEnc / (probe.mLumEnc + probe.mHaloEnc)) * 100
      : 0;

  const curves = useMemo(() => {
    const lumPts: string[] = [];
    const totPts: string[] = [];
    const maxV = 340;
    for (let i = 0; i <= 50; i++) {
      const r = 1 + (i / 50) * 29;
      const { vLum, vTotal } = evalVelocity(r);
      const x = 48 + ((r - 1) / 29) * 516;
      const yL = 132 - Math.min(1, vLum / maxV) * 104;
      const yT = 132 - Math.min(1, vTotal / maxV) * 104;
      lumPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yL.toFixed(1)}`);
      totPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yT.toFixed(1)}`);
    }
    return { lumPath: lumPts.join(" "), totPath: totPts.join(" ") };
  }, [darkHaloMass, diskMass]);

  const probeX = 48 + ((probeKpc - 1) / 29) * 516;
  const probeY = 132 - Math.min(1, probe.vTotal / 340) * 104;

  const metrics: MetricSnapshot[] = [
    { label: "Orbit Radius (r)", value: `${probeKpc}`, unit: "kpc" },
    { label: "Observed Speed v(r)", value: probe.vTotal.toFixed(0), unit: "km/s" },
    { label: "Visible-Only v_lum", value: probe.vLum.toFixed(0), unit: "km/s" },
    {
      label: "Dark Matter Share",
      value: `${darkFractionPct.toFixed(0)}%`,
      unit: `within ${probeKpc} kpc`,
    },
  ];

  // Spiral galaxy stars + tracer star at probeKpc
  const gCx = 290;
  const gCy = 140;
  const tracerR = 22 + (probeKpc / 30) * 84;
  const speedFactor = probe.vTotal / 180;
  const tx = gCx + tracerR * Math.cos(spinAngle * speedFactor);
  const ty = gCy + tracerR * 0.56 * Math.sin(spinAngle * speedFactor);

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setDarkHaloMass(5.5);
        setDiskMass(1.2);
        setProbeKpc(18);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Spiral galaxy embedded in dark matter halo"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Spiral Galaxy + Dark Matter Halo · Observed v({probeKpc} kpc) ={" "}
              {probe.vTotal.toFixed(0)} km/s
            </text>

            {/* Invisible Dark Matter Halo */}
            <ellipse
              cx={gCx}
              cy={gCy}
              rx={75 + darkHaloMass * 11}
              ry={58 + darkHaloMass * 6}
              fill="rgba(139, 92, 246, 0.14)"
              stroke="#8B5CF6"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />

            {/* Luminous Bulge & Spiral Disk */}
            <ellipse cx={gCx} cy={gCy} rx="78" ry="42" fill="rgba(56, 189, 248, 0.18)" />
            <ellipse cx={gCx} cy={gCy} rx="22" ry="13" fill="#FDE68A" />

            {[0, 1, 2, 3].map((arm) =>
              Array.from({ length: 14 }).map((_, k) => {
                const r = 14 + k * 5.2;
                const ang = spinAngle + arm * (Math.PI / 2) + k * 0.34;
                const sx = gCx + r * Math.cos(ang);
                const sy = gCy + r * 0.56 * Math.sin(ang);
                return (
                  <circle
                    key={`${arm}-${k}`}
                    cx={sx}
                    cy={sy}
                    r={k < 4 ? 2 : 1.5}
                    fill={k % 2 === 0 ? "#7DD3FC" : "#FDE047"}
                    opacity="0.85"
                  />
                );
              }),
            )}

            {/* Probe Orbit Ring & Tracer Star */}
            <ellipse
              cx={gCx}
              cy={gCy}
              rx={tracerR}
              ry={tracerR * 0.56}
              fill="none"
              stroke="#F59E0B"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle cx={tx} cy={ty} r="5.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
            <text
              x={tx + 9}
              y={ty - 4}
              className="fill-amber-300 text-[10px] font-mono font-semibold"
            >
              {probe.vTotal.toFixed(0)} km/s
            </text>

            <text x="16" y="258" className="fill-violet-300 text-[10px] font-mono">
              Dashed Purple Sphere = Invisible Dark Matter Halo ({darkFractionPct.toFixed(0)}% of
              enclosed mass at {probeKpc} kpc)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Galactic Rotation Curve: Keplerian Visible Stars vs. Dark Matter Halo
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Δv Boost = +{(probe.vTotal - probe.vLum).toFixed(0)} km/s
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Galactic rotation velocity curves"
          >
            <line x1="48" y1="20" x2="48" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="48" y1="132" x2="564" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={curves.lumPath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <path d={curves.totPath} fill="none" stroke="#A855F7" strokeWidth="2.8" />
            <circle
              cx={probeX}
              cy={probeY}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="48" y="144" className="fill-slate-400 text-[10px] font-mono">
              1 kpc (Core)
            </text>
            <text
              x="306"
              y="144"
              textAnchor="middle"
              className="fill-sky-400 text-[10px] font-mono"
            >
              -- Expected Visible Only (1/√r) — Observed Total
            </text>
            <text x="564" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              30 kpc
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Dark Matter Halo Mass</span>
              <span className="font-mono text-[var(--foreground)]">
                {darkHaloMass.toFixed(1)}× Halo
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={darkHaloMass}
              onChange={(e) => setDarkHaloMass(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Luminous Stellar Disk</span>
              <span className="font-mono text-[var(--foreground)]">
                {diskMass.toFixed(1)}× Disk
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.1}
              value={diskMass}
              onChange={(e) => setDiskMass(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Tracer Star Radius (r)</span>
              <span className="font-mono text-[var(--foreground)]">{probeKpc} kpc</span>
            </div>
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={probeKpc}
              onChange={(e) => setProbeKpc(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        darkHaloMass < 0.5
          ? "Keplerian Falloff Without Dark Matter"
          : "Flat Outer Rotation Curve Explains Dark Matter"
      }
      dynamicInsightBody={
        darkHaloMass < 0.5
          ? `With zero dark matter halo, outer stars at ${probeKpc} kpc slow down as v ∝ 1/√r to ${probe.vLum.toFixed(0)} km/s—contrary to real telescope observations.`
          : `At ${probeKpc} kpc, visible stars would only hold ${probe.vLum.toFixed(0)} km/s, yet the dark matter halo keeps orbital speed flat near ${probe.vTotal.toFixed(0)} km/s.`
      }
      observationSummary={`r=${probeKpc}kpc, halo=${darkHaloMass}, disk=${diskMass} -> v_obs=${probe.vTotal.toFixed(0)}km/s vs v_lum=${probe.vLum.toFixed(0)}km/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
