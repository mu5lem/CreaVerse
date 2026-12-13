import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ThinLensOpticsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ThinLensOpticsSim({ onSaveObservation }: ThinLensOpticsSimProps) {
  const topic = TOPIC_MAP["thin-lens-optics"];
  const [lensType, setLensType] = useState<"converging" | "diverging">("converging");
  const [focalAbs, setFocalAbs] = useState(80); // arbitrary bench units (mm scaled)
  const [objDist, setObjDist] = useState(140);

  const f = lensType === "converging" ? focalAbs : -focalAbs;
  const di = useMemo(() => {
    if (Math.abs(objDist - f) < 1) return f > 0 ? 9999 : -f / 2;
    return (f * objDist) / (objDist - f);
  }, [f, objDist]);

  const mag = useMemo(() => -di / objDist, [di, objDist]);
  const isReal = di > 0;
  const isUpright = mag > 0;

  // Map bench coordinates [-260..+260] onto SVG [0..640], lens center at x=320, optical axis y=140
  const cx = 320;
  const cy = 140;
  const objH = 52;
  const ox = cx - objDist;
  const oyTop = cy - objH;

  const clampedDi = Math.max(-280, Math.min(280, di));
  const ix = cx + clampedDi;
  const imgH = Math.max(-110, Math.min(110, objH * mag));
  const iyTip = cy - imgH;

  // 1/di curve vs do
  const diCurve = useMemo(() => {
    const pts: string[] = [];
    let started = false;
    for (let d = 30; d <= 240; d += 4) {
      if (Math.abs(d - f) < 6) {
        started = false;
        continue;
      }
      const val = (f * d) / (d - f);
      if (Math.abs(val) > 260) {
        started = false;
        continue;
      }
      const px = 44 + ((d - 30) / 210) * 530;
      const py = 78 - (val / 260) * 56;
      pts.push(`${!started ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
      started = true;
    }
    return pts.join(" ");
  }, [f]);

  const metrics: MetricSnapshot[] = [
    { label: "Image Distance (d_i)", value: Math.abs(di) > 2000 ? "∞" : di.toFixed(1), unit: "mm" },
    {
      label: "Magnification (m)",
      value: Math.abs(mag) > 20 ? "∞" : `${mag.toFixed(2)}×`,
      unit: undefined,
    },
    { label: "Image Nature", value: isReal ? "Real" : "Virtual", unit: undefined },
    { label: "Orientation", value: isUpright ? "Upright" : "Inverted", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLensType("converging");
        setFocalAbs(80);
        setObjDist(140);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-center">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-full"
            role="img"
            aria-label="Thin lens ray tracing diagram"
          >
            {/* Optical axis */}
            <line
              x1="20"
              y1={cy}
              x2="620"
              y2={cy}
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Lens shape */}
            {lensType === "converging" ? (
              <path
                d={`M ${cx} 36 Q ${cx + 18} 140 ${cx} 244 Q ${cx - 18} 140 ${cx} 36 Z`}
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="2"
              />
            ) : (
              <path
                d={`M ${cx - 12} 36 Q ${cx - 3} 140 ${cx - 12} 244 L ${cx + 12} 244 Q ${cx + 3} 140 ${cx + 12} 36 Z`}
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="2"
              />
            )}

            {/* Focal points */}
            {[cx - focalAbs, cx + focalAbs].map((fx, idx) => (
              <g key={idx}>
                <circle cx={fx} cy={cy} r="3.5" fill="#F59E0B" />
                <text
                  x={fx}
                  y={cy + 16}
                  textAnchor="middle"
                  className="fill-amber-400 text-[10px] font-mono"
                >
                  F
                </text>
              </g>
            ))}

            {/* Object arrow */}
            <line x1={ox} y1={cy} x2={ox} y2={oyTop} stroke="#10B981" strokeWidth="3.5" />
            <polygon
              points={`${ox},${oyTop - 8} ${ox - 5},${oyTop + 2} ${ox + 5},${oyTop + 2}`}
              fill="#10B981"
            />
            <text
              x={ox}
              y={cy + 18}
              textAnchor="middle"
              className="fill-emerald-400 text-[10px] font-mono"
            >
              Object
            </text>

            {/* Principal Ray 1: Parallel then through F2 */}
            <line x1={ox} y1={oyTop} x2={cx} y2={oyTop} stroke="#FACC15" strokeWidth="1.6" />
            {Math.abs(di) < 1200 && (
              <line
                x1={cx}
                y1={oyTop}
                x2={isReal ? ix : cx + 260}
                y2={
                  isReal
                    ? iyTip
                    : oyTop +
                      (oyTop - cy) * (lensType === "converging" ? 260 / focalAbs : -260 / focalAbs)
                }
                stroke="#FACC15"
                strokeWidth="1.6"
              />
            )}

            {/* Principal Ray 2: Straight through optical center */}
            <line
              x1={ox}
              y1={oyTop}
              x2={isReal ? ix : cx + 240}
              y2={isReal ? iyTip : cy + (240 / objDist) * objH}
              stroke="#FB7185"
              strokeWidth="1.6"
            />

            {/* Virtual back-extensions */}
            {!isReal && Math.abs(di) < 1200 && (
              <>
                <line
                  x1={cx}
                  y1={oyTop}
                  x2={ix}
                  y2={iyTip}
                  stroke="#FACC15"
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={ix}
                  y2={iyTip}
                  stroke="#FB7185"
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                />
              </>
            )}

            {/* Image arrow */}
            {Math.abs(di) < 1200 && (
              <g>
                <line
                  x1={ix}
                  y1={cy}
                  x2={ix}
                  y2={iyTip}
                  stroke="#38BDF8"
                  strokeWidth="3.2"
                  strokeDasharray={isReal ? undefined : "4 2"}
                />
                <text
                  x={ix}
                  y={cy + (imgH > 0 ? 18 : -10)}
                  textAnchor="middle"
                  className="fill-sky-400 text-[10px] font-mono"
                >
                  {isReal ? "Real Image" : "Virtual Image"}
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Image Position d_i vs. Object Distance d_o
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              f = {f > 0 ? `+${f}` : f} mm
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Thin lens equation curve"
          >
            <line
              x1="44"
              y1="78"
              x2="574"
              y2="78"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeDasharray="3 3"
            />
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={diCurve} fill="none" stroke="var(--ember)" strokeWidth="2.3" />
            {Math.abs(di) <= 260 && (
              <circle
                cx={44 + ((objDist - 30) / 210) * 530}
                cy={78 - (di / 260) * 56}
                r="5.5"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              d_o = 30 mm
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              d_o = 240 mm
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Lens Geometry</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["converging", "diverging"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLensType(t)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    lensType === t
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Focal Length |f|</span>
              <span className="font-mono text-[var(--foreground)]">{focalAbs} mm</span>
            </div>
            <input
              type="range"
              min={45}
              max={130}
              step={5}
              value={focalAbs}
              onChange={(e) => setFocalAbs(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Object Distance (d_o)</span>
              <span className="font-mono text-[var(--foreground)]">{objDist} mm</span>
            </div>
            <input
              type="range"
              min={30}
              max={230}
              step={5}
              value={objDist}
              onChange={(e) => setObjDist(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${isReal ? "Real" : "Virtual"}, ${isUpright ? "Upright" : "Inverted"} Image`}
      dynamicInsightBody={
        lensType === "diverging"
          ? `A diverging lens always forms a virtual, upright, diminished image on the same side as the object (m = ${mag.toFixed(
              2,
            )}×).`
          : objDist < focalAbs
            ? `Object sits inside focal length f = ${focalAbs} mm, turning the converging lens into a magnifying glass (virtual, upright, ${mag.toFixed(
                2,
              )}×).`
            : `Object outside f forms a real, inverted image on the opposite side at d_i = ${di.toFixed(1)} mm.`
      }
      observationSummary={`${lensType} f=${f}mm, d_o=${objDist}mm -> d_i=${di.toFixed(1)}mm (m=${mag.toFixed(2)}×)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
