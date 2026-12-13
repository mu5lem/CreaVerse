import React, { useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { ModeToggle, RangeControl } from "../../components/LabControls";
import { TOPIC_MAP } from "../../data/topics";
import { MetricSnapshot } from "../../types/science";

interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

// 8. Type Ia Supernovae & Accelerating Dark Energy
export function SupernovaType1aDarkEnergySim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["supernova-type1a-dark-energy"];
  const [omegaLambda, setOmegaLambda] = useState(0.7);
  const [zObs, setZObs] = useState(0.8);

  const omegaM = 1 - omegaLambda;
  // Illustrative luminosity distance enhancement from accelerating dark energy
  const dL = 4280 * (zObs + 0.5 * zObs * zObs * (1 - 0.75 * omegaM + 0.5 * omegaLambda));

  const metrics: MetricSnapshot[] = [
    {
      label: "Dark Energy (Ω_Λ)",
      value: omegaLambda.toFixed(2),
      unit: `Matter Ω_m = ${omegaM.toFixed(2)}`,
    },
    { label: "Supernova Redshift (z)", value: zObs.toFixed(2), unit: undefined },
    { label: "Luminosity Distance", value: `${Math.round(dL).toLocaleString()}`, unit: "Mpc" },
    {
      label: "Expansion Regime",
      value: omegaLambda > 0.35 ? "ACCELERATING (Λ-Driven)" : "Decelerating Matter",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setOmegaLambda(0.7);
        setZObs(0.8);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Type Ia supernova Hubble diagram showing dark energy dimming"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Standard Candle (1.44 M_☉ WD) · Ω_Λ = {omegaLambda.toFixed(2)} · At z ={" "}
              {zObs.toFixed(2)} → d_L = {Math.round(dL).toLocaleString()} Mpc
            </text>
            <polyline
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeDasharray="4 4"
              points={Array.from({ length: 40 })
                .map((_, i) => {
                  const z = (i / 39) * 1.4;
                  const dDecel = 4280 * (z + 0.5 * z * z * 0.25);
                  return `${56 + (z / 1.4) * 468},${228 - (dDecel / 11000) * 165}`;
                })
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#F43F5E"
              strokeWidth="3"
              points={Array.from({ length: 40 })
                .map((_, i) => {
                  const z = (i / 39) * 1.4;
                  const d = 4280 * (z + 0.5 * z * z * (1 - 0.75 * omegaM + 0.5 * omegaLambda));
                  return `${56 + (z / 1.4) * 468},${228 - (d / 11000) * 165}`;
                })
                .join(" ")}
            />
            <circle
              cx={56 + (zObs / 1.4) * 468}
              cy={228 - (dL / 11000) * 165}
              r="6.5"
              fill="#F59E0B"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Standardizable luminosity M_B ≈ −19.3 (5 billion suns!)</span>
          <span>Distant SNe appeared ~25% dimmer than decelerating matter predicted</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Dark Energy Density (Ω_Λ)"
            valueDisplay={omegaLambda.toFixed(2)}
            min={0}
            max={0.85}
            step={0.05}
            value={omegaLambda}
            onChange={setOmegaLambda}
          />
          <RangeControl
            label="Supernova Redshift (z)"
            valueDisplay={zObs.toFixed(2)}
            min={0.1}
            max={1.4}
            step={0.1}
            value={zObs}
            onChange={setZObs}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        omegaLambda > 0.35
          ? "Accelerated Expansion Stretches Cosmic Distances"
          : "Gravity Slows Matter-Dominated Cosmos"
      }
      dynamicInsightBody={`With Ω_Λ = ${omegaLambda.toFixed(2)}, distant Type Ia supernovae at z = ${zObs.toFixed(2)} sit at ${Math.round(dL).toLocaleString()} Mpc—dimmer than a decelerating universe without Λ.`}
      observationSummary={`OmegaL=${omegaLambda}, z=${zObs} -> dL=${Math.round(dL)} Mpc`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 9. Roche Lobe Overflow & X-Ray Binaries
export function RocheLobeMassTransferSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["roche-lobe-mass-transfer"];
  const [giantRadius, setGiantRadius] = useState(85);

  const overflowing = giantRadius >= 65;

  const metrics: MetricSnapshot[] = [
    { label: "Companion Radius", value: `${giantRadius}%`, unit: "of Roche Lobe" },
    {
      label: "Inner Lagrange Point L1",
      value: overflowing ? "OVERFLOW ACTIVE!" : "Detached Binary",
      unit: undefined,
    },
    { label: "Compact Accretor", value: "White Dwarf / NS / BH", unit: undefined },
    {
      label: "Observed Phenomenon",
      value: overflowing ? "Accretion Disk + X-Rays / Novae" : "Quiet Orbit",
      unit: undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setGiantRadius(85)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Binary Roche lobe figure-eight equipotential and L1 stream"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Donor Expansion = {giantRadius}% Roche Lobe ·{" "}
              {overflowing ? "Mass Streams Through L1 Onto Compact Star!" : "Detached System"}
            </text>
            <ellipse
              cx="195"
              cy="144"
              rx="95"
              ry="62"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <ellipse
              cx="395"
              cy="144"
              rx="75"
              ry="52"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <circle cx="195" cy="144" r={giantRadius * 0.62} fill="#EA580C" fillOpacity="0.82" />
            <circle cx="395" cy="144" r="9" fill="#38BDF8" />
            {overflowing && (
              <>
                <path
                  d="M 255 144 Q 325 128 386 140"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3.5"
                />
                <ellipse
                  cx="395"
                  cy="144"
                  rx="34"
                  ry="14"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="3"
                />
              </>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Gas cannot fall radially because of orbital angular momentum → forms a hot disk!
          </span>
          <span>Cygnus X-1 &amp; Type Ia progenitors evolve via Roche overflow</span>
        </div>
      }
      controls={
        <RangeControl
          label="Donor Star Evolution Radius"
          valueDisplay={`${giantRadius}% Lobe`}
          min={30}
          max={100}
          step={5}
          value={giantRadius}
          onChange={setGiantRadius}
        />
      }
      metrics={metrics}
      dynamicInsightTitle={
        overflowing
          ? "Inner Lagrange L1 Opens Tidal Mass Stream"
          : "Stars Orbit Independently Inside Equipotentials"
      }
      dynamicInsightBody="When an aging giant swells past the L1 gravitational saddle point, angular momentum winds stolen hydrogen into a glowing, X-ray-emitting accretion disk around its compact partner."
      observationSummary={`Radius=${giantRadius}% -> ${overflowing ? "L1 Overflow" : "Detached"}`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 10. Relativistic Jets, Synchrotron Beaming & Blazars
export function SynchrotronJetRelativisticSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["synchrotron-jet-relativistic"];
  const [beta, setBeta] = useState(0.95);
  const [viewDeg, setViewDeg] = useState(12);

  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const mu = Math.cos((viewDeg * Math.PI) / 180);
  const dopplerDelta = 1 / (gamma * (1 - beta * mu));
  const boostApp = Math.pow(dopplerDelta, 3);

  const metrics: MetricSnapshot[] = [
    { label: "Jet Speed (β = v/c)", value: beta.toFixed(2), unit: `γ = ${gamma.toFixed(1)}` },
    { label: "Viewing Angle θ", value: `${viewDeg}°`, unit: "to Earth line of sight" },
    { label: "Relativistic Doppler δ", value: `${dopplerDelta.toFixed(2)}×`, unit: undefined },
    { label: "Approaching Jet Boost", value: `${boostApp.toFixed(1)}×`, unit: "δ³ Brightness" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setBeta(0.95);
        setViewDeg(12);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Relativistic Doppler beaming of AGN jet"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              β = {beta.toFixed(2)}c (γ = {gamma.toFixed(1)}) · θ = {viewDeg}° → Approaching Jet
              Boosted {boostApp.toFixed(1)}×!
            </text>
            <circle cx="290" cy="144" r="14" fill="#020617" stroke="#38BDF8" strokeWidth="2.5" />
            <line
              x1="290"
              y1="144"
              x2="495"
              y2={144 - viewDeg * 1.4}
              stroke="#38BDF8"
              strokeWidth={Math.min(12, 3 + dopplerDelta * 2)}
            />
            <line
              x1="290"
              y1="144"
              x2="85"
              y2={144 + viewDeg * 1.4}
              stroke="#64748B"
              strokeWidth="2"
              opacity="0.35"
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>
            Twin jets shoot symmetrically, yet Doppler beaming makes the receding jet look faint!
          </span>
          <span>M87* famously shows only one bright approaching jet in visible light</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Jet Speed (v / c)"
            valueDisplay={`${beta.toFixed(2)}c`}
            min={0.3}
            max={0.99}
            step={0.03}
            value={beta}
            onChange={setBeta}
          />
          <RangeControl
            label="Observer Angle (θ)"
            valueDisplay={`${viewDeg}°`}
            min={5}
            max={80}
            step={5}
            value={viewDeg}
            onChange={setViewDeg}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Headlight Beaming Creates Blazar Brilliance"
      dynamicInsightBody={`At ${beta.toFixed(2)}c viewed within ${viewDeg}°, relativistic aberration concentrates synchrotron photons forward by δ³ ≈ ${boostApp.toFixed(1)}×.`}
      observationSummary={`beta=${beta}, theta=${viewDeg}° -> Boost=${boostApp.toFixed(1)}x`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 11. Cepheid Period-Luminosity Cosmic Distance Ladder
export function GalacticParallaxCepheidsSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["galactic-parallax-cepheids"];
  const [periodDays, setPeriodDays] = useState(10);
  const [appMag, setAppMag] = useState(22.0);

  const absMag = -2.81 * Math.log10(periodDays) - 1.43;
  const distMpc = Math.pow(10, (appMag - absMag + 5) / 5) / 1e6;

  const metrics: MetricSnapshot[] = [
    { label: "Pulsation Period (P)", value: `${periodDays}`, unit: "days" },
    { label: "Leavitt Abs. Mag (M_V)", value: absMag.toFixed(2), unit: "Intrinsic Output" },
    { label: "Apparent Mag (m)", value: appMag.toFixed(1), unit: "Observed" },
    { label: "Galaxy Distance", value: `${distMpc.toFixed(2)}`, unit: "Mpc" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setPeriodDays(10);
        setAppMag(22.0);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Cepheid period-luminosity light curve and distance modulus"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Leavitt Law · P = {periodDays} d → M = {absMag.toFixed(2)} · m = {appMag.toFixed(1)} →
              Distance = {distMpc.toFixed(2)} Mpc
            </text>
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.8"
              points={Array.from({ length: 80 })
                .map((_, i) => {
                  const ph = (i / 79) * 3;
                  const saw = ph % 1 < 0.2 ? (ph % 1) / 0.2 : 1 - ((ph % 1) - 0.2) / 0.8;
                  return `${56 + i * 5.8},${205 - saw * 110}`;
                })
                .join(" ")}
            />
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Henrietta Leavitt (1912) unlocked extragalactic distances up to ~30 Mpc!</span>
          <span>Distance Modulus: m − M = 5 log₁₀(d_pc) − 5</span>
        </div>
      }
      controls={
        <>
          <RangeControl
            label="Cepheid Pulsation Period"
            valueDisplay={`${periodDays} days`}
            min={3}
            max={50}
            step={1}
            value={periodDays}
            onChange={setPeriodDays}
          />
          <RangeControl
            label="Apparent Magnitude (m)"
            valueDisplay={appMag.toFixed(1)}
            min={12}
            max={27}
            step={0.5}
            value={appMag}
            onChange={setAppMag}
          />
        </>
      }
      metrics={metrics}
      dynamicInsightTitle="Longer Pulsation Period Signals Higher Intrinsic Luminosity"
      dynamicInsightBody={`Measuring a ${periodDays}-day pulsation locks intrinsic magnitude M = ${absMag.toFixed(2)}, turning apparent brightness m = ${appMag.toFixed(1)} into distance ${distMpc.toFixed(2)} Mpc.`}
      observationSummary={`P=${periodDays}d, m=${appMag} -> M=${absMag.toFixed(2)}, d=${distMpc.toFixed(2)}Mpc`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 12. Rotating Kerr Black Holes & Ergosphere
export function KerrBlackHoleErgosphereSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["kerr-black-hole-ergosphere"];
  const [spinA, setSpinA] = useState(0.9);

  const rHorizon = 1 + Math.sqrt(1 - spinA * spinA);
  const rErgosphereEq = 2.0;
  const maxPenroseEff = ((1 - Math.sqrt((1 + Math.sqrt(1 - spinA * spinA)) / 2)) * 100).toFixed(1);

  const metrics: MetricSnapshot[] = [
    { label: "Dimensionless Spin (a*)", value: spinA.toFixed(2), unit: "Max Kerr = 1.00" },
    { label: "Event Horizon (r_+)", value: `${rHorizon.toFixed(2)}`, unit: "GM/c²" },
    {
      label: "Equatorial Ergosphere",
      value: `${rErgosphereEq.toFixed(2)}`,
      unit: "GM/c² (Static Limit)",
    },
    { label: "Max Penrose Extraction", value: `${maxPenroseEff}%`, unit: "Rest Mass Energy" },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setSpinA(0.9)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Kerr black hole oblate ergosphere around event horizon"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              Kerr Spin a* = {spinA.toFixed(2)} · r_+ = {rHorizon.toFixed(2)} M · Max Penrose Yield
              = {maxPenroseEff}%
            </text>
            <ellipse
              cx="290"
              cy="144"
              rx="115"
              ry={Math.max(rHorizon * 44, 115 * (1 - spinA * 0.25))}
              fill="rgba(56,189,248,0.18)"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <circle
              cx="290"
              cy="144"
              r={rHorizon * 44}
              fill="#020617"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <text
              x="290"
              y="246"
              textAnchor="middle"
              className="fill-sky-300 text-[10.5px] font-mono"
            >
              Inside Ergosphere, frame dragging forces spacetime to rotate faster than c relative to
              infinity!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>Penrose Process splits a particle inside ergosphere to steal black hole spin!</span>
          <span>Maximum theoretical spin extraction = 29.3% (for a* = 1)</span>
        </div>
      }
      controls={
        <RangeControl
          label="Kerr Spin Parameter (a*)"
          valueDisplay={spinA.toFixed(2)}
          min={0}
          max={0.99}
          step={0.03}
          value={spinA}
          onChange={setSpinA}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Frame-Dragging Bulges the Ergosphere Equator"
      dynamicInsightBody={`At spin a* = ${spinA.toFixed(2)}, the horizon shrinks to ${rHorizon.toFixed(2)} GM/c², widening the gap beneath the 2.0 M static limit where Penrose energy extraction reaches up to ${maxPenroseEff}%.`}
      observationSummary={`a*=${spinA} -> r+=${rHorizon.toFixed(2)}M, Penrose=${maxPenroseEff}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}

// 13. Big Bang Nucleosynthesis & Primordial Abundance
export function CosmicNucleosynthesisBbnSim({ onSaveObservation }: SimProps) {
  const topic = TOPIC_MAP["cosmic-nucleosynthesis-bbn"];
  const [baryonRatio, setBaryonRatio] = useState(6.1); // x 10^-10

  const hePct = Math.min(27, 23.2 + 0.28 * baryonRatio).toFixed(1);
  const deutPpm = (26 * Math.pow(6.1 / baryonRatio, 1.6)).toFixed(1);

  const metrics: MetricSnapshot[] = [
    {
      label: "Baryon/Photon Ratio (η)",
      value: `${baryonRatio.toFixed(1)} × 10⁻¹⁰`,
      unit: undefined,
    },
    { label: "Primordial ⁴He Mass", value: `${hePct}%`, unit: "~24–25% Observed" },
    { label: "Deuterium (D/H)", value: `${deutPpm} × 10⁻⁶`, unit: "Baryometer!" },
    {
      label: "Cosmic Matter Constraint",
      value: "~4.9% Ordinary Baryons",
      unit: "Matches Planck CMB",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => setBaryonRatio(6.1)}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 276"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Big Bang nucleosynthesis primordial H, He, and Deuterium abundance bars"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              First 3–20 Minutes · η = {baryonRatio.toFixed(1)}×10⁻¹⁰ →{" "}
              {(100 - Number(hePct)).toFixed(1)}% H · {hePct}% ⁴He · D/H = {deutPpm} ppm
            </text>
            <rect
              x="64"
              y="88"
              width={(452 * (100 - Number(hePct))) / 100}
              height="34"
              rx="5"
              fill="#38BDF8"
            />
            <text x="64" y="76" className="fill-sky-300 text-[11px] font-mono">
              Hydrogen (¹H): {(100 - Number(hePct)).toFixed(1)}%
            </text>
            <rect
              x="64"
              y="158"
              width={(452 * Number(hePct)) / 100}
              height="34"
              rx="5"
              fill="#F59E0B"
            />
            <text x="64" y="146" className="fill-amber-300 text-[11px] font-mono">
              Helium-4 (⁴He): {hePct}%
            </text>
            <text
              x="290"
              y="238"
              textAnchor="middle"
              className="fill-emerald-300 text-[11px] font-mono"
            >
              Surviving Deuterium (D/H = {deutPpm} ppm) pins exact normal-matter density (~5% of
              Universe)!
            </text>
          </svg>
        </div>
      }
      secondaryChart={
        <div className="text-xs font-mono text-[var(--muted-foreground)] flex justify-between">
          <span>No stable mass-5 or mass-8 nuclei halted fusion before Carbon!</span>
          <span>Rapid expansion cooled T below 10⁸ K after ~20 minutes</span>
        </div>
      }
      controls={
        <RangeControl
          label="Baryon-to-Photon Ratio (η ×10⁻¹⁰)"
          valueDisplay={`${baryonRatio.toFixed(1)}`}
          min={2.0}
          max={10.0}
          step={0.3}
          value={baryonRatio}
          onChange={setBaryonRatio}
        />
      }
      metrics={metrics}
      dynamicInsightTitle="Primordial Deuterium Proves Non-Baryonic Dark Matter"
      dynamicInsightBody={`Because leftover deuterium (${deutPpm} ppm) burns rapidly if protons are crowded, BBN proves ordinary atoms account for only ~5% of the cosmos—agreeing independently with Planck CMB measurements!`}
      observationSummary={`eta=${baryonRatio}e-10 -> 4He=${hePct}%, D/H=${deutPpm}ppm`}
      onSaveObservation={onSaveObservation}
    />
  );
}
