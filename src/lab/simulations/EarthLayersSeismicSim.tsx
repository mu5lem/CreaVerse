import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type LayerId = "crust" | "mantle" | "outer-core" | "inner-core";

interface LayerMeta {
  id: LayerId;
  name: string;
  depth: string;
  temp: string;
  state: string;
  pWave: string;
  sWave: string;
  color: string;
}

const LAYERS: LayerMeta[] = [
  {
    id: "crust",
    name: "Lithosphere / Crust",
    depth: "0–70 km",
    temp: "20–400 °C",
    state: "Solid Silicate",
    pWave: "6.2 km/s",
    sWave: "3.6 km/s",
    color: "#38BDF8",
  },
  {
    id: "mantle",
    name: "Silicate Mantle",
    depth: "70–2,890 km",
    temp: "1,000–3,700 °C",
    state: "Plastic Solid",
    pWave: "11.5 km/s",
    sWave: "6.4 km/s",
    color: "#F97316",
  },
  {
    id: "outer-core",
    name: "Liquid Outer Core",
    depth: "2,890–5,150 km",
    temp: "4,500–5,500 °C",
    state: "Liquid Fe–Ni",
    pWave: "8.2 km/s (Refracts)",
    sWave: "0 km/s (Blocked!)",
    color: "#F59E0B",
  },
  {
    id: "inner-core",
    name: "Solid Inner Core",
    depth: "5,150–6,371 km",
    temp: "~5,800 °C",
    state: "Solid Fe–Ni Crystal",
    pWave: "11.2 km/s",
    sWave: "3.5 km/s",
    color: "#FEF08A",
  },
];

interface EarthLayersSeismicSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function EarthLayersSeismicSim({ onSaveObservation }: EarthLayersSeismicSimProps) {
  const topic = TOPIC_MAP["earth-layers-seismic"];
  const [selectedLayer, setSelectedLayer] = useState<LayerId>("outer-core");
  const [stationDeg, setStationDeg] = useState(125);

  const layer = LAYERS.find((l) => l.id === selectedLayer) ?? LAYERS[2];

  const stationStatus = useMemo(() => {
    const pDetected = stationDeg < 103 || stationDeg > 142;
    const sDetected = stationDeg <= 103;
    return { pDetected, sDetected };
  }, [stationDeg]);

  const cx = 250;
  const cy = 148;
  const stationRad = ((stationDeg - 90) * Math.PI) / 180;
  const stX = cx + 108 * Math.cos(stationRad);
  const stY = cy + 108 * Math.sin(stationRad);

  const metrics: MetricSnapshot[] = [
    { label: "Inspected Layer", value: layer.name, unit: layer.depth },
    { label: "Physical State", value: layer.state, unit: layer.temp },
    { label: "Station Angle", value: `${stationDeg}°`, unit: "from epicenter" },
    {
      label: "Seismic Reception",
      value: stationStatus.sDetected
        ? "P + S Waves"
        : stationStatus.pDetected
          ? "P-Wave Only"
          : "Shadow Zone",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSelectedLayer("outer-core");
        setStationDeg(125);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Earth interior layers and seismic P and S wave propagation"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Epicenter at Top (0°) · Station at {stationDeg}° →{" "}
              {stationStatus.sDetected
                ? "Direct P + S Received"
                : stationStatus.pDetected
                  ? "Refracted P Only (S Blocked)"
                  : "P & S Shadow Zone (103°–142°)"}
            </text>

            {/* Earth Concentric Layers */}
            <circle
              cx={cx}
              cy={cy}
              r="108"
              fill="#0284C7"
              fillOpacity="0.22"
              stroke="#38BDF8"
              strokeWidth="3"
              className="cursor-pointer"
              onClick={() => setSelectedLayer("crust")}
            />
            <circle
              cx={cx}
              cy={cy}
              r="100"
              fill="#EA580C"
              fillOpacity="0.35"
              stroke="#F97316"
              strokeWidth={selectedLayer === "mantle" ? 3 : 1}
              className="cursor-pointer"
              onClick={() => setSelectedLayer("mantle")}
            />
            <circle
              cx={cx}
              cy={cy}
              r="58"
              fill="#F59E0B"
              fillOpacity="0.42"
              stroke="#FBBF24"
              strokeWidth={selectedLayer === "outer-core" ? 3 : 1.2}
              className="cursor-pointer"
              onClick={() => setSelectedLayer("outer-core")}
            />
            <circle
              cx={cx}
              cy={cy}
              r="22"
              fill="#FEF08A"
              fillOpacity="0.85"
              stroke="#FFFFFF"
              strokeWidth={selectedLayer === "inner-core" ? 2.5 : 1}
              className="cursor-pointer"
              onClick={() => setSelectedLayer("inner-core")}
            />

            {/* Epicenter at 0 deg (top) */}
            <circle cx={cx} cy={cy - 108} r="6" fill="#EF4444" />
            <text x={cx + 10} y={cy - 110} className="fill-rose-300 text-[10px] font-mono">
              Quake 0°
            </text>

            {/* Seismic Wave Arcs (Mantle S-waves up to 103 deg) */}
            <path
              d={`M ${cx} ${cy - 108} Q ${cx + 76} ${cy - 45} ${cx + 105} ${cy + 24}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
            <path
              d={`M ${cx} ${cy - 108} Q ${cx - 76} ${cy - 45} ${cx - 105} ${cy + 24}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />

            {/* Refracted core P-wave */}
            <path
              d={`M ${cx} ${cy - 108} L ${cx + 22} ${cy - 53} L ${cx + 18} ${cy + 55} L ${cx + 38} ${cy + 101}`}
              fill="none"
              stroke="#10B981"
              strokeWidth="2"
            />

            {/* Seismograph Station */}
            <circle cx={stX} cy={stY} r="6" fill="#EC4899" />
            <text x={stX + 10} y={stY + 4} className="fill-pink-300 text-[10px] font-mono">
              {stationDeg}°
            </text>

            {/* Legend Panel */}
            <text x="390" y="95" className="fill-sky-300 text-[10px] font-mono">
              --- S-waves (0°–103°)
            </text>
            <text x="390" y="116" className="fill-emerald-300 text-[10px] font-mono">
              ─── P-waves (Core refracted)
            </text>
            <text x="390" y="137" className="fill-amber-300 text-[10px] font-mono">
              S-Shadow (&gt;103°): Liquid Outer Core
            </text>
            <text x="390" y="158" className="fill-slate-300 text-[10px] font-mono">
              P-Shadow (103°–142°)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Layer Physical &amp; Wave Speed Profile: {layer.name}
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{layer.state}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Depth &amp; Temp</div>
              <div className="font-semibold text-[var(--foreground)]">
                {layer.depth} · {layer.temp}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">P-Wave Speed</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {layer.pWave}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">S-Wave Speed</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">{layer.sWave}</div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLayer(l.id)}
                className={`py-1.5 px-2 text-[11px] font-medium rounded-lg border cursor-pointer truncate ${
                  selectedLayer === l.id
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Seismograph Station Angle
              </span>
              <span className="font-mono text-[var(--foreground)]">{stationDeg}°</span>
            </div>
            <input
              type="range"
              min={15}
              max={180}
              step={5}
              value={stationDeg}
              onChange={(e) => setStationDeg(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why S-Waves Vanish Past 103°`}
      dynamicInsightBody={`Shear S-waves cannot pass through liquids because fluids lack shear rigidity. Seeing S-waves disappear beyond 103° across Earth’s opposite side proved that Earth’s outer core (${layer.id === "outer-core" ? "2,890–5,150 km deep" : "molten iron–nickel"}) is liquid.`}
      observationSummary={`Earth Seismic: layer=${layer.name}, station=${stationDeg}°, P=${stationStatus.pDetected}, S=${stationStatus.sDetected}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
