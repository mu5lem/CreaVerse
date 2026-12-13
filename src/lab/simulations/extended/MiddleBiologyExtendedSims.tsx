import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Flower Anatomy, Pollination & Fertilization
export function FlowerPollinationFertilizationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["flower-pollination-fertilization"];
  const [stage, setStage] = useState(50);

  const stageLabel =
    stage < 30
      ? "1. Pollination: Pollen Lands on Sticky Stigma"
      : stage < 70
        ? "2. Pollen Tube Grows Down Style Toward Ovary"
        : "3. Fertilization: Sperm Fuses with Ovule → Seed & Fruit";

  const tubeLen = Math.min(1, Math.max(0, (stage - 20) / 55)) * 96;
  const seedScale = stage > 70 ? 1 + ((stage - 70) / 30) * 0.65 : 1;

  const metrics: MetricSnapshot[] = [
    { label: "Process Stage", value: `${stage}%`, unit: undefined },
    { label: "Pollen Tube Length", value: `${tubeLen.toFixed(0)}`, unit: "μm scale" },
    {
      label: "Ovule State",
      value: stage >= 70 ? "Fertilized (2n)" : "Unhaploid (n)",
      unit: undefined,
    },
    {
      label: "Ovary Fate",
      value: stage >= 85 ? "Swelling Fruit" : "Flower Ovary",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setStage(50)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Flower carpel pollination and ovule fertilization"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {stageLabel}
            </text>
            {/* Petals & Sepals */}
            <ellipse
              cx="205"
              cy="135"
              rx="58"
              ry="26"
              transform="rotate(-25 205 135)"
              fill="rgba(236,72,153,0.22)"
              stroke="#EC4899"
            />
            <ellipse
              cx="375"
              cy="135"
              rx="58"
              ry="26"
              transform="rotate(25 375 135)"
              fill="rgba(236,72,153,0.22)"
              stroke="#EC4899"
            />
            {/* Anther Filament */}
            <path d="M 225 215 Q 210 130 225 96" fill="none" stroke="#FBBF24" strokeWidth="3" />
            <ellipse cx="225" cy="92" rx="12" ry="7" fill="#F59E0B" />
            {/* Carpel: Stigma, Style, Ovary */}
            <path
              d="M 272 82 L 278 158 C 254 172, 256 226, 290 226 C 324 226, 326 172, 302 158 L 308 82 Z"
              fill="rgba(16,185,129,0.22)"
              stroke="#10B981"
              strokeWidth="2.5"
            />
            {/* Moving Pollen Grain */}
            <circle
              cx={stage < 25 ? 225 + (stage / 25) * 65 : 290}
              cy={stage < 25 ? 85 - Math.sin((stage / 25) * Math.PI) * 28 : 80}
              r="7"
              fill="#FACC15"
            />
            {/* Pollen Tube */}
            {stage >= 20 && (
              <line x1="290" y1="84" x2="290" y2={84 + tubeLen} stroke="#FACC15" strokeWidth="3" />
            )}
            {/* Ovule / Seed */}
            <ellipse
              cx="290"
              cy="195"
              rx={14 * seedScale}
              ry={17 * seedScale}
              fill={stage >= 70 ? "#F59E0B" : "#38BDF8"}
              fillOpacity="0.6"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Pollination = transfer from Anther to Stigma; Fertilization = nuclear fusion inside Ovule.
        </div>
      }
      controls={
        <RangeControl
          label="Reproduction Timeline"
          valueDisplay={`${stage}%`}
          min={0}
          max={100}
          step={2}
          value={stage}
          onChange={setStage}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={stageLabel}
      dynamicInsightBody="Pollen carries male nuclei down a microscopic tube through the carpel style into the ovule, turning the ovule into a seed and the surrounding ovary wall into a fruit."
      observationSummary={`Stage ${stage}% -> ${stageLabel}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Dichotomous Key & Vertebrate Classification
export function VertebraeInvertebrateKeySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["vertebrae-invertebrate-key"];
  const [backbone, setBackbone] = useState<"yes" | "no">("yes");
  const [warmBlooded, setWarmBlooded] = useState<"yes" | "no">("yes");
  const [covering, setCovering] = useState<"fur" | "feathers" | "scales" | "moist">("feathers");

  const result = useMemo(() => {
    if (backbone === "no")
      return {
        cls: "Arthropod / Invertebrate",
        traits: "Exoskeleton, jointed legs, no vertebral column",
      };
    if (warmBlooded === "yes") {
      return covering === "feathers"
        ? { cls: "Bird (Aves)", traits: "Endothermic, feathers, hollow bones, hard-shelled eggs" }
        : {
            cls: "Mammal (Mammalia)",
            traits: "Endothermic, hair/fur, mammary milk glands, live birth",
          };
    }
    if (covering === "moist")
      return {
        cls: "Amphibian",
        traits: "Ectothermic, moist permeable skin, aquatic larvae (gills → lungs)",
      };
    return covering === "scales"
      ? {
          cls: "Reptile / Fish",
          traits: "Ectothermic: dry scaly skin (Reptile lungs) vs wet scales (Fish gills)",
        }
      : { cls: "Reptile (Ectotherm)", traits: "Cold-blooded vertebrate with protective scales" };
  }, [backbone, covering, warmBlooded]);

  const metrics: MetricSnapshot[] = [
    { label: "Classified Group", value: result.cls.split(" ")[0], unit: undefined },
    {
      label: "Endoskeleton",
      value: backbone === "yes" ? "Vertebrate" : "Invertebrate",
      unit: undefined,
    },
    {
      label: "Thermoregulation",
      value:
        backbone === "no" ? "Ectothermic" : warmBlooded === "yes" ? "Warm-Blooded" : "Cold-Blooded",
      unit: undefined,
    },
    { label: "Body Covering", value: covering.toUpperCase(), unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBackbone("yes");
        setWarmBlooded("yes");
        setCovering("feathers");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Dichotomous key branching tree"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Dichotomous Classification Tree · Result: {result.cls}
            </text>
            <rect
              x="210"
              y="46"
              width="160"
              height="36"
              rx="8"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x="290"
              y="68"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              Has Backbone?
            </text>
            <line
              x1="250"
              y1="82"
              x2="155"
              y2="124"
              stroke={backbone === "yes" ? "#10B981" : "#475569"}
              strokeWidth="2.5"
            />
            <line
              x1="330"
              y1="82"
              x2="435"
              y2="124"
              stroke={backbone === "no" ? "#10B981" : "#475569"}
              strokeWidth="2.5"
            />
            <rect
              x="75"
              y="124"
              width="160"
              height="36"
              rx="8"
              fill={backbone === "yes" ? "rgba(16,185,129,0.2)" : "#1E293B"}
              stroke={backbone === "yes" ? "#10B981" : "#475569"}
            />
            <text
              x="155"
              y="146"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              Yes → Warm-Blooded?
            </text>
            <rect
              x="355"
              y="124"
              width="160"
              height="36"
              rx="8"
              fill={backbone === "no" ? "rgba(16,185,129,0.2)" : "#1E293B"}
              stroke={backbone === "no" ? "#10B981" : "#475569"}
            />
            <text
              x="435"
              y="146"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              No → Invertebrate
            </text>
            <rect
              x="145"
              y="198"
              width="290"
              height="44"
              rx="10"
              fill="rgba(245,158,11,0.2)"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="290"
              y="224"
              textAnchor="middle"
              className="fill-amber-200 text-[13px] font-mono font-bold"
            >
              {result.cls}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">{result.traits}</div>
      }
      controls={
        <>
          <ModeToggle
            label="1. Backbone Present?"
            value={backbone}
            onChange={setBackbone}
            options={[
              { id: "yes", label: "Vertebrate (Yes)" },
              { id: "no", label: "Invertebrate (No)" },
            ]}
          />
          {backbone === "yes" && (
            <>
              <ModeToggle
                label="2. Body Temperature"
                value={warmBlooded}
                onChange={setWarmBlooded}
                options={[
                  { id: "yes", label: "Warm-Blooded" },
                  { id: "no", label: "Cold-Blooded" },
                ]}
              />
              <ModeToggle
                label="3. Skin Covering"
                value={covering}
                onChange={setCovering}
                options={[
                  { id: "feathers", label: "Feathers" },
                  { id: "fur", label: "Hair / Fur" },
                  { id: "scales", label: "Scales" },
                  { id: "moist", label: "Moist Skin" },
                ]}
              />
            </>
          )}
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={result.cls}
      dynamicInsightBody={result.traits}
      observationSummary={`Backbone=${backbone}, Warm=${warmBlooded}, Covering=${covering} -> ${result.cls}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Human Teeth Types & Sugar Acid Decay
export function HumanTeethPlaqueDecaySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["human-teeth-plaque-decay"];
  const [sugarSnacks, setSugarSnacks] = useState(4);
  const [brushed, setBrushed] = useState(false);

  const plaquePh = brushed ? 6.9 : Math.max(4.1, 7.0 - sugarSnacks * 0.52);
  const decayRisk = plaquePh < 5.5;

  const metrics: MetricSnapshot[] = [
    { label: "Plaque pH", value: plaquePh.toFixed(1), unit: decayRisk ? "Acidic (<5.5)" : "Safe" },
    { label: "Sugar Attacks / Day", value: `${sugarSnacks}`, unit: "snacks" },
    { label: "Fluoride Brushing", value: brushed ? "Protected" : "Unbrushed", unit: undefined },
    {
      label: "Enamel Status",
      value: decayRisk ? "Demineralizing" : "Remineralizing",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSugarSnacks(4);
        setBrushed(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Human tooth types and enamel pH decay"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Human Dentition (Incisor · Canine · Premolar · Molar) · Plaque pH ={" "}
              {plaquePh.toFixed(1)}
            </text>
            {[
              { name: "Incisor (Cut)", x: 115, w: 36, h: 72 },
              { name: "Canine (Tear)", x: 225, w: 34, h: 82 },
              { name: "Premolar (Crush)", x: 335, w: 46, h: 68 },
              { name: "Molar (Grind)", x: 455, w: 62, h: 66 },
            ].map((t) => (
              <g key={t.name}>
                <rect
                  x={t.x - t.w / 2}
                  y={140 - t.h / 2}
                  width={t.w}
                  height={t.h}
                  rx="10"
                  fill="#F8FAFC"
                  stroke={decayRisk ? "#F43F5E" : "#38BDF8"}
                  strokeWidth="2.5"
                />
                {decayRisk && <circle cx={t.x + 6} cy="130" r="6" fill="#78350F" />}
                <text
                  x={t.x}
                  y="216"
                  textAnchor="middle"
                  className="fill-slate-300 text-[10px] font-mono"
                >
                  {t.name}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Critical enamel pH = 5.5. Fluoride toothpaste strengthens hydroxyapatite against bacterial
          acid.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Daily Sugary Snacks"
            valueDisplay={`${sugarSnacks} / day`}
            min={0}
            max={7}
            step={1}
            value={sugarSnacks}
            onChange={setSugarSnacks}
          />
          <ModeToggle
            label="Fluoride Brushing"
            value={brushed ? "yes" : "no"}
            onChange={(v) => setBrushed(v === "yes")}
            options={[
              { id: "no", label: "Unbrushed Plaque" },
              { id: "yes", label: "Brushed + Fluoride" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        decayRisk
          ? `Enamel Dissolving at pH ${plaquePh.toFixed(1)}`
          : `Healthy Enamel Balance (pH ${plaquePh.toFixed(1)})`
      }
      dynamicInsightBody="Incisors slice, canines grip, and broad molars grind food—while bacteria ferment leftover sugars into acid below critical pH 5.5."
      observationSummary={`Snacks=${sugarSnacks}, brushed=${brushed} -> pH=${plaquePh.toFixed(1)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Yeast Respiration & Bread Dough CO2 Balloon
export function MicrobesYeastFermentationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["microbes-yeast-fermentation"];
  const [tempC, setTempC] = useState(37);
  const [sugarG, setSugarG] = useState(15);

  const enzymeFactor = tempC > 58 ? 0 : Math.exp(-Math.pow((tempC - 38) / 14, 2));
  const co2Ml = Math.round(enzymeFactor * sugarG * 16);

  const metrics: MetricSnapshot[] = [
    { label: "Bath Temperature", value: `${tempC}`, unit: "°C" },
    { label: "CO₂ Gas Volume", value: `${co2Ml}`, unit: "mL" },
    {
      label: "Yeast Enzyme Activity",
      value: tempC > 58 ? "DENATURED" : `${Math.round(enzymeFactor * 100)}%`,
      unit: undefined,
    },
    { label: "Byproduct", value: "Ethanol + CO₂", unit: "Anaerobic" },
  ];

  const balloonR = 16 + (co2Ml / 320) * 44;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTempC(37);
        setSugarG(15);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Yeast fermentation flask inflating CO2 balloon"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Anaerobic Yeast Flask · T = {tempC}°C · Sugar = {sugarG} g → {co2Ml} mL CO₂
            </text>
            <ellipse
              cx="290"
              cy={112 - balloonR * 0.6}
              rx={balloonR}
              ry={balloonR * 1.15}
              fill="rgba(245,158,11,0.35)"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <path
              d="M 272 130 L 272 160 L 232 232 L 348 232 L 308 160 L 308 130 Z"
              fill="rgba(251,191,36,0.16)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="212"
              textAnchor="middle"
              className="fill-amber-200 text-[10.5px] font-mono"
            >
              Yeast + Sugar Broth
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Optimal yeast fermentation peaks near 37–39°C; boiling above 60°C denatures zymase enzymes
          permanently.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Water Bath Temperature"
            valueDisplay={`${tempC} °C`}
            min={5}
            max={70}
            step={1}
            value={tempC}
            onChange={setTempC}
          />
          <RangeControl
            label="Glucose / Sugar Added"
            valueDisplay={`${sugarG} g`}
            min={2}
            max={20}
            step={1}
            value={sugarG}
            onChange={setSugarG}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        tempC > 58 ? "Enzymes Denatured Above 58°C!" : `CO₂ Production: ${co2Ml} mL`
      }
      dynamicInsightBody={
        tempC > 58
          ? "Excess heat unfolded yeast enzymes, stopping fermentation completely."
          : `Yeast ferments ${sugarG} g of glucose at ${tempC}°C to release ${co2Ml} mL of trapped CO₂ bubbles.`
      }
      observationSummary={`T=${tempC}°C, sugar=${sugarG}g -> CO2=${co2Ml}mL`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Pupil Reflex & Iris Light Adaptation
export function HumanEyePupilReflexSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["human-eye-pupil-reflex"];
  const [luxPct, setLuxPct] = useState(50);

  const pupilMm = 8.0 - (luxPct / 100) * 6.0; // 8mm dark -> 2mm bright
  const pupilR = 6 + (pupilMm / 8) * 28;

  const metrics: MetricSnapshot[] = [
    {
      label: "Light Intensity",
      value: `${luxPct}%`,
      unit: luxPct > 65 ? "Bright Sun" : luxPct < 30 ? "Dim Night" : "Indoor",
    },
    { label: "Pupil Diameter", value: pupilMm.toFixed(1), unit: "mm" },
    { label: "Circular Muscles", value: luxPct > 55 ? "CONTRACTED" : "Relaxed", unit: undefined },
    { label: "Radial Muscles", value: luxPct < 45 ? "CONTRACTED" : "Relaxed", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setLuxPct(50)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Iris muscle contraction and pupil diameter reflex"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Antagonistic Iris Reflex · Light = {luxPct}% → Pupil = {pupilMm.toFixed(1)} mm
            </text>
            <circle
              cx="290"
              cy="144"
              r="78"
              fill="#0EA5E9"
              fillOpacity="0.28"
              stroke="#38BDF8"
              strokeWidth="3"
            />
            <circle
              cx="290"
              cy="144"
              r={pupilR}
              fill="#020617"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <text
              x="290"
              y="246"
              textAnchor="middle"
              className="fill-slate-300 text-[10.5px] font-mono"
            >
              {luxPct > 55
                ? "Circular muscles squeeze pupil small to protect photoreceptors"
                : "Radial muscles pull iris outward to admit maximum photons"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Retina → Optic Nerve → Brainstem → Motor Neuron → Iris Muscles (involuntary reflex).
        </div>
      }
      controls={
        <RangeControl
          label="Ambient Brightness"
          valueDisplay={`${luxPct}%`}
          min={0}
          max={100}
          step={5}
          value={luxPct}
          onChange={setLuxPct}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`Pupil Adjusted to ${pupilMm.toFixed(1)} mm`}
      dynamicInsightBody={`At ${luxPct}% light intensity, antagonistic iris muscles automatically hold pupil diameter at ${pupilMm.toFixed(1)} mm.`}
      observationSummary={`Light=${luxPct}% -> Pupil=${pupilMm.toFixed(1)}mm`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Leaf Cross-Section, Guard Cells & Stomata
export function LeafStomataTranspirationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["leaf-stomata-transpiration"];
  const [sunlight, setSunlight] = useState(true);
  const [watered, setWatered] = useState(true);

  const open = sunlight && watered;
  const poreGap = open ? 18 : 2;
  const co2In = open ? 100 : 8;
  const waterLoss = open ? 85 : 5;

  const metrics: MetricSnapshot[] = [
    { label: "Stomatal Pore", value: open ? "OPEN (Turgid)" : "CLOSED (Flaccid)", unit: undefined },
    { label: "CO₂ Uptake", value: `${co2In}%`, unit: "photosynthesis" },
    { label: "Transpiration Loss", value: `${waterLoss}%`, unit: "H₂O vapor" },
    { label: "Guard Cell State", value: watered ? "High Turgor" : "Wilting", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setSunlight(true);
        setWatered(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Leaf guard cells opening and closing stomatal pore"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Leaf Stomata ·{" "}
              {open ? "Day + Watered → Turgid Guard Cells Open Pore" : "Closed to Conserve Water"}
            </text>
            <ellipse
              cx={290 - 24 - poreGap / 2}
              cy="145"
              rx="22"
              ry="52"
              fill="#10B981"
              fillOpacity="0.4"
              stroke="#10B981"
              strokeWidth="3"
            />
            <ellipse
              cx={290 + 24 + poreGap / 2}
              cy="145"
              rx="22"
              ry="52"
              fill="#10B981"
              fillOpacity="0.4"
              stroke="#10B981"
              strokeWidth="3"
            />
            {open && (
              <>
                <text
                  x="290"
                  y="138"
                  textAnchor="middle"
                  className="fill-sky-300 text-[10.5px] font-mono"
                >
                  CO₂ ↓
                </text>
                <text
                  x="290"
                  y="164"
                  textAnchor="middle"
                  className="fill-amber-300 text-[10.5px] font-mono"
                >
                  H₂O / O₂ ↑
                </text>
              </>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Potassium ions (K⁺) pump into guard cells in daylight, drawing water in by osmosis so
          cells bow open.
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Light Condition"
            value={sunlight ? "day" : "night"}
            onChange={(v) => setSunlight(v === "day")}
            options={[
              { id: "day", label: "Daylight" },
              { id: "night", label: "Night" },
            ]}
          />
          <ModeToggle
            label="Soil Water Supply"
            value={watered ? "wet" : "dry"}
            onChange={(v) => setWatered(v === "wet")}
            options={[
              { id: "wet", label: "Well Watered" },
              { id: "dry", label: "Drought Stress" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        open ? "Stomata Open for Gas Exchange" : "Stomata Closed — Drought / Night Protection"
      }
      dynamicInsightBody={
        open
          ? "Turgid guard cells bow outward, admitting CO₂ for chloroplasts while releasing O₂ and water vapor."
          : "Without both light and sufficient turgor water, guard cells flatten shut to prevent dehydration."
      }
      observationSummary={`Light=${sunlight}, Water=${watered} -> Pore ${open ? "OPEN" : "CLOSED"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Desert, Arctic & Rainforest Adaptations
export function EcosystemAdaptationsBiomesSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["ecosystem-adaptations-biomes"];
  const [biome, setBiome] = useState<"arctic" | "desert" | "rainforest">("desert");

  const BIOMES = {
    arctic: {
      title: "Arctic Tundra (−25°C)",
      animal: "Arctic Fox (Compact Ears, Thick Fur)",
      sav: "Low SA:V",
      key: "Small ears & thick white blubber/fur trap body heat and provide snow camouflage.",
    },
    desert: {
      title: "Hot Desert (+44°C)",
      animal: "Fennec Fox & Saguaro Cactus (Spines)",
      sav: "High SA:V",
      key: "Giant vascular ears radiate excess heat; cactus spines replace broad leaves to slash water loss.",
    },
    rainforest: {
      title: "Tropical Rainforest (+28°C)",
      animal: "Drip-Tip Leaves & Epiphytes",
      sav: "Broad Canopy",
      key: "Waxy drip-tip leaves shed heavy daily rain fast so fungi and algae do not rot leaf surfaces.",
    },
  };
  const info = BIOMES[biome];

  const metrics: MetricSnapshot[] = [
    { label: "Biome", value: biome.toUpperCase(), unit: undefined },
    { label: "Surface-Area : Vol", value: info.sav, unit: undefined },
    { label: "Key Specimen", value: info.animal.split(" ")[0], unit: info.animal.split(" ")[1] },
    {
      label: "Survival Strategy",
      value:
        biome === "arctic"
          ? "Conserve Heat"
          : biome === "desert"
            ? "Conserve Water"
            : "Shed Rain / Seek Light",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setBiome("desert")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Biome structural adaptations comparison"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.title} · {info.animal}
            </text>
            <circle
              cx="290"
              cy="148"
              r={biome === "arctic" ? 56 : biome === "desert" ? 38 : 48}
              fill={biome === "arctic" ? "#E2E8F0" : biome === "desert" ? "#F59E0B" : "#10B981"}
              fillOpacity="0.25"
              stroke={biome === "arctic" ? "#E2E8F0" : biome === "desert" ? "#F59E0B" : "#10B981"}
              strokeWidth="2.5"
            />
            {biome === "desert" && (
              <>
                <polygon
                  points="260,115 240,56 280,104"
                  fill="rgba(245,158,11,0.35)"
                  stroke="#F59E0B"
                  strokeWidth="2"
                />
                <polygon
                  points="320,115 340,56 300,104"
                  fill="rgba(245,158,11,0.35)"
                  stroke="#F59E0B"
                  strokeWidth="2"
                />
              </>
            )}
            <text
              x="290"
              y="152"
              textAnchor="middle"
              className="fill-slate-100 text-[12px] font-mono font-semibold"
            >
              {info.sav}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">{info.key}</div>
      }
      controls={
        <ModeToggle
          label="Select Biome"
          value={biome}
          onChange={setBiome}
          columns={3}
          options={[
            { id: "arctic", label: "Arctic" },
            { id: "desert", label: "Desert" },
            { id: "rainforest", label: "Rainforest" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={info.title}
      dynamicInsightBody={info.key}
      observationSummary={`${biome} -> ${info.sav} (${info.animal})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. Biomagnification & Trophic Toxin Pyramid
export function FoodChainBioaccumulationSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["food-chain-bioaccumulation"];
  const [basePpm, setBasePpm] = useState(0.04);
  const [factor, setFactor] = useState(10);

  const levels = [
    { name: "Phytoplankton", ppm: basePpm },
    { name: "Zooplankton", ppm: basePpm * factor },
    { name: "Small Fish", ppm: basePpm * factor * factor },
    { name: "Apex Osprey Eagle", ppm: basePpm * factor * factor * factor },
  ];

  const metrics: MetricSnapshot[] = [
    { label: "Water / Algae Base", value: basePpm.toFixed(2), unit: "ppm" },
    { label: "Small Fish", value: levels[2].ppm.toFixed(1), unit: "ppm" },
    { label: "Apex Predator", value: levels[3].ppm.toFixed(0), unit: "ppm" },
    { label: "Amplification", value: `${Math.pow(factor, 3)}×`, unit: "trophic rise" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBasePpm(0.04);
        setFactor(10);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Biomagnification pyramid showing toxin rise up food chain"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Biomagnification · Apex Predator Reaches {levels[3].ppm.toFixed(1)} ppm (
              {Math.pow(factor, 3)}× Water Base)
            </text>
            {levels.map((lvl, idx) => {
              const y = 212 - idx * 48;
              const w = 340 - idx * 65;
              const x = 290 - w / 2;
              return (
                <g key={lvl.name}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height="36"
                    rx="6"
                    fill={idx === 3 ? "rgba(244,63,94,0.35)" : "rgba(56,189,248,0.2)"}
                    stroke={idx === 3 ? "#F43F5E" : "#38BDF8"}
                  />
                  <text
                    x="290"
                    y={y + 22}
                    textAnchor="middle"
                    className="fill-slate-100 text-[11px] font-mono font-semibold"
                  >
                    {lvl.name}: {lvl.ppm < 1 ? lvl.ppm.toFixed(2) : lvl.ppm.toFixed(1)} ppm
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)]">
          Persistent fat-soluble pollutants (DDT, mercury, microplastics) accumulate at every
          trophic meal.
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Base Toxin Level (Plankton)"
            valueDisplay={`${basePpm.toFixed(2)} ppm`}
            min={0.01}
            max={0.1}
            step={0.01}
            value={basePpm}
            onChange={setBasePpm}
          />
          <RangeControl
            label="Trophic Concentration Multiplier"
            valueDisplay={`${factor}× per step`}
            min={4}
            max={15}
            step={1}
            value={factor}
            onChange={setFactor}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Biomagnification Factor: ${Math.pow(factor, 3)}×`}
      dynamicInsightBody={`Even a tiny ${basePpm.toFixed(2)} ppm pollutant trace magnifies across three feeding steps to ${levels[3].ppm.toFixed(1)} ppm inside top predators.`}
      observationSummary={`base=${basePpm}, factor=${factor}x -> apex=${levels[3].ppm.toFixed(1)} ppm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
