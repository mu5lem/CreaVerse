import React, { useEffect, useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface CardiacEcgPressureLoopSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function CardiacEcgPressureLoopSim({ onSaveObservation }: CardiacEcgPressureLoopSimProps) {
  const topic = TOPIC_MAP["cardiac-ecg-pressure-loop"];
  const [bpm, setBpm] = useState(72);
  const [phaseFrac, setPhaseFrac] = useState(0.28); // 0..1 across one cardiac cycle
  const [isPlaying, setIsPlaying] = useState(true);

  const cycleSec = 60 / bpm;

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseFrac((p) => (p + dt / cycleSec) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [cycleSec, isPlaying]);

  // Wiggers pressure & ECG model as functions of u in [0,1]
  const evalWiggers = (u: number) => {
    // Ventricular pressure (mmHg): 8 baseline, rises steeply at u=0.22..0.52 peaking at 120
    const lv =
      8 +
      112 * Math.exp(-Math.pow((u - 0.36) / 0.11, 2)) +
      10 * Math.exp(-Math.pow((u - 0.12) / 0.05, 2));
    // Aortic pressure (mmHg): 80 diastolic baseline, rises with LV above 80, dicrotic notch at u=0.50
    const ao =
      82 +
      38 * Math.exp(-Math.pow((u - 0.37) / 0.13, 2)) -
      6 * Math.exp(-Math.pow((u - 0.5) / 0.025, 2)) +
      (0.5 - u) * 8;
    // ECG (mV): P at 0.10, Q-R-S at 0.20, T at 0.48
    const ecg =
      0.16 * Math.exp(-Math.pow((u - 0.1) / 0.025, 2)) -
      0.14 * Math.exp(-Math.pow((u - 0.175) / 0.008, 2)) +
      1.05 * Math.exp(-Math.pow((u - 0.2) / 0.011, 2)) -
      0.22 * Math.exp(-Math.pow((u - 0.225) / 0.009, 2)) +
      0.32 * Math.exp(-Math.pow((u - 0.48) / 0.038, 2));
    return { lv, ao, ecg };
  };

  const cur = evalWiggers(phaseFrac);
  const phaseInfo = useMemo(() => {
    if (phaseFrac < 0.18)
      return { name: "Atrial Systole (P Wave)", mitral: "OPEN", aortic: "CLOSED", sound: "Quiet" };
    if (phaseFrac < 0.26)
      return {
        name: "Isovolumetric Contraction (QRS)",
        mitral: "SNAP SHUT (S1)",
        aortic: "CLOSED",
        sound: 'S1 "Lub"',
      };
    if (phaseFrac < 0.48)
      return { name: "Ventricular Ejection", mitral: "CLOSED", aortic: "OPEN", sound: "Ejecting" };
    if (phaseFrac < 0.56)
      return {
        name: "Isovolumetric Relaxation (T Wave)",
        mitral: "CLOSED",
        aortic: "SNAP SHUT (S2)",
        sound: 'S2 "Dub"',
      };
    return {
      name: "Passive Ventricular Filling",
      mitral: "OPEN",
      aortic: "CLOSED",
      sound: "Diastole",
    };
  }, [phaseFrac]);

  const curves = useMemo(() => {
    const lvPts: string[] = [];
    const aoPts: string[] = [];
    const ecgPts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const w = evalWiggers(u);
      const x = 44 + u * 516;
      const lvY = 236 - (w.lv / 140) * 165;
      const aoY = 236 - (w.ao / 140) * 165;
      const ecgY = 82 - w.ecg * 42;
      lvPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${lvY.toFixed(1)}`);
      aoPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${aoY.toFixed(1)}`);
      ecgPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${ecgY.toFixed(1)}`);
    }
    return { lvPath: lvPts.join(" "), aoPath: aoPts.join(" "), ecgPath: ecgPts.join(" ") };
  }, []);

  const sweepX = 44 + phaseFrac * 516;

  const metrics: MetricSnapshot[] = [
    { label: "Heart Rate", value: `${bpm}`, unit: `bpm (${cycleSec.toFixed(2)}s)` },
    { label: "Left Ventricle P", value: cur.lv.toFixed(0), unit: "mmHg" },
    { label: "Aortic Pressure", value: cur.ao.toFixed(0), unit: "mmHg" },
    {
      label: "Valves / Sound",
      value: phaseInfo.sound,
      unit: `MV ${phaseInfo.mitral.split(" ")[0]}`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBpm(72);
        setPhaseFrac(0.28);
        setIsPlaying(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Wiggers cardiac pressure and ECG trace"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {phaseInfo.name} · Mitral: {phaseInfo.mitral} · Aortic: {phaseInfo.aortic}
            </text>

            {/* Sweep Cursor */}
            <line
              x1={sweepX}
              y1="34"
              x2={sweepX}
              y2="246"
              stroke="#F59E0B"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />

            {/* Top ECG Lead */}
            <path d={curves.ecgPath} fill="none" stroke="#10B981" strokeWidth="2.2" />
            <text x="16" y="46" className="fill-emerald-300 text-[9.5px] font-mono">
              ECG (P–QRS–T)
            </text>

            {/* Bottom Pressure Curves */}
            <line x1="44" y1="236" x2="560" y2="236" stroke="#334155" />
            <path
              d={curves.aoPath}
              fill="none"
              stroke="#F43F5E"
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />
            <path d={curves.lvPath} fill="none" stroke="#38BDF8" strokeWidth="2.6" />

            <text x="48" y="260" className="fill-sky-300 text-[10px] font-mono">
              — Left Ventricle ({cur.lv.toFixed(0)} mmHg)
            </text>
            <text x="275" y="260" className="fill-rose-300 text-[10px] font-mono">
              -- Aorta ({cur.ao.toFixed(0)} mmHg)
            </text>
            <text x="556" y="260" textAnchor="end" className="fill-amber-300 text-[10px] font-mono">
              t = {(phaseFrac * cycleSec).toFixed(2)}s
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Left Ventricular P–V & Valve Timing Strip
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Cardiac Output ≈ {((bpm * 70) / 1000).toFixed(1)} L/min (SV 70 mL)
            </span>
          </div>
          <svg
            viewBox="0 0 600 94"
            className="w-full h-22 block"
            role="img"
            aria-label="Cardiac cycle phase bar"
          >
            {[
              { start: 0, end: 0.18, label: "Atrial Sys", color: "#38BDF8" },
              { start: 0.18, end: 0.26, label: "S1 IsoVol", color: "#F59E0B" },
              { start: 0.26, end: 0.48, label: "Ejection", color: "#10B981" },
              { start: 0.48, end: 0.56, label: "S2 Relax", color: "#F43F5E" },
              { start: 0.56, end: 1.0, label: "Ventricular Filling (Diastole)", color: "#6366F1" },
            ].map((seg) => {
              const x = 44 + seg.start * 516;
              const w = (seg.end - seg.start) * 516;
              return (
                <g key={seg.label}>
                  <rect
                    x={x}
                    y="24"
                    width={w - 2}
                    height="28"
                    rx="5"
                    fill={seg.color}
                    fillOpacity="0.3"
                    stroke={seg.color}
                  />
                  <text
                    x={x + w / 2}
                    y="42"
                    textAnchor="middle"
                    className="fill-slate-200 text-[9.5px] font-mono"
                  >
                    {seg.label}
                  </text>
                </g>
              );
            })}
            <circle
              cx={44 + phaseFrac * 516}
              cy="38"
              r="5.5"
              fill="#FBBF24"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Heart Rate</span>
              <span className="font-mono text-[var(--foreground)]">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min={45}
              max={150}
              step={3}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Cycle Scrubber (t / T)</span>
              <span className="font-mono text-[var(--foreground)]">
                {(phaseFrac * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={phaseFrac}
              onChange={(e) => {
                setIsPlaying(false);
                setPhaseFrac(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={phaseInfo.name}
      dynamicInsightBody={`At ${(phaseFrac * cycleSec).toFixed(2)} s (${bpm} BPM), ventricular pressure is ${cur.lv.toFixed(0)} mmHg vs aortic ${cur.ao.toFixed(0)} mmHg. Mitral valve is ${phaseInfo.mitral} and aortic valve is ${phaseInfo.aortic}.`}
      observationSummary={`${bpm} BPM, phase=${(phaseFrac * 100).toFixed(0)}% (${phaseInfo.name}) -> LV=${cur.lv.toFixed(0)}mmHg, Ao=${cur.ao.toFixed(0)}mmHg`}
      onSaveObservation={onSaveObservation}
    />
  );
}
