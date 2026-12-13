import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface HeartCirculationSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function HeartCirculationSim({ onSaveObservation }: HeartCirculationSimProps) {
  const topic = TOPIC_MAP["heart-circulation"];
  const [bpm, setBpm] = useState(72);
  const [strokeVolMl, setStrokeVolMl] = useState(70);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  const cardiacOutputL = useMemo(() => (bpm * strokeVolMl) / 1000, [bpm, strokeVolMl]);
  const cycleSec = 60 / bpm;

  useEffect(() => {
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (isPlaying) phaseRef.current = (phaseRef.current + dt * (bpm / 60)) % 1;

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

      ctx.fillStyle = "#0B1120";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.52;
      const beatPulse = phaseRef.current < 0.35 ? Math.sin((phaseRef.current / 0.35) * Math.PI) : 0;

      // Pulmonary loop (top) & Systemic loop (bottom/sides)
      ctx.lineWidth = 10;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.32)"; // Deoxygenated right->lungs
      ctx.beginPath();
      ctx.ellipse(cx, cy - 68, 92, 36, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(244, 63, 94, 0.32)"; // Oxygenated left->body
      ctx.beginPath();
      ctx.ellipse(cx, cy + 68, 128, 40, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Central 4-Chamber Heart Box pulsing on systole
      const hw = 106 - beatPulse * 8;
      const hh = 78 - beatPulse * 6;
      // Right Heart (viewer's left) = Deoxygenated Blue
      ctx.fillStyle = "#0369A1";
      ctx.fillRect(cx - hw / 2, cy - hh / 2, hw / 2, hh);
      // Left Heart (viewer's right) = Oxygenated Red
      ctx.fillStyle = "#BE123C";
      ctx.fillRect(cx, cy - hh / 2, hw / 2, hh);

      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - hw / 2, cy - hh / 2, hw, hh);
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh / 2);
      ctx.lineTo(cx, cy + hh / 2);
      ctx.moveTo(cx - hw / 2, cy);
      ctx.lineTo(cx + hw / 2, cy);
      ctx.stroke();

      // Animated red blood cell packets along both circuits
      for (let i = 0; i < 6; i++) {
        const a = (phaseRef.current + i / 6) * Math.PI * 2;
        // Pulmonary bead
        const px = cx + Math.cos(a) * 92;
        const py = cy - 68 + Math.sin(a) * 36;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = px > cx ? "#FB7185" : "#38BDF8";
        ctx.fill();

        // Systemic bead
        const sx = cx + Math.cos(-a) * 128;
        const sy = cy + 68 + Math.sin(-a) * 40;
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = sx > cx ? "#FB7185" : "#38BDF8";
        ctx.fill();
      }

      // Lungs & Body capillary badges
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(cx - 56, 14, 112, 24);
      ctx.fillRect(cx - 64, h - 38, 128, 24);
      ctx.fillStyle = "#E2E8F0";
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("Lungs (+O₂ / −CO₂)", cx, 30);
      ctx.fillText("Body Tissues (−O₂)", cx, h - 22);
      ctx.textAlign = "left";

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bpm, isPlaying]);

  // Cardiac output curve CO = HR * SV
  const coCurve = useMemo(() => {
    const pts: string[] = [];
    for (let h = 45; h <= 190; h += 5) {
      const co = (h * strokeVolMl) / 1000;
      const x = 44 + ((h - 45) / 145) * 530;
      const y = 132 - Math.min(1, co / 24) * 106;
      pts.push(`${h === 45 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [strokeVolMl]);

  const metrics: MetricSnapshot[] = [
    { label: "Heart Rate", value: `${bpm}`, unit: "BPM" },
    { label: "Stroke Volume", value: `${strokeVolMl}`, unit: "mL" },
    { label: "Cardiac Output", value: cardiacOutputL.toFixed(1), unit: "L/min" },
    { label: "Beat Interval", value: cycleSec.toFixed(2), unit: "s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setBpm(72);
        setStrokeVolMl(70);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Cardiac Output (L/min) vs. Heart Rate (at SV = {strokeVolMl} mL)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {cardiacOutputL.toFixed(1)} L/min
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Cardiac output vs heart rate line"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={coCurve} fill="none" stroke="#E11D48" strokeWidth="2.4" />
            <circle
              cx={44 + ((bpm - 45) / 145) * 530}
              cy={132 - Math.min(1, cardiacOutputL / 24) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              45 BPM (Rest)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              190 BPM (Sprint)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Heart Rate (BPM)</span>
              <span className="font-mono text-[var(--foreground)]">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min={45}
              max={190}
              step={3}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Stroke Volume (SV)</span>
              <span className="font-mono text-[var(--foreground)]">{strokeVolMl} mL</span>
            </div>
            <input
              type="range"
              min={50}
              max={120}
              step={5}
              value={strokeVolMl}
              onChange={(e) => setStrokeVolMl(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "Sleep (55)", b: 55, sv: 65 },
              { label: "Rest (72)", b: 72, sv: 70 },
              { label: "Sprint (165)", b: 165, sv: 110 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setBpm(p.b);
                  setStrokeVolMl(p.sv);
                }}
                className="py-1.5 px-1 text-[11px] font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] hover:bg-[var(--secondary)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Cardiac Output = ${cardiacOutputL.toFixed(1)} L/min`}
      dynamicInsightBody={`Every single beat ejects ${strokeVolMl} mL simultaneously through both circuits: oxygen-poor blood to the lungs and oxygen-rich blood to body tissues, pumping ${cardiacOutputL.toFixed(
        1,
      )} liters each minute.`}
      observationSummary={`${bpm} BPM × ${strokeVolMl} mL -> CO = ${cardiacOutputL.toFixed(1)} L/min`}
      onSaveObservation={onSaveObservation}
    />
  );
}
