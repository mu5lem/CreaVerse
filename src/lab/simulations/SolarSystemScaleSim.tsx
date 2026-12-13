import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SolarSystemScaleSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const PLANETS = [
  { name: "Mercury", a: 0.39, periodYr: 0.24, color: "#94A3B8", size: 3.5 },
  { name: "Venus", a: 0.72, periodYr: 0.62, color: "#FDE047", size: 5.0 },
  { name: "Earth", a: 1.0, periodYr: 1.0, color: "#38BDF8", size: 5.2 },
  { name: "Mars", a: 1.52, periodYr: 1.88, color: "#F87171", size: 4.2 },
  { name: "Jupiter", a: 5.2, periodYr: 11.86, color: "#FDBA74", size: 10.0 },
  { name: "Saturn", a: 9.54, periodYr: 29.46, color: "#FCD34D", size: 8.5 },
  { name: "Uranus", a: 19.2, periodYr: 84.0, color: "#67E8F9", size: 6.5 },
  { name: "Neptune", a: 30.1, periodYr: 164.8, color: "#60A5FA", size: 6.5 },
];

export function SolarSystemScaleSim({ onSaveObservation }: SolarSystemScaleSimProps) {
  const topic = TOPIC_MAP["solar-system-scale"];
  const [zone, setZone] = useState<"inner" | "full">("inner");
  const [selectedPlanet, setSelectedPlanet] = useState("Earth");
  const [yearsElapsed, setYearsElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const planet = useMemo(
    () => PLANETS.find((p) => p.name === selectedPlanet) ?? PLANETS[2],
    [selectedPlanet],
  );

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;
    const rate = zone === "inner" ? 0.65 : 4.5;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setYearsElapsed((y) => y + dt * rate);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, zone]);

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

    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const maxR = Math.min(w, h) * 0.43;

    // Sun
    ctx.beginPath();
    ctx.arc(cx, cy, zone === "inner" ? 14 : 9, 0, Math.PI * 2);
    ctx.fillStyle = "#FACC15";
    ctx.fill();

    const visiblePlanets = zone === "inner" ? PLANETS.slice(0, 4) : PLANETS;
    const maxAu = zone === "inner" ? 1.65 : 31.5;

    visiblePlanets.forEach((p, idx) => {
      const rPx =
        zone === "inner"
          ? 34 + (p.a / maxAu) * (maxR - 34)
          : 22 + Math.sqrt(p.a / maxAu) * (maxR - 22);

      const isSel = p.name === selectedPlanet;
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = isSel ? "rgba(245, 158, 11, 0.7)" : "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = isSel ? 1.8 : 1;
      ctx.stroke();

      const angle = (yearsElapsed / p.periodYr) * Math.PI * 2 + idx * 0.8;
      const px = cx + Math.cos(angle) * rPx;
      const py = cy + Math.sin(angle) * rPx;

      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      if (isSel || zone === "inner") {
        ctx.fillStyle = isSel ? "#FDE047" : "#CBD5E1";
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillText(p.name, px + p.size + 4, py + 3);
      }
    });

    ctx.fillStyle = "#E2E8F0";
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(`Elapsed: ${yearsElapsed.toFixed(2)} Earth Years`, 18, 24);

    ctx.restore();
  }, [selectedPlanet, yearsElapsed, zone]);

  const orbitalSpeedKms = 29.78 / Math.sqrt(planet.a);

  const metrics: MetricSnapshot[] = [
    { label: "Selected Planet", value: planet.name, unit: undefined },
    { label: "Distance (a)", value: planet.a.toFixed(2), unit: "AU" },
    { label: "Orbital Period (T)", value: planet.periodYr.toFixed(2), unit: "yr" },
    { label: "Orbital Speed", value: orbitalSpeedKms.toFixed(1), unit: "km/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onReset={() => {
        setZone("inner");
        setSelectedPlanet("Earth");
        setYearsElapsed(0);
        setIsPlaying(true);
      }}
      canvasStage={<canvas ref={canvasRef} className="w-full h-[290px] sm:h-[320px] block" />}
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Orbital Speed Drop Across Distance (29.8 km/s at Earth → 5.4 km/s at Neptune)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">v ∝ 1/√a</span>
          </div>
          <svg
            viewBox="0 0 600 118"
            className="w-full h-28 block"
            role="img"
            aria-label="Planetary orbital speed bars"
          >
            {PLANETS.map((p, idx) => {
              const spd = 29.78 / Math.sqrt(p.a);
              const bw = (spd / 52) * 320;
              const y = 8 + idx * 13.5;
              return (
                <g key={p.name}>
                  <text x="8" y={y + 9} className="fill-current text-[10px] font-mono">
                    {p.name}
                  </text>
                  <rect
                    x="76"
                    y={y + 1}
                    width={bw}
                    height="9"
                    rx="3"
                    fill={p.name === selectedPlanet ? "var(--ember)" : p.color}
                  />
                  <text x={82 + bw} y={y + 9} className="fill-current text-[10px] font-mono">
                    {spd.toFixed(1)} km/s ({p.periodYr} yr)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Orrery Zoom</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[
                { id: "inner" as const, label: "Inner Rocky (0.4–1.5 AU)" },
                { id: "full" as const, label: "Full System (to 30 AU)" },
              ].map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZone(z.id)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer truncate ${
                    zone === z.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">Focus Planet</div>
            <div className="grid grid-cols-4 gap-1">
              {PLANETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setSelectedPlanet(p.name);
                    if (p.a > 2 && zone === "inner") setZone("full");
                  }}
                  className={`py-1 px-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                    selectedPlanet === p.name
                      ? "border-[var(--ember)] bg-[var(--card)] text-[var(--ember-text)]"
                      : "border-[var(--border)] bg-[var(--parchment)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {p.name.slice(0, 4)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${planet.name}: ${planet.a} AU · ${planet.periodYr} Earth Years`}
      dynamicInsightBody={`${planet.name} orbits at ${orbitalSpeedKms.toFixed(1)} km/s—meaning ${
        planet.a > 1
          ? `farther planets travel slower along much larger circumferences, stretching a ${planet.name} year to ${planet.periodYr} Earth years.`
          : `planets closer to the Sun experience stronger gravity and race rapidly around shorter orbits.`
      }`}
      observationSummary={`${planet.name} (${planet.a} AU) -> T=${planet.periodYr} yr, v=${orbitalSpeedKms.toFixed(1)} km/s`}
      onSaveObservation={onSaveObservation}
    />
  );
}
