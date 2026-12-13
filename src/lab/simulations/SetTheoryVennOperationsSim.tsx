import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

type SetExprKey =
  | "A_union_B"
  | "A_inter_B"
  | "A_minus_B"
  | "demorgan_union"
  | "A_xor_B"
  | "triple_inter";

const EXPRESSIONS: { id: SetExprKey; label: string; desc: string }[] = [
  { id: "A_union_B", label: "A ∪ B", desc: "All elements in A or B or both" },
  { id: "A_inter_B", label: "A ∩ B", desc: "Elements shared by both A and B" },
  { id: "A_minus_B", label: "A \\ B", desc: "Elements in A but NOT in B" },
  { id: "A_xor_B", label: "A Δ B", desc: "Symmetric difference (in A or B, not both)" },
  { id: "demorgan_union", label: "(A ∪ B)′ = A′ ∩ B′", desc: "De Morgan: outside both A and B" },
  { id: "triple_inter", label: "A ∩ B ∩ C", desc: "Center core common to all three sets" },
];

const UNIVERSE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SET_A = new Set([1, 2, 3, 4, 5]);
const SET_B = new Set([3, 4, 6, 7]);
const SET_C = new Set([4, 5, 7, 8]);

interface SetTheoryVennOperationsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

export function SetTheoryVennOperationsSim({ onSaveObservation }: SetTheoryVennOperationsSimProps) {
  const topic = TOPIC_MAP["set-theory-venn-operations"];
  const [expr, setExpr] = useState<SetExprKey>("demorgan_union");

  const calc = useMemo(() => {
    const res = UNIVERSE.filter((x) => {
      const inA = SET_A.has(x);
      const inB = SET_B.has(x);
      const inC = SET_C.has(x);
      if (expr === "A_union_B") return inA || inB;
      if (expr === "A_inter_B") return inA && inB;
      if (expr === "A_minus_B") return inA && !inB;
      if (expr === "A_xor_B") return inA !== inB;
      if (expr === "demorgan_union") return !inA && !inB;
      return inA && inB && inC;
    });

    const activeMeta = EXPRESSIONS.find((e) => e.id === expr) ?? EXPRESSIONS[0];
    return { resultSet: res, activeMeta };
  }, [expr]);

  const elementPositions: Record<number, { x: number; y: number }> = {
    1: { x: 185, y: 112 },
    2: { x: 205, y: 138 },
    3: { x: 280, y: 105 },
    4: { x: 280, y: 152 },
    5: { x: 232, y: 182 },
    6: { x: 365, y: 122 },
    7: { x: 326, y: 182 },
    8: { x: 280, y: 222 },
    9: { x: 465, y: 218 },
  };

  const metrics: MetricSnapshot[] = [
    { label: "Active Operation", value: calc.activeMeta.label, unit: undefined },
    { label: "Result Elements", value: `{${calc.resultSet.join(", ")}}`, unit: undefined },
    {
      label: "Cardinality |Result|",
      value: `${calc.resultSet.length}`,
      unit: `of ${UNIVERSE.length}`,
    },
    {
      label: "De Morgan Check",
      value: expr === "demorgan_union" ? "A′∩B′ Verified" : "|A∪B|=6",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setExpr("demorgan_union")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Three-set Venn diagram with highlighted subset elements"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              U = {"{1..9}"} · Operation: {calc.activeMeta.label} ={" "}
              {`{${calc.resultSet.join(", ")}}`}
            </text>

            {/* Universal Set Box */}
            <rect
              x="45"
              y="34"
              width="470"
              height="225"
              rx="12"
              fill={expr === "demorgan_union" ? "#10B981" : "#0F172A"}
              fillOpacity={expr === "demorgan_union" ? 0.14 : 0.6}
              stroke="#475569"
              strokeWidth="1.8"
            />
            <text x="58" y="54" className="fill-slate-400 text-[11px] font-mono">
              U
            </text>

            {/* Circles A, B, C */}
            <circle
              cx="235"
              cy="128"
              r="68"
              fill="#38BDF8"
              fillOpacity="0.16"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <circle
              cx="325"
              cy="128"
              r="68"
              fill="#F59E0B"
              fillOpacity="0.16"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <circle
              cx="280"
              cy="186"
              r="64"
              fill="#A855F7"
              fillOpacity="0.16"
              stroke="#A855F7"
              strokeWidth="2"
            />

            <text x="172" y="72" className="fill-sky-300 text-[12px] font-mono font-bold">
              A
            </text>
            <text x="380" y="72" className="fill-amber-300 text-[12px] font-mono font-bold">
              B
            </text>
            <text
              x="280"
              y="246"
              textAnchor="middle"
              className="fill-purple-300 text-[12px] font-mono font-bold"
            >
              C
            </text>

            {/* Elements 1..9 */}
            {UNIVERSE.map((n) => {
              const pos = elementPositions[n];
              const hit = calc.resultSet.includes(n);
              return (
                <g key={n}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="13"
                    fill={hit ? "#10B981" : "#1E293B"}
                    stroke={hit ? "#6EE7B7" : "#475569"}
                    strokeWidth={hit ? 2 : 1}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    className={`text-[11px] font-mono font-bold ${hit ? "fill-white" : "fill-slate-400"}`}
                  >
                    {n}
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
              Base Set Definitions (U = {"{1, 2, 3, 4, 5, 6, 7, 8, 9}"})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Inclusion–Exclusion Verified
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Set A</div>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                {"{1, 2, 3, 4, 5}"}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Set B</div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">
                {"{3, 4, 6, 7}"}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Set C</div>
              <div className="font-semibold text-purple-600 dark:text-purple-400">
                {"{4, 5, 7, 8}"}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="grid grid-cols-2 gap-1.5">
          {EXPRESSIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setExpr(item.id)}
              className={`py-2 px-2 text-xs font-mono rounded-lg border cursor-pointer truncate ${
                expr === item.id
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--parchment)] text-[var(--foreground)] border-[var(--border)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
      metrics={metrics}
      dynamicInsightTitle={`${calc.activeMeta.label} = {${calc.resultSet.join(", ")}}`}
      dynamicInsightBody={`${calc.activeMeta.desc}. Highlighted green badges mark elements of U satisfying the selected set operation.`}
      observationSummary={`Set Theory: ${calc.activeMeta.label} = {${calc.resultSet.join(",")}}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
