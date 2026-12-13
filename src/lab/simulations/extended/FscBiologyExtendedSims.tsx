import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Population Genetics & Natural Selection Shift
export function HardyWeinbergSelectionApSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["hardy-weinberg-selection-ap"];
  const [p0, setP0] = useState(0.5);
  const [fitnessAA, setFitnessAA] = useState(1.0);
  const [fitnessaa, setFitnessaa] = useState(0.75);
  const [gens, setGens] = useState(25);

  const trajectory = useMemo(() => {
    let p = p0;
    const arr = [p];
    for (let g = 0; g < gens; g++) {
      const q = 1 - p;
      const wBar = p * p * fitnessAA + 2 * p * q * 1.0 + q * q * fitnessaa;
      p = wBar > 0 ? (p * p * fitnessAA + p * q * 1.0) / wBar : p;
      arr.push(p);
    }
    return arr;
  }, [p0, fitnessAA, fitnessaa, gens]);

  const pEnd = trajectory[trajectory.length - 1];
  const qEnd = 1 - pEnd;

  const metrics: MetricSnapshot[] = [
    { label: "Final Allele p (A)", value: pEnd.toFixed(3), unit: undefined },
    { label: "Final Allele q (a)", value: qEnd.toFixed(3), unit: undefined },
    {
      label: "Genotype Aa",
      value: `${(2 * pEnd * qEnd * 100).toFixed(1)}%`,
      unit: "Heterozygotes",
    },
    {
      label: "Evolution Regime",
      value:
        fitnessAA < 1 && fitnessaa < 1
          ? "Heterozygote Advantage"
          : pEnd > p0
            ? "Selection Favors A"
            : "Equilibrium / Drift",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setP0(0.5);
        setFitnessAA(1.0);
        setFitnessaa(0.75);
        setGens(25);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Allele frequency trajectory under natural selection"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Generation {gens} · p(A) = {pEnd.toFixed(3)} · q(a) = {qEnd.toFixed(3)} ·
              Heterozygotes 2pq = {(2 * pEnd * qEnd * 100).toFixed(1)}%
            </text>
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              points={trajectory
                .map((p, i) => `${56 + (i / Math.max(1, gens)) * 468},${226 - p * 165}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.4"
              strokeDasharray="4 3"
              points={trajectory
                .map((p, i) => `${56 + (i / Math.max(1, gens)) * 468},${226 - (1 - p) * 165}`)
                .join(" ")}
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Green: Dominant allele p(A) · Amber dashed: Recessive allele q(a)</span>
          <span>Heterozygote advantage (W_AA &lt; 1, W_aa &lt; 1) maintains BOTH alleles!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Initial Frequency p₀(A)"
            valueDisplay={p0.toFixed(2)}
            min={0.1}
            max={0.9}
            step={0.05}
            value={p0}
            onChange={setP0}
          />
          <RangeControl
            label="Fitness W_AA"
            valueDisplay={fitnessAA.toFixed(2)}
            min={0.4}
            max={1.0}
            step={0.05}
            value={fitnessAA}
            onChange={setFitnessAA}
          />
          <RangeControl
            label="Fitness W_aa"
            valueDisplay={fitnessaa.toFixed(2)}
            min={0.2}
            max={1.0}
            step={0.05}
            value={fitnessaa}
            onChange={setFitnessaa}
          />
          <RangeControl
            label="Generations Simulated"
            valueDisplay={`${gens}`}
            min={5}
            max={80}
            step={5}
            value={gens}
            onChange={setGens}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Selection Acts Directly on Phenotypes to Shift Alleles"
      dynamicInsightBody={`Over ${gens} generations, differential survival shifts p from ${p0.toFixed(2)} to ${pEnd.toFixed(3)}, demonstrating microevolution away from static Hardy–Weinberg equilibrium.`}
      observationSummary={`p0=${p0}, Waa=${fitnessaa}, gen=${gens} -> p=${pEnd.toFixed(3)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Chemical Synapse: Ca²⁺ Exocytosis & EPSP/IPSP
export function SynapticTransmissionNeuroSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["synaptic-transmission-neuro"];
  const [ntType, setNtType] = useState<"glutamate" | "gaba">("glutamate");
  const [caLevel, setCaLevel] = useState(80);

  const deltaMv = Math.round((caLevel / 100) * (ntType === "glutamate" ? 22 : -14));
  const vPost = -70 + deltaMv;
  const fires = vPost >= -55;

  const metrics: MetricSnapshot[] = [
    {
      label: "Neurotransmitter",
      value: ntType === "glutamate" ? "Acetylcholine / Glu" : "GABA (Inhibitory)",
      unit: undefined,
    },
    {
      label: "Channel Opened",
      value: ntType === "glutamate" ? "Na⁺ Influx" : "Cl⁻ Influx / K⁺ Efflux",
      unit: undefined,
    },
    {
      label: "Postsynaptic Potential",
      value: `${vPost} mV`,
      unit: `${deltaMv >= 0 ? "+" : ""}${deltaMv} mV`,
    },
    {
      label: "Postsynaptic Action Potential",
      value: fires ? "THRESHOLD REACHED (−55mV)!" : "Sub-threshold / Hyperpolarized",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNtType("glutamate");
        setCaLevel(80);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Presynaptic Ca2+ exocytosis across synaptic cleft"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {ntType === "glutamate"
                ? "EPSP Depolarization (+Na⁺)"
                : "IPSP Hyperpolarization (−Cl⁻)"}{" "}
              · V_m = {vPost} mV
            </text>
            <rect
              x="64"
              y="64"
              width="180"
              height="148"
              rx="22"
              fill="rgba(56,189,248,0.16)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            <text
              x="154"
              y="138"
              textAnchor="middle"
              className="fill-sky-200 text-[11px] font-mono"
            >
              Presynaptic Bulb ({caLevel}% Ca²⁺)
            </text>
            <rect
              x="336"
              y="64"
              width="180"
              height="148"
              rx="22"
              fill={fires ? "rgba(16,185,129,0.22)" : "rgba(244,63,94,0.14)"}
              stroke={fires ? "#10B981" : "#F43F5E"}
              strokeWidth="2.2"
            />
            <text
              x="426"
              y="138"
              textAnchor="middle"
              className="fill-slate-100 text-[11px] font-mono"
            >
              Postsynaptic ({vPost} mV)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Ca²⁺ influx triggers SNARE vesicle fusion into synaptic cleft</span>
          <span>AChE or reuptake clears cleft rapidly</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Synaptic Transmitter"
            value={ntType}
            onChange={setNtType}
            options={[
              { id: "glutamate", label: "Excitatory (ACh / Glu)" },
              { id: "gaba", label: "Inhibitory (GABA)" },
            ]}
          />
          <RangeControl
            label="Presynaptic Ca²⁺ Release"
            valueDisplay={`${caLevel}%`}
            min={20}
            max={100}
            step={10}
            value={caLevel}
            onChange={setCaLevel}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        fires ? "Spatial/Temporal Summation Fires Postsynaptic Neuron" : "Sub-Threshold Potential"
      }
      dynamicInsightBody={`Releasing ${caLevel}% vesicles of ${ntType} shifts postsynaptic membrane to ${vPost} mV (threshold = −55 mV).`}
      observationSummary={`${ntType}, Ca=${caLevel}% -> Vpost=${vPost}mV (${fires ? "FIRES" : "QUIET"})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Sliding Filament Sarcomere Contraction
export function MuscleSarcomereSlidingSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["muscle-sarcomere-sliding"];
  const [contractionPct, setContractionPct] = useState(55);
  const [caBound, setCaBound] = useState(true);

  const activePct = caBound ? contractionPct : 0;
  const hZoneUm = (0.8 * (1 - activePct / 100)).toFixed(2);
  const sarcoLenUm = (2.6 - 0.8 * (activePct / 100)).toFixed(2);

  const metrics: MetricSnapshot[] = [
    {
      label: "Troponin Ca²⁺ State",
      value: caBound ? "Bound (Tropomyosin Shifted)" : "Unbound (Blocked)",
      unit: undefined,
    },
    { label: "Sarcomere Length (Z–Z)", value: sarcoLenUm, unit: "μm" },
    { label: "H-Zone & I-Band", value: `${hZoneUm} μm`, unit: "Shorten Together" },
    { label: "A-Band (Myosin)", value: "1.60 μm", unit: "CONSTANT Length" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setContractionPct(55);
        setCaBound(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Actin and myosin sliding filament sarcomere"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Sarcomere Z-Z = {sarcoLenUm} μm · H-Zone = {hZoneUm} μm · A-Band = 1.60 μm
              (Unchanged!)
            </text>
            {/* Z-lines */}
            <line
              x1={70 + activePct * 0.7}
              y1="68"
              x2={70 + activePct * 0.7}
              y2="216"
              stroke="#38BDF8"
              strokeWidth="6"
            />
            <line
              x1={510 - activePct * 0.7}
              y1="68"
              x2={510 - activePct * 0.7}
              y2="216"
              stroke="#38BDF8"
              strokeWidth="6"
            />
            {/* Thin Actin */}
            <line
              x1={70 + activePct * 0.7}
              y1="108"
              x2={230 + activePct * 0.7}
              y2="108"
              stroke="#10B981"
              strokeWidth="4"
            />
            <line
              x1={510 - activePct * 0.7}
              y1="108"
              x2={350 - activePct * 0.7}
              y2="108"
              stroke="#10B981"
              strokeWidth="4"
            />
            {/* Thick Myosin */}
            <line
              x1="175"
              y1="144"
              x2="405"
              y2="144"
              stroke="#F59E0B"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1={70 + activePct * 0.7}
              y1="180"
              x2={230 + activePct * 0.7}
              y2="180"
              stroke="#10B981"
              strokeWidth="4"
            />
            <line
              x1={510 - activePct * 0.7}
              y1="180"
              x2={350 - activePct * 0.7}
              y2="180"
              stroke="#10B981"
              strokeWidth="4"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>ATP hydrolysis cocks myosin heads AND detaches cross-bridges</span>
          <span>Rigor mortis occurs when zero ATP locks bridges together!</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Sarcoplasmic Ca²⁺ Signal"
            value={caBound ? "ca" : "none"}
            onChange={(v) => setCaBound(v === "ca")}
            options={[
              { id: "ca", label: "Ca²⁺ Released (Sites Open)" },
              { id: "none", label: "Relaxed (Tropomyosin Blocks)" },
            ]}
          />
          <RangeControl
            label="Cross-Bridge Overlap"
            valueDisplay={`${activePct}%`}
            min={0}
            max={90}
            step={5}
            value={contractionPct}
            onChange={setContractionPct}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Filaments Slide Without Shortening Themselves"
      dynamicInsightBody="During contraction, thin actin filaments glide inward over fixed-length thick myosin (A-band = 1.60 μm), pulling Z-lines closer and shrinking the H-zone and I-band."
      observationSummary={`Ca=${caBound}, Contraction=${activePct}% -> Z-Z=${sarcoLenUm}um`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Eukaryotic Gene Regulation & Histone Epigenetics
export function DnaOperonEpigeneticsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["dna-operon-epigenetics"];
  const [acetylation, setAcetylation] = useState(80);
  const [methylation, setMethylation] = useState(15);

  const mrnaRate = Math.max(0, Math.round(acetylation * 1.1 - methylation * 0.9));

  const metrics: MetricSnapshot[] = [
    { label: "Histone Acetylation", value: `${acetylation}%`, unit: "Loosens Euchromatin" },
    { label: "DNA Methylation", value: `${methylation}%`, unit: "Condenses Heterochromatin" },
    {
      label: "Chromatin State",
      value: mrnaRate > 50 ? "Open Euchromatin" : "Condensed Tightly",
      unit: undefined,
    },
    { label: "mRNA Transcription Rate", value: `${mrnaRate}%`, unit: "RNA Pol II Access" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAcetylation(80);
        setMethylation(15);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Epigenetic nucleosome spacing controlling RNA polymerase transcription"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Acetyl = {acetylation}% · Methyl = {methylation}% → Chromatin Spacing → Transcription
              = {mrnaRate}%
            </text>
            {[0, 1, 2, 3, 4].map((i) => {
              const gap = 36 + (mrnaRate / 100) * 58;
              return (
                <circle
                  key={i}
                  cx={110 + i * gap}
                  cy="144"
                  r="22"
                  fill="#38BDF8"
                  fillOpacity="0.45"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
              );
            })}
            <text
              x="290"
              y="238"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              {mrnaRate > 50
                ? "Acetyl neutralizes (+) histone tails → loose DNA lets RNA Pol II transcribe!"
                : "Methylation packs nucleosomes tight → gene silenced!"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Epigenetics alters gene expression WITHOUT mutating A-T-C-G sequence</span>
          <span>Explainable tissue differentiation across identical genomes</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Histone Acetylation (HAT)"
            valueDisplay={`${acetylation}%`}
            min={0}
            max={100}
            step={5}
            value={acetylation}
            onChange={setAcetylation}
          />
          <RangeControl
            label="CpG DNA Methylation"
            valueDisplay={`${methylation}%`}
            min={0}
            max={100}
            step={5}
            value={methylation}
            onChange={setMethylation}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Chromatin Packing Acts Like a Volume Dimmer for Genes"
      dynamicInsightBody={`With ${acetylation}% acetylation and ${methylation}% methylation, RNA Polymerase II transcribes the locus at ${mrnaRate}% rate without changing base sequence.`}
      observationSummary={`Ac=${acetylation}%, Me=${methylation}% -> mRNA=${mrnaRate}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Chi-Square Goodness-of-Fit in Genetics
export function ChiSquareGeneticsApSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["chi-square-genetics-ap"];
  const [obsDom, setObsDom] = useState(288);
  const total = 400;
  const obsRec = total - obsDom;
  const expDom = 300;
  const expRec = 100;
  const chi2 = Math.pow(obsDom - expDom, 2) / expDom + Math.pow(obsRec - expRec, 2) / expRec;
  const reject = chi2 > 3.841;

  const metrics: MetricSnapshot[] = [
    { label: "Observed (Dom : Rec)", value: `${obsDom} : ${obsRec}`, unit: "N = 400" },
    { label: "Expected (3 : 1 Ratio)", value: "300 : 100", unit: "df = 1" },
    { label: "Chi-Square χ²", value: chi2.toFixed(2), unit: "Crit (p=.05) = 3.84" },
    {
      label: "Null Hypothesis H₀",
      value: reject ? "REJECT (Linked/Non-Mendelian)" : "FAIL TO REJECT (Fits 3:1)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setObsDom(288)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Chi-square bar chart comparing observed vs expected 3:1 counts"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              χ² = {chi2.toFixed(2)} vs Critical 3.84 (α=0.05, df=1) →{" "}
              {reject ? "REJECT Null Hypothesis" : "Consistent With 3:1 Ratio"}
            </text>
            <rect
              x="110"
              y={230 - obsDom * 0.48}
              width="64"
              height={obsDom * 0.48}
              fill="#38BDF8"
            />
            <rect
              x="184"
              y={230 - expDom * 0.48}
              width="64"
              height={expDom * 0.48}
              fill="#475569"
            />
            <rect
              x="340"
              y={230 - obsRec * 0.48}
              width="64"
              height={obsRec * 0.48}
              fill="#F59E0B"
            />
            <rect
              x="414"
              y={230 - expRec * 0.48}
              width="64"
              height={expRec * 0.48}
              fill="#475569"
            />
            <text
              x="178"
              y="252"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              Dominant (Obs {obsDom} / Exp 300)
            </text>
            <text
              x="408"
              y="252"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              Recessive (Obs {obsRec} / Exp 100)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Formula: χ² = Σ (O − E)² / E</span>
          <span>Degrees of Freedom df = (# classes) − 1 = 1</span>
        </div>
      }
      controls={
        <RangeControl
          label="Observed Dominant Count (out of 400)"
          valueDisplay={`${obsDom}`}
          min={220}
          max={360}
          step={2}
          value={obsDom}
          onChange={setObsDom}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        reject
          ? "Statistically Significant Deviation (χ² > 3.84)"
          : "Deviation Consistent With Random Chance"
      }
      dynamicInsightBody={`With ${obsDom} dominant and ${obsRec} recessive offspring, χ² = ${chi2.toFixed(2)} is ${reject ? "above" : "below"} 3.84, meaning we ${reject ? "reject" : "fail to reject"} the simple Mendelian 3:1 null hypothesis.`}
      observationSummary={`Obs=${obsDom}:${obsRec} -> chi2=${chi2.toFixed(2)} (${reject ? "Reject" : "Accept"})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Phylogenetic Cladograms & Shared Derived Traits
export function PhylogeneticCladogramApSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["phylogenetic-cladogram-ap"];
  const [outgroup, setOutgroup] = useState<"lancelet" | "lamprey" | "lizard">("lancelet");

  const metrics: MetricSnapshot[] = [
    { label: "Focus Taxon", value: outgroup.toUpperCase(), unit: undefined },
    {
      label: "Outgroup Status",
      value: outgroup === "lancelet" ? "True Basal Outgroup" : "Derived Ingroup",
      unit: undefined,
    },
    { label: "Shared Derived Key", value: "Jaws → Lungs → Amniotic Egg → Hair", unit: undefined },
    { label: "Parsimony Principle", value: "Minimum Evolutionary Changes", unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setOutgroup("lancelet")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Vertebrate phylogenetic cladogram with synapomorphies"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Parsimonious Cladogram · Synapomorphies Mark Shared Derived Branch Nodes
            </text>
            <line x1="70" y1="226" x2="490" y2="66" stroke="#38BDF8" strokeWidth="3" />
            {[
              { name: "Lancelet", x: 110, y: 210, trait: "Notochord" },
              { name: "Lamprey", x: 195, y: 178, trait: "Vertebrae" },
              { name: "Bass", x: 280, y: 146, trait: "Jaws" },
              { name: "Lizard", x: 365, y: 114, trait: "4 Limbs + Amnion" },
              { name: "Leopard", x: 450, y: 82, trait: "Hair" },
            ].map((node) => (
              <g key={node.name}>
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={node.x}
                  y2="48"
                  stroke="#10B981"
                  strokeWidth="2.5"
                />
                <text
                  x={node.x}
                  y="42"
                  textAnchor="middle"
                  className="fill-emerald-200 text-[10px] font-mono font-semibold"
                >
                  {node.name}
                </text>
                <circle cx={node.x} cy={node.y} r="4.5" fill="#F59E0B" />
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Sister taxa share an immediate common ancestor node</span>
          <span>Maximum parsimony picks the tree needing fewest convergent trait inventions</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Inspect Clade Root / Taxon"
          value={outgroup}
          onChange={setOutgroup}
          columns={3}
          options={[
            { id: "lancelet", label: "Lancelet (Outgroup)" },
            { id: "lamprey", label: "Lamprey" },
            { id: "lizard", label: "Lizard (Amniote)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Monophyletic Clades Trace Shared Ancestry"
      dynamicInsightBody="Each fork represents a common ancestor whose shared derived traits (jaws, amniotic egg, hair) unite descendant species above that node."
      observationSummary={`Cladogram focus=${outgroup} -> Parsimony verified`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Menstrual Cycle Endocrine Feedback (FSH, LH, Estrogen, Progesterone)
export function MenstrualHormoneFeedbackSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["menstrual-hormone-feedback"];
  const [day, setDay] = useState(14);

  const phase =
    day <= 5
      ? "Menstruation"
      : day <= 13
        ? "Follicular Phase"
        : day === 14
          ? "Ovulation (LH Surge!)"
          : "Luteal Phase";
  const lh = Math.round(12 + 85 * Math.exp(-Math.pow((day - 14) / 1.4, 2)));
  const est = Math.round(
    25 +
      65 * Math.exp(-Math.pow((day - 12.5) / 2.2, 2)) +
      30 * Math.exp(-Math.pow((day - 21) / 4, 2)),
  );
  const prog = Math.round(8 + 82 * Math.exp(-Math.pow((day - 21) / 3.8, 2)));

  const metrics: MetricSnapshot[] = [
    { label: "Cycle Day", value: `Day ${day}`, unit: "/ 28" },
    { label: "Cycle Phase", value: phase, unit: undefined },
    { label: "LH / Estrogen", value: `${lh} / ${est}`, unit: "Relative Index" },
    { label: "Progesterone", value: `${prog}`, unit: "Corpus Luteum" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setDay(14)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="28-day menstrual cycle hormone curves"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Day {day}: {phase} · LH = {lh} · Estrogen = {est} · Progesterone = {prog}
            </text>
            <polyline
              fill="none"
              stroke="#F43F5E"
              strokeWidth="2.5"
              points={Array.from({ length: 28 })
                .map(
                  (_, i) =>
                    `${52 + i * 17},${224 - (12 + 85 * Math.exp(-Math.pow((i + 1 - 14) / 1.4, 2))) * 1.5}`,
                )
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
              points={Array.from({ length: 28 })
                .map(
                  (_, i) =>
                    `${52 + i * 17},${224 - (25 + 65 * Math.exp(-Math.pow((i + 1 - 12.5) / 2.2, 2)) + 30 * Math.exp(-Math.pow((i + 1 - 21) / 4, 2))) * 1.5}`,
                )
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              points={Array.from({ length: 28 })
                .map(
                  (_, i) =>
                    `${52 + i * 17},${224 - (8 + 82 * Math.exp(-Math.pow((i + 1 - 21) / 3.8, 2))) * 1.5}`,
                )
                .join(" ")}
            />
            <line
              x1={52 + (day - 1) * 17}
              y1="48"
              x2={52 + (day - 1) * 17}
              y2="232"
              stroke="#F59E0B"
              strokeWidth="2"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Red: LH · Blue: Estrogen · Green: Progesterone</span>
          <span>Day 12–13 estrogen spike flips from negative to positive LH feedback!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Ovarian / Uterine Cycle Day"
          valueDisplay={`Day ${day}`}
          min={1}
          max={28}
          step={1}
          value={day}
          onChange={setDay}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`${phase}`}
      dynamicInsightBody="High Day 12–13 estrogen switches pituitary feedback positive, triggering an acute LH surge at Day 14 that ruptures the follicle; progesterone from the corpus luteum then prepares and maintains the endometrium."
      observationSummary={`Day=${day} (${phase}) -> LH=${lh}, E=${est}, P=${prog}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. C3 vs C4 vs CAM Photosynthesis Adaptations
export function PhotosynthesisC3C4CamSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["photosynthesis-c3-c4-cam"];
  const [pathway, setPathway] = useState<"c3" | "c4" | "cam">("c4");
  const [tempC, setTempC] = useState(36);

  const eff =
    pathway === "c3"
      ? Math.max(15, Math.round(92 - Math.max(0, tempC - 22) * 3.1))
      : pathway === "c4"
        ? Math.round(88 - Math.abs(tempC - 35) * 0.8)
        : Math.round(62 - Math.abs(tempC - 38) * 0.4);

  const metrics: MetricSnapshot[] = [
    { label: "Pathway Type", value: pathway.toUpperCase(), unit: undefined },
    {
      label: "PEP Carboxylase Used?",
      value: pathway === "c3" ? "No (RuBisCO Direct)" : "Yes (Zero O₂ Binding)",
      unit: undefined,
    },
    {
      label: "Separation Strategy",
      value:
        pathway === "c3"
          ? "None"
          : pathway === "c4"
            ? "Spatial (Bundle Sheath)"
            : "Temporal (Day / Night)",
      unit: undefined,
    },
    { label: "Water & Carbon Efficiency", value: `${eff}%`, unit: `at ${tempC}°C` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPathway("c4");
        setTempC(36);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="C3 vs C4 vs CAM net carbon fixation across temperature"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {pathway.toUpperCase()} Net Assimilation at {tempC}°C = {eff}% (vs Photorespiration
              Loss)
            </text>
            <rect x="64" y="108" width="452" height="36" rx="6" fill="#1E293B" />
            <rect x="64" y="108" width={(452 * eff) / 100} height="36" rx="6" fill="#10B981" />
            <text
              x="290"
              y="206"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono"
            >
              {pathway === "c3"
                ? "Hot dry weather closes stomata → O₂ triggers wasteful C3 photorespiration!"
                : pathway === "c4"
                  ? "C4 pumps malate into sealed bundle-sheath cells around RuBisCO!"
                  : "CAM opens stomata ONLY at cool night to lock CO₂ as malic acid!"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Examples: Wheat/Rice (C3) · Maize/Sugarcane (C4) · Cactus/Pineapple (CAM)</span>
          <span>PEPcase ignores O₂ completely</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Carbon Fixation Strategy"
            value={pathway}
            onChange={setPathway}
            columns={3}
            options={[
              { id: "c3", label: "C3 (Wheat)" },
              { id: "c4", label: "C4 (Sugarcane)" },
              { id: "cam", label: "CAM (Cactus)" },
            ]}
          />
          <RangeControl
            label="Leaf Temperature"
            valueDisplay={`${tempC} °C`}
            min={15}
            max={46}
            step={1}
            value={tempC}
            onChange={setTempC}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${pathway.toUpperCase()} Adaptation Under Heat`}
      dynamicInsightBody={`At ${tempC}°C, ${pathway.toUpperCase()} plants achieve ${eff}% fixation efficiency because ${pathway === "c3" ? "RuBisCO mistakenly binds O₂ when stomata close." : "preliminary PEP carboxylase concentrates CO₂ cleanly around RuBisCO."}`}
      observationSummary={`${pathway}, T=${tempC}°C -> Eff=${eff}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. Loop of Henle Countercurrent & ADH Osmoregulation
export function KidneyLoopOfHenleAdhSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["kidney-loop-of-henle-adh"];
  const [hydration, setHydration] = useState(30);

  const adhLevel = Math.round(100 - hydration);
  const urineMosm = Math.round(120 + (adhLevel / 100) * 1080);
  const urineVolL = (2.8 - (adhLevel / 100) * 2.2).toFixed(2);

  const metrics: MetricSnapshot[] = [
    { label: "Hydration Level", value: `${hydration}%`, unit: undefined },
    { label: "Posterior Pituitary ADH", value: `${adhLevel}%`, unit: "Vasopressin" },
    {
      label: "Collecting Duct Aquaporins",
      value: adhLevel > 50 ? "Inserted (Water Saved)" : "Removed (Dilute Flush)",
      unit: undefined,
    },
    { label: "Urine Osmolarity / Vol", value: `${urineMosm} mOsm/L`, unit: `${urineVolL} L/day` },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setHydration(30)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Loop of Henle medullary osmolarity gradient and ADH collecting duct"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Medulla Gradient (300 → 1,200 mOsm/L) · ADH = {adhLevel}% → Urine = {urineMosm} mOsm/L
              ({urineVolL} L/d)
            </text>
            <path
              d="M 180 64 L 180 212 Q 220 242 260 212 L 260 64"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="12"
            />
            <line
              x1="380"
              y1="64"
              x2="380"
              y2="232"
              stroke={adhLevel > 50 ? "#F59E0B" : "#38BDF8"}
              strokeWidth="14"
            />
            <text
              x="220"
              y="138"
              textAnchor="middle"
              className="fill-sky-200 text-[10.5px] font-mono"
            >
              Countercurrent Na⁺/Cl⁻ Pump
            </text>
            <text x="445" y="144" className="fill-amber-300 text-[10.5px] font-mono">
              Collecting Duct
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Descending limb permeates H₂O; ascending limb actively pumps out NaCl</span>
          <span>ADH inserts AQP2 water pores in collecting duct</span>
        </div>
      }
      controls={
        <RangeControl
          label="Body Hydration Status"
          valueDisplay={`${hydration}%`}
          min={0}
          max={100}
          step={5}
          value={hydration}
          onChange={setHydration}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Salty Renal Medulla Powers ADH Water Reabsorption"
      dynamicInsightBody={`At ${hydration}% hydration, high ADH (${adhLevel}%) opens aquaporins so salty medullary interstitial fluid osmotically reclaims water, concentrating urine to ${urineMosm} mOsm/L.`}
      observationSummary={`Hydration=${hydration}% -> ADH=${adhLevel}%, Urine=${urineMosm}mOsm/L`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 10. Cell Signaling Cascade (GPCR & cAMP Amplification)
export function SignalTransductionGpcrSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["signal-transduction-gpcr"];
  const [ligands, setLigands] = useState(2);

  const gProteins = ligands * 10;
  const campMolecules = gProteins * 100;
  const glucoseReleased = campMolecules * 100;

  const metrics: MetricSnapshot[] = [
    { label: "1. Epinephrine Ligands", value: `${ligands}`, unit: "Reception (GPCR)" },
    { label: "2. Activated G-Proteins", value: `${gProteins}`, unit: "10× step" },
    {
      label: "3. cAMP 2nd Messengers",
      value: campMolecules.toLocaleString(),
      unit: "100× Adenylyl Cyclase",
    },
    {
      label: "4. Glucose Molecules Out",
      value: glucoseReleased.toLocaleString(),
      unit: "100× Glycogenolysis",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setLigands(2)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="GPCR signal transduction amplification cascade"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Amplification Cascade: {ligands} Hormones → {gProteins} G-Proteins →{" "}
              {campMolecules.toLocaleString()} cAMP → {glucoseReleased.toLocaleString()} Glucose!
            </text>
            {[
              { label: "Ligand (GPCR)", val: ligands, color: "#38BDF8" },
              { label: "G-Protein / AC", val: gProteins, color: "#10B981" },
              { label: "cAMP / PKA", val: campMolecules, color: "#F59E0B" },
              { label: "Cellular Response", val: glucoseReleased, color: "#F43F5E" },
            ].map((st, idx) => (
              <g key={st.label}>
                <rect
                  x={34 + idx * 134}
                  y="88"
                  width="118"
                  height="94"
                  rx="10"
                  fill="rgba(15,23,42,0.85)"
                  stroke={st.color}
                  strokeWidth="2.2"
                />
                <text
                  x={93 + idx * 134}
                  y="124"
                  textAnchor="middle"
                  className="fill-slate-200 text-[10px] font-mono"
                >
                  {st.label}
                </text>
                <text
                  x={93 + idx * 134}
                  y="152"
                  textAnchor="middle"
                  className="fill-amber-300 text-[13px] font-mono font-bold"
                >
                  {st.val.toLocaleString()}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Three Stages: Reception → Transduction (Phosphorylation) → Response</span>
          <span>10⁵–10⁶× exponential enzymatic amplification per molecule!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Bound Epinephrine Ligands"
          valueDisplay={`${ligands}`}
          min={1}
          max={10}
          step={1}
          value={ligands}
          onChange={setLigands}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Catalytic Phosphorylation Multiplies Tiny Hormone Signals"
      dynamicInsightBody={`Because each enzyme stays active long enough to activate hundreds of downstream targets, just ${ligands} hormone binding event(s) mobilize ${glucoseReleased.toLocaleString()} glucose molecules.`}
      observationSummary={`Ligands=${ligands} -> Glucose response=${glucoseReleased}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
