import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Trigonometric Wave Graphs, Amplitude & Phase
export function TrigonometricGraphsPhaseSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["trigonometric-graphs-phase"];
  const [amp, setAmp] = useState(2);
  const [freqB, setFreqB] = useState(1.5);
  const [phaseC, setPhaseC] = useState(0);
  const [shiftD, setShiftD] = useState(0);

  const periodRad = (2 * Math.PI) / freqB;
  const points = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const x = (i / 180) * (4 * Math.PI);
      const y = amp * Math.sin(freqB * x + phaseC) + shiftD;
      const sx = 40 + (x / (4 * Math.PI)) * 500;
      const sy = 140 - y * 24;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [amp, freqB, phaseC, shiftD]);

  const metrics: MetricSnapshot[] = [
    { label: "Amplitude |a|", value: `${amp.toFixed(1)}`, unit: "units" },
    { label: "Period (2π / b)", value: `${periodRad.toFixed(2)}`, unit: "rad" },
    { label: "Phase Shift (−c/b)", value: `${(-phaseC / freqB).toFixed(2)}`, unit: "rad" },
    {
      label: "Range",
      value: `[${(shiftD - amp).toFixed(1)}, ${(shiftD + amp).toFixed(1)}]`,
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAmp(2);
        setFreqB(1.5);
        setPhaseC(0);
        setShiftD(0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Transformed sine wave graph"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              y = {amp.toFixed(1)}·sin({freqB.toFixed(1)}x {phaseC >= 0 ? "+" : "−"}{" "}
              {Math.abs(phaseC).toFixed(1)}) {shiftD >= 0 ? "+" : "−"} {Math.abs(shiftD).toFixed(1)}
            </text>
            <line x1="40" y1="140" x2="540" y2="140" stroke="#475569" strokeWidth="1.2" />
            <line
              x1="40"
              y1="140"
              x2="540"
              y2="140"
              stroke="#38BDF8"
              strokeWidth="1"
              strokeDasharray="4 4"
              transform={`translate(0 ${-shiftD * 24})`}
            />
            <polyline fill="none" stroke="#F59E0B" strokeWidth="3" points={points} />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Midline: y = {shiftD.toFixed(1)}</span>
          <span>
            Maximum = {(shiftD + amp).toFixed(1)} · Minimum = {(shiftD - amp).toFixed(1)}
          </span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Amplitude (a)"
            valueDisplay={amp.toFixed(1)}
            min={0.5}
            max={3.5}
            step={0.5}
            value={amp}
            onChange={setAmp}
          />
          <RangeControl
            label="Frequency (b)"
            valueDisplay={freqB.toFixed(1)}
            min={0.5}
            max={4}
            step={0.5}
            value={freqB}
            onChange={setFreqB}
          />
          <RangeControl
            label="Phase (c)"
            valueDisplay={`${phaseC.toFixed(1)} rad`}
            min={-3.1}
            max={3.1}
            step={0.3}
            value={phaseC}
            onChange={setPhaseC}
          />
          <RangeControl
            label="Vertical Shift (d)"
            valueDisplay={shiftD.toFixed(1)}
            min={-2}
            max={2}
            step={0.5}
            value={shiftD}
            onChange={setShiftD}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Reading Any Sinusoid Visually"
      dynamicInsightBody={`Increasing frequency b to ${freqB.toFixed(1)} compresses each cycle to ${periodRad.toFixed(2)} rad, while amplitude ${amp.toFixed(1)} scales peak height around midline y = ${shiftD.toFixed(1)}.`}
      observationSummary={`y=${amp}sin(${freqB}x+${phaseC})+${shiftD} -> Period=${periodRad.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Coordinate Geometry: Distance, Midpoint & Circle Equations
export function CoordinateMidpointsCirclesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["coordinate-midpoints-circles"];
  const [x1, setX1] = useState(-3);
  const [y1, setY1] = useState(-1);
  const [x2, setX2] = useState(5);
  const [y2, setY2] = useState(3);

  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const radius = dist / 2;
  const toSx = (x: number) => 290 + x * 24;
  const toSy = (y: number) => 140 - y * 24;

  const metrics: MetricSnapshot[] = [
    { label: "Midpoint (h, k)", value: `(${mx.toFixed(1)}, ${my.toFixed(1)})`, unit: undefined },
    { label: "Diameter AB", value: dist.toFixed(2), unit: "units" },
    { label: "Radius r", value: radius.toFixed(2), unit: "units" },
    {
      label: "Slope m_AB",
      value: x2 === x1 ? "∞" : ((y2 - y1) / (x2 - x1)).toFixed(2),
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setX1(-3);
        setY1(-1);
        setX2(5);
        setY2(3);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Circle defined by endpoints of diameter AB"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Circle Equation: (x − {mx.toFixed(1)})² + (y − {my.toFixed(1)})² ={" "}
              {(radius * radius).toFixed(2)}
            </text>
            <line x1="60" y1="140" x2="520" y2="140" stroke="#334155" strokeWidth="1" />
            <line x1="290" y1="36" x2="290" y2="256" stroke="#334155" strokeWidth="1" />
            <circle
              cx={toSx(mx)}
              cy={toSy(my)}
              r={radius * 24}
              fill="rgba(56,189,248,0.12)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            <line
              x1={toSx(x1)}
              y1={toSy(y1)}
              x2={toSx(x2)}
              y2={toSy(y2)}
              stroke="#F59E0B"
              strokeWidth="2.2"
            />
            <circle cx={toSx(x1)} cy={toSy(y1)} r="6" fill="#10B981" />
            <circle cx={toSx(x2)} cy={toSy(y2)} r="6" fill="#10B981" />
            <circle cx={toSx(mx)} cy={toSy(my)} r="5" fill="#F43F5E" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Midpoint = (({x1}+{x2})/2, ({y1}+{y2})/2) = ({mx.toFixed(1)}, {my.toFixed(1)})
          </span>
          <span>Radius² = {(radius * radius).toFixed(2)}</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="A x₁"
            valueDisplay={`${x1}`}
            min={-6}
            max={6}
            step={1}
            value={x1}
            onChange={setX1}
          />
          <RangeControl
            label="A y₁"
            valueDisplay={`${y1}`}
            min={-4}
            max={4}
            step={1}
            value={y1}
            onChange={setY1}
          />
          <RangeControl
            label="B x₂"
            valueDisplay={`${x2}`}
            min={-6}
            max={6}
            step={1}
            value={x2}
            onChange={setX2}
          />
          <RangeControl
            label="B y₂"
            valueDisplay={`${y2}`}
            min={-4}
            max={4}
            step={1}
            value={y2}
            onChange={setY2}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Diameter Endpoints Lock Center & Radius Together"
      dynamicInsightBody={`Averaging A(${x1}, ${y1}) and B(${x2}, ${y2}) places center C at (${mx.toFixed(1)}, ${my.toFixed(1)}), while half the segment length fixes r = ${radius.toFixed(2)}.`}
      observationSummary={`A(${x1},${y1}), B(${x2},${y2}) -> Center(${mx},${my}), r=${radius.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Rational Functions & Vertical/Horizontal Asymptotes
export function RationalFunctionsAsymptotesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["rational-functions-asymptotes"];
  const [aScale, setAScale] = useState(2);
  const [hAsym, setHAsym] = useState(1);
  const [kShift, setKShift] = useState(1);

  const buildBranch = (xMin: number, xMax: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const x = xMin + (i / 70) * (xMax - xMin);
      const denom = x - hAsym;
      if (Math.abs(denom) < 0.14) continue;
      const y = aScale / denom + kShift;
      if (Math.abs(y) > 7) continue;
      pts.push(`${(290 + x * 36).toFixed(1)},${(140 - y * 22).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const metrics: MetricSnapshot[] = [
    { label: "Vertical Asymptote", value: `x = ${hAsym}`, unit: "denominator = 0" },
    { label: "Horizontal Asymptote", value: `y = ${kShift}`, unit: "as x → ±∞" },
    {
      label: "y-Intercept (x=0)",
      value: hAsym === 0 ? "None" : (aScale / -hAsym + kShift).toFixed(2),
      unit: undefined,
    },
    { label: "Domain Excluded", value: `x ≠ ${hAsym}`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAScale(2);
        setHAsym(1);
        setKShift(1);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Rational hyperbola with vertical and horizontal asymptotes"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              y = {aScale} / (x {hAsym >= 0 ? "−" : "+"} {Math.abs(hAsym)}){" "}
              {kShift >= 0 ? "+" : "−"} {Math.abs(kShift)}
            </text>
            <line
              x1={290 + hAsym * 36}
              y1="36"
              x2={290 + hAsym * 36}
              y2="256"
              stroke="#F43F5E"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            <line
              x1="40"
              y1={140 - kShift * 22}
              x2="540"
              y2={140 - kShift * 22}
              stroke="#10B981"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={buildBranch(-7, hAsym - 0.18)}
            />
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={buildBranch(hAsym + 0.18, 7)}
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Red dashed line: x = {hAsym} (division by zero pole)</span>
          <span>Green dashed line: y = {kShift} (end behavior limit)</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Stretch (a)"
            valueDisplay={`${aScale}`}
            min={-4}
            max={4}
            step={1}
            value={aScale}
            onChange={setAScale}
          />
          <RangeControl
            label="Vertical Asymptote (h)"
            valueDisplay={`x = ${hAsym}`}
            min={-3}
            max={3}
            step={1}
            value={hAsym}
            onChange={setHAsym}
          />
          <RangeControl
            label="Horizontal Asymptote (k)"
            valueDisplay={`y = ${kShift}`}
            min={-3}
            max={3}
            step={1}
            value={kShift}
            onChange={setKShift}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Hyperbola Branches Hug Two Perpendicular Guides"
      dynamicInsightBody={`Near x = ${hAsym}, the denominator shrinks toward zero and shoots y toward ±∞; for huge |x|, a/(x−h) fades away leaving y → ${kShift}.`}
      observationSummary={`y=${aScale}/(x-${hAsym})+${kShift} -> VA x=${hAsym}, HA y=${kShift}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Cumulative Frequency Ogives & Box-and-Whisker Plots
export function CumulativeFrequencyBoxplotsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["cumulative-frequency-boxplots"];
  const [spread, setSpread] = useState(14);
  const [center, setCenter] = useState(64);

  const min = Math.max(10, center - spread * 2);
  const q1 = center - Math.round(spread * 0.75);
  const median = center;
  const q3 = center + Math.round(spread * 0.85);
  const max = Math.min(100, center + spread * 2);
  const iqr = q3 - q1;

  const toX = (v: number) => 52 + (v / 100) * 476;

  const metrics: MetricSnapshot[] = [
    { label: "Median (Q₂)", value: `${median}`, unit: "50th %ile" },
    { label: "Quartiles (Q₁, Q₃)", value: `${q1}, ${q3}`, unit: "25th / 75th" },
    { label: "IQR (Q₃ − Q₁)", value: `${iqr}`, unit: "middle 50%" },
    { label: "Total Range", value: `${max - min}`, unit: `[${min}, ${max}]` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSpread(14);
        setCenter(64);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Box and whisker five-number summary plot"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              5-Number Summary · Min={min} · Q₁={q1} · Median={median} · Q₃={q3} · Max={max} · IQR=
              {iqr}
            </text>
            {/* Axis */}
            <line x1="52" y1="210" x2="528" y2="210" stroke="#475569" strokeWidth="1.5" />
            {[0, 20, 40, 60, 80, 100].map((v) => (
              <text
                key={v}
                x={toX(v)}
                y="232"
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {v}
              </text>
            ))}
            {/* Whiskers */}
            <line x1={toX(min)} y1="130" x2={toX(q1)} y2="130" stroke="#94A3B8" strokeWidth="2.5" />
            <line x1={toX(q3)} y1="130" x2={toX(max)} y2="130" stroke="#94A3B8" strokeWidth="2.5" />
            <line
              x1={toX(min)}
              y1="112"
              x2={toX(min)}
              y2="148"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <line
              x1={toX(max)}
              y1="112"
              x2={toX(max)}
              y2="148"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {/* IQR Box */}
            <rect
              x={toX(q1)}
              y="98"
              width={toX(q3) - toX(q1)}
              height="64"
              rx="4"
              fill="rgba(56,189,248,0.22)"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <line
              x1={toX(median)}
              y1="98"
              x2={toX(median)}
              y2="162"
              stroke="#F59E0B"
              strokeWidth="3.5"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>IQR contains the central 50% of observations, ignoring extreme outliers</span>
          <span>1.5 × IQR Fence = {(iqr * 1.5).toFixed(1)}</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Median Score (Q₂)"
            valueDisplay={`${center}`}
            min={30}
            max={80}
            step={2}
            value={center}
            onChange={setCenter}
          />
          <RangeControl
            label="Distribution Spread"
            valueDisplay={`${spread}`}
            min={6}
            max={24}
            step={2}
            value={spread}
            onChange={setSpread}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why IQR Beats Total Range for Real Exam Data"
      dynamicInsightBody={`Even if top and bottom tails stretch wide, the middle box [${q1}, ${q3}] captures the typical central 50% spread (IQR = ${iqr}).`}
      observationSummary={`Median=${median}, Q1=${q1}, Q3=${q3} -> IQR=${iqr}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. 2×2 Matrices, Determinants & Cramer's Rule
export function Matrices2x2CramerMatricSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["matrices-2x2-cramer-matric"];
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(4);

  const det = a * d - b * c;
  const xSol = det === 0 ? null : (12 * d - b * 14) / det;
  const ySol = det === 0 ? null : (a * 14 - 12 * c) / det;

  const metrics: MetricSnapshot[] = [
    { label: "Determinant |A|", value: `${det}`, unit: "ad − bc" },
    {
      label: "Invertible?",
      value: det !== 0 ? "YES (Non-Singular)" : "NO (Singular)",
      unit: undefined,
    },
    {
      label: "Solution x (RHS 12,14)",
      value: xSol !== null ? xSol.toFixed(2) : "Undefined",
      unit: undefined,
    },
    { label: "Solution y", value: ySol !== null ? ySol.toFixed(2) : "Undefined", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(3);
        setB(2);
        setC(1);
        setD(4);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2x2 matrix determinant area and Cramer rule"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              [{a} {b} ; {c} {d}] · det(A) = ({a})({d}) − ({b})({c}) = {det}
            </text>
            <polygon
              points={`150,210 ${150 + a * 26},${210 - c * 22} ${150 + (a + b) * 26},${210 - (c + d) * 22} ${150 + b * 26},${210 - d * 22}`}
              fill={det === 0 ? "rgba(244,63,94,0.25)" : "rgba(56,189,248,0.25)"}
              stroke={det === 0 ? "#F43F5E" : "#38BDF8"}
              strokeWidth="2.5"
            />
            <text
              x="415"
              y="130"
              textAnchor="middle"
              className="fill-amber-300 text-[14px] font-mono font-bold"
            >
              Area = |det| = {Math.abs(det)}
            </text>
            <text
              x="415"
              y="160"
              textAnchor="middle"
              className="fill-emerald-300 text-[12px] font-mono"
            >
              {xSol !== null && ySol !== null
                ? `x = ${xSol.toFixed(2)}, y = ${ySol.toFixed(2)}`
                : "Parallel/Collinear → Singular"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>A⁻¹ = (1 / det) × [d, −b ; −c, a]</span>
          <span>Zero determinant collapses 2D parallelogram area onto a line</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="a₁₁ (a)"
            valueDisplay={`${a}`}
            min={-4}
            max={6}
            step={1}
            value={a}
            onChange={setA}
          />
          <RangeControl
            label="a₁₂ (b)"
            valueDisplay={`${b}`}
            min={-4}
            max={6}
            step={1}
            value={b}
            onChange={setB}
          />
          <RangeControl
            label="a₂₁ (c)"
            valueDisplay={`${c}`}
            min={-4}
            max={6}
            step={1}
            value={c}
            onChange={setC}
          />
          <RangeControl
            label="a₂₂ (d)"
            valueDisplay={`${d}`}
            min={-4}
            max={6}
            step={1}
            value={d}
            onChange={setD}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        det === 0
          ? "Singular Matrix — Inverse Does Not Exist"
          : `Unique Solution (${xSol?.toFixed(2)}, ${ySol?.toFixed(2)})`
      }
      dynamicInsightBody={
        det === 0
          ? "Because ad − bc = 0, dividing by det(A) is impossible and the linear system has either zero or infinitely many solutions."
          : `Determinant ${det} represents the oriented area scaling factor of the matrix transformation, giving a unique inverse A⁻¹.`
      }
      observationSummary={`[${a},${b};${c},${d}] -> det=${det}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Similar Triangles, Indirect Heights & Thales Ratio
export function SimilarTrianglesTrussHeightsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["similar-triangles-truss-heights"];
  const [personShadowM, setPersonShadowM] = useState(2.4);
  const [treeShadowM, setTreeShadowM] = useState(12.0);
  const personHeightM = 1.8;

  const scaleK = treeShadowM / personShadowM;
  const treeHeightM = personHeightM * scaleK;

  const metrics: MetricSnapshot[] = [
    {
      label: "Person Height : Shadow",
      value: `${personHeightM} : ${personShadowM.toFixed(1)}`,
      unit: "m",
    },
    { label: "Scale Factor (k)", value: `${scaleK.toFixed(2)}×`, unit: "AA Similarity" },
    { label: "Tree Shadow Length", value: `${treeShadowM.toFixed(1)}`, unit: "m" },
    { label: "Calculated Tree Height", value: `${treeHeightM.toFixed(2)}`, unit: "m" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPersonShadowM(2.4);
        setTreeShadowM(12.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Similar triangles measuring tree height via shadow"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              H_tree / {treeShadowM.toFixed(1)} m = {personHeightM} m / {personShadowM.toFixed(1)} m
              → H_tree = {treeHeightM.toFixed(2)} m
            </text>
            <line x1="36" y1="232" x2="544" y2="232" stroke="#475569" strokeWidth="2.5" />
            {/* Small Person Triangle */}
            <polygon
              points={`72,232 72,188 ${72 + personShadowM * 22},232`}
              fill="rgba(56,189,248,0.22)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            {/* Large Tree Triangle */}
            <polygon
              points={`270,232 270,${Math.max(52, 232 - treeHeightM * 14)} ${270 + Math.min(240, treeShadowM * 11)},232`}
              fill="rgba(16,185,129,0.22)"
              stroke="#10B981"
              strokeWidth="2.2"
            />
            <text
              x="108"
              y="254"
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              Person (1.8 m)
            </text>
            <text
              x="360"
              y="254"
              textAnchor="middle"
              className="fill-emerald-300 text-[10.5px] font-mono"
            >
              Tree ({treeHeightM.toFixed(2)} m)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Parallel Sun rays create equal elevation angles → AA Similarity</span>
          <span>Ratio = {(treeHeightM / treeShadowM).toFixed(2)}</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Tree Shadow Length"
            valueDisplay={`${treeShadowM.toFixed(1)} m`}
            min={4}
            max={24}
            step={0.5}
            value={treeShadowM}
            onChange={setTreeShadowM}
          />
          <RangeControl
            label="Person Shadow Length"
            valueDisplay={`${personShadowM.toFixed(1)} m`}
            min={1.0}
            max={5.0}
            step={0.2}
            value={personShadowM}
            onChange={setPersonShadowM}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Measuring Tall Buildings Without Climbing"
      dynamicInsightBody={`Because parallel solar rays make both right triangles share identical shadow angles, multiplying your 1.8 m height by shadow ratio ${scaleK.toFixed(2)}× gives tree height ${treeHeightM.toFixed(2)} m.`}
      observationSummary={`PersonShadow=${personShadowM}m, TreeShadow=${treeShadowM}m -> H=${treeHeightM.toFixed(2)}m`}
      onSaveObservation={onSaveObservation}
    />
  );
}
