import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface ProportionsScaleDrawingsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function ProportionsScaleDrawingsSim({
  onSaveObservation,
}: ProportionsScaleDrawingsSimProps) {
  const topic = TOPIC_MAP["proportions-scale-drawings"];
  const [baseW, setBaseW] = useState(4);
  const [baseH, setBaseH] = useState(3);
  const [scaleK, setScaleK] = useState(2.0);

  const calc = useMemo(() => {
    const newW = baseW * scaleK;
    const newH = baseH * scaleK;
    const origArea = baseW * baseH;
    const scaledArea = newW * newH;
    const areaFactor = scaleK * scaleK;
    return { newW, newH, origArea, scaledArea, areaFactor };
  }, [baseW, baseH, scaleK]);

  const metrics: MetricSnapshot[] = [
    { label: "Scale Factor (k)", value: `${scaleK.toFixed(1)}×`, unit: undefined },
    { label: "Original Size", value: `${baseW} × ${baseH}`, unit: `Area ${calc.origArea}` },
    {
      label: "Scaled Size",
      value: `${calc.newW.toFixed(1)} × ${calc.newH.toFixed(1)}`,
      unit: "units",
    },
    {
      label: "Scaled Area (×k²)",
      value: calc.scaledArea.toFixed(1),
      unit: `${calc.areaFactor.toFixed(2)}× orig`,
    },
  ];

  const pxPerUnit = 14;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBaseW(4);
        setBaseH(3);
        setScaleK(2.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Blueprint scale factor comparison showing linear k vs squared k^2 area"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Blueprint Scale Drawing · Linear Scale = {scaleK.toFixed(1)}× · Area Scale ={" "}
              {calc.areaFactor.toFixed(2)}×
            </text>

            {/* Original Blueprint */}
            <rect
              x="55"
              y="105"
              width={baseW * pxPerUnit}
              height={baseH * pxPerUnit}
              fill="#38BDF8"
              fillOpacity="0.28"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            <text
              x={55 + (baseW * pxPerUnit) / 2}
              y="94"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-mono"
            >
              Original {baseW}×{baseH} (Area {calc.origArea})
            </text>

            {/* Arrow */}
            <path d="M 165 135 L 220 135" stroke="#94A3B8" strokeWidth="2" />
            <polygon points="218,130 228,135 218,140" fill="#94A3B8" />
            <text
              x="195"
              y="123"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              ×{scaleK.toFixed(1)}
            </text>

            {/* Scaled Blueprint */}
            <rect
              x="255"
              y={145 - (calc.newH * pxPerUnit) / 2}
              width={calc.newW * pxPerUnit}
              height={calc.newH * pxPerUnit}
              fill="#10B981"
              fillOpacity="0.25"
              stroke="#10B981"
              strokeWidth="2.4"
            />
            <text
              x={255 + (calc.newW * pxPerUnit) / 2}
              y={145 - (calc.newH * pxPerUnit) / 2 - 10}
              textAnchor="middle"
              className="fill-emerald-300 text-[10px] font-mono"
            >
              Scaled {calc.newW.toFixed(1)}×{calc.newH.toFixed(1)} (Area{" "}
              {calc.scaledArea.toFixed(1)})
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Double Number Line Unit-Rate Proportion (y = k·x)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              1 unit → {scaleK.toFixed(1)} units
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs font-mono text-center">
            {[1, 2, 3, 4].map((x) => (
              <div
                key={x}
                className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]"
              >
                <div className="text-[10px] text-[var(--muted-foreground)]">Orig {x} m</div>
                <div className="font-semibold text-[var(--foreground)]">
                  {(x * scaleK).toFixed(1)} m
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Scale Factor (k)</span>
              <span className="font-mono text-[var(--foreground)]">{scaleK.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.5}
              value={scaleK}
              onChange={(e) => setScaleK(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Base Width (w)</span>
              <span className="font-mono text-[var(--foreground)]">{baseW} units</span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              step={1}
              value={baseW}
              onChange={(e) => setBaseW(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Base Height (h)</span>
              <span className="font-mono text-[var(--foreground)]">{baseH} units</span>
            </div>
            <input
              type="range"
              min={2}
              max={5}
              step={1}
              value={baseH}
              onChange={(e) => setBaseH(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Linear Scaling ×${scaleK.toFixed(1)} → Area Scaling ×${calc.areaFactor.toFixed(2)}`}
      dynamicInsightBody={`Both width and height grow linearly by k = ${scaleK.toFixed(1)}, turning ${baseW}×${baseH} into ${calc.newW.toFixed(1)}×${calc.newH.toFixed(1)}. Because area multiplies width × height, total area jumps by k² = ${calc.areaFactor.toFixed(2)}×.`}
      observationSummary={`Scale Drawing: ${baseW}x${baseH} scaled by ${scaleK}x -> area=${calc.scaledArea.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
