import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface NetsSurfaceVolumeSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function NetsSurfaceVolumeSim({ onSaveObservation }: NetsSurfaceVolumeSimProps) {
  const topic = TOPIC_MAP["nets-surface-volume"];
  const [lengthL, setLengthL] = useState(4);
  const [widthW, setWidthW] = useState(3);
  const [heightH, setHeightH] = useState(2);

  const calc = useMemo(() => {
    const volume = lengthL * widthW * heightH;
    const surfaceArea = 2 * (lengthL * widthW + lengthL * heightH + widthW * heightH);
    const ratio = surfaceArea / volume;
    return { volume, surfaceArea, ratio };
  }, [heightH, lengthL, widthW]);

  const metrics: MetricSnapshot[] = [
    { label: "Volume (l×w×h)", value: `${calc.volume}`, unit: "cm³" },
    { label: "Surface Area (SA)", value: `${calc.surfaceArea}`, unit: "cm²" },
    { label: "SA : Volume Ratio", value: calc.ratio.toFixed(2), unit: "cm⁻¹" },
    { label: "Face Count", value: "6", unit: "faces" },
  ];

  // Net face unit scale
  const u = 13;
  const pxL = lengthL * u;
  const pxW = widthW * u;
  const pxH = heightH * u;
  const netOriginX = 330;
  const netOriginY = 118;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setLengthL(4);
        setWidthW(3);
        setHeightH(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="3D rectangular prism and unfolded 2D surface area net"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Box ({lengthL} × {widthW} × {heightH} cm) · Volume = {calc.volume} cm³ · Surface Area
              = {calc.surfaceArea} cm²
            </text>

            {/* Left: Isometric 3D Box */}
            <g transform="translate(88, 130)">
              {/* Front Face (L x H) */}
              <rect
                x="0"
                y="0"
                width={pxL * 1.4}
                height={pxH * 1.4}
                fill="rgba(56, 189, 248, 0.3)"
                stroke="#38BDF8"
                strokeWidth="2"
              />
              {/* Top Face */}
              <polygon
                points={`0,0 ${pxW * 0.9},${-pxW * 0.65} ${pxL * 1.4 + pxW * 0.9},${-pxW * 0.65} ${pxL * 1.4},0`}
                fill="rgba(245, 158, 11, 0.32)"
                stroke="#F59E0B"
                strokeWidth="2"
              />
              {/* Right Side Face */}
              <polygon
                points={`${pxL * 1.4},0 ${pxL * 1.4 + pxW * 0.9},${-pxW * 0.65} ${pxL * 1.4 + pxW * 0.9},${pxH * 1.4 - pxW * 0.65} ${pxL * 1.4},${pxH * 1.4}`}
                fill="rgba(16, 185, 129, 0.32)"
                stroke="#10B981"
                strokeWidth="2"
              />
              <text
                x={(pxL * 1.4) / 2}
                y={pxH * 1.4 + 16}
                textAnchor="middle"
                className="fill-sky-300 text-[10px] font-mono"
              >
                l={lengthL} · w={widthW} · h={heightH}
              </text>
            </g>

            {/* Right: Unfolded 6-Face 2D Net */}
            <g transform={`translate(${netOriginX}, ${netOriginY})`}>
              {/* Base (L x W) */}
              <rect
                x="0"
                y="0"
                width={pxL}
                height={pxW}
                fill="rgba(245, 158, 11, 0.28)"
                stroke="#F59E0B"
                strokeWidth="1.6"
              />
              {/* Top Flap (L x H) */}
              <rect
                x="0"
                y={-pxH}
                width={pxL}
                height={pxH}
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="1.6"
              />
              {/* Bottom Flap (L x H) */}
              <rect
                x="0"
                y={pxW}
                width={pxL}
                height={pxH}
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="1.6"
              />
              {/* Left Flap (H x W) */}
              <rect
                x={-pxH}
                y="0"
                width={pxH}
                height={pxW}
                fill="rgba(16, 185, 129, 0.25)"
                stroke="#10B981"
                strokeWidth="1.6"
              />
              {/* Right Flap (H x W) */}
              <rect
                x={pxL}
                y="0"
                width={pxH}
                height={pxW}
                fill="rgba(16, 185, 129, 0.25)"
                stroke="#10B981"
                strokeWidth="1.6"
              />
              {/* Lid Flap (L x W) */}
              <rect
                x={pxL + pxH}
                y="0"
                width={pxL}
                height={pxW}
                fill="rgba(245, 158, 11, 0.22)"
                stroke="#F59E0B"
                strokeWidth="1.6"
              />
            </g>
            <text
              x="415"
              y="254"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              Unfolded 2D Net (6 faces sum to {calc.surfaceArea} cm²)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Face-by-Face Surface Area Sum
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Total SA = {calc.surfaceArea} cm²
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Top &amp; Bottom (2lw)
              </div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">
                {2 * lengthL * widthW} cm²
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Front &amp; Back (2lh)
              </div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {2 * lengthL * heightH} cm²
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">
                Left &amp; Right (2wh)
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {2 * widthW * heightH} cm²
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Length (l)</span>
              <span className="font-mono text-[var(--foreground)]">{lengthL} cm</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={lengthL}
              onChange={(e) => setLengthL(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Width (w)</span>
              <span className="font-mono text-[var(--foreground)]">{widthW} cm</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={widthW}
              onChange={(e) => setWidthW(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Height (h)</span>
              <span className="font-mono text-[var(--foreground)]">{heightH} cm</span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={heightH}
              onChange={(e) => setHeightH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Surface Area vs. Interior Volume"
      dynamicInsightBody={`Unfolding all 6 faces shows ${calc.surfaceArea} cm² of cardboard wrapping ${calc.volume} cm³ of internal space (SA/V = ${calc.ratio.toFixed(2)} cm⁻¹).`}
      observationSummary={`3D Box: ${lengthL}x${widthW}x${heightH}cm -> Vol=${calc.volume}cm3, SA=${calc.surfaceArea}cm2`}
      onSaveObservation={onSaveObservation}
    />
  );
}
