import React, { useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Arrhenius Equation & Boltzmann Energy Curves
export function ArrheniusActivationEnergySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["arrhenius-activation-energy"];
  const [tempK, setTempK] = useState(320);
  const [eaKj, setEaKj] = useState(55);

  const R = 8.314e-3;
  const kRel = Math.exp(-eaKj / (R * tempK)) * 1e9;
  const kAt300 = Math.exp(-eaKj / (R * 300)) * 1e9;
  const speedup = kRel / kAt300;

  const metrics: MetricSnapshot[] = [
    { label: "Temperature (T)", value: `${tempK}`, unit: `K (${tempK - 273}°C)` },
    { label: "Activation Energy (E_a)", value: `${eaKj}`, unit: "kJ/mol" },
    { label: "Rate Constant vs 300 K", value: `${speedup.toFixed(2)}×`, unit: "exp(-Ea/RT)" },
    {
      label: "Arrhenius Slope (−Ea/R)",
      value: `${((-eaKj * 1000) / 8.314).toFixed(0)}`,
      unit: "K",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTempK(320);
        setEaKj(55);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Maxwell-Boltzmann kinetic distribution with activation energy cutoff"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              k = A e^(−E_a / RT) · T = {tempK} K, E_a = {eaKj} kJ/mol → {speedup.toFixed(2)}×
              faster than 300 K
            </text>
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={Array.from({ length: 80 })
                .map((_, i) => {
                  const e = i * 1.5;
                  const scale = 300 / tempK;
                  const f = Math.sqrt(e) * Math.exp((-e / 22) * scale) * 28;
                  return `${50 + i * 6},${224 - Math.min(165, f * 2.2)}`;
                })
                .join(" ")}
            />
            <line
              x1={50 + (eaKj / 1.5) * 6}
              y1="54"
              x2={50 + (eaKj / 1.5) * 6}
              y2="226"
              stroke="#F43F5E"
              strokeWidth="2.4"
              strokeDasharray="5 3"
            />
            <text x={58 + (eaKj / 1.5) * 6} y="82" className="fill-rose-300 text-[11px] font-mono">
              E_a = {eaKj} kJ/mol
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Linear plot: ln(k) vs 1/T has straight slope −E_a / R</span>
          <span>10 K warming roughly doubles/triples typical organic rates!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Temperature (T)"
            valueDisplay={`${tempK} K`}
            min={270}
            max={420}
            step={5}
            value={tempK}
            onChange={setTempK}
          />
          <RangeControl
            label="Activation Energy (E_a)"
            valueDisplay={`${eaKj} kJ/mol`}
            min={25}
            max={90}
            step={5}
            value={eaKj}
            onChange={setEaKj}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Exponential Tail Sensitivity Explains Rapid Rate Jumps"
      dynamicInsightBody={`Raising T to ${tempK} K flattens and stretches the Boltzmann curve past E_a (${eaKj} kJ/mol), boosting successful high-energy collisions by ${speedup.toFixed(2)}× vs 300 K.`}
      observationSummary={`T=${tempK}K, Ea=${eaKj}kJ -> ${speedup.toFixed(2)}x rate vs 300K`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. K_sp Solubility Product & Common-Ion Effect
export function KspSolubilityCommonIonSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["ksp-solubility-common-ion"];
  const [commonNaClM, setCommonNaClM] = useState(0.05);

  const kspAgCl = 1.77e-10;
  const pureS = Math.sqrt(kspAgCl);
  const commonS = commonNaClM === 0 ? pureS : kspAgCl / commonNaClM;

  const metrics: MetricSnapshot[] = [
    { label: "AgCl K_sp (25°C)", value: "1.77 × 10⁻¹⁰", unit: "[Ag⁺][Cl⁻]" },
    { label: "Added NaCl [Cl⁻]", value: `${commonNaClM.toFixed(3)}`, unit: "M" },
    { label: "Pure Water Solubility", value: `${(pureS * 1e5).toFixed(2)} × 10⁻⁵`, unit: "M" },
    {
      label: "Suppressed [Ag⁺] (s)",
      value:
        commonNaClM === 0
          ? `${(pureS * 1e5).toFixed(2)}×10⁻⁵`
          : `${(commonS * 1e9).toFixed(2)}×10⁻⁹`,
      unit: "M",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setCommonNaClM(0.05)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="AgCl Ksp common ion equilibrium suppression"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq) · Added NaCl = {commonNaClM.toFixed(3)} M → Le Chatelier
              Shifts Left!
            </text>
            <rect x="70" y="98" width="440" height="36" rx="6" fill="#1E293B" />
            <rect
              x="70"
              y="98"
              width={Math.max(8, (commonS / pureS) * 440)}
              height="36"
              rx="6"
              fill="#38BDF8"
            />
            <text x="70" y="84" className="fill-sky-300 text-[11.5px] font-mono font-semibold">
              Relative Dissolved [Ag⁺]: {((commonS / pureS) * 100).toFixed(4)}% of pure water
              solubility
            </text>
            <text
              x="290"
              y="218"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              Common Cl⁻ ions push solid AgCl precipitation to keep [Ag⁺][Cl⁻] = 1.77×10⁻¹⁰ constant
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>If Q &gt; K_sp → solid precipitates until Q = K_sp</span>
          <span>K_sp itself depends ONLY on temperature, not added NaCl!</span>
        </div>
      }
      controls={
        <RangeControl
          label="Added NaCl [Cl⁻]"
          valueDisplay={`${commonNaClM.toFixed(3)} M`}
          min={0}
          max={0.2}
          step={0.01}
          value={commonNaClM}
          onChange={setCommonNaClM}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Common-Ion Suppression Precipitates Sparingly Soluble Salts"
      dynamicInsightBody="Adding Cl⁻ from soluble NaCl floods the equilibrium product Q above K_sp, forcing Ag⁺ ions out of solution as solid AgCl precipitate."
      observationSummary={`NaCl=${commonNaClM}M -> [Ag+]=${commonS.toExponential(2)} M`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Transition Metal Complexes & Crystal Field Splitting
export function TransitionMetalsCrystalFieldSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["transition-metals-crystal-field"];
  const [ligand, setLigand] = useState<"H2O" | "NH3" | "CN">("H2O");

  const DATA = {
    H2O: {
      splitNm: 500,
      absorb: "Green (~500 nm)",
      seen: "Red-Violet / Pale Blue ([Cu(H₂O)₆]²⁺)",
      hex: "#38BDF8",
    },
    NH3: {
      splitNm: 610,
      absorb: "Orange-Red (~610 nm)",
      seen: "Deep Royal Blue ([Cu(NH₃)₄]²⁺)",
      hex: "#2563EB",
    },
    CN: {
      splitNm: 410,
      absorb: "Violet (~410 nm)",
      seen: "Pale Yellow (Strong Field Δ_o)",
      hex: "#FACC15",
    },
  };
  const info = DATA[ligand];

  const metrics: MetricSnapshot[] = [
    { label: "Ligand Strength", value: ligand, unit: "Spectrochemical Series" },
    { label: "d-Orbital Gap (Δ_o)", value: `${Math.round(119627 / info.splitNm)}`, unit: "kJ/mol" },
    { label: "Absorbed Light", value: info.absorb, unit: undefined },
    { label: "Observed Solution Color", value: info.seen, unit: "Complementary" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setLigand("H2O")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Octahedral crystal field d-orbital splitting and flask color"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Octahedral d-Splitting (t₂g → e_g) · Ligand = {ligand} · Complementary Color Displayed
            </text>
            <circle
              cx="150"
              cy="144"
              r="56"
              fill={info.hex}
              fillOpacity="0.82"
              stroke="#E2E8F0"
              strokeWidth="2"
            />
            {/* Energy levels */}
            <line
              x1="330"
              y1={115 - (ligand === "CN" ? 32 : ligand === "NH3" ? 10 : 0)}
              x2="490"
              y2={115 - (ligand === "CN" ? 32 : ligand === "NH3" ? 10 : 0)}
              stroke="#F59E0B"
              strokeWidth="4"
            />
            <line x1="330" y1="185" x2="490" y2="185" stroke="#38BDF8" strokeWidth="4" />
            <text x="502" y="112" className="fill-amber-300 text-[11px] font-mono">
              e_g
            </text>
            <text x="502" y="188" className="fill-sky-300 text-[11px] font-mono">
              t₂g
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Spectrochemical Order: I⁻ &lt; Br⁻ &lt; Cl⁻ &lt; H₂O &lt; NH₃ &lt; CN⁻</span>
          <span>ΔE = hc / λ determines which visible wavelength gets absorbed</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Coordinated Ligand"
          value={ligand}
          onChange={setLigand}
          columns={3}
          options={[
            { id: "H2O", label: "H₂O (Weak)" },
            { id: "NH3", label: "NH₃ (Medium)" },
            { id: "CN", label: "CN⁻ (Strong)" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Why Partially Filled d-Orbitals Create Vivid Colors"
      dynamicInsightBody={`Stronger ligands like ${ligand} widen the t₂g–e_g crystal field gap Δ_o, shifting absorbed photon energy and leaving the complementary color visible.`}
      observationSummary={`Ligand=${ligand} -> ${info.seen}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Benzene Electrophilic Aromatic Substitution
export function BenzeneElectrophilicAromaticSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["benzene-electrophilic-aromatic"];
  const [rxn, setRxn] = useState<"nitration" | "bromination" | "friedel">("nitration");

  const RXNS = {
    nitration: { elec: "NO₂⁺ (Nitronium)", cat: "H₂SO₄ / HNO₃ (55°C)", prod: "Nitrobenzene + H⁺" },
    bromination: {
      elec: "Br⁺ (from Br₂ + FeBr₃)",
      cat: "Anhydrous FeBr₃",
      prod: "Bromobenzene + HBr",
    },
    friedel: { elec: "CH₃C⁺=O (Acylium)", cat: "Anhydrous AlCl₃", prod: "Phenylethanone + HCl" },
  };
  const info = RXNS[rxn];

  const metrics: MetricSnapshot[] = [
    { label: "Generated Electrophile", value: info.elec, unit: undefined },
    { label: "Lewis / Acid Catalyst", value: info.cat, unit: undefined },
    { label: "Mechanism", value: "Arenium Ion → Deprotonation", unit: "Restores Aromaticity" },
    { label: "Substituted Product", value: info.prod, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setRxn("nitration")}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Benzene aromatic substitution sigma complex"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              C₆H₆ + {info.elec} → [Wheland σ-Complex] → {info.prod}
            </text>
            <polygon
              points="150,94 192,118 192,166 150,190 108,166 108,118"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3"
            />
            <circle
              cx="150"
              cy="142"
              r="24"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <polygon
              points="430,94 472,118 472,166 430,190 388,166 388,118"
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
            />
            <circle cx="430" cy="142" r="24" fill="none" stroke="#10B981" strokeWidth="2" />
            <text
              x="290"
              y="146"
              textAnchor="middle"
              className="fill-amber-300 text-[12px] font-mono font-semibold"
            >
              → Substitution (Keeps Ring!) →
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Unlike alkenes (addition), benzene prefers substitution to preserve 152 kJ/mol resonance
            stability
          </span>
          <span>Step 2 loses H⁺ fast!</span>
        </div>
      }
      controls={
        <ModeToggle
          label="Aromatic Reaction"
          value={rxn}
          onChange={setRxn}
          columns={3}
          options={[
            { id: "nitration", label: "Nitration" },
            { id: "bromination", label: "Bromination" },
            { id: "friedel", label: "Friedel–Crafts" },
          ]}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Delocalized π-Ring Preserved via H⁺ Elimination"
      dynamicInsightBody={`Rather than permanently breaking its conjugated π ring via addition, the Wheland intermediate ejects H⁺ quickly to restore full aromatic stabilization in ${info.prod}.`}
      observationSummary={`${rxn} -> ${info.prod}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Chirality, Enantiomers & Optical Polarimetry
export function StereochemistryEnantiomersOpticalSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["stereochemistry-enantiomers-optical"];
  const [pctR, setPctR] = useState(80);

  const ee = Math.abs(2 * pctR - 100);
  const specificRot = 13.5 * ((pctR - (100 - pctR)) / 100);

  const metrics: MetricSnapshot[] = [
    { label: "Mix Composition", value: `${pctR}% R / ${100 - pctR}% S`, unit: undefined },
    {
      label: "Enantiomeric Excess (ee)",
      value: `${ee}%`,
      unit: pctR === 50 ? "Racemic (Optically Inactive)" : "Optically Active",
    },
    {
      label: "Observed Rotation [α]",
      value: `${specificRot >= 0 ? "+" : ""}${specificRot.toFixed(1)}°`,
      unit: "Pure R = +13.5°",
    },
    { label: "Chiral Criterion", value: "4 Distinct Groups on C*", unit: "sp³ Carbon" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setPctR(80)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Polarimeter plane-polarized light rotation by chiral mixture"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {pctR}% (R) + {100 - pctR}% (S) · ee = {ee}% · Observed Rotation ={" "}
              {specificRot.toFixed(1)}°
            </text>
            <circle cx="290" cy="144" r="76" fill="none" stroke="#334155" strokeWidth="2.5" />
            <line
              x1="290"
              y1="68"
              x2="290"
              y2="220"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line
              x1={290 - Math.sin((specificRot * 2 * Math.PI) / 180) * 68}
              y1={144 + Math.cos((specificRot * 2 * Math.PI) / 180) * 68}
              x2={290 + Math.sin((specificRot * 2 * Math.PI) / 180) * 68}
              y2={144 - Math.cos((specificRot * 2 * Math.PI) / 180) * 68}
              stroke={ee === 0 ? "#94A3B8" : "#10B981"}
              strokeWidth="4"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>50/50 Racemic mixture cancels (+) and (−) optical rotations exactly to 0°</span>
          <span>
            Enantiomers share identical BP/MP except chiral interactions &amp; polarized light
          </span>
        </div>
      }
      controls={
        <RangeControl
          label="Fraction of (R)-Enantiomer"
          valueDisplay={`${pctR}% R`}
          min={0}
          max={100}
          step={5}
          value={pctR}
          onChange={setPctR}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        ee === 0
          ? "50:50 Racemic Mixture Shows Zero Net Rotation"
          : `${ee}% Enantiomeric Excess Rotates Light`
      }
      dynamicInsightBody={`Because (+)-R and (−)-S rotate plane-polarized light by equal and opposite angles, a ${pctR}:${100 - pctR} blend produces net rotation ${specificRot.toFixed(1)}°.`}
      observationSummary={`${pctR}%R/${100 - pctR}%S -> ee=${ee}%, alpha=${specificRot.toFixed(1)}°`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Hess's Law Enthalpy Cycles & Bond Energies
export function HessCycleCalorimetryFscSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["hess-cycle-calorimetry-fsc"];
  const [route, setRoute] = useState<"direct" | "indirect">("indirect");
  const [dh2, setDh2] = useState(-283);

  const dh1 = -110.5;
  const dhTotal = dh1 + dh2;

  const metrics: MetricSnapshot[] = [
    { label: "Step 1 (C → CO)", value: `${dh1}`, unit: "kJ/mol" },
    { label: "Step 2 (CO → CO₂)", value: `${dh2}`, unit: "kJ/mol" },
    { label: "Net ΔH (C → CO₂)", value: `${dhTotal.toFixed(1)}`, unit: "kJ/mol" },
    { label: "Thermodynamic Rule", value: "State Function", unit: "Path-Independent" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRoute("indirect");
        setDh2(-283);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Hess law vector enthalpy triangle"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Hess Cycle · Direct ΔH = ΔH₁ + ΔH₂ = {dh1} + ({dh2}) = {dhTotal.toFixed(1)} kJ/mol
            </text>
            <rect
              x="44"
              y="88"
              width="144"
              height="56"
              rx="8"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x="116"
              y="121"
              textAnchor="middle"
              className="fill-sky-200 text-[12px] font-mono"
            >
              C(s) + O₂(g)
            </text>
            <rect
              x="218"
              y="182"
              width="144"
              height="56"
              rx="8"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="290"
              y="215"
              textAnchor="middle"
              className="fill-amber-200 text-[12px] font-mono"
            >
              CO(g) + ½ O₂(g)
            </text>
            <rect
              x="392"
              y="88"
              width="144"
              height="56"
              rx="8"
              fill="#1E293B"
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="464"
              y="121"
              textAnchor="middle"
              className="fill-emerald-200 text-[12px] font-mono"
            >
              CO₂(g)
            </text>
            <line
              x1="188"
              y1="116"
              x2="392"
              y2="116"
              stroke={route === "direct" ? "#10B981" : "#475569"}
              strokeWidth="3"
            />
            <line
              x1="140"
              y1="144"
              x2="240"
              y2="182"
              stroke={route === "indirect" ? "#F59E0B" : "#475569"}
              strokeWidth="2.5"
            />
            <line
              x1="340"
              y1="182"
              x2="440"
              y2="144"
              stroke={route === "indirect" ? "#F59E0B" : "#475569"}
              strokeWidth="2.5"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Enthalpy H is a state function—independent of intermediate steps!</span>
          <span>ΔH_rxn ≈ Σ(Bonds Broken) − Σ(Bonds Formed)</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Highlight Pathway"
            value={route}
            onChange={setRoute}
            options={[
              { id: "direct", label: "Direct Route (ΔH_net)" },
              { id: "indirect", label: "Two-Step Route (ΔH₁+ΔH₂)" },
            ]}
          />
          <RangeControl
            label="Step 2 Enthalpy (ΔH₂)"
            valueDisplay={`${dh2} kJ/mol`}
            min={-350}
            max={-200}
            step={5}
            value={dh2}
            onChange={setDh2}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Sum of Enthalpy Vectors Equals Direct Reaction"
      dynamicInsightBody={`Whether oxidizing carbon directly to CO₂ or via CO intermediate, summing step enthalpies gives exactly ${dhTotal.toFixed(1)} kJ/mol.`}
      observationSummary={`Hess Cycle dH1=${dh1}, dH2=${dh2} -> dHnet=${dhTotal.toFixed(1)} kJ/mol`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Raoult's Law & Fractional Distillation Azeotropes
export function RaoultVaporPressureAzeotropeSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["raoult-vapor-pressure-azeotrope"];
  const [xA, setXA] = useState(0.5);
  const [devMode, setDevMode] = useState<"ideal" | "positive">("ideal");

  const p0A = 120; // kPa
  const p0B = 45;
  const gamma = devMode === "positive" ? 1 + 0.55 * xA * (1 - xA) * 4 : 1;
  const pA = xA * p0A * gamma;
  const pB = (1 - xA) * p0B * gamma;
  const pTot = pA + pB;
  const yA = pA / pTot;

  const metrics: MetricSnapshot[] = [
    { label: "Liquid Mole Fraction (x_A)", value: xA.toFixed(2), unit: undefined },
    { label: "Vapor Mole Fraction (y_A)", value: yA.toFixed(2), unit: "Enriched in volatile A" },
    { label: "Total Vapor Pressure", value: pTot.toFixed(1), unit: "kPa" },
    {
      label: "Solution Behavior",
      value: devMode === "ideal" ? "Ideal Raoult Linear" : "Positive Dev (Min-BP Azeotrope)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setXA(0.5);
        setDevMode("ideal");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Raoult law P-x diagram with ideal and non-ideal vapor curves"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              x_A = {xA.toFixed(2)} → Vapor y_A = {yA.toFixed(2)} · P_total = {pTot.toFixed(1)} kPa
            </text>
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={Array.from({ length: 51 })
                .map((_, i) => {
                  const f = i / 50;
                  const g = devMode === "positive" ? 1 + 0.55 * f * (1 - f) * 4 : 1;
                  const pt = (f * p0A + (1 - f) * p0B) * g;
                  return `${64 + f * 452},${228 - pt * 0.92}`;
                })
                .join(" ")}
            />
            <circle cx={64 + xA * 452} cy={228 - pTot * 0.92} r="7" fill="#F59E0B" />
            <text
              x="290"
              y="254"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              Vapor y_A ({yA.toFixed(2)}) &gt; Liquid x_A ({xA.toFixed(2)}) enables fractional
              distillation!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Raoult’s Law: P_i = x_i P°_i</span>
          <span>Ethanol–water forms a 95.6% positive-deviation azeotrope</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Liquid Mole Fraction (x_A)"
            valueDisplay={xA.toFixed(2)}
            min={0}
            max={1}
            step={0.05}
            value={xA}
            onChange={setXA}
          />
          <ModeToggle
            label="Intermolecular Interactions"
            value={devMode}
            onChange={setDevMode}
            options={[
              { id: "ideal", label: "Ideal (Hexane + Heptane)" },
              { id: "positive", label: "Positive Dev (+Azeotrope)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Why Volatile Vapors Enrich Above Mixtures"
      dynamicInsightBody={`At liquid x_A = ${xA.toFixed(2)}, higher vapor pressure P°_A boosts the vapor composition to y_A = ${yA.toFixed(2)}, allowing repeated trays to purify component A.`}
      observationSummary={`mode=${devMode}, xA=${xA} -> yA=${yA.toFixed(2)}, P=${pTot.toFixed(1)}kPa`}
      onSaveObservation={onSaveObservation}
    />
  );
}
