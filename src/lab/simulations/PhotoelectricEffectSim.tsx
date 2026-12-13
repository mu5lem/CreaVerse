import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PhotoelectricEffectSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const METALS = [
  { id: "cs", name: "Cesium (Cs)", phi: 2.14 },
  { id: "na", name: "Sodium (Na)", phi: 2.36 },
  { id: "zn", name: "Zinc (Zn)", phi: 4.31 },
  { id: "pt", name: "Platinum (Pt)", phi: 6.35 },
];

function wavelengthToColor(nm: number) {
  if (nm < 380) return "#A855F7";
  if (nm < 450) return "#6366F1";
  if (nm < 495) return "#38BDF8";
  if (nm < 570) return "#22C55E";
  if (nm < 600) return "#EAB308";
  return "#EF4444";
}

export function PhotoelectricEffectSim({ onSaveObservation }: PhotoelectricEffectSimProps) {
  const topic = TOPIC_MAP["photoelectric-effect"];
  const [metalId, setMetalId] = useState("na");
  const [wavelengthNm, setWavelengthNm] = useState(380); // 180..700 nm
  const [intensityPct, setIntensityPct] = useState(70);
  const [stoppingV, setStoppingV] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const metal = useMemo(() => METALS.find((m) => m.id === metalId) ?? METALS[1], [metalId]);
  const photonEv = useMemo(() => 1239.84 / wavelengthNm, [wavelengthNm]);
  const kMaxEv = Math.max(0, photonEv - metal.phi);
  const ejected = photonEv > metal.phi;
  const reachesCollector = ejected && kMaxEv > stoppingV;
  const currentUa = reachesCollector
    ? Number(
        (((intensityPct / 100) * 12.0 * (kMaxEv - stoppingV)) / Math.max(0.5, kMaxEv)).toFixed(2),
      )
    : 0;
  const thresholdNm = 1239.84 / metal.phi;

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) tRef.current += dt;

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

      ctx.fillStyle = "#090D1B";
      ctx.fillRect(0, 0, w, h);

      // Quartz vacuum tube outline
      const tubeX = w * 0.14;
      const tubeW = w * 0.72;
      const tubeY = h * 0.24;
      const tubeH = h * 0.56;
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2;
      ctx.strokeRect(tubeX, tubeY, tubeW, tubeH);

      // Emitter cathode plate (left) & collector anode plate (right)
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(tubeX + 20, tubeY + 18, 12, tubeH - 36);
      ctx.fillStyle = "#64748B";
      ctx.fillRect(tubeX + tubeW - 32, tubeY + 18, 12, tubeH - 36);

      // Incident photon wave packets from top-center striking cathode
      const photonCol = wavelengthToColor(wavelengthNm);
      const nPhotons = Math.max(2, Math.round((intensityPct / 100) * 8));
      for (let i = 0; i < nPhotons; i++) {
        const prog = (tRef.current * 0.9 + i / nPhotons) % 1;
        const px = w * 0.48 - prog * (w * 0.48 - (tubeX + 32));
        const py = 26 + prog * (tubeY + 34 + (i % 4) * 20 - 26);
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = photonCol;
        ctx.fill();
      }

      // Photoelectrons emitted from cathode -> turning back if K_max < eV_s
      if (ejected) {
        const nElectrons = Math.max(2, Math.round((intensityPct / 100) * 10));
        const spanX = tubeW - 64;
        for (let i = 0; i < nElectrons; i++) {
          const prog = (tRef.current * (0.45 + Math.min(1.2, kMaxEv * 0.28)) + i / nElectrons) % 1;
          let ex: number;
          if (reachesCollector) {
            ex = tubeX + 32 + prog * spanX;
          } else {
            // Turn back mid-tube due to retarding stopping potential
            const turnFrac = Math.max(0.12, Math.min(0.9, kMaxEv / Math.max(0.01, stoppingV)));
            const u = prog < 0.5 ? prog * 2 : (1 - prog) * 2;
            ex = tubeX + 32 + u * spanX * turnFrac;
          }
          const ey = tubeY + 32 + ((i * 23) % (tubeH - 64));
          ctx.beginPath();
          ctx.arc(ex, ey, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#38BDF8";
          ctx.fill();
        }
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Cathode: ${metal.name} (φ=${metal.phi} eV)`, tubeX + 12, tubeY + tubeH + 22);
      ctx.textAlign = "right";
      ctx.fillText(
        `Retarding V_s = −${stoppingV.toFixed(2)} V`,
        tubeX + tubeW - 12,
        tubeY + tubeH + 22,
      );
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ejected, intensityPct, isPlaying, kMaxEv, metal, reachesCollector, stoppingV, wavelengthNm]);

  // K_max vs frequency f (Planck linear relation)
  const kCurve = useMemo(() => {
    const f0 = (metal.phi * 2.418) / 10; // in 10^14 Hz
    const fMax = 17;
    const x0 = 44 + (Math.min(fMax, f0) / fMax) * 530;
    const yMax = 132 - ((fMax * 0.4136 - metal.phi) / 6.0) * 106;
    return `M ${x0.toFixed(1)} 132 L 574 ${Math.max(18, yMax).toFixed(1)}`;
  }, [metal.phi]);

  const curFreq14 = 2997.9 / wavelengthNm; // 10^14 Hz
  const curX = 44 + (Math.min(17, curFreq14) / 17) * 530;
  const curY = 132 - (Math.min(6, kMaxEv) / 6.0) * 106;

  const metrics: MetricSnapshot[] = [
    { label: "Photon Energy (hf)", value: photonEv.toFixed(2), unit: "eV" },
    { label: "Max Kinetic Energy", value: kMaxEv.toFixed(2), unit: "eV" },
    { label: "Threshold λ₀", value: `${Math.round(thresholdNm)}`, unit: "nm" },
    { label: "Photocurrent", value: currentUa.toFixed(2), unit: "μA" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setMetalId("na");
        setWavelengthNm(380);
        setIntensityPct(70);
        setStoppingV(0.5);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Planck Kinetic Energy Line: K_max = hf − φ (Slope = h)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {ejected ? "Above Threshold" : "Below Cutoff Frequency"}
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Photoelectric K_max vs frequency graph"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={kCurve} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              0 Hz (IR)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              1.7×10¹⁵ Hz (Deep UV)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Target Metal (Work Function φ)
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {METALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetalId(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    metalId === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Photon Wavelength (λ)</span>
              <span className="font-mono text-[var(--foreground)]">{wavelengthNm} nm</span>
            </div>
            <input
              type="range"
              min={180}
              max={700}
              step={5}
              value={wavelengthNm}
              onChange={(e) => setWavelengthNm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Light Intensity</span>
              <span className="font-mono text-[var(--foreground)]">{intensityPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={intensityPct}
              onChange={(e) => setIntensityPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Stopping Voltage (V_s)</span>
              <span className="font-mono text-[var(--foreground)]">{stoppingV.toFixed(2)} V</span>
            </div>
            <input
              type="range"
              min={0}
              max={4.5}
              step={0.1}
              value={stoppingV}
              onChange={(e) => setStoppingV(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        !ejected
          ? `Zero Emission (hf = ${photonEv.toFixed(2)} < φ = ${metal.phi} eV)`
          : reachesCollector
            ? `Photoelectric Current Flowing (${currentUa.toFixed(2)} μA)`
            : `Electrons Stopped by V_s (${stoppingV.toFixed(2)} V ≥ ${kMaxEv.toFixed(2)} V)`
      }
      dynamicInsightBody={
        !ejected
          ? `No matter how bright the ${wavelengthNm} nm light is, each photon carries only ${photonEv.toFixed(
              2,
            )} eV—below ${metal.name}’s ${metal.phi} eV work function. Shorten wavelength below ${Math.round(
              thresholdNm,
            )} nm.`
          : `Each photon frees an electron with up to ${kMaxEv.toFixed(
              2,
            )} eV kinetic energy. Electrons cross the tube only when K_max exceeds the opposing voltage eV_s.`
      }
      observationSummary={`${metal.name}, λ=${wavelengthNm}nm (${photonEv.toFixed(2)}eV), V_s=${stoppingV}V -> K_max=${kMaxEv.toFixed(
        2,
      )}eV`}
      onSaveObservation={onSaveObservation}
    />
  );
}
