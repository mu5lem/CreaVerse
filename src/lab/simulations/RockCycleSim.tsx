import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface RockCycleSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function RockCycleSim({ onSaveObservation }: RockCycleSimProps) {
  const topic = TOPIC_MAP["rock-cycle"];
  const [pathway, setPathway] = useState<"igneous" | "sedimentary" | "metamorphic">("igneous");
  const [coolingDays, setCoolingDays] = useState(40); // igneous cooling time
  const [pressureGpa, setPressureGpa] = useState(0.8); // metamorphic pressure

  const rockResult = useMemo(() => {
    if (pathway === "igneous") {
      if (coolingDays < 8)
        return { name: "Obsidian (Volcanic Glass)", grain: "Glassy (0.01 mm)", sizeMm: 0.02 };
      if (coolingDays < 35)
        return { name: "Basalt (Extrusive)", grain: "Fine-Grained (0.4 mm)", sizeMm: 0.4 };
      return { name: "Granite (Intrusive)", grain: "Coarse Crystals (4.5 mm)", sizeMm: 4.5 };
    }
    if (pathway === "sedimentary") {
      return pressureGpa > 0.6
        ? { name: "Sandstone / Limestone", grain: "Cemented Clastic Strata", sizeMm: 1.2 }
        : { name: "Shale (Compacted Mud)", grain: "Fine Layered Silt", sizeMm: 0.1 };
    }
    return pressureGpa > 0.9
      ? { name: "Gneiss (High-Grade)", grain: "Coarse Foliated Bands", sizeMm: 3.0 }
      : { name: "Slate (Low-Grade)", grain: "Flat Cleavage Sheets", sizeMm: 0.3 };
  }, [coolingDays, pathway, pressureGpa]);

  const crystalCurve = useMemo(() => {
    const pts: string[] = [];
    for (let d = 1; d <= 100; d += 4) {
      const sz = 0.55 * Math.sqrt(d);
      const x = 44 + (d / 100) * 530;
      const y = 132 - (sz / 5.5) * 100;
      pts.push(`${d === 1 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const curSz = 0.55 * Math.sqrt(coolingDays);
  const curX = 44 + (coolingDays / 100) * 530;
  const curY = 132 - (curSz / 5.5) * 100;

  const metrics: MetricSnapshot[] = [
    {
      label: "Rock Class",
      value: pathway.charAt(0).toUpperCase() + pathway.slice(1),
      unit: undefined,
    },
    { label: "Specimen", value: rockResult.name.split(" ")[0], unit: undefined },
    { label: "Texture", value: rockResult.grain.split(" ")[0], unit: undefined },
    { label: "Burial Pressure", value: pressureGpa.toFixed(2), unit: "GPa" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPathway("igneous");
        setCoolingDays(40);
        setPressureGpa(0.8);
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-900 flex items-center justify-center p-4">
          <svg
            viewBox="0 0 640 260"
            className="w-full h-full max-w-[620px]"
            role="img"
            aria-label="Rock cycle specimen and pathways"
          >
            {/* Cycle ring */}
            <circle
              cx="170"
              cy="130"
              r="82"
              fill="none"
              stroke="#334155"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            {[
              { id: "igneous" as const, label: "Igneous", x: 170, y: 42, color: "#EA580C" },
              {
                id: "sedimentary" as const,
                label: "Sedimentary",
                x: 245,
                y: 185,
                color: "#0284C7",
              },
              { id: "metamorphic" as const, label: "Metamorphic", x: 95, y: 185, color: "#9333EA" },
            ].map((node) => {
              const active = pathway === node.id;
              return (
                <g key={node.id} className="cursor-pointer" onClick={() => setPathway(node.id)}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={active ? 32 : 26}
                    fill={active ? node.color : "#1E293B"}
                    stroke={active ? "#FDE047" : node.color}
                    strokeWidth={active ? 3 : 2}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-semibold"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}

            {/* Right: Microscopic Texture Preview */}
            <rect
              x="340"
              y="28"
              width="266"
              height="204"
              rx="16"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <text
              x="473"
              y="52"
              textAnchor="middle"
              className="fill-amber-300 text-xs font-semibold"
            >
              {rockResult.name}
            </text>

            {pathway === "igneous" &&
              Array.from({ length: coolingDays < 8 ? 4 : coolingDays < 35 ? 24 : 12 }).map(
                (_, i) => {
                  const sz = coolingDays < 8 ? 6 : coolingDays < 35 ? 10 : 24;
                  const col = ["#E2E8F0", "#F59E0B", "#64748B", "#FB7185"][i % 4];
                  const px = 374 + ((i * 47) % 190);
                  const py = 74 + ((i * 39) % 120);
                  return (
                    <polygon
                      key={i}
                      points={`${px},${py} ${px + sz},${py + sz * 0.3} ${px + sz * 0.7},${py + sz} ${px - sz * 0.2},${py + sz * 0.8}`}
                      fill={coolingDays < 8 ? "#0F172A" : col}
                      fillOpacity="0.85"
                      stroke="#0F172A"
                      strokeWidth="1"
                    />
                  );
                },
              )}

            {pathway === "sedimentary" &&
              [0, 1, 2, 3, 4].map((layer) => (
                <g key={layer}>
                  <rect
                    x="365"
                    y={74 + layer * 28}
                    width="216"
                    height="24"
                    rx="4"
                    fill={["#D97706", "#92400E", "#B45309", "#78350F", "#A16207"][layer]}
                  />
                </g>
              ))}

            {pathway === "metamorphic" &&
              [0, 1, 2, 3, 4].map((band) => {
                const amp = pressureGpa * 12;
                const y0 = 84 + band * 26;
                return (
                  <path
                    key={band}
                    d={`M 366 ${y0} Q 420 ${y0 - amp} 473 ${y0} T 580 ${y0}`}
                    fill="none"
                    stroke={band % 2 === 0 ? "#E2E8F0" : "#94A3B8"}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                );
              })}

            <text
              x="473"
              y="218"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {rockResult.grain}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Igneous Crystal Size vs. Magma Cooling Time
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {coolingDays} days cooling
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Crystal growth curve"
          >
            <line x1="44" y1="22" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={crystalCurve} fill="none" stroke="var(--ember)" strokeWidth="2.4" />
            <circle cx={curX} cy={curY} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              Rapid Quench (Obsidian)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              Deep Pluton (Granite)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">
              Formation Pathway
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["igneous", "sedimentary", "metamorphic"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPathway(p)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    pathway === p
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Magma Cooling Duration</span>
              <span className="font-mono text-[var(--foreground)]">{coolingDays} days</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={coolingDays}
              onChange={(e) => setCoolingDays(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Burial Pressure</span>
              <span className="font-mono text-[var(--foreground)]">
                {pressureGpa.toFixed(2)} GPa
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1.5}
              step={0.05}
              value={pressureGpa}
              onChange={(e) => setPressureGpa(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={rockResult.name}
      dynamicInsightBody={
        pathway === "igneous"
          ? `Cooling over ${coolingDays} days produces ${rockResult.grain.toLowerCase()}. Slower underground cooling gives atoms time to arrange into large mineral crystals.`
          : pathway === "sedimentary"
            ? `Weathering breaks older rock into grains that settle in horizontal layers and compact under ${pressureGpa.toFixed(
                2,
              )} GPa pressure.`
            : `Intense heat and ${pressureGpa.toFixed(
                2,
              )} GPa pressure realign minerals into wavy metamorphic bands without melting the rock completely.`
      }
      observationSummary={`${pathway} -> ${rockResult.name} (${rockResult.grain})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
