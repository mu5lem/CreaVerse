import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const ASTRONOMY_SCALE_UNI: ScaleLabSpec[] = [
  // ── STELLAR STRUCTURE, EVOLUTION & COMPACT OBJECTS (16) ─────────────────────
  buildScaleSpec({
    id: "astro-uni-lane-emden-polytrope-star",
    title: "Lane–Emden Polytropic Star Structure & Hydrostatic Core",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Stellar Structure",
    equation: "(1/ξ²) d/dξ (ξ² dθ/dξ) = −θⁿ  ·  P = K ρ^(1 + 1/n)",
    summary:
      "Compare central-to-mean density concentration across polytropic indices from n=1.5 convective stars to n=3 radiative cores.",
    keyTakeaway:
      "Higher polytropic index n concentrates stellar mass far more tightly toward the core while enveloping it in an extended tenuous envelope.",
    scene: "stellar_cosmos",
    c1: ["Polytropic Index n", 0.5, 4.0, 0.5, "", 3.0],
    c2: ["Stellar Mass M", 0.3, 25.0, 0.5, "M☉", 1.0],
    calc: (n, M) => {
      const xi1 = n <= 0.5 ? 2.75 : n <= 1.5 ? 3.65 : n <= 2.5 ? 5.35 : n <= 3.0 ? 6.9 : 14.97;
      const rhoRatio = n <= 0.5 ? 1.8 : n <= 1.5 ? 5.99 : n <= 2.5 ? 23.4 : n <= 3.0 ? 54.18 : 622;
      const TcMk = 15.7 * Math.pow(M, 0.5) * (n >= 3 ? 1.15 : 0.85);
      return {
        m: [
          ["Surface Radius ξ₁", xi1.toFixed(2), ""],
          ["ρ_c / ρ_mean", rhoRatio.toFixed(1), "×"],
          ["Core Temp T_c", TcMk.toFixed(1), "MK"],
          ["Model Type", n <= 1.5 ? "Convective / WD" : "Radiative Sun-like", ""],
        ],
        r1: Math.min(1, Math.log10(rhoRatio) / 3),
        r2: n / 4,
        curve: (x) => Math.max(0, Math.cos((x * Math.PI) / 2) * Math.exp(-n * 0.35 * x)),
        axes: ["Radius r/R", "Density ρ/ρ_c"],
        state: `n=${n.toFixed(1)} · ρ_c/ρ̄=${rhoRatio.toFixed(1)}×`,
        title: "Dimensionless Hydrostatic Equilibrium",
        body: "Eddington’s standard radiative solar model corresponds closely to an n = 3 polytrope with 54× core-to-mean density.",
        sum: `n=${n},rho=${rhoRatio}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-pp-vs-cno-fusion-crossover",
    title: "Proton–Proton Chain vs. CNO Cycle Stellar Core Crossover",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Nuclear Astrophysics",
    equation: "ε_pp ∝ T⁴  vs.  ε_CNO ∝ T¹⁶",
    summary:
      "Identify the ~1.3 M☉ stellar mass threshold where extreme T¹⁶ CNO burning overtakes pp-chain fusion, turning cores convective.",
    keyTakeaway:
      "Because CNO luminosity rises steeply with core temperature (∝ T¹⁶), massive stars >1.3 M☉ drive turbulent convective cores.",
    scene: "stellar_cosmos",
    c1: ["Core Temp T_c", 8, 35, 1, "MK", 15],
    c2: ["Metallicity Z/Z☉", 0.1, 2.0, 0.1, "Z☉", 1.0],
    calc: (Tc, Z) => {
      const pp = Math.pow(Tc / 15, 4);
      const cno = 0.04 * Z * Math.pow(Tc / 15, 16);
      const tot = pp + cno;
      const cnoPct = (cno / tot) * 100;
      return {
        m: [
          ["pp-Chain Share", `${(100 - cnoPct).toFixed(1)}%`, ""],
          ["CNO Share", `${cnoPct.toFixed(1)}%`, ""],
          ["Core Convective?", cnoPct > 50 ? "Convective Core" : "Radiative Core", ""],
          ["Core Temp T_c", `${Tc}`, "MK"],
        ],
        r1: cnoPct / 100,
        r2: Tc / 35,
        curve: (x) => {
          const t = 8 + x * 27;
          const p = Math.pow(t / 15, 4);
          const c = 0.04 * Z * Math.pow(t / 15, 16);
          return (c / (p + c)) * 100;
        },
        axes: ["Core T (MK)", "CNO %"],
        state: `T=${Tc} MK · CNO=${cnoPct.toFixed(1)}%`,
        title: "Temperature Sensitivity of Nuclear Burning",
        body: "The Sun at 15.7 MK generates ~98% via the pp chain; stars above ~18 MK switch decisively to the CNO cycle.",
        sum: `Tc=${Tc},cno=${cnoPct.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-mass-luminosity-main-seq-lifetime",
    title: "Main-Sequence Mass–Luminosity Scaling & Nuclear Lifetime",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Stellar Evolution",
    equation: "L / L☉ ≈ (M / M☉)^(3.5)  ·  τ_MS ≈ 10 Gyr · (M/M☉)^(−2.5)",
    summary:
      "Calculate main-sequence nuclear fuel lifetimes across stellar masses from long-lived red dwarfs to short-lived O-type supergiants.",
    keyTakeaway:
      "A 20 M☉ star burns through twenty times the fuel thousands of times faster, exploding in ~10 Myr while red dwarfs burn for trillions of years.",
    scene: "stellar_cosmos",
    c1: ["Stellar Mass M", 0.15, 40.0, 0.25, "M☉", 1.0],
    c2: ["Core Fuel Frac", 0.08, 0.15, 0.01, "", 0.1],
    calc: (M, frac) => {
      const L =
        M < 0.43
          ? 0.23 * Math.pow(M, 2.3)
          : M < 2
            ? Math.pow(M, 4.0)
            : M < 20
              ? 1.4 * Math.pow(M, 3.5)
              : 32000 * M;
      const tauGyr = (10 * (frac / 0.1) * M) / L;
      return {
        m: [
          ["Luminosity L", L > 1000 ? L.toExponential(2) : L.toFixed(3), "L☉"],
          [
            "MS Lifetime τ",
            tauGyr >= 1 ? `${tauGyr.toFixed(2)} Gyr` : `${(tauGyr * 1000).toFixed(1)} Myr`,
            "",
          ],
          ["Mass M", M.toFixed(2), "M☉"],
          ["Fate", M > 8 ? "Core-Collapse SN" : "White Dwarf", ""],
        ],
        r1: Math.min(1, Math.log10(1 + L) / 6),
        r2: M / 40,
        curve: (x) => Math.log10(1 + Math.pow(0.2 + x * 25, 3.5)),
        axes: ["Mass M/M☉", "log₁₀(L/L☉)"],
        state: `M=${M.toFixed(1)}M☉ · τ=${tauGyr >= 1 ? tauGyr.toFixed(1) + " Gyr" : (tauGyr * 1000).toFixed(0) + " Myr"}`,
        title: "Eddington Radiative Diffusion Law",
        body: "Massive stars burn prodigiously hot cores to support crushing self-gravity, exhausting hydrogen rapidly.",
        sum: `M=${M},L=${L.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-kramers-rosseland-opacity-photosphere",
    title: "Kramers Opacity & Radiative vs. Convective Envelope",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Stellar Interiors",
    equation: "κ ∝ ρ T^(−3.5)  ·  ∇_rad > ∇_ad → Convection",
    summary:
      "Examine Rosseland mean opacity regimes (bound-free Kramers vs. electron scattering) controlling Schwarzschild convective instability.",
    keyTakeaway:
      "Cool stellar outer layers trap escaping photons via high H⁻ opacity, triggering boiling convective envelopes like solar granules.",
    scene: "thermo_fluid",
    c1: ["Temperature log₁₀T", 3.6, 7.2, 0.1, "K exp", 5.5],
    c2: ["Density ρ", 0.001, 5.0, 0.1, "g/cm³", 0.5],
    calc: (logT, rho) => {
      const T = Math.pow(10, logT);
      const kapEs = 0.34;
      const kapKramers = 4e22 * rho * Math.pow(T, -3.5);
      const kapTot = kapEs + Math.min(500, kapKramers);
      const conv = kapTot > 15;
      return {
        m: [
          ["Total Opacity κ", kapTot > 100 ? kapTot.toFixed(0) : kapTot.toFixed(2), "cm²/g"],
          ["Dominant Source", kapKramers > kapEs ? "Kramers Bound-Free" : "Thomson e⁻ Scatter", ""],
          ["Energy Mode", conv ? "Convective Boiling" : "Radiative Transfer", ""],
          ["Temp T", T > 1e5 ? T.toExponential(1) : T.toFixed(0), "K"],
        ],
        r1: Math.min(1, Math.log10(1 + kapTot) / 3),
        r2: (logT - 3.6) / 3.6,
        curve: (x) => Math.min(10, 0.34 + 4e22 * rho * Math.pow(Math.pow(10, 3.6 + x * 3.6), -3.5)),
        axes: ["log₁₀ T", "Opacity κ"],
        state: `κ=${kapTot.toFixed(2)} cm²/g (${conv ? "Convective" : "Radiative"})`,
        title: "Schwarzschild Stability Criterion",
        body: "Opacity drops sharply in hot stellar interiors until constant Thomson electron scattering (0.34 cm²/g) dominates.",
        sum: `logT=${logT},kap=${kapTot.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-tolman-oppenheimer-volkoff-ns",
    title: "Neutron Star Degeneracy & Tolman–Oppenheimer–Volkoff Limit",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Compact Objects",
    equation: "dP/dr = −G(ρ + P/c²)(m + 4πr³P/c²) / [r²(1 − 2Gm/rc²)]",
    summary:
      "Inspect general-relativistic pressure self-gravity amplifying collapse above the ~2.2 M☉ TOV maximum neutron star mass.",
    keyTakeaway:
      "Unlike Newtonian gravity, GR pressure contributes directly to spacetime curvature, imposing an upper mass limit ~2.1–2.3 M☉ before black hole collapse.",
    scene: "stellar_cosmos",
    c1: ["Neutron Star Mass", 1.0, 2.5, 0.05, "M☉", 1.4],
    c2: ["EOS Stiffness", 0.8, 1.3, 0.05, "rel", 1.0],
    calc: (M, eos) => {
      const mMax = 2.15 * eos;
      const collapsed = M >= mMax;
      const radiusKm = collapsed ? 2.95 * M : Math.max(9.5, 13.0 * eos - 1.2 * (M - 1.4));
      const surfRedshift = 1 / Math.sqrt(Math.max(0.05, 1 - (2.95 * M) / radiusKm)) - 1;
      return {
        m: [
          ["Compact Status", collapsed ? "Black Hole Collapse" : "Stable Neutron Star", ""],
          ["Radius R", radiusKm.toFixed(2), "km"],
          ["TOV Max M_max", mMax.toFixed(2), "M☉"],
          ["Grav. Redshift z", collapsed ? "∞ (Horizon)" : surfRedshift.toFixed(3), ""],
        ],
        r1: Math.min(1, M / mMax),
        r2: radiusKm / 16,
        curve: (x) => {
          const mv = 0.8 + x * (mMax - 0.85);
          return Math.max(9.5, 13.0 * eos - 1.2 * (mv - 1.4));
        },
        axes: ["Mass M/M☉", "Radius (km)"],
        state: collapsed
          ? `M>${mMax.toFixed(2)}M☉ → Black Hole`
          : `R=${radiusKm.toFixed(1)} km · z=${surfRedshift.toFixed(2)}`,
        title: "Relativistic Degenerate Equilibrium",
        body: "Measuring masses of millisecond pulsars via Shapiro delay constrains dense nuclear equation-of-state stiffness.",
        sum: `M=${M},R=${radiusKm.toFixed(1)}km`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-magnetar-dipolar-spindown-braking",
    title: "Pulsar Braking Index, Characteristic Age & Magnetic Field",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Compact Objects",
    equation: "B_surf ≈ 3.2×10¹⁹ √(P · Ṗ) G  ·  τ_c = P / (2 Ṗ)",
    summary:
      "Infer neutron star dipole magnetic fields (10¹² G pulsars vs. 10¹⁵ G magnetars) directly from radio spin period P and slowdown rate Ṗ.",
    keyTakeaway:
      "Magnetic dipole radiation extracts rotational kinetic energy smoothly, slowing young millisecond Crab-like pulsars rapidly.",
    scene: "orbital_gravity",
    c1: ["Spin Period P", 0.01, 10.0, 0.05, "s", 0.033],
    c2: ["Spindown log₁₀(Ṗ)", -17, -10, 0.5, "s/s", -12.5],
    calc: (P, logPdot) => {
      const pdot = Math.pow(10, logPdot);
      const Bgauss = 3.2e19 * Math.sqrt(P * pdot);
      const ageYr = P / (2 * pdot) / 3.156e7;
      const cls =
        Bgauss > 1e14 ? "Magnetar" : P < 0.03 && Bgauss < 1e10 ? "Recycled MSP" : "Radio Pulsar";
      return {
        m: [
          ["Surface B", Bgauss.toExponential(2), "G"],
          [
            "Char. Age τ_c",
            ageYr > 1e6 ? `${(ageYr / 1e6).toFixed(1)} Myr` : `${ageYr.toFixed(0)} yr`,
            "",
          ],
          ["Class", cls, ""],
          ["Period P", `${P.toFixed(3)} s`, ""],
        ],
        r1: Math.min(1, Math.log10(Bgauss) / 16),
        r2: (logPdot + 17) / 7,
        curve: (x) => Math.log10(3.2e19 * Math.sqrt(P * Math.pow(10, -17 + x * 7))),
        axes: ["log Ṗ", "log B (G)"],
        state: `${cls} · B=${Bgauss.toExponential(1)} G`,
        title: "P–Ṗ Pulsar Population Diagram",
        body: "Young supernova-remnant pulsars begin in the upper left with high spin-down luminosity before evolving toward the death line.",
        sum: `B=${Bgauss.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-shakura-sunyaev-accretion-disk",
    title: "Shakura–Sunyaev α-Accretion Disk Temperature Profile",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Accretion Astrophysics",
    equation: "T(r) ∝ (G M Ṁ / r³)^(1/4)  ·  L_acc = η Ṁ c²",
    summary:
      "Trace multi-temperature blackbody disk profiles around stellar-mass X-ray binaries versus supermassive quasars.",
    keyTakeaway:
      "Innermost orbits around stellar black holes glow in million-kelvin X-rays, whereas supermassive AGN disks peak in UV/optical bands.",
    scene: "stellar_cosmos",
    c1: ["BH Mass log₁₀(M/M☉)", 1, 9, 0.5, "log M☉", 1],
    c2: ["Accretion Ṁ/Ṁ_Edd", 0.01, 1.0, 0.05, "", 0.3],
    calc: (logM, mdotEdd) => {
      const M = Math.pow(10, logM);
      const TmaxK = 1.2e7 * Math.pow(mdotEdd / M, 0.25);
      const peakKev = 2.82 * 8.617e-8 * TmaxK;
      const lumErg = 1.26e38 * M * mdotEdd;
      return {
        m: [
          ["Inner T_max", TmaxK > 1e5 ? TmaxK.toExponential(2) : TmaxK.toFixed(0), "K"],
          [
            "Disk Peak",
            peakKev > 0.1 ? `${peakKev.toFixed(2)} keV` : `${(peakKev * 1000).toFixed(1)} eV`,
            "",
          ],
          ["Luminosity", lumErg.toExponential(1), "erg/s"],
          ["ISCO Radius", `${(8.86 * M).toFixed(0)}`, "km"],
        ],
        r1: (logM - 1) / 8,
        r2: mdotEdd,
        curve: (x) => Math.pow(1 / (0.15 + x * 0.85), 0.75),
        axes: ["Radius r/r_in", "T(r) / T_in"],
        state: `T_max=${TmaxK.toExponential(1)} K`,
        title: "Viscous Angular Momentum Transport",
        body: "Magnetorotational instability (MRI) viscosity heats infalling gas as gravitational potential energy converts into thermal radiation.",
        sum: `logM=${logM},T=${TmaxK.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-bondi-spherical-accretion-rate",
    title: "Bondi Hydrodynamic Spherical Accretion & Sonic Radius",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Gas Dynamics",
    equation: "R_B = 2 G M / c_s²  ·  Ṁ_B ∝ M² ρ_∞ / c_s³",
    summary:
      "Calculate transonic gas capture radius and Bondi accretion rate onto black holes or protostars embedded in interstellar clouds.",
    keyTakeaway:
      "Bondi capture grows as M²/c_s³, letting cold dense molecular gas feed massive compact objects dramatically faster than hot diffuse halos.",
    scene: "orbital_gravity",
    c1: ["Sound Speed c_s", 5, 100, 5, "km/s", 15],
    c2: ["Object Mass M", 1, 100, 2, "M☉", 10],
    calc: (csKms, M) => {
      const rbAu = (2 * 6.674e-11 * M * 1.989e30) / Math.pow(csKms * 1000, 2) / 1.496e11;
      const rateRel = (M * M) / Math.pow(csKms / 10, 3);
      return {
        m: [
          [
            "Bondi Radius R_B",
            rbAu > 1000 ? `${(rbAu / 1000).toFixed(2)} kAU` : `${rbAu.toFixed(1)} AU`,
            "",
          ],
          ["Rel. Rate Ṁ", rateRel > 1000 ? rateRel.toExponential(1) : rateRel.toFixed(1), "Ṁ₀"],
          ["Sonic Mach", "1.00", "at R_sonic"],
          ["Mass M", `${M}`, "M☉"],
        ],
        r1: Math.min(1, rbAu / 200),
        r2: csKms / 100,
        curve: (x) => 1 / Math.pow(0.15 + x * 0.85, 2),
        axes: ["Radius r/R_B", "Infall v / c_s"],
        state: `R_B=${rbAu.toFixed(1)} AU`,
        title: "Gravitational Capture Cross-Section",
        body: "Inside the Bondi radius, gravitational escape speed exceeds gas thermal sound speed so pressure can no longer halt infall.",
        sum: `M=${M},RB=${rbAu.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-saha-boltzmann-hydrogen-ionize",
    title: "Saha Ionization Equation & Stellar Balmer Line Peak",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Stellar Atmospheres",
    equation: "n_{i+1} n_e / n_i = (2 Z_{i+1}/Z_i) (2π m_e k T / h²)^(3/2) e^(−χ_i / kT)",
    summary:
      "See why hydrogen Balmer absorption lines peak sharply in A-type (~9,500 K) stars rather than cooler M or hotter O stars.",
    keyTakeaway:
      "Cool stars lack n=2 excited hydrogen atoms while hot O stars ionize hydrogen completely—explaining why spectral classes trace temperature, not composition.",
    scene: "stellar_cosmos",
    c1: ["Photosphere T_eff", 3500, 30000, 500, "K", 9500],
    c2: ["Electron Press P_e", 1, 100, 5, "dyn/cm²", 20],
    calc: (T, Pe) => {
      const kEv = 8.617e-5;
      const exciteFrac = Math.exp(-10.2 / (kEv * T));
      const sahaRHS = (0.666 * Math.pow(T, 2.5) * Math.exp(-13.6 / (kEv * T))) / Math.max(0.1, Pe);
      const ionFrac = sahaRHS / (1 + sahaRHS);
      const balmerStrength = (1 - ionFrac) * Math.min(1, exciteFrac * 1e5);
      return {
        m: [
          ["H Ionized %", `${(ionFrac * 100).toFixed(1)}%`, "H II"],
          ["Neutral H I", `${((1 - ionFrac) * 100).toFixed(1)}%`, ""],
          ["Balmer Hα Rel.", `${(Math.min(1, balmerStrength) * 100).toFixed(0)}%`, "strength"],
          [
            "Spectral Class",
            T > 25000
              ? "O"
              : T > 10000
                ? "B"
                : T > 7500
                  ? "A"
                  : T > 6000
                    ? "F"
                    : T > 5200
                      ? "G"
                      : "K/M",
            "",
          ],
        ],
        r1: ionFrac,
        r2: Math.min(1, balmerStrength),
        curve: (x) => {
          const tv = 4000 + x * 22000;
          const sr = (0.666 * Math.pow(tv, 2.5) * Math.exp(-13.6 / (kEv * tv))) / Pe;
          const ifr = sr / (1 + sr);
          return Math.min(1, (1 - ifr) * Math.exp(-10.2 / (kEv * tv)) * 1e5);
        },
        axes: ["Temp T_eff", "Balmer Line"],
        state: `T=${T}K · Ion=${(ionFrac * 100).toFixed(0)}% · Balmer=${(Math.min(1, balmerStrength) * 100).toFixed(0)}%`,
        title: "Cecilia Payne’s Spectral Key",
        body: "Payne-Gaposchkin applied Saha’s equation in 1925 to prove stars are overwhelmingly hydrogen and helium.",
        sum: `T=${T},ion=${(ionFrac * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-eddington-limb-darkening-atmosphere",
    title: "Solar Limb Darkening & Eddington–Barbier Optical Depth",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Radiative Transfer",
    equation: "I(μ) / I(1) = 1 − u (1 − μ)  (μ = cos θ)",
    summary:
      "Probe deeper hotter solar photospheric layers at disk center (μ=1) versus cooler upper optical depth τ=1 near the limb (μ → 0).",
    keyTakeaway:
      "Looking obliquely near the Sun’s edge hits optical depth τ = 1 higher up in cooler gas, making solar edges visibly darker and redder.",
    scene: "stellar_cosmos",
    c1: ["Viewing cos θ = μ", 0.05, 1.0, 0.05, "", 0.4],
    c2: ["Limb Coeff u(λ)", 0.2, 0.9, 0.05, "", 0.6],
    calc: (mu, u) => {
      const iRel = 1 - u * (1 - mu);
      const tEffRatio = Math.pow(iRel, 0.25);
      return {
        m: [
          ["Rel. Intensity I/I₀", `${(iRel * 100).toFixed(1)}%`, ""],
          ["Probe Temp", `${(5778 * tEffRatio).toFixed(0)}`, "K"],
          ["Disk Pos r/R☉", Math.sqrt(Math.max(0, 1 - mu * mu)).toFixed(2), ""],
          ["Angle θ", `${((Math.acos(mu) * 180) / Math.PI).toFixed(0)}°`, ""],
        ],
        r1: iRel,
        r2: mu,
        curve: (x) => 1 - u * (1 - x),
        axes: ["μ = cos θ", "I(μ) / I(1)"],
        state: `μ=${mu.toFixed(2)} → I=${(iRel * 100).toFixed(0)}%`,
        title: "Eddington–Barbier τ ≈ 2/3 Relation",
        body: "Blue wavelengths have steeper source-function gradients and stronger limb darkening than red wavelengths.",
        sum: `mu=${mu},I=${iRel.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-supernova-sedov-taylor-blast",
    title: "Sedov–Taylor Supernova Remnant Blast Wave Expansion",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Interstellar Medium",
    equation: "R(t) = (E₀ / ρ₀)^(1/5) t^(2/5)",
    summary:
      "Follow energy-conserving adiabatic supernova shock expansion into uniform interstellar hydrogen over millennia.",
    keyTakeaway:
      "During the Sedov–Taylor phase, shock radius scales cleanly as t^(2/5), heating swept-up interstellar gas to X-ray million-kelvin temperatures.",
    scene: "stellar_cosmos",
    c1: ["Remnant Age t", 100, 50000, 500, "yr", 1000],
    c2: ["ISM Density n₀", 0.05, 10.0, 0.1, "cm⁻³", 1.0],
    calc: (tYr, n0) => {
      const E51 = 1.0;
      const tSec = tYr * 3.156e7;
      const rho0 = n0 * 1.67e-24;
      const rCm = 1.15 * Math.pow((E51 * 1e51 * tSec * tSec) / rho0, 0.2);
      const rPc = rCm / 3.086e18;
      const vKms = (0.4 * rCm) / tSec / 1e5;
      return {
        m: [
          ["Shock Radius R", rPc.toFixed(2), "pc"],
          ["Shock Speed v_s", vKms.toFixed(0), "km/s"],
          ["Post-Shock T", (1.4e7 * Math.pow(vKms / 1000, 2)).toExponential(1), "K"],
          ["Age", `${tYr}`, "yr"],
        ],
        r1: Math.min(1, rPc / 25),
        r2: Math.min(1, vKms / 5000),
        curve: (x) => Math.pow(0.05 + x * 0.95, 0.4),
        axes: ["Age t", "R ∝ t^(2/5)"],
        state: `R=${rPc.toFixed(2)} pc · v=${vKms.toFixed(0)} km/s`,
        title: "Self-Similar Adiabatic Blast Wave",
        body: "Once radiative cooling turns efficient around 30,000 years, expansion slows to momentum-conserving snowplow scaling R ∝ t^(1/4).",
        sum: `t=${tYr},R=${rPc.toFixed(2)}pc`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-alfven-magnetohydrodynamic-wave",
    title: "Magnetohydrodynamic (MHD) Alfvén Waves in Solar Corona",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Astrophysical Plasmas",
    equation: "v_A = B / √(μ₀ ρ)  ·  β_plasma = P_gas / P_mag",
    summary:
      "Compute Alfvén wave propagation speed along coronal magnetic flux tubes and plasma beta β balancing thermal vs. magnetic pressure.",
    keyTakeaway:
      "In low-β solar active regions, magnetic tension dominates gas inertia, whipping Alfvén waves upward at >1000 km/s to heat the corona.",
    scene: "wave_optics",
    c1: ["Magnetic Field B", 1, 200, 5, "G", 40],
    c2: ["Density log₁₀(n)", 7, 11, 0.25, "cm⁻³", 9],
    calc: (Bgauss, logN) => {
      const nCm3 = Math.pow(10, logN);
      const vAKms = (2.18e6 * Bgauss) / Math.sqrt(nCm3);
      const pMag = (Bgauss * Bgauss) / (8 * Math.PI);
      const pGas = 2 * nCm3 * 1.38e-16 * 1e6;
      const beta = pGas / Math.max(1e-6, pMag);
      return {
        m: [
          ["Alfvén v_A", vAKms.toFixed(0), "km/s"],
          ["Plasma β", beta < 0.01 ? beta.toExponential(1) : beta.toFixed(3), ""],
          ["Dominance", beta < 1 ? "Magnetically Driven" : "Gas-Pressure Dominated", ""],
          ["Field B", `${Bgauss}`, "G"],
        ],
        r1: Math.min(1, vAKms / 5000),
        r2: Bgauss / 200,
        curve: (x) => Math.sin(x * Math.PI * 6) * Math.min(1, 0.3 + Bgauss / 200),
        axes: ["Field Line z", "δB Transverse"],
        state: `v_A=${vAKms.toFixed(0)} km/s · β=${beta.toExponential(1)}`,
        title: "Frozen-In Magnetic Flux Tension",
        body: "Alfvén waves transport energy along magnetic field lines analogously to waves plucking a taut guitar string.",
        sum: `B=${Bgauss},vA=${vAKms.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-pulsar-dispersion-measure-ism",
    title: "Radio Pulsar Dispersion Measure (DM) & Interstellar Electron Density",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Radio Astronomy",
    equation: "Δt_delay = 4.15×10³ · DM · (ν_low⁻² − ν_high⁻²) MHz² s",
    summary:
      "Measure Galactic free-electron column density DM from frequency-dependent pulse arrival delays across radio bands.",
    keyTakeaway:
      "Lower radio frequencies travel slightly slower through ionized interstellar plasma, allowing DM to map Galactic electron clouds and FRB distances.",
    scene: "wave_optics",
    c1: ["Dispersion DM", 10, 500, 10, "pc/cm³", 100],
    c2: ["Low Band Freq", 200, 1200, 50, "MHz", 400],
    calc: (dm, fLow) => {
      const fHigh = 1400;
      const delayMs = 4.15e6 * dm * (1 / (fLow * fLow) - 1 / (fHigh * fHigh));
      const distKpc = dm / 30;
      return {
        m: [
          [
            "Arrival Delay Δt",
            delayMs > 1000 ? `${(delayMs / 1000).toFixed(2)} s` : `${delayMs.toFixed(1)} ms`,
            "",
          ],
          ["Est. Distance", distKpc.toFixed(2), "kpc"],
          ["DM Value", `${dm}`, "pc·cm⁻³"],
          ["Band", `${fLow}–1400`, "MHz"],
        ],
        r1: Math.min(1, delayMs / 20000),
        r2: dm / 500,
        curve: (x) => 1 / Math.pow(0.2 + x * 0.8, 2),
        axes: ["Freq ν", "Delay ∝ ν⁻²"],
        state: `Δt=${delayMs.toFixed(0)} ms · d≈${distKpc.toFixed(1)} kpc`,
        title: "Galactic Plasma Chromatic Delay",
        body: "Extragalactic Fast Radio Bursts (FRBs) show huge DM values far exceeding the Milky Way contribution, pinpointing cosmological hosts.",
        sum: `dm=${dm},dt=${delayMs.toFixed(0)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-sunyaev-zeldovich-cluster-cmb",
    title: "Sunyaev–Zel’dovich Effect: CMB Scattering Off Galaxy Clusters",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Observational Cosmology",
    equation: "ΔI / I ∝ y [x coth(x/2) − 4]  (Null at 217 GHz)",
    summary:
      "Track inverse-Compton spectral distortion of Cosmic Microwave Background photons passing through hot intracluster plasma.",
    keyTakeaway:
      "SZ surface brightness is completely independent of galaxy-cluster redshift, discovering massive distant clusters effortlessly.",
    scene: "wave_optics",
    c1: ["Observing Freq ν", 60, 400, 10, "GHz", 150],
    c2: ["Compton y (×10⁻⁴)", 0.5, 5.0, 0.25, "", 2.0],
    calc: (nuGhz, y4) => {
      const x = nuGhz / 56.78;
      const fSz = x / Math.tanh(x / 2) - 4;
      const dT_uK = 2.7255e6 * (y4 * 1e-4) * fSz;
      return {
        m: [
          ["CMB Shift ΔT", `${dT_uK > 0 ? "+" : ""}${dT_uK.toFixed(0)}`, "μK"],
          ["Regime", nuGhz < 217 ? "Temperature Decrement" : "Intensity Increment", ""],
          ["Null Crossover", "217", "GHz"],
          ["Compton y", `${y4}×10⁻⁴`, ""],
        ],
        r1: Math.min(1, Math.abs(dT_uK) / 1000),
        r2: nuGhz / 400,
        curve: (u) => {
          const xv = (60 + u * 340) / 56.78;
          return (xv / Math.tanh(xv / 2) - 4) * 200;
        },
        axes: ["Freq (GHz)", "ΔT_SZ (μK)"],
        state: `ΔT=${dT_uK > 0 ? "+" : ""}${dT_uK.toFixed(0)} μK @ ${nuGhz} GHz`,
        title: "Redshift-Independent Cluster Finder",
        body: "Below 217 GHz clusters cast cold dark SZ shadows on the microwave sky; above 217 GHz they glow bright.",
        sum: `nu=${nuGhz},dT=${dT_uK.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-dynamical-friction-chandrasekhar",
    title: "Chandrasekhar Dynamical Friction & SMBH Merger Sinking",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Galactic Dynamics",
    equation: "F_df ∝ G² M² ρ ln Λ / v²",
    summary:
      "Model gravitational wake drag pulling satellite galaxies and massive black holes inward toward galactic nuclei.",
    keyTakeaway:
      "Because friction scales as M², massive globular clusters and galactic cores spiral rapidly inward while single stars ignore it.",
    scene: "orbital_gravity",
    c1: ["Object Mass M", 1, 50, 2, "×10⁶ M☉", 10],
    c2: ["Orbital Speed v", 80, 350, 10, "km/s", 180],
    calc: (m6, v) => {
      const tSinkGyr = (12.0 * Math.pow(v / 200, 3)) / m6;
      const dragRel = (m6 * m6) / Math.pow(v / 180, 2);
      return {
        m: [
          ["Decay Time τ_df", tSinkGyr.toFixed(2), "Gyr"],
          ["Drag Strength", dragRel.toFixed(1), "rel"],
          ["Mass M", `${m6}×10⁶`, "M☉"],
          ["Fate", tSinkGyr < 13.8 ? "Merges in Hubble Time" : "Survives in Halo", ""],
        ],
        r1: Math.min(1, 1 / Math.max(0.1, tSinkGyr)),
        r2: m6 / 50,
        curve: (x) => Math.max(0.05, 1 - x * Math.min(1, 5 / Math.max(0.2, tSinkGyr))),
        axes: ["Time (5 Gyr)", "Orbit r / r₀"],
        state: `τ_sink=${tSinkGyr.toFixed(2)} Gyr`,
        title: "Gravitational Polarization Wake",
        body: "As a massive body plows through background dark matter and stars, it pulls a dense trailing wake behind itself that slows it down.",
        sum: `m=${m6},tau=${tSinkGyr.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-eddington-virial-galaxy-cluster",
    title: "Virial Theorem Mass of Galaxy Clusters & Dark Matter Inference",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Extragalactic Dynamics",
    equation: "2 K + U = 0  →  M_vir ≈ 3 R σ_v² / G",
    summary:
      "Measure total gravitating cluster mass from galaxy radial velocity dispersion σ_v to uncover dark-matter domination.",
    keyTakeaway:
      "Zwicky’s 1933 Coma Cluster virial calculation revealed ~85% invisible non-baryonic dark matter binding clusters against dispersal.",
    scene: "orbital_gravity",
    c1: ["Dispersion σ_v", 300, 1400, 50, "km/s", 900],
    c2: ["Cluster Radius R", 0.5, 4.0, 0.25, "Mpc", 2.0],
    calc: (sig, rMpc) => {
      const m14 = (3 * (rMpc * 3.086e22) * Math.pow(sig * 1000, 2)) / 6.674e-11 / (1.989e30 * 1e14);
      const tCrossGyr = (rMpc * 3.086e19) / (sig * 3.156e16);
      return {
        m: [
          ["Virial Mass M", `${m14.toFixed(2)}×10¹⁴`, "M☉"],
          ["Crossing Time", tCrossGyr.toFixed(2), "Gyr"],
          ["Est. DM Fraction", "~85%", "non-baryonic"],
          ["σ_v Dispersion", `${sig}`, "km/s"],
        ],
        r1: Math.min(1, m14 / 30),
        r2: sig / 1400,
        curve: (x) =>
          (3 * (rMpc * 3.086e22) * Math.pow((300 + x * 1100) * 1000, 2)) /
          6.674e-11 /
          (1.989e30 * 1e14),
        axes: ["Dispersion σ_v", "M_vir (10¹⁴ M☉)"],
        state: `M_vir=${m14.toFixed(2)}×10¹⁴ M☉`,
        title: "Zwicky Dark Matter Proof",
        body: "Cluster gravitational lensing and X-ray hydrostatic equilibrium independently confirm the exact same dark-matter mass.",
        sum: `sig=${sig},M=${m14.toFixed(2)}`,
      };
    },
  }),

  // ── COSMOLOGY & LARGE-SCALE STRUCTURE (16) ──────────────────────────────────
  buildScaleSpec({
    id: "astro-uni-friedmann-flat-lambda-cdm",
    title: "Friedmann Equation H(z) & ΛCDM Cosmic Expansion History",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Physical Cosmology",
    equation: "H(z)² = H₀² [Ω_m(1+z)³ + Ω_r(1+z)⁴ + Ω_Λ]",
    summary:
      "Track Hubble expansion rate H(z) from early radiation/matter deceleration to present-day dark energy acceleration.",
    keyTakeaway:
      "Matter dilutes as (1+z)³ while dark energy stays constant, triggering cosmic acceleration around redshift z ≈ 0.67.",
    scene: "stellar_cosmos",
    c1: ["Redshift z", 0, 10, 0.25, "", 1.5],
    c2: ["Matter Density Ω_m", 0.1, 0.9, 0.05, "", 0.31],
    calc: (z, Om) => {
      const Ol = 1 - Om;
      const Ez = Math.sqrt(Om * Math.pow(1 + z, 3) + 9e-5 * Math.pow(1 + z, 4) + Ol);
      const Hz = 67.4 * Ez;
      const zAccel = Math.cbrt((2 * Ol) / Om) - 1;
      return {
        m: [
          ["Hubble H(z)", Hz.toFixed(1), "km/s/Mpc"],
          ["Expansion E(z)", Ez.toFixed(2), "H/H₀"],
          ["Accel. Onset z_acc", zAccel > 0 ? zAccel.toFixed(2) : "None", ""],
          ["Era @ z", Om * Math.pow(1 + z, 3) > Ol ? "Matter Decel." : "Λ Accelerated", ""],
        ],
        r1: Math.min(1, Ez / 25),
        r2: z / 10,
        curve: (x) => Math.sqrt(Om * Math.pow(1 + x * 6, 3) + Ol),
        axes: ["Redshift z", "H(z) / H₀"],
        state: `H(z=${z.toFixed(1)})=${Hz.toFixed(0)} km/s/Mpc`,
        title: "Matter–Dark Energy Transition",
        body: "When Ω_Λ = 0.69 and Ω_m = 0.31, the universe switched from slowing down to accelerating ~6 billion years ago.",
        sum: `z=${z},Hz=${Hz.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-angular-diameter-luminosity-dist",
    title: "Cosmological Angular Diameter d_A vs. Luminosity Distance d_L",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Observational Cosmology",
    equation: "d_L = (1 + z)² d_A  (Etherington Distance-Duality)",
    summary:
      "Discover why extremely distant high-redshift galaxies (z > 1.6) paradoxically appear larger in angular size than closer ones!",
    keyTakeaway:
      "Universe expansion makes light from z = 5 originate when objects were 6× closer, bending angular diameter distance d_A backward past z ≈ 1.6.",
    scene: "stellar_cosmos",
    c1: ["Redshift z", 0.1, 8.0, 0.2, "", 2.0],
    c2: ["Hubble H₀", 65, 75, 1, "km/s/Mpc", 68],
    calc: (z, H0) => {
      let dcMpc = 0;
      const steps = 40;
      const dz = z / steps;
      for (let i = 0; i < steps; i++) {
        const zp = (i + 0.5) * dz;
        dcMpc += (299792 / H0) * (dz / Math.sqrt(0.31 * Math.pow(1 + zp, 3) + 0.69));
      }
      const dA = dcMpc / (1 + z);
      const dL = dcMpc * (1 + z);
      return {
        m: [
          ["Comoving d_C", dcMpc.toFixed(0), "Mpc"],
          ["Angular d_A", dA.toFixed(0), "Mpc"],
          ["Luminosity d_L", (dL / 1000).toFixed(2), "Gpc"],
          ["Dimming (1+z)⁴", Math.pow(1 + z, 4).toFixed(0), "Tolman"],
        ],
        r1: Math.min(1, dA / 1850),
        r2: Math.min(1, dL / 50000),
        curve: (x) => {
          const zv = 0.1 + x * 7.9;
          return (4400 * Math.log(1 + zv)) / (1 + zv);
        },
        axes: ["Redshift z", "d_A (Mpc)"],
        state: `d_A=${dA.toFixed(0)} Mpc · d_L=${(dL / 1000).toFixed(1)} Gpc`,
        title: "Cosmic Optical Magnification Beyond z=1.6",
        body: "Surface brightness dims brutally as (1+z)⁻⁴, demanding JWST infrared apertures to detect z > 10 galaxies.",
        sum: `z=${z},dA=${dA.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-cosmic-horizon-particle-inflation",
    title: "Cosmic Inflation e-Folds & Horizon Flatness Solution",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Early Universe",
    equation: "|Ω(t) − 1| ∝ exp(−2 N_efolds)  (Require N ≥ 60)",
    summary:
      "See how exponential inflationary expansion drives spatial curvature exponentially toward flatness and stretches quantum fluctuations to horizon scales.",
    keyTakeaway:
      "At least ~60 e-folds of inflation are needed so the observable universe today looks spatially flat and thermally uniform across the CMB sky.",
    scene: "stellar_cosmos",
    c1: ["Inflation e-Folds N", 10, 80, 2, "e-folds", 60],
    c2: ["Scale Ratio", 1, 5, 0.25, "", 2.0],
    calc: (N, sc) => {
      const flatErr = Math.exp(-2 * Math.max(0, N - 50));
      const expandPow = Math.round(N * 0.4343);
      return {
        m: [
          ["Growth Factor", `10^${expandPow}`, "linear"],
          ["Curv. |Ω−1|₀", flatErr < 1e-6 ? "< 10⁻⁶ (Flat)" : flatErr.toExponential(1), ""],
          ["e-Folds N", `${N}`, ""],
          ["Horizon Status", N >= 60 ? "Solved (Uniform CMB)" : "Under-Inflated", ""],
        ],
        r1: Math.min(1, N / 70),
        r2: Math.min(1, sc / 5),
        curve: (x) => Math.exp(x * 10 - 10),
        axes: ["Inflation τ", "Scale a(t) / a_end"],
        state: `N=${N} e-folds (×10^${expandPow})`,
        title: "Exponential Stretching of Curvature",
        body: "Quantum zero-point ripples during inflation seeded the tiny 10⁻⁵ temperature fluctuations observed in the CMB.",
        sum: `N=${N},pow=${expandPow}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-recombination-saha-z1100",
    title: "Cosmic Recombination (z ≈ 1100) & Last Scattering Surface",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Early Universe",
    equation: "T_CMB(z) = 2.725 (1 + z) K  ·  X_e → 0 around T ≈ 3000 K",
    summary:
      "Follow primeval plasma cooling from opaque electron-scattering fog into transparent neutral hydrogen releasing the Cosmic Microwave Background.",
    keyTakeaway:
      "Because photons outnumber baryons 1.6 billion to 1, recombination delays until T ≈ 3000 K (0.26 eV), far below 13.6 eV.",
    scene: "thermo_fluid",
    c1: ["Redshift z", 800, 1600, 20, "", 1100],
    c2: ["Baryon/Photon η₁₀", 4, 8, 0.5, "×10⁻¹⁰", 6.1],
    calc: (z, eta10) => {
      const T = 2.7255 * (1 + z);
      const xe = 1 / (1 + Math.exp((3400 - T) / 170) * (eta10 / 6.1));
      return {
        m: [
          ["CMB Temp T(z)", T.toFixed(0), "K"],
          ["Ionization X_e", `${(xe * 100).toFixed(1)}%`, ""],
          ["Optical State", xe > 0.5 ? "Opaque Plasma" : "Transparent Fog Cleared", ""],
          ["Cosmic Age", `${(380 * Math.pow(1100 / z, 1.5)).toFixed(0)}`, "kyr"],
        ],
        r1: xe,
        r2: (z - 800) / 800,
        curve: (x) => {
          const tv = 2.7255 * (801 + x * 800);
          return 1 / (1 + Math.exp((3400 - tv) / 170));
        },
        axes: ["Redshift (800–1600)", "Ionized X_e"],
        state: `z=${z} (T=${T.toFixed(0)}K) · X_e=${(xe * 100).toFixed(1)}%`,
        title: "Birth of the Cosmic Microwave Sky",
        body: "When free electron fraction X_e plunged near z=1090, CMB photons began streaming freely across 13.8 billion light-years to our telescopes.",
        sum: `z=${z},xe=${xe.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-baryon-acoustic-oscillations",
    title: "Baryon Acoustic Oscillations (BAO) & 150 Mpc Standard Ruler",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Large-Scale Structure",
    equation: "r_s = ∫ c_s(z) dz / H(z) ≈ 147 Mpc (Comoving)",
    summary:
      "Track primeval photon–baryon plasma sound waves freezing at recombination to imprint a 150 Mpc galaxy correlation ruler.",
    keyTakeaway:
      "Measuring the fixed ~147 Mpc comoving BAO clustering peak across redshift slices maps dark energy’s equation of state w.",
    scene: "wave_optics",
    c1: ["Baryon Ω_b h²", 0.015, 0.03, 0.001, "", 0.0224],
    c2: ["Sound Speed c_s/c", 0.4, 0.58, 0.02, "c", 0.45],
    calc: (ob, cs) => {
      const rsMpc = 147 * (cs / 0.45) * Math.pow(0.0224 / ob, 0.15);
      const angDegZ1 = (rsMpc / 1680) * (180 / Math.PI);
      return {
        m: [
          ["Sound Horizon r_s", rsMpc.toFixed(1), "Mpc"],
          ["Angle @ z=1", angDegZ1.toFixed(2), "deg"],
          ["Sound Speed", cs.toFixed(2), "c"],
          ["Ω_b h²", ob.toFixed(4), ""],
        ],
        r1: rsMpc / 200,
        r2: cs / 0.58,
        curve: (x) => Math.exp(-x * 2) + 0.35 * Math.exp(-Math.pow((x - 0.6) * 8, 2)),
        axes: ["Separation r (Mpc)", "Corr. ξ(r)"],
        state: `r_s=${rsMpc.toFixed(1)} Mpc · θ(z=1)=${angDegZ1.toFixed(2)}°`,
        title: "Frozen Primordial Sound Ripples",
        body: "When protons and electrons combined into neutral atoms, radiation pressure vanished and the acoustic shell froze in place.",
        sum: `rs=${rsMpc.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-nfw-dark-matter-halo-profile",
    title: "NFW Dark Matter Halo Profile & Flat Galactic Rotation Curves",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Galactic Structure",
    equation: "ρ_NFW(r) = ρ₀ / [(r / r_s)(1 + r / r_s)²]",
    summary:
      "Combine baryonic exponential stellar disks with extended NFW dark matter halos to reproduce flat outer spiral galaxy speeds.",
    keyTakeaway:
      "While Keplerian disk gravity falls off as 1/√r, extended dark matter halo mass M(r) ∝ r maintains flat ~220 km/s rotation curves.",
    scene: "orbital_gravity",
    c1: ["Galactic Radius r", 1, 35, 1, "kpc", 15],
    c2: ["Halo Scale v_max", 120, 320, 10, "km/s", 220],
    calc: (r, vmax) => {
      const rs = 12;
      const x = r / rs;
      const vHalo = vmax * Math.sqrt((Math.log(1 + x) - x / (1 + x)) / Math.max(0.05, x)) * 2.15;
      const vKep = vmax * 0.85 * Math.sqrt(4 / Math.max(2, r));
      const vTot = Math.sqrt(vHalo * vHalo + vKep * vKep * 0.35);
      return {
        m: [
          ["Total Rotation v", vTot.toFixed(0), "km/s"],
          ["Dark Halo v_DM", vHalo.toFixed(0), "km/s"],
          ["Keplerian Star v", vKep.toFixed(0), "km/s"],
          ["Radius r", `${r}`, "kpc"],
        ],
        r1: Math.min(1, vTot / 350),
        r2: r / 35,
        curve: (u) => {
          const rv = 1 + u * 34;
          const xv = rv / rs;
          const vh = vmax * Math.sqrt((Math.log(1 + xv) - xv / (1 + xv)) / xv) * 2.15;
          return Math.sqrt(
            vh * vh + Math.pow(vmax * 0.85 * Math.sqrt(4 / Math.max(2, rv)), 2) * 0.35,
          );
        },
        axes: ["Radius (kpc)", "v_circ (km/s)"],
        state: `v(${r} kpc)=${vTot.toFixed(0)} km/s (Flat DM Halo)`,
        title: "Resolving Vera Rubin’s Rotation Anomaly",
        body: "Extended dark-matter halos enclose baryonic galaxies out to hundreds of kiloparsecs, preventing flat outer disk velocities from dropping.",
        sum: `r=${r},v=${vTot.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-press-schechter-halo-mass-function",
    title: "Hierarchical Structure: Press–Schechter Halo Mass Growth",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Cosmology",
    equation: "δ_c ≈ 1.686  ·  ν = δ_c / [σ(M) D(z)]",
    summary:
      "Track bottom-up hierarchical collapse as dwarf dark-matter halos form early and merge later into massive galaxy clusters.",
    keyTakeaway:
      "Rare massive clusters (10¹⁵ M☉) sit exponentially on the high-ν Gaussian tail, making cluster counts an ultra-sensitive probe of σ₈ and dark energy.",
    scene: "stats_prob",
    c1: ["Halo Mass log₁₀(M)", 10, 15.5, 0.5, "log M☉", 13.0],
    c2: ["Redshift z", 0, 6, 0.5, "", 1.0],
    calc: (logM, z) => {
      const growth = 1 / (1 + z * 0.7);
      const sigM = 2.8 * Math.pow(10, -0.22 * (logM - 10));
      const nu = 1.686 / (sigM * growth);
      const abundanceRel = Math.exp((-nu * nu) / 2);
      return {
        m: [
          ["Peak Height ν", nu.toFixed(2), "σ"],
          [
            "Collapse Prob",
            abundanceRel < 1e-4
              ? abundanceRel.toExponential(1)
              : `${(abundanceRel * 100).toFixed(2)}%`,
            "",
          ],
          ["Growth D(z)", growth.toFixed(2), ""],
          ["Regime", nu > 2.5 ? "Rare Cluster Tail" : "Typical Halo", ""],
        ],
        r1: Math.min(1, nu / 5),
        r2: z / 6,
        curve: (x) => {
          const lm = 10 + x * 5.5;
          const n = 1.686 / (2.8 * Math.pow(10, -0.22 * (lm - 10)) * growth);
          return Math.exp((-n * n) / 2);
        },
        axes: ["log Mass M☉", "Abundance"],
        state: `10^${logM}M☉ @ z=${z}: ν=${nu.toFixed(2)}σ`,
        title: "Bottom-Up Structure Formation",
        body: "Small galaxies assembled in the first billion years; giant clusters are still assembling dynamically today.",
        sum: `logM=${logM},nu=${nu.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-lyman-alpha-forest-igm",
    title: "Lyman-α Forest Quasar Absorption & Gunn–Peterson Trough",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Intergalactic Medium",
    equation: "λ_obs = 121.57 nm · (1 + z_cloud)",
    summary:
      "Resolve neutral hydrogen clouds along distant quasar sightlines and watch the Gunn–Peterson trough saturate above cosmic reionization z > 6.",
    keyTakeaway:
      "Even 0.01% neutral hydrogen fraction in the intergalactic medium completely blacks out Lyman-α light, cleanly dating the end of Cosmic Dawn.",
    scene: "wave_optics",
    c1: ["Quasar Redshift z_QSO", 2.0, 7.5, 0.25, "", 3.5],
    c2: ["Neutral H Frac x_HI", 1e-5, 0.05, 0.002, "", 0.002],
    calc: (zQso, xHI) => {
      const lamLyaNm = 121.57 * (1 + zQso);
      const tauGp = 4.9e5 * xHI * Math.pow((1 + zQso) / 7, 1.5);
      const transm = Math.exp(-Math.min(20, tauGp));
      return {
        m: [
          ["Quasar Lyα λ", lamLyaNm.toFixed(1), "nm"],
          ["GP Optical Depth", tauGp > 100 ? tauGp.toFixed(0) : tauGp.toFixed(2), "τ_GP"],
          ["Mean Transm.", `${(transm * 100).toFixed(1)}%`, ""],
          ["Epoch", zQso > 6 ? "Reionization Edge" : "Ionized IGM Forest", ""],
        ],
        r1: transm,
        r2: zQso / 7.5,
        curve: (x) => {
          const zz = 2 + x * 5.5;
          return Math.exp(-Math.min(12, 100 * xHI * Math.pow(zz / 3, 2)));
        },
        axes: ["Redshift z", "Lyα Flux"],
        state: `Lyα=${lamLyaNm.toFixed(0)}nm · τ_GP=${tauGp.toFixed(1)}`,
        title: "Probing Cosmic Reionization",
        body: "Individual neutral gas filaments along the cosmic web create dense picket-fence absorption forests blueward of the quasar peak.",
        sum: `z=${zQso},tau=${tauGp.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-sachs-wolfe-cmb-multipoles",
    title: "CMB Acoustic Power Spectrum Multipoles (l ≈ 220 First Peak)",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "CMB Cosmology",
    equation: "θ_horizon ≈ 180° / l_1  (Flat Universe → l_1 ≈ 220)",
    summary:
      "Connect spatial curvature Ω_k and baryon loading to the angular multipole positions and heights of CMB acoustic peaks.",
    keyTakeaway:
      "Finding the first CMB acoustic peak cleanly at multipole l ≈ 220 (~0.8° across the sky) proved the universe is spatially flat to <0.5%.",
    scene: "wave_optics",
    c1: ["Total Density Ω_tot", 0.7, 1.3, 0.02, "", 1.0],
    c2: ["Baryon Ω_b h²", 0.015, 0.032, 0.001, "", 0.022],
    calc: (omTot, ob) => {
      const l1 = 220 * Math.pow(omTot, -0.5);
      const thetaDeg = 180 / l1;
      const peakRatio = 1 + (ob - 0.022) * 18;
      const geom =
        Math.abs(omTot - 1) < 0.03
          ? "Spatially Flat"
          : omTot > 1
            ? "Closed (+Curv)"
            : "Open (−Curv)";
      return {
        m: [
          ["1st Peak Multipole", `l₁ ≈ ${l1.toFixed(0)}`, ""],
          ["Angular Scale", `${thetaDeg.toFixed(2)}°`, ""],
          ["Geometry", geom, ""],
          ["Odd/Even Ratio", peakRatio.toFixed(2), "baryon drag"],
        ],
        r1: Math.min(1, l1 / 350),
        r2: ob / 0.032,
        curve: (x) => {
          const l = 50 + x * 900;
          return (
            1200 * Math.exp(-Math.pow((l - l1) / 85, 2)) +
            550 * Math.exp(-Math.pow((l - l1 * 2.4) / 110, 2)) +
            450 * Math.exp(-Math.pow((l - l1 * 3.7) / 110, 2))
          );
        },
        axes: ["Multipole l", "C_l Power"],
        state: `l₁=${l1.toFixed(0)} (${thetaDeg.toFixed(2)}°) · ${geom}`,
        title: "Harmonic Oscillations of the Early Universe",
        body: "Odd peaks mark maximum baryon compression into potential wells while even peaks mark rarefaction rebounds.",
        sum: `om=${omTot},l1=${l1.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-dark-energy-eos-w-quintessence",
    title: "Dark Energy Equation of State w = P / ρc² & Cosmic Fate",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Dark Energy",
    equation: "ρ_DE(a) ∝ a^(−3(1 + w))  (w=−1 Λ · w<−1 Phantom)",
    summary:
      "Contrast cosmological constant (w = −1) against evolving quintessence (w > −1) and phantom Big-Rip (w < −1) models.",
    keyTakeaway:
      "When w = −1, vacuum energy density remains strictly invariant as space expands; w < −1 causes energy density to climb until ripping bound structures.",
    scene: "stellar_cosmos",
    c1: ["Equation State w", -1.4, -0.5, 0.05, "", -1.0],
    c2: ["Scale Factor a", 0.3, 2.5, 0.1, "a/a₀", 1.5],
    calc: (w, a) => {
      const exp = -3 * (1 + w);
      const rhoRel = Math.pow(a, exp);
      const fate =
        w < -1.02
          ? "Phantom Big Rip"
          : Math.abs(w + 1) <= 0.04
            ? "de Sitter Λ Const"
            : "Quintessence Decay";
      return {
        m: [
          ["Density ρ(a)/ρ₀", rhoRel.toFixed(3), ""],
          ["Exponent −3(1+w)", exp.toFixed(2), ""],
          ["Cosmic Class", fate, ""],
          ["Scale Factor a", a.toFixed(1), ""],
        ],
        r1: Math.min(1, rhoRel / 3),
        r2: (w + 1.4) / 0.9,
        curve: (x) => Math.pow(0.3 + x * 2.2, exp),
        axes: ["Scale a", "ρ_DE / ρ₀"],
        state: `w=${w.toFixed(2)} · ρ=${rhoRel.toFixed(2)}ρ₀ (${fate})`,
        title: "Measuring Cosmic Vacuum Pressure",
        body: "DESI BAO and Type Ia supernovae test whether dark energy is truly constant (w = −1) or evolves dynamically.",
        sum: `w=${w},rho=${rhoRel.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-olbers-surface-brightness-cosmology",
    title: "Cosmic Age, Lookback Time & Olbers Paradox Resolution",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Cosmology",
    equation: "t_lookback = ∫₀^z dz / [(1 + z) H(z)]",
    summary:
      "Compute lookback time and cosmic age at redshift z to see why finite cosmic age and redshift dimming keep the night sky dark.",
    keyTakeaway:
      "Finite age (~13.8 Gyr) limits how many stars enter our particle horizon, while expansion redshifts distant starlight out of visible bands.",
    scene: "stellar_cosmos",
    c1: ["Redshift z", 0.2, 12.0, 0.2, "", 4.0],
    c2: ["Hubble H₀", 65, 75, 1, "km/s/Mpc", 67.4],
    calc: (z, H0) => {
      const tH = 977.8 / H0;
      let tAge = 0;
      const steps = 40;
      const maxU = 1 / (1 + z);
      const du = maxU / steps;
      for (let i = 0; i < steps; i++) {
        const a = (i + 0.5) * du;
        tAge += (tH * du) / Math.sqrt(0.31 / a + 0.69 * a * a);
      }
      const tNow = 13.8 * (67.4 / H0);
      const lookback = tNow - tAge;
      return {
        m: [
          [
            "Universe Age @ z",
            tAge < 1 ? `${(tAge * 1000).toFixed(0)} Myr` : `${tAge.toFixed(2)} Gyr`,
            "",
          ],
          ["Lookback Time", lookback.toFixed(2), "Gyr"],
          ["Redshift z", z.toFixed(1), ""],
          ["Time Elapsed", `${((tAge / tNow) * 100).toFixed(1)}%`, "of today"],
        ],
        r1: tAge / tNow,
        r2: z / 12,
        curve: (x) => {
          const zv = x * 12;
          return 13.8 * Math.pow(1 / (1 + zv), 1.3);
        },
        axes: ["Redshift z", "Age (Gyr)"],
        state: `z=${z.toFixed(1)} → Age ${tAge < 1 ? (tAge * 1000).toFixed(0) + " Myr" : tAge.toFixed(2) + " Gyr"}`,
        title: "Deep-Field Cosmic Time Machine",
        body: "At z = 10, JWST observes galaxies forming when the universe was under 500 million years old—just 3.5% of its current age.",
        sum: `z=${z},age=${tAge.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-neutrino-relic-temperature-cnub",
    title: "Cosmic Neutrino Background (CνB) & e⁺e⁻ Annihilation Entropy",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Early Universe",
    equation: "T_ν = (4 / 11)^(1/3) T_γ ≈ 1.945 K",
    summary:
      "Derive the exact (4/11)^(1/3) temperature gap between relic neutrinos and CMB photons caused by electron–positron annihilation.",
    keyTakeaway:
      "When e⁺e⁻ pairs annihilated at ~0.5 MeV, weakly coupled neutrinos had already frozen out—so photons kept all the entropy boost.",
    scene: "thermo_fluid",
    c1: ["CMB Temp T_γ", 2.0, 3.5, 0.05, "K", 2.725],
    c2: ["Relativistic g_eff", 2.0, 5.5, 0.25, "", 3.36],
    calc: (Tg, gEff) => {
      const Tnu = Math.cbrt(4 / 11) * Tg;
      const nNu = 112 * Math.pow(Tg / 2.725, 3);
      return {
        m: [
          ["Relic T_ν", Tnu.toFixed(3), "K"],
          ["Ratio T_ν / T_γ", "0.7138", "(4/11)^⅓"],
          ["Density / Flavor", nNu.toFixed(0), "ν/cm³"],
          ["Effective g_*", gEff.toFixed(2), ""],
        ],
        r1: Tnu / 2.5,
        r2: gEff / 5.5,
        curve: (x) => Math.cbrt(4 / 11) * (2.0 + x * 1.5),
        axes: ["T_γ (K)", "T_ν (K)"],
        state: `T_ν=${Tnu.toFixed(3)} K vs T_γ=${Tg.toFixed(2)} K`,
        title: "Entropy Conservation Before & After Decoupling",
        body: "Every cubic centimeter of space today contains ~336 relic Big Bang neutrinos across three flavors alongside 411 CMB photons.",
        sum: `Tg=${Tg},Tnu=${Tnu.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-silk-damping-photon-diffusion",
    title: "Silk Photon Diffusion Damping on Small CMB Scales",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "CMB Cosmology",
    equation: "ΔT / T ∝ exp(−(k / k_D)²)  (Erases small-scale anisotropies)",
    summary:
      "Watch random-walk photon diffusion before recombination smear out high-multipole (l > 1200) CMB acoustic peaks.",
    keyTakeaway:
      "Because recombination takes finite cosmic time, photons random-walk across the Silk scale and erase sub-arcminute primordial ripples.",
    scene: "wave_optics",
    c1: ["Multipole l", 200, 3000, 100, "", 1400],
    c2: ["Silk Scale l_D", 900, 1800, 50, "", 1350],
    calc: (l, lD) => {
      const damp = Math.exp(-Math.pow(l / lD, 2));
      return {
        m: [
          ["Damping Factor", `${(damp * 100).toFixed(1)}%`, ""],
          ["Angular Scale", `${(180 / l).toFixed(3)}°`, ""],
          ["Multipole l", `${l}`, ""],
          ["Silk Cutoff l_D", `${lD}`, ""],
        ],
        r1: damp,
        r2: l / 3000,
        curve: (x) => Math.exp(-Math.pow((200 + x * 2800) / lD, 2)),
        axes: ["Multipole l", "Silk Envelope"],
        state: `l=${l} → Retained ${(damp * 100).toFixed(1)}%`,
        title: "Imperfect Tight-Coupling Viscosity",
        body: "SPT and ACT high-resolution telescopes measure the Silk damping tail precisely to constrain primordial helium and neutrino counts N_eff.",
        sum: `l=${l},damp=${damp.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-gravitational-wave-chirp-mass",
    title: "Binary Black Hole Gravitational-Wave Chirp Mass & Merger",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Gravitational Waves",
    equation: "ℳ_c = (m₁ m₂)^(3/5) / (m₁ + m₂)^(1/5)  ·  ḟ ∝ ℳ_c^(5/3) f^(11/3)",
    summary:
      "Compute gravitational-wave frequency sweep rate ḟ, chirp mass ℳ_c, and radiated mass-energy deficit E_GW = Δm c².",
    keyTakeaway:
      'Measuring f and frequency acceleration ḟ directly gives chirp mass ℳ_c—turning merging binaries into calibrated "standard sirens" for H₀.',
    scene: "orbital_gravity",
    c1: ["Primary Mass m₁", 5, 60, 1, "M☉", 36],
    c2: ["Secondary Mass m₂", 5, 50, 1, "M☉", 29],
    calc: (m1, m2) => {
      const mtot = m1 + m2;
      const mc = Math.pow(m1 * m2, 0.6) / Math.pow(mtot, 0.2);
      const q = Math.min(m1, m2) / Math.max(m1, m2);
      const eta = (m1 * m2) / (mtot * mtot);
      const eRadSolar = mtot * 0.048 * (4 * eta);
      const fIscoHz = 4400 / mtot;
      return {
        m: [
          ["Chirp Mass ℳ_c", mc.toFixed(2), "M☉"],
          ["ISCO Merger Freq", fIscoHz.toFixed(1), "Hz"],
          ["Radiated ΔM c²", eRadSolar.toFixed(2), "M☉c²"],
          ["Mass Ratio q", q.toFixed(2), ""],
        ],
        r1: Math.min(1, mc / 50),
        r2: Math.min(1, fIscoHz / 300),
        curve: (x) => Math.sin(x * Math.PI * 16 * (1 + x)) * Math.pow(0.2 + x * 0.8, 1.5),
        axes: ["Time to Merger", "Strain h(t)"],
        state: `ℳ_c=${mc.toFixed(1)}M☉ · f_ISCO=${fIscoHz.toFixed(0)} Hz`,
        title: "Standard Sirens & Ringdown",
        body: "GW150914 (36+29 M☉) converted ~3 full solar masses directly into spacetime ripples within 0.2 seconds.",
        sum: `mc=${mc.toFixed(1)},f=${fIscoHz.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-kerr-isco-spin-efficiency",
    title: "Kerr Rotating Black Hole ISCO & Accretion Radiative Efficiency",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Relativistic Astrophysics",
    equation: "r_ISCO: 6 r_g (a*=0) → 1.24 r_g (a*=0.998 prograde)",
    summary:
      "See why rapidly spinning prograde Kerr black holes draw accretion disks closer to the horizon, boosting efficiency from 5.7% to ~32%.",
    keyTakeaway:
      "Spinnable black hole energy conversion (~30% mc²) outshines nuclear fusion (0.7% mc²) by over 40×, powering luminous quasars.",
    scene: "stellar_cosmos",
    c1: ["Spin Parameter a*", -0.95, 0.99, 0.03, "", 0.9],
    c2: ["Accretion Ṁ", 0.1, 2.0, 0.1, "M☉/yr", 1.0],
    calc: (a, mdot) => {
      const rIsco = 6 - 4.7 * a + 0.5 * a * a * (a > 0 ? -1 : 1);
      const effPct = Math.min(38, Math.max(3.8, 5.7 + 14 * a + 12 * Math.pow(Math.max(0, a), 3)));
      const lumW = (effPct / 100) * ((mdot * 1.989e30) / 3.156e7) * 9e16;
      return {
        m: [
          ["ISCO Radius", `${rIsco.toFixed(2)} r_g`, "GM/c²"],
          ["Rad. Efficiency η", `${effPct.toFixed(1)}%`, "of Ṁc²"],
          ["Quasar Power", lumW.toExponential(1), "W"],
          ["Spin Sense", a >= 0 ? "Prograde" : "Retrograde", ""],
        ],
        r1: effPct / 38,
        r2: (a + 0.95) / 1.94,
        curve: (x) => {
          const av = -0.95 + x * 1.94;
          return Math.min(38, Math.max(3.8, 5.7 + 14 * av + 12 * Math.pow(Math.max(0, av), 3)));
        },
        axes: ["Spin a*", "Efficiency η %"],
        state: `r_ISCO=${rIsco.toFixed(2)} r_g · η=${effPct.toFixed(1)}%`,
        title: "Frame-Dragging Prograde Orbits",
        body: "Co-rotating spacetime frame dragging stabilizes tighter orbits; retrograde disks get pushed out to 9 r_g.",
        sum: `a=${a},eff=${effPct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-gzk-cosmic-ray-cmb-cutoff",
    title: "GZK Cosmic-Ray Cutoff & Extragalactic Mean Free Path",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "High-Energy Astrophysics",
    equation: "p + γ_CMB → Δ⁺ → n + π⁺  (E_GZK ≈ 5 × 10¹⁹ eV)",
    summary:
      "Model ultra-high-energy cosmic-ray protons losing energy via photopion collisions against ubiquitous 2.7 K CMB photons.",
    keyTakeaway:
      "Cosmic rays above 5×10¹⁹ eV cannot survive beyond ~50–100 Mpc, proving observed ultra-energetic events originate in our local universe.",
    scene: "stellar_cosmos",
    c1: ["Proton Energy log₁₀(E)", 18.5, 20.8, 0.1, "eV", 20.0],
    c2: ["Travel Dist D", 10, 250, 10, "Mpc", 60],
    calc: (logE, distMpc) => {
      const mfpMpc = logE < 19.6 ? 1200 : Math.max(12, 45 * Math.exp(-1.5 * (logE - 19.7)));
      const survPct = Math.exp(-distMpc / mfpMpc) * 100;
      return {
        m: [
          ["Mean Free Path", mfpMpc > 999 ? "> 1 Gpc" : `${mfpMpc.toFixed(1)} Mpc`, ""],
          ["Survival Prob", `${survPct.toFixed(1)}%`, ""],
          ["Energy E", `10^${logE.toFixed(1)}`, "eV"],
          ["Regime", logE >= 19.7 ? "Above GZK Pion Thr." : "Transparent Universe", ""],
        ],
        r1: survPct / 100,
        r2: (logE - 18.5) / 2.3,
        curve: (x) => Math.exp(-(x * 200) / mfpMpc),
        axes: ["Dist (Mpc)", "Surviving Flux"],
        state: `λ_GZK=${mfpMpc > 999 ? ">1000" : mfpMpc.toFixed(0)} Mpc · Surv=${survPct.toFixed(0)}%`,
        title: "The Cosmic Microwave Brick Wall",
        body: "Lorentz-boosted 10²⁰ eV protons see cold microwave CMB photons as 140 MeV gamma rays capable of producing pions.",
        sum: `logE=${logE},mfp=${mfpMpc.toFixed(0)}`,
      };
    },
  }),

  // ── HIGH-ENERGY, EXOPLANETS & ASTRODYNAMICS (16) ───────────────────────────
  buildScaleSpec({
    id: "astro-uni-exoplanet-hill-sphere-stability",
    title: "Hill Sphere Gravitational Dominance & Moon Stability",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Astrodynamics",
    equation: "R_Hill ≈ a (1 − e) (m / 3 M_★)^(1/3)",
    summary:
      "Determine the gravitational capture zone where a planet retains satellites against tidal stripping by its host star.",
    keyTakeaway:
      "Hot Jupiters orbiting at 0.05 AU suffer tiny Hill spheres, stripping away moons and forcing tight orbital packing limits.",
    scene: "orbital_gravity",
    c1: ["Semi-Major Axis a", 0.05, 10.0, 0.1, "AU", 1.0],
    c2: ["Planet Mass m", 1, 500, 10, "M_⊕", 318],
    calc: (aAu, mEarth) => {
      const mRatio = (mEarth * 3.003e-6) / 3;
      const rHillAu = aAu * Math.cbrt(mRatio);
      const rHillMkm = rHillAu * 149.6;
      return {
        m: [
          ["Hill Radius R_H", rHillMkm.toFixed(2), "M km"],
          ["In AU", rHillAu.toFixed(4), "AU"],
          ["Moon Safe Zone", `≤ ${(0.4 * rHillMkm).toFixed(2)}`, "M km"],
          ["Planet Mass", `${mEarth}`, "M_⊕"],
        ],
        r1: Math.min(1, rHillMkm / 60),
        r2: aAu / 10,
        curve: (x) => (0.05 + x * 9.95) * Math.cbrt(mRatio) * 149.6,
        axes: ["Orbit a (AU)", "R_Hill (M km)"],
        state: `R_Hill=${rHillMkm.toFixed(2)} M km`,
        title: "Three-Body Tidal Capture Zone",
        body: "Earth’s Hill radius extends ~1.5 million km (4× the Moon’s orbit), explaining why our Moon stays cleanly bound.",
        sum: `a=${aAu},RH=${rHillMkm.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-rossiter-mclaughlin-spin-orbit",
    title: "Rossiter–McLaughlin Exoplanet Spin–Orbit Obliquity",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Exoplanet Science",
    equation: "ΔV_RM ∝ (R_p / R_★)² v sin i_★",
    summary:
      "Detect whether transiting exoplanets orbit prograde, polar, or retrograde relative to their host star’s spin equator.",
    keyTakeaway:
      "Asymmetric red-then-blue or reversed Doppler transit anomalies proved many hot Jupiters migrated chaotically via planet–planet scattering.",
    scene: "wave_optics",
    c1: ["Sky Obliquity λ", -180, 180, 10, "deg", 15],
    c2: ["Planet Radius R_p/R_★", 0.03, 0.18, 0.01, "", 0.1],
    calc: (obliqDeg, rpRs) => {
      const vSinI = 12;
      const ampMs = Math.pow(rpRs, 2) * vSinI * 1000 * 0.65;
      const rad = (obliqDeg * Math.PI) / 180;
      const align =
        Math.abs(obliqDeg) < 30
          ? "Aligned Prograde"
          : Math.abs(obliqDeg) > 140
            ? "Retrograde Orbit!"
            : "Misaligned / Polar";
      return {
        m: [
          ["RM Amplitude", ampMs.toFixed(1), "m/s"],
          ["Obliquity λ", `${obliqDeg}°`, ""],
          ["Alignment", align, ""],
          ["Area (R_p/R_★)²", `${(rpRs * rpRs * 100).toFixed(2)}%`, ""],
        ],
        r1: ampMs / 250,
        r2: (obliqDeg + 180) / 360,
        ang: obliqDeg,
        curve: (x) => {
          const p = (x - 0.5) * 2;
          return -ampMs * (p * Math.cos(rad) + Math.sin(rad) * 0.4) * Math.exp(-p * p * 2.5);
        },
        axes: ["Transit Phase", "RV Anomaly (m/s)"],
        state: `${align} (λ=${obliqDeg}° · ${ampMs.toFixed(0)} m/s)`,
        title: "Stellar Disk Doppler Shadow",
        body: "Blocking the approaching blueshifted limb creates an apparent redshift bump; crossing the receding limb flips the sign.",
        sum: `lam=${obliqDeg},amp=${ampMs.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-transmission-spectroscopy-scale-height",
    title: "Exoplanet Atmosphere Scale Height & JWST Transmission Depth",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Exoplanet Atmospheres",
    equation: "H = k_B T_eq / (μ m_p g)  ·  Δδ ≈ 2 R_p H / R_★²",
    summary:
      "Contrast puffed-up hydrogen atmospheres (μ = 2.3) against compact rocky N₂/CO₂ atmospheres (μ = 28–44) in transit spectra.",
    keyTakeaway:
      "Light hydrogen atmospheres produce huge atmospheric scale heights H (~500 km), making H₂O, CH₄, and CO₂ features far easier for JWST to detect.",
    scene: "gas_phase",
    c1: ["Equilibrium T_eq", 250, 2200, 50, "K", 900],
    c2: ["Mean Mol. Wt μ", 2.3, 44.0, 1.0, "amu", 2.3],
    calc: (Teq, mu) => {
      const g = 9.81;
      const Hkm = (1.3806e-23 * Teq) / (mu * 1.6605e-27 * g) / 1000;
      const ppmPerH = Hkm * 0.45;
      return {
        m: [
          ["Scale Height H", Hkm.toFixed(1), "km"],
          ["5H Spectral Signal", ppmPerH.toFixed(0), "ppm"],
          [
            "Atmosphere Type",
            mu < 5 ? "H₂/He Gas Envelope" : mu < 20 ? "Steam / H₂O" : "High-μ CO₂/N₂",
            "",
          ],
          ["Temp T_eq", `${Teq}`, "K"],
        ],
        r1: Math.min(1, Hkm / 1000),
        r2: mu / 44,
        curve: (x) => Math.exp(-x * 4),
        axes: ["Altitude z / H", "Pressure P/P₀"],
        state: `H=${Hkm.toFixed(0)} km (μ=${mu.toFixed(1)} amu)`,
        title: "Hydrostatic Atmospheric Puffs",
        body: "Small cool rocky Earth-like worlds have tiny ~8 km scale heights yielding sub-20 ppm signals that challenge even JWST.",
        sum: `Teq=${Teq},H=${Hkm.toFixed(0)}km`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-tsiolkovsky-oberth-escape-burn",
    title: "Tsiolkovsky Rocket Equation & Oberth Periapsis Burn",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Astrodynamics",
    equation: "Δv = I_sp g₀ ln(m₀ / m_f)  ·  ΔE_Oberth = v · Δv + ½ Δv²",
    summary:
      "Combine propellant mass fraction and specific impulse I_sp with deep-gravity-well Oberth burns for interplanetary escape.",
    keyTakeaway:
      "Firing a rocket engine deep inside a gravitational well converts chemical fuel into far more final heliocentric hyperbolic excess energy.",
    scene: "orbital_gravity",
    c1: ["Specific Impulse I_sp", 250, 900, 25, "s", 450],
    c2: ["Mass Ratio m₀/m_f", 1.5, 12.0, 0.5, "", 5.0],
    calc: (Isp, mr) => {
      const ve = (Isp * 9.80665) / 1000;
      const dv = ve * Math.log(mr);
      const oberthGain = Math.sqrt(dv * dv + 2 * 11.18 * dv) - dv;
      return {
        m: [
          ["Delta-v Budget", dv.toFixed(2), "km/s"],
          ["Exhaust v_e", ve.toFixed(2), "km/s"],
          ["Payload+Dry %", `${(100 / mr).toFixed(1)}%`, "of liftoff"],
          ["Oberth Bonus", `+${oberthGain.toFixed(2)}`, "km/s v_∞"],
        ],
        r1: Math.min(1, dv / 16),
        r2: mr / 12,
        curve: (x) => ve * Math.log(1.2 + x * 10.8),
        axes: ["Mass Ratio m₀/m_f", "Δv (km/s)"],
        state: `Δv=${dv.toFixed(2)} km/s (${(100 / mr).toFixed(0)}% dry)`,
        title: "Exponential Tyranny of Mass Ratio",
        body: "High-Isp nuclear thermal or ion drives shrink propellant mass exponentially compared to dense kerolox boosters.",
        sum: `Isp=${Isp},dv=${dv.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-poynting-robertson-dust-spiral",
    title: "Radiation Pressure β & Poynting–Robertson Dust Spiral",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Planetary Dynamics",
    equation: "β = F_rad / F_grav ≈ 0.57 / (ρ_g/cm³ · a_μm)  ·  t_PR ∝ a² r₀²",
    summary:
      "Compare solar photon blow-out for sub-micron dust (β > 0.5) against relativistic Poynting–Robertson inward spiral times.",
    keyTakeaway:
      "Sub-micron zodiacal dust gets blown straight out of the solar system by sunlight, while larger grains slowly lose angular momentum and spiral into the Sun.",
    scene: "orbital_gravity",
    c1: ["Grain Radius a", 0.2, 20.0, 0.2, "μm", 2.0],
    c2: ["Start Orbit r₀", 0.5, 5.0, 0.25, "AU", 1.0],
    calc: (aUm, r0) => {
      const beta = 0.57 / (2.5 * aUm);
      const blownOut = beta >= 0.5;
      const tSpiralKyr = blownOut ? 0 : (400 * r0 * r0) / beta / 1000;
      return {
        m: [
          ["Ratio β = F_rad/F_g", beta.toFixed(3), ""],
          ["Grain Fate", blownOut ? "Blown Out (β≥0.5)" : "Spirals Into Sun", ""],
          ["PR Decay Time", blownOut ? "< 1 yr eject" : `${tSpiralKyr.toFixed(1)} kyr`, ""],
          ["Grain Size", `${aUm.toFixed(1)} μm`, ""],
        ],
        r1: Math.min(1, beta),
        r2: r0 / 5,
        curve: (x) => Math.max(0.05, r0 * Math.sqrt(Math.max(0, 1 - x))),
        axes: ["Time / t_PR", "Orbit r (AU)"],
        state: `β=${beta.toFixed(2)} (${blownOut ? "Ejected" : tSpiralKyr.toFixed(1) + " kyr spiral"})`,
        title: "Relativistic Photon Drag",
        body: "Because moving dust aberrates sunlight slightly forward, absorbed and re-emitted photons exert a tangential braking drag.",
        sum: `a=${aUm},beta=${beta.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-toomre-q-disk-instability",
    title: "Toomre Q Disk Stability & Spiral Arm Fragmentation",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Protoplanetary & Galactic",
    equation: "Q = (c_s κ) / (π G Σ)  (Unstable Fragmentation if Q < 1)",
    summary:
      "Balance gas pressure and rotational Coriolis shear against self-gravity to predict when disks collapse into clumps or spiral arms.",
    keyTakeaway:
      "When surface density Σ climbs too high or gas cools until Q < 1, protoplanetary or galactic disks shatter rapidly into massive bound clumps.",
    scene: "orbital_gravity",
    c1: ["Surface Density Σ", 50, 2000, 50, "M☉/pc²", 400],
    c2: ["Velocity Disp c_s", 5, 60, 2, "km/s", 22],
    calc: (sig, cs) => {
      const Q = (cs * 45) / (0.0136 * sig);
      const qClamped = Math.min(8, Q);
      const state =
        Q < 1.0 ? "Violent Fragmentation" : Q < 1.8 ? "Spiral Arms Active" : "Axisymmetric Stable";
      return {
        m: [
          ["Toomre Q", qClamped.toFixed(2), ""],
          ["Disk State", state, ""],
          ["Threshold", "Q = 1.00", ""],
          ["Ratio c_s / Σ", ((cs / sig) * 100).toFixed(2), ""],
        ],
        r1: Math.min(1, 1 / Math.max(0.2, Q)),
        r2: sig / 2000,
        curve: (x) => Math.min(6, (cs * 45) / (0.0136 * (50 + x * 1950))),
        axes: ["Density Σ", "Toomre Q"],
        state: `Q=${qClamped.toFixed(2)} (${state})`,
        title: "Self-Regulating Disk Gravitation",
        body: "Marginal spiral instabilities (Q ≈ 1.5) heat disk stars until Q stabilizes right above 1.",
        sum: `Q=${qClamped.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-kelvin-helmholtz-contraction-time",
    title: "Kelvin–Helmholtz Gravitational Contraction Timescale",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Protostellar Physics",
    equation: "t_KH = (3 G M²) / (5 R L)",
    summary:
      "Calculate how long a pre-main-sequence protostar shines purely by gravitational contraction before core fusion ignites.",
    keyTakeaway:
      "Kelvin and Helmholtz showed gravitational contraction powers the Sun for only ~30 million years—proving nuclear fusion was required to explain Earth’s 4.5 Gyr age.",
    scene: "stellar_cosmos",
    c1: ["Star Mass M", 0.3, 15.0, 0.2, "M☉", 1.0],
    c2: ["Protostar Radius R", 0.8, 10.0, 0.2, "R☉", 1.0],
    calc: (M, R) => {
      const L = Math.pow(M, 3.5);
      const tKhMyr = (31.4 * M * M) / (R * L);
      return {
        m: [
          [
            "KH Time t_KH",
            tKhMyr < 1 ? `${(tKhMyr * 1000).toFixed(0)} kyr` : `${tKhMyr.toFixed(1)} Myr`,
            "",
          ],
          ["Luminosity L", L.toFixed(2), "L☉"],
          ["Virial Esc. Speed", (617 * Math.sqrt(M / R)).toFixed(0), "km/s"],
          ["Mass M", `${M.toFixed(1)} M☉`, ""],
        ],
        r1: Math.min(1, tKhMyr / 60),
        r2: R / 10,
        curve: (x) => (31.4 * Math.pow(0.3 + x * 4.7, 2)) / (R * Math.pow(0.3 + x * 4.7, 3.5)),
        axes: ["Mass M/M☉", "t_KH (Myr)"],
        state: `t_KH=${tKhMyr < 1 ? (tKhMyr * 1000).toFixed(0) + " kyr" : tKhMyr.toFixed(1) + " Myr"}`,
        title: "Pre-Main-Sequence Hayashi Tracks",
        body: "Half of gravitational potential energy released during contraction heats the core via the Virial theorem while half radiates as light.",
        sum: `M=${M},tKH=${tKhMyr.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-drake-sagan-technosignature",
    title: "Astrobiology & Drake Equation Exoplanet Expectation",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Astrobiology",
    equation: "N = R_* · f_p · n_e · f_l · f_i · f_c · L",
    summary:
      "Combine modern Kepler/TESS exoplanet occurrence rates with biological and longevity factors L across the Milky Way.",
    keyTakeaway:
      "While astronomical terms (R_* ≈ 2/yr, f_p ≈ 1, n_e ≈ 0.2) are now robustly measured, biological f_l and civilization longevity L span orders of magnitude.",
    scene: "stellar_cosmos",
    c1: ["Bio Emergence f_l", 0.01, 1.0, 0.05, "", 0.2],
    c2: ["Comm. Lifespan log₁₀L", 2, 7, 0.5, "log yr", 4],
    calc: (fl, logL) => {
      const L = Math.pow(10, logL);
      const Rstar = 2.0;
      const fp = 1.0;
      const ne = 0.2;
      const fi = 0.1;
      const fc = 0.5;
      const N = Rstar * fp * ne * fl * fi * fc * L;
      const meanDistLy = N > 1 ? 50000 / Math.cbrt(N) : 50000;
      return {
        m: [
          ["Active Worlds N", N >= 100 ? N.toFixed(0) : N.toFixed(2), ""],
          ["Est. Nearest Dist", N >= 1 ? `${meanDistLy.toFixed(0)} ly` : "> Galaxy", ""],
          ["Exoplanet Rate", "0.4 /yr", "HZ earths"],
          ["Lifespan L", `10^${logL} yr`, ""],
        ],
        r1: Math.min(1, Math.log10(1 + N) / 5),
        r2: fl,
        curve: (x) => Rstar * fp * ne * fl * fi * fc * Math.pow(10, 2 + x * 5),
        axes: ["log₁₀(L)", "Active N"],
        state: `N ≈ ${N < 1 ? N.toFixed(2) : Math.round(N).toLocaleString()} in Milky Way`,
        title: "Astrophysical vs. Biological Factors",
        body: "Kepler proved rocky habitable-zone planets are extraordinarily common (~20% of Sun-like stars), spotlighting f_l and L.",
        sum: `fl=${fl},N=${N.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-solar-wind-parker-spiral",
    title: "Parker Solar Wind Transonic Outflow & Heliospheric Spiral",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Heliophysics",
    equation: "tan ψ = Ω_☉ r / v_sw  (≈ 45° at 1 AU Earth Orbit)",
    summary:
      "Trace the magnetic Archimedean Parker spiral wound by the rotating Sun across Mercury, Earth, Mars, and outer heliosphere.",
    keyTakeaway:
      "At 1 AU, 400 km/s solar wind combined with the Sun’s 27-day rotation twists the interplanetary magnetic field into a ~45° garden-hose spiral.",
    scene: "orbital_gravity",
    c1: ["Solar Wind Speed v", 250, 900, 25, "km/s", 420],
    c2: ["Helio Distance r", 0.4, 10.0, 0.2, "AU", 1.0],
    calc: (vSw, rAu) => {
      const omega = 2.7e-6;
      const tanPsi = (omega * rAu * 1.496e8) / vSw;
      const psiDeg = (Math.atan(tanPsi) * 180) / Math.PI;
      const travelDays = (rAu * 1.496e8) / (vSw * 86400);
      return {
        m: [
          ["Spiral Angle ψ", psiDeg.toFixed(1), "°"],
          ["Transit Time", travelDays.toFixed(2), "days"],
          ["Wind Speed", `${vSw}`, "km/s"],
          ["Radius r", `${rAu.toFixed(1)} AU`, ""],
        ],
        r1: psiDeg / 90,
        r2: rAu / 10,
        ang: psiDeg,
        curve: (x) => (Math.atan((omega * (0.3 + x * 9.7) * 1.496e8) / vSw) * 180) / Math.PI,
        axes: ["Orbit r (AU)", "Parker Angle ψ"],
        state: `ψ=${psiDeg.toFixed(1)}° @ ${rAu.toFixed(1)} AU`,
        title: "Archimedean Heliospheric Field",
        body: "In the outer solar system beyond 5 AU, the interplanetary magnetic field wraps almost purely azimuthally (>80°).",
        sum: `v=${vSw},psi=${psiDeg.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-tidal-locking-synchronization-time",
    title: "Planetary Tidal Dissipation & Spin-Locking Timescale",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Planetary Dynamics",
    equation: "τ_lock ∝ (ω₀ a⁶) / (G M_★² R_p³ / Q)",
    summary:
      "Observe extreme a⁶ orbital-distance scaling explaining why close-in habitable red-dwarf exoplanets tidally lock rapidly.",
    keyTakeaway:
      "Because tidal torque scales as a⁻⁶, planets in tight M-dwarf habitable zones lock one permanent day-side toward their star within Myr.",
    scene: "orbital_gravity",
    c1: ["Orbit Semi-Axis a", 0.02, 1.0, 0.02, "AU", 0.15],
    c2: ["Tidal Q Quality", 10, 500, 10, "", 100],
    calc: (aAu, Q) => {
      const tauGyr = 0.05 * Math.pow(aAu / 0.1, 6) * (Q / 100);
      const locked = tauGyr < 4.5;
      return {
        m: [
          [
            "Locking Time τ",
            tauGyr < 0.01
              ? `${(tauGyr * 1000).toFixed(2)} Myr`
              : tauGyr > 100
                ? "> 100 Gyr"
                : `${tauGyr.toFixed(2)} Gyr`,
            "",
          ],
          ["Status (at 4.5 Gyr)", locked ? "Tidally Locked" : "Free Spinning", ""],
          ["a⁶ Sensitivity", `${Math.pow(aAu / 0.1, 6).toFixed(2)}×`, ""],
          ["Tidal Q", `${Q}`, ""],
        ],
        r1: locked ? 0.9 : 0.25,
        r2: aAu,
        curve: (x) => Math.min(20, 0.05 * Math.pow((0.02 + x * 0.3) / 0.1, 6) * (Q / 100)),
        axes: ["Orbit a (AU)", "Lock τ (Gyr)"],
        state: locked
          ? `Locked (${tauGyr < 1 ? (tauGyr * 1000).toFixed(1) + " Myr" : tauGyr.toFixed(2) + " Gyr"})`
          : "Free Rotation",
        title: "Eyeball Worlds Around Red Dwarfs",
        body: "Atmospheric wind circulation on tidally locked rocky exoplanets transports heat efficiently to prevent night-side atmospheric collapse.",
        sum: `a=${aAu},locked=${locked}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-kepler-transit-timing-variations",
    title: "Mean-Motion Resonance & Transit Timing Variations (TTVs)",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Exoplanet Dynamics",
    equation: "Δt_TTV ∝ (m_pert / M_★) · P / Δ_MMR",
    summary:
      "Measure gravitational transit-time shifts induced by companion planets near 2:1 or 3:2 orbital resonances.",
    keyTakeaway:
      "Tiny Earth-mass planets too faint for radial velocity weigh themselves cleanly via resonant TTV timing perturbations in multi-planet systems like TRAPPIST-1.",
    scene: "orbital_gravity",
    c1: ["Perturber Mass m₂", 0.5, 30.0, 0.5, "M_⊕", 5.0],
    c2: ["Resonance Detune Δ", 0.01, 0.2, 0.01, "", 0.04],
    calc: (m2, delta) => {
      const ttvMin = (m2 / 5) * (0.04 / delta) * 18;
      return {
        m: [
          ["TTV Amplitude", ttvMin.toFixed(1), "min"],
          ["Perturber Mass", `${m2.toFixed(1)} M_⊕`, ""],
          ["Resonance Gap Δ", delta.toFixed(2), ""],
          ["Detectability", ttvMin > 2 ? "Clear Kepler/TESS" : "Sub-Minute Noise", ""],
        ],
        r1: Math.min(1, ttvMin / 120),
        r2: m2 / 30,
        curve: (x) => ttvMin * Math.sin(x * Math.PI * 2),
        axes: ["Super-Period", "O − C (min)"],
        state: `TTV = ±${ttvMin.toFixed(1)} min`,
        title: "Weighing Worlds Without Spectra",
        body: "When two planets orbit near an integer period ratio (like 3:2), gravitational nudges accumulate coherently over a long super-period.",
        sum: `m2=${m2},ttv=${ttvMin.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-adaptive-optics-fried-strehl",
    title: "Adaptive Optics Fried Parameter r₀ & Strehl Diffraction Ratio",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Astronomical Instrumentation",
    equation: "θ_seeing ≈ λ / r₀  ·  Strehl ≈ exp(−(D / r₀)^(5/3))",
    summary:
      "Compare turbulence-blurred seeing disks against laser-guide-star Adaptive Optics approaching the telescope diffraction limit λ/D.",
    keyTakeaway:
      "Atmospheric seeing degrades at shorter blue wavelengths (r₀ ∝ λ^(6/5)), making near-infrared adaptive optics far easier than optical.",
    scene: "wave_optics",
    c1: ["Wavelength λ", 0.5, 2.2, 0.1, "μm", 1.65],
    c2: ["Actuator Spacing d", 0.1, 1.0, 0.05, "m", 0.25],
    calc: (lamUm, dAct) => {
      const r0Cm = 15 * Math.pow(lamUm / 0.5, 1.2);
      const sigmaRad = Math.pow(dAct / (r0Cm / 100), 5 / 6);
      const strehl = Math.exp(-sigmaRad * sigmaRad * 0.5);
      const resMas = ((1.22 * (lamUm * 1e-6)) / 10) * 206265000;
      return {
        m: [
          ["Fried Param r₀", r0Cm.toFixed(1), "cm"],
          ["AO Strehl Ratio", `${(strehl * 100).toFixed(1)}%`, ""],
          ["10m Diff. Limit", resMas.toFixed(1), "mas"],
          ["Band", lamUm < 0.8 ? "Optical" : "Near-IR", ""],
        ],
        r1: strehl,
        r2: lamUm / 2.2,
        curve: (x) => Math.exp(-Math.pow((0.1 + x * 0.9) / (r0Cm / 100), 1.67) * 0.5),
        axes: ["Actuator d (m)", "Strehl"],
        state: `r₀=${r0Cm.toFixed(0)} cm · Strehl=${(strehl * 100).toFixed(0)}%`,
        title: "Deformable Mirror Phase Correction",
        body: "Keck and VLT deformable mirrors flex over 1,000 times per second to flatten corrugated atmospheric wavefronts.",
        sum: `lam=${lamUm},strehl=${(strehl * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-interferometry-baseline-uv",
    title: "Radio & Optical Interferometry Synthesized Baseline Resolution",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Observational Instrumentation",
    equation: "θ_res ≈ λ / B_max  (Event Horizon Telescope B ≈ 11,000 km)",
    summary:
      "Compute micro-arcsecond angular resolving power across baseline lengths from ALMA (16 km) to Earth-sized VLBI arrays.",
    keyTakeaway:
      "Combining synchronized radio dishes across Earth synthesizes a virtual Earth-diameter aperture capable of imaging black hole event-horizon shadows.",
    scene: "network_graph",
    c1: ["Baseline log₁₀(B)", 2, 7.1, 0.25, "m exp", 7.0],
    c2: ["Wavelength λ", 0.8, 21.0, 0.5, "cm", 0.13],
    calc: (logB, lamCm) => {
      const B = Math.pow(10, logB);
      const resMas = ((lamCm * 0.01) / B) * 206265000;
      return {
        m: [
          [
            "Resolution θ",
            resMas < 0.1
              ? `${(resMas * 1000).toFixed(1)} μas`
              : resMas > 1000
                ? `${(resMas / 1000).toFixed(2)} arcsec`
                : `${resMas.toFixed(2)} mas`,
            "",
          ],
          ["Baseline B", B >= 1000 ? `${(B / 1000).toFixed(0)} km` : `${B.toFixed(0)} m`, ""],
          ["Frequency", (30 / lamCm).toFixed(1), "GHz"],
          ["Regime", B > 1e6 ? "Global VLBI (EHT)" : "Local Array", ""],
        ],
        r1: (logB - 2) / 5.1,
        r2: Math.min(1, 1 / Math.max(0.1, resMas)),
        curve: (x) => 1 / Math.pow(10, x * 5),
        axes: ["log Baseline", "Beam Width rel"],
        state: `θ=${resMas < 0.1 ? (resMas * 1000).toFixed(0) + " μas" : resMas.toFixed(1) + " mas"}`,
        title: "Aperture Synthesis By Earth Rotation",
        body: "Earth’s rotation sweeps dish-pair baseline vectors across the Fourier u-v plane to reconstruct sharp astronomical images.",
        sum: `logB=${logB},res=${resMas.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-cosmic-distance-ladder-cepheid",
    title: "Cosmic Distance Ladder Error Propagation & Hubble Tension",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Extragalactic Cosmology",
    equation: "σ_H0 / H₀ = √[Σ (σ_rung / Rung)²]  (73.0 vs. 67.4 km/s/Mpc)",
    summary:
      "Propagate parallax, Cepheid, and Type Ia supernova calibration uncertainties up the extragalactic distance ladder.",
    keyTakeaway:
      "Gaia parallaxes and JWST Cepheid resolution shrunk distance-ladder error below 1.4%, sharpening the ~5σ Hubble Tension against CMB Planck fits.",
    scene: "stats_prob",
    c1: ["Anchor Uncertainty", 0.3, 4.0, 0.1, "%", 1.0],
    c2: ["SN Ia Scatter", 0.5, 4.0, 0.1, "%", 1.2],
    calc: (ancPct, snPct) => {
      const cephPct = 0.8;
      const totPct = Math.sqrt(ancPct * ancPct + cephPct * cephPct + snPct * snPct);
      const h0Err = 73.0 * (totPct / 100);
      const sigmaTension = (73.0 - 67.4) / Math.hypot(h0Err, 0.5);
      return {
        m: [
          ["Total H₀ Error", `±${totPct.toFixed(2)}%`, `±${h0Err.toFixed(2)}`],
          ["Local H₀", `73.0 ± ${h0Err.toFixed(1)}`, "km/s/Mpc"],
          ["Planck Tension", `${sigmaTension.toFixed(1)} σ`, "vs 67.4"],
          ["Anchor σ", `${ancPct.toFixed(1)}%`, ""],
        ],
        r1: Math.min(1, sigmaTension / 7),
        r2: totPct / 6,
        curve: (x) =>
          Math.exp(-Math.pow((x * 16 + 62 - 73) / Math.max(0.5, h0Err), 2)) +
          Math.exp(-Math.pow((x * 16 + 62 - 67.4) / 0.6, 2)),
        axes: ["H₀ (62–78)", "Posterior"],
        state: `H₀=73.0±${h0Err.toFixed(2)} (${sigmaTension.toFixed(1)}σ tension)`,
        title: "Precision Cosmology Error Budget",
        body: "Independent anchors (masers, Gaia, eclipsing binaries) all converge near 73 km/s/Mpc, challenging standard ΛCDM.",
        sum: `tot=${totPct.toFixed(2)}%,sig=${sigmaTension.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-kerr-penrose-blandford-znajek",
    title: "Blandford–Znajek Relativistic AGN Jet Power Extraction",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "High-Energy Astrophysics",
    equation: "P_BZ ∝ B² r_H² a*² c  (Tapping Black Hole Spin Energy)",
    summary:
      "Extract up to 29% of a spinning Kerr black hole’s mass-energy via twisted magnetic field lines launching relativistic quasar jets.",
    keyTakeaway:
      "Magnetic field lines threading a rotating event horizon act as an electromagnetic dynamo spinning down the black hole to accelerate jets to 0.99c.",
    scene: "stellar_cosmos",
    c1: ["BH Spin a*", 0.1, 0.99, 0.03, "", 0.92],
    c2: ["Horizon Field B", 100, 10000, 200, "G", 2000],
    calc: (a, Bgauss) => {
      const p45 = 1.2 * a * a * Math.pow(Bgauss / 2000, 2);
      const rotEnergyPct = (1 - Math.sqrt(0.5 * (1 + Math.sqrt(1 - a * a)))) * 100;
      return {
        m: [
          ["Jet Power P_BZ", `${p45.toFixed(2)}×10⁴⁵`, "erg/s"],
          ["Extractable M_BH", `${rotEnergyPct.toFixed(1)}%`, "spin energy"],
          ["Spin a*", a.toFixed(2), ""],
          ["Horizon B", `${Bgauss}`, "G"],
        ],
        r1: Math.min(1, p45 / 15),
        r2: a,
        curve: (x) => 1.2 * Math.pow(0.1 + x * 0.89, 2) * Math.pow(Bgauss / 2000, 2),
        axes: ["Spin a*", "P_BZ (10⁴⁵ erg/s)"],
        state: `P_BZ=${p45.toFixed(2)}×10⁴⁵ erg/s (a*=${a.toFixed(2)})`,
        title: "Horizon Electromagnetic Dynamo",
        body: "M87* powers a 5,000-light-year synchrotron plasma jet despite accreting at a sluggish sub-Eddington rate thanks to high spin.",
        sum: `a=${a},P=${p45.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "astro-uni-stellar-oscillation-asteroseismology",
    title: "Asteroseismology: p-Mode Δν Spacing & Solar Interior Sound",
    discipline: "Astronomy",
    level: "University / Open",
    subfield: "Stellar Physics",
    equation: "Δν ≈ (2 ∫₀^R dr / c_s)⁻¹ ∝ √ρ̄",
    summary:
      "Measure mean stellar density ρ̄ and core helium-burning evolution directly from acoustic oscillation frequency comb spacing Δν.",
    keyTakeaway:
      "Kepler and TESS starquake asteroseismology measures distant stellar radii, densities, and ages to better than 2% accuracy.",
    scene: "wave_optics",
    c1: ["Mean Density ρ̄/ρ☉", 0.01, 2.5, 0.05, "ρ☉", 1.0],
    c2: ["Peak ν_max", 100, 4000, 100, "μHz", 3090],
    calc: (rho, numax) => {
      const dnuUhz = 135 * Math.sqrt(rho);
      return {
        m: [
          ["Large Spacing Δν", dnuUhz.toFixed(1), "μHz"],
          ["Peak ν_max", `${numax}`, "μHz"],
          ["Mean Density", `${rho.toFixed(2)} ρ☉`, ""],
          ["Star State", rho < 0.1 ? "Red Giant Expanded" : "Main-Seq Dwarf", ""],
        ],
        r1: Math.min(1, dnuUhz / 210),
        r2: numax / 4000,
        curve: (x) => {
          let s = 0;
          for (let n = 1; n <= 5; n++) s += Math.exp(-Math.pow((x - n / 6) * 18, 2));
          return s;
        },
        axes: ["Freq Comb", "Power"],
        state: `Δν=${dnuUhz.toFixed(1)} μHz · ρ̄=${rho.toFixed(2)}ρ☉`,
        title: "Listening to Starquakes",
        body: "Acoustic p-modes probe outer convection zones while buoyancy g-modes distinguish red giants burning core helium from inert H-shell stars.",
        sum: `rho=${rho},dnu=${dnuUhz.toFixed(1)}`,
      };
    },
  }),
];
