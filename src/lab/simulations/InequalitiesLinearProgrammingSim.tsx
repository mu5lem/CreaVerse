import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface InequalitiesLinearProgrammingSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function InequalitiesLinearProgrammingSim({
  onSaveObservation,
}: InequalitiesLinearProgrammingSimProps) {
  const topic = TOPIC_MAP["inequalities-linear-programming"];
  const [c1, setC1] = useState(8); // x + y <= c1
  const [c2, setC2] = useState(12); // 2x + y <= c2
  const [objP, setObjP] = useState(5);
  const [objQ, setObjQ] = useState(3);

  const calc = useMemo(() => {
    // Vertices for x >= 0, y >= 0, x + y <= c1, 2x + y <= c2
    const candidates: { x: number; y: number }[] = [{ x: 0, y: 0 }];
    // Intersect x=0 with min(y<=c1, y<=c2)
    candidates.push({ x: 0, y: Math.min(c1, c2) });
    // Intersect y=0 with min(x<=c1, x<=c2/2)
    candidates.push({ x: Math.min(c1, c2 / 2), y: 0 });
    // Intersect x+y=c1 and 2x+y=c2 => x = c2 - c1, y = 2c1 - c2
    const ix = c2 - c1;
    const iy = 2 * c1 - c2;
    if (ix >= 0 && iy >= 0) {
      candidates.push({ x: ix, y: iy });
    }

    // Order polygon vertices CCW around origin
    const unique = candidates.filter(
      (v, idx, arr) =>
        arr.findIndex((o) => Math.abs(o.x - v.x) < 1e-4 && Math.abs(o.y - v.y) < 1e-4) === idx,
    );
    const ordered = [...unique].sort((a, b) => {
      if (a.x === 0 && a.y === 0) return -1;
      if (b.x === 0 && b.y === 0) return 1;
      return Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x);
    });

    let best = ordered[0];
    let maxZ = -Infinity;
    const scored = ordered.map((v) => {
      const z = objP * v.x + objQ * v.y;
      if (z > maxZ) {
        maxZ = z;
        best = v;
      }
      return { ...v, z };
    });

    return { scored, best, maxZ };
  }, [c1, c2, objP, objQ]);

  const ox = 75;
  const oy = 240;
  const scale = 25;
  const sx = (x: number) => ox + x * scale;
  const sy = (y: number) => oy - y * scale;

  const polyPoints = calc.scored
    .map((v) => `${sx(v.x).toFixed(1)},${sy(v.y).toFixed(1)}`)
    .join(" ");

  const metrics: MetricSnapshot[] = [
    { label: "Objective Function", value: `${objP}x + ${objQ}y`, unit: undefined },
    {
      label: "Optimal Vertex",
      value: `(${calc.best.x.toFixed(1)}, ${calc.best.y.toFixed(1)})`,
      unit: undefined,
    },
    { label: "Maximum Profit (Z)", value: calc.maxZ.toFixed(1), unit: "units" },
    { label: "Corner Vertices", value: `${calc.scored.length}`, unit: "corners" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setC1(8);
        setC2(12);
        setObjP(5);
        setObjQ(3);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Feasible region polygon and optimal corner vertex for linear programming"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Maximize Z = {objP}x + {objQ}y · Constraints: x+y ≤ {c1}, 2x+y ≤ {c2} · Optimal (
              {calc.best.x.toFixed(1)}, {calc.best.y.toFixed(1)}) → Z = {calc.maxZ.toFixed(1)}
            </text>

            {/* Axes */}
            <line x1={ox} y1={oy} x2="500" y2={oy} stroke="#475569" strokeWidth="1.5" />
            <line x1={ox} y1="35" x2={ox} y2={oy} stroke="#475569" strokeWidth="1.5" />

            {/* Constraint lines */}
            <line
              x1={sx(0)}
              y1={sy(c1)}
              x2={sx(c1)}
              y2={sy(0)}
              stroke="#38BDF8"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <line
              x1={sx(0)}
              y1={sy(c2)}
              x2={sx(c2 / 2)}
              y2={sy(0)}
              stroke="#F59E0B"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />

            {/* Feasible Polygon */}
            <polygon
              points={polyPoints}
              fill="#10B981"
              fillOpacity="0.28"
              stroke="#10B981"
              strokeWidth="2.2"
            />

            {/* Optimal Objective Iso-Line Z = maxZ */}
            <line
              x1={sx(0)}
              y1={sy(calc.maxZ / objQ)}
              x2={sx(calc.maxZ / objP)}
              y2={sy(0)}
              stroke="#EC4899"
              strokeWidth="2"
            />

            {/* Corner Dots */}
            {calc.scored.map((v, idx) => {
              const isBest =
                Math.abs(v.x - calc.best.x) < 1e-4 && Math.abs(v.y - calc.best.y) < 1e-4;
              return (
                <g key={idx}>
                  <circle
                    cx={sx(v.x)}
                    cy={sy(v.y)}
                    r={isBest ? 6.5 : 4}
                    fill={isBest ? "#EC4899" : "#10B981"}
                  />
                  <text
                    x={sx(v.x) + 7}
                    y={sy(v.y) - 6}
                    className={`text-[10px] font-mono ${isBest ? "fill-pink-300 font-bold" : "fill-slate-300"}`}
                  >
                    ({v.x.toFixed(1)}, {v.y.toFixed(1)})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Corner Point Evaluation Table (Z = {objP}x + {objQ}y)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Max Z = {calc.maxZ.toFixed(1)}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-[11px] font-mono">
            {calc.scored.map((v, idx) => {
              const isBest =
                Math.abs(v.x - calc.best.x) < 1e-4 && Math.abs(v.y - calc.best.y) < 1e-4;
              return (
                <div
                  key={idx}
                  className={`p-2 rounded-xl border ${isBest ? "bg-[var(--card)] border-[var(--ember)]" : "bg-[var(--parchment)] border-[var(--border)]"}`}
                >
                  <div className="text-[10px] text-[var(--muted-foreground)]">
                    ({v.x.toFixed(1)}, {v.y.toFixed(1)})
                  </div>
                  <div className="font-semibold text-[var(--foreground)]">Z = {v.z.toFixed(1)}</div>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Limit x+y ≤ c₁</span>
                <span className="font-mono">{c1}</span>
              </div>
              <input
                type="range"
                min={4}
                max={10}
                step={1}
                value={c1}
                onChange={(e) => setC1(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Limit 2x+y ≤ c₂</span>
                <span className="font-mono">{c2}</span>
              </div>
              <input
                type="range"
                min={5}
                max={14}
                step={1}
                value={c2}
                onChange={(e) => setC2(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Coeff p (Z = px+qy)</span>
                <span className="font-mono">{objP}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={objP}
                onChange={(e) => setObjP(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Coeff q (Z = px+qy)</span>
                <span className="font-mono">{objQ}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={objQ}
                onChange={(e) => setObjQ(Number(e.target.value))}
                className="w-full sci-slider"
              />
            </label>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Corner Vertex Theorem: Optimal at (${calc.best.x.toFixed(1)}, ${calc.best.y.toFixed(1)})`}
      dynamicInsightBody={`The pink iso-profit line ${objP}x + ${objQ}y = ${calc.maxZ.toFixed(1)} touches the outermost corner of the green feasible polygon at (${calc.best.x.toFixed(1)}, ${calc.best.y.toFixed(1)}). Shifting objective weights p and q tilts the pink line to favor different corners.`}
      observationSummary={`Linear Programming: c1=${c1}, c2=${c2}, Z=${objP}x+${objQ}y, maxZ=${calc.maxZ.toFixed(1)}@(${calc.best.x.toFixed(1)},${calc.best.y.toFixed(1)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
