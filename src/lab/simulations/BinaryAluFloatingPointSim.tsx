import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface BinaryAluFloatingPointSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function byteToBits(n: number): number[] {
  const out: number[] = [];
  for (let i = 7; i >= 0; i--) {
    out.push((n >> i) & 1);
  }
  return out;
}

function toSigned8(n: number): number {
  return n >= 128 ? n - 256 : n;
}

export function BinaryAluFloatingPointSim({ onSaveObservation }: BinaryAluFloatingPointSimProps) {
  const topic = TOPIC_MAP["binary-alu-floating-point"];
  const [regA, setRegA] = useState(42); // 0..255
  const [regB, setRegB] = useState(29);
  const [signedMode, setSignedMode] = useState(true);
  const [op, setOp] = useState<"add" | "sub">("add");

  const alu = useMemo(() => {
    const effectiveB = op === "add" ? regB : (~regB + 1) & 0xff;
    const rawSum = regA + effectiveB;
    const result8 = rawSum & 0xff;
    const carryOut = rawSum > 255 ? 1 : 0;

    // Ripple carry array from bit 0 (right) to bit 7 (left)
    const carries: number[] = new Array(9).fill(0);
    for (let i = 0; i < 8; i++) {
      const ba = (regA >> i) & 1;
      const bb = (effectiveB >> i) & 1;
      carries[i + 1] = ba + bb + carries[i] >= 2 ? 1 : 0;
    }

    const valA = signedMode ? toSigned8(regA) : regA;
    const valB = signedMode ? toSigned8(regB) : regB;
    const valR = signedMode ? toSigned8(result8) : result8;

    const overflow = signedMode
      ? carries[8] !== carries[7]
      : op === "add"
        ? carryOut === 1
        : regA < regB;

    return {
      bitsA: byteToBits(regA),
      bitsB: byteToBits(regB),
      bitsEffB: byteToBits(effectiveB),
      bitsR: byteToBits(result8),
      carriesReversed: carries.slice(1).reverse(),
      valA,
      valB,
      valR,
      result8,
      carryOut,
      overflow,
    };
  }, [op, regA, regB, signedMode]);

  const toggleBitA = (bitPosFromLeft: number) => {
    const mask = 1 << (7 - bitPosFromLeft);
    setRegA((v) => v ^ mask);
  };
  const toggleBitB = (bitPosFromLeft: number) => {
    const mask = 1 << (7 - bitPosFromLeft);
    setRegB((v) => v ^ mask);
  };

  const metrics: MetricSnapshot[] = [
    {
      label: "Register A",
      value: `${alu.valA}`,
      unit: `0x${regA.toString(16).toUpperCase().padStart(2, "0")}`,
    },
    {
      label: "Register B",
      value: `${alu.valB}`,
      unit: `0x${regB.toString(16).toUpperCase().padStart(2, "0")}`,
    },
    {
      label: "ALU Result",
      value: `${alu.valR}`,
      unit: `0x${alu.result8.toString(16).toUpperCase().padStart(2, "0")}`,
    },
    {
      label: "Overflow Flag (V)",
      value: alu.overflow ? "OVERFLOW" : "OK",
      unit: `C_out = ${alu.carryOut}`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRegA(42);
        setRegB(29);
        setSignedMode(true);
        setOp("add");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="8-bit ALU interactive bit registers and ripple carry adder"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              8-Bit ALU ·{" "}
              {signedMode ? "Signed Two's Complement (−128..+127)" : "Unsigned (0..255)"} · Click
              any bit cell to flip 0/1
            </text>

            {/* Bit weights header */}
            {[128, 64, 32, 16, 8, 4, 2, 1].map((w, idx) => (
              <text
                key={w}
                x={118 + idx * 48}
                y="48"
                textAnchor="middle"
                className="fill-slate-400 text-[9.5px] font-mono"
              >
                {signedMode && idx === 0 ? "−128" : `+${w}`}
              </text>
            ))}

            {/* Ripple Carry Row */}
            <text x="20" y="72" className="fill-amber-300 text-[10px] font-mono">
              Carry
            </text>
            {alu.carriesReversed.map((c, idx) => (
              <text
                key={idx}
                x={118 + idx * 48}
                y="72"
                textAnchor="middle"
                className={`text-[10px] font-mono ${c ? "fill-amber-300 font-bold" : "fill-slate-600"}`}
              >
                {c}
              </text>
            ))}

            {/* Register A */}
            <text x="20" y="106" className="fill-sky-300 text-[11px] font-mono font-semibold">
              Reg A
            </text>
            {alu.bitsA.map((b, idx) => (
              <g key={`a-${idx}`} className="cursor-pointer" onClick={() => toggleBitA(idx)}>
                <rect
                  x={98 + idx * 48}
                  y="84"
                  width="40"
                  height="32"
                  rx="6"
                  fill={b ? "rgba(56, 189, 248, 0.25)" : "#1E293B"}
                  stroke={b ? "#38BDF8" : "#475569"}
                  strokeWidth="1.5"
                />
                <text
                  x={118 + idx * 48}
                  y="105"
                  textAnchor="middle"
                  className="fill-slate-100 text-[13px] font-mono font-bold"
                >
                  {b}
                </text>
              </g>
            ))}
            <text x="510" y="105" className="fill-sky-300 text-[12px] font-mono font-semibold">
              = {alu.valA}
            </text>

            {/* Register B */}
            <text x="20" y="150" className="fill-violet-300 text-[11px] font-mono font-semibold">
              {op === "add" ? "+ Reg B" : "− Reg B"}
            </text>
            {alu.bitsB.map((b, idx) => (
              <g key={`b-${idx}`} className="cursor-pointer" onClick={() => toggleBitB(idx)}>
                <rect
                  x={98 + idx * 48}
                  y="128"
                  width="40"
                  height="32"
                  rx="6"
                  fill={b ? "rgba(167, 139, 250, 0.25)" : "#1E293B"}
                  stroke={b ? "#A78BFA" : "#475569"}
                  strokeWidth="1.5"
                />
                <text
                  x={118 + idx * 48}
                  y="149"
                  textAnchor="middle"
                  className="fill-slate-100 text-[13px] font-mono font-bold"
                >
                  {b}
                </text>
              </g>
            ))}
            <text x="510" y="149" className="fill-violet-300 text-[12px] font-mono font-semibold">
              = {alu.valB}
            </text>

            <line x1="94" y1="172" x2="554" y2="172" stroke="#64748B" strokeWidth="2" />

            {/* Result Register */}
            <text x="20" y="206" className="fill-emerald-300 text-[11px] font-mono font-semibold">
              Result
            </text>
            {alu.bitsR.map((b, idx) => (
              <g key={`r-${idx}`}>
                <rect
                  x={98 + idx * 48}
                  y="184"
                  width="40"
                  height="34"
                  rx="6"
                  fill={
                    alu.overflow
                      ? "rgba(244, 63, 94, 0.2)"
                      : b
                        ? "rgba(16, 185, 129, 0.25)"
                        : "#0F172A"
                  }
                  stroke={alu.overflow ? "#F43F5E" : "#10B981"}
                  strokeWidth="1.8"
                />
                <text
                  x={118 + idx * 48}
                  y="206"
                  textAnchor="middle"
                  className="fill-slate-100 text-[13px] font-mono font-bold"
                >
                  {b}
                </text>
              </g>
            ))}
            <text
              x="510"
              y="206"
              className={`text-[12px] font-mono font-semibold ${alu.overflow ? "fill-rose-400" : "fill-emerald-300"}`}
            >
              = {alu.valR}
            </text>

            <text x="20" y="254" className="fill-slate-400 text-[10px] font-mono">
              {op === "sub"
                ? `Subtraction uses Two's Complement adder: (~B + 1) = ${alu.bitsEffB.join("")} (added to A)`
                : `Full-adder ripple carry out C_out = ${alu.carryOut} · Overflow V = ${alu.overflow ? "1 (Range exceeded!)" : "0"}`}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Number System Summary (Binary · Hexadecimal · Decimal)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              {alu.valA} {op === "add" ? "+" : "−"} {alu.valB} = {alu.valR}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[var(--muted-foreground)]">Reg A Binary</div>
              <div className="font-semibold text-[var(--foreground)] mt-0.5">
                {alu.bitsA.join("")}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[var(--muted-foreground)]">Reg B Binary</div>
              <div className="font-semibold text-[var(--foreground)] mt-0.5">
                {alu.bitsB.join("")}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
              <div className="text-[var(--muted-foreground)]">Result Binary</div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {alu.bitsR.join("")}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Representation Mode
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {[
                { id: true, label: "Signed Two's Comp" },
                { id: false, label: "Unsigned (0..255)" },
              ].map((m) => (
                <button
                  key={String(m.id)}
                  type="button"
                  onClick={() => setSignedMode(m.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    signedMode === m.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">ALU Operation</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["add", "sub"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOp(o)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    op === o
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {o === "add" ? "ADD (A + B)" : "SUB (A − B)"}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Register A Byte Value</span>
              <span className="font-mono text-[var(--foreground)]">{alu.valA}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              step={1}
              value={regA}
              onChange={(e) => setRegA(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Register B Byte Value</span>
              <span className="font-mono text-[var(--foreground)]">{alu.valB}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              step={1}
              value={regB}
              onChange={(e) => setRegB(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        alu.overflow ? "Arithmetic Overflow Detected!" : "Hardware Adder & Two's Complement"
      }
      dynamicInsightBody={
        alu.overflow
          ? `The true result exceeds the 8-bit ${signedMode ? "−128..+127" : "0..255"} range, flipping the CPU overflow flag V.`
          : `Notice how clicking the top sign bit (+/−128) in Two's Complement flips sign cleanly, and subtraction simply inverts B and adds 1.`
      }
      observationSummary={`${signedMode ? "Signed" : "Unsigned"} ${alu.valA} ${op === "add" ? "+" : "-"} ${alu.valB} = ${alu.valR} (V=${alu.overflow ? 1 : 0})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
