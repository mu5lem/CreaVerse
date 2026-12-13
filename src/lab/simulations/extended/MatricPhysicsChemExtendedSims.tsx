import React, { useMemo, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Center of Mass & Toppling Stability
export function CenterOfMassTopplingSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["center-of-mass-toppling"];
  const [tiltDeg, setTiltDeg] = useState(14);
  const [baseWidthCm, setBaseWidthCm] = useState(14);
  const [comHeightCm, setComHeightCm] = useState(18);

  const criticalDeg = (Math.atan(baseWidthCm / 2 / comHeightCm) * 180) / Math.PI;
  const topples = tiltDeg > criticalDeg;
  const overhangCm =
    comHeightCm * Math.sin((tiltDeg * Math.PI) / 180) -
    (baseWidthCm / 2) * Math.cos((tiltDeg * Math.PI) / 180);

  const metrics: MetricSnapshot[] = [
    { label: "Tilt Angle (θ)", value: `${tiltDeg.toFixed(1)}°`, unit: undefined },
    { label: "Critical Tipping θ_c", value: `${criticalDeg.toFixed(1)}°`, unit: "max safe tilt" },
    { label: "Plumb Line Offset", value: `${overhangCm.toFixed(1)}`, unit: "cm vs edge" },
    {
      label: "Equilibrium State",
      value: topples ? "TOPPLING OVER" : "STABLE RESTORING",
      unit: undefined,
    },
  ];

  const pivotX = 330;
  const pivotY = 228;
  const pxScale = 6.5;
  const wPx = baseWidthCm * pxScale;
  const hPx = Math.min(165, comHeightCm * 1.45 * pxScale);
  const rad = (tiltDeg * Math.PI) / 180;
  const comRelX = -wPx / 2;
  const comRelY = -comHeightCm * pxScale;
  const comX = pivotX + comRelX * Math.cos(rad) - comRelY * Math.sin(rad);
  const comY = pivotY + comRelX * Math.sin(rad) + comRelY * Math.cos(rad);

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTiltDeg(14);
        setBaseWidthCm(14);
        setComHeightCm(18);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Center of mass plumb line and toppling wedge"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Center of Mass Stability · θ = {tiltDeg.toFixed(1)}° vs Critical θ_c ={" "}
              {criticalDeg.toFixed(1)}°
            </text>
            <line x1="40" y1={pivotY} x2="540" y2={pivotY} stroke="#475569" strokeWidth="2.5" />
            <g transform={`rotate(${tiltDeg} ${pivotX} ${pivotY})`}>
              <rect
                x={pivotX - wPx}
                y={pivotY - hPx}
                width={wPx}
                height={hPx}
                rx="4"
                fill="rgba(56,189,248,0.22)"
                stroke={topples ? "#F43F5E" : "#38BDF8"}
                strokeWidth="2.2"
              />
            </g>
            {/* Pivot */}
            <circle cx={pivotX} cy={pivotY} r="5" fill="#F59E0B" />
            {/* Center of Mass & Plumb Line */}
            <line
              x1={comX}
              y1={comY}
              x2={comX}
              y2={pivotY + 22}
              stroke={topples ? "#F43F5E" : "#10B981"}
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />
            <circle cx={comX} cy={comY} r="7" fill="#F59E0B" stroke="#090F1D" strokeWidth="2" />
            <text
              x={comX + 12}
              y={comY}
              className="fill-amber-300 text-[10.5px] font-mono font-semibold"
            >
              COM
            </text>
            <text
              x={comX}
              y={pivotY + 38}
              textAnchor="middle"
              className={`${topples ? "fill-rose-400" : "fill-emerald-400"} text-[11px] font-mono font-semibold`}
            >
              {topples
                ? "Plumb line OUTSIDE pivot → Toppling Torque!"
                : "Plumb line INSIDE base → Restoring Torque"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex flex-wrap justify-between gap-2">
          <span>
            Formula: tan(θ_c) = (Base / 2) / h_COM = {(baseWidthCm / 2).toFixed(1)} / {comHeightCm}
          </span>
          <span>Wide base &amp; low COM maximize tipping resistance.</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Tilt Angle (θ)"
            valueDisplay={`${tiltDeg.toFixed(1)}°`}
            min={0}
            max={48}
            step={0.5}
            value={tiltDeg}
            onChange={setTiltDeg}
          />
          <RangeControl
            label="Base Width (b)"
            valueDisplay={`${baseWidthCm} cm`}
            min={6}
            max={24}
            step={1}
            value={baseWidthCm}
            onChange={setBaseWidthCm}
          />
          <RangeControl
            label="Center of Mass Height (h)"
            valueDisplay={`${comHeightCm} cm`}
            min={8}
            max={28}
            step={1}
            value={comHeightCm}
            onChange={setComHeightCm}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={topples ? "Toppling Threshold Exceeded" : "Block Remains Self-Righting"}
      dynamicInsightBody={
        topples
          ? `At ${tiltDeg.toFixed(1)}° (> ${criticalDeg.toFixed(1)}°), the vertical weight vector falls outside the pivot edge, creating an overturning clockwise moment.`
          : `At ${tiltDeg.toFixed(1)}° (< ${criticalDeg.toFixed(1)}°), gravity pulls through the base to generate a restoring counter-clockwise torque.`
      }
      observationSummary={`Base=${baseWidthCm}cm, h_COM=${comHeightCm}cm, Tilt=${tiltDeg}° -> theta_c=${criticalDeg.toFixed(1)}°, ${topples ? "TOPPLES" : "STABLE"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Total Internal Reflection & Optical Fiber
export function TotalInternalReflectionFiberSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["total-internal-reflection-fiber"];
  const [nCore, setNCore] = useState(1.52);
  const [nClad, setNClad] = useState(1.33);
  const [thetaDeg, setThetaDeg] = useState(64);

  const safeNClad = Math.min(nClad, nCore - 0.05);
  const sinC = safeNClad / nCore;
  const criticalDeg = (Math.asin(Math.min(1, sinC)) * 180) / Math.PI;
  const isTir = thetaDeg >= criticalDeg;
  const refractedDeg = isTir
    ? 90
    : (Math.asin((nCore / safeNClad) * Math.sin((thetaDeg * Math.PI) / 180)) * 180) / Math.PI;

  const metrics: MetricSnapshot[] = [
    {
      label: "Core / Clad Ratio",
      value: `${nCore.toFixed(2)} / ${safeNClad.toFixed(2)}`,
      unit: "n₁ / n₂",
    },
    { label: "Critical Angle (θ_c)", value: `${criticalDeg.toFixed(1)}°`, unit: "arcsin(n₂/n₁)" },
    { label: "Incidence Angle (θ_i)", value: `${thetaDeg.toFixed(1)}°`, unit: undefined },
    {
      label: "Ray Regime",
      value: isTir ? "100% TIR" : `Refracts (${refractedDeg.toFixed(1)}°)`,
      unit: undefined,
    },
  ];

  const radI = (thetaDeg * Math.PI) / 180;
  const hitX = 290;
  const hitY = 128;
  const inDx = Math.sin(radI) * 140;
  const inDy = Math.cos(radI) * 105;

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNCore(1.52);
        setNClad(1.33);
        setThetaDeg(64);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Total internal reflection in glass core optical fiber"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {isTir ? "TOTAL INTERNAL REFLECTION ACTIVE" : "REFRACTED ESCAPE INTO CLADDING"} · θ_c
              = {criticalDeg.toFixed(1)}°
            </text>
            {/* Cladding top, Core bottom */}
            <rect x="28" y="42" width="524" height="86" fill="#0F172A" />
            <rect x="28" y="128" width="524" height="114" fill="rgba(56,189,248,0.16)" />
            <line x1="28" y1="128" x2="552" y2="128" stroke="#38BDF8" strokeWidth="2" />
            {/* Normal */}
            <line
              x1={hitX}
              y1="54"
              x2={hitX}
              y2="232"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Incident Ray */}
            <line
              x1={hitX - inDx}
              y1={hitY + inDy}
              x2={hitX}
              y2={hitY}
              stroke="#F59E0B"
              strokeWidth="3"
            />
            {/* Reflected or Refracted Ray */}
            {isTir ? (
              <line
                x1={hitX}
                y1={hitY}
                x2={hitX + inDx}
                y2={hitY + inDy}
                stroke="#10B981"
                strokeWidth="3"
              />
            ) : (
              <>
                <line
                  x1={hitX}
                  y1={hitY}
                  x2={hitX + Math.sin((refractedDeg * Math.PI) / 180) * 140}
                  y2={hitY - Math.cos((refractedDeg * Math.PI) / 180) * 80}
                  stroke="#F43F5E"
                  strokeWidth="3"
                />
                <line
                  x1={hitX}
                  y1={hitY}
                  x2={hitX + inDx}
                  y2={hitY + inDy}
                  stroke="#10B981"
                  strokeWidth="1.2"
                  opacity="0.35"
                />
              </>
            )}
            <text x="44" y="64" className="fill-slate-400 text-[10.5px] font-mono">
              Cladding (n₂ = {safeNClad.toFixed(2)})
            </text>
            <text x="44" y="150" className="fill-sky-300 text-[10.5px] font-mono">
              Dense Glass Core (n₁ = {nCore.toFixed(2)})
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Snell Condition: sin(θ_c) = n₂ / n₁ = {sinC.toFixed(3)}</span>
          <span>Fiber optic data pulses bounce zig-zag without escaping!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Angle of Incidence (θ_i)"
            valueDisplay={`${thetaDeg.toFixed(1)}°`}
            min={25}
            max={85}
            step={0.5}
            value={thetaDeg}
            onChange={setThetaDeg}
          />
          <RangeControl
            label="Core Index (n₁)"
            valueDisplay={nCore.toFixed(2)}
            min={1.38}
            max={2.42}
            step={0.02}
            value={nCore}
            onChange={setNCore}
          />
          <RangeControl
            label="Cladding Index (n₂)"
            valueDisplay={safeNClad.toFixed(2)}
            min={1.0}
            max={1.48}
            step={0.02}
            value={nClad}
            onChange={setNClad}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={isTir ? "100% Trapped Fiber Light Beam" : "Partial Escape Into Cladding"}
      dynamicInsightBody={
        isTir
          ? `Because θ_i (${thetaDeg.toFixed(1)}°) exceeds critical angle ${criticalDeg.toFixed(1)}°, all optical energy reflects back inside the dense core with zero transmission loss across the boundary.`
          : `θ_i (${thetaDeg.toFixed(1)}°) is steeper than ${criticalDeg.toFixed(1)}°, allowing light to refract out into the cladding.`
      }
      observationSummary={`n1=${nCore.toFixed(2)}, n2=${safeNClad.toFixed(2)}, theta=${thetaDeg}° -> theta_c=${criticalDeg.toFixed(1)}°, ${isTir ? "TIR" : "Refracted"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Electronic Configuration & Valence Shells (Z = 1..20)
export function ElectronicConfigurationShellsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["electronic-configuration-shells"];
  const [atomicNum, setAtomicNum] = useState(11);

  const ELEMENTS = [
    ["H", 1],
    ["He", 2],
    ["Li", 3],
    ["Be", 4],
    ["B", 5],
    ["C", 6],
    ["N", 7],
    ["O", 8],
    ["F", 9],
    ["Ne", 10],
    ["Na", 11],
    ["Mg", 12],
    ["Al", 13],
    ["Si", 14],
    ["P", 15],
    ["S", 16],
    ["Cl", 17],
    ["Ar", 18],
    ["K", 19],
    ["Ca", 20],
  ] as const;

  const sym = ELEMENTS[atomicNum - 1][0];
  const k = Math.min(2, atomicNum);
  const l = Math.max(0, Math.min(8, atomicNum - 2));
  const m = Math.max(0, Math.min(8, atomicNum - 10));
  const n = Math.max(0, atomicNum - 18);
  const shells = [k, l, m, n].filter((v) => v > 0);
  const valence = shells[shells.length - 1];
  const ionCharge =
    atomicNum === 2 || atomicNum === 10 || atomicNum === 18
      ? "0 (Noble Octet)"
      : valence <= 3
        ? `+${valence} Cation`
        : valence === 4
          ? "±4 Covalent"
          : `−${8 - valence} Anion`;

  const metrics: MetricSnapshot[] = [
    { label: "Element (Z)", value: `${sym} (${atomicNum})`, unit: undefined },
    { label: "Shell Config", value: shells.join(", "), unit: "K, L, M, N" },
    { label: "Valence Electrons", value: `${valence}`, unit: `Period ${shells.length}` },
    { label: "Ion Tendency", value: ionCharge, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setAtomicNum(11)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Bohr shell electronic configuration diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Element {sym} (Z = {atomicNum}) · Shells: [{shells.join(", ")}] · {ionCharge}
            </text>
            <circle cx="290" cy="144" r="22" fill="#F59E0B" fillOpacity="0.88" />
            <text
              x="290"
              y="149"
              textAnchor="middle"
              className="fill-slate-950 text-[12px] font-mono font-bold"
            >
              {atomicNum}p⁺ {sym}
            </text>
            {shells.map((count, sIdx) => {
              const r = 42 + sIdx * 24;
              const isOuter = sIdx === shells.length - 1;
              return (
                <g key={sIdx}>
                  <circle
                    cx="290"
                    cy="144"
                    r={r}
                    fill="none"
                    stroke={isOuter ? "#38BDF8" : "#334155"}
                    strokeWidth={isOuter ? "1.8" : "1.2"}
                    strokeDasharray={isOuter ? undefined : "4 3"}
                  />
                  {Array.from({ length: count }).map((_, eIdx) => {
                    const ang = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <circle
                        key={eIdx}
                        cx={290 + r * Math.cos(ang)}
                        cy={144 + r * Math.sin(ang)}
                        r="4.5"
                        fill={isOuter ? "#38BDF8" : "#94A3B8"}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Max Shell Capacities: K = 2, L = 8, M = 8 (for Z ≤ 20)</span>
          <span>Valence shell electrons govern chemical reactivity &amp; group number</span>
        </div>
      }
      controls={
        <RangeControl
          label="Atomic Number (Z)"
          valueDisplay={`${atomicNum} (${sym})`}
          min={1}
          max={20}
          step={1}
          value={atomicNum}
          onChange={setAtomicNum}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={`${sym} (${shells.join(", ")}) Octet Strategy`}
      dynamicInsightBody={`With ${valence} outer-shell electron${valence === 1 ? "" : "s"}, ${sym} sits in Period ${shells.length} and forms ${ionCharge} to reach a stable noble-gas shell.`}
      observationSummary={`Z=${atomicNum} (${sym}) -> Config [${shells.join(",")}], Valence=${valence}, ${ionCharge}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Burette Acid-Base Titration Lab
export function TitrationVolumetricFlaskSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["titration-volumetric-flask"];
  const [naohAddedMl, setNaohAddedMl] = useState(18.0);
  const [hclConc, setHclConc] = useState(0.1);

  const acidVolMl = 25.0;
  const naohConc = 0.1;
  const eqVolMl = (hclConc * acidVolMl) / naohConc;
  const diffMmol = naohAddedMl * naohConc - acidVolMl * hclConc;
  const totalVol = acidVolMl + naohAddedMl;
  const ph =
    Math.abs(diffMmol) < 1e-4
      ? 7.0
      : diffMmol < 0
        ? Math.max(0.8, -Math.log10(-diffMmol / totalVol))
        : Math.min(13.2, 14 + Math.log10(diffMmol / totalVol));

  const color =
    ph < 8.2
      ? "rgba(226,232,240,0.22)"
      : ph < 9.5
        ? "rgba(244,114,182,0.45)"
        : "rgba(236,72,153,0.82)";

  const metrics: MetricSnapshot[] = [
    { label: "NaOH Delivered", value: naohAddedMl.toFixed(1), unit: "mL" },
    { label: "Equivalence Point", value: eqVolMl.toFixed(1), unit: "mL" },
    { label: "Flask pH", value: ph.toFixed(2), unit: undefined },
    {
      label: "Phenolphthalein",
      value: ph < 8.2 ? "Colorless" : ph < 9.8 ? "Pale Endpoint Pink" : "Deep Magenta",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNaohAddedMl(18.0);
        setHclConc(0.1);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Burette dropping NaOH into Erlenmeyer flask titration"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              25.0 mL HCl ({hclConc.toFixed(2)} M) + {naohAddedMl.toFixed(1)} mL NaOH (0.10 M) · pH
              = {ph.toFixed(2)}
            </text>
            {/* Burette */}
            <rect
              x="276"
              y="34"
              width="28"
              height="118"
              rx="4"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <rect
              x="278"
              y={40 + naohAddedMl * 1.9}
              width="24"
              height={Math.max(8, 108 - naohAddedMl * 1.9)}
              fill="#38BDF8"
              fillOpacity="0.65"
            />
            <line
              x1="290"
              y1="152"
              x2="290"
              y2="178"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="3 4"
            />
            {/* Conical Flask */}
            <polygon
              points="274,172 306,172 344,244 236,244"
              fill={color}
              stroke="#CBD5E1"
              strokeWidth="2"
            />
            <text
              x="290"
              y="264"
              textAnchor="middle"
              className="fill-pink-300 text-[10.5px] font-mono"
            >
              Equivalence = {eqVolMl.toFixed(1)} mL · Endpoint pH ≈ 8.2–9.0
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Stoichiometry: M_acid × V_acid = M_base × V_eq</span>
          <span>Calc [HCl] = {((0.1 * eqVolMl) / 25).toFixed(3)} mol/L</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="NaOH Volume Added"
            valueDisplay={`${naohAddedMl.toFixed(1)} mL`}
            min={0}
            max={50}
            step={0.5}
            value={naohAddedMl}
            onChange={setNaohAddedMl}
          />
          <RangeControl
            label="Unknown HCl Concentration"
            valueDisplay={`${hclConc.toFixed(2)} M`}
            min={0.04}
            max={0.16}
            step={0.02}
            value={hclConc}
            onChange={setHclConc}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        Math.abs(naohAddedMl - eqVolMl) <= 1
          ? "Sharp Endpoint Reached!"
          : naohAddedMl < eqVolMl
            ? "Excess HCl Remaining"
            : "Overshot Endpoint (Excess OH⁻)"
      }
      dynamicInsightBody={`At ${eqVolMl.toFixed(1)} mL NaOH, one drop flips pH vertically from ~4 to ~10, turning phenolphthalein faint persistent pink.`}
      observationSummary={`HCl=${hclConc.toFixed(2)}M, V_NaOH=${naohAddedMl.toFixed(1)}mL (V_eq=${eqVolMl.toFixed(1)}mL) -> pH=${ph.toFixed(2)}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 5. Endothermic vs Exothermic Enthalpy Diagrams
export function EnthalpyEndoExothermicSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["enthalpy-endo-exothermic"];
  const [rxnType, setRxnType] = useState<"exo" | "endo">("exo");
  const [catalyzed, setCatalyzed] = useState(false);

  const deltaH = rxnType === "exo" ? -185 : +140;
  const eaUncat = rxnType === "exo" ? 120 : 210;
  const eaActual = catalyzed ? eaUncat * 0.58 : eaUncat;

  const reactY = rxnType === "exo" ? 120 : 184;
  const prodY = rxnType === "exo" ? 198 : 114;
  const peakY = reactY - eaActual * 0.35;

  const metrics: MetricSnapshot[] = [
    { label: "Enthalpy Change (ΔH)", value: `${deltaH > 0 ? "+" : ""}${deltaH}`, unit: "kJ/mol" },
    { label: "Activation Energy (E_a)", value: `${eaActual.toFixed(0)}`, unit: "kJ/mol" },
    {
      label: "Catalyst Effect",
      value: catalyzed ? "Lowers E_a by 42%" : "Uncatalyzed",
      unit: undefined,
    },
    {
      label: "Surroundings Temp",
      value: rxnType === "exo" ? "Heats Up (+ΔT)" : "Cools Down (−ΔT)",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setRxnType("exo");
        setCatalyzed(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Reaction coordinate enthalpy profile diagram"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {rxnType === "exo"
                ? "EXOTHERMIC (ΔH < 0 · Releases Heat)"
                : "ENDOTHERMIC (ΔH > 0 · Absorbs Heat)"}{" "}
              · E_a = {eaActual.toFixed(0)} kJ/mol
            </text>
            <line x1="60" y1="230" x2="540" y2="230" stroke="#475569" strokeWidth="1.5" />
            <line x1="60" y1="42" x2="60" y2="230" stroke="#475569" strokeWidth="1.5" />
            {/* Reactant & Product Plateaus */}
            <line x1="80" y1={reactY} x2="175" y2={reactY} stroke="#38BDF8" strokeWidth="3" />
            <line x1="395" y1={prodY} x2="510" y2={prodY} stroke="#10B981" strokeWidth="3" />
            {/* Uncatalyzed dashed curve */}
            <path
              d={`M 175 ${reactY} C 235 ${reactY - eaUncat * 0.45}, 325 ${reactY - eaUncat * 0.45}, 395 ${prodY}`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            {/* Active path */}
            <path
              d={`M 175 ${reactY} C 235 ${peakY}, 325 ${peakY}, 395 ${prodY}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="3"
            />
            <text
              x="125"
              y={reactY - 8}
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              Reactants
            </text>
            <text
              x="452"
              y={prodY - 8}
              textAnchor="middle"
              className="fill-emerald-300 text-[10.5px] font-mono"
            >
              Products
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            ΔH = H_products − H_reactants = {deltaH > 0 ? "+" : ""}
            {deltaH} kJ/mol (unaffected by catalyst!)
          </span>
          <span>Speed increases when E_a decreases</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Reaction Energetics"
            value={rxnType}
            onChange={setRxnType}
            options={[
              { id: "exo", label: "Exothermic (Combustion)" },
              { id: "endo", label: "Endothermic (Cold Pack)" },
            ]}
          />
          <ModeToggle
            label="Catalyst Pathway"
            value={catalyzed ? "cat" : "uncat"}
            onChange={(v) => setCatalyzed(v === "cat")}
            options={[
              { id: "uncat", label: "No Catalyst" },
              { id: "cat", label: "Add Catalyst (Lower E_a)" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Catalysts Lower Activation Barrier Without Changing ΔH"
      dynamicInsightBody={`Adding a catalyst provides an alternative route with lower activation energy (${eaActual.toFixed(0)} kJ/mol), while overall ΔH stays locked at ${deltaH} kJ/mol.`}
      observationSummary={`${rxnType}, catalyst=${catalyzed} -> dH=${deltaH} kJ/mol, Ea=${eaActual.toFixed(0)} kJ/mol`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 6. Metal Reactivity Series & Displacement Lab
export function ReactivitySeriesDisplacementSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["reactivity-series-displacement"];
  const [metal, setMetal] = useState<"Mg" | "Zn" | "Fe" | "Cu" | "Ag">("Zn");
  const [salt, setSalt] = useState<"MgSO4" | "ZnSO4" | "FeSO4" | "CuSO4" | "AgNO3">("CuSO4");

  const RANK: Record<string, number> = { Mg: 5, Zn: 4, Fe: 3, Cu: 2, Ag: 1 };
  const saltMetal = salt.slice(0, 2);
  const displaces = RANK[metal] > RANK[saltMetal];

  const metrics: MetricSnapshot[] = [
    { label: "Metal Strip", value: metal, unit: `Rank ${RANK[metal]}/5` },
    { label: "Salt Solution", value: salt, unit: `${saltMetal}²⁺` },
    {
      label: "Displacement",
      value: displaces ? "YES — Reaction Occurs" : "No Reaction",
      unit: undefined,
    },
    {
      label: "Visible Change",
      value: displaces ? `${saltMetal} plates onto ${metal}` : "Strip remains clean",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMetal("Zn");
        setSalt("CuSO4");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Metal strip displacement beaker simulation"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {metal}(s) + {salt}(aq) →{" "}
              {displaces
                ? `${metal} salt(aq) + ${saltMetal}(s)↓`
                : "No Reaction (Lower Reactivity)"}
            </text>
            {/* Beaker */}
            <rect
              x="195"
              y="68"
              width="190"
              height="172"
              rx="10"
              fill={
                salt === "CuSO4" && !displaces
                  ? "rgba(14,165,233,0.35)"
                  : salt === "FeSO4"
                    ? "rgba(16,185,129,0.22)"
                    : "rgba(148,163,184,0.16)"
              }
              stroke="#94A3B8"
              strokeWidth="2.2"
            />
            {/* Metal Strip */}
            <rect
              x="272"
              y="42"
              width="36"
              height="165"
              rx="4"
              fill={displaces && saltMetal === "Cu" ? "#EA580C" : "#94A3B8"}
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <text
              x="290"
              y="258"
              textAnchor="middle"
              className={`${displaces ? "fill-emerald-300" : "fill-slate-400"} text-[11px] font-mono font-semibold`}
            >
              {displaces
                ? `${metal} displaces ${saltMetal} cleanly!`
                : `${metal} cannot displace stronger ${saltMetal} ions`}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Reactivity Order: Mg &gt; Zn &gt; Fe &gt; Cu &gt; Ag</span>
          <span>More reactive metal loses e⁻ to less reactive ion</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Dip Metal Strip"
            value={metal}
            onChange={setMetal}
            columns={3}
            options={[
              { id: "Mg", label: "Mg" },
              { id: "Zn", label: "Zn" },
              { id: "Fe", label: "Fe" },
              { id: "Cu", label: "Cu" },
              { id: "Ag", label: "Ag" },
            ]}
          />
          <ModeToggle
            label="Aqueous Salt Solution"
            value={salt}
            onChange={setSalt}
            columns={3}
            options={[
              { id: "MgSO4", label: "MgSO₄" },
              { id: "ZnSO4", label: "ZnSO₄" },
              { id: "FeSO4", label: "FeSO₄" },
              { id: "CuSO4", label: "CuSO₄" },
              { id: "AgNO3", label: "AgNO₃" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        displaces
          ? `${metal} Oxidizes to Displace ${saltMetal}`
          : "No Spontaneous Redox Displacement"
      }
      dynamicInsightBody={
        displaces
          ? `Because ${metal} sits higher in the reactivity series than ${saltMetal}, ${metal} donates electrons to reduce ${saltMetal} ions onto the strip.`
          : `${saltMetal} already holds its electrons more tightly or sits higher than ${metal}, so no displacement occurs.`
      }
      observationSummary={`${metal} + ${salt} -> ${displaces ? "Displaces " + saltMetal : "No reaction"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 7. Esters, Carboxylic Acids & Alcohol Synthesis
export function EstersCarboxylicAlcoholsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["esters-carboxylic-alcohols"];
  const [alcohol, setAlcohol] = useState<"methanol" | "ethanol" | "pentanol">("ethanol");
  const [acid, setAcid] = useState<"methanoic" | "ethanoic" | "butanoic">("ethanoic");

  const ESTER_AROMA: Record<string, { name: string; scent: string }> = {
    "methanol-ethanoic": { name: "Methyl ethanoate", scent: "Glue / Nail Polish Remover" },
    "ethanol-ethanoic": { name: "Ethyl ethanoate", scent: "Sweet Pear Drops" },
    "pentanol-ethanoic": { name: "Pentyl ethanoate", scent: "Ripe Banana" },
    "ethanol-butanoic": { name: "Ethyl butanoate", scent: "Fresh Pineapple" },
    "methanol-butanoic": { name: "Methyl butanoate", scent: "Sweet Apple" },
    "pentanol-butanoic": { name: "Pentyl butanoate", scent: "Apricot / Pear" },
    "methanol-methanoic": { name: "Methyl methanoate", scent: "Light Rum / Plum" },
    "ethanol-methanoic": { name: "Ethyl methanoate", scent: "Raspberry Essence" },
    "pentanol-methanoic": { name: "Pentyl methanoate", scent: "Cherry / Plum" },
  };
  const res = ESTER_AROMA[`${alcohol}-${acid}`];

  const metrics: MetricSnapshot[] = [
    { label: "Alcohol Reactant", value: alcohol, unit: "R–OH" },
    { label: "Carboxylic Acid", value: `${acid} acid`, unit: "R′–COOH" },
    { label: "Ester Formed", value: res.name, unit: "+ H₂O" },
    { label: "Characteristic Aroma", value: res.scent, unit: "Fruity" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAlcohol("ethanol");
        setAcid("ethanoic");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Fischer esterification reaction condensation of water"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              {acid} acid + {alcohol} ⇌ {res.name} + H₂O (H₂SO₄ catalyst)
            </text>
            <rect
              x="44"
              y="88"
              width="142"
              height="80"
              rx="10"
              fill="rgba(56,189,248,0.16)"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text
              x="115"
              y="124"
              textAnchor="middle"
              className="fill-sky-200 text-[12px] font-mono font-semibold"
            >
              {acid} acid
            </text>
            <text
              x="115"
              y="144"
              textAnchor="middle"
              className="fill-rose-300 text-[11px] font-mono"
            >
              loses –OH
            </text>
            <rect
              x="206"
              y="88"
              width="128"
              height="80"
              rx="10"
              fill="rgba(16,185,129,0.16)"
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="270"
              y="124"
              textAnchor="middle"
              className="fill-emerald-200 text-[12px] font-mono font-semibold"
            >
              {alcohol}
            </text>
            <text
              x="270"
              y="144"
              textAnchor="middle"
              className="fill-rose-300 text-[11px] font-mono"
            >
              loses –H
            </text>
            <rect
              x="364"
              y="76"
              width="176"
              height="104"
              rx="12"
              fill="rgba(245,158,11,0.2)"
              stroke="#F59E0B"
              strokeWidth="2.2"
            />
            <text
              x="452"
              y="114"
              textAnchor="middle"
              className="fill-amber-200 text-[12px] font-mono font-bold"
            >
              {res.name}
            </text>
            <text
              x="452"
              y="138"
              textAnchor="middle"
              className="fill-amber-300 text-[10.5px] font-mono"
            >
              Aroma: {res.scent}
            </text>
            <text
              x="452"
              y="160"
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              + H₂O removed
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Functional Linkage: –COO– Ester Bond</span>
          <span>Naming rule: [Alcohol stem]-yl [Acid stem]-oate</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Alcohol (–yl prefix)"
            value={alcohol}
            onChange={setAlcohol}
            columns={3}
            options={[
              { id: "methanol", label: "Methanol" },
              { id: "ethanol", label: "Ethanol" },
              { id: "pentanol", label: "Pentanol" },
            ]}
          />
          <ModeToggle
            label="Carboxylic Acid (–oate suffix)"
            value={acid}
            onChange={setAcid}
            columns={3}
            options={[
              { id: "methanoic", label: "Methanoic" },
              { id: "ethanoic", label: "Ethanoic" },
              { id: "butanoic", label: "Butanoic" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`Condensation Forms ${res.name}`}
      dynamicInsightBody={`Concentrated H₂SO₄ catalyzes water removal between ${acid} acid and ${alcohol}, producing the volatile ester (${res.scent}).`}
      observationSummary={`${acid} acid + ${alcohol} -> ${res.name} (${res.scent})`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 8. Industrial Cracking & Hydrocarbon Fractions
export function FractionalDistillationPetroSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["fractional-distillation-petro"];
  const [chainLen, setChainLen] = useState(14);
  const [crackTemp, setCrackTemp] = useState(600);

  const alkaneLen = Math.max(
    4,
    Math.min(chainLen - 2, Math.round(chainLen * (1 - crackTemp / 1200))),
  );
  const alkeneLen = chainLen - alkaneLen;
  const alkane = `C${alkaneLen}H${2 * alkaneLen + 2}`;
  const alkene = `C${alkeneLen}H${2 * alkeneLen}`;

  const metrics: MetricSnapshot[] = [
    {
      label: "Heavy Feed Alkane",
      value: `C${chainLen}H${2 * chainLen + 2}`,
      unit: "Viscous Diesel/Wax",
    },
    { label: "Cracking Temp", value: `${crackTemp}`, unit: "°C (Al₂O₃/SiO₂)" },
    { label: "Shorter Alkane Fuel", value: alkane, unit: "Petrol Fraction" },
    { label: "Reactive Alkene", value: alkene, unit: "C=C Polymer Feed" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setChainLen(14);
        setCrackTemp(600);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Catalytic cracking of long alkane into shorter alkane and alkene"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Catalytic Cracking · C{chainLen}H{2 * chainLen + 2} → {alkane} (Fuel) + {alkene} (C=C
              Alkene)
            </text>
            {/* Long feed chain */}
            <rect
              x="34"
              y="68"
              width="512"
              height="54"
              rx="8"
              fill="rgba(148,163,184,0.14)"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            {Array.from({ length: chainLen }).map((_, i) => (
              <circle key={i} cx={58 + i * (460 / chainLen)} cy="95" r="8" fill="#94A3B8" />
            ))}
            <text
              x="290"
              y="146"
              textAnchor="middle"
              className="fill-amber-300 text-[11px] font-mono font-semibold"
            >
              ↓ Heated Zeolite Catalyst ({crackTemp}°C) Breaks C–C Bond ↓
            </text>
            {/* Products */}
            <rect
              x="34"
              y="168"
              width="248"
              height="60"
              rx="8"
              fill="rgba(56,189,248,0.16)"
              stroke="#38BDF8"
              strokeWidth="1.8"
            />
            <text
              x="158"
              y="203"
              textAnchor="middle"
              className="fill-sky-200 text-[13px] font-mono font-bold"
            >
              Alkane: {alkane}
            </text>
            <rect
              x="298"
              y="168"
              width="248"
              height="60"
              rx="8"
              fill="rgba(16,185,129,0.16)"
              stroke="#10B981"
              strokeWidth="1.8"
            />
            <text
              x="422"
              y="203"
              textAnchor="middle"
              className="fill-emerald-200 text-[13px] font-mono font-bold"
            >
              Alkene: {alkene} (Br₂ Test+)
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Atom Balance: {chainLen} C = {alkaneLen} C + {alkeneLen} C
          </span>
          <span>Unsaturated {alkene} decolorizes orange bromine water immediately</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Feedstock Carbon Length"
            valueDisplay={`C${chainLen}H${2 * chainLen + 2}`}
            min={8}
            max={20}
            step={1}
            value={chainLen}
            onChange={setChainLen}
          />
          <RangeControl
            label="Cracking Temperature"
            valueDisplay={`${crackTemp} °C`}
            min={400}
            max={850}
            step={25}
            value={crackTemp}
            onChange={setCrackTemp}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Turning Surplus Heavy Fractions Into Petrol & Plastic Monomers"
      dynamicInsightBody={`Thermal catalytic cracking splits C${chainLen}H${2 * chainLen + 2} into volatile ${alkane} fuel plus unsaturated ${alkene} for polymer synthesis.`}
      observationSummary={`C${chainLen} at ${crackTemp}°C -> ${alkane} + ${alkene}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. Salt Solubility Rules & Precipitation Lab
export function SaltsPrecipitationSolubilitySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["salts-precipitation-solubility"];
  const [cationSalt, setCationSalt] = useState<"AgNO3" | "BaCl2" | "Pb(NO3)2" | "NaCl">("Pb(NO3)2");
  const [anionSalt, setAnionSalt] = useState<"KI" | "Na2SO4" | "NaCl" | "KNO3">("KI");

  const MIX: Record<string, { ppt: string | null; color: string }> = {
    "AgNO3+KI": { ppt: "AgI↓", color: "#FDE047" },
    "AgNO3+NaCl": { ppt: "AgCl↓", color: "#F8FAFC" },
    "AgNO3+Na2SO4": { ppt: "Ag₂SO₄↓ (slightly)", color: "#E2E8F0" },
    "BaCl2+Na2SO4": { ppt: "BaSO₄↓", color: "#FFFFFF" },
    "Pb(NO3)2+KI": { ppt: "PbI₂↓", color: "#FACC15" },
    "Pb(NO3)2+Na2SO4": { ppt: "PbSO₄↓", color: "#F8FAFC" },
    "Pb(NO3)2+NaCl": { ppt: "PbCl₂↓", color: "#F1F5F9" },
  };
  const match = MIX[`${cationSalt}+${anionSalt}`] ?? { ppt: null, color: "transparent" };

  const metrics: MetricSnapshot[] = [
    { label: "Solution A", value: `${cationSalt}(aq)`, unit: "Clear" },
    { label: "Solution B", value: `${anionSalt}(aq)`, unit: "Clear" },
    { label: "Precipitate Formed", value: match.ppt ?? "None (All Soluble)", unit: undefined },
    { label: "Spectator Ions", value: "Remain Dissolved", unit: "Na⁺, K⁺, NO₃⁻" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setCationSalt("Pb(NO3)2");
        setAnionSalt("KI");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Double displacement ionic precipitation test tube"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Mix {cationSalt}(aq) + {anionSalt}(aq) →{" "}
              {match.ppt
                ? `Insoluble ${match.ppt} Precipitate!`
                : "Clear Solution (All Ions Stay Dissolved)"}
            </text>
            <rect
              x="242"
              y="54"
              width="96"
              height="190"
              rx="44"
              fill="rgba(56,189,248,0.14)"
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {match.ppt && (
              <>
                <ellipse cx="290" cy="218" rx="40" ry="18" fill={match.color} opacity="0.92" />
                <text
                  x="290"
                  y="222"
                  textAnchor="middle"
                  className="fill-slate-950 text-[11px] font-mono font-bold"
                >
                  {match.ppt}
                </text>
              </>
            )}
            <text
              x="290"
              y="264"
              textAnchor="middle"
              className="fill-slate-300 text-[10.5px] font-mono"
            >
              {match.ppt
                ? "Filter & wash residue with distilled water to collect pure dry salt"
                : "Nitrates, Sodium & Potassium salts are ALWAYS soluble"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Classic Rule: All Na⁺, K⁺, NH₄⁺, NO₃⁻ salts are soluble</span>
          <span>Halides/Sulfates precipitate with Ag⁺, Pb²⁺, Ba²⁺</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Test Tube A Reagent"
            value={cationSalt}
            onChange={setCationSalt}
            options={[
              { id: "Pb(NO3)2", label: "Pb(NO₃)₂" },
              { id: "AgNO3", label: "AgNO₃" },
              { id: "BaCl2", label: "BaCl₂" },
              { id: "NaCl", label: "NaCl" },
            ]}
          />
          <ModeToggle
            label="Test Tube B Reagent"
            value={anionSalt}
            onChange={setAnionSalt}
            options={[
              { id: "KI", label: "KI" },
              { id: "Na2SO4", label: "Na₂SO₄" },
              { id: "NaCl", label: "NaCl" },
              { id: "KNO3", label: "KNO₃" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        match.ppt ? `Ionic Precipitation: ${match.ppt}` : "No Insoluble Ion Pair"
      }
      dynamicInsightBody={
        match.ppt
          ? `Combining ${cationSalt} and ${anionSalt} pairs insoluble ions into solid ${match.ppt} crystals, leaving spectator ions dissolved.`
          : `Every possible ion combination stays soluble, so no solid salt precipitates.`
      }
      observationSummary={`${cationSalt} + ${anionSalt} -> ${match.ppt ?? "No precipitate"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 10. Haber Process Ammonia Equilibrium Control
export function HaberProcessYieldControlSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["haber-process-yield-control"];
  const [tempC, setTempC] = useState(450);
  const [pressureAtm, setPressureAtm] = useState(200);
  const [catalystOn, setCatalystOn] = useState(true);

  const yieldPct = useMemo(() => {
    const raw = 56 - (tempC - 300) * 0.14 + (pressureAtm - 100) * 0.085;
    return Math.max(8, Math.min(82, raw));
  }, [tempC, pressureAtm]);

  const rateScore = Math.min(
    100,
    Math.round(((tempC - 200) / 4 + pressureAtm * 0.12) * (catalystOn ? 1.45 : 0.45)),
  );

  const metrics: MetricSnapshot[] = [
    { label: "NH₃ Equilibrium Yield", value: `${yieldPct.toFixed(1)}%`, unit: "at equilibrium" },
    { label: "Reaction Rate Index", value: `${rateScore}`, unit: "/ 100" },
    { label: "Gas Moles Ratio", value: "4 → 2", unit: "N₂+3H₂ ⇌ 2NH₃" },
    {
      label: "Industrial Sweet Spot",
      value: `${tempC}°C · ${pressureAtm} atm`,
      unit: catalystOn ? "Fe Catalyst" : "No Fe",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setTempC(450);
        setPressureAtm(200);
        setCatalystOn(true);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Haber process yield versus reaction rate reactor gauge"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) (ΔH = −92 kJ/mol) · Yield = {yieldPct.toFixed(1)}% · Rate ={" "}
              {rateScore}/100
            </text>
            {/* Yield Bar */}
            <text x="46" y="92" className="fill-emerald-300 text-[12px] font-mono font-semibold">
              NH₃ Yield ({yieldPct.toFixed(1)}%)
            </text>
            <rect x="46" y="102" width="480" height="28" rx="6" fill="#1E293B" />
            <rect x="46" y="102" width={(480 * yieldPct) / 100} height="28" rx="6" fill="#10B981" />
            {/* Rate Bar */}
            <text x="46" y="168" className="fill-amber-300 text-[12px] font-mono font-semibold">
              Reaction Rate ({rateScore}/100)
            </text>
            <rect x="46" y="178" width="480" height="28" rx="6" fill="#1E293B" />
            <rect
              x="46"
              y="178"
              width={(480 * rateScore) / 100}
              height="28"
              rx="6"
              fill="#F59E0B"
            />
            <text
              x="290"
              y="246"
              textAnchor="middle"
              className="fill-slate-300 text-[10.5px] font-mono"
            >
              Industrial Compromise: 450°C (fast enough) + 200 atm (high yield without bursting
              pipes) + Fe catalyst
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Le Chatelier: Cooler T &amp; Higher P boost exothermic 4→2 mole yield</span>
          <span>Unreacted N₂/H₂ are recycled continuously</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Reactor Temperature"
            valueDisplay={`${tempC} °C`}
            min={250}
            max={600}
            step={25}
            value={tempC}
            onChange={setTempC}
          />
          <RangeControl
            label="Reactor Pressure"
            valueDisplay={`${pressureAtm} atm`}
            min={50}
            max={400}
            step={25}
            value={pressureAtm}
            onChange={setPressureAtm}
          />
          <ModeToggle
            label="Iron Catalyst Bed"
            value={catalystOn ? "on" : "off"}
            onChange={(v) => setCatalystOn(v === "on")}
            options={[
              { id: "on", label: "Porous Fe Present" },
              { id: "off", label: "No Catalyst" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Yield vs. Rate Compromise in Chemical Engineering"
      dynamicInsightBody={`At ${tempC}°C and ${pressureAtm} atm, equilibrium gives ${yieldPct.toFixed(1)}% NH₃ at rate ${rateScore}/100. Low temperatures give high yield but crawl too slowly without an iron catalyst.`}
      observationSummary={`T=${tempC}°C, P=${pressureAtm}atm, Fe=${catalystOn} -> Yield=${yieldPct.toFixed(1)}%, Rate=${rateScore}`}
      onSaveObservation={onSaveObservation}
    />
  );
}
