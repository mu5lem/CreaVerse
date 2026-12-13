import React, { useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Human Brain Regions & Thermoregulation
export function HumanBrainLobesHomeostasisSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["human-brain-lobes-homeostasis"];
  const [region, setRegion] = useState<"cerebrum" | "cerebellum" | "medulla" | "hypothalamus">(
    "hypothalamus",
  );
  const [ambientC, setAmbientC] = useState(38);

  const REGIONS = {
    cerebrum: {
      label: "Cerebrum",
      role: "Conscious thought, memory, voluntary movement & senses",
      cx: 245,
      cy: 105,
    },
    cerebellum: {
      label: "Cerebellum",
      role: "Posture, balance & fine motor coordination",
      cx: 345,
      cy: 175,
    },
    medulla: {
      label: "Medulla Oblongata",
      role: "Involuntary breathing rate, heartbeat & blood pressure",
      cx: 300,
      cy: 205,
    },
    hypothalamus: {
      label: "Hypothalamus",
      role: "Thermoregulation thermostat & water balance (ADH)",
      cx: 265,
      cy: 145,
    },
  };
  const info = REGIONS[region];
  const response =
    ambientC > 34
      ? "Vasodilation + Sweating"
      : ambientC < 15
        ? "Vasoconstriction + Shivering"
        : "Basal Equilibrium";

  const metrics: MetricSnapshot[] = [
    { label: "Active Brain Region", value: info.label, unit: undefined },
    { label: "Ambient Temp", value: `${ambientC}`, unit: "°C" },
    { label: "Core Target Temp", value: "37.0", unit: "°C" },
    { label: "Skin Response", value: response, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRegion("hypothalamus");
        setAmbientC(38);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Brain functional regions and skin thermoregulation feedback"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {info.label}: {info.role}
            </text>
            {/* Brain silhouette */}
            <ellipse
              cx="265"
              cy="118"
              rx="108"
              ry="68"
              fill="rgba(56,189,248,0.14)"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <circle
              cx="345"
              cy="175"
              r="34"
              fill="rgba(16,185,129,0.14)"
              stroke="#10B981"
              strokeWidth="2"
            />
            <rect
              x="288"
              y="172"
              width="24"
              height="62"
              rx="10"
              fill="rgba(245,158,11,0.16)"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            {/* Highlight Selected */}
            <circle
              cx={info.cx}
              cy={info.cy}
              r="18"
              fill="#F43F5E"
              fillOpacity="0.45"
              stroke="#F43F5E"
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="258"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              Ambient {ambientC}°C → Hypothalamus triggers: {response}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Negative Feedback Loop keeps core enzyme temperature near 37.0°C</span>
          <span>Evaporation of sweat removes latent heat</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Inspect Brain Center"
            value={region}
            onChange={setRegion}
            options={[
              { id: "cerebrum", label: "Cerebrum" },
              { id: "cerebellum", label: "Cerebellum" },
              { id: "medulla", label: "Medulla" },
              { id: "hypothalamus", label: "Hypothalamus" },
            ]}
          />
          <RangeControl
            label="Ambient Environment Temp"
            valueDisplay={`${ambientC} °C`}
            min={0}
            max={45}
            step={1}
            value={ambientC}
            onChange={setAmbientC}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${info.label} Coordination`}
      dynamicInsightBody={`${info.role}. At ${ambientC}°C ambient temperature, hypothalamus blood sensors initiate ${response.toLowerCase()} to hold core temperature at 37°C.`}
      observationSummary={`Region=${info.label}, Ambient=${ambientC}°C -> ${response}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Blood Glucose Homeostasis: Insulin vs Glucagon
export function HormonesInsulinGlucagonSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["hormones-insulin-glucagon"];
  const [mealG, setMealG] = useState(85);
  const [type1Diabetes, setType1Diabetes] = useState(false);

  const initialMgDl = 88 + mealG * 0.95;
  const finalMgDl = type1Diabetes ? initialMgDl : Math.round(92 + mealG * 0.14);
  const dominant =
    initialMgDl > 110
      ? type1Diabetes
        ? "No Insulin Produced!"
        : "Insulin (Lowers Blood Sugar)"
      : "Glucagon (Raises Blood Sugar)";

  const metrics: MetricSnapshot[] = [
    { label: "Post-Meal Peak", value: `${initialMgDl.toFixed(0)}`, unit: "mg/dL" },
    { label: "Regulated Blood Glucose", value: `${finalMgDl}`, unit: "mg/dL" },
    { label: "Dominant Pancreas Hormone", value: dominant, unit: undefined },
    {
      label: "Liver Glycogen Flow",
      value: type1Diabetes
        ? "Glucose Stays in Blood"
        : initialMgDl > 110
          ? "Glucose → Glycogen"
          : "Glycogen → Glucose",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMealG(85);
        setType1Diabetes(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Blood glucose homeostasis curve with insulin and glucagon"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {type1Diabetes
                ? "TYPE 1 DIABETES MODEL (Insulin Deficient)"
                : "HEALTHY PANCREAS FEEDBACK"}{" "}
              · Final = {finalMgDl} mg/dL
            </text>
            <rect x="52" y="136" width="476" height="44" fill="rgba(16,185,129,0.14)" />
            <text x="60" y="156" className="fill-emerald-400 text-[10px] font-mono">
              Target Homeostatic Band (75–110 mg/dL)
            </text>
            <polyline
              fill="none"
              stroke={type1Diabetes ? "#F43F5E" : "#38BDF8"}
              strokeWidth="3"
              points={`60,165 180,${220 - initialMgDl * 0.72} 340,${220 - finalMgDl * 0.72} 510,${220 - finalMgDl * 0.72}`}
            />
            <text
              x="290"
              y="252"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono"
            >
              {dominant}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Insulin: stimulates liver/muscle glucose uptake &amp; glycogen storage</span>
          <span>Glucagon: triggers glycogenolysis during fasting</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Carbohydrate Intake"
            valueDisplay={`${mealG} g`}
            min={0}
            max={140}
            step={5}
            value={mealG}
            onChange={setMealG}
          />
          <ModeToggle
            label="Pancreatic β-Cell State"
            value={type1Diabetes ? "t1d" : "healthy"}
            onChange={(v) => setType1Diabetes(v === "t1d")}
            options={[
              { id: "healthy", label: "Normal Insulin Secretion" },
              { id: "t1d", label: "Type 1 Diabetes (No Insulin)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        type1Diabetes ? "Hyperglycemia Without Insulin" : "Negative Feedback Restores Normoglycemia"
      }
      dynamicInsightBody={
        type1Diabetes
          ? `After ${mealG} g carbs, glucose climbs to ${finalMgDl} mg/dL and cannot enter cells efficiently without exogenous insulin.`
          : `Pancreatic β-cells secrete insulin to convert excess blood glucose into insoluble liver glycogen, stabilizing blood near ${finalMgDl} mg/dL.`
      }
      observationSummary={`Meal=${mealG}g, T1D=${type1Diabetes} -> Glucose=${finalMgDl} mg/dL`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Nitrogen Fixation & Legume Root Symbiosis
export function NitrogenFixationSymbiosisSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["nitrogen-fixation-symbiosis"];
  const [rhizobiumOn, setRhizobiumOn] = useState(true);
  const [denitrifyingActive, setDenitrifyingActive] = useState(false);

  const nitrateIndex = Math.max(
    10,
    Math.min(100, 35 + (rhizobiumOn ? 50 : 0) - (denitrifyingActive ? 35 : 0)),
  );

  const metrics: MetricSnapshot[] = [
    {
      label: "Rhizobium Nodules",
      value: rhizobiumOn ? "Fixing N₂ → NH₄⁺" : "Absent",
      unit: undefined,
    },
    { label: "Soil Nitrate Pool", value: `${nitrateIndex}`, unit: "mg/kg" },
    {
      label: "Denitrification Loss",
      value: denitrifyingActive ? "High (Waterlogged)" : "Minimal",
      unit: undefined,
    },
    {
      label: "Crop Protein Growth",
      value: nitrateIndex >= 60 ? "Lush Green" : "Nitrogen Deficient",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRhizobiumOn(true);
        setDenitrifyingActive(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Nitrogen fixation cycle in legume roots"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Atmospheric N₂ (78% air) → NH₄⁺ → NO₂⁻ → NO₃⁻ · Available Nitrate = {nitrateIndex}{" "}
              mg/kg
            </text>
            <rect
              x="40"
              y="128"
              width="500"
              height="114"
              rx="8"
              fill={denitrifyingActive ? "rgba(14,116,144,0.28)" : "rgba(120,53,15,0.35)"}
              stroke="#78350F"
              strokeWidth="1.5"
            />
            {/* Legume stem + roots */}
            <line x1="290" y1="64" x2="290" y2="215" stroke="#10B981" strokeWidth="5" />
            <ellipse
              cx="268"
              cy="86"
              rx="22"
              ry="12"
              fill={nitrateIndex >= 60 ? "#10B981" : "#CA8A04"}
            />
            <ellipse
              cx="312"
              cy="86"
              rx="22"
              ry="12"
              fill={nitrateIndex >= 60 ? "#10B981" : "#CA8A04"}
            />
            {rhizobiumOn &&
              [155, 180, 200].map((y, i) => (
                <circle key={i} cx={i % 2 === 0 ? 278 : 302} cy={y} r="7" fill="#F59E0B" />
              ))}
            <text
              x="290"
              y="262"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              {rhizobiumOn
                ? "Mutualistic Rhizobium root nodules supply ammonia directly to plant amino acids"
                : "No root nodules: plant relies on decomposers & nitrifiers"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Nitrifying Bacteria (Nitrosomonas/Nitrobacter) require O₂</span>
          <span>Waterlogged anaerobic soil favors denitrifying bacteria</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Legume Root Symbiosis"
            value={rhizobiumOn ? "yes" : "no"}
            onChange={(v) => setRhizobiumOn(v === "yes")}
            options={[
              { id: "yes", label: "Rhizobium Present" },
              { id: "no", label: "No Legume Symbionts" },
            ]}
          />
          <ModeToggle
            label="Soil Aeration"
            value={denitrifyingActive ? "wet" : "aerated"}
            onChange={(v) => setDenitrifyingActive(v === "wet")}
            options={[
              { id: "aerated", label: "Well-Aerated Soil" },
              { id: "wet", label: "Waterlogged (Denitrifiers)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Soil Fertility Depends on Aerobic Nitrogen Fixers"
      dynamicInsightBody="Plants cannot split triple-bonded atmospheric N≡N directly; nitrogen-fixing bacteria and lightning convert it into soluble nitrate ions for amino acid synthesis."
      observationSummary={`Rhizobium=${rhizobiumOn}, Waterlogged=${denitrifyingActive} -> Nitrate=${nitrateIndex}mg/kg`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Heart Valves, Lub-Dub & ECG Pulse Wave
export function HeartValvesEcgPulseHsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["heart-valves-ecg-pulse-hs"];
  const [bpm, setBpm] = useState(72);
  const [phase, setPhase] = useState<"atrial" | "ventricular" | "diastole">("ventricular");

  const cardiacOutputLMin = ((bpm * 70) / 1000).toFixed(2);
  const avValves = phase === "ventricular" ? 'CLOSED ("LUB")' : "OPEN";
  const slValves = phase === "ventricular" ? "OPEN (Ejecting)" : 'CLOSED ("DUB")';

  const metrics: MetricSnapshot[] = [
    { label: "Heart Rate", value: `${bpm}`, unit: "BPM" },
    { label: "Cardiac Output", value: cardiacOutputLMin, unit: "L/min (SV=70mL)" },
    { label: "AV Valves (Tricuspid/Mitral)", value: avValves, unit: undefined },
    { label: "Semilunar Valves", value: slValves, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBpm(72);
        setPhase("ventricular");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Cardiac cycle valves and ECG trace"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Phase: {phase.toUpperCase()} · AV Valves: {avValves} · Semilunar: {slValves}
            </text>
            {/* ECG trace */}
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2.6"
              points="40,120 110,120 130,104 150,120 180,120 192,136 205,54 220,148 232,120 270,120 295,96 325,120 400,120 420,104 440,120 475,136 488,54 502,148 515,120 550,120"
            />
            <text x="140" y="92" className="fill-sky-300 text-[10px] font-mono">
              P (Atrial)
            </text>
            <text
              x="205"
              y="44"
              textAnchor="middle"
              className="fill-rose-300 text-[10px] font-mono"
            >
              QRS (Ventricular Systole)
            </text>
            <text
              x="310"
              y="84"
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-mono"
            >
              T (Diastole)
            </text>
            <text
              x="290"
              y="222"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              {phase === "ventricular"
                ? 'Ventricles contract → AV snap shut ("LUB") → Blood blasts open semilunar valves'
                : phase === "atrial"
                  ? "Atria squeeze blood down through open AV valves into ventricles"
                  : 'Relaxed ventricles refill passively · Semilunar snap shut ("DUB") prevents backflow'}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Cardiac Output = Stroke Volume × Heart Rate</span>
          <span>Cycle Length = {(60 / bpm).toFixed(2)} s/beat</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Freeze Cardiac Phase"
            value={phase}
            onChange={setPhase}
            columns={3}
            options={[
              { id: "atrial", label: "Atrial Systole" },
              { id: "ventricular", label: "Ventricular Systole" },
              { id: "diastole", label: "Diastole" },
            ]}
          />
          <RangeControl
            label="Heart Rate (SA Node)"
            valueDisplay={`${bpm} BPM`}
            min={50}
            max={180}
            step={2}
            value={bpm}
            onChange={setBpm}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="One-Way Valve Mechanics Prevent Backflow"
      dynamicInsightBody="Heart sounds come from closing valves—not muscle contractions. 'Lub' marks AV closure at ventricular systole start; 'Dub' marks semilunar closure at diastole start."
      observationSummary={`Phase=${phase}, BPM=${bpm} -> Output=${cardiacOutputLMin}L/min`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Aerobic vs Anaerobic Respiration & Oxygen Debt
export function RespirationAerobicAnaerobicSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["respiration-aerobic-anaerobic"];
  const [intensity, setIntensity] = useState(72);

  const aerobicAtp = Math.min(36, Math.round(36 * (1 - Math.max(0, intensity - 60) / 110)));
  const lactatePct = Math.max(0, Math.round((intensity - 55) * 2.2));

  const metrics: MetricSnapshot[] = [
    { label: "Exercise Intensity", value: `${intensity}%`, unit: "VO₂ Demand" },
    {
      label: "ATP / Glucose",
      value: intensity <= 55 ? "36–38 ATP" : "Mix + 2 ATP Anaerobic",
      unit: undefined,
    },
    { label: "Lactic Acid Buildup", value: `${lactatePct}%`, unit: "Muscle Fatigue" },
    {
      label: "Oxygen Debt Status",
      value: intensity > 60 ? "EPOC Repay Needed" : "Steady Aerobic",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setIntensity(72)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Aerobic vs anaerobic respiration ATP and lactate bars"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Sprint Effort = {intensity}% · Aerobic ATP Share vs Lactic Acid Oxygen Debt
            </text>
            <text x="48" y="92" className="fill-emerald-300 text-[11.5px] font-mono">
              Aerobic ATP Yield ({aerobicAtp}/36)
            </text>
            <rect x="48" y="102" width="480" height="28" rx="6" fill="#1E293B" />
            <rect
              x="48"
              y="102"
              width={(480 * aerobicAtp) / 36}
              height="28"
              rx="6"
              fill="#10B981"
            />
            <text x="48" y="170" className="fill-rose-300 text-[11.5px] font-mono">
              Anaerobic Lactic Acid Debt ({lactatePct}%)
            </text>
            <rect x="48" y="180" width="480" height="28" rx="6" fill="#1E293B" />
            <rect
              x="48"
              y="180"
              width={(480 * Math.min(100, lactatePct)) / 100}
              height="28"
              rx="6"
              fill="#F43F5E"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Aerobic: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O (~36 ATP)</span>
          <span>Anaerobic Muscle: C₆H₁₂O₆ → 2 Lactic Acid (2 ATP)</span>
        </div>
      }
      controls={
        <RangeControl
          label="Muscle Exercise Intensity"
          valueDisplay={`${intensity}%`}
          min={10}
          max={100}
          step={5}
          value={intensity}
          onChange={setIntensity}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        intensity > 60
          ? "Oxygen Deficit Triggers Lactic Fermentation"
          : "Complete Aerobic Oxidation"
      }
      dynamicInsightBody="When muscle ATP demand outruns capillary O₂ delivery, glycolysis keeps producing 2 ATP rapidly while accumulating lactic acid—repaid post-sprint by heavy breathing."
      observationSummary={`Intensity=${intensity}% -> Lactate=${lactatePct}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Quadrat Sampling & Population Ecology
export function EcologyQuadratSamplingSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["ecology-quadrat-sampling"];
  const [quadrats, setQuadrats] = useState(6);
  const [meadowArea, setMeadowArea] = useState(400);

  const COUNTS = [4, 7, 5, 8, 6, 4, 9, 5, 6, 7, 5, 8];
  const sampleSlice = COUNTS.slice(0, quadrats);
  const meanPerM2 = sampleSlice.reduce((a, b) => a + b, 0) / sampleSlice.length;
  const estPop = Math.round(meanPerM2 * meadowArea);

  const metrics: MetricSnapshot[] = [
    { label: "Quadrats Sampled (1 m²)", value: `${quadrats}`, unit: "random throws" },
    { label: "Mean Density", value: meanPerM2.toFixed(2), unit: "daisies / m²" },
    { label: "Meadow Area", value: `${meadowArea}`, unit: "m²" },
    { label: "Estimated Population", value: `${estPop.toLocaleString()}`, unit: "plants" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setQuadrats(6);
        setMeadowArea(400);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Random quadrat sampling meadow grid"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Random 1 m² Quadrats ({quadrats}) · Mean = {meanPerM2.toFixed(2)}/m² → Est.{" "}
              {estPop.toLocaleString()} individuals
            </text>
            <rect
              x="64"
              y="42"
              width="452"
              height="202"
              rx="8"
              fill="rgba(16,185,129,0.12)"
              stroke="#10B981"
              strokeWidth="1.5"
            />
            {sampleSlice.map((cnt, i) => {
              const qx = 92 + (i % 4) * 102;
              const qy = 62 + Math.floor(i / 4) * 58;
              return (
                <g key={i}>
                  <rect
                    x={qx}
                    y={qy}
                    width="64"
                    height="44"
                    fill="rgba(245,158,11,0.16)"
                    stroke="#F59E0B"
                    strokeWidth="1.8"
                  />
                  <text
                    x={qx + 32}
                    y={qy + 26}
                    textAnchor="middle"
                    className="fill-amber-200 text-[11px] font-mono font-bold"
                  >
                    Q{i + 1}: {cnt}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Formula: N = Mean Quadrat Count × (Total Area / Quadrat Area)</span>
          <span>More random quadrats reduce sampling error</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Number of 1 m² Quadrats"
            valueDisplay={`${quadrats}`}
            min={2}
            max={12}
            step={1}
            value={quadrats}
            onChange={setQuadrats}
          />
          <RangeControl
            label="Total Field Area"
            valueDisplay={`${meadowArea} m²`}
            min={100}
            max={1000}
            step={50}
            value={meadowArea}
            onChange={setMeadowArea}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Random Sampling Prevents Human Placement Bias"
      dynamicInsightBody={`Averaging ${quadrats} random 1 m² quadrats yields ${meanPerM2.toFixed(2)} plants/m², scaling smoothly to ~${estPop.toLocaleString()} plants across the ${meadowArea} m² habitat.`}
      observationSummary={`Quadrats=${quadrats}, Area=${meadowArea}m2 -> Est=${estPop}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Somatic Cloning vs Tissue Culture
export function CloningSelectiveBreedingSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["cloning-selective-breeding"];
  const [method, setMethod] = useState<"scnt" | "tissue">("scnt");

  const metrics: MetricSnapshot[] = [
    {
      label: "Technique",
      value: method === "scnt" ? "Animal SCNT (Dolly)" : "Plant Micropropagation",
      unit: undefined,
    },
    { label: "Genetic Identity", value: "100% Identical", unit: "to Donor Nucleus" },
    { label: "Division Type", value: "Mitosis Only", unit: "No Meiosis" },
    { label: "Variation Risk", value: "Low Diversity", unit: "Vulnerable to Disease" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setMethod("scnt")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Somatic cell nuclear transfer and plant tissue culture flow"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {method === "scnt"
                ? "SOMATIC CELL NUCLEAR TRANSFER (SCNT)"
                : "PLANT TISSUE CULTURE MICROPROPAGATION"}
            </text>
            {[
              method === "scnt" ? "1. Donor Body Cell (2n)" : "1. Explant Leaf Tip",
              method === "scnt" ? "2. Enucleated Egg Cell" : "2. Sterile Agar + Auxin",
              method === "scnt" ? "3. Electric Fuse → Embryo" : "3. Callus Clumps Split",
              method === "scnt" ? "4. Surrogate → Exact Clone" : "4. 100s Identical Plantlets",
            ].map((step, i) => (
              <g key={i}>
                <rect
                  x={32 + i * 134}
                  y="92"
                  width="118"
                  height="86"
                  rx="10"
                  fill="rgba(16,185,129,0.16)"
                  stroke="#10B981"
                  strokeWidth="2"
                />
                <text
                  x={91 + i * 134}
                  y="140"
                  textAnchor="middle"
                  className="fill-emerald-200 text-[10px] font-mono font-semibold"
                >
                  {step}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Offspring inherits 100% nuclear DNA from donor somatic cell</span>
          <span>Selective breeding crosses parents over generations for desired traits</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Biotechnology Pathway"
          value={method}
          onChange={setMethod}
          options={[
            { id: "scnt", label: "Animal SCNT Cloning" },
            { id: "tissue", label: "Plant Tissue Culture" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Clones Match Donor Nuclear DNA Exactly"
      dynamicInsightBody={
        method === "scnt"
          ? "Replacing an unfertilized egg nucleus with a diploid 2n somatic nucleus guarantees the clone matches the body-cell donor rather than the egg donor."
          : "Auxin plant hormones coax sterile callus cells into hundreds of disease-free genetic copies rapidly year-round."
      }
      observationSummary={`Cloning method=${method} -> 100% donor nuclear identity`}
      onSaveObservation={onSaveObservation}
    />
  );
}
