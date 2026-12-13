import React from "react";
import { MetricSnapshot, TopicId } from "../types/science";

export interface SimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type LazySim = React.LazyExoticComponent<React.ComponentType<SimProps>>;

function lazyNamed<T extends Record<string, React.ComponentType<SimProps>>>(
  loader: () => Promise<T>,
  exportName: keyof T & string,
): LazySim {
  return React.lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] };
  });
}

const loadMiddlePhysicsExt = () => import("./extended/MiddlePhysicsExtendedSims");
const loadMiddleChemistryExt = () => import("./extended/MiddleChemistryExtendedSims");
const loadMiddleBiologyExt = () => import("./extended/MiddleBiologyExtendedSims");
const loadMiddleMathExt = () => import("./extended/MiddleMathExtendedSims");
const loadMiddleAstronomyExt = () => import("./extended/MiddleAstronomyExtendedSims");

const loadMatricPhysicsChemExt = () => import("./extended/MatricPhysicsChemExtendedSims");
const loadMatricBiologyExt = () => import("./extended/MatricBiologyExtendedSims");
const loadMatricMathExt = () => import("./extended/MatricMathExtendedSims");
const loadMatricAstronomyAExt = () => import("./extended/MatricAstronomyAExtendedSims");
const loadMatricAstronomyBExt = () => import("./extended/MatricAstronomyBExtendedSims");

const loadFscPhysicsExt = () => import("./extended/FscPhysicsExtendedSims");
const loadFscChemistryExt = () => import("./extended/FscChemistryExtendedSims");
const loadFscBiologyExt = () => import("./extended/FscBiologyExtendedSims");
const loadFscMathExt = () => import("./extended/FscMathExtendedSims");
const loadFscAstronomyAExt = () => import("./extended/FscAstronomyAExtendedSims");
const loadFscAstronomyBExt = () => import("./extended/FscAstronomyBExtendedSims");

export const SIMULATION_REGISTRY: Partial<Record<TopicId, LazySim>> = {
  // ==================== MIDDLE SCHOOL (100) ====================
  "states-of-matter": lazyNamed(() => import("./StatesOfMatterSim"), "StatesOfMatterSim"),
  "lever-mechanics": lazyNamed(() => import("./LeverMechanicsSim"), "LeverMechanicsSim"),
  "seasons-phases": lazyNamed(() => import("./SeasonsPhasesSim"), "SeasonsPhasesSim"),
  "water-cycle": lazyNamed(() => import("./WaterCycleSim"), "WaterCycleSim"),
  "lunar-phases": lazyNamed(() => import("./LunarPhasesSim"), "LunarPhasesSim"),
  "buoyancy-density": lazyNamed(() => import("./BuoyancyDensitySim"), "BuoyancyDensitySim"),
  "sound-waves": lazyNamed(() => import("./SoundWavesSim"), "SoundWavesSim"),
  "simple-circuits": lazyNamed(() => import("./SimpleCircuitsSim"), "SimpleCircuitsSim"),
  "heat-transfer": lazyNamed(() => import("./HeatTransferSim"), "HeatTransferSim"),
  "plate-tectonics": lazyNamed(() => import("./PlateTectonicsSim"), "PlateTectonicsSim"),
  "photosynthesis-basics": lazyNamed(
    () => import("./PhotosynthesisBasicsSim"),
    "PhotosynthesisBasicsSim",
  ),
  "food-web-energy": lazyNamed(() => import("./FoodWebEnergySim"), "FoodWebEnergySim"),
  "cell-osmosis": lazyNamed(() => import("./CellOsmosisSim"), "CellOsmosisSim"),
  "atomic-basics": lazyNamed(() => import("./AtomicBasicsSim"), "AtomicBasicsSim"),
  "rock-cycle": lazyNamed(() => import("./RockCycleSim"), "RockCycleSim"),
  "magnetic-fields": lazyNamed(() => import("./MagneticFieldsSim"), "MagneticFieldsSim"),
  "pulley-systems": lazyNamed(() => import("./PulleySystemsSim"), "PulleySystemsSim"),
  "friction-ramps": lazyNamed(() => import("./FrictionRampsSim"), "FrictionRampsSim"),
  "acid-base-litmus": lazyNamed(() => import("./AcidBaseLitmusSim"), "AcidBaseLitmusSim"),
  "mixtures-solutions": lazyNamed(() => import("./MixturesSolutionsSim"), "MixturesSolutionsSim"),
  "chemical-vs-physical": lazyNamed(
    () => import("./ChemicalVsPhysicalSim"),
    "ChemicalVsPhysicalSim",
  ),
  "human-lungs": lazyNamed(() => import("./HumanLungsSim"), "HumanLungsSim"),
  "heart-circulation": lazyNamed(() => import("./HeartCirculationSim"), "HeartCirculationSim"),
  "solar-system-scale": lazyNamed(() => import("./SolarSystemScaleSim"), "SolarSystemScaleSim"),
  "greenhouse-effect": lazyNamed(() => import("./GreenhouseEffectSim"), "GreenhouseEffectSim"),
  "static-electricity": lazyNamed(() => import("./StaticElectricitySim"), "StaticElectricitySim"),
  "light-reflection-mirrors": lazyNamed(
    () => import("./LightReflectionMirrorsSim"),
    "LightReflectionMirrorsSim",
  ),
  "pendulum-time-period": lazyNamed(
    () => import("./PendulumTimePeriodSim"),
    "PendulumTimePeriodSim",
  ),
  "filtration-distillation": lazyNamed(
    () => import("./FiltrationDistillationSim"),
    "FiltrationDistillationSim",
  ),
  "rusting-combustion": lazyNamed(() => import("./RustingCombustionSim"), "RustingCombustionSim"),
  "digestive-system-enzymes": lazyNamed(
    () => import("./DigestiveSystemEnzymesSim"),
    "DigestiveSystemEnzymesSim",
  ),
  "germination-tropism": lazyNamed(
    () => import("./GerminationTropismSim"),
    "GerminationTropismSim",
  ),
  "soil-erosion-layers": lazyNamed(() => import("./SoilErosionLayersSim"), "SoilErosionLayersSim"),
  "tides-gravity": lazyNamed(() => import("./TidesGravitySim"), "TidesGravitySim"),
  "eclipses-umbra": lazyNamed(() => import("./EclipsesUmbraSim"), "EclipsesUmbraSim"),
  "fractions-ratios-bars": lazyNamed(
    () => import("./FractionsRatiosBarsSim"),
    "FractionsRatiosBarsSim",
  ),
  "pythagorean-theorem-tiles": lazyNamed(
    () => import("./PythagoreanTheoremTilesSim"),
    "PythagoreanTheoremTilesSim",
  ),
  "circle-pi-circumference": lazyNamed(
    () => import("./CirclePiCircumferenceSim"),
    "CirclePiCircumferenceSim",
  ),
  "linear-slope-intercept": lazyNamed(
    () => import("./LinearSlopeInterceptSim"),
    "LinearSlopeInterceptSim",
  ),
  "perimeter-area-polygons": lazyNamed(
    () => import("./PerimeterAreaPolygonsSim"),
    "PerimeterAreaPolygonsSim",
  ),
  "probability-dice-spinner": lazyNamed(
    () => import("./ProbabilityDiceSpinnerSim"),
    "ProbabilityDiceSpinnerSim",
  ),
  "mean-median-mode-spread": lazyNamed(
    () => import("./MeanMedianModeSpreadSim"),
    "MeanMedianModeSpreadSim",
  ),
  "angles-parallel-transversal": lazyNamed(
    () => import("./AnglesParallelTransversalSim"),
    "AnglesParallelTransversalSim",
  ),
  "coordinate-transformations": lazyNamed(
    () => import("./CoordinateTransformationsSim"),
    "CoordinateTransformationsSim",
  ),
  "nets-surface-volume": lazyNamed(() => import("./NetsSurfaceVolumeSim"), "NetsSurfaceVolumeSim"),
  "pressure-force-area": lazyNamed(() => import("./PressureForceAreaSim"), "PressureForceAreaSim"),
  "speed-distance-time-graphs": lazyNamed(
    () => import("./SpeedDistanceTimeGraphsSim"),
    "SpeedDistanceTimeGraphsSim",
  ),
  "electromagnet-coil-lab": lazyNamed(
    () => import("./ElectromagnetCoilLabSim"),
    "ElectromagnetCoilLabSim",
  ),
  "color-prism-dispersion": lazyNamed(
    () => import("./ColorPrismDispersionSim"),
    "ColorPrismDispersionSim",
  ),
  "periodic-table-families": lazyNamed(
    () => import("./PeriodicTableFamiliesSim"),
    "PeriodicTableFamiliesSim",
  ),
  "diffusion-brownian-motion": lazyNamed(
    () => import("./DiffusionBrownianMotionSim"),
    "DiffusionBrownianMotionSim",
  ),
  "combustion-fire-triangle": lazyNamed(
    () => import("./CombustionFireTriangleSim"),
    "CombustionFireTriangleSim",
  ),
  "plant-vs-animal-cell": lazyNamed(() => import("./PlantVsAnimalCellSim"), "PlantVsAnimalCellSim"),
  "microscope-magnification-lab": lazyNamed(
    () => import("./MicroscopeMagnificationLabSim"),
    "MicroscopeMagnificationLabSim",
  ),
  "human-skeleton-joints": lazyNamed(
    () => import("./HumanSkeletonJointsSim"),
    "HumanSkeletonJointsSim",
  ),
  "carbon-nitrogen-cycles": lazyNamed(
    () => import("./CarbonNitrogenCyclesSim"),
    "CarbonNitrogenCyclesSim",
  ),
  "earth-layers-seismic": lazyNamed(
    () => import("./EarthLayersSeismicSim"),
    "EarthLayersSeismicSim",
  ),
  "integers-number-line-ops": lazyNamed(
    () => import("./IntegersNumberLineOpsSim"),
    "IntegersNumberLineOpsSim",
  ),
  "prime-factor-lcm-gcf": lazyNamed(() => import("./PrimeFactorLcmGcfSim"), "PrimeFactorLcmGcfSim"),
  "proportions-scale-drawings": lazyNamed(
    () => import("./ProportionsScaleDrawingsSim"),
    "ProportionsScaleDrawingsSim",
  ),
  // Middle School Extended (+40)
  "thermal-expansion-bimetallic": lazyNamed(loadMiddlePhysicsExt, "ThermalExpansionBimetallicSim"),
  "shadow-formation-pinhole": lazyNamed(loadMiddlePhysicsExt, "ShadowFormationPinholeSim"),
  "energy-transformations-pendulum": lazyNamed(
    loadMiddlePhysicsExt,
    "EnergyTransformationsPendulumSim",
  ),
  "convection-sea-land-breeze": lazyNamed(loadMiddlePhysicsExt, "ConvectionSeaLandBreezeSim"),
  "electric-bell-relay": lazyNamed(loadMiddlePhysicsExt, "ElectricBellRelaySim"),
  "element-compound-mixture-lab": lazyNamed(loadMiddleChemistryExt, "ElementCompoundMixtureLabSim"),
  "chromatography-ink-separation": lazyNamed(
    loadMiddleChemistryExt,
    "ChromatographyInkSeparationSim",
  ),
  "evaporation-crystallization": lazyNamed(loadMiddleChemistryExt, "EvaporationCrystallizationSim"),
  "metals-vs-nonmetals-lab": lazyNamed(loadMiddleChemistryExt, "MetalsVsNonmetalsLabSim"),
  "air-composition-oxygen-candle": lazyNamed(
    loadMiddleChemistryExt,
    "AirCompositionOxygenCandleSim",
  ),
  "reversible-irreversible-changes": lazyNamed(
    loadMiddleChemistryExt,
    "ReversibleIrreversibleChangesSim",
  ),
  "water-hardness-soap-lather": lazyNamed(loadMiddleChemistryExt, "WaterHardnessSoapLatherSim"),
  "neutralization-antacid-stomach": lazyNamed(
    loadMiddleChemistryExt,
    "NeutralizationAntacidStomachSim",
  ),
  "alloy-structure-strength": lazyNamed(loadMiddleChemistryExt, "AlloyStructureStrengthSim"),
  "fossil-fuels-fractional-intro": lazyNamed(
    loadMiddleChemistryExt,
    "FossilFuelsFractionalIntroSim",
  ),
  "flower-pollination-fertilization": lazyNamed(
    loadMiddleBiologyExt,
    "FlowerPollinationFertilizationSim",
  ),
  "vertebrae-invertebrate-key": lazyNamed(loadMiddleBiologyExt, "VertebraeInvertebrateKeySim"),
  "human-teeth-plaque-decay": lazyNamed(loadMiddleBiologyExt, "HumanTeethPlaqueDecaySim"),
  "microbes-yeast-fermentation": lazyNamed(loadMiddleBiologyExt, "MicrobesYeastFermentationSim"),
  "human-eye-pupil-reflex": lazyNamed(loadMiddleBiologyExt, "HumanEyePupilReflexSim"),
  "leaf-stomata-transpiration": lazyNamed(loadMiddleBiologyExt, "LeafStomataTranspirationSim"),
  "ecosystem-adaptations-biomes": lazyNamed(loadMiddleBiologyExt, "EcosystemAdaptationsBiomesSim"),
  "food-chain-bioaccumulation": lazyNamed(loadMiddleBiologyExt, "FoodChainBioaccumulationSim"),
  "decimals-place-value-grid": lazyNamed(loadMiddleMathExt, "DecimalsPlaceValueGridSim"),
  "percentage-discount-tax-bars": lazyNamed(loadMiddleMathExt, "PercentageDiscountTaxBarsSim"),
  "order-of-operations-pemdas": lazyNamed(loadMiddleMathExt, "OrderOfOperationsPemdasSim"),
  "symmetry-rotational-tessellation": lazyNamed(
    loadMiddleMathExt,
    "SymmetryRotationalTessellationSim",
  ),
  "pie-charts-bar-histograms": lazyNamed(loadMiddleMathExt, "PieChartsBarHistogramsSim"),
  "triangle-angles-inequality": lazyNamed(loadMiddleMathExt, "TriangleAnglesInequalitySim"),
  "unit-rates-speed-pricing": lazyNamed(loadMiddleMathExt, "UnitRatesSpeedPricingSim"),
  "constellations-circumpolar-sky": lazyNamed(
    loadMiddleAstronomyExt,
    "ConstellationsCircumpolarSkySim",
  ),
  "comets-asteroids-meteors": lazyNamed(loadMiddleAstronomyExt, "CometsAsteroidsMeteorsSim"),
  "mars-rovers-gravity-weight": lazyNamed(loadMiddleAstronomyExt, "MarsRoversGravityWeightSim"),
  "sundial-solar-noon-shadow": lazyNamed(loadMiddleAstronomyExt, "SundialSolarNoonShadowSim"),
  "earth-atmosphere-aurora": lazyNamed(loadMiddleAstronomyExt, "EarthAtmosphereAuroraSim"),
  "moon-craters-impact-energy": lazyNamed(loadMiddleAstronomyExt, "MoonCratersImpactEnergySim"),
  "space-telescopes-wavelengths": lazyNamed(
    loadMiddleAstronomyExt,
    "SpaceTelescopesWavelengthsSim",
  ),
  "day-night-timezones-longitude": lazyNamed(
    loadMiddleAstronomyExt,
    "DayNightTimezonesLongitudeSim",
  ),
  "inner-rocky-vs-gas-giants": lazyNamed(loadMiddleAstronomyExt, "InnerRockyVsGasGiantsSim"),
  "artificial-satellites-leo-geo": lazyNamed(
    loadMiddleAstronomyExt,
    "ArtificialSatellitesLeoGeoSim",
  ),

  // ==================== MATRIC / HIGH SCHOOL (100) ====================
  "projectile-motion": lazyNamed(() => import("./ProjectileMotionSim"), "ProjectileMotionSim"),
  "wave-interference": lazyNamed(() => import("./WaveInterferenceSim"), "WaveInterferenceSim"),
  "faraday-induction": lazyNamed(() => import("./FaradayInductionSim"), "FaradayInductionSim"),
  "plant-vascular": lazyNamed(() => import("./PlantVascularSim"), "PlantVascularSim"),
  "gas-kinetics": lazyNamed(() => import("./GasKineticsSim"), "GasKineticsSim"),
  "dna-replication": lazyNamed(() => import("./DnaReplicationSim"), "DnaReplicationSim"),
  "snells-law": lazyNamed(() => import("./SnellsLawSim"), "SnellsLawSim"),
  "thin-lens-optics": lazyNamed(() => import("./ThinLensOpticsSim"), "ThinLensOpticsSim"),
  "ohms-law-power": lazyNamed(() => import("./OhmsLawPowerSim"), "OhmsLawPowerSim"),
  "doppler-effect": lazyNamed(() => import("./DopplerEffectSim"), "DopplerEffectSim"),
  "momentum-collisions": lazyNamed(
    () => import("./MomentumCollisionsSim"),
    "MomentumCollisionsSim",
  ),
  "reaction-rates": lazyNamed(() => import("./ReactionRatesSim"), "ReactionRatesSim"),
  "chemical-equilibrium": lazyNamed(
    () => import("./ChemicalEquilibriumSim"),
    "ChemicalEquilibriumSim",
  ),
  "mitosis-meiosis": lazyNamed(() => import("./MitosisMeiosisSim"), "MitosisMeiosisSim"),
  "hardy-weinberg": lazyNamed(() => import("./HardyWeinbergSim"), "HardyWeinbergSim"),
  "uniform-circular-motion": lazyNamed(
    () => import("./UniformCircularMotionSim"),
    "UniformCircularMotionSim",
  ),
  "electrostatics-coulomb": lazyNamed(
    () => import("./ElectrostaticsCoulombSim"),
    "ElectrostaticsCoulombSim",
  ),
  "half-life-decay": lazyNamed(() => import("./HalfLifeDecaySim"), "HalfLifeDecaySim"),
  "stoichiometry-limiting": lazyNamed(
    () => import("./StoichiometryLimitingSim"),
    "StoichiometryLimitingSim",
  ),
  "molecular-polarity": lazyNamed(() => import("./MolecularPolaritySim"), "MolecularPolaritySim"),
  "periodic-trends": lazyNamed(() => import("./PeriodicTrendsSim"), "PeriodicTrendsSim"),
  "transcription-translation": lazyNamed(
    () => import("./TranscriptionTranslationSim"),
    "TranscriptionTranslationSim",
  ),
  "natural-selection": lazyNamed(() => import("./NaturalSelectionSim"), "NaturalSelectionSim"),
  "predator-prey-cycles": lazyNamed(
    () => import("./PredatorPreyCyclesSim"),
    "PredatorPreyCyclesSim",
  ),
  "exoplanet-transits": lazyNamed(() => import("./ExoplanetTransitsSim"), "ExoplanetTransitsSim"),
  "vernier-micrometer": lazyNamed(() => import("./VernierMicrometerSim"), "VernierMicrometerSim"),
  "hookes-law-springs": lazyNamed(() => import("./HookesLawSpringsSim"), "HookesLawSpringsSim"),
  "archimedes-upthrust": lazyNamed(
    () => import("./ArchimedesUpthrustSim"),
    "ArchimedesUpthrustSim",
  ),
  "boyles-charles-laws": lazyNamed(() => import("./BoylesCharlesLawsSim"), "BoylesCharlesLawsSim"),
  "isotopes-mass-number": lazyNamed(
    () => import("./IsotopesMassNumberSim"),
    "IsotopesMassNumberSim",
  ),
  "ionic-covalent-bonding": lazyNamed(
    () => import("./IonicCovalentBondingSim"),
    "IonicCovalentBondingSim",
  ),
  "photosynthesis-limiting": lazyNamed(
    () => import("./PhotosynthesisLimitingSim"),
    "PhotosynthesisLimitingSim",
  ),
  "human-eye-defects": lazyNamed(() => import("./HumanEyeDefectsSim"), "HumanEyeDefectsSim"),
  "mendelian-punnett": lazyNamed(() => import("./MendelianPunnettSim"), "MendelianPunnettSim"),
  "keplers-orbital-periods": lazyNamed(
    () => import("./KeplersOrbitalPeriodsSim"),
    "KeplersOrbitalPeriodsSim",
  ),
  "quadratic-parabola-roots": lazyNamed(
    () => import("./QuadraticParabolaRootsSim"),
    "QuadraticParabolaRootsSim",
  ),
  "unit-circle-trig": lazyNamed(() => import("./UnitCircleTrigSim"), "UnitCircleTrigSim"),
  "systems-linear-elimination": lazyNamed(
    () => import("./SystemsLinearEliminationSim"),
    "SystemsLinearEliminationSim",
  ),
  "exponential-growth-compound": lazyNamed(
    () => import("./ExponentialGrowthCompoundSim"),
    "ExponentialGrowthCompoundSim",
  ),
  "logarithm-inverse-curves": lazyNamed(
    () => import("./LogarithmInverseCurvesSim"),
    "LogarithmInverseCurvesSim",
  ),
  "circle-theorems-chords": lazyNamed(
    () => import("./CircleTheoremsChordsSim"),
    "CircleTheoremsChordsSim",
  ),
  "arithmetic-geometric-series": lazyNamed(
    () => import("./ArithmeticGeometricSeriesSim"),
    "ArithmeticGeometricSeriesSim",
  ),
  "normal-distribution-zscore": lazyNamed(
    () => import("./NormalDistributionZscoreSim"),
    "NormalDistributionZscoreSim",
  ),
  "permutations-combinations": lazyNamed(
    () => import("./PermutationsCombinationsSim"),
    "PermutationsCombinationsSim",
  ),
  "sine-cosine-laws": lazyNamed(() => import("./SineCosineLawsSim"), "SineCosineLawsSim"),
  "work-energy-rollercoaster": lazyNamed(
    () => import("./WorkEnergyRollercoasterSim"),
    "WorkEnergyRollercoasterSim",
  ),
  "torque-rotational-equilibrium": lazyNamed(
    () => import("./TorqueRotationalEquilibriumSim"),
    "TorqueRotationalEquilibriumSim",
  ),
  "transformers-ac-transmission": lazyNamed(
    () => import("./TransformersAcTransmissionSim"),
    "TransformersAcTransmissionSim",
  ),
  "specific-heat-calorimetry": lazyNamed(
    () => import("./SpecificHeatCalorimetrySim"),
    "SpecificHeatCalorimetrySim",
  ),
  "electrolysis-brine-copper": lazyNamed(
    () => import("./ElectrolysisBrineCopperSim"),
    "ElectrolysisBrineCopperSim",
  ),
  "alkanes-alkenes-isomers": lazyNamed(
    () => import("./AlkanesAlkenesIsomersSim"),
    "AlkanesAlkenesIsomersSim",
  ),
  "mole-molarity-dilutions": lazyNamed(
    () => import("./MoleMolarityDilutionsSim"),
    "MoleMolarityDilutionsSim",
  ),
  "reflex-arc-synapse": lazyNamed(() => import("./ReflexArcSynapseSim"), "ReflexArcSynapseSim"),
  "kidney-nephron-filtration": lazyNamed(
    () => import("./KidneyNephronFiltrationSim"),
    "KidneyNephronFiltrationSim",
  ),
  "immune-antibody-response": lazyNamed(
    () => import("./ImmuneAntibodyResponseSim"),
    "ImmuneAntibodyResponseSim",
  ),
  "moon-orbits-libration-roche": lazyNamed(
    () => import("./MoonOrbitsLibrationRocheSim"),
    "MoonOrbitsLibrationRocheSim",
  ),
  "inequalities-linear-programming": lazyNamed(
    () => import("./InequalitiesLinearProgrammingSim"),
    "InequalitiesLinearProgrammingSim",
  ),
  "polynomial-zeros-endbehavior": lazyNamed(
    () => import("./PolynomialZerosEndbehaviorSim"),
    "PolynomialZerosEndbehaviorSim",
  ),
  "set-theory-venn-operations": lazyNamed(
    () => import("./SetTheoryVennOperationsSim"),
    "SetTheoryVennOperationsSim",
  ),
  "geometric-constructions-loci": lazyNamed(
    () => import("./GeometricConstructionsLociSim"),
    "GeometricConstructionsLociSim",
  ),
  // Matric Extended (+40)
  "center-of-mass-toppling": lazyNamed(loadMatricPhysicsChemExt, "CenterOfMassTopplingSim"),
  "total-internal-reflection-fiber": lazyNamed(
    loadMatricPhysicsChemExt,
    "TotalInternalReflectionFiberSim",
  ),
  "electronic-configuration-shells": lazyNamed(
    loadMatricPhysicsChemExt,
    "ElectronicConfigurationShellsSim",
  ),
  "titration-volumetric-flask": lazyNamed(loadMatricPhysicsChemExt, "TitrationVolumetricFlaskSim"),
  "enthalpy-endo-exothermic": lazyNamed(loadMatricPhysicsChemExt, "EnthalpyEndoExothermicSim"),
  "reactivity-series-displacement": lazyNamed(
    loadMatricPhysicsChemExt,
    "ReactivitySeriesDisplacementSim",
  ),
  "esters-carboxylic-alcohols": lazyNamed(loadMatricPhysicsChemExt, "EstersCarboxylicAlcoholsSim"),
  "fractional-distillation-petro": lazyNamed(
    loadMatricPhysicsChemExt,
    "FractionalDistillationPetroSim",
  ),
  "salts-precipitation-solubility": lazyNamed(
    loadMatricPhysicsChemExt,
    "SaltsPrecipitationSolubilitySim",
  ),
  "haber-process-yield-control": lazyNamed(loadMatricPhysicsChemExt, "HaberProcessYieldControlSim"),
  "human-brain-lobes-homeostasis": lazyNamed(loadMatricBiologyExt, "HumanBrainLobesHomeostasisSim"),
  "hormones-insulin-glucagon": lazyNamed(loadMatricBiologyExt, "HormonesInsulinGlucagonSim"),
  "nitrogen-fixation-symbiosis": lazyNamed(loadMatricBiologyExt, "NitrogenFixationSymbiosisSim"),
  "heart-valves-ecg-pulse-hs": lazyNamed(loadMatricBiologyExt, "HeartValvesEcgPulseHsSim"),
  "respiration-aerobic-anaerobic": lazyNamed(
    loadMatricBiologyExt,
    "RespirationAerobicAnaerobicSim",
  ),
  "ecology-quadrat-sampling": lazyNamed(loadMatricBiologyExt, "EcologyQuadratSamplingSim"),
  "cloning-selective-breeding": lazyNamed(loadMatricBiologyExt, "CloningSelectiveBreedingSim"),
  "trigonometric-graphs-phase": lazyNamed(loadMatricMathExt, "TrigonometricGraphsPhaseSim"),
  "coordinate-midpoints-circles": lazyNamed(loadMatricMathExt, "CoordinateMidpointsCirclesSim"),
  "rational-functions-asymptotes": lazyNamed(loadMatricMathExt, "RationalFunctionsAsymptotesSim"),
  "cumulative-frequency-boxplots": lazyNamed(loadMatricMathExt, "CumulativeFrequencyBoxplotsSim"),
  "matrices-2x2-cramer-matric": lazyNamed(loadMatricMathExt, "Matrices2x2CramerMatricSim"),
  "similar-triangles-truss-heights": lazyNamed(
    loadMatricMathExt,
    "SimilarTrianglesTrussHeightsSim",
  ),
  "retrograde-motion-epicycles": lazyNamed(loadMatricAstronomyAExt, "RetrogradeMotionEpicyclesSim"),
  "solar-flares-sunspot-cycle": lazyNamed(loadMatricAstronomyAExt, "SolarFlaresSunspotCycleSim"),
  "parallax-distance-parsec": lazyNamed(loadMatricAstronomyAExt, "ParallaxDistanceParsecSim"),
  "binary-star-light-curves": lazyNamed(loadMatricAstronomyAExt, "BinaryStarLightCurvesSim"),
  "planetary-rings-roche-limit": lazyNamed(loadMatricAstronomyAExt, "PlanetaryRingsRocheLimitSim"),
  "escape-speed-atmosphere": lazyNamed(loadMatricAstronomyAExt, "EscapeSpeedAtmosphereSim"),
  "asteroids-kirkwood-gaps": lazyNamed(loadMatricAstronomyAExt, "AsteroidsKirkwoodGapsSim"),
  "stellar-magnitudes-flux": lazyNamed(loadMatricAstronomyAExt, "StellarMagnitudesFluxSim"),
  "spectral-classes-obafgkm": lazyNamed(loadMatricAstronomyAExt, "SpectralClassesObafgkmSim"),
  "tidal-heating-io-europa": lazyNamed(loadMatricAstronomyBExt, "TidalHeatingIoEuropaSim"),
  "lagrange-points-jwst": lazyNamed(loadMatricAstronomyBExt, "LagrangePointsJwstSim"),
  "hohmann-transfer-mars": lazyNamed(loadMatricAstronomyBExt, "HohmannTransferMarsSim"),
  "albedo-planetary-equilibrium": lazyNamed(
    loadMatricAstronomyBExt,
    "AlbedoPlanetaryEquilibriumSim",
  ),
  "meteor-shower-radiant": lazyNamed(loadMatricAstronomyBExt, "MeteorShowerRadiantSim"),
  "solar-fusion-pp-chain": lazyNamed(loadMatricAstronomyBExt, "SolarFusionPpChainSim"),
  "radio-vs-optical-dish": lazyNamed(loadMatricAstronomyBExt, "RadioVsOpticalDishSim"),
  "supernova-remnants-elements": lazyNamed(loadMatricAstronomyBExt, "SupernovaRemnantsElementsSim"),

  // ==================== FSc / ICS · A-LEVEL / AP (100) ====================
  "titration-curve": lazyNamed(() => import("./TitrationCurveSim"), "TitrationCurveSim"),
  "harmonic-oscillator": lazyNamed(
    () => import("./HarmonicOscillatorSim"),
    "HarmonicOscillatorSim",
  ),
  "bohr-effect": lazyNamed(() => import("./BohrEffectSim"), "BohrEffectSim"),
  "enzyme-kinetics": lazyNamed(() => import("./EnzymeKineticsSim"), "EnzymeKineticsSim"),
  "orbital-mechanics": lazyNamed(() => import("./OrbitalMechanicsSim"), "OrbitalMechanicsSim"),
  "atomic-orbitals": lazyNamed(() => import("./AtomicOrbitalsSim"), "AtomicOrbitalsSim"),
  "blackbody-spectra": lazyNamed(() => import("./BlackbodySpectraSim"), "BlackbodySpectraSim"),
  "rc-circuit": lazyNamed(() => import("./RcCircuitSim"), "RcCircuitSim"),
  "photoelectric-effect": lazyNamed(
    () => import("./PhotoelectricEffectSim"),
    "PhotoelectricEffectSim",
  ),
  "electrochemical-cell": lazyNamed(
    () => import("./ElectrochemicalCellSim"),
    "ElectrochemicalCellSim",
  ),
  "action-potential": lazyNamed(() => import("./ActionPotentialSim"), "ActionPotentialSim"),
  "thermodynamic-cycles": lazyNamed(
    () => import("./ThermodynamicCyclesSim"),
    "ThermodynamicCyclesSim",
  ),
  "stellar-hr-diagram": lazyNamed(() => import("./StellarHrDiagramSim"), "StellarHrDiagramSim"),
  "entropy-boltzmann": lazyNamed(() => import("./EntropyBoltzmannSim"), "EntropyBoltzmannSim"),
  "relativity-dilation": lazyNamed(
    () => import("./RelativityDilationSim"),
    "RelativityDilationSim",
  ),
  "standing-waves-pipes": lazyNamed(
    () => import("./StandingWavesPipesSim"),
    "StandingWavesPipesSim",
  ),
  "magnetic-lorentz": lazyNamed(() => import("./MagneticLorentzSim"), "MagneticLorentzSim"),
  "double-slit-quantum": lazyNamed(() => import("./DoubleSlitQuantumSim"), "DoubleSlitQuantumSim"),
  "gauss-capacitor-dielectric": lazyNamed(
    () => import("./GaussCapacitorDielectricSim"),
    "GaussCapacitorDielectricSim",
  ),
  "buffer-henderson": lazyNamed(() => import("./BufferHendersonSim"), "BufferHendersonSim"),
  "gibbs-spontaneity": lazyNamed(() => import("./GibbsSpontaneitySim"), "GibbsSpontaneitySim"),
  "hybridization-vsepr": lazyNamed(
    () => import("./HybridizationVseprSim"),
    "HybridizationVseprSim",
  ),
  "calvin-light-reactions": lazyNamed(
    () => import("./CalvinLightReactionsSim"),
    "CalvinLightReactionsSim",
  ),
  "lac-operon": lazyNamed(() => import("./LacOperonSim"), "LacOperonSim"),
  "hubble-expansion": lazyNamed(() => import("./HubbleExpansionSim"), "HubbleExpansionSim"),
  "wheatstone-meter-bridge": lazyNamed(
    () => import("./WheatstoneMeterBridgeSim"),
    "WheatstoneMeterBridgeSim",
  ),
  "youngs-modulus-wire": lazyNamed(() => import("./YoungsModulusWireSim"), "YoungsModulusWireSim"),
  "logic-gates-ics": lazyNamed(() => import("./LogicGatesIcsSim"), "LogicGatesIcsSim"),
  "bernoulli-venturi": lazyNamed(() => import("./BernoulliVenturiSim"), "BernoulliVenturiSim"),
  "photoionization-spectra": lazyNamed(
    () => import("./PhotoionizationSpectraSim"),
    "PhotoionizationSpectraSim",
  ),
  "born-haber-lattice": lazyNamed(() => import("./BornHaberLatticeSim"), "BornHaberLatticeSim"),
  "colligative-boiling-freezing": lazyNamed(
    () => import("./ColligativeBoilingFreezingSim"),
    "ColligativeBoilingFreezingSim",
  ),
  "water-potential-osmometry": lazyNamed(
    () => import("./WaterPotentialOsmometrySim"),
    "WaterPotentialOsmometrySim",
  ),
  "gel-electrophoresis-pcr": lazyNamed(
    () => import("./GelElectrophoresisPcrSim"),
    "GelElectrophoresisPcrSim",
  ),
  "escape-velocity-blackhole": lazyNamed(
    () => import("./EscapeVelocityBlackholeSim"),
    "EscapeVelocityBlackholeSim",
  ),
  "derivative-tangent-secant": lazyNamed(
    () => import("./DerivativeTangentSecantSim"),
    "DerivativeTangentSecantSim",
  ),
  "riemann-definite-integral": lazyNamed(
    () => import("./RiemannDefiniteIntegralSim"),
    "RiemannDefiniteIntegralSim",
  ),
  "vectors-dot-cross-2d3d": lazyNamed(
    () => import("./VectorsDotCross2d3dSim"),
    "VectorsDotCross2d3dSim",
  ),
  "matrices-linear-transforms": lazyNamed(
    () => import("./MatricesLinearTransformsSim"),
    "MatricesLinearTransformsSim",
  ),
  "complex-argand-de-moivre": lazyNamed(
    () => import("./ComplexArgandDeMoivreSim"),
    "ComplexArgandDeMoivreSim",
  ),
  "conic-sections-eccentricity": lazyNamed(
    () => import("./ConicSectionsEccentricitySim"),
    "ConicSectionsEccentricitySim",
  ),
  "taylor-maclaurin-series": lazyNamed(
    () => import("./TaylorMaclaurinSeriesSim"),
    "TaylorMaclaurinSeriesSim",
  ),
  "differential-equations-slope": lazyNamed(
    () => import("./DifferentialEquationsSlopeSim"),
    "DifferentialEquationsSlopeSim",
  ),
  "binomial-poisson-distributions": lazyNamed(
    () => import("./BinomialPoissonDistributionsSim"),
    "BinomialPoissonDistributionsSim",
  ),
  "fourier-harmonic-synthesis": lazyNamed(
    () => import("./FourierHarmonicSynthesisSim"),
    "FourierHarmonicSynthesisSim",
  ),
  "ac-rlc-impedance-resonance": lazyNamed(
    () => import("./AcRlcImpedanceResonanceSim"),
    "AcRlcImpedanceResonanceSim",
  ),
  "diffraction-grating-spectroscopy": lazyNamed(
    () => import("./DiffractionGratingSpectroscopySim"),
    "DiffractionGratingSpectroscopySim",
  ),
  "nuclear-fission-fusion-binding": lazyNamed(
    () => import("./NuclearFissionFusionBindingSim"),
    "NuclearFissionFusionBindingSim",
  ),
  "projectile-air-drag-terminal": lazyNamed(
    () => import("./ProjectileAirDragTerminalSim"),
    "ProjectileAirDragTerminalSim",
  ),
  "sn1-sn2-reaction-mechanisms": lazyNamed(
    () => import("./Sn1Sn2ReactionMechanismsSim"),
    "Sn1Sn2ReactionMechanismsSim",
  ),
  "spectroscopy-ir-nmr-mass": lazyNamed(
    () => import("./SpectroscopyIrNmrMassSim"),
    "SpectroscopyIrNmrMassSim",
  ),
  "crystal-unit-cells-bragg": lazyNamed(
    () => import("./CrystalUnitCellsBraggSim"),
    "CrystalUnitCellsBraggSim",
  ),
  "cellular-respiration-etc": lazyNamed(
    () => import("./CellularRespirationEtcSim"),
    "CellularRespirationEtcSim",
  ),
  "cardiac-ecg-pressure-loop": lazyNamed(
    () => import("./CardiacEcgPressureLoopSim"),
    "CardiacEcgPressureLoopSim",
  ),
  "crispr-recombinant-cloning": lazyNamed(
    () => import("./CrisprRecombinantCloningSim"),
    "CrisprRecombinantCloningSim",
  ),
  "cosmic-microwave-dark-matter": lazyNamed(
    () => import("./CosmicMicrowaveDarkMatterSim"),
    "CosmicMicrowaveDarkMatterSim",
  ),
  "sorting-algorithms-ics": lazyNamed(
    () => import("./SortingAlgorithmsIcsSim"),
    "SortingAlgorithmsIcsSim",
  ),
  "binary-alu-floating-point": lazyNamed(
    () => import("./BinaryAluFloatingPointSim"),
    "BinaryAluFloatingPointSim",
  ),
  "eigenvalues-eigenvectors-2d": lazyNamed(
    () => import("./EigenvaluesEigenvectors2dSim"),
    "EigenvaluesEigenvectors2dSim",
  ),
  "probability-bayes-theorem": lazyNamed(
    () => import("./ProbabilityBayesTheoremSim"),
    "ProbabilityBayesTheoremSim",
  ),
  // FSc / ICS · A-Level / AP Extended (+40)
  "gauss-electric-flux-spheres": lazyNamed(loadFscPhysicsExt, "GaussElectricFluxSpheresSim"),
  "gravitation-potential-wells": lazyNamed(loadFscPhysicsExt, "GravitationPotentialWellsSim"),
  "polarization-malus-law": lazyNamed(loadFscPhysicsExt, "PolarizationMalusLawSim"),
  "compton-scattering-xrays": lazyNamed(loadFscPhysicsExt, "ComptonScatteringXraysSim"),
  "arrhenius-activation-energy": lazyNamed(loadFscChemistryExt, "ArrheniusActivationEnergySim"),
  "ksp-solubility-common-ion": lazyNamed(loadFscChemistryExt, "KspSolubilityCommonIonSim"),
  "transition-metals-crystal-field": lazyNamed(
    loadFscChemistryExt,
    "TransitionMetalsCrystalFieldSim",
  ),
  "benzene-electrophilic-aromatic": lazyNamed(
    loadFscChemistryExt,
    "BenzeneElectrophilicAromaticSim",
  ),
  "stereochemistry-enantiomers-optical": lazyNamed(
    loadFscChemistryExt,
    "StereochemistryEnantiomersOpticalSim",
  ),
  "hess-cycle-calorimetry-fsc": lazyNamed(loadFscChemistryExt, "HessCycleCalorimetryFscSim"),
  "raoult-vapor-pressure-azeotrope": lazyNamed(
    loadFscChemistryExt,
    "RaoultVaporPressureAzeotropeSim",
  ),
  "hardy-weinberg-selection-ap": lazyNamed(loadFscBiologyExt, "HardyWeinbergSelectionApSim"),
  "synaptic-transmission-neuro": lazyNamed(loadFscBiologyExt, "SynapticTransmissionNeuroSim"),
  "muscle-sarcomere-sliding": lazyNamed(loadFscBiologyExt, "MuscleSarcomereSlidingSim"),
  "dna-operon-epigenetics": lazyNamed(loadFscBiologyExt, "DnaOperonEpigeneticsSim"),
  "chi-square-genetics-ap": lazyNamed(loadFscBiologyExt, "ChiSquareGeneticsApSim"),
  "phylogenetic-cladogram-ap": lazyNamed(loadFscBiologyExt, "PhylogeneticCladogramApSim"),
  "menstrual-hormone-feedback": lazyNamed(loadFscBiologyExt, "MenstrualHormoneFeedbackSim"),
  "photosynthesis-c3-c4-cam": lazyNamed(loadFscBiologyExt, "PhotosynthesisC3C4CamSim"),
  "kidney-loop-of-henle-adh": lazyNamed(loadFscBiologyExt, "KidneyLoopOfHenleAdhSim"),
  "signal-transduction-gpcr": lazyNamed(loadFscBiologyExt, "SignalTransductionGpcrSim"),
  "partial-derivatives-gradients": lazyNamed(loadFscMathExt, "PartialDerivativesGradientsSim"),
  "integration-by-parts-volumes": lazyNamed(loadFscMathExt, "IntegrationByPartsVolumesSim"),
  "parametric-polar-roses": lazyNamed(loadFscMathExt, "ParametricPolarRosesSim"),
  "hypothesis-testing-pvalues": lazyNamed(loadFscMathExt, "HypothesisTestingPvaluesSim"),
  "markov-chains-steady-state": lazyNamed(loadFscMathExt, "MarkovChainsSteadyStateSim"),
  "binary-search-trees-ics": lazyNamed(loadFscMathExt, "BinarySearchTreesIcsSim"),
  "gravitational-lensing-einstein": lazyNamed(
    loadFscAstronomyAExt,
    "GravitationalLensingEinsteinSim",
  ),
  "doppler-spectroscopy-exoplanets": lazyNamed(
    loadFscAstronomyAExt,
    "DopplerSpectroscopyExoplanetsSim",
  ),
  "chandrasekhar-white-dwarf": lazyNamed(loadFscAstronomyAExt, "ChandrasekharWhiteDwarfSim"),
  "pulsar-lighthouse-spindown": lazyNamed(loadFscAstronomyAExt, "PulsarLighthouseSpindownSim"),
  "cmb-blackbody-anisotropy": lazyNamed(loadFscAstronomyAExt, "CmbBlackbodyAnisotropySim"),
  "accretion-disk-eddington": lazyNamed(loadFscAstronomyAExt, "AccretionDiskEddingtonSim"),
  "jeans-instability-star-birth": lazyNamed(loadFscAstronomyAExt, "JeansInstabilityStarBirthSim"),
  "supernova-type1a-dark-energy": lazyNamed(loadFscAstronomyBExt, "SupernovaType1aDarkEnergySim"),
  "roche-lobe-mass-transfer": lazyNamed(loadFscAstronomyBExt, "RocheLobeMassTransferSim"),
  "synchrotron-jet-relativistic": lazyNamed(loadFscAstronomyBExt, "SynchrotronJetRelativisticSim"),
  "galactic-parallax-cepheids": lazyNamed(loadFscAstronomyBExt, "GalacticParallaxCepheidsSim"),
  "kerr-black-hole-ergosphere": lazyNamed(loadFscAstronomyBExt, "KerrBlackHoleErgosphereSim"),
  "cosmic-nucleosynthesis-bbn": lazyNamed(loadFscAstronomyBExt, "CosmicNucleosynthesisBbnSim"),
};

const LazyScaleRenderer = React.lazy(async () => {
  const mod = await import("./scale/ScaleLabRenderer");
  return { default: mod.ScaleLabRenderer };
});

const scaleComponentCache = new Map<string, React.ComponentType<SimProps>>();

export function getSimulationComponent(topicId: TopicId): React.ComponentType<SimProps> {
  const registered = SIMULATION_REGISTRY[topicId];
  if (registered) return registered;
  const cached = scaleComponentCache.get(topicId);
  if (cached) return cached;

  const WrappedScaleSim: React.ComponentType<SimProps> = function ScaleSimWrapper({
    onSaveObservation,
  }) {
    return React.createElement(LazyScaleRenderer, { topicId, onSaveObservation });
  };
  scaleComponentCache.set(topicId, WrappedScaleSim);
  return WrappedScaleSim;
}
