import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ConicSectionsEccentricitySimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ConicSectionsEccentricitySim({
  onSaveObservation,
}: ConicSectionsEccentricitySimProps) {
  const topic = TOPIC_MAP["conic-sections-eccentricity"];
  const [ecc, setEcc] = useState(0.65);
  const [d, setD] = useState(3.2);
  const [thetaDeg, setThetaDeg] = useState(45);

  const conicType =
    ecc < 0.03 ? "Circle" : ecc < 0.97 ? "Ellipse" : ecc <= 1.03 ? "Parabola" : "Hyperbola";

  const ox = 255;
  const oy = 148;
  const scale = 30;
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const curveSegments = useMemo(() => {
    const segments: string[] = [];
    let currentPts: string[] = [];
    for (let deg = 0; deg <= 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const denom = 1 + ecc * Math.cos(rad);
      if (Math.abs(denom) < 0.14) {
        if (currentPts.length > 1) {
          segments.push(currentPts.join(" "));
        }
        currentPts = [];
        continue;
      }
      const r = (ecc < 0.03 ? 2.2 : ecc * d) / denom;
      const x = r * Math.cos(rad);
      const y = r * Math.sin(rad);
      if (Math.abs(x) > 8.5 || Math.abs(y) > 4.6) {
        if (currentPts.length > 1) {
          segments.push(currentPts.join(" "));
        }
        currentPts = [];
        continue;
      }
      currentPts.push(
        `${currentPts.length === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(y).toFixed(1)}`,
      );
    }
    if (currentPts.length > 1) segments.push(currentPts.join(" "));
    return segments;
  }, [ecc, d]);

  const probe = useMemo(() => {
    const rad = (thetaDeg * Math.PI) / 180;
    const denom = 1 + ecc * Math.cos(rad);
    const valid = Math.abs(denom) >= 0.16;
    const r = valid ? (ecc < 0.03 ? 2.2 : ecc * d) / denom : null;
    const x = r !== null ? r * Math.cos(rad) : null;
    const y = r !== null ? r * Math.sin(rad) : null;
    const distDirectrix = x !== null ? Math.abs(d - x) : null;
    return { r, x, y, distDirectrix };
  }, [ecc, d, thetaDeg]);

  const metrics: MetricSnapshot[] = [
    { label: "Eccentricity (e)", value: ecc.toFixed(2), unit: conicType },
    {
      label: "Focal Distance |PF|",
      value: probe.r !== null ? Math.abs(probe.r).toFixed(2) : "∞",
      unit: "units",
    },
    {
      label: "Directrix Dist |PD|",
      value: probe.distDirectrix !== null ? probe.distDirectrix.toFixed(2) : "∞",
      unit: "units",
    },
    { label: "Ratio |PF| / |PD|", value: ecc < 0.03 ? "0 (Circle)" : ecc.toFixed(2), unit: "= e" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setEcc(0.65);
        setD(3.2);
        setThetaDeg(45);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Polar conic section with focus and directrix"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Conic Class: {conicType} · e = {ecc.toFixed(2)} · Directrix x = {d.toFixed(1)}
            </text>

            {/* Axes */}
            <line x1="30" y1={oy} x2="530" y2={oy} stroke="#334155" strokeWidth="1.2" />
            <line x1={ox} y1="28" x2={ox} y2="265" stroke="#334155" strokeWidth="1.2" />

            {/* Directrix line x = d */}
            {ecc >= 0.03 && (
              <>
                <line
                  x1={px(d)}
                  y1="30"
                  x2={px(d)}
                  y2="262"
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
                <text x={px(d) + 6} y="44" className="fill-amber-300 text-[10px] font-mono">
                  Directrix x={d.toFixed(1)}
                </text>
              </>
            )}

            {/* Conic Branches */}
            {curveSegments.map((seg, i) => (
              <path key={i} d={seg} fill="none" stroke="#38BDF8" strokeWidth="2.6" />
            ))}

            {/* Focus F at Origin */}
            <circle cx={ox} cy={oy} r="5" fill="#10B981" />
            <text x={ox - 10} y={oy + 15} className="fill-emerald-300 text-[10px] font-mono">
              Focus F
            </text>

            {/* Sample point P with |PF| and |PD| */}
            {probe.x !== null &&
              probe.y !== null &&
              Math.abs(probe.x) <= 8 &&
              Math.abs(probe.y) <= 4.3 && (
                <>
                  <line
                    x1={ox}
                    y1={oy}
                    x2={px(probe.x)}
                    y2={py(probe.y)}
                    stroke="#10B981"
                    strokeWidth="1.8"
                  />
                  {ecc >= 0.03 && (
                    <line
                      x1={px(probe.x)}
                      y1={py(probe.y)}
                      x2={px(d)}
                      y2={py(probe.y)}
                      stroke="#F59E0B"
                      strokeWidth="1.8"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle cx={px(probe.x)} cy={py(probe.y)} r="5" fill="#EC4899" />
                  <text
                    x={px(probe.x) + 7}
                    y={py(probe.y) - 6}
                    className="fill-pink-300 text-[10px] font-mono"
                  >
                    P
                  </text>
                </>
              )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Eccentricity Spectrum &amp; Conic Classification
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Active: {conicType} (e={ecc.toFixed(2)})
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs font-mono">
            {[
              { name: "Circle", cond: "e = 0", active: ecc < 0.03 },
              { name: "Ellipse", cond: "0 < e < 1", active: ecc >= 0.03 && ecc < 0.97 },
              { name: "Parabola", cond: "e = 1", active: ecc >= 0.97 && ecc <= 1.03 },
              { name: "Hyperbola", cond: "e > 1", active: ecc > 1.03 },
            ].map((c) => (
              <div
                key={c.name}
                className={`p-2 rounded-xl border ${c.active ? "bg-[var(--card)] border-[var(--ember)]" : "bg-[var(--parchment)] border-[var(--border)]"}`}
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">{c.cond}</div>
                <div className="font-semibold text-[var(--foreground)]">{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "Circle", val: 0.0 },
              { label: "Ellipse", val: 0.65 },
              { label: "Parabola", val: 1.0 },
              { label: "Hyperbola", val: 1.45 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setEcc(p.val)}
                className="py-1.5 text-[11px] font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Eccentricity (e)</span>
              <span className="font-mono text-[var(--foreground)]">{ecc.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1.8}
              step={0.05}
              value={ecc}
              onChange={(e) => setEcc(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Directrix Distance (d)</span>
              <span className="font-mono text-[var(--foreground)]">{d.toFixed(1)} units</span>
            </div>
            <input
              type="range"
              min={1.5}
              max={5.0}
              step={0.1}
              value={d}
              onChange={(e) => setD(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Probe Angle (θ)</span>
              <span className="font-mono text-[var(--foreground)]">{thetaDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={thetaDeg}
              onChange={(e) => setThetaDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Focus-Directrix Ratio |PF|/|PD| = ${ecc.toFixed(2)} (${conicType})`}
      dynamicInsightBody={`Every conic obeys r = ed/(1 + e cos θ). Crossing e = 1 transitions continuously from a closed Ellipse (e < 1) through an open Parabola (e = 1) to a two-branched Hyperbola (e > 1).`}
      observationSummary={`Conic Sections: ${conicType}, e=${ecc.toFixed(2)}, d=${d.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
