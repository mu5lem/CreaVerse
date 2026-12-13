import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface MicroscopeMagnificationLabSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function MicroscopeMagnificationLabSim({
  onSaveObservation,
}: MicroscopeMagnificationLabSimProps) {
  const topic = TOPIC_MAP["microscope-magnification-lab"];
  const [specimen, setSpecimen] = useState<"onion" | "cheek">("onion");
  const [objective, setObjective] = useState<4 | 10 | 40>(10);
  const [focusOffset, setFocusOffset] = useState(0);
  const [lightPct, setLightPct] = useState(80);

  const calc = useMemo(() => {
    const eyepiece = 10;
    const totalMag = eyepiece * objective;
    const fieldMicrons = Math.round(4500 / objective);
    const blurPx = Math.abs(focusOffset) * 0.45;
    const cellRealUm = specimen === "onion" ? 120 : 55;
    const imageMm = (cellRealUm * totalMag) / 1000;
    return { eyepiece, totalMag, fieldMicrons, blurPx, cellRealUm, imageMm };
  }, [specimen, objective, focusOffset]);

  const metrics: MetricSnapshot[] = [
    { label: "Total Magnification", value: `${calc.totalMag}×`, unit: `10× × ${objective}×` },
    { label: "Field Diameter", value: `${calc.fieldMicrons}`, unit: "μm" },
    {
      label: "Focus Sharpness",
      value: Math.abs(focusOffset) <= 1 ? "Sharp" : "Out of Focus",
      unit: undefined,
    },
    { label: "Apparent Cell Size", value: calc.imageMm.toFixed(1), unit: "mm" },
  ];

  const scale = objective === 4 ? 0.55 : objective === 10 ? 1.0 : 2.1;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSpecimen("onion");
        setObjective(10);
        setFocusOffset(0);
        setLightPct(80);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Microscope eyepiece circular view of cells"
          >
            <defs>
              <clipPath id="eyepiece-fov">
                <circle cx="280" cy="145" r="108" />
              </clipPath>
            </defs>

            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Eyepiece FOV ({calc.totalMag}×) · Specimen:{" "}
              {specimen === "onion"
                ? "Onion Epidermis (Iodine Stained)"
                : "Human Cheek Epithelium (Methylene Blue)"}
            </text>

            {/* Illuminated circular field */}
            <circle
              cx="280"
              cy="145"
              r="108"
              fill={specimen === "onion" ? "#FEF3C7" : "#DBEAFE"}
              fillOpacity={0.2 + (lightPct / 100) * 0.78}
              stroke="#64748B"
              strokeWidth="4"
            />

            <g
              clipPath="url(#eyepiece-fov)"
              style={{ filter: `blur(${calc.blurPx.toFixed(1)}px)` }}
            >
              <g transform={`translate(280,145) scale(${scale}) translate(-280,-145)`}>
                {specimen === "onion"
                  ? [-1, 0, 1].map((row) =>
                      [-1, 0, 1].map((col) => {
                        const x = 165 + col * 92 + (row % 2) * 38;
                        const y = 92 + row * 46;
                        return (
                          <g key={`${row}-${col}`}>
                            <rect
                              x={x}
                              y={y}
                              width="88"
                              height="42"
                              rx="3"
                              fill="#FDE68A"
                              fillOpacity="0.45"
                              stroke="#92400E"
                              strokeWidth="2.2"
                            />
                            <circle cx={x + 24} cy={y + 21} r="5.5" fill="#78350F" />
                          </g>
                        );
                      }),
                    )
                  : [
                      { x: 245, y: 120 },
                      { x: 318, y: 162 },
                      { x: 265, y: 185 },
                    ].map((c, idx) => (
                      <g key={idx}>
                        <ellipse
                          cx={c.x}
                          cy={c.y}
                          rx="34"
                          ry="26"
                          fill="#93C5FD"
                          fillOpacity="0.55"
                          stroke="#1D4ED8"
                          strokeWidth="1.8"
                        />
                        <circle cx={c.x + 4} cy={c.y - 2} r="7" fill="#1E3A8A" />
                      </g>
                    ))}
              </g>
            </g>

            {/* Scale bar & crosshairs */}
            <line x1="355" y1="262" x2="435" y2="262" stroke="#38BDF8" strokeWidth="2.5" />
            <text
              x="395"
              y="275"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              Scale = {Math.round(calc.fieldMicrons / 4)} μm
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Magnification Formula M = Image Size / Actual Size
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {calc.imageMm.toFixed(1)} mm / {(calc.cellRealUm / 1000).toFixed(3)} mm ={" "}
              {calc.totalMag}×
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            {[4, 10, 40].map((obj) => (
              <div
                key={obj}
                className={`p-2 rounded-xl border ${objective === obj ? "bg-[var(--card)] border-[var(--ember)]" : "bg-[var(--parchment)] border-[var(--border)]"}`}
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">{obj}× Objective</div>
                <div className="font-semibold text-[var(--foreground)]">
                  {10 * obj}× Total ({Math.round(4500 / obj)} μm FOV)
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSpecimen("onion")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                specimen === "onion"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Onion Cells
            </button>
            <button
              type="button"
              onClick={() => setSpecimen("cheek")}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                specimen === "cheek"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Cheek Cells
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {([4, 10, 40] as const).map((obj) => (
              <button
                key={obj}
                type="button"
                onClick={() => setObjective(obj)}
                className={`py-1.5 text-xs font-mono rounded-lg border cursor-pointer ${
                  objective === obj
                    ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {obj}× Lens
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Fine Focus Knob Offset</span>
              <span className="font-mono text-[var(--foreground)]">
                {focusOffset > 0 ? `+${focusOffset}` : focusOffset} μm
              </span>
            </div>
            <input
              type="range"
              min={-10}
              max={10}
              step={1}
              value={focusOffset}
              onChange={(e) => setFocusOffset(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Iris Diaphragm Light</span>
              <span className="font-mono text-[var(--foreground)]">{lightPct}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              step={5}
              value={lightPct}
              onChange={(e) => setLightPct(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Field of View: ${calc.fieldMicrons} μm at ${calc.totalMag}×`}
      dynamicInsightBody={`Switching up to the ${objective}× objective zooms image diameter to ${calc.totalMag}× while shrinking visible field diameter to ${calc.fieldMicrons} μm. Rectangular brick walls identify plant onion cells; irregular rounded sacs mark animal cheek cells.`}
      observationSummary={`Microscope: ${specimen}, ${calc.totalMag}x, FOV=${calc.fieldMicrons}um`}
      onSaveObservation={onSaveObservation}
    />
  );
}
