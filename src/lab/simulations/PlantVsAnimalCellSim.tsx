import React, { useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type OrganelleId = "nucleus" | "mitochondria" | "ribosome" | "chloroplast" | "vacuole" | "membrane";

interface OrganelleInfo {
  id: OrganelleId;
  name: string;
  plantOnly?: boolean;
  role: string;
  analogy: string;
}

const ORGANELLES: OrganelleInfo[] = [
  {
    id: "nucleus",
    name: "Nucleus",
    role: "Stores DNA instructions and coordinates gene expression & cell division.",
    analogy: "Command Headquarters",
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    role: "Breaks down glucose with oxygen to generate usable ATP cellular fuel.",
    analogy: "Power Station",
  },
  {
    id: "ribosome",
    name: "Ribosomes",
    role: "Translates mRNA blueprints to assemble chains of amino acids into proteins.",
    analogy: "Protein Assembly Line",
  },
  {
    id: "chloroplast",
    name: "Chloroplast",
    plantOnly: true,
    role: "Captures sunlight in chlorophyll to convert CO₂ and water into glucose.",
    analogy: "Solar Sugar Factory",
  },
  {
    id: "vacuole",
    name: "Central Vacuole",
    plantOnly: true,
    role: "Stores water & nutrients and pushes outward to keep plant stems crisp (turgor).",
    analogy: "Pressurized Water Tank",
  },
  {
    id: "membrane",
    name: "Cell Membrane / Wall",
    role: "Selectively regulates nutrient/waste transport; plant cellulose wall adds rigid armor.",
    analogy: "Security Gate & Outer Wall",
  },
];

interface PlantVsAnimalCellSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function PlantVsAnimalCellSim({ onSaveObservation }: PlantVsAnimalCellSimProps) {
  const topic = TOPIC_MAP["plant-vs-animal-cell"];
  const [cellType, setCellType] = useState<"plant" | "animal">("plant");
  const [selected, setSelected] = useState<OrganelleId>("chloroplast");

  const activeId: OrganelleId =
    cellType === "animal" && (selected === "chloroplast" || selected === "vacuole")
      ? "nucleus"
      : selected;
  const info = ORGANELLES.find((o) => o.id === activeId) ?? ORGANELLES[0];

  const metrics: MetricSnapshot[] = [
    {
      label: "Specimen Type",
      value: cellType === "plant" ? "Plant Cell" : "Animal Cell",
      unit: "Eukaryotic",
    },
    { label: "Inspected Organelle", value: info.name, unit: undefined },
    {
      label: "Cell Wall / Chloroplast",
      value: cellType === "plant" ? "Present" : "Absent",
      unit: undefined,
    },
    { label: "Cell Analogy", value: info.analogy, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCellType("plant");
        setSelected("chloroplast");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Interactive plant or animal eukaryotic cell diagram"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Click any organelle to inspect · Mode:{" "}
              {cellType === "plant"
                ? "Plant Cell (Rigid Cellulose Wall)"
                : "Animal Cell (Flexible Membrane)"}
            </text>

            {cellType === "plant" ? (
              <>
                {/* Plant Cell Wall & Membrane */}
                <rect
                  x="110"
                  y="42"
                  width="340"
                  height="212"
                  rx="24"
                  fill="#064E3B"
                  fillOpacity="0.35"
                  stroke={activeId === "membrane" ? "#F59E0B" : "#10B981"}
                  strokeWidth={activeId === "membrane" ? 5 : 4}
                  className="cursor-pointer"
                  onClick={() => setSelected("membrane")}
                />
                <rect
                  x="120"
                  y="52"
                  width="320"
                  height="192"
                  rx="18"
                  fill="#0F2942"
                  stroke="#34D399"
                  strokeWidth="1.5"
                  pointerEvents="none"
                />

                {/* Large Central Vacuole */}
                <ellipse
                  cx="325"
                  cy="148"
                  rx="82"
                  ry="62"
                  fill="#38BDF8"
                  fillOpacity={activeId === "vacuole" ? 0.48 : 0.25}
                  stroke={activeId === "vacuole" ? "#F59E0B" : "#38BDF8"}
                  strokeWidth={activeId === "vacuole" ? 3 : 1.6}
                  className="cursor-pointer"
                  onClick={() => setSelected("vacuole")}
                />
                <text
                  x="325"
                  y="152"
                  textAnchor="middle"
                  className="fill-sky-200 text-[10px] font-mono pointer-events-none"
                >
                  Vacuole
                </text>

                {/* Chloroplasts */}
                {[
                  { x: 168, y: 196 },
                  { x: 372, y: 84 },
                ].map((c, idx) => (
                  <g
                    key={idx}
                    className="cursor-pointer"
                    onClick={() => setSelected("chloroplast")}
                  >
                    <ellipse
                      cx={c.x}
                      cy={c.y}
                      rx="26"
                      ry="14"
                      fill="#10B981"
                      fillOpacity={activeId === "chloroplast" ? 0.6 : 0.35}
                      stroke={activeId === "chloroplast" ? "#F59E0B" : "#34D399"}
                      strokeWidth={activeId === "chloroplast" ? 2.6 : 1.4}
                    />
                    <text
                      x={c.x}
                      y={c.y + 3}
                      textAnchor="middle"
                      className="fill-white text-[8px] font-mono pointer-events-none"
                    >
                      Chloroplast
                    </text>
                  </g>
                ))}
              </>
            ) : (
              /* Animal Cell Membrane */
              <ellipse
                cx="280"
                cy="148"
                rx="165"
                ry="102"
                fill="#1E1B4B"
                fillOpacity="0.45"
                stroke={activeId === "membrane" ? "#F59E0B" : "#818CF8"}
                strokeWidth={activeId === "membrane" ? 4 : 2.5}
                className="cursor-pointer"
                onClick={() => setSelected("membrane")}
              />
            )}

            {/* Nucleus (shared) */}
            <circle
              cx="195"
              cy="125"
              r="34"
              fill="#A855F7"
              fillOpacity={activeId === "nucleus" ? 0.52 : 0.28}
              stroke={activeId === "nucleus" ? "#F59E0B" : "#C084FC"}
              strokeWidth={activeId === "nucleus" ? 3 : 1.6}
              className="cursor-pointer"
              onClick={() => setSelected("nucleus")}
            />
            <circle cx="195" cy="125" r="10" fill="#E9D5FF" opacity="0.6" pointerEvents="none" />
            <text
              x="195"
              y="148"
              textAnchor="middle"
              className="fill-purple-100 text-[9px] font-mono pointer-events-none"
            >
              Nucleus
            </text>

            {/* Mitochondria (shared) */}
            <g className="cursor-pointer" onClick={() => setSelected("mitochondria")}>
              <ellipse
                cx={cellType === "plant" ? 235 : 335}
                cy={cellType === "plant" ? 205 : 132}
                rx="26"
                ry="13"
                fill="#F97316"
                fillOpacity={activeId === "mitochondria" ? 0.58 : 0.32}
                stroke={activeId === "mitochondria" ? "#F59E0B" : "#FB923C"}
                strokeWidth={activeId === "mitochondria" ? 2.8 : 1.4}
              />
              <text
                x={cellType === "plant" ? 235 : 335}
                y={cellType === "plant" ? 208 : 135}
                textAnchor="middle"
                className="fill-orange-100 text-[8px] font-mono pointer-events-none"
              >
                Mitochondria
              </text>
            </g>

            {/* Ribosome Cluster (shared) */}
            <g className="cursor-pointer" onClick={() => setSelected("ribosome")}>
              <circle cx="242" cy="96" r="16" fill="transparent" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx={232 + i * 6}
                  cy={92 + (i % 2) * 7}
                  r="3"
                  fill={activeId === "ribosome" ? "#F59E0B" : "#E2E8F0"}
                />
              ))}
              <text
                x="244"
                y="82"
                textAnchor="middle"
                className="fill-slate-200 text-[8px] font-mono pointer-events-none"
              >
                Ribosomes
              </text>
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Plant vs. Animal Structural Comparison
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Shared vs. Unique Organelles
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Shared Core</div>
              <div className="font-semibold text-[var(--foreground)]">
                Nucleus, Mitochondria, Ribosomes
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Plant-Only</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                Cell Wall, Chloroplasts, Big Vacuole
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Animal Shape</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                Flexible Membrane (No Wall)
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setCellType("plant")}
              className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                cellType === "plant"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Plant Cell
            </button>
            <button
              type="button"
              onClick={() => setCellType("animal")}
              className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                cellType === "animal"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              Animal Cell
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {ORGANELLES.filter((o) => cellType === "plant" || !o.plantOnly).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelected(o.id)}
                className={`py-1.5 px-2 text-[11px] font-medium rounded-lg border cursor-pointer truncate ${
                  activeId === o.id
                    ? "bg-[var(--ember)] text-white border-[var(--ember)]"
                    : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
                }`}
              >
                {o.name}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.name} — "${info.analogy}"`}
      dynamicInsightBody={info.role}
      observationSummary={`Cell Explorer (${cellType}): ${info.name} — ${info.analogy}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
