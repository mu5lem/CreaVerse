import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const BIOLOGY_SCALE_UNI: ScaleLabSpec[] = [
  // ── MOLECULAR, STRUCTURAL & GENOMICS (16) ───────────────────────────────────
  buildScaleSpec({
    id: "bio-uni-ramachandran-peptide-torsion",
    title: "Ramachandran Backbone (φ, ψ) & α-Helix / β-Sheet Domains",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Structural Biology",
    equation: "α-Helix: φ ≈ −57°, ψ ≈ −47°  ·  β-Sheet: φ ≈ −130°, ψ ≈ +135°",
    summary:
      "Explore sterically allowed peptide backbone dihedral pairs (φ, ψ) stabilizing protein secondary structures.",
    keyTakeaway:
      "Van der Waals clashes forbid most (φ, ψ) space, confining folded proteins to tight α-helical and β-strand islands.",
    scene: "cell_enzyme",
    c1: ["Dihedral φ", -180, 180, 10, "deg", -60],
    c2: ["Dihedral ψ", -180, 180, 10, "deg", -45],
    calc: (phi, psi) => {
      const dAlpha = Math.hypot(phi + 57, psi + 47);
      const dBeta = Math.hypot(phi + 130, psi - 135);
      const dLeft = Math.hypot(phi - 57, psi - 47);
      const allowed = dAlpha < 40 || dBeta < 45 || dLeft < 28;
      const motif =
        dAlpha < 40
          ? "Right α-Helix"
          : dBeta < 45
            ? "Antiparallel β-Sheet"
            : dLeft < 28
              ? "Left α-Helix (Gly)"
              : "Steric Clash Zone";
      const energy = Math.min(25, Math.min(dAlpha, dBeta) * 0.14);
      return {
        m: [
          ["Structure Motif", motif, ""],
          ["Steric Status", allowed ? "Allowed Basin" : "Disallowed", ""],
          ["Strain Penalty", energy.toFixed(1), "kJ/mol"],
          ["(φ, ψ)", `(${phi}°, ${psi}°)`, ""],
        ],
        r1: allowed ? 0.85 : 0.25,
        r2: (phi + 180) / 360,
        ang: phi,
        curve: (x) =>
          Math.exp(-Math.pow((x - 0.34) * 5, 2)) + 0.7 * Math.exp(-Math.pow((x - 0.72) * 5, 2)),
        axes: ["ψ Scan", "Allowed Prob"],
        state: `${motif} (${phi}°, ${psi}°)`,
        title: "Steric Ramachandran Constraints",
        body: "Glycine lacks a β-carbon sidechain, unlocking flexible loop regions forbidden to larger residues like proline.",
        sum: `phi=${phi},psi=${psi},motif=${motif}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-anfinsen-protein-folding-funnel",
    title: "Protein Folding Two-State Chevron Plot & ΔG_fold",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Protein Biophysics",
    equation: "ΔG_fold = ΔG°_H2O − m [Urea]  ·  f_folded = 1 / (1 + exp(ΔG / RT))",
    summary:
      "Quantify cooperative protein unfolding thermodynamics across chemical denaturant concentration and temperature.",
    keyTakeaway:
      "Small globular proteins fold cooperatively in a sharp two-state transition without accumulating stable half-folded intermediates.",
    scene: "cell_enzyme",
    c1: ["Urea Denaturant", 0, 8.0, 0.2, "M", 2.5],
    c2: ["Native Stability ΔG°", 10, 45, 2, "kJ/mol", 24],
    calc: (urea, dG0) => {
      const mVal = 5.2;
      const dG = dG0 - mVal * urea;
      const fFold = 1 / (1 + Math.exp(-dG / 2.48));
      const cm = dG0 / mVal;
      return {
        m: [
          ["Folded Frac", `${(fFold * 100).toFixed(1)}%`, ""],
          ["Net ΔG_stab", dG.toFixed(1), "kJ/mol"],
          ["Midpoint C_m", cm.toFixed(2), "M Urea"],
          ["State", fFold > 0.5 ? "Native Fold" : "Unfolded Coil", ""],
        ],
        r1: fFold,
        r2: urea / 8,
        curve: (x) => 1 / (1 + Math.exp(-(dG0 - mVal * (x * 8)) / 2.48)),
        axes: ["[Urea] (M)", "f_folded"],
        state: `${(fFold * 100).toFixed(1)}% Folded (C_m=${cm.toFixed(1)}M)`,
        title: "Cooperative Two-State Transition",
        body: "Hydrophobic core burial yields the cooperative sigmoidal unfolding curve characteristic of globular enzymes.",
        sum: `urea=${urea},f=${(fFold * 100).toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-hill-cooperativity-allostery",
    title: "Hill Equation & Allosteric Oxygen Cooperativity",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Molecular Biophysics",
    equation: "Y = [L]^n / (K_d^n + [L]^n)",
    summary:
      "Compare hyperbolic non-cooperative binding (myoglobin, n=1) against sigmoidal tetrameric cooperativity (hemoglobin, n=2.8).",
    keyTakeaway:
      "Positive cooperativity (n_H > 1) steepens the binding curve across physiological tissue pO₂, multiplying oxygen unloading efficiency.",
    scene: "organ_flow",
    c1: ["Ligand [L] / K_0.5", 0.1, 4.0, 0.1, "", 1.2],
    c2: ["Hill Coeff n_H", 1.0, 4.0, 0.2, "", 2.8],
    calc: (lr, nH) => {
      const Y = Math.pow(lr, nH) / (1 + Math.pow(lr, nH));
      const hillSlope = nH;
      return {
        m: [
          ["Fractional Sat Y", `${(Y * 100).toFixed(1)}%`, ""],
          ["Hill Coeff n_H", hillSlope.toFixed(1), ""],
          ["P_50 Ratio", lr.toFixed(2), "×K₀.₅"],
          ["Cooperativity", nH > 1.2 ? "Positive Allosteric" : "Non-Cooperative", ""],
        ],
        r1: Y,
        r2: (nH - 1) / 3,
        curve: (x) => Math.pow(x * 4, nH) / (1 + Math.pow(x * 4, nH)),
        axes: ["[L] / K_0.5", "Saturation Y"],
        state: `Y=${(Y * 100).toFixed(1)}% (n_H=${nH.toFixed(1)})`,
        title: "Sigmoidal Switch Sensitivity",
        body: "Hill coefficient n_H sets steepness: moving from lungs to muscle dumps far more O₂ with n_H=2.8 than n_H=1.",
        sum: `lr=${lr},nH=${nH}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-scatchard-kd-receptor-binding",
    title: "Receptor–Ligand Equilibrium Kd & Scatchard Linearity",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Pharmacology & Biochemistry",
    equation: "B = B_max [L] / (K_d + [L])  ·  B / [L] = (B_max − B) / K_d",
    summary:
      "Determine drug–receptor dissociation constant K_d and maximal binding capacity B_max from saturation isotherms.",
    keyTakeaway:
      "Lower K_d reflects nanomolar high-affinity drug binding; at [L] = K_d exactly half of receptors are occupied.",
    scene: "cell_enzyme",
    c1: ["Drug [L]", 0.5, 100, 1, "nM", 15],
    c2: ["Affinity K_d", 1, 50, 1, "nM", 10],
    calc: (L, Kd) => {
      const occ = L / (Kd + L);
      const freePct = (1 - occ) * 100;
      const ratioBL = occ / L;
      return {
        m: [
          ["Occupancy B/B_max", `${(occ * 100).toFixed(1)}%`, ""],
          ["Unbound Sites", `${freePct.toFixed(1)}%`, ""],
          ["K_d Constant", `${Kd}`, "nM"],
          ["Scatchard Slope", (-1 / Kd).toFixed(3), "nM⁻¹"],
        ],
        r1: occ,
        r2: Kd / 50,
        curve: (x) => (x * 100) / (Kd + x * 100),
        axes: ["[Drug] (nM)", "Occupancy"],
        state: `Occ=${(occ * 100).toFixed(1)}% (K_d=${Kd} nM)`,
        title: "Quantifying Drug Target Affinity",
        body: "Picomolar therapeutic antibodies achieve >90% target occupancy at sub-nanomolar plasma concentrations.",
        sum: `L=${L},Kd=${Kd}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-lac-operon-hill-switch",
    title: "Bistable Gene Toggle Switch & Hill Transcriptional Logic",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Synthetic Biology",
    equation: "du/dt = α₁ / (1 + v^n) − u  ·  dv/dt = α₂ / (1 + u^n) − v",
    summary:
      "Test mutual transcriptional repression cooperativity n and synthesis strength α needed for cellular epigenetic memory.",
    keyTakeaway:
      "Bistable epigenetic memory locks into ON/OFF states only when cooperative binding steepness n ≥ 2 and promoter gain α is sufficient.",
    scene: "genetics_eco",
    c1: ["Promoter Gain α", 1.0, 8.0, 0.25, "", 4.0],
    c2: ["Cooperativity n", 1.0, 4.0, 0.25, "", 2.5],
    calc: (alpha, n) => {
      const bistable = n >= 1.8 && alpha > 2.2;
      const uHigh = alpha * (1 - 1 / (1 + Math.pow(alpha, n)));
      return {
        m: [
          ["Memory Regime", bistable ? "Bistable Switch" : "Monostable", ""],
          ["ON State Level", uHigh.toFixed(2), "rel"],
          ["Hill Coeff n", n.toFixed(2), ""],
          ["Gain α", alpha.toFixed(1), ""],
        ],
        r1: bistable ? 0.9 : 0.35,
        r2: n / 4,
        curve: (x) => alpha / (1 + Math.pow(x * alpha, n)),
        axes: ["Repressor v", "Production u"],
        state: `${bistable ? "Bistable Latch" : "Single Steady State"} (n=${n})`,
        title: "Nonlinear Genetic Feedback",
        body: "Two mutually repressing promoters form a biological flip-flop storing cell fate across divisions without DNA sequence change.",
        sum: `alpha=${alpha},n=${n}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-rna-seq-deseq-fold-change",
    title: "RNA-Seq Differential Expression & Volcano Significance",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Bioinformatics",
    equation: "log₂FC = log₂(μ_treat / μ_ctrl)  ·  −log₁₀(p_adj)",
    summary:
      "Filter differentially expressed transcripts by log₂ fold-change effect size and Benjamini–Hochberg FDR significance.",
    keyTakeaway:
      "Applying multiple-testing FDR correction eliminates false positives across 20,000 simultaneous gene hypothesis tests.",
    scene: "genetics_eco",
    c1: ["log₂ Fold Change", -4.0, 4.0, 0.2, "", 2.2],
    c2: ["−log₁₀(FDR p_adj)", 0, 8.0, 0.2, "", 3.5],
    calc: (lfc, nlp) => {
      const fold = Math.pow(2, lfc);
      const sig = Math.abs(lfc) >= 1.0 && nlp >= 1.3;
      const pVal = Math.pow(10, -nlp);
      return {
        m: [
          ["Fold Change", `${fold.toFixed(2)}×`, lfc >= 0 ? "Up" : "Down"],
          ["FDR p_adj", pVal < 0.001 ? pVal.toExponential(1) : pVal.toFixed(4), ""],
          ["Call", sig ? (lfc > 0 ? "Signif. Up" : "Signif. Down") : "Background", ""],
          ["|log₂FC|", Math.abs(lfc).toFixed(1), ""],
        ],
        r1: Math.min(1, nlp / 8),
        r2: Math.abs(lfc) / 4,
        curve: (x) => Math.pow(Math.abs(x - 0.5) * 4, 2) * 1.4,
        axes: ["log₂FC", "−log₁₀ p"],
        state: `${fold.toFixed(2)}× (${sig ? "Significant" : "NS"})`,
        title: "Transcriptome Volcano Filtering",
        body: "Biologically meaningful calls require both statistical reliability (FDR < 0.05) and sufficient expression fold shift.",
        sum: `lfc=${lfc},nlp=${nlp}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-gwas-manhattan-bonferroni",
    title: "GWAS Genome-Wide Significance & Bonferroni Correction",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Statistical Genomics",
    equation: "p_GWAS = 0.05 / 1,000,000 = 5 × 10⁻⁸  (−log₁₀ p ≥ 7.3)",
    summary:
      "Compute polygenic SNP effect detectability across cohort sample size N, minor allele frequency, and genome-wide p-value thresholds.",
    keyTakeaway:
      "Testing a million independent LD haplotype blocks requires p < 5×10⁻⁸ to control family-wise false discoveries across human genomes.",
    scene: "genetics_eco",
    c1: ["Cohort Size N (k)", 2, 200, 5, "k subj", 40],
    c2: ["Minor Allele MAF", 0.02, 0.5, 0.02, "", 0.2],
    calc: (Nk, maf) => {
      const zStat = Math.sqrt(Nk * 1000 * 2 * maf * (1 - maf)) * 0.045;
      const nlp = (zStat * zStat) / (2 * Math.LN10);
      const hit = nlp >= 7.3;
      return {
        m: [
          ["−log₁₀(p)", nlp.toFixed(2), ""],
          ["Threshold", "7.30", "(5×10⁻⁸)"],
          ["GWAS Locus", hit ? "Genome-Wide Hit" : "Sub-Threshold", ""],
          ["Heterozygosity 2pq", (2 * maf * (1 - maf)).toFixed(3), ""],
        ],
        r1: Math.min(1, nlp / 15),
        r2: maf / 0.5,
        curve: (x) => ((2 + x * 198) * 1000 * 2 * maf * (1 - maf) * 0.002) / (2 * Math.LN10),
        axes: ["Cohort N", "−log₁₀ p"],
        state: `−log₁₀p=${nlp.toFixed(1)} (${hit ? "Hit ≥ 7.3" : "< 7.3"})`,
        title: "Statistical Power in Common Variants",
        body: "Rare variants (low MAF) demand massive biobank sample sizes to cross the stringent 5×10⁻⁸ genome-wide significance line.",
        sum: `Nk=${Nk},nlp=${nlp.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-jukes-cantor-molecular-clock",
    title: "Jukes–Cantor DNA Substitution & Molecular Clock Saturation",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Molecular Evolution",
    equation: "d = − (3/4) ln(1 − (4/3) p)",
    summary:
      "Correct observed sequence mismatch fraction p for hidden back-mutations and multiple hits over deep evolutionary time.",
    keyTakeaway:
      "As divergence climbs, observed nucleotide difference saturates near 75% (random noise), requiring Jukes–Cantor correction to date ancient splits.",
    scene: "genetics_eco",
    c1: ["Observed Diff p", 0.02, 0.72, 0.02, "", 0.3],
    c2: ["Sub. Rate μ (×10⁻⁹)", 0.5, 5.0, 0.25, "/site/yr", 2.0],
    calc: (p, rate9) => {
      const d = -0.75 * Math.log(Math.max(0.01, 1 - (4 / 3) * p));
      const timeMyr = d / (2 * rate9 * 1e-9) / 1e6;
      return {
        m: [
          ["Corrected Dist d", d.toFixed(3), "subs/site"],
          ["Divergence Time", timeMyr.toFixed(1), "Myr"],
          ["Multiple Hits", `+${((d - p) * 100).toFixed(1)}%`, "hidden"],
          ["Saturation %", `${((p / 0.75) * 100).toFixed(0)}%`, "of 75%"],
        ],
        r1: Math.min(1, d / 2.5),
        r2: p / 0.72,
        curve: (x) => {
          const pv = 0.01 + x * 0.7;
          return -0.75 * Math.log(1 - (4 / 3) * pv);
        },
        axes: ["Observed p", "Corrected d"],
        state: `p=${(p * 100).toFixed(0)}% → d=${d.toFixed(3)} (${timeMyr.toFixed(0)} Myr)`,
        title: "Correcting Multiple Hit Saturation",
        body: "Beyond p ≈ 0.65, even tiny sampling noise explodes Jukes–Cantor estimates, forcing phylogenetics to switch to conserved amino acid sequences.",
        sum: `p=${p},d=${d.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-wright-fisher-coalescent-ne",
    title: "Coalescent Theory & Effective Population Size N_e",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Population Genomics",
    equation: "E[T_MRCA] = 4 N_e  ·  θ = 4 N_e μ  ·  ΔH/H = −1 / (2N_e)",
    summary:
      "Model neutral genetic diversity π and time to most recent common ancestor (TMRCA) across bottlenecked effective population sizes.",
    keyTakeaway:
      "Long-term effective size N_e equals the harmonic mean across generations—so even brief bottlenecks crush genetic diversity severely.",
    scene: "genetics_eco",
    c1: ["Eff. Pop Size N_e (k)", 1, 100, 2, "k ind", 20],
    c2: ["Mut. Rate μ (×10⁻⁸)", 0.5, 4.0, 0.25, "/bp/gen", 1.25],
    calc: (NeK, mu8) => {
      const Ne = NeK * 1000;
      const mu = mu8 * 1e-8;
      const theta = 4 * Ne * mu;
      const tmrcaGen = 4 * Ne;
      return {
        m: [
          ["Nucleotide Div. π", (theta * 1000).toFixed(3), "×10⁻³"],
          ["Mean TMRCA", `${(tmrcaGen / 1000).toFixed(0)}k`, "gen"],
          ["Fixation Time", `${(4 * NeK).toFixed(0)}k`, "gen"],
          ["Drift Loss/gen", ((1 / (2 * Ne)) * 100).toExponential(1), "%"],
        ],
        r1: NeK / 100,
        r2: Math.min(1, theta / 0.01),
        curve: (x) => Math.exp(-x * 3),
        axes: ["Generations / 2N_e", "Lineages Left"],
        state: `π=${(theta * 1000).toFixed(2)}×10⁻³ · TMRCA=${(tmrcaGen / 1000).toFixed(0)}k gen`,
        title: "Backward Coalescent Genealogy",
        body: "Looking backward in time, gene copies merge stochastically at rate proportional to 1/(2N_e) until meeting the MRCA.",
        sum: `NeK=${NeK},pi=${(theta * 1000).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-luria-delbruck-mutation-rate",
    title: "Luria–Delbrück Fluctuation Assay & Spontaneous Mutation",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Microbial Genetics",
    equation: "P(0) = exp(−m)  ·  μ = −ln(P₀) / N_t",
    summary:
      "Estimate bacterial spontaneous mutation rate per cell division from the zero-mutant culture fraction P(0).",
    keyTakeaway:
      "Extreme jackpot variance across parallel cultures proved mutations arise randomly before—not in response to—antibiotic exposure.",
    scene: "cell_enzyme",
    c1: ["Mean Mutations m", 0.2, 5.0, 0.2, "mut/culture", 1.2],
    c2: ["Final Cells N (×10⁸)", 0.5, 10, 0.5, "×10⁸", 4.0],
    calc: (m, N8) => {
      const p0 = Math.exp(-m);
      const mu = m / (N8 * 1e8);
      return {
        m: [
          ["Zero-Mutant P(0)", `${(p0 * 100).toFixed(1)}%`, "cultures"],
          ["Mut. Rate μ", mu.toExponential(2), "/cell/div"],
          ["Pos. Cultures", `${((1 - p0) * 100).toFixed(1)}%`, ""],
          ["Cells N_t", `${N8}×10⁸`, ""],
        ],
        r1: 1 - p0,
        r2: m / 5,
        curve: (x) => Math.exp(-(0.1 + x * 4.9)),
        axes: ["Mean m", "Fraction P(0)"],
        state: `P(0)=${(p0 * 100).toFixed(1)}% → μ=${mu.toExponential(1)}`,
        title: "Pre-Adaptive Evolution Proof",
        body: 'Early mutations during exponential growth divide into giant mutant colonies ("jackpots"), skewing variance far above Poisson.',
        sum: `m=${m},mu=${mu.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-crispr-cas9-offtarget-energy",
    title: "CRISPR-Cas9 R-Loop Mismatch Energy & Specificity",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Genome Engineering",
    equation: "P_cleave = 1 / [1 + exp((ΔG_mismatch − ΔG_thresh) / RT)]",
    summary:
      "Model how PAM-proximal seed mismatches suppress Cas9 R-loop formation far more sharply than distal PAM mismatches.",
    keyTakeaway:
      "Single mismatches within the 8–10 bp PAM-proximal seed zone block Cas9 cleavage exponentially, governing off-target safety.",
    scene: "genetics_eco",
    c1: ["Seed Mismatches", 0, 4, 1, "bp", 1],
    c2: ["Distal Mismatches", 0, 5, 1, "bp", 1],
    calc: (seed, distal) => {
      const penalty = seed * 3.8 + distal * 0.9;
      const cleaveProb = 1 / (1 + Math.exp((penalty - 3.5) / 0.8));
      return {
        m: [
          ["Cleavage Prob", `${(cleaveProb * 100).toFixed(1)}%`, ""],
          ["R-Loop Penalty", `+${penalty.toFixed(1)}`, "k_B T"],
          ["Seed Zone", seed === 0 ? "Exact Seed Match" : `${seed} Seed Error`, ""],
          ["Risk Profile", cleaveProb > 0.25 ? "High Off-Target" : "Specific Safe", ""],
        ],
        r1: cleaveProb,
        r2: penalty / 20,
        curve: (x) => 1 / (1 + Math.exp((x * 16 - 3.5) / 0.8)),
        axes: ["Mismatch Penalty", "Cleavage P"],
        state: `P_cut=${(cleaveProb * 100).toFixed(1)}%`,
        title: "Directional R-Loop Zipping",
        body: "Cas9 unzips DNA starting directly at the 3′ NGG PAM; early errors abort unwinding before HNH nuclease activation.",
        sum: `seed=${seed},cut=${(cleaveProb * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-codon-usage-cai-ribosome",
    title: "Ribosome Elongation Kinetics & Codon Adaptation Index",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Synthetic Biology",
    equation: "Rate_protein ∝ min(k_init, k_elong / L_footprint)",
    summary:
      "Identify translation bottlenecks caused by rare tRNA codons causing ribosome traffic jams along synthetic mRNAs.",
    keyTakeaway:
      "Codon-optimizing heterologous genes for host tRNA abundance prevents ribosome stalling and mRNA decay.",
    scene: "cell_enzyme",
    c1: ["Codon Opt. CAI", 0.3, 1.0, 0.05, "", 0.8],
    c2: ["Initiation k_init", 0.05, 1.0, 0.05, "/s", 0.4],
    calc: (cai, kInit) => {
      const kElong = 4 + cai * 18;
      const flux = Math.min(kInit, kElong / 25);
      const jam = kInit > kElong / 25;
      return {
        m: [
          ["Protein Output", (flux * 60).toFixed(1), "/min"],
          ["Elong. Speed", kElong.toFixed(1), "aa/s"],
          ["Bottleneck", jam ? "Elongation Jam" : "Initiation Limited", ""],
          ["CAI Score", cai.toFixed(2), ""],
        ],
        r1: Math.min(1, flux / 0.9),
        r2: cai,
        curve: (x) => Math.min(kInit, (4 + (0.3 + x * 0.7) * 18) / 25),
        axes: ["CAI Score", "Polypeptide Rate"],
        state: `${(flux * 60).toFixed(1)}/min (${jam ? "Ribosome Jam" : "Smooth"})`,
        title: "TASEP Ribosome Traffic Flow",
        body: "Fast initiation feeding slow rare codons creates queuing jams analogous to highway congestion.",
        sum: `cai=${cai},jam=${jam}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-flux-balance-fba-growth",
    title: "Metabolic Flux Balance Analysis (FBA) & Overflow Metabolism",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Systems Biology",
    equation: "S · v = 0  ·  max cᵀ v  (ATP_respiration vs. Fermentation)",
    summary:
      "Optimize cellular biomass growth under oxygen limitation, observing the Crabtree/Warburg switch to overflow fermentation.",
    keyTakeaway:
      "When mitochondrial proteome or O₂ capacity saturates, fast-growing cells dump partially oxidized acetate/lactate to regenerate NAD⁺ rapidly.",
    scene: "cell_enzyme",
    c1: ["Glucose Uptake", 1, 20, 1, "mmol/gDW/h", 12],
    c2: ["O₂ Supply Limit", 2, 30, 1, "mmol/gDW/h", 16],
    calc: (glc, o2Max) => {
      const respGlc = Math.min(glc, o2Max / 6);
      const fermGlc = Math.max(0, glc - respGlc);
      const atpRate = respGlc * 32 + fermGlc * 2;
      const growth = atpRate / 100;
      return {
        m: [
          ["ATP Flux", atpRate.toFixed(0), "mmol/gDW/h"],
          ["Growth μ", growth.toFixed(2), "h⁻¹"],
          ["Overflow Ferm.", fermGlc.toFixed(1), "mmol Glc/h"],
          ["Strategy", fermGlc > 0.5 ? "Respiro-Fermentative" : "Pure Respiration", ""],
        ],
        r1: Math.min(1, atpRate / 500),
        r2: fermGlc / Math.max(1, glc),
        curve: (x) => {
          const g = 1 + x * 19;
          const r = Math.min(g, o2Max / 6);
          return r * 32 + (g - r) * 2;
        },
        axes: ["Glc Uptake", "ATP Flux"],
        state: `μ=${growth.toFixed(2)}/h · Overflow=${fermGlc.toFixed(1)}`,
        title: "Stoichiometric Constraint Optimization",
        body: "Linear programming over stoichiometric matrix S predicts metabolic engineering knockouts before wet-lab cloning.",
        sum: `glc=${glc},atp=${atpRate.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-telomere-hayflick-replicative",
    title: "Telomere End-Replication Erosion & Hayflick Limit",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Cell Biology",
    equation: "L(n) = L₀ − ΔL_div · n  (Senescence at L ≤ L_crit)",
    summary:
      "Track telomere base-pair shortening across somatic cell divisions until reaching replicative senescence or telomerase rescue.",
    keyTakeaway:
      "Somatic cells without telomerase lose ~50–100 bp per S-phase due to lagging-strand primer removal, capping division count.",
    scene: "cell_enzyme",
    c1: ["Divisions n", 0, 90, 2, "doublings", 30],
    c2: ["Telomerase Activity", 0, 100, 10, "%", 0],
    calc: (n, telPct) => {
      const lossPerDiv = 75 * (1 - telPct / 100);
      const lenBp = Math.max(2000, 10500 - lossPerDiv * n);
      const senescent = lenBp <= 4500;
      return {
        m: [
          ["Telomere Length", `${Math.round(lenBp).toLocaleString()}`, "bp"],
          ["Loss / Div", lossPerDiv.toFixed(0), "bp"],
          ["Cell Fate", senescent ? "p53 Senescence" : "Proliferating", ""],
          ["Divisions", `${n}`, ""],
        ],
        r1: (lenBp - 2000) / 8500,
        r2: n / 90,
        curve: (x) => Math.max(2000, 10500 - lossPerDiv * (x * 90)),
        axes: ["Divisions n", "Length (bp)"],
        state: `${Math.round(lenBp)} bp (${senescent ? "Senescent" : "Active"})`,
        title: "Mitotic Clock & Genome Protection",
        body: "Cancer cells reactivate TERT telomerase (~90% of tumors) to bypass the Hayflick senescence barrier.",
        sum: `n=${n},len=${Math.round(lenBp)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-cryo-em-fourier-resolution",
    title: "Cryo-EM Single-Particle SNR & FSC Resolution Scaling",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Structural Biology",
    equation: "Resolution d_min ∝ 1 / √(N_particles · SNR)",
    summary:
      "Compute electron-microscopy 3D reconstruction resolution improvements from particle count and vitrified ice thickness.",
    keyTakeaway:
      "Direct electron detectors and averaging hundreds of thousands of noisy particle projections resolve atomic 2–3 Å protein side chains.",
    scene: "wave_optics",
    c1: ["Particles log₁₀(N)", 3.0, 6.5, 0.25, "log N", 5.0],
    c2: ["Ice Thickness", 15, 120, 5, "nm", 35],
    calc: (logN, iceNm) => {
      const nPart = Math.pow(10, logN);
      const resA = Math.max(1.5, 1.4 + (8.5 / Math.sqrt(nPart / 1000)) * (iceNm / 35));
      return {
        m: [
          ["Resolution", resA.toFixed(2), "Å"],
          [
            "Particle Count",
            nPart >= 1e6 ? `${(nPart / 1e6).toFixed(1)}M` : `${(nPart / 1000).toFixed(0)}k`,
            "",
          ],
          [
            "Map Detail",
            resA < 2.5 ? "Atomic Waters" : resA < 3.8 ? "Side Chains" : "Backbone α/β",
            "",
          ],
          ["Ice", `${iceNm}`, "nm"],
        ],
        r1: Math.min(1, 3.0 / resA),
        r2: iceNm / 120,
        curve: (x) =>
          Math.max(1.5, 1.4 + (8.5 / Math.sqrt(Math.pow(10, 3 + x * 3.5) / 1000)) * (iceNm / 35)),
        axes: ["log N Particles", "Res (Å)"],
        state: `Res=${resA.toFixed(2)} Å (${iceNm} nm ice)`,
        title: "Radiation-Damage-Limited Imaging",
        body: "Low-dose vitrified imaging avoids destroying covalent bonds while computational alignment recovers high-frequency phases.",
        sum: `logN=${logN},res=${resA.toFixed(2)}A`,
      };
    },
  }),

  // ── BIOENERGETICS, ENZYMOLOGY & MEMBRANES (12) ──────────────────────────────
  buildScaleSpec({
    id: "bio-uni-goldman-hodgkin-katz-vm",
    title: "Goldman–Hodgkin–Katz Resting Membrane Potential",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Cellular Electrophysiology",
    equation:
      "V_m = (RT/F) ln[(P_K[K⁺]_o + P_Na[Na⁺]_o + P_Cl[Cl⁻]_i) / (P_K[K⁺]_i + P_Na[Na⁺]_i + P_Cl[Cl⁻]_o)]",
    summary:
      "Weight Na⁺, K⁺, and Cl⁻ ion permeabilities dynamically to shift membrane voltage from resting −70 mV toward the +55 mV action potential peak.",
    keyTakeaway:
      "Resting potential sits near E_K (~−90 mV) because leak K⁺ permeability vastly exceeds Na⁺ permeability at rest.",
    scene: "circuit_field",
    c1: ["Ratio P_Na / P_K", 0.01, 20.0, 0.2, "", 0.04],
    c2: ["Extracell [K⁺]_o", 2.0, 30.0, 0.5, "mM", 4.5],
    calc: (pNa, Ko) => {
      const Ki = 140;
      const Nai = 12;
      const Nao = 145;
      const pCl = 0.45;
      const num = Ko + pNa * Nao + pCl * 10;
      const den = Ki + pNa * Nai + pCl * 110;
      const Vm = 61.5 * Math.log10(num / den);
      return {
        m: [
          ["Membrane V_m", Vm.toFixed(1), "mV"],
          ["P_Na / P_K", pNa.toFixed(2), ""],
          ["State", Vm > 0 ? "Action Spike" : Vm > -55 ? "Depolarized" : "Resting Polarized", ""],
          ["[K⁺]_out", Ko.toFixed(1), "mM"],
        ],
        r1: (Vm + 90) / 150,
        r2: Math.min(1, pNa / 10),
        curve: (x) =>
          61.5 *
          Math.log10(
            (Ko + (0.01 + x * 19.99) * Nao + pCl * 10) /
              (Ki + (0.01 + x * 19.99) * Nai + pCl * 110),
          ),
        axes: ["P_Na / P_K", "V_m (mV)"],
        state: `V_m=${Vm.toFixed(1)} mV`,
        title: "Multi-Ion Selective Permeability",
        body: "Hyperkalemia (elevated [K⁺]_o) depolarizes resting cardiac membranes toward threshold, risking fatal arrhythmia.",
        sum: `pNa=${pNa},Vm=${Vm.toFixed(1)}mV`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-proton-motive-force-mitochondria",
    title: "Mitochondrial Proton-Motive Force (Δp) & Uncouplers",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Bioenergetics",
    equation: "Δp = Δψ − 59 ΔpH (mV)  ·  ΔG_H+ = −F Δp",
    summary:
      "Combine inner-membrane electrical voltage Δψ and pH gradient ΔpH to power F₀F₁-ATP synthase rotation or uncoupled brown-fat thermogenesis.",
    keyTakeaway:
      "Electrical potential Δψ contributes roughly 75% of mammalian mitochondrial proton-motive force, whereas chloroplasts rely mostly on ΔpH.",
    scene: "cell_enzyme",
    c1: ["Membrane Δψ", 60, 200, 5, "mV", 160],
    c2: ["Gradient ΔpH", 0, 2.0, 0.1, "pH units", 0.8],
    calc: (dPsi, dpH) => {
      const pmf = dPsi + 59 * dpH;
      const dgKj = 0.0965 * pmf;
      const viable = pmf >= 150;
      return {
        m: [
          ["Proton Force Δp", pmf.toFixed(0), "mV"],
          ["ΔG per H⁺", `−${dgKj.toFixed(1)}`, "kJ/mol"],
          ["4 H⁺ ATP Yield", (4 * dgKj).toFixed(1), "kJ/mol"],
          ["Synthesis", viable ? "Active ATP Synth." : "Thermogenic Uncoupled", ""],
        ],
        r1: Math.min(1, pmf / 300),
        r2: dpH / 2,
        curve: (x) => (x * 200 + 59 * dpH) * 0.0965,
        axes: ["Δψ (mV)", "|ΔG_H+| (kJ)"],
        state: `Δp=${pmf.toFixed(0)} mV (${viable ? "ATP OK" : "Low PMF"})`,
        title: "Chemiosmotic Coupling Mechanics",
        body: "Brown adipose tissue expresses UCP1 proton channels to short-circuit Δp directly into heat for neonatal survival.",
        sum: `pmf=${pmf.toFixed(0)}mV`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-hodgkin-huxley-conductance",
    title: "Hodgkin–Huxley Voltage-Gated Na⁺ (m³h) & K⁺ (n⁴) Kinetics",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Computational Neuroscience",
    equation: "I_ion = g_Na m³ h (V − E_Na) + g_K n⁴ (V − E_K)",
    summary:
      "Inspect fast sodium activation m³, slow inactivation h, and delayed-rectifier potassium n⁴ gates shaping the neuronal spike.",
    keyTakeaway:
      "Sodium inactivation h resets only after repolarization, enforcing the absolute refractory period that makes nerve impulses unidirectional.",
    scene: "wave_optics",
    c1: ["Membrane V_m", -85, 45, 5, "mV", -20],
    c2: ["g_Na Scale", 0.2, 2.0, 0.1, "×g₀", 1.0],
    calc: (Vm, gScale) => {
      const mInf = 1 / (1 + Math.exp(-(Vm + 35) / 8));
      const hInf = 1 / (1 + Math.exp((Vm + 60) / 7));
      const nInf = 1 / (1 + Math.exp(-(Vm + 48) / 12));
      const gNaOpen = gScale * 120 * Math.pow(mInf, 3) * hInf;
      const gKOpen = 36 * Math.pow(nInf, 4);
      return {
        m: [
          ["m³ Act. Gate", Math.pow(mInf, 3).toFixed(3), ""],
          ["h Inact. Gate", hInf.toFixed(3), ""],
          ["Peak g_Na (SS)", gNaOpen.toFixed(1), "mS/cm²"],
          ["Steady g_K", gKOpen.toFixed(1), "mS/cm²"],
        ],
        r1: Math.pow(mInf, 3),
        r2: nInf,
        curve: (x) => {
          const v = -85 + x * 130;
          return 1 / (1 + Math.exp(-(v + 35) / 8));
        },
        axes: ["Voltage V_m", "m_∞(V)"],
        state: `m³=${Math.pow(mInf, 3).toFixed(2)} · h=${hInf.toFixed(2)} · n⁴=${Math.pow(nInf, 4).toFixed(2)}`,
        title: "Nonlinear Conductance Excitability",
        body: "Local anesthetics like lidocaine block voltage-gated Na⁺ channels, halting axonal action potential propagation.",
        sum: `Vm=${Vm},gNa=${gNaOpen.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-cable-theory-myelin-length",
    title: "Axonal Cable Theory: Space Constant λ & Saltatory Speed",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Neurobiophysics",
    equation: "λ = √(r_m / r_i)  ·  τ_m = R_m C_m",
    summary:
      "Quantify why myelination boosts membrane resistance R_m and cuts capacitance C_m to skyrocket nerve conduction velocity.",
    keyTakeaway:
      "Giant squid axons needed ~500 μm width for fast escape reflexes; vertebrates achieve faster speeds at 5 μm via Schwann myelin insulation.",
    scene: "circuit_field",
    c1: ["Axon Diameter d", 1, 50, 1, "μm", 10],
    c2: ["Myelin Thickness", 0, 100, 5, "layers", 40],
    calc: (dUm, layers) => {
      const myelBoost = 1 + layers * 0.25;
      const lambdaMm = 0.25 * Math.sqrt(dUm * myelBoost);
      const speedMs =
        (layers > 5 ? 4.5 : 0.8) * Math.sqrt(dUm) * (layers > 5 ? 1 + layers * 0.015 : 1);
      return {
        m: [
          ["Length Const λ", lambdaMm.toFixed(2), "mm"],
          ["Conduction Speed", speedMs.toFixed(1), "m/s"],
          ["Myelin Status", layers > 5 ? "Saltatory Node Hop" : "Unmyelinated", ""],
          ["Diameter d", `${dUm}`, "μm"],
        ],
        r1: Math.min(1, speedMs / 80),
        r2: lambdaMm / 10,
        curve: (x) => Math.exp(-(x * 4) / Math.max(0.4, lambdaMm / 2)),
        axes: ["Distance x", "V(x) / V₀"],
        state: `λ=${lambdaMm.toFixed(2)} mm · v=${speedMs.toFixed(1)} m/s`,
        title: "Electrotonic Passive Decay",
        body: "Demyelinating diseases like multiple sclerosis drop R_m, causing subthreshold signals to decay before reaching the next node of Ranvier.",
        sum: `d=${dUm},v=${speedMs.toFixed(1)}m/s`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-patch-clamp-single-channel",
    title: "Single Ion-Channel Markov Gating & Open Probability P_o",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Biophysics",
    equation: "P_open = α / (α + β)  ·  i = γ (V_m − E_rev)",
    summary:
      "Model stochastic picoampere patch-clamp current steps across membrane potential and channel conductance γ.",
    keyTakeaway:
      "Macroscopic whole-cell currents are simply the ensemble sum N · P_open · i of thousands of independent stochastic protein pores.",
    scene: "circuit_field",
    c1: ["Channel γ", 5, 120, 5, "pS", 35],
    c2: ["Driving (V−E_rev)", -120, 80, 10, "mV", -70],
    c3: ["Open Prob P_o", 0.05, 0.95, 0.05, "", 0.4],
    calc: (gammaPs, dVmV, po) => {
      const iPa = gammaPs * 1e-12 * dVmV * 1e-3 * 1e12;
      const wholeNa = (500 * po * iPa) / 1000;
      return {
        m: [
          ["Single i", iPa.toFixed(2), "pA"],
          ["500-Ch Ensemble", wholeNa.toFixed(2), "nA"],
          ["Open Prob P_o", `${(po * 100).toFixed(0)}%`, ""],
          ["Conductance γ", `${gammaPs}`, "pS"],
        ],
        r1: po,
        r2: Math.abs(iPa) / 10,
        curve: (x) => ((x * 5) % 1 < po ? iPa : 0),
        axes: ["Time ms", "Current (pA)"],
        state: `i=${iPa.toFixed(1)} pA · I_whole=${wholeNa.toFixed(2)} nA`,
        title: "Stochastic Protein Conformations",
        body: "Patch-clamp recordings proved single membrane proteins snap instantaneously between discrete open and closed states.",
        sum: `i=${iPa.toFixed(1)}pA,po=${po}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-michaelis-bisubstrate-pingpong",
    title: "Bisubstrate Enzyme Kinetics: Ordered vs. Ping-Pong",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Enzymology",
    equation: "v = V_max [A][B] / (K_iA K_mB + K_mB[A] + K_mA[B] + [A][B])",
    summary:
      "Distinguish ternary-complex sequential catalysis from covalent ping-pong intermediate pathways across substrates A and B.",
    keyTakeaway:
      "Parallel Lineweaver–Burk lines diagnose ping-pong mechanisms (where product P exits before substrate B binds), whereas intersecting lines show ternary complex formation.",
    scene: "cell_enzyme",
    c1: ["Substrate [A]", 0.2, 8.0, 0.2, "mM", 2.0],
    c2: ["Cosubstrate [B]", 0.2, 8.0, 0.2, "mM", 1.5],
    mode: ["Ternary Complex (Sequential)", "Ping-Pong (Covalent E*)"],
    calc: (A, B, _, m) => {
      const KiA = m === "a" ? 1.2 : 0;
      const KmA = 1.0;
      const KmB = 1.0;
      const denom = KiA * KmB + KmB * A + KmA * B + A * B;
      const vFrac = (A * B) / denom;
      return {
        m: [
          ["Rate v / V_max", `${(vFrac * 100).toFixed(1)}%`, ""],
          ["Mechanism", m === "a" ? "Sequential Ternary" : "Ping-Pong E*", ""],
          ["Ternary Term", KiA.toFixed(1), "K_iA·K_mB"],
          ["[A] / [B]", `${A.toFixed(1)} / ${B.toFixed(1)}`, "mM"],
        ],
        r1: vFrac,
        r2: (A + B) / 16,
        curve: (x) => (x * 8 * B) / (KiA * KmB + KmB * (x * 8) + KmA * B + x * 8 * B),
        axes: ["[A] (mM)", "v / V_max"],
        state: `v=${(vFrac * 100).toFixed(1)}% (${m === "a" ? "Ternary" : "Ping-Pong"})`,
        title: "Multi-Substrate Catalytic Cycles",
        body: "Aminotransferases use pyridoxal phosphate in a classic ping-pong cycle passing amino groups between keto acids.",
        sum: `mode=${m},v=${vFrac.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-kcat-km-catalytic-perfection",
    title: "Catalytic Perfection: k_cat / K_m vs. Diffusion Limit",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Enzymology",
    equation: "k_cat / K_m ≤ 10⁸ – 10⁹ M⁻¹s⁻¹  (Smoluchowski Diffusion Ceiling)",
    summary:
      "Evaluate enzyme specificity constant k_cat/K_m against physical aqueous substrate collision limits.",
    keyTakeaway:
      "Enzymes like acetylcholinesterase and catalase hit the 10⁸–10⁹ M⁻¹s⁻¹ diffusion ceiling, converting virtually every substrate encounter.",
    scene: "cell_enzyme",
    c1: ["Turnover log₁₀(k_cat)", 1, 7, 0.25, "s⁻¹", 5.0],
    c2: ["Affinity K_m", 0.005, 10.0, 0.05, "mM", 0.2],
    calc: (logKcat, KmMm) => {
      const kcat = Math.pow(10, logKcat);
      const spec = kcat / (KmMm * 1e-3);
      const pctDiff = Math.min(100, (spec / 5e8) * 100);
      return {
        m: [
          ["Specificity k_cat/K_m", spec.toExponential(2), "M⁻¹s⁻¹"],
          ["Turnover k_cat", kcat.toExponential(1), "s⁻¹"],
          ["Diffusion Ceiling", `${pctDiff.toFixed(1)}%`, "of 5×10⁸"],
          ["Status", spec > 1e8 ? "Catalytically Perfect" : "Sub-Diffusion", ""],
        ],
        r1: Math.min(1, Math.log10(spec) / 9),
        r2: logKcat / 7,
        curve: (x) => Math.min(9, Math.log10(Math.pow(10, 1 + x * 6) / (KmMm * 1e-3))),
        axes: ["log k_cat", "log(k_cat/K_m)"],
        state: `k_cat/K_m = ${spec.toExponential(1)} M⁻¹s⁻¹`,
        title: "Physical Limit of Biocatalysis",
        body: "Electrostatic steering around superoxide dismutase guides charged substrates faster than neutral geometric encounter.",
        sum: `spec=${spec.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-poiseuille-microcirculation-shear",
    title: "Microvascular Poiseuille Resistance & Wall Shear Stress",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Cardiovascular Biophysics",
    equation: "R = 8 η L / (π r⁴)  ·  τ_wall = 4 η Q / (π r³)",
    summary:
      "Observe why arteriolar radius r⁴ scaling makes tiny vasoconstriction shifts dominate total systemic vascular resistance.",
    keyTakeaway:
      "Halving arteriolar radius multiplies hydraulic resistance sixteen-fold (16×), allowing smooth muscle to redirect blood flow rapidly.",
    scene: "organ_flow",
    c1: ["Arteriole Radius r", 15, 120, 5, "μm", 50],
    c2: ["Hematocrit Viscosity", 2.0, 7.0, 0.2, "mPa·s", 3.5],
    calc: (rUm, etaMpas) => {
      const rNorm = rUm / 50;
      const resRel = etaMpas / 3.5 / Math.pow(rNorm, 4);
      const shearDynCm2 = (18 * (etaMpas / 3.5)) / Math.pow(rNorm, 3);
      return {
        m: [
          ["Rel. Resistance R", resRel > 100 ? resRel.toFixed(0) : resRel.toFixed(2), "×R₀"],
          ["Endothelial Shear", shearDynCm2.toFixed(1), "dyn/cm²"],
          ["r⁴ Sensitivity", `${(1 / Math.pow(rNorm, 4)).toFixed(2)}×`, ""],
          ["Radius r", `${rUm}`, "μm"],
        ],
        r1: Math.min(1, 50 / rUm),
        r2: etaMpas / 7,
        curve: (x) => Math.min(20, 1 / Math.pow((15 + x * 105) / 50, 4)),
        axes: ["Radius (μm)", "Rel. R (∝r⁻⁴)"],
        state: `R=${resRel.toFixed(2)}× · τ_w=${shearDynCm2.toFixed(1)} dyn/cm²`,
        title: "Endothelial Mechanotransduction",
        body: "Endothelial cells sense physiological shear stress (~15 dyn/cm²) to release nitric oxide (NO), dilating vessels dynamically.",
        sum: `r=${rUm},R=${resRel.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-starling-capillary-filtration",
    title: "Starling Capillary Microvascular Fluid Exchange",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Renal & Vascular Physiology",
    equation: "J_v = K_f [(P_c − P_i) − σ (π_p − π_i)]",
    summary:
      "Balance hydrostatic capillary blood pressure against plasma albumin oncotic suction across arteriolar and venular capillary beds.",
    keyTakeaway:
      "Loss of plasma albumin (low π_p) tips net Starling filtration outward into tissues, producing clinical interstitial edema.",
    scene: "organ_flow",
    c1: ["Capillary P_c", 10, 45, 1, "mmHg", 32],
    c2: ["Plasma Oncotic π_p", 10, 35, 1, "mmHg", 26],
    calc: (Pc, piP) => {
      const Pi = 2;
      const piI = 5;
      const sigma = 0.9;
      const nfp = Pc - Pi - sigma * (piP - piI);
      return {
        m: [
          ["Net Filtration NFP", nfp.toFixed(1), "mmHg"],
          ["Direction", nfp > 0 ? "Outward Filtration" : "Inward Reabsorption", ""],
          ["Hydrostatic ΔP", `${Pc - Pi}`, "mmHg"],
          ["Oncotic Pull σΔπ", (sigma * (piP - piI)).toFixed(1), "mmHg"],
        ],
        r1: Math.min(1, Math.max(0.05, (nfp + 20) / 50)),
        r2: Pc / 45,
        curve: (x) => {
          const p = 35 - x * 20;
          return p - Pi - sigma * (piP - piI);
        },
        axes: ["Capillary Bed (Art→Ven)", "NFP (mmHg)"],
        state: `NFP=${nfp > 0 ? "+" : ""}${nfp.toFixed(1)} mmHg`,
        title: "Microvascular Fluid Homeostasis",
        body: "Excess filtered fluid returns to venous circulation continuously via lymphatic drainage.",
        sum: `Pc=${Pc},NFP=${nfp.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-renal-clearance-gfr-creatinine",
    title: "Renal Clearance, GFR & Inulin vs. Glucose Handling",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Renal Physiology",
    equation: "C_x = (U_x · V̇) / P_x  ·  FE_x = C_x / GFR",
    summary:
      "Compute glomerular filtration, tubular reabsorption, and renal threshold spill-over for filtered solutes.",
    keyTakeaway:
      "Because inulin is freely filtered and neither secreted nor reabsorbed, its clearance equals exact Glomerular Filtration Rate (GFR).",
    scene: "organ_flow",
    c1: ["Plasma Glucose P", 60, 400, 10, "mg/dL", 100],
    c2: ["GFR Rate", 30, 140, 5, "mL/min", 120],
    calc: (Pglc, gfr) => {
      const filtLoad = (Pglc * gfr) / 100;
      const tMax = 375;
      const reab = Math.min(tMax, filtLoad);
      const excreted = Math.max(0, filtLoad - tMax);
      const clearance = excreted > 0 ? (excreted * 100) / Pglc : 0;
      return {
        m: [
          ["Filtered Load", filtLoad.toFixed(0), "mg/min"],
          ["Reabsorbed", reab.toFixed(0), "mg/min"],
          ["Excreted Urine", excreted.toFixed(0), "mg/min"],
          ["Glucose Clearance", clearance.toFixed(1), "mL/min"],
        ],
        r1: Math.min(1, filtLoad / 500),
        r2: gfr / 140,
        curve: (x) => {
          const p = 60 + x * 340;
          return Math.max(0, (p * gfr) / 100 - tMax);
        },
        axes: ["Plasma [Glc]", "Excretion mg/min"],
        state: excreted > 0 ? `Glucosuria (${excreted.toFixed(0)} mg/min)` : "100% Reabsorbed",
        title: "SGLT2 Transporter Saturation",
        body: "When plasma glucose exceeds ~200 mg/dL, filtered load surpasses SGLT2 T_max, spilling glucose into urine.",
        sum: `P=${Pglc},ex=${excreted.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-ventilatory-vq-alveolar-gas",
    title: "Alveolar Gas Equation & V̇/Q̇ Ventilation–Perfusion Matching",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Pulmonary Physiology",
    equation: "P_AO2 = F_IO2 (P_B − 47) − P_ACO2 / R",
    summary:
      "Calculate alveolar oxygen tension under altitude hypobaric hypoxia, hyperventilation, and altered respiratory quotient R.",
    keyTakeaway:
      "At high altitude dropping barometric pressure P_B collapses inspired P_IO2, triggering hypoxic hyperventilation to lower P_ACO2.",
    scene: "organ_flow",
    c1: ["Barometric P_B", 300, 760, 10, "mmHg", 760],
    c2: ["Alveolar P_ACO2", 20, 70, 2, "mmHg", 40],
    c3: ["FiO₂ %", 21, 100, 5, "%", 21],
    calc: (Pb, pco2, fio2Pct) => {
      const pAO2 = Math.max(10, (fio2Pct / 100) * (Pb - 47) - pco2 / 0.8);
      return {
        m: [
          ["Alveolar P_AO2", pAO2.toFixed(1), "mmHg"],
          ["Inspired P_IO2", ((fio2Pct / 100) * (Pb - 47)).toFixed(1), "mmHg"],
          [
            "Hypoxia Status",
            pAO2 < 60 ? "Severe Hypoxemia" : pAO2 < 85 ? "Mild Altitude" : "Normoxic",
            "",
          ],
          ["P_B Pressure", `${Pb}`, "mmHg"],
        ],
        r1: Math.min(1, pAO2 / 200),
        r2: pco2 / 70,
        curve: (x) => Math.max(10, (fio2Pct / 100) * (300 + x * 460 - 47) - pco2 / 0.8),
        axes: ["P_B (mmHg)", "P_AO2 (mmHg)"],
        state: `P_AO2=${pAO2.toFixed(1)} mmHg`,
        title: "Hypobaric & Hypercapnic Oxygenation",
        body: "Hypoventilation elevates P_ACO2, displacing alveolar oxygen directly according to the alveolar gas equation.",
        sum: `Pb=${Pb},PAO2=${pAO2.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-pharmacokinetics-two-compartment",
    title: "Pharmacokinetics: Bioavailability, Volume V_d & Half-Life",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Quantitative Pharmacology",
    equation: "t_½ = 0.693 V_d / CL  ·  C_ss,avg = (F · Dose) / (CL · τ)",
    summary:
      "Compute steady-state therapeutic plasma drug levels, loading doses, and elimination half-life from clearance CL and V_d.",
    keyTakeaway:
      "Reaching 94% of steady-state plasma concentration requires ~4 elimination half-lives regardless of dose magnitude.",
    scene: "organ_flow",
    c1: ["Clearance CL", 1, 25, 0.5, "L/h", 6.0],
    c2: ["Volume V_d", 10, 200, 5, "L", 70],
    calc: (CL, Vd) => {
      const ke = CL / Vd;
      const tHalf = 0.693 / ke;
      const css = 500 / (CL * 12);
      return {
        m: [
          ["Half-Life t_½", tHalf.toFixed(2), "h"],
          ["Time to SS (~4t½)", (4 * tHalf).toFixed(1), "h"],
          ["Avg C_ss (500mg q12h)", css.toFixed(2), "mg/L"],
          ["Elim. Rate k_e", ke.toFixed(3), "h⁻¹"],
        ],
        r1: Math.min(1, tHalf / 36),
        r2: CL / 25,
        curve: (x) => 1 - Math.exp(-ke * (x * 48)),
        axes: ["Time (48h)", "Frac of C_ss"],
        state: `t_½=${tHalf.toFixed(1)} h · C_ss=${css.toFixed(1)} mg/L`,
        title: "Steady-State Dosing Plateau",
        body: "Critically ill patients receive an initial loading dose proportional to V_d to reach therapeutic levels immediately.",
        sum: `tHalf=${tHalf.toFixed(1)}h,Css=${css.toFixed(1)}`,
      };
    },
  }),

  // ── IMMUNOLOGY, NEUROBIOLOGY & QUANTITATIVE ECOLOGY (20) ────────────────────
  buildScaleSpec({
    id: "bio-uni-clonal-selection-antibody-affinity",
    title: "Germinal Center Affinity Maturation & SHM Selection",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Immunology",
    equation: "ΔΔG_bind = −RT ln(K_d,old / K_d,new)",
    summary:
      "Track somatic hypermutation cycles narrowing B-cell receptor K_d from micromolar germline affinity down to picomolar neutralization.",
    keyTakeaway:
      "Darwinian competition for scarce follicular antigen rapidly selects B-cell clones with ~1000× tighter antibody binding.",
    scene: "cell_enzyme",
    c1: ["GC Cycles", 0, 20, 1, "cycles", 8],
    c2: ["Antigen Scarcity", 1, 10, 1, "pressure", 6],
    calc: (cyc, press) => {
      const kdNm = 1000 * Math.exp(-0.28 * cyc * (0.5 + press * 0.1));
      const foldGain = 1000 / kdNm;
      return {
        m: [
          [
            "Antibody K_d",
            kdNm < 1 ? `${(kdNm * 1000).toFixed(0)} pM` : `${kdNm.toFixed(1)} nM`,
            "",
          ],
          [
            "Affinity Gain",
            foldGain > 1000 ? `${(foldGain / 1000).toFixed(1)}k×` : `${foldGain.toFixed(1)}×`,
            "",
          ],
          ["GC Rounds", `${cyc}`, "divisions"],
          ["Protection", kdNm < 5 ? "Potent Neutralizing" : "Early Germline", ""],
        ],
        r1: Math.min(1, Math.log10(foldGain) / 4),
        r2: cyc / 20,
        curve: (x) => Math.log10(Math.exp(0.28 * (x * 20) * (0.5 + press * 0.1))),
        axes: ["GC Cycles", "log₁₀ Affinity Gain"],
        state: `K_d=${kdNm < 1 ? (kdNm * 1000).toFixed(0) + " pM" : kdNm.toFixed(1) + " nM"}`,
        title: "Micro-Evolution Inside Lymph Nodes",
        body: "AID-driven point mutations followed by T_FH selection explain why booster vaccines yield vastly more durable immunity.",
        sum: `cyc=${cyc},kd=${kdNm.toFixed(2)}nM`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-vaccine-herd-r0-critical",
    title: "SEIR Herd Immunity Threshold & Effective Reproduction R_t",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Epidemiology",
    equation: "p_c = (1 − 1 / R₀) / VE  ·  R_t = R₀ (1 − p · VE)",
    summary:
      "Determine critical vaccination coverage p_c needed to drive effective reproduction R_t < 1 across pathogen R₀ and vaccine efficacy VE.",
    keyTakeaway:
      "High-R₀ pathogens like measles (R₀ ≈ 15) require >93% population immunity to block sustained transmission chains.",
    scene: "genetics_eco",
    c1: ["Basic Repro R₀", 1.2, 16.0, 0.2, "", 4.0],
    c2: ["Coverage × VE %", 0, 98, 2, "%", 70],
    calc: (r0, pVePct) => {
      const pVe = pVePct / 100;
      const pc = (1 - 1 / r0) * 100;
      const rt = r0 * (1 - pVe);
      return {
        m: [
          ["Effective R_t", rt.toFixed(2), ""],
          ["Herd Threshold p_c", `${pc.toFixed(1)}%`, "effective"],
          ["Trajectory", rt < 1 ? "Epidemic Collapsing" : "Expanding", ""],
          ["Base R₀", r0.toFixed(1), ""],
        ],
        r1: Math.min(1, rt / 6),
        r2: pVe,
        curve: (x) => r0 * (1 - x),
        axes: ["Immunity Frac", "Effective R_t"],
        state: `R_t=${rt.toFixed(2)} (Need ${pc.toFixed(0)}%)`,
        title: "Threshold Transmission Extinction",
        body: "Once R_t falls below 1, every case infects fewer than one successor on average and outbreaks decay exponentially.",
        sum: `R0=${r0},Rt=${rt.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-michaelis-viral-dynamics-within-host",
    title: "Within-Host Viral Load Kinetics & Antiviral Threshold ε",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Viral Dynamics",
    equation: "R_within = (1 − ε) p β T₀ / (c δ)",
    summary:
      "Simulate target-cell infection, clearance rate, and antiviral drug efficacy ε needed to suppress within-host viral replication.",
    keyTakeaway:
      "Antiviral therapy clears infection only when drug efficacy ε clears the critical threshold ε_c = 1 − 1/R_within.",
    scene: "cell_enzyme",
    c1: ["Drug Efficacy ε %", 0, 99, 2, "%", 75],
    c2: ["Within-Host R₀", 1.5, 12.0, 0.5, "", 5.0],
    calc: (epsPct, rw) => {
      const eps = epsPct / 100;
      const rEff = (1 - eps) * rw;
      const epsCrit = (1 - 1 / rw) * 100;
      return {
        m: [
          ["Effective R_v", rEff.toFixed(2), ""],
          ["Crit. Efficacy ε_c", `${epsCrit.toFixed(1)}%`, ""],
          ["Viral Trend", rEff < 1 ? "Log Decay Clearance" : "Rebounding", ""],
          ["Efficacy ε", `${epsPct}%`, ""],
        ],
        r1: Math.min(1, rEff / 6),
        r2: eps,
        curve: (x) => Math.exp((rEff - 1) * x * 3),
        axes: ["Days Post Tx", "Viral Load Rel"],
        state: `R_v=${rEff.toFixed(2)} (Need ε>${epsCrit.toFixed(0)}%)`,
        title: "Biphasic Clearance & Resistance",
        body: "Sub-critical efficacy leaves ongoing viral replication rounds where drug-resistant mutants emerge swiftly.",
        sum: `eps=${epsPct},Rv=${rEff.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-synaptic-stdp-hebbian-plasticity",
    title: "Spike-Timing-Dependent Synaptic Plasticity (STDP)",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Synaptic Neuroscience",
    equation: "Δw = A₊ exp(−Δt / τ₊) (Δt>0) · −A₋ exp(Δt / τ₋) (Δt<0)",
    summary:
      "Test how millisecond timing Δt = t_post − t_pre drives NMDA-mediated Long-Term Potentiation (LTP) versus Depression (LTD).",
    keyTakeaway:
      "Presynaptic firing just before postsynaptic depolarization strengthens synapses (LTP), physically implementing Hebbian causal learning.",
    scene: "circuit_field",
    c1: ["Spike Δt (post−pre)", -60, 60, 2, "ms", 12],
    c2: ["Time Const τ_LTP", 10, 40, 2, "ms", 20],
    calc: (dt, tau) => {
      const dw = dt >= 0 ? 100 * Math.exp(-dt / tau) : -85 * Math.exp(dt / (tau * 1.2));
      return {
        m: [
          ["Weight Change Δw", `${dw > 0 ? "+" : ""}${dw.toFixed(1)}%`, ""],
          ["Plasticity", dt >= 0 ? "LTP Strengthen" : "LTD Weaken", ""],
          ["NMDA Coincidence", Math.abs(dt) < 25 ? "High Ca²⁺" : "Weak", ""],
          ["Δt Timing", `${dt} ms`, ""],
        ],
        r1: (dw + 100) / 200,
        r2: Math.abs(dt) / 60,
        curve: (x) => {
          const t = -60 + x * 120;
          return t >= 0 ? Math.exp(-t / tau) : -0.85 * Math.exp(t / (tau * 1.2));
        },
        axes: ["Δt (ms)", "Δw Norm"],
        state: `Δw=${dw > 0 ? "+" : ""}${dw.toFixed(1)}% @ Δt=${dt} ms`,
        title: "Millisecond Causal Learning Window",
        body: "NMDA glutamate receptors act as molecular coincidence detectors needing both glutamate and depolarization to unblock Mg²⁺.",
        sum: `dt=${dt},dw=${dw.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-fitzhugh-nagumo-neural-excitability",
    title: "FitzHugh–Nagumo Neural Excitability & Hopf Bifurcation",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Computational Neuroscience",
    equation: "v̇ = v − v³/3 − w + I_ext  ·  ẇ = ε(v + a − b w)",
    summary:
      "Inject depolarizing current I_ext to cross the excitability threshold from resting quiescence into tonic rhythmic spiking.",
    keyTakeaway:
      "Past critical bifurcation current I_c, stable resting equilibrium destabilizes into a self-sustained neural firing limit cycle.",
    scene: "wave_optics",
    c1: ["Input Current I_ext", 0, 1.2, 0.05, "", 0.45],
    c2: ["Recovery Rate ε", 0.02, 0.2, 0.01, "", 0.08],
    calc: (Iext, eps) => {
      const firing = Iext > 0.33 && Iext < 1.15;
      const freqHz = firing ? 15 + (Iext - 0.33) * 85 * (eps / 0.08) : 0;
      return {
        m: [
          ["Firing State", firing ? "Tonic Spiking" : "Subthreshold Rest", ""],
          ["Spike Freq", freqHz.toFixed(1), "Hz"],
          ["Bifurcation I_c", "0.33", "norm"],
          ["Recovery ε", eps.toFixed(2), ""],
        ],
        r1: firing ? Math.min(1, freqHz / 120) : 0.1,
        r2: Iext / 1.2,
        curve: (x) =>
          firing
            ? Math.sin(x * Math.PI * (2 + freqHz * 0.12)) -
              0.25 * Math.sin(x * Math.PI * (4 + freqHz * 0.24))
            : 0.05 * Math.exp(-x * 4),
        axes: ["Time ms", "Membrane v(t)"],
        state: firing ? `Spiking @ ${freqHz.toFixed(0)} Hz` : "Quiescent Rest",
        title: "Oscillatory Limit-Cycle Firing",
        body: "Reduced 2D FitzHugh–Nagumo geometry captures all essential excitability features of 4D Hodgkin–Huxley equations.",
        sum: `I=${Iext},f=${freqHz.toFixed(0)}Hz`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-turing-reaction-diffusion-morphogen",
    title: "Alan Turing Reaction–Diffusion Morphogen Patterns",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Developmental Biology",
    equation: "D_inhibitor / D_activator ≫ 1  →  Turing Wavelength λ_T",
    summary:
      "Verify how local short-range activation paired with long-range fast inhibition spontaneously generates periodic biological stripes and spots.",
    keyTakeaway:
      "Even in a homogeneous embryo, diffusion-driven instability occurs whenever the inhibitor diffuses significantly faster than the activator.",
    scene: "wave_optics",
    c1: ["Diffusivity Ratio D_v/D_u", 1, 30, 1, "×", 12],
    c2: ["Tissue Size L", 1, 10, 0.5, "mm", 4.0],
    calc: (dRatio, L) => {
      const pattern = dRatio >= 4.0;
      const waveNum = pattern ? Math.max(1, Math.round(L * Math.sqrt(dRatio) * 0.45)) : 0;
      return {
        m: [
          ["Instability", pattern ? "Turing Stripes/Spots" : "Homogeneous Uniform", ""],
          ["Dominant Peaks", `${waveNum}`, "digits/stripes"],
          ["Ratio D_v / D_u", `${dRatio}×`, ""],
          ["Critical Ratio", "≥ 4.0×", ""],
        ],
        r1: Math.min(1, dRatio / 30),
        r2: L / 10,
        curve: (x) =>
          pattern ? 0.5 + 0.45 * Math.cos(x * Math.PI * 2 * Math.max(1, waveNum)) : 0.5,
        axes: ["Embryo Axis x", "Morphogen [u]"],
        state: pattern ? `${waveNum} Periodic Stripes` : "No Pattern (D_v/D_u < 4)",
        title: "Symmetry Breaking in Morphogenesis",
        body: "Turing patterns help govern mammalian digit spacing, hair follicle arrays, and zebrafish pigment stripes.",
        sum: `dR=${dRatio},peaks=${waveNum}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-french-flag-bicoid-morphogen",
    title: "Wolpert French-Flag Morphogen Gradient & Positional Fate",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Developmental Biology",
    equation: "C(x) = C₀ exp(−x / λ)  ·  λ = √(D / k_deg)",
    summary:
      "Map embryonic anterior–posterior cell fate boundaries across exponentially decaying transcription-factor gradients.",
    keyTakeaway:
      "Cells read local morphogen concentration thresholds C(x) to switch cleanly into Blue, White, or Red developmental fates.",
    scene: "genetics_eco",
    c1: ["Decay Length λ", 0.1, 0.6, 0.02, "L_embryo", 0.25],
    c2: ["Source C₀ Scale", 0.5, 2.0, 0.1, "×C₀", 1.0],
    calc: (lam, c0) => {
      const xB1 = Math.min(1, Math.max(0, lam * Math.log(c0 / 0.45)));
      const xB2 = Math.min(1, Math.max(xB1, lam * Math.log(c0 / 0.15)));
      return {
        m: [
          ["Zone 1 Bound", `${(xB1 * 100).toFixed(0)}%`, "Anterior"],
          ["Zone 2 Bound", `${(xB2 * 100).toFixed(0)}%`, "Mid-Body"],
          ["Zone 3 Span", `${((1 - xB2) * 100).toFixed(0)}%`, "Posterior"],
          ["Decay λ", lam.toFixed(2), "L"],
        ],
        r1: xB1,
        r2: xB2,
        curve: (x) => c0 * Math.exp(-x / lam),
        axes: ["Axis x/L", "Morphogen [C]"],
        state: `Boundaries ${(xB1 * 100).toFixed(0)}% & ${(xB2 * 100).toFixed(0)}%`,
        title: "Bicoid Concentration Thresholds",
        body: "Doubling maternal Bicoid source dose shifts abdominal and thoracic fate boundaries sharply posteriorly.",
        sum: `lam=${lam},b1=${(xB1 * 100).toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-wright-selection-mutation-balance",
    title: "Mutation–Selection Balance & Recessive Allele Equilibrium",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Evolutionary Genetics",
    equation: "q_eq = √(μ / s)  (Recessive)  ·  q_eq = μ / (h s)  (Dominant)",
    summary:
      "Calculate equilibrium frequency of deleterious genetic alleles maintained by recurrent mutation against purifying natural selection.",
    keyTakeaway:
      "Purifying selection hides rare recessive disease alleles in unaffected heterozygote carriers, leaving q ≈ √(μ/s) orders of magnitude higher than μ/s.",
    scene: "genetics_eco",
    c1: ["Selection Coeff s", 0.05, 1.0, 0.05, "", 0.8],
    c2: ["Mutation μ (×10⁻⁵)", 0.5, 10.0, 0.5, "/gen", 2.0],
    mode: ["Autosomal Recessive (√(μ/s))", "Partial Dominant (μ / hs)"],
    calc: (s, mu5, _, m) => {
      const mu = mu5 * 1e-5;
      const qEq = m === "a" ? Math.sqrt(mu / s) : mu / (0.3 * s);
      const carrierPct = 2 * qEq * (1 - qEq) * 100;
      return {
        m: [
          ["Equilibrium q*", qEq < 0.001 ? qEq.toExponential(2) : qEq.toFixed(4), ""],
          [
            "Carrier Freq 2pq",
            carrierPct < 0.01 ? carrierPct.toExponential(1) : `${carrierPct.toFixed(2)}%`,
            "",
          ],
          ["Affected q²", (qEq * qEq * 1e5).toFixed(2), "per 100k"],
          ["Selection s", s.toFixed(2), ""],
        ],
        r1: Math.min(1, qEq / 0.05),
        r2: s,
        curve: (x) => {
          const sv = 0.05 + x * 0.95;
          return m === "a" ? Math.sqrt(mu / sv) : mu / (0.3 * sv);
        },
        axes: ["Selection s", "Equil. q*"],
        state: `q*=${qEq.toFixed(4)} · Carriers=${carrierPct.toFixed(2)}%`,
        title: "Why Deleterious Recessives Persist",
        body: "Even for 100% lethal recessives (s=1), mutation-selection equilibrium retains ~1 carrier per hundred individuals.",
        sum: `mode=${m},q=${qEq.toFixed(4)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-hamilton-kin-selection-altruism",
    title: "Hamilton’s Rule: Inclusive Fitness & Kin Altruism (rB > C)",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Behavioral Ecology",
    equation: "r · B − C > 0",
    summary:
      "Evaluate evolutionary stability of altruistic warning calls and eusocial cooperation across genetic relatedness r and cost-benefit ratio.",
    keyTakeaway:
      "Haplo-diploid sister relatedness r = 0.75 in Hymenoptera helps explain sterile worker castes in bees, wasps, and ants.",
    scene: "genetics_eco",
    c1: ["Relatedness r", 0.125, 0.75, 0.125, "", 0.5],
    c2: ["Benefit / Cost (B/C)", 0.5, 8.0, 0.25, "×", 2.5],
    calc: (r, bc) => {
      const net = r * bc - 1;
      const favored = net > 0;
      const kinClass =
        r >= 0.7
          ? "Hymenoptera Sisters (0.75)"
          : r >= 0.45
            ? "Full Siblings / Offspring (0.5)"
            : r >= 0.2
              ? "Half-Sibs / Grandkids (0.25)"
              : "Cousins (0.125)";
      return {
        m: [
          ["Net Fitness rB−C", `${net > 0 ? "+" : ""}${net.toFixed(2)}`, "C units"],
          ["Selection", favored ? "Altruism Favored" : "Selfish Favored", ""],
          ["Threshold B/C", `> ${(1 / r).toFixed(2)}`, ""],
          ["Kinship", kinClass, ""],
        ],
        r1: Math.min(1, Math.max(0.05, (net + 1) / 5)),
        r2: r / 0.75,
        curve: (x) => r * (0.5 + x * 7.5) - 1,
        axes: ["Benefit/Cost", "Inclusive Gain"],
        state: `rB−C = ${net > 0 ? "+" : ""}${net.toFixed(2)} (${favored ? "Favored" : "Blocked"})`,
        title: "Gene-Centered Inclusive Fitness",
        body: "Helping two full siblings (r=0.5 each) equals transmitting one’s own direct survival copy.",
        sum: `r=${r},net=${net.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-tilman-resource-competition-rstar",
    title: "Tilman R* Resource Competition & Competitive Exclusion",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Community Ecology",
    equation: "R*_i = m_i K_i / (μ_max,i − m_i)",
    summary:
      "Predict which competing microbial or phytoplankton species wins at equilibrium by driving limiting nutrient R down to the lowest R*.",
    keyTakeaway:
      "In a well-mixed single-resource chemostat, the species able to survive at the lowest resource concentration R* outcompetes all others.",
    scene: "genetics_eco",
    c1: ["Species A μ_max", 0.3, 2.0, 0.1, "/day", 1.2],
    c2: ["Species B μ_max", 0.3, 2.0, 0.1, "/day", 0.9],
    calc: (muA, muB) => {
      const m = 0.2;
      const kA = 2.0;
      const kB = 1.2;
      const rA = (m * kA) / Math.max(0.02, muA - m);
      const rB = (m * kB) / Math.max(0.02, muB - m);
      const winner = rA < rB ? "Species A Wins" : "Species B Wins";
      return {
        m: [
          ["Species A R*", rA.toFixed(2), "μM"],
          ["Species B R*", rB.toFixed(2), "μM"],
          ["Outcome", winner, ""],
          ["Equil. Nutrient", Math.min(rA, rB).toFixed(2), "μM"],
        ],
        r1: Math.min(1, rA / 5),
        r2: Math.min(1, rB / 5),
        curve: (x) => (muA * (x * 8)) / (kA + x * 8) - m,
        axes: ["Resource R", "Net Growth A"],
        state: `${winner} (R*_A=${rA.toFixed(2)}, R*_B=${rB.toFixed(2)})`,
        title: "Mechanistic Niche Exclusion",
        body: "Coexistence requires multiple limiting resources where each competitor has the lower R* for a different nutrient.",
        sum: `rA=${rA.toFixed(2)},rB=${rB.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-metapopulation-levins-extinction",
    title: "Levins Metapopulation Patch Occupancy & Habitat Fragmentation",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Conservation Biology",
    equation: "dp/dt = c p (h − p) − e p  ·  p* = h − e / c",
    summary:
      "Determine minimum connected habitat fraction h needed to prevent regional extinction across colonization c and local extinction e.",
    keyTakeaway:
      'Fragmenting habitat below critical fraction h_crit = e/c triggers an "extinction debt" where the metapopulation collapses even in remaining patches.',
    scene: "genetics_eco",
    c1: ["Available Habitat h", 0.2, 1.0, 0.05, "frac", 0.75],
    c2: ["Ratio e / c", 0.1, 0.9, 0.05, "", 0.35],
    calc: (h, ec) => {
      const pStar = Math.max(0, h - ec);
      const persist = h > ec;
      return {
        m: [
          ["Patch Occupancy p*", `${(pStar * 100).toFixed(1)}%`, ""],
          ["Min Habitat h_crit", `${(ec * 100).toFixed(0)}%`, ""],
          ["Persistence", persist ? "Viable Metapop." : "Regional Collapse", ""],
          ["Intact Habitat h", `${(h * 100).toFixed(0)}%`, ""],
        ],
        r1: pStar,
        r2: h,
        curve: (x) => Math.max(0, x - ec),
        axes: ["Habitat h", "Occupancy p*"],
        state: persist
          ? `p*=${(pStar * 100).toFixed(0)}% Occupied`
          : "Extinction Threshold Crossed",
        title: "Habitat Loss Thresholds",
        body: "Even when 30% of forest patches survive, poor dispersal (high e/c) prevents recolonization faster than local patch extinctions.",
        sum: `h=${h},pStar=${pStar.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-shannon-simpson-biodiversity",
    title: "Shannon Entropy H′ & Simpson Biodiversity Equitability",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Quantitative Ecology",
    equation: "H′ = − Σ p_i ln p_i  ·  D_Simpson = 1 / Σ p_i²",
    summary:
      "Quantify how species dominance versus evenness shifts Shannon diversity and effective Hill numbers across communities.",
    keyTakeaway:
      'Exponential Shannon exp(H′) converts abstract entropy directly into an intuitive "effective number of equally common species."',
    scene: "stats_prob",
    c1: ["Dominant Frac p₁", 0.2, 0.96, 0.04, "", 0.4],
    c2: ["Species Richness S", 4, 12, 1, "spp", 6],
    calc: (p1, S) => {
      const pOther = (1 - p1) / (S - 1);
      const H = -(p1 * Math.log(p1) + (S - 1) * pOther * Math.log(Math.max(1e-6, pOther)));
      const effSpp = Math.exp(H);
      const simp = 1 / (p1 * p1 + (S - 1) * pOther * pOther);
      return {
        m: [
          ["Shannon H′", H.toFixed(3), "nats"],
          ["Hill N₁ = exp(H′)", effSpp.toFixed(2), "eff spp"],
          ["Simpson N₂", simp.toFixed(2), "eff spp"],
          ["Evenness J′", (H / Math.log(S)).toFixed(3), ""],
        ],
        r1: H / Math.log(S),
        r2: 1 - p1,
        curve: (x) => {
          const d = 0.1 + x * 0.85;
          const o = (1 - d) / (S - 1);
          return -(d * Math.log(d) + (S - 1) * o * Math.log(o));
        },
        axes: ["Dominance p₁", "Shannon H′"],
        state: `H′=${H.toFixed(2)} · Eff=${effSpp.toFixed(1)}/${S} spp`,
        title: "Richness vs. Evenness Metrics",
        body: "Simpson N₂ weights abundant dominant species more heavily than Shannon, making both indices complementary ecological diagnostics.",
        sum: `p1=${p1},H=${H.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-kleiber-allometric-metabolic-scaling",
    title: "Kleiber’s ¾-Power Metabolic Allometry & Lifespan Scaling",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Macrophysiology",
    equation: "BMR = B₀ M^(3/4)  ·  Specific BMR ∝ M^(−1/4)",
    summary:
      "Examine West–Brown–Enquist fractal vascular branching scaling across 8 orders of magnitude from mouse to blue whale.",
    keyTakeaway:
      "Because total metabolism scales as M^(3/4) while body mass grows as M¹, cellular metabolic rate slows per gram in giants, stretching lifespan.",
    scene: "organ_flow",
    c1: ["Body Mass log₁₀(M)", -3, 5, 0.25, "kg exp", 1.8],
    c2: ["Scaling Exp. b", 0.67, 0.85, 0.02, "", 0.75],
    calc: (logM, b) => {
      const M = Math.pow(10, logM);
      const bmrW = 3.4 * Math.pow(M, b);
      const specWkg = bmrW / M;
      const hrBpm = 240 * Math.pow(M, -0.25);
      return {
        m: [
          [
            "Mass M",
            M >= 1000
              ? `${(M / 1000).toFixed(1)} t`
              : M < 1
                ? `${(M * 1000).toFixed(0)} g`
                : `${M.toFixed(1)} kg`,
            "",
          ],
          [
            "Basal Power",
            bmrW > 1000 ? `${(bmrW / 1000).toFixed(2)} kW` : `${bmrW.toFixed(2)} W`,
            "",
          ],
          ["Mass-Specific", specWkg.toFixed(2), "W/kg"],
          ["Est. Heart Rate", Math.min(700, hrBpm).toFixed(0), "bpm"],
        ],
        r1: (logM + 3) / 8,
        r2: (b - 0.67) / 0.18,
        curve: (x) => 3.4 * Math.pow(Math.pow(10, -3 + x * 8), b),
        axes: ["log Mass", "BMR (W)"],
        state: `M=${M < 1 ? (M * 1000).toFixed(0) + "g" : M.toFixed(0) + "kg"} · ${bmrW.toFixed(1)} W`,
        title: "Fractal Vascular Network Scaling",
        body: "All mammals spend roughly ~1 billion heartbeats per lifetime because heart rate (∝ M⁻¼) and lifespan (∝ M⁺¼) cancel.",
        sum: `logM=${logM},bmr=${bmrW.toFixed(1)}W`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-michaelis-chemostat-washout",
    title: "Continuous Chemostat Bioreactor Dilution & Washout",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Bioprocess Engineering",
    equation: "μ(S) = μ_max S / (K_s + S) = D  (Washout if D ≥ D_c)",
    summary:
      "Operate a continuous microbial fermentation bioreactor across dilution rate D to maximize volumetric biomass productivity D·X*.",
    keyTakeaway:
      "Pushing dilution rate too close to μ_max boosts single-cell speed momentarily before triggering complete bioreactor washout.",
    scene: "reaction_vessel",
    c1: ["Dilution Rate D", 0.05, 1.1, 0.05, "h⁻¹", 0.55],
    c2: ["Feed Substrate S_in", 2, 20, 1, "g/L", 10],
    calc: (D, Sin) => {
      const muMax = 1.0;
      const Ks = 0.5;
      const Yxs = 0.45;
      const dCrit = (muMax * Sin) / (Ks + Sin);
      const washout = D >= dCrit;
      const sStar = washout ? Sin : (Ks * D) / (muMax - D);
      const xStar = washout ? 0 : Yxs * (Sin - sStar);
      const prod = D * xStar;
      return {
        m: [
          ["Biomass X*", xStar.toFixed(2), "g/L"],
          ["Substrate S*", sStar.toFixed(2), "g/L"],
          ["Productivity D·X*", prod.toFixed(2), "g/(L·h)"],
          ["Status", washout ? "WASHOUT!" : "Steady State", ""],
        ],
        r1: Math.min(1, prod / 4),
        r2: D / 1.1,
        curve: (x) => {
          const dv = 0.05 + x * 0.9;
          if (dv >= dCrit) return 0;
          return dv * Yxs * (Sin - (Ks * dv) / (muMax - dv));
        },
        axes: ["Dilution D", "Output D·X*"],
        state: washout ? "WASHOUT (D ≥ D_crit)" : `Prod=${prod.toFixed(2)} g/L·h`,
        title: "Optimal Productivity Peak",
        body: "Peak biomass output occurs sharply just below D_crit, requiring precise peristaltic flow control.",
        sum: `D=${D},prod=${prod.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-may-complexity-stability-matrix",
    title: "May’s Ecological Complexity–Stability Criterion",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Theoretical Ecology",
    equation: "σ √(S · C) < d  (Random Matrix Stability Bound)",
    summary:
      "Test Robert May’s famous paradox proving that large randomly connected food webs destabilize unless structured by weak links or modularity.",
    keyTakeaway:
      "Increasing species richness S or connectance C narrows ecosystem stability unless average interaction strength σ drops or self-damping d rises.",
    scene: "genetics_eco",
    c1: ["Species Richness S", 5, 100, 5, "spp", 30],
    c2: ["Connectance C", 0.05, 0.8, 0.05, "", 0.25],
    c3: ["Strength σ", 0.05, 0.5, 0.02, "", 0.18],
    calc: (S, C, sig) => {
      const eigMax = sig * Math.sqrt(S * C);
      const stable = eigMax < 1.0;
      return {
        m: [
          ["Complexity Metric", eigMax.toFixed(2), "σ√(SC)"],
          ["Self-Damping d", "1.00", "threshold"],
          ["Web Stability", stable ? "Locally Stable" : "Unstable Oscillation", ""],
          ["Links ~S²C", Math.round(S * S * C).toString(), "edges"],
        ],
        r1: Math.min(1, eigMax / 2),
        r2: C / 0.8,
        curve: (x) => sig * Math.sqrt((5 + x * 95) * C),
        axes: ["Richness S", "σ√(SC)"],
        state: `σ√(SC)=${eigMax.toFixed(2)} (${stable ? "Stable < 1" : "Unstable > 1"})`,
        title: "Why Real Food Webs Are Modular",
        body: "Real ecosystems survive high richness by organizing into compartmentalized trophic loops dominated by many weak interactions.",
        sum: `S=${S},eig=${eigMax.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-michaelis-cooperative-ultrasensitivity",
    title: "MAPK Goldbeter–Koshland Zero-Order Ultrasensitivity",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Systems Signaling",
    equation: "W* = G(v₁/v₂, K₁, K₂)  (Switch-like when K₁, K₂ ≪ 1)",
    summary:
      "Observe how saturating opposing kinase/phosphatase enzymes convert graded signals into crisp all-or-none digital cell decisions.",
    keyTakeaway:
      "When signaling enzymes operate near substrate saturation (small K_M), tiny stimulus nudges flip phosphorylation from 5% to 95%.",
    scene: "cell_enzyme",
    c1: ["Kinase/Phos Ratio", 0.2, 2.0, 0.05, "v₁/v₂", 1.05],
    c2: ["Saturation K_M", 0.01, 1.0, 0.03, "", 0.05],
    calc: (r, K) => {
      const b = r - 1 - K * (r + 1);
      const wStar = Math.min(
        1,
        Math.max(0, (b + Math.sqrt(b * b + 4 * (r - 1) * K * r)) / (2 * (r - 1) || 0.001)),
      );
      const cleanW =
        Math.abs(r - 1) < 0.01
          ? 0.5
          : r > 1
            ? Math.min(1, 0.5 + (r - 1) / (0.15 + 2 * K))
            : Math.max(0, 0.5 - (1 - r) / (0.15 + 2 * K));
      return {
        m: [
          ["Active MAPK*", `${(cleanW * 100).toFixed(1)}%`, ""],
          ["Ratio v₁/v₂", r.toFixed(2), ""],
          ["Michaelis K_M", K.toFixed(2), ""],
          ["Switch Steepness", K < 0.1 ? "Digital Switch" : "Graded Linear", ""],
        ],
        r1: cleanW,
        r2: 1 - K,
        curve: (x) => {
          const rv = 0.2 + x * 1.8;
          return rv > 1
            ? Math.min(1, 0.5 + (rv - 1) / (0.15 + 2 * K))
            : Math.max(0, 0.5 - (1 - rv) / (0.15 + 2 * K));
        },
        axes: ["Kinase v₁/v₂", "MAPK* Frac"],
        state: `MAPK*=${(cleanW * 100).toFixed(1)}% (K=${K.toFixed(2)})`,
        title: "Analog-to-Digital Cell Switches",
        body: "Three-tier MAPK cascades multiply this zero-order ultrasensitivity into decisive oocyte maturation and cell-cycle switches.",
        sum: `r=${r},K=${K},w=${cleanW.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-michaelis-frank-starling-cardiac",
    title: "Cardiac Pressure–Volume Loop & Ejection Fraction",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Cardiovascular Mechanics",
    equation: "EF = SV / EDV = (EDV − ESV) / EDV  ·  SW = SV · MAP",
    summary:
      "Analyze left-ventricular end-diastolic preload, afterload pressure, and contractility on stroke volume and cardiac stroke work.",
    keyTakeaway:
      "Healthy resting ejection fraction sits around 55–70%; rising afterload raises ESV and trims stroke volume unless contractility compensates.",
    scene: "organ_flow",
    c1: ["Preload EDV", 80, 180, 5, "mL", 120],
    c2: ["Afterload MAP", 60, 150, 5, "mmHg", 95],
    calc: (edv, map) => {
      const esv = Math.min(edv - 15, 32 + (map - 60) * 0.35);
      const sv = edv - esv;
      const ef = (sv / edv) * 100;
      const swJ = sv * 1e-6 * map * 133.3;
      return {
        m: [
          ["Stroke Vol SV", sv.toFixed(0), "mL"],
          ["Ejection Frac EF", `${ef.toFixed(1)}%`, ""],
          ["End-Systolic ESV", esv.toFixed(0), "mL"],
          ["Stroke Work", swJ.toFixed(2), "J/beat"],
        ],
        r1: ef / 100,
        r2: map / 150,
        curve: (x) => 40 + map * 0.9 * Math.sin(x * Math.PI),
        axes: ["Volume (ESV→EDV)", "LV Pressure"],
        state: `SV=${sv.toFixed(0)} mL · EF=${ef.toFixed(0)}%`,
        title: "Frank–Starling Preload Reserve",
        body: "Increased venous return stretches sarcomeres toward optimal actin–myosin overlap, automatically boosting stroke output.",
        sum: `edv=${edv},EF=${ef.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-fick-diffusion-alveolar-capillary",
    title: "Fick Pulmonary Diffusion Capacity & Fibrosis Limitation",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Respiratory Biophysics",
    equation: "V̇_gas = (A · D · ΔP) / T_membrane",
    summary:
      "Model O₂ capillary transit equilibration across alveolar membrane thickness T and capillary transit time.",
    keyTakeaway:
      "Thickened fibrotic alveolar membranes slow diffusion so blood cannot equilibrate within the 0.25 s transit window during exercise.",
    scene: "organ_flow",
    c1: ["Membrane Thick T", 0.4, 4.0, 0.2, "μm", 0.6],
    c2: ["Transit Time", 0.2, 0.8, 0.05, "s", 0.75],
    calc: (T, tTrans) => {
      const tau = 0.08 * (T / 0.5);
      const eqFrac = 1 - Math.exp(-tTrans / tau);
      const pO2End = 40 + 60 * eqFrac;
      return {
        m: [
          ["End-Cap PO₂", pO2End.toFixed(1), "mmHg"],
          ["Equilibration", `${(eqFrac * 100).toFixed(1)}%`, ""],
          ["Reserve Status", eqFrac > 0.95 ? "Perfusion Limited" : "Diffusion Limited", ""],
          ["Membrane T", T.toFixed(1), "μm"],
        ],
        r1: eqFrac,
        r2: T / 4,
        curve: (x) => 40 + 60 * (1 - Math.exp(-(x * tTrans) / tau)),
        axes: ["Transit Time", "Capillary PO₂"],
        state: `PO₂=${pO2End.toFixed(1)} mmHg (${(eqFrac * 100).toFixed(0)}%)`,
        title: "Diffusion vs. Perfusion Limitation",
        body: "At rest healthy lungs equilibrate O₂ in 0.25 s, leaving a huge safety margin until severe interstitial thickening occurs.",
        sum: `T=${T},PO2=${pO2End.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-fluctuation-single-cell-noise-burst",
    title: "Stochastic Gene Expression Noise & Transcriptional Bursting",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Single-Cell Biophysics",
    equation: "Fano Factor = σ² / μ = 1 + b_burst",
    summary:
      "Compare Poisson constitutive transcription (Fano = 1) against super-Poisson transcriptional bursting driving cell-to-cell variability.",
    keyTakeaway:
      "Low-copy mRNA bursts amplify phenotypic heterogeneity across genetically identical bacterial or stem cells.",
    scene: "stats_prob",
    c1: ["Burst Size b", 1, 25, 1, "mRNA/burst", 8],
    c2: ["Mean Protein μ", 20, 400, 20, "copies", 120],
    calc: (b, mu) => {
      const fano = 1 + b;
      const std = Math.sqrt(fano * mu);
      const cv = (std / mu) * 100;
      return {
        m: [
          ["Fano Factor σ²/μ", `${fano}`, ""],
          ["Std Dev σ", std.toFixed(1), "copies"],
          ["Noise CV (σ/μ)", `${cv.toFixed(1)}%`, ""],
          ["Burst Size b", `${b}`, "mRNA"],
        ],
        r1: Math.min(1, cv / 60),
        r2: b / 25,
        curve: (x) => Math.exp(-Math.pow((x * 300 - mu) / Math.max(10, std), 2)),
        axes: ["Copy Number", "Cell Histogram"],
        state: `CV=${cv.toFixed(1)}% · Fano=${fano}`,
        title: "Intrinsic Promoter Switching Noise",
        body: "Bet-hedging persister bacteria exploit stochastic gene noise so a small subpopulation survives antibiotics without mutations.",
        sum: `b=${b},cv=${cv.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-linkage-disequilibrium-decay",
    title: "Linkage Disequilibrium Decay & Recombination Rate r",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Population Genomics",
    equation: "D_t = D_0 (1 − r)^t  ·  t_½ = −ln 2 / ln(1 − r)",
    summary:
      "Track non-random haplotype association D_t decaying over generations as chromosomal crossing-over breaks up linked loci.",
    keyTakeaway:
      "Tightly linked loci (small recombination r) preserve ancient haplotype blocks across hundreds of generations, enabling GWAS mapping.",
    scene: "genetics_eco",
    c1: ["Recombination r", 0.01, 0.5, 0.01, "/gen", 0.08],
    c2: ["Generations t", 5, 100, 5, "gen", 25],
    calc: (r, t) => {
      const d0 = 0.25;
      const dt = d0 * Math.pow(1 - r, t);
      const tHalf = Math.log(2) / Math.max(1e-4, -Math.log(1 - r));
      const rSq = Math.pow(dt / 0.25, 2);
      return {
        m: [
          ["Residual LD D_t", dt.toFixed(4), "max 0.25"],
          ["Decay Factor", `${((dt / d0) * 100).toFixed(1)}%`, "remaining"],
          ["Half-Life t_½", tHalf.toFixed(1), "gens"],
          ["Corr. r²_LD", rSq.toFixed(3), ""],
        ],
        r1: dt / d0,
        r2: r / 0.5,
        curve: (x) => d0 * Math.pow(1 - r, x * 100),
        axes: ["Generations t", "LD D_t"],
        state: `D_t=${dt.toFixed(3)} · t½=${tHalf.toFixed(1)} gen`,
        title: "Meiotic Recombination Haplotype Mixing",
        body: "Complete independent assortment corresponds to r = 0.50, halving linkage disequilibrium every single generation.",
        sum: `r=${r},t=${t},D=${dt.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "bio-uni-axon-cable-length-constant",
    title: "Axon Cable Theory: Membrane Length Constant λ & Conduction",
    discipline: "Biology",
    level: "University / Open",
    subfield: "Neurobiophysics",
    equation: "λ = √(r_m / r_i)  ·  V(x) = V_0 exp(−x / λ)",
    summary:
      "Examine how myelin insulation raises membrane resistance r_m and axon diameter lowers internal resistance r_i to boost passive spread.",
    keyTakeaway:
      "Demyelinating diseases shrink length constant λ, causing action potentials to decay below threshold before reaching the next node of Ranvier.",
    scene: "organ_flow",
    c1: ["Myelin Factor r_m", 1, 20, 1, "×", 8],
    c2: ["Axon Diameter d", 1, 20, 1, "μm", 6],
    calc: (rm, d) => {
      const lamMm = 0.45 * Math.sqrt(rm * d);
      const vAt2mm = 100 * Math.exp(-2.0 / lamMm);
      const speedMs = 1.8 * Math.sqrt(rm * d);
      return {
        m: [
          ["Length Const λ", lamMm.toFixed(2), "mm"],
          ["V at 2 mm", `${vAt2mm.toFixed(1)}%`, "of V₀"],
          ["Est. Conduction", speedMs.toFixed(1), "m/s"],
          ["Node Safety", vAt2mm > 25 ? "Saltatory Pass" : "Conduction Block", ""],
        ],
        r1: Math.min(1, lamMm / 8),
        r2: vAt2mm / 100,
        curve: (x) => 100 * Math.exp(-(x * 6) / lamMm),
        axes: ["Distance (mm)", "Voltage %"],
        state: `λ=${lamMm.toFixed(2)} mm · v=${speedMs.toFixed(1)} m/s`,
        title: "Passive Electrotonic Spread & Myelin",
        body: "Myelination boosts both membrane resistance and speed without requiring giant squid-sized axon diameters.",
        sum: `rm=${rm},d=${d},lam=${lamMm.toFixed(2)}`,
      };
    },
  }),
];
