import React, { useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 1. Gauss's Law: Electric Flux & Hollow Conducting Shells
export function GaussElectricFluxSpheresSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["gauss-electric-flux-spheres"];
  const [qUc, setQUc] = useState(4.0);
  const [radiusM, setRadiusM] = useState(0.5);
  const [shellType, setShellType] = useState<"conductor" | "insulator">("conductor");

  const R = 0.4;
  const eps0 = 8.854e-12;
  const qEncC =
    radiusM >= R
      ? qUc * 1e-6
      : shellType === "conductor"
        ? 0
        : qUc * 1e-6 * Math.pow(radiusM / R, 3);
  const fluxNm2C = qEncC / eps0;
  const fieldNC = fluxNm2C / (4 * Math.PI * radiusM * radiusM);

  const metrics: MetricSnapshot[] = [
    { label: "Gaussian Radius (r)", value: `${radiusM.toFixed(2)}`, unit: `m (Sphere R=${R}m)` },
    { label: "Enclosed Charge (q_enc)", value: `${(qEncC * 1e6).toFixed(2)}`, unit: "μC" },
    { label: "Electric Flux (Φ_E)", value: `${(fluxNm2C / 1e5).toFixed(2)}×10⁵`, unit: "N·m²/C" },
    { label: "Field Magnitude E(r)", value: `${(fieldNC / 1e3).toFixed(1)}`, unit: "kN/C" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setQUc(4.0);
        setRadiusM(0.5);
        setShellType("conductor");
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Gauss law Gaussian sphere surrounding charged shell"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Φ_E = q_enc / ε₀ · r = {radiusM.toFixed(2)} m vs R = {R} m · E ={" "}
              {(fieldNC / 1e3).toFixed(1)} kN/C
            </text>
            <circle
              cx="290"
              cy="144"
              r="56"
              fill={shellType === "insulator" ? "rgba(245,158,11,0.22)" : "none"}
              stroke="#F59E0B"
              strokeWidth="4"
            />
            <circle
              cx="290"
              cy="144"
              r={radiusM * 140}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <text
              x="290"
              y="252"
              textAnchor="middle"
              className="fill-sky-300 text-[11px] font-mono"
            >
              {radiusM < R && shellType === "conductor"
                ? "Inside Conducting Shell: q_enc = 0 → E = 0 Everywhere!"
                : radiusM < R
                  ? "Inside Uniform Insulator: E ∝ r increases linearly from center"
                  : "Outside Any Spherical Charge: Φ_E independent of Gaussian radius r"}
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Conductors store all net excess static charge on outer surface</span>
          <span>Outside sphere: E(r) = k Q / r²</span>
        </div>
      }
      controls={
        <>
          <ModeToggle
            label="Sphere Distribution (R = 0.40 m)"
            value={shellType}
            onChange={setShellType}
            options={[
              { id: "conductor", label: "Conducting Shell" },
              { id: "insulator", label: "Solid Uniform Insulator" },
            ]}
          />
          <RangeControl
            label="Gaussian Surface Radius (r)"
            valueDisplay={`${radiusM.toFixed(2)} m`}
            min={0.15}
            max={0.8}
            step={0.05}
            value={radiusM}
            onChange={setRadiusM}
          />
          <RangeControl
            label="Total Sphere Charge (Q)"
            valueDisplay={`${qUc.toFixed(1)} μC`}
            min={1}
            max={10}
            step={0.5}
            value={qUc}
            onChange={setQUc}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Total Flux Tracks Enclosed Charge Only"
      dynamicInsightBody={`At r = ${radiusM.toFixed(2)} m, the Gaussian sphere encloses ${(qEncC * 1e6).toFixed(2)} μC, producing electric field ${(fieldNC / 1e3).toFixed(1)} kN/C.`}
      observationSummary={`${shellType}, r=${radiusM}m, Q=${qUc}uC -> E=${(fieldNC / 1e3).toFixed(1)} kN/C`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 2. Gravitational Potential Wells & Escape Energy
export function GravitationPotentialWellsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["gravitation-potential-wells"];
  const [altitudeRm, setAltitudeRm] = useState(1.5);

  const gSurface = 9.81;
  const gLocal = gSurface / (altitudeRm * altitudeRm);
  const potentialMjKg = -62.5 / altitudeRm;
  const vOrbKmS = 7.91 / Math.sqrt(altitudeRm);

  const metrics: MetricSnapshot[] = [
    { label: "Radial Distance (r)", value: `${altitudeRm.toFixed(2)}`, unit: "R_Earth" },
    { label: "Field Strength g(r)", value: gLocal.toFixed(2), unit: "m/s²" },
    { label: "Gravitational Potential V", value: potentialMjKg.toFixed(1), unit: "MJ/kg" },
    { label: "Circular Orbit Speed", value: vOrbKmS.toFixed(2), unit: "km/s" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setAltitudeRm(1.5)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="1/r gravitational potential well funnel curve"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              V(r) = −GM/r = {potentialMjKg.toFixed(1)} MJ/kg at r = {altitudeRm.toFixed(2)} R_E · g
              = {gLocal.toFixed(2)} m/s²
            </text>
            <line
              x1="60"
              y1="68"
              x2="520"
              y2="68"
              stroke="#64748B"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="452" y="60" className="fill-slate-400 text-[10px] font-mono">
              V = 0 (∞)
            </text>
            <polyline
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              points={Array.from({ length: 65 })
                .map((_, i) => {
                  const r = 1 + (i / 64) * 5;
                  const x = 110 + (r - 1) * 80;
                  const y = 68 + 165 / r;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ")}
            />
            <circle
              cx={110 + (altitudeRm - 1) * 80}
              cy={68 + 165 / altitudeRm}
              r="7"
              fill="#F59E0B"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Zero potential defined at ∞ → all bound orbits sit at negative potential V &lt; 0
          </span>
          <span>v_esc = √2 · v_orbit</span>
        </div>
      }
      controls={
        <RangeControl
          label="Distance From Earth Center"
          valueDisplay={`${altitudeRm.toFixed(2)} R_E`}
          min={1.0}
          max={5.5}
          step={0.25}
          value={altitudeRm}
          onChange={setAltitudeRm}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Negative Gravitational Well Binds Satellites"
      dynamicInsightBody={`At r = ${altitudeRm.toFixed(2)} R_E, climbing completely to infinity requires +${Math.abs(potentialMjKg).toFixed(1)} MJ per kilogram of spacecraft mass.`}
      observationSummary={`r=${altitudeRm} RE -> V=${potentialMjKg.toFixed(1)} MJ/kg, g=${gLocal.toFixed(2)} m/s2`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 3. Polarizers & Malus's Law (cos²θ)
export function PolarizationMalusLawSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["polarization-malus-law"];
  const [thetaDeg, setThetaDeg] = useState(45);
  const [insertMiddle, setInsertMiddle] = useState(false);

  const rad = (thetaDeg * Math.PI) / 180;
  const transmittedPct = insertMiddle
    ? 50 * Math.pow(Math.cos(rad), 2) * Math.pow(Math.cos(Math.PI / 2 - rad), 2)
    : 50 * Math.pow(Math.cos(rad), 2);

  const metrics: MetricSnapshot[] = [
    { label: "Unpolarized I₀", value: "100%", unit: "After P1 → 50%" },
    { label: "Analyzer Angle θ", value: `${thetaDeg}°`, unit: undefined },
    {
      label: "Middle Polarizer",
      value: insertMiddle ? `Inserted @ ${thetaDeg}°` : "None (2-Polarizer)",
      unit: undefined,
    },
    { label: "Final Output I", value: `${transmittedPct.toFixed(1)}%`, unit: "of original I₀" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setThetaDeg(45);
        setInsertMiddle(false);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Polarization analyzer Malus cos squared curve"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Malus Law: I = I₁ cos²(θ) · Transmitted Intensity = {transmittedPct.toFixed(1)}% of
              Unpolarized I₀
            </text>
            <rect
              x="70"
              y="96"
              width="90"
              height="86"
              rx="8"
              fill="rgba(245,158,11,0.16)"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="115"
              y="142"
              textAnchor="middle"
              className="fill-amber-200 text-[11px] font-mono"
            >
              P1 (0° → 50%)
            </text>
            {insertMiddle && (
              <>
                <rect
                  x="245"
                  y="96"
                  width="90"
                  height="86"
                  rx="8"
                  fill="rgba(56,189,248,0.16)"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <text
                  x="290"
                  y="142"
                  textAnchor="middle"
                  className="fill-sky-200 text-[11px] font-mono"
                >
                  P_mid ({thetaDeg}°)
                </text>
              </>
            )}
            <rect
              x="420"
              y="96"
              width="95"
              height="86"
              rx="8"
              fill={`rgba(16,185,129,${Math.max(0.08, transmittedPct / 50)})`}
              stroke="#10B981"
              strokeWidth="2"
            />
            <text
              x="467"
              y="136"
              textAnchor="middle"
              className="fill-emerald-200 text-[11px] font-mono"
            >
              {insertMiddle ? "Crossed 90°" : `Analyzer ${thetaDeg}°`}
            </text>
            <text
              x="467"
              y="156"
              textAnchor="middle"
              className="fill-slate-100 text-[12px] font-mono font-bold"
            >
              {transmittedPct.toFixed(1)}%
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Only transverse waves can be polarized (sound waves are longitudinal!)</span>
          <span>Sliding a 45° middle sheet revives dark 0°+90° crossed polarizers!</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label={insertMiddle ? "Middle Polarizer Angle (0°..90°)" : "Analyzer Angle (θ)"}
            valueDisplay={`${thetaDeg}°`}
            min={0}
            max={90}
            step={5}
            value={thetaDeg}
            onChange={setThetaDeg}
          />
          <ModeToggle
            label="3-Polarizer Paradox Mode"
            value={insertMiddle ? "3p" : "2p"}
            onChange={(v) => setInsertMiddle(v === "3p")}
            options={[
              { id: "2p", label: "2 Polarizers (Standard)" },
              { id: "3p", label: "Insert Between 0° & 90°" },
            ]}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        insertMiddle
          ? "Rotating Polarization Projection Restores Light"
          : "Cos²(θ) Vector Projection Attenuation"
      }
      dynamicInsightBody={
        insertMiddle
          ? `Even though 0° and 90° crossed filters block all light together, slipping a ${thetaDeg}° filter between them rotates the E-field vector and lets ${transmittedPct.toFixed(1)}% through!`
          : `After polarizer 1 cuts unpolarized light cleanly to 50%, rotating the analyzer to ${thetaDeg}° transmits ${transmittedPct.toFixed(1)}% of total beam power.`
      }
      observationSummary={`3P=${insertMiddle}, theta=${thetaDeg}° -> Output=${transmittedPct.toFixed(1)}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 4. Compton Scattering of X-Ray Photons
export function ComptonScatteringXraysSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["compton-scattering-xrays"];
  const [angleDeg, setAngleDeg] = useState(90);
  const [lambda0Pm, setLambda0Pm] = useState(71);

  const lambdaC = 2.426; // pm
  const deltaLambdaPm = lambdaC * (1 - Math.cos((angleDeg * Math.PI) / 180));
  const lambdaPrimePm = lambda0Pm + deltaLambdaPm;

  const metrics: MetricSnapshot[] = [
    { label: "Incident X-ray λ₀", value: `${lambda0Pm}`, unit: "pm" },
    { label: "Scattering Angle (θ)", value: `${angleDeg}°`, unit: undefined },
    { label: "Compton Shift Δλ", value: `+${deltaLambdaPm.toFixed(3)}`, unit: "pm" },
    { label: "Scattered Photon λ′", value: `${lambdaPrimePm.toFixed(2)}`, unit: "pm (Lower E)" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setAngleDeg(90);
        setLambda0Pm(71);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Compton X-ray photon billiard collision with electron"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Δλ = (h / m_e c)(1 − cos θ) = +{deltaLambdaPm.toFixed(3)} pm · λ′ ={" "}
              {lambdaPrimePm.toFixed(2)} pm
            </text>
            <line x1="60" y1="144" x2="270" y2="144" stroke="#38BDF8" strokeWidth="3" />
            <line
              x1="270"
              y1="144"
              x2="490"
              y2="144"
              stroke="#64748B"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle cx="270" cy="144" r="9" fill="#F59E0B" />
            {/* Scattered photon */}
            <line
              x1="270"
              y1="144"
              x2={270 + Math.cos((angleDeg * Math.PI) / 180) * 140}
              y2={144 - Math.sin((angleDeg * Math.PI) / 180) * 100}
              stroke="#10B981"
              strokeWidth="3"
            />
            {/* Recoil electron */}
            <line
              x1="270"
              y1="144"
              x2="400"
              y2="216"
              stroke="#F43F5E"
              strokeWidth="2.4"
              strokeDasharray="5 3"
            />
            <text x="412" y="220" className="fill-rose-300 text-[10.5px] font-mono">
              Recoil e⁻
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Compton Wavelength λ_C = h / (m_e c) = 2.426 pm</span>
          <span>Maximum shift = 2 λ_C = 4.85 pm at 180° backscatter</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Photon Scatter Angle (θ)"
            valueDisplay={`${angleDeg}°`}
            min={0}
            max={180}
            step={15}
            value={angleDeg}
            onChange={setAngleDeg}
          />
          <RangeControl
            label="Incident Wavelength (λ₀)"
            valueDisplay={`${lambda0Pm} pm`}
            min={20}
            max={120}
            step={5}
            value={lambda0Pm}
            onChange={setLambda0Pm}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Particle Momentum of Light Proved by Billiard Collision"
      dynamicInsightBody={`Classical waves cannot change wavelength upon scattering. At ${angleDeg}°, photon momentum p = h/λ kicks the electron forward, leaving a longer-wavelength (+${deltaLambdaPm.toFixed(2)} pm) X-ray.`}
      observationSummary={`theta=${angleDeg}°, l0=${lambda0Pm}pm -> dL=+${deltaLambdaPm.toFixed(3)}pm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
