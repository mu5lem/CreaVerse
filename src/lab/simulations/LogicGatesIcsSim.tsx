import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface LogicGatesIcsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type GateType = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR";

const GATE_META: Record<
  GateType,
  { expr: string; ic: string; desc: string; fn: (a: number, b: number) => number }
> = {
  AND: {
    expr: "Y = A · B",
    ic: "74HC08 Quad 2-In AND",
    desc: "Output HIGH (1) only when both inputs A and B are HIGH.",
    fn: (a, b) => a & b,
  },
  OR: {
    expr: "Y = A + B",
    ic: "74HC32 Quad 2-In OR",
    desc: "Output HIGH (1) when at least one input is HIGH.",
    fn: (a, b) => a | b,
  },
  NOT: {
    expr: "Y = Ā",
    ic: "74HC04 Hex Inverter",
    desc: "Inverts single input A (1 becomes 0, 0 becomes 1).",
    fn: (a) => (a === 1 ? 0 : 1),
  },
  NAND: {
    expr: "Y = (A · B)′",
    ic: "74HC00 Universal NAND",
    desc: "Universal gate: output LOW (0) only when both inputs are HIGH.",
    fn: (a, b) => ((a & b) === 1 ? 0 : 1),
  },
  NOR: {
    expr: "Y = (A + B)′",
    ic: "74HC02 Universal NOR",
    desc: "Universal gate: output HIGH (1) only when both inputs are LOW.",
    fn: (a, b) => ((a | b) === 1 ? 0 : 1),
  },
  XOR: {
    expr: "Y = A ⊕ B",
    ic: "74HC86 Quad 2-In XOR",
    desc: "Exclusive OR: output HIGH (1) when inputs differ.",
    fn: (a, b) => a ^ b,
  },
};

export function LogicGatesIcsSim({ onSaveObservation }: LogicGatesIcsSimProps) {
  const topic = TOPIC_MAP["logic-gates-ics"];
  const [gate, setGate] = useState<GateType>("AND");
  const [inputA, setInputA] = useState<0 | 1>(1);
  const [inputB, setInputB] = useState<0 | 1>(0);

  const meta = GATE_META[gate];
  const outputY = meta.fn(inputA, inputB);

  const truthRows = useMemo(() => {
    if (gate === "NOT") {
      return [0, 1].map((a) => ({
        a,
        b: null as number | null,
        y: meta.fn(a, 0),
        active: a === inputA,
      }));
    }
    return [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ].map(([a, b]) => ({ a, b, y: meta.fn(a, b), active: a === inputA && b === inputB }));
  }, [gate, inputA, inputB, meta]);

  const metrics: MetricSnapshot[] = [
    { label: "Active Gate", value: gate, unit: undefined },
    { label: "Input A", value: `${inputA}`, unit: inputA ? "HIGH (5V)" : "LOW (0V)" },
    {
      label: "Input B",
      value: gate === "NOT" ? "N/A" : `${inputB}`,
      unit: gate === "NOT" ? "" : inputB ? "HIGH (5V)" : "LOW (0V)",
    },
    { label: "Output Y", value: `${outputY}`, unit: outputY ? "LED ON" : "LED OFF" },
  ];

  const aColor = inputA ? "#38BDF8" : "#475569";
  const bColor = inputB ? "#38BDF8" : "#475569";
  const yColor = outputY ? "#10B981" : "#475569";

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setGate("AND");
        setInputA(1);
        setInputB(0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Digital logic gate interactive bench"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              ICS Digital Logic Trainer · {meta.ic} · {meta.expr}
            </text>

            {/* Input Toggle Switches (Clickable inside SVG as well) */}
            <g className="cursor-pointer" onClick={() => setInputA((v) => (v ? 0 : 1))}>
              <rect
                x="44"
                y={gate === "NOT" ? 118 : 82}
                width="72"
                height="36"
                rx="8"
                fill={inputA ? "rgba(56, 189, 248, 0.2)" : "#1E293B"}
                stroke={aColor}
                strokeWidth="2"
              />
              <text
                x="80"
                y={gate === "NOT" ? 140 : 104}
                textAnchor="middle"
                className="fill-slate-100 text-[12px] font-mono font-semibold"
              >
                A = {inputA}
              </text>
            </g>

            {gate !== "NOT" && (
              <g className="cursor-pointer" onClick={() => setInputB((v) => (v ? 0 : 1))}>
                <rect
                  x="44"
                  y="158"
                  width="72"
                  height="36"
                  rx="8"
                  fill={inputB ? "rgba(56, 189, 248, 0.2)" : "#1E293B"}
                  stroke={bColor}
                  strokeWidth="2"
                />
                <text
                  x="80"
                  y="180"
                  textAnchor="middle"
                  className="fill-slate-100 text-[12px] font-mono font-semibold"
                >
                  B = {inputB}
                </text>
              </g>
            )}

            {/* Input Wires */}
            {gate === "NOT" ? (
              <line x1="116" y1="136" x2="215" y2="136" stroke={aColor} strokeWidth="3.5" />
            ) : (
              <>
                <path
                  d="M 116 100 L 185 100 L 185 118 L 222 118"
                  fill="none"
                  stroke={aColor}
                  strokeWidth="3.5"
                />
                <path
                  d="M 116 176 L 185 176 L 185 154 L 222 154"
                  fill="none"
                  stroke={bColor}
                  strokeWidth="3.5"
                />
              </>
            )}

            {/* IEEE Standard Logic Gate Symbol */}
            <g transform="translate(215, 86)">
              {(gate === "AND" || gate === "NAND") && (
                <path
                  d="M 5 10 L 65 10 A 40 40 0 0 1 65 90 L 5 90 Z"
                  fill="#0F172A"
                  stroke="#E2E8F0"
                  strokeWidth="2.5"
                />
              )}
              {(gate === "OR" || gate === "NOR") && (
                <path
                  d="M 5 10 Q 32 50 5 90 L 52 90 Q 92 90 110 50 Q 92 10 52 10 Z"
                  fill="#0F172A"
                  stroke="#E2E8F0"
                  strokeWidth="2.5"
                />
              )}
              {gate === "XOR" && (
                <>
                  <path d="M -6 10 Q 21 50 -6 90" fill="none" stroke="#E2E8F0" strokeWidth="2.5" />
                  <path
                    d="M 8 10 Q 35 50 8 90 L 55 90 Q 94 90 112 50 Q 94 10 55 10 Z"
                    fill="#0F172A"
                    stroke="#E2E8F0"
                    strokeWidth="2.5"
                  />
                </>
              )}
              {gate === "NOT" && (
                <polygon
                  points="5,15 5,85 88,50"
                  fill="#0F172A"
                  stroke="#E2E8F0"
                  strokeWidth="2.5"
                />
              )}
              {(gate === "NAND" || gate === "NOR" || gate === "NOT") && (
                <circle
                  cx={gate === "NOT" ? 96 : 114}
                  cy="50"
                  r="7"
                  fill="#0F172A"
                  stroke="#E2E8F0"
                  strokeWidth="2.5"
                />
              )}
              <text
                x="54"
                y="54"
                textAnchor="middle"
                className="fill-amber-300 text-[12px] font-mono font-semibold"
              >
                {gate}
              </text>
            </g>

            {/* Output Wire & LED Indicator */}
            <line
              x1={gate === "NAND" || gate === "NOR" || gate === "NOT" ? 336 : 326}
              y1="136"
              x2="418"
              y2="136"
              stroke={yColor}
              strokeWidth="4"
            />
            <circle
              cx="458"
              cy="136"
              r="28"
              fill={outputY ? "rgba(16, 185, 129, 0.28)" : "#0F172A"}
              stroke={yColor}
              strokeWidth="2.5"
            />
            <circle cx="458" cy="136" r="14" fill={outputY ? "#10B981" : "#334155"} />
            <text
              x="458"
              y="182"
              textAnchor="middle"
              className={`text-[12px] font-mono font-semibold ${outputY ? "fill-emerald-300" : "fill-slate-400"}`}
            >
              Y = {outputY} ({outputY ? "ON" : "OFF"})
            </text>

            {/* Voltage Rail Bar */}
            <text x="44" y="248" className="fill-slate-400 text-[10px] font-mono">
              Tip: Click input blocks A/B directly or use the switches on the right bench.
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Live Truth Table ({gate} Gate · {meta.expr})
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Active Row Highlighted
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-center border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="bg-[var(--parchment)] text-[var(--muted-foreground)] border-b border-[var(--border)]">
                  <th className="py-1.5 px-3">Input A</th>
                  {gate !== "NOT" && <th className="py-1.5 px-3">Input B</th>}
                  <th className="py-1.5 px-3">Output Y</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {truthRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className={
                      row.active
                        ? "bg-emerald-500/15 font-semibold text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)]"
                    }
                  >
                    <td className="py-1.5 px-3">{row.a}</td>
                    {gate !== "NOT" && <td className="py-1.5 px-3">{row.b}</td>}
                    <td
                      className={`py-1.5 px-3 ${row.y ? "text-emerald-600 dark:text-emerald-400" : ""}`}
                    >
                      {row.y}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              IC Logic Gate Family
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["AND", "OR", "NOT", "NAND", "NOR", "XOR"] as GateType[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGate(g)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                    gate === g
                      ? "bg-[var(--card)] border-[var(--ember)] text-[var(--foreground)] shadow-xs"
                      : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setInputA((v) => (v ? 0 : 1))}
              className={`py-2 px-3 rounded-xl border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                inputA
                  ? "bg-sky-500/15 border-sky-500/50 text-sky-700 dark:text-sky-300"
                  : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
              }`}
            >
              Toggle A: {inputA}
            </button>

            <button
              type="button"
              disabled={gate === "NOT"}
              onClick={() => setInputB((v) => (v ? 0 : 1))}
              className={`py-2 px-3 rounded-xl border text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                inputB && gate !== "NOT"
                  ? "bg-sky-500/15 border-sky-500/50 text-sky-700 dark:text-sky-300"
                  : "bg-[var(--parchment)] border-[var(--border)] text-[var(--muted-foreground)]"
              }`}
            >
              Toggle B: {gate === "NOT" ? "—" : inputB}
            </button>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${gate} Gate Behavior (${meta.expr})`}
      dynamicInsightBody={meta.desc}
      observationSummary={`${gate} Gate: A=${inputA}${gate !== "NOT" ? `, B=${inputB}` : ""} -> Y=${outputY}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
