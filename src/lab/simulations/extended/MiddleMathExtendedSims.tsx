import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Decimal Place Value & 10x10 Hundredths Grid
export function DecimalsPlaceValueGridSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["decimals-place-value-grid"];
  const [hundredths, setHundredths] = useState(43);

  const decVal = hundredths / 100;
  const tenthsDigit = Math.floor(hundredths / 10);
  const hundredthsDigit = hundredths % 10;

  const metrics: MetricSnapshot[] = [
    { label: "Decimal Value", value: decVal.toFixed(2), unit: undefined },
    { label: "Tenths Place (0.1)", value: `${tenthsDigit}`, unit: `${tenthsDigit}/10` },
    {
      label: "Hundredths Place (0.01)",
      value: `${hundredthsDigit}`,
      unit: `${hundredthsDigit}/100`,
    },
    { label: "Percent / Fraction", value: `${hundredths}%`, unit: `${hundredths}/100` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setHundredths(43)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="10x10 decimal place value grid"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              10×10 Unit Square · {decVal.toFixed(2)} = {tenthsDigit} tenths + {hundredthsDigit}{" "}
              hundredths ({hundredths}%)
            </text>
            {Array.from({ length: 100 }).map((_, idx) => {
              const col = Math.floor(idx / 10);
              const row = idx % 10;
              const filled = idx < hundredths;
              const x = 185 + col * 21;
              const y = 44 + row * 21;
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width="18"
                  height="18"
                  rx="3"
                  fill={filled ? (col < tenthsDigit ? "#38BDF8" : "#10B981") : "#1E293B"}
                  stroke="#334155"
                />
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Blue columns = full tenths ({tenthsDigit} × 0.1); green squares = remaining hundredths (
          {hundredthsDigit} × 0.01).
        </div>
      }
      controls={
        <RangeControl
          label="Shaded Hundredths"
          valueDisplay={`${decVal.toFixed(2)} (${hundredths}/100)`}
          min={0}
          max={100}
          step={1}
          value={hundredths}
          onChange={setHundredths}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`${decVal.toFixed(2)} Expanded Place Value`}
      dynamicInsightBody={`${decVal.toFixed(2)} equals ${tenthsDigit}/10 + ${hundredthsDigit}/100 = ${hundredths}% of one unit whole.`}
      observationSummary={`Decimal=${decVal.toFixed(2)} (${tenthsDigit} tenths, ${hundredthsDigit} hundredths)`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Percentages, Discounts & Markup Bars
export function PercentageDiscountTaxBarsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["percentage-discount-tax-bars"];
  const [basePrice, setBasePrice] = useState(120);
  const [discountPct, setDiscountPct] = useState(25);
  const [taxPct, setTaxPct] = useState(15);

  const afterDiscount = basePrice * (1 - discountPct / 100);
  const finalPrice = afterDiscount * (1 + taxPct / 100);
  const netPctChange = ((finalPrice - basePrice) / basePrice) * 100;

  const metrics: MetricSnapshot[] = [
    { label: "Original Price", value: `$${basePrice.toFixed(0)}`, unit: "100%" },
    { label: `After −${discountPct}% Off`, value: `$${afterDiscount.toFixed(2)}`, unit: undefined },
    { label: `After +${taxPct}% Tax`, value: `$${finalPrice.toFixed(2)}`, unit: undefined },
    {
      label: "Net Change",
      value: `${netPctChange >= 0 ? "+" : ""}${netPctChange.toFixed(1)}%`,
      unit: undefined,
    },
  ];

  const scale = 380 / Math.max(150, basePrice * 1.3);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBasePrice(120);
        setDiscountPct(25);
        setTaxPct(15);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Percentage discount and tax stacked bar model"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Sequential Percentage Bars · ${basePrice} → −{discountPct}% ($
              {afterDiscount.toFixed(2)}) → +{taxPct}% (${finalPrice.toFixed(2)})
            </text>
            {[
              { label: "Original", val: basePrice, y: 68, color: "#64748B" },
              { label: `Sale (−${discountPct}%)`, val: afterDiscount, y: 128, color: "#38BDF8" },
              { label: `Final (+${taxPct}%)`, val: finalPrice, y: 188, color: "#10B981" },
            ].map((b) => (
              <g key={b.label}>
                <text x="26" y={b.y + 22} className="fill-slate-300 text-[11px] font-mono">
                  {b.label}
                </text>
                <rect x="145" y={b.y} width={b.val * scale} height="34" rx="6" fill={b.color} />
                <text
                  x={155 + b.val * scale}
                  y={b.y + 22}
                  className="fill-slate-100 text-[11px] font-mono font-semibold"
                >
                  ${b.val.toFixed(2)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Successive percentages multiply: (1 − {discountPct / 100}) × (1 + {taxPct / 100}) ={" "}
          {((1 - discountPct / 100) * (1 + taxPct / 100)).toFixed(4)}
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Original Tag Price"
            valueDisplay={`$${basePrice}`}
            min={40}
            max={200}
            step={10}
            value={basePrice}
            onChange={setBasePrice}
          />
          <RangeControl
            label="Discount Rate"
            valueDisplay={`${discountPct}%`}
            min={0}
            max={60}
            step={5}
            value={discountPct}
            onChange={setDiscountPct}
          />
          <RangeControl
            label="Sales Tax / Markup"
            valueDisplay={`${taxPct}%`}
            min={0}
            max={40}
            step={5}
            value={taxPct}
            onChange={setTaxPct}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Net ${netPctChange >= 0 ? "+" : ""}${netPctChange.toFixed(1)}% Overall`}
      dynamicInsightBody={`Because tax applies to the discounted $${afterDiscount.toFixed(2)} price rather than $${basePrice}, −25% followed by +25% yields 93.75%, not 100%.`}
      observationSummary={`Base=$${basePrice}, -${discountPct}%, +${taxPct}% -> $${finalPrice.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. PEMDAS / BODMAS Expression Evaluator
export function OrderOfOperationsPemdasSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["order-of-operations-pemdas"];
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [c, setC] = useState(2);
  const [grouped, setGrouped] = useState(false);

  const noParenVal = a + b * c ** 2;
  const groupedVal = (a + b) * c ** 2;
  const activeVal = grouped ? groupedVal : noParenVal;

  const metrics: MetricSnapshot[] = [
    {
      label: "Expression",
      value: grouped ? `(${a}+${b})×${c}²` : `${a}+${b}×${c}²`,
      unit: undefined,
    },
    { label: "Active Result", value: `${activeVal}`, unit: undefined },
    { label: "Without Brackets", value: `${noParenVal}`, unit: `${a} + ${b * c * c}` },
    { label: "With Brackets", value: `${groupedVal}`, unit: `${a + b} × ${c * c}` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(4);
        setB(3);
        setC(2);
        setGrouped(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="PEMDAS evaluation steps tree"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Order of Operations (PEMDAS / BODMAS) · Active Value = {activeVal}
            </text>
            <rect
              x="130"
              y="54"
              width="320"
              height="44"
              rx="10"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x="290"
              y="81"
              textAnchor="middle"
              className="fill-sky-200 text-[15px] font-mono font-bold"
            >
              Step 1 (Orders): {grouped ? `(${a} + ${b}) = ${a + b}` : `${c}² = ${c * c}`}
            </text>
            <rect
              x="130"
              y="122"
              width="320"
              height="44"
              rx="10"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="290"
              y="149"
              textAnchor="middle"
              className="fill-amber-200 text-[15px] font-mono font-bold"
            >
              Step 2:{" "}
              {grouped ? `${a + b} × ${c * c} = ${groupedVal}` : `${b} × ${c * c} = ${b * c * c}`}
            </text>
            <rect
              x="160"
              y="190"
              width="260"
              height="48"
              rx="10"
              fill="rgba(16,185,129,0.24)"
              stroke="#10B981"
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="219"
              textAnchor="middle"
              className="fill-emerald-300 text-[16px] font-mono font-bold"
            >
              Final Answer = {activeVal}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Brackets override normal precedence; without brackets, exponents and multiplication
          execute before addition.
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Parentheses Grouping"
            value={grouped ? "yes" : "no"}
            onChange={(v) => setGrouped(v === "yes")}
            options={[
              { id: "no", label: `${a} + ${b} × ${c}²` },
              { id: "yes", label: `(${a} + ${b}) × ${c}²` },
            ]}
          />
          <RangeControl
            label="a"
            valueDisplay={`${a}`}
            min={1}
            max={9}
            step={1}
            value={a}
            onChange={setA}
          />
          <RangeControl
            label="b"
            valueDisplay={`${b}`}
            min={1}
            max={9}
            step={1}
            value={b}
            onChange={setB}
          />
          <RangeControl
            label="c"
            valueDisplay={`${c}`}
            min={1}
            max={5}
            step={1}
            value={c}
            onChange={setC}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Brackets Shift Answer by ${groupedVal - noParenVal}`}
      dynamicInsightBody={`Grouping (${a} + ${b}) first turns ${noParenVal} into ${groupedVal} because ${a} gets multiplied by ${c}² = ${c * c} too.`}
      observationSummary={`${grouped ? `(${a}+${b})*${c}^2` : `${a}+${b}*${c}^2`} = ${activeVal}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Symmetry, Rotational Order & Tessellations
export function SymmetryRotationalTessellationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["symmetry-rotational-tessellation"];
  const [sides, setSides] = useState(6);

  const intAngle = ((sides - 2) * 180) / sides;
  const tessellates = 360 % intAngle === 0;
  const minTurnDeg = 360 / sides;

  const polyPts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      pts.push(`${(290 + 74 * Math.cos(a)).toFixed(1)},${(145 + 74 * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [sides]);

  const metrics: MetricSnapshot[] = [
    { label: "Polygon Sides (n)", value: `${sides}`, unit: "regular" },
    { label: "Symmetry Lines & Order", value: `${sides}`, unit: `${minTurnDeg.toFixed(1)}° turn` },
    { label: "Interior Angle", value: `${intAngle.toFixed(1)}°`, unit: undefined },
    {
      label: "Floor Tessellation",
      value: tessellates ? "TILES PERFECTLY" : "Leaves Gaps",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSides(6)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Regular polygon symmetry axes and tessellation test"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Regular {sides}-gon · Interior Angle = {intAngle.toFixed(1)}° ·{" "}
              {tessellates
                ? "Tessellates 360° Cleanly!"
                : `360° / ${intAngle.toFixed(0)}° ≠ Integer`}
            </text>
            <polygon
              points={polyPts}
              fill={tessellates ? "rgba(16,185,129,0.22)" : "rgba(56,189,248,0.2)"}
              stroke={tessellates ? "#10B981" : "#38BDF8"}
              strokeWidth="2.5"
            />
            {Array.from({ length: sides }).map((_, i) => {
              const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
              return (
                <line
                  key={i}
                  x1="290"
                  y1="145"
                  x2={290 + 82 * Math.cos(a)}
                  y2={145 + 82 * Math.sin(a)}
                  stroke="#F59E0B"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Regular polygons tile a flat floor iff 360° is divisible by their interior angle (n = 3,
          4, 6 only!).
        </div>
      }
      controls={
        <RangeControl
          label="Number of Sides (n)"
          valueDisplay={`${sides} sides`}
          min={3}
          max={10}
          step={1}
          value={sides}
          onChange={setSides}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        tessellates ? `n=${sides} Tessellates Without Gaps` : `n=${sides} Cannot Tile Alone`
      }
      dynamicInsightBody={`Each interior vertex measures ${intAngle.toFixed(1)}°; ${tessellates ? `${360 / intAngle} tiles meet around one point = 360°.` : `meeting corners fail to add cleanly to 360°.`}`}
      observationSummary={`${sides}-gon -> intAngle=${intAngle.toFixed(1)}°, tessellates=${tessellates}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Pie Charts & Bar Graphs
export function PieChartsBarHistogramsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["pie-charts-bar-histograms"];
  const [cats, setCats] = useState([12, 8, 15, 5]);
  const LABELS = ["Science", "Math", "Tech", "Art"];
  const COLORS = ["#38BDF8", "#10B981", "#F59E0B", "#A855F7"];
  const total = Math.max(
    1,
    cats.reduce((a, b) => a + b, 0),
  );

  const slices = useMemo(() => {
    let curAng = -Math.PI / 2;
    return cats.map((v, i) => {
      const frac = v / total;
      const deg = frac * 360;
      const start = curAng;
      const end = curAng + frac * Math.PI * 2;
      curAng = end;
      const x1 = 165 + 78 * Math.cos(start);
      const y1 = 148 + 78 * Math.sin(start);
      const x2 = 165 + 78 * Math.cos(end);
      const y2 = 148 + 78 * Math.sin(end);
      const large = deg > 180 ? 1 : 0;
      return {
        label: LABELS[i],
        val: v,
        deg,
        pct: frac * 100,
        color: COLORS[i],
        d: `M 165 148 L ${x1.toFixed(1)} ${y1.toFixed(1)} A 78 78 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`,
      };
    });
  }, [cats, total]);

  const metrics: MetricSnapshot[] = slices.map((s) => ({
    label: s.label,
    value: `${s.deg.toFixed(0)}°`,
    unit: `${s.pct.toFixed(0)}% (${s.val})`,
  }));

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setCats([12, 8, 15, 5])}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Live synchronized pie chart and bar chart"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Pie Sector Angles θ = (Part / {total}) × 360° vs. Bar Chart Heights
            </text>
            {slices.map((s) => (
              <path key={s.label} d={s.d} fill={s.color} stroke="#090F1D" strokeWidth="2" />
            ))}
            {slices.map((s, idx) => {
              const bx = 335 + idx * 54;
              const bh = (s.val / 25) * 140;
              return (
                <g key={s.label}>
                  <rect x={bx} y={222 - bh} width="34" height={bh} rx="4" fill={s.color} />
                  <text
                    x={bx + 17}
                    y={214 - bh}
                    textAnchor="middle"
                    className="fill-slate-200 text-[10px] font-mono"
                  >
                    {s.val}
                  </text>
                  <text
                    x={bx + 17}
                    y="242"
                    textAnchor="middle"
                    className="fill-slate-400 text-[9.5px] font-mono"
                  >
                    {s.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Total frequency N = {total} → Each 1 item adds {(360 / total).toFixed(1)}° to its pie
          slice.
        </div>
      }
      controls={
        <>
          {LABELS.map((lbl, idx) => (
            <RangeControl
              key={lbl}
              label={`${lbl} Count`}
              valueDisplay={`${cats[idx]}`}
              min={1}
              max={25}
              step={1}
              value={cats[idx]}
              onChange={(val) => setCats((prev) => prev.map((x, i) => (i === idx ? val : x)))}
            />
          ))}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`360° Pie Distributed Across ${total} Responses`}
      dynamicInsightBody="Each category's slice angle stays strictly proportional to its fraction of the total survey count."
      observationSummary={`Counts=${cats.join("/")} (Total=${total})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Triangle Angle Sum (180°) & Side Inequality
export function TriangleAnglesInequalitySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["triangle-angles-inequality"];
  const [a, setA] = useState(7);
  const [b, setB] = useState(8);
  const [c, setC] = useState(10);

  const valid = a + b > c && a + c > b && b + c > a;
  let angA = 0;
  let angB = 0;
  let angC = 0;
  if (valid) {
    angA =
      (Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180) / Math.PI;
    angB =
      (Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))) * 180) / Math.PI;
    angC = 180 - angA - angB;
  }

  const metrics: MetricSnapshot[] = [
    { label: "Triangle Valid?", value: valid ? "YES (a+b>c)" : "IMPOSSIBLE", unit: undefined },
    { label: "Angle A", value: valid ? `${angA.toFixed(1)}°` : "—", unit: undefined },
    { label: "Angle B", value: valid ? `${angB.toFixed(1)}°` : "—", unit: undefined },
    {
      label: "Angle C (Sum=180°)",
      value: valid ? `${angC.toFixed(1)}°` : "—",
      unit: valid ? "Sum 180°" : "Broken",
    },
  ];

  // Coordinates for triangle with base c along bottom
  const scale = 22;
  const x1 = 165;
  const y1 = 218;
  const x2 = x1 + c * scale;
  const radB = (angB * Math.PI) / 180;
  const x3 = x1 + a * scale * Math.cos(radB);
  const y3 = y1 - a * scale * Math.sin(radB);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setA(7);
        setB(8);
        setC(10);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Triangle inequality test with adjustable stick lengths"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Sides a={a}, b={b}, c={c} ·{" "}
              {valid ? `α+β+γ = 180.0°` : "Two shorter sides cannot reach across longest side!"}
            </text>
            {valid ? (
              <polygon
                points={`${x1},${y1} ${x2},${y1} ${x3.toFixed(1)},${y3.toFixed(1)}`}
                fill="rgba(16,185,129,0.22)"
                stroke="#10B981"
                strokeWidth="3"
              />
            ) : (
              <g>
                <line
                  x1="120"
                  y1="190"
                  x2={120 + c * 22}
                  y2="190"
                  stroke="#F43F5E"
                  strokeWidth="4"
                />
                <line
                  x1="120"
                  y1="158"
                  x2={120 + a * 22}
                  y2="158"
                  stroke="#38BDF8"
                  strokeWidth="4"
                />
                <line
                  x1={120 + c * 22 - b * 22}
                  y1="158"
                  x2={120 + c * 22}
                  y2="158"
                  stroke="#F59E0B"
                  strokeWidth="4"
                />
                <text
                  x="290"
                  y="130"
                  textAnchor="middle"
                  className="fill-rose-300 text-[12px] font-mono font-bold"
                >
                  Triangle Inequality Failed (Gap Remains!)
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Every triangle satisfies a + b &gt; c, b + c &gt; a, and a + c &gt; b, with interior
          angles summing strictly to 180°.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Side a"
            valueDisplay={`${a} cm`}
            min={2}
            max={14}
            step={1}
            value={a}
            onChange={setA}
          />
          <RangeControl
            label="Side b"
            valueDisplay={`${b} cm`}
            min={2}
            max={14}
            step={1}
            value={b}
            onChange={setB}
          />
          <RangeControl
            label="Base Side c"
            valueDisplay={`${c} cm`}
            min={2}
            max={14}
            step={1}
            value={c}
            onChange={setC}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={valid ? "Closed Triangle Formed (180°)" : "Sticks Too Short to Meet"}
      dynamicInsightBody={
        valid
          ? `Because all pairs sum above the third side, the polygon locks into a unique triangle.`
          : `Sum of two shorter sides does not exceed the longest side, so endpoints cannot close.`
      }
      observationSummary={`Sides ${a},${b},${c} -> ${valid ? `${angA.toFixed(0)}/${angB.toFixed(0)}/${angC.toFixed(0)} deg` : "Invalid"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Unit Rates & Double Number Lines
export function UnitRatesSpeedPricingSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["unit-rates-speed-pricing"];
  const [packACost, setPackACost] = useState(12);
  const [packAQty, setPackAQty] = useState(4);
  const [packBCost, setPackBCost] = useState(18);
  const [packBQty, setPackBQty] = useState(8);

  const unitA = packACost / packAQty;
  const unitB = packBCost / packBQty;
  const best = unitA < unitB ? "Pack A Cheaper" : unitB < unitA ? "Pack B Cheaper" : "Equal Value";

  const metrics: MetricSnapshot[] = [
    { label: "Pack A Unit Price", value: `$${unitA.toFixed(2)}`, unit: "/ item" },
    { label: "Pack B Unit Price", value: `$${unitB.toFixed(2)}`, unit: "/ item" },
    { label: "Best Buy Verdict", value: best, unit: undefined },
    { label: "Savings / Item", value: `$${Math.abs(unitA - unitB).toFixed(2)}`, unit: "saved" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPackACost(12);
        setPackAQty(4);
        setPackBCost(18);
        setPackBQty(8);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Double number line unit rate comparison"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Unit Rate Comparison · {best} (${Math.min(unitA, unitB).toFixed(2)}/unit)
            </text>
            <line x1="80" y1="104" x2="500" y2="104" stroke="#38BDF8" strokeWidth="3" />
            <circle cx="80" cy="104" r="5" fill="#38BDF8" />
            <circle cx="170" cy="104" r="6" fill="#10B981" />
            <text
              x="170"
              y="88"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              A: 1 = ${unitA.toFixed(2)}
            </text>
            <circle cx="440" cy="104" r="5" fill="#38BDF8" />
            <text x="440" y="88" textAnchor="middle" className="fill-sky-300 text-[11px] font-mono">
              A: {packAQty} = ${packACost}
            </text>

            <line x1="80" y1="194" x2="500" y2="194" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="80" cy="194" r="5" fill="#F59E0B" />
            <circle cx="170" cy="194" r="6" fill="#10B981" />
            <text
              x="170"
              y="178"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              B: 1 = ${unitB.toFixed(2)}
            </text>
            <circle cx="440" cy="194" r="5" fill="#F59E0B" />
            <text
              x="440"
              y="178"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono"
            >
              B: {packBQty} = ${packBCost}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Dividing total cost by quantity normalizes any pack size down to 1 single unit.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Pack A Total Cost"
            valueDisplay={`$${packACost}`}
            min={4}
            max={40}
            step={1}
            value={packACost}
            onChange={setPackACost}
          />
          <RangeControl
            label="Pack A Items"
            valueDisplay={`${packAQty}`}
            min={1}
            max={12}
            step={1}
            value={packAQty}
            onChange={setPackAQty}
          />
          <RangeControl
            label="Pack B Total Cost"
            valueDisplay={`$${packBCost}`}
            min={4}
            max={40}
            step={1}
            value={packBCost}
            onChange={setPackBCost}
          />
          <RangeControl
            label="Pack B Items"
            valueDisplay={`${packBQty}`}
            min={1}
            max={12}
            step={1}
            value={packBQty}
            onChange={setPackBQty}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={best}
      dynamicInsightBody={`Pack A costs $${unitA.toFixed(2)} per item while Pack B costs $${unitB.toFixed(2)} per item.`}
      observationSummary={`A=$${unitA.toFixed(2)} vs B=$${unitB.toFixed(2)} -> ${best}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
