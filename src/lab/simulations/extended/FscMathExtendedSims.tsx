import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Multivariable Contour Lines & Gradient Vector ∇f
export function PartialDerivativesGradientsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["partial-derivatives-gradients"];
  const [px, setPx] = useState(1.5);
  const [py, setPy] = useState(1.0);

  // f(x, y) = x^2 + 2 y^2
  const fVal = px * px + 2 * py * py;
  const fx = 2 * px;
  const fy = 4 * py;
  const gradMag = Math.hypot(fx, fy);

  const metrics: MetricSnapshot[] = [
    { label: "Probe Point (x, y)", value: `(${px.toFixed(1)}, ${py.toFixed(1)})`, unit: undefined },
    { label: "Surface f(x,y) = x² + 2y²", value: fVal.toFixed(2), unit: undefined },
    {
      label: "Gradient ∇f = (2x, 4y)",
      value: `(${fx.toFixed(1)}, ${fy.toFixed(1)})`,
      unit: "|∇f| = " + gradMag.toFixed(2),
    },
    { label: "Geometry", value: "⊥ to Contour Curve", unit: "Steepest Ascent" },
  ];

  const sx = 290 + px * 50;
  const sy = 144 - py * 50;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPx(1.5);
        setPy(1.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Elliptic level curves and perpendicular gradient vector"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              f(x, y) = x² + 2y² · ∇f({px.toFixed(1)}, {py.toFixed(1)}) = ⟨{fx.toFixed(1)},{" "}
              {fy.toFixed(1)}⟩ (Steepest Uphill!)
            </text>
            {[1, 2.5, 5, 9, 14].map((c) => (
              <ellipse
                key={c}
                cx="290"
                cy="144"
                rx={Math.sqrt(c) * 50}
                ry={Math.sqrt(c / 2) * 50}
                fill="none"
                stroke="#334155"
                strokeWidth="1.4"
              />
            ))}
            <ellipse
              cx="290"
              cy="144"
              rx={Math.sqrt(Math.max(0.05, fVal)) * 50}
              ry={Math.sqrt(Math.max(0.05, fVal) / 2) * 50}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            <line
              x1={sx}
              y1={sy}
              x2={sx + fx * 10}
              y2={sy - fy * 10}
              stroke="#F59E0B"
              strokeWidth="3"
            />
            <circle cx={sx} cy={sy} r="6" fill="#10B981" />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Directional derivative D_u f = ∇f · u peaks when moving parallel to ∇f</span>
          <span>Moving along contour level curve gives D_u f = 0</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="x Coordinate"
            valueDisplay={px.toFixed(1)}
            min={-2.5}
            max={2.5}
            step={0.5}
            value={px}
            onChange={setPx}
          />
          <RangeControl
            label="y Coordinate"
            valueDisplay={py.toFixed(1)}
            min={-2.0}
            max={2.0}
            step={0.5}
            value={py}
            onChange={setPy}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Gradient Always Points Perpendicular to Level Curves"
      dynamicInsightBody={`At (${px.toFixed(1)}, ${py.toFixed(1)}), moving in the direction of ∇f = (${fx.toFixed(1)}, ${fy.toFixed(1)}) climbs the fastest at rate ${gradMag.toFixed(2)} units per step.`}
      observationSummary={`(${px},${py}) -> grad=(${fx.toFixed(1)},${fy.toFixed(1)})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Volumes of Revolution: Disk vs Washer Methods
export function IntegrationByPartsVolumesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["integration-by-parts-volumes"];
  const [bUpper, setBUpper] = useState(2.0);
  const [innerHole, setInnerHole] = useState(false);

  // Rotate y = sqrt(x) around x-axis (plus y = 0.5x if washer)
  const diskVol = Math.PI * (0.5 * bUpper * bUpper);
  const holeVol = innerHole ? Math.PI * (0.25 / 3) * Math.pow(bUpper, 3) : 0;
  const netVol = Math.max(0, diskVol - holeVol);

  const metrics: MetricSnapshot[] = [
    { label: "Method", value: innerHole ? "Washer π(R² − r²)" : "Disk π R²", unit: undefined },
    { label: "Upper Bound b", value: `${bUpper.toFixed(1)}`, unit: "∫ from 0 to b" },
    { label: "Cross-Section Formula", value: innerHole ? "π(x − 0.25x²)" : "π x", unit: "Area(x)" },
    {
      label: "Exact Solid Volume",
      value: `${netVol.toFixed(2)}`,
      unit: `(${(netVol / Math.PI).toFixed(2)}π)`,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBUpper(2.0);
        setInnerHole(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Solid of revolution disk and washer cross-sections"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              V = {netVol.toFixed(2)} units³ ({(netVol / Math.PI).toFixed(2)}π) · Revolving y = √x
              on [0, {bUpper.toFixed(1)}]
            </text>
            <line x1="60" y1="144" x2="520" y2="144" stroke="#475569" strokeWidth="1.5" />
            {[0.25, 0.5, 0.75, 1].map((frac, i) => {
              const x = bUpper * frac;
              const sx = 90 + x * 130;
              const ry = Math.sqrt(x) * 44;
              const holeRy = innerHole ? 0.5 * x * 44 : 0;
              return (
                <g key={i}>
                  <ellipse
                    cx={sx}
                    cy="144"
                    rx="14"
                    ry={ry}
                    fill="rgba(56,189,248,0.22)"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  {innerHole && holeRy > 2 && (
                    <ellipse
                      cx={sx}
                      cy="144"
                      rx="7"
                      ry={holeRy}
                      fill="#090F1D"
                      stroke="#F43F5E"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Slice perpendicular to axis of rotation → Disk/Washer; Parallel → Cylindrical Shells
          </span>
          <span>Donut washer: π(R_outer² − r_inner²) ≠ π(R − r)²!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Interval Upper Limit (b)"
            valueDisplay={bUpper.toFixed(1)}
            min={0.5}
            max={3.0}
            step={0.25}
            value={bUpper}
            onChange={setBUpper}
          />
          <ModeToggle
            label="Cross-Section Geometry"
            value={innerHole ? "washer" : "disk"}
            onChange={(v) => setInnerHole(v === "washer")}
            options={[
              { id: "disk", label: "Solid Disk (to x-axis)" },
              { id: "washer", label: "Hollow Washer (y=0.5x)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Integrating Thin Circular Cross-Sections Into 3D Volume"
      dynamicInsightBody={`Summing circular cross-sections from x = 0 to ${bUpper.toFixed(1)} yields ${netVol.toFixed(2)} cubic units (${(netVol / Math.PI).toFixed(2)}π).`}
      observationSummary={`${innerHole ? "Washer" : "Disk"}, b=${bUpper} -> V=${netVol.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Polar Roses & Parametric Spirals
export function ParametricPolarRosesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["parametric-polar-roses"];
  const [nPetals, setNPetals] = useState(4);
  const [useSin, setUseSin] = useState(false);

  const totalPetals = nPetals % 2 === 0 ? nPetals * 2 : nPetals;
  const pathPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 360; i++) {
      const th = (i / 180) * Math.PI;
      const r = 90 * (useSin ? Math.sin(nPetals * th) : Math.cos(nPetals * th));
      pts.push(`${(290 + r * Math.cos(th)).toFixed(1)},${(144 - r * Math.sin(th)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [nPetals, useSin]);

  const metrics: MetricSnapshot[] = [
    {
      label: "Polar Equation",
      value: `r = a ${useSin ? "sin" : "cos"}(${nPetals}θ)`,
      unit: undefined,
    },
    {
      label: "Frequency n",
      value: `${nPetals}`,
      unit: nPetals % 2 === 0 ? "Even → 2n Petals" : "Odd → n Petals",
    },
    { label: "Visible Petals", value: `${totalPetals}`, unit: "leaves" },
    { label: "Period To Trace Once", value: nPetals % 2 === 0 ? "2π" : "π", unit: "rad" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNPetals(4);
        setUseSin(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Polar rose curve r equals cos n theta"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              r = a {useSin ? "sin" : "cos"}({nPetals}θ) · {totalPetals} Symmetric Petals (
              {nPetals % 2 === 0 ? "Even 2n rule" : "Odd n rule"})
            </text>
            <circle
              cx="290"
              cy="144"
              r="90"
              fill="none"
              stroke="#1E293B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <polyline fill="none" stroke="#F43F5E" strokeWidth="2.4" points={pathPoints} />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Odd n traces each petal twice over [0, 2π] → only n visible leaves!</span>
          <span>Single petal area = (π a²) / (4n) for even n</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Frequency Parameter (n)"
            valueDisplay={`n = ${nPetals}`}
            min={1}
            max={8}
            step={1}
            value={nPetals}
            onChange={setNPetals}
          />
          <ModeToggle
            label="Trig Symmetry Axis"
            value={useSin ? "sin" : "cos"}
            onChange={(v) => setUseSin(v === "sin")}
            options={[
              { id: "cos", label: "cos(nθ) (x-Axis)" },
              { id: "sin", label: "sin(nθ) (Rotated)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Even n Doubles Petals While Odd n Does Not"
      dynamicInsightBody={`With n = ${nPetals} (${nPetals % 2 === 0 ? "even" : "odd"}), negative radial lobes at θ + π ${nPetals % 2 === 0 ? "open fresh spaces between positive lobes, producing " + totalPetals + " petals" : "land cleanly atop opposite lobes, yielding " + totalPetals + " petals"}.`}
      observationSummary={`r=${useSin ? "sin" : "cos"}(${nPetals}theta) -> ${totalPetals} petals`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Hypothesis Testing, Z-Scores & P-Values
export function HypothesisTestingPvaluesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["hypothesis-testing-pvalues"];
  const [zStat, setZStat] = useState(2.15);
  const [alpha, setAlpha] = useState<0.05 | 0.01>(0.05);

  // Smooth fast erfc approximation for two-tailed p-value
  const t = 1 / (1 + 0.3275911 * (Math.abs(zStat) / Math.SQRT2));
  const poly =
    t *
    (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const pVal = Math.max(0.0001, poly * Math.exp(-(zStat * zStat) / 2));
  const reject = pVal < alpha;

  const metrics: MetricSnapshot[] = [
    { label: "Test Statistic |z|", value: zStat.toFixed(2), unit: "std errors" },
    {
      label: "Two-Tailed P-Value",
      value: pVal < 0.001 ? "< 0.001" : pVal.toFixed(4),
      unit: undefined,
    },
    { label: "Significance Level α", value: alpha.toFixed(2), unit: undefined },
    {
      label: "Statistical Decision",
      value: reject ? "REJECT H₀ (Significant)" : "Fail to Reject H₀",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setZStat(2.15);
        setAlpha(0.05);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Standard normal distribution tail p-value comparison"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              z = ±{zStat.toFixed(2)} → P-value = {pVal.toFixed(4)} vs α = {alpha} →{" "}
              {reject ? "REJECT H₀" : "Keep H₀"}
            </text>
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={Array.from({ length: 81 })
                .map((_, i) => {
                  const z = -4 + i * 0.1;
                  const y = Math.exp(-0.5 * z * z);
                  return `${64 + i * 5.6},${224 - y * 155}`;
                })
                .join(" ")}
            />
            <line
              x1={290 - zStat * 56}
              y1="64"
              x2={290 - zStat * 56}
              y2="226"
              stroke="#F43F5E"
              strokeWidth="2.2"
            />
            <line
              x1={290 + zStat * 56}
              y1="64"
              x2={290 + zStat * 56}
              y2="226"
              stroke="#F43F5E"
              strokeWidth="2.2"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Rule: "If P is low (P &lt; α), the null H₀ must go!"</span>
          <span>Type I Error = rejecting a true H₀ (probability α)</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Observed Test Statistic (|z|)"
            valueDisplay={zStat.toFixed(2)}
            min={0.2}
            max={3.8}
            step={0.1}
            value={zStat}
            onChange={setZStat}
          />
          <ModeToggle
            label="Significance Threshold (α)"
            value={alpha === 0.05 ? "0.05" : "0.01"}
            onChange={(v) => setAlpha(v === "0.05" ? 0.05 : 0.01)}
            options={[
              { id: "0.05", label: "α = 0.05 (5%)" },
              { id: "0.01", label: "α = 0.01 (1%)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        reject ? "Statistically Significant Beyond Chance" : "Consistent With Null Variability"
      }
      dynamicInsightBody={`An observed z-score of ${zStat.toFixed(2)} yields two-tailed P = ${pVal.toFixed(4)}, which is ${reject ? "smaller" : "larger"} than α = ${alpha}.`}
      observationSummary={`z=${zStat}, alpha=${alpha} -> p=${pVal.toFixed(4)} (${reject ? "Reject H0" : "Retain H0"})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Markov Chains & Steady-State Equilibrium
export function MarkovChainsSteadyStateSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["markov-chains-steady-state"];
  const [staySun, setStaySun] = useState(0.8);
  const [stayRain, setStayRain] = useState(0.5);

  const pRainToSun = 1 - stayRain;
  const pSunToRain = 1 - staySun;
  const piSun = pRainToSun / (pRainToSun + pSunToRain);
  const piRain = 1 - piSun;

  const metrics: MetricSnapshot[] = [
    {
      label: "P(Sun → Sun)",
      value: staySun.toFixed(2),
      unit: `Rain next = ${pSunToRain.toFixed(2)}`,
    },
    {
      label: "P(Rain → Rain)",
      value: stayRain.toFixed(2),
      unit: `Sun next = ${pRainToSun.toFixed(2)}`,
    },
    { label: "Steady-State π_Sun", value: `${(piSun * 100).toFixed(1)}%`, unit: "Long-run share" },
    { label: "Steady-State π_Rain", value: `${(piRain * 100).toFixed(1)}%`, unit: "π P = π" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setStaySun(0.8);
        setStayRain(0.5);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="2-state Markov chain weather transition diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Stationary Vector π = [{(piSun * 100).toFixed(1)}% Sun, {(piRain * 100).toFixed(1)}%
              Rain] (Eigenvalue λ = 1)
            </text>
            <circle
              cx="170"
              cy="144"
              r="56"
              fill="rgba(245,158,11,0.22)"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <text
              x="170"
              y="138"
              textAnchor="middle"
              className="fill-amber-200 text-[13px] font-mono font-bold"
            >
              SUNNY
            </text>
            <text
              x="170"
              y="160"
              textAnchor="middle"
              className="fill-amber-300 text-[12px] font-mono"
            >
              {(piSun * 100).toFixed(1)}%
            </text>
            <circle
              cx="410"
              cy="144"
              r="56"
              fill="rgba(56,189,248,0.22)"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <text
              x="410"
              y="138"
              textAnchor="middle"
              className="fill-sky-200 text-[13px] font-mono font-bold"
            >
              RAINY
            </text>
            <text
              x="410"
              y="160"
              textAnchor="middle"
              className="fill-sky-300 text-[12px] font-mono"
            >
              {(piRain * 100).toFixed(1)}%
            </text>
            <line x1="226" y1="130" x2="354" y2="130" stroke="#38BDF8" strokeWidth="2" />
            <line x1="354" y1="158" x2="226" y2="158" stroke="#F59E0B" strokeWidth="2" />
            <text
              x="290"
              y="122"
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              {pSunToRain.toFixed(2)} →
            </text>
            <text
              x="290"
              y="176"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              ← {pRainToSun.toFixed(2)}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Ergodic chains forget their starting day completely after ~10 steps</span>
          <span>Google PageRank runs a massive web-graph Markov chain!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="P(Sunny Today → Sunny Tomorrow)"
            valueDisplay={staySun.toFixed(2)}
            min={0.1}
            max={0.95}
            step={0.05}
            value={staySun}
            onChange={setStaySun}
          />
          <RangeControl
            label="P(Rainy Today → Rainy Tomorrow)"
            valueDisplay={stayRain.toFixed(2)}
            min={0.1}
            max={0.95}
            step={0.05}
            value={stayRain}
            onChange={setStayRain}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Long-Run Distribution Balances Cross-Transition Flows"
      dynamicInsightBody={`Equilibrium occurs when flow out of Sun (${(piSun * pSunToRain).toFixed(3)}) equals flow out of Rain (${(piRain * pRainToSun).toFixed(3)}), locking Sunny days at ${(piSun * 100).toFixed(1)}%.`}
      observationSummary={`staySun=${staySun}, stayRain=${stayRain} -> piSun=${(piSun * 100).toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Binary Search Trees & O(log n) Traversal (ICS)
export function BinarySearchTreesIcsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["binary-search-trees-ics"];
  const [target, setTarget] = useState(35);

  const NODES = [
    { val: 50, x: 290, y: 66 },
    { val: 25, x: 170, y: 132 },
    { val: 75, x: 410, y: 132 },
    { val: 12, x: 110, y: 204 },
    { val: 35, x: 230, y: 204 },
    { val: 60, x: 350, y: 204 },
    { val: 90, x: 470, y: 204 },
  ];

  const path = useMemo(() => {
    const visited = [50];
    if (target < 50) {
      visited.push(25);
      if (target < 25) visited.push(12);
      else if (target > 25) visited.push(35);
    } else if (target > 50) {
      visited.push(75);
      if (target < 75) visited.push(60);
      else if (target > 75) visited.push(90);
    }
    return visited;
  }, [target]);

  const found = NODES.some((n) => n.val === target);

  const metrics: MetricSnapshot[] = [
    { label: "Search Key", value: `${target}`, unit: found ? "FOUND" : "Not in tree" },
    { label: "Nodes Inspected", value: `${path.length}`, unit: `out of 7 (O(log n))` },
    { label: "Traversal Path", value: path.join(" → "), unit: undefined },
    { label: "In-Order Output", value: "12, 25, 35, 50, 60, 75, 90", unit: "Sorted!" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setTarget(35)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Binary search tree O(log n) lookup traversal"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Searching {target} · Path: {path.join(" → ")} · {path.length} Comparisons (
              {found ? "FOUND" : "Leaf Miss"})
            </text>
            <line x1="290" y1="66" x2="170" y2="132" stroke="#475569" strokeWidth="2" />
            <line x1="290" y1="66" x2="410" y2="132" stroke="#475569" strokeWidth="2" />
            <line x1="170" y1="132" x2="110" y2="204" stroke="#475569" strokeWidth="2" />
            <line x1="170" y1="132" x2="230" y2="204" stroke="#475569" strokeWidth="2" />
            <line x1="410" y1="132" x2="350" y2="204" stroke="#475569" strokeWidth="2" />
            <line x1="410" y1="132" x2="470" y2="204" stroke="#475569" strokeWidth="2" />
            {NODES.map((n) => {
              const onPath = path.includes(n.val);
              const hit = n.val === target;
              return (
                <g key={n.val}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="20"
                    fill={hit ? "#10B981" : onPath ? "#F59E0B" : "#1E293B"}
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    className={`${hit || onPath ? "fill-slate-950" : "fill-slate-200"} text-[12px] font-mono font-bold`}
                  >
                    {n.val}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Every node keeps Left Subtree &lt; Node &lt; Right Subtree</span>
          <span>Unbalanced sorted inserts degrade into O(n) linked list without AVL/Red-Black</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Search Target Value"
          value={`${target}`}
          onChange={(v) => setTarget(Number(v))}
          columns={4}
          options={[
            { id: "12", label: "12" },
            { id: "35", label: "35" },
            { id: "50", label: "50" },
            { id: "60", label: "60" },
            { id: "90", label: "90" },
            { id: "42", label: "42 (Miss)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Halving the Remaining Tree Every Step Gives O(log n)"
      dynamicInsightBody={`Comparing ${target} against root 50 discards half the tree immediately, resolving lookup in just ${path.length} step(s): ${path.join(" → ")}.`}
      observationSummary={`BST search ${target} -> ${path.join("->")} (${path.length} steps)`}
      onSaveObservation={onSaveObservation}
    />
  );
}
