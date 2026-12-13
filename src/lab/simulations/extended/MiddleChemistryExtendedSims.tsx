import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Elements, Compounds & Mixtures Particle Bench
export function ElementCompoundMixtureLabSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["element-compound-mixture-lab"];
  const [sample, setSample] = useState<"element" | "compound" | "mixture">("compound");

  const SAMPLES = {
    element: {
      label: "Pure Oxygen (O₂)",
      ratio: "100% O atoms",
      sep: "Cannot separate chemically",
      desc: "Every particle contains only one type of atom (oxygen).",
    },
    compound: {
      label: "Pure Water (H₂O)",
      ratio: "Fixed 2 H : 1 O",
      sep: "Electrolysis only (chemical)",
      desc: "Hydrogen and oxygen are chemically bonded in a fixed 2:1 ratio with wholly new properties.",
    },
    mixture: {
      label: "H₂ + O₂ Gas Mixture",
      ratio: "Variable ratio",
      sep: "Physical diffusion / membrane",
      desc: "H₂ and O₂ molecules coexist without chemical bonds; proportions can vary freely.",
    },
  };
  const info = SAMPLES[sample];

  const metrics: MetricSnapshot[] = [
    { label: "Classification", value: sample.toUpperCase(), unit: undefined },
    { label: "Composition", value: info.ratio, unit: undefined },
    {
      label: "Separation Method",
      value: info.sep.split(" ")[0],
      unit: info.sep.split(" ").slice(1).join(" "),
    },
    { label: "Pure Substance?", value: sample === "mixture" ? "No" : "Yes", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSample("compound")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Particle comparison of elements, compounds, and mixtures"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.label} · {info.ratio}
            </text>
            <rect
              x="130"
              y="48"
              width="320"
              height="194"
              rx="14"
              fill="#0F172A"
              stroke="#475569"
              strokeWidth="2"
            />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const cx = 192 + (i % 3) * 98;
              const cy = 104 + Math.floor(i / 3) * 84;
              if (sample === "element") {
                return (
                  <g key={i}>
                    <circle cx={cx - 10} cy={cy} r="13" fill="#EF4444" />
                    <circle cx={cx + 10} cy={cy} r="13" fill="#EF4444" />
                  </g>
                );
              }
              if (sample === "compound") {
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="14" fill="#EF4444" />
                    <circle cx={cx - 14} cy={cy + 12} r="8" fill="#E2E8F0" />
                    <circle cx={cx + 14} cy={cy + 12} r="8" fill="#E2E8F0" />
                  </g>
                );
              }
              return i % 2 === 0 ? (
                <g key={i}>
                  <circle cx={cx - 9} cy={cy} r="13" fill="#EF4444" />
                  <circle cx={cx + 9} cy={cy} r="13" fill="#EF4444" />
                </g>
              ) : (
                <g key={i}>
                  <circle cx={cx - 7} cy={cy} r="8" fill="#E2E8F0" />
                  <circle cx={cx + 7} cy={cy} r="8" fill="#E2E8F0" />
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">{info.desc}</div>
      }
      controls={
        <ModeToggle
          label="Matter Classification"
          value={sample}
          onChange={setSample}
          columns={3}
          options={[
            { id: "element", label: "Element (O₂)" },
            { id: "compound", label: "Compound (H₂O)" },
            { id: "mixture", label: "Mixture (H₂+O₂)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={info.label}
      dynamicInsightBody={info.desc}
      observationSummary={`${info.label} (${info.ratio})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Paper Chromatography & Rf Ink Separation
export function ChromatographyInkSeparationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["chromatography-ink-separation"];
  const [ink, setInk] = useState<"black" | "green" | "purple">("black");
  const [solventPct, setSolventPct] = useState(80);

  const INKS = {
    black: [
      { name: "Yellow Dye", rf: 0.86, color: "#FACC15" },
      { name: "Blue Dye", rf: 0.58, color: "#38BDF8" },
      { name: "Red Dye", rf: 0.28, color: "#F43F5E" },
    ],
    green: [
      { name: "Yellow Dye", rf: 0.84, color: "#FACC15" },
      { name: "Cyan Dye", rf: 0.52, color: "#06B6D4" },
    ],
    purple: [
      { name: "Blue Dye", rf: 0.62, color: "#3B82F6" },
      { name: "Magenta Dye", rf: 0.34, color: "#EC4899" },
    ],
  };

  const dyes = INKS[ink];
  const dSolventMm = (solventPct / 100) * 120;
  const topDye = dyes[0];

  const metrics: MetricSnapshot[] = [
    { label: "Solvent Front", value: dSolventMm.toFixed(1), unit: "mm" },
    { label: "Pigments Found", value: `${dyes.length}`, unit: "spots" },
    {
      label: `Top R_f (${topDye.name})`,
      value: topDye.rf.toFixed(2),
      unit: `${(topDye.rf * dSolventMm).toFixed(1)} mm`,
    },
    {
      label: "Bottom R_f",
      value: dyes[dyes.length - 1].rf.toFixed(2),
      unit: dyes[dyes.length - 1].name,
    },
  ];

  const baseLineY = 228;
  const solventY = baseLineY - (solventPct / 100) * 165;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setInk("black");
        setSolventPct(80);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Paper chromatography strip separating marker pigments"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Paper Chromatography · R_f = d_pigment / d_solvent · {dyes.length} Separated Pigments
            </text>
            {/* Paper Strip */}
            <rect x="215" y="42" width="150" height="208" rx="4" fill="#F8FAFC" />
            {/* Water reservoir */}
            <rect
              x="190"
              y="232"
              width="200"
              height="26"
              rx="4"
              fill="rgba(56,189,248,0.35)"
              stroke="#38BDF8"
            />
            {/* Pencil Origin */}
            <line
              x1="215"
              y1={baseLineY}
              x2="365"
              y2={baseLineY}
              stroke="#475569"
              strokeDasharray="3 3"
            />
            {/* Solvent Front */}
            <line x1="215" y1={solventY} x2="365" y2={solventY} stroke="#0284C7" strokeWidth="2" />
            <text x="378" y={solventY + 4} className="fill-sky-300 text-[10px] font-mono">
              Solvent Front ({dSolventMm.toFixed(0)} mm)
            </text>
            {/* Separated Spots */}
            {dyes.map((d) => {
              const py = baseLineY - d.rf * (baseLineY - solventY);
              return (
                <g key={d.name}>
                  <ellipse cx="290" cy={py} rx="18" ry="8" fill={d.color} />
                  <text x="378" y={py + 4} className="fill-slate-200 text-[10px] font-mono">
                    {d.name} (R_f={d.rf.toFixed(2)})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Formula Verification: {(topDye.rf * dSolventMm).toFixed(1)} mm / {dSolventMm.toFixed(1)}{" "}
            mm = {topDye.rf.toFixed(2)}
          </span>
          <span>Baseline stays pencil (graphite is insoluble)</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Marker Ink Sample"
            value={ink}
            onChange={setInk}
            columns={3}
            options={[
              { id: "black", label: "Black Ink" },
              { id: "green", label: "Green Ink" },
              { id: "purple", label: "Purple Ink" },
            ]}
          />
          <RangeControl
            label="Solvent Climb Progress"
            valueDisplay={`${solventPct}% (${dSolventMm.toFixed(0)} mm)`}
            min={15}
            max={100}
            step={5}
            value={solventPct}
            onChange={setSolventPct}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Why ${dyes.length} Separate Colored Bands Appear`}
      dynamicInsightBody={`Each dye has a characteristic R_f ratio regardless of run time: ${topDye.name} dissolves most readily in water and travels ${(topDye.rf * 100).toFixed(0)}% of the solvent distance.`}
      observationSummary={`${ink} ink, solvent=${dSolventMm.toFixed(0)}mm -> top Rf=${topDye.rf.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Solubility, Saturation & Crystal Growth
export function EvaporationCrystallizationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["evaporation-crystallization"];
  const [tempC, setTempC] = useState(60);
  const [soluteAddedG, setSoluteAddedG] = useState(45);

  const maxSolG = Math.round(18 + tempC * 0.65); // KNO3-like solubility g per 100g water
  const dissolvedG = Math.min(soluteAddedG, maxSolG);
  const crystalsG = Math.max(0, soluteAddedG - maxSolG);

  const metrics: MetricSnapshot[] = [
    { label: "Water Temp", value: `${tempC}`, unit: "°C" },
    { label: "Max Solubility", value: `${maxSolG}`, unit: "g / 100g H₂O" },
    { label: "Dissolved Solute", value: `${dissolvedG}`, unit: "g" },
    {
      label: "Crystals Formed",
      value: `${crystalsG}`,
      unit: crystalsG > 0 ? "g (Saturated)" : "g (Unsaturated)",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTempC(60);
        setSoluteAddedG(45);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Solubility beaker showing dissolved vs precipitated crystals"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Aqueous Solution Beaker · T = {tempC}°C · Saturation Limit = {maxSolG} g / 100 g H₂O
            </text>
            <path
              d="M 190 68 L 190 232 L 390 232 L 390 68"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
            />
            <rect
              x="193"
              y="108"
              width="194"
              height="122"
              fill="#0284C7"
              fillOpacity={0.22 + (dissolvedG / 90) * 0.45}
            />
            {/* Crystal Diamonds at bottom when supersaturated */}
            {Array.from({ length: Math.min(18, Math.ceil(crystalsG / 3)) }).map((_, i) => {
              const cx = 212 + (i % 9) * 19;
              const cy = 220 - Math.floor(i / 9) * 13;
              return (
                <polygon
                  key={i}
                  points={`${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`}
                  fill="#38BDF8"
                  stroke="#E0F2FE"
                  strokeWidth="1"
                />
              );
            })}
            <text
              x="290"
              y="158"
              textAnchor="middle"
              className="fill-slate-100 text-[12px] font-mono font-semibold"
            >
              {crystalsG > 0
                ? `SATURATED (${crystalsG} g Crystals Settled)`
                : `UNSATURATED (${maxSolG - soluteAddedG} g more fits)`}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Cool a hot saturated solution to harvest pure faceted crystals</span>
          <span>
            Dissolved: {dissolvedG} g · Crystal Yield: {crystalsG} g
          </span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Solution Temperature"
            valueDisplay={`${tempC} °C`}
            min={10}
            max={90}
            step={5}
            value={tempC}
            onChange={setTempC}
          />
          <RangeControl
            label="Salt Added (per 100 g H₂O)"
            valueDisplay={`${soluteAddedG} g`}
            min={10}
            max={90}
            step={5}
            value={soluteAddedG}
            onChange={setSoluteAddedG}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        crystalsG > 0
          ? `Saturated Solution Yielding ${crystalsG} g Crystals`
          : "Unsaturated Clear Solution"
      }
      dynamicInsightBody={
        crystalsG > 0
          ? `At ${tempC}°C water can hold at most ${maxSolG} g, so the excess ${crystalsG} g precipitates cleanly as ordered geometric crystals.`
          : `All ${soluteAddedG} g dissolves completely; cooling the beaker below ${Math.max(0, Math.round((soluteAddedG - 18) / 0.65))}°C will initiate crystallization.`
      }
      observationSummary={`T=${tempC}°C, added=${soluteAddedG}g -> max=${maxSolG}g, crystals=${crystalsG}g`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Metals vs Non-Metals
export function MetalsVsNonmetalsLabSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["metals-vs-nonmetals-lab"];
  const [sample, setSample] = useState<"copper" | "iron" | "sulfur" | "carbon">("copper");
  const DATA = {
    copper: {
      label: "Copper (Cu)",
      kind: "Metal",
      cond: 100,
      mal: "Malleable (Bends)",
      lustre: "Shiny Metallic",
      bulb: true,
    },
    iron: {
      label: "Iron (Fe)",
      kind: "Metal",
      cond: 58,
      mal: "Malleable (Magnetic)",
      lustre: "Grey Metallic",
      bulb: true,
    },
    sulfur: {
      label: "Sulfur (S)",
      kind: "Non-Metal",
      cond: 0,
      mal: "Brittle (Shatters)",
      lustre: "Dull Yellow",
      bulb: false,
    },
    carbon: {
      label: "Charcoal (C)",
      kind: "Non-Metal",
      cond: 4,
      mal: "Brittle Powder",
      lustre: "Dull Black",
      bulb: false,
    },
  };
  const info = DATA[sample];
  const metrics: MetricSnapshot[] = [
    { label: "Element Type", value: info.kind, unit: undefined },
    {
      label: "Electrical Cond.",
      value: `${info.cond}%`,
      unit: info.bulb ? "Bulb ON" : "Insulator",
    },
    { label: "Hammer Test", value: info.mal.split(" ")[0], unit: undefined },
    { label: "Surface Lustre", value: info.lustre, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSample("copper")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Metals vs non-metals conductivity test circuit"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Material Bench · {info.label} ({info.kind}) · {info.mal}
            </text>
            <rect
              x="90"
              y="74"
              width="380"
              height="142"
              rx="14"
              fill="none"
              stroke="#475569"
              strokeWidth="3"
            />
            <rect
              x="225"
              y="56"
              width="110"
              height="36"
              rx="6"
              fill={
                sample === "sulfur"
                  ? "#EAB308"
                  : sample === "copper"
                    ? "#EA580C"
                    : sample === "iron"
                      ? "#64748B"
                      : "#1E293B"
              }
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <text
              x="280"
              y="79"
              textAnchor="middle"
              className="fill-slate-950 text-[11px] font-mono font-bold"
            >
              {info.label}
            </text>
            <circle
              cx="470"
              cy="145"
              r="24"
              fill={info.bulb ? "rgba(251,191,36,0.35)" : "#1E293B"}
              stroke={info.bulb ? "#FBBF24" : "#475569"}
              strokeWidth="2.5"
            />
            <text
              x="470"
              y="149"
              textAnchor="middle"
              className="fill-slate-100 text-[10.5px] font-mono font-semibold"
            >
              {info.bulb ? "GLOW" : "OFF"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Metallic bonding provides mobile delocalized electrons for electricity &amp; heat flow.
        </div>
      }
      controls={
        <ModeToggle
          label="Test Specimen"
          value={sample}
          onChange={setSample}
          options={[
            { id: "copper", label: "Copper (Metal)" },
            { id: "iron", label: "Iron (Metal)" },
            { id: "sulfur", label: "Sulfur (Non-Metal)" },
            { id: "carbon", label: "Charcoal (Non-Metal)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.label} — ${info.kind}`}
      dynamicInsightBody={`${info.label} is ${info.mal.toLowerCase()} with ${info.cond}% relative conductivity (${info.bulb ? "lights the test bulb" : "blocks current flow"}).`}
      observationSummary={`${info.label} -> ${info.kind}, cond=${info.cond}%, ${info.mal}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Composition of Air & Inverted Candle Jar
export function AirCompositionOxygenCandleSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["air-composition-oxygen-candle"];
  const [burnPct, setBurnPct] = useState(85);
  const o2Left = 21 * (1 - burnPct / 100);
  const waterRisePct = 21 * (burnPct / 100);

  const metrics: MetricSnapshot[] = [
    { label: "Nitrogen (N₂)", value: "78.0%", unit: "Unreactive" },
    { label: "Oxygen Remaining", value: `${o2Left.toFixed(1)}%`, unit: "of air" },
    { label: "Water Level Rise", value: `${waterRisePct.toFixed(1)}%`, unit: "≈ 1/5 Jar" },
    { label: "Candle Flame", value: burnPct < 92 ? "Burning" : "Extinguished", unit: undefined },
  ];

  const waterH = (waterRisePct / 100) * 168;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setBurnPct(85)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Candle inverted gas jar demonstrating 21 percent oxygen in air"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Air Composition Jar · Water Rises {waterRisePct.toFixed(1)}% to Replace Consumed O₂
            </text>
            <rect
              x="130"
              y="210"
              width="320"
              height="44"
              rx="4"
              fill="rgba(56,189,248,0.28)"
              stroke="#38BDF8"
            />
            <rect
              x="235"
              y="54"
              width="110"
              height="184"
              rx="6"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="2.5"
            />
            <rect
              x="237"
              y={236 - waterH}
              width="106"
              height={waterH}
              fill="rgba(56,189,248,0.45)"
            />
            <rect x="282" y="176" width="16" height="58" fill="#F8FAFC" rx="2" />
            {burnPct < 92 && <ellipse cx="290" cy="166" rx="6" ry="11" fill="#F59E0B" />}
            <text x="366" y="140" className="fill-slate-300 text-[10.5px] font-mono">
              78% N₂ + {o2Left.toFixed(1)}% O₂
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Dry Air Composition: 78% Nitrogen · 21% Oxygen · 0.9% Argon · 0.04% CO₂</span>
          <span>Rise: {waterRisePct.toFixed(1)}%</span>
        </div>
      }
      controls={
        <RangeControl
          label="Oxygen Consumed by Flame"
          valueDisplay={`${burnPct}%`}
          min={0}
          max={100}
          step={5}
          value={burnPct}
          onChange={setBurnPct}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`Why Water Stops at ~21% (1/5 of Jar)`}
      dynamicInsightBody="Once the candle consumes the 21% oxygen fraction inside the inverted cylinder, nitrogen (78%) cannot support combustion, the flame goes out, and atmospheric pressure pushes water up ~21%."
      observationSummary={`Burn=${burnPct}% -> Water rise=${waterRisePct.toFixed(1)}%, O2 left=${o2Left.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Reversible vs Irreversible Changes
export function ReversibleIrreversibleChangesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["reversible-irreversible-changes"];
  const [process, setProcess] = useState<"ice" | "baking" | "rust" | "salt">("ice");
  const [step, setStep] = useState(50);

  const PROCS = {
    ice: {
      label: "Ice Melting ⇌ Freezing",
      rev: true,
      eq: "H₂O(s) ⇌ H₂O(l)",
      desc: "Cooling melted water freezes it straight back to ice—no chemical bonds broke.",
    },
    salt: {
      label: "Salt Dissolving ⇌ Evaporation",
      rev: true,
      eq: "NaCl(s) ⇌ Na⁺ + Cl⁻",
      desc: "Boiling off the water recovers pure white salt crystals unchanged.",
    },
    baking: {
      label: "Baking Soda + Vinegar",
      rev: false,
      eq: "NaHCO₃ + CH₃COOH → CO₂↑ + H₂O",
      desc: "Escaping CO₂ gas bubbles signal an irreversible chemical reaction forming new products.",
    },
    rust: {
      label: "Iron Rusting",
      rev: false,
      eq: "4 Fe + 3 O₂ → 2 Fe₂O₃",
      desc: "Iron combines permanently with oxygen to form flaky brown iron(III) oxide.",
    },
  };
  const info = PROCS[process];

  const metrics: MetricSnapshot[] = [
    {
      label: "Change Type",
      value: info.rev ? "REVERSIBLE" : "IRREVERSIBLE",
      unit: info.rev ? "Physical" : "Chemical",
    },
    { label: "Process Stage", value: `${step}%`, unit: undefined },
    { label: "New Substance?", value: info.rev ? "No" : "Yes", unit: undefined },
    { label: "Equation", value: info.eq.split("→")[0].split("⇌")[0].trim(), unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setProcess("ice");
        setStep(50);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Reversible vs irreversible physical and chemical change"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.label} · {info.eq}
            </text>
            <circle cx="170" cy="142" r="52" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
            <text
              x="170"
              y="146"
              textAnchor="middle"
              className="fill-sky-200 text-[11px] font-mono"
            >
              Initial State
            </text>
            <path
              d={info.rev ? "M 235 130 H 345 M 345 154 H 235" : "M 235 142 H 345"}
              stroke={info.rev ? "#10B981" : "#F43F5E"}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle
              cx="410"
              cy="142"
              r="52"
              fill={info.rev ? "rgba(16,185,129,0.22)" : "rgba(244,63,94,0.22)"}
              stroke={info.rev ? "#10B981" : "#F43F5E"}
              strokeWidth="2.5"
            />
            <text
              x="410"
              y="146"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              {step}% Changed
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">{info.desc}</div>
      }
      controls={
        <>
          <ModeToggle
            label="Select Change"
            value={process}
            onChange={setProcess}
            options={[
              { id: "ice", label: "Ice Melt" },
              { id: "salt", label: "Salt Dissolve" },
              { id: "baking", label: "Vinegar Fizz" },
              { id: "rust", label: "Iron Rust" },
            ]}
          />
          <RangeControl
            label="Progress"
            valueDisplay={`${step}%`}
            min={0}
            max={100}
            step={5}
            value={step}
            onChange={setStep}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        info.rev ? "Reversible Physical Change" : "Irreversible Chemical Reaction"
      }
      dynamicInsightBody={info.desc}
      observationSummary={`${info.label} (${info.rev ? "Reversible" : "Irreversible"}) at ${step}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Hard vs Soft Water & Soap Lather
export function WaterHardnessSoapLatherSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["water-hardness-soap-lather"];
  const [caPpm, setCaPpm] = useState(140);
  const [soapDrops, setSoapDrops] = useState(12);

  const dropsNeeded = Math.ceil(caPpm / 18);
  const latherCm = Math.max(0, (soapDrops - dropsNeeded) * 0.45);
  const scumG = Math.min(soapDrops, dropsNeeded) * 0.12;

  const metrics: MetricSnapshot[] = [
    { label: "Hardness (Ca²⁺)", value: `${caPpm}`, unit: "ppm" },
    { label: "Soap Threshold", value: `${dropsNeeded}`, unit: "drops" },
    { label: "Grey Scum Formed", value: scumG.toFixed(2), unit: "g" },
    {
      label: "Soap Lather Foam",
      value: latherCm.toFixed(1),
      unit: latherCm > 0 ? "cm (Lather!)" : "cm (Scum only)",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCaPpm(140);
        setSoapDrops(12);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Test tube soap lather height vs water hardness"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Soap Titration Tube · Ca²⁺ = {caPpm} ppm · Soap = {soapDrops} drops
            </text>
            <rect
              x="245"
              y="54"
              width="90"
              height="196"
              rx="22"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <rect x="248" y="138" width="84" height="108" rx="18" fill="rgba(56,189,248,0.28)" />
            {latherCm > 0 && (
              <rect
                x="248"
                y={138 - Math.min(72, latherCm * 10)}
                width="84"
                height={Math.min(72, latherCm * 10)}
                rx="6"
                fill="#F8FAFC"
                fillOpacity="0.88"
              />
            )}
            {scumG > 0 && <ellipse cx="290" cy="140" rx="34" ry="5" fill="#94A3B8" />}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Soft water (&lt;60 ppm) lathers almost immediately; hard water precipitates soap as
          Ca(stearate)₂ scum first.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Dissolved Calcium (Ca²⁺)"
            valueDisplay={`${caPpm} ppm`}
            min={0}
            max={300}
            step={20}
            value={caPpm}
            onChange={setCaPpm}
          />
          <RangeControl
            label="Soap Solution Added"
            valueDisplay={`${soapDrops} drops`}
            min={1}
            max={30}
            step={1}
            value={soapDrops}
            onChange={setSoapDrops}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        latherCm > 0
          ? "Stable Lather Built After Precipitating Ca²⁺"
          : "Hardness Ions Consuming All Soap into Scum"
      }
      dynamicInsightBody={`At ${caPpm} ppm hardness, the first ${dropsNeeded} drops react with Ca²⁺ ions to form scum; every drop past ${dropsNeeded} builds pure cleaning lather.`}
      observationSummary={`Ca=${caPpm}ppm, drops=${soapDrops} -> lather=${latherCm.toFixed(1)}cm`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. Indigestion Antacid & Neutralization Drops
export function NeutralizationAntacidStomachSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["neutralization-antacid-stomach"];
  const [tablets, setTablets] = useState(2);
  const ph = Math.min(7.8, 1.4 + tablets * 1.45);
  const color = ph < 4.5 ? "#EF4444" : ph < 6.5 ? "#F59E0B" : "#10B981";

  const metrics: MetricSnapshot[] = [
    { label: "Antacid Tablets", value: `${tablets}`, unit: "Mg(OH)₂" },
    { label: "Stomach pH", value: ph.toFixed(1), unit: ph >= 6.5 ? "Neutralized" : "Acidic" },
    { label: "Salt Produced", value: `${(tablets * 1.2).toFixed(1)}`, unit: "g MgCl₂" },
    {
      label: "Indicator Status",
      value: ph < 4.5 ? "Red Acid" : ph < 6.5 ? "Amber Mild" : "Green Neutral",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setTablets(2)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Stomach acid neutralization by antacid tablets"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              2 HCl + Mg(OH)₂ → MgCl₂ + 2 H₂O · Current pH = {ph.toFixed(1)}
            </text>
            <rect
              x="200"
              y="64"
              width="180"
              height="176"
              rx="18"
              fill={color}
              fillOpacity="0.28"
              stroke={color}
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="156"
              textAnchor="middle"
              className="fill-slate-100 text-[20px] font-mono font-bold"
            >
              pH {ph.toFixed(1)}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Neutralization combines H⁺ ions with OH⁻ ions to form neutral water (H₂O) and a dissolved
          salt.
        </div>
      }
      controls={
        <RangeControl
          label="Antacid Tablets Added"
          valueDisplay={`${tablets} tablets`}
          min={0}
          max={5}
          step={1}
          value={tablets}
          onChange={setTablets}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={ph >= 6.5 ? "Acid Safely Neutralized" : "Excess HCl Acid Present"}
      dynamicInsightBody={`Adding ${tablets} Mg(OH)₂ tablets shifts stomach pH from 1.4 up to ${ph.toFixed(1)}.`}
      observationSummary={`Antacid=${tablets} tablets -> pH=${ph.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. Alloys vs Pure Metals Slip-Plane Lab
export function AlloyStructureStrengthSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["alloy-structure-strength"];
  const [material, setMaterial] = useState<"pure" | "alloy">("alloy");
  const [shearForce, setShearForce] = useState(55);

  const slipShift = material === "pure" ? shearForce * 0.45 : shearForce * 0.08;
  const yieldLimit = material === "pure" ? 28 : 88;

  const metrics: MetricSnapshot[] = [
    {
      label: "Lattice Type",
      value: material === "pure" ? "Pure Metal" : "Substitutional Alloy",
      unit: undefined,
    },
    { label: "Applied Shear", value: `${shearForce}`, unit: "MPa" },
    { label: "Yield Strength", value: `${yieldLimit}`, unit: "MPa" },
    {
      label: "Layer Slip",
      value: `${slipShift.toFixed(1)}`,
      unit: shearForce > yieldLimit ? "Deformed!" : "Locked",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMaterial("alloy");
        setShearForce(55);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Atomic layers sliding in pure metal vs locked alloy"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {material === "pure"
                ? "Uniform Rows Slide Easily (Soft & Malleable)"
                : "Mixed Atom Sizes Lock Layers (Hard Alloy)"}
            </text>
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3, 4, 5].map((col) => {
                const isImpurity =
                  material === "alloy" && ((row === 1 && col === 2) || (row === 0 && col === 4));
                const cx =
                  155 + col * 52 + (row === 0 ? slipShift : row === 1 ? slipShift * 0.4 : 0);
                const cy = 96 + row * 48;
                return (
                  <circle
                    key={`${row}-${col}`}
                    cx={cx}
                    cy={cy}
                    r={isImpurity ? 21 : 16}
                    fill={isImpurity ? "#F59E0B" : "#38BDF8"}
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                );
              }),
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Examples: Brass (Cu + Zn), Bronze (Cu + Sn), Steel (Fe + C).
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Crystal Lattice"
            value={material}
            onChange={setMaterial}
            options={[
              { id: "pure", label: "Pure Metal (Uniform)" },
              { id: "alloy", label: "Alloy (Mixed Sizes)" },
            ]}
          />
          <RangeControl
            label="Lateral Shear Stress"
            valueDisplay={`${shearForce} MPa`}
            min={0}
            max={100}
            step={5}
            value={shearForce}
            onChange={setShearForce}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        material === "alloy" ? "Disordered Planes Resist Sliding" : "Uniform Planes Slip Easily"
      }
      dynamicInsightBody={
        material === "alloy"
          ? "Oversized solute atoms jam the regular metallic rows, boosting yield strength over 3×."
          : "Identical metal cations roll smoothly over one another, letting pure gold or copper bend softly."
      }
      observationSummary={`${material}, shear=${shearForce}MPa -> slip=${slipShift.toFixed(1)}px`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 10. Crude Oil Fractional Distillation Tower
export function FossilFuelsFractionalIntroSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["fossil-fuels-fractional-intro"];
  const [selectedTray, setSelectedTray] = useState(1);
  const FRACTIONS = [
    {
      name: "Refinery Gas (C₁–C₄)",
      bp: "< 25°C",
      use: "Bottled LPG Cooking Fuel",
      y: 66,
      color: "#38BDF8",
    },
    {
      name: "Petrol / Gasoline (C₅–C₁₀)",
      bp: "40–175°C",
      use: "Car Engines",
      y: 102,
      color: "#10B981",
    },
    {
      name: "Kerosene / Jet Fuel (C₁₁–C₁₅)",
      bp: "175–250°C",
      use: "Aircraft Turbines",
      y: 138,
      color: "#F59E0B",
    },
    {
      name: "Diesel Fuel (C₁₅–C₂₀)",
      bp: "250–350°C",
      use: "Trucks & Trains",
      y: 174,
      color: "#FB923C",
    },
    {
      name: "Bitumen Residue (>C₃₅)",
      bp: "> 350°C",
      use: "Road Asphalt",
      y: 210,
      color: "#94A3B8",
    },
  ];
  const cur = FRACTIONS[selectedTray];
  const metrics: MetricSnapshot[] = [
    { label: "Fraction Selected", value: cur.name.split(" ")[0], unit: undefined },
    { label: "Boiling Range", value: cur.bp, unit: undefined },
    {
      label: "Primary Use",
      value: cur.use.split(" ")[0],
      unit: cur.use.split(" ").slice(1).join(" "),
    },
    { label: "Chain Length", value: cur.name.match(/\((.*?)\)/)?.[1] ?? "", unit: "carbons" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSelectedTray(1)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Fractional distillation column separating crude oil by boiling point"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Fractionating Tower · Cool Top (25°C) → Hot Furnace Base (380°C)
            </text>
            <rect
              x="195"
              y="48"
              width="120"
              height="196"
              rx="12"
              fill="#1E293B"
              stroke="#64748B"
              strokeWidth="2"
            />
            {FRACTIONS.map((f, idx) => (
              <g key={f.name} className="cursor-pointer" onClick={() => setSelectedTray(idx)}>
                <rect
                  x="200"
                  y={f.y - 12}
                  width="110"
                  height="26"
                  rx="4"
                  fill={f.color}
                  fillOpacity={selectedTray === idx ? 0.45 : 0.16}
                  stroke={selectedTray === idx ? "#FFFFFF" : f.color}
                />
                <line x1="315" y1={f.y} x2="365" y2={f.y} stroke={f.color} strokeWidth="3" />
                <text
                  x="374"
                  y={f.y + 4}
                  className={`text-[10.5px] font-mono ${selectedTray === idx ? "fill-slate-100 font-bold" : "fill-slate-400"}`}
                >
                  {f.name} ({f.bp})
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Shorter chains have weaker intermolecular attraction → lower boiling point → condense
          higher up the cool tower.
        </div>
      }
      controls={
        <RangeControl
          label="Inspect Tower Tray (Top → Bottom)"
          valueDisplay={cur.name}
          min={0}
          max={4}
          step={1}
          value={selectedTray}
          onChange={setSelectedTray}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={cur.name}
      dynamicInsightBody={`${cur.name} condenses at ${cur.bp} and is collected for ${cur.use.toLowerCase()}.`}
      observationSummary={`Tray ${cur.name} (${cur.bp}) -> ${cur.use}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
