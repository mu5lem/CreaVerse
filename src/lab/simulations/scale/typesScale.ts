import { MetricSnapshot, ScienceTopicMeta } from "../../types/science";

export type ScaleSceneKind =
  | "kinematics_motion"
  | "wave_optics"
  | "circuit_field"
  | "thermo_fluid"
  | "reaction_vessel"
  | "energy_orbital"
  | "gas_phase"
  | "cell_enzyme"
  | "organ_flow"
  | "genetics_eco"
  | "cartesian_plot"
  | "geometry_measure"
  | "stats_prob"
  | "orbital_gravity"
  | "stellar_cosmos"
  | "logic_circuit"
  | "algorithm_array"
  | "network_graph"
  | "memory_cpu";

export interface ScaleControlDef {
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
}

export interface ScaleStageData {
  /** Normalized 0..1 primary driver for motion/fill/amplitude */
  primaryRatio: number;
  /** Normalized 0..1 secondary driver */
  secondaryRatio: number;
  /** Optional angle in degrees for vectors/rays/ramps */
  angleDeg?: number;
  /** Live curve values (normalized or physical, 16-30 samples) */
  curvePoints: number[];
  /** Axis labels for the quantitative secondary chart */
  curveLabels: [string, string];
  /** On-canvas status line */
  stateText: string;
  /** Accent hex color for active element */
  accentHex?: string;
}

export interface ScaleComputedResult {
  metrics: MetricSnapshot[];
  insightTitle: string;
  insightBody: string;
  summary: string;
  stage: ScaleStageData;
}

export interface ScaleLabSpec {
  meta: ScienceTopicMeta;
  scene: ScaleSceneKind;
  animated?: boolean;
  controls: [ScaleControlDef, ScaleControlDef, ScaleControlDef?];
  modeToggle?: {
    labelA: string;
    labelB: string;
    defaultMode?: "a" | "b";
  };
  evaluate: (
    values: [number, number, number],
    mode: "a" | "b",
    phase: number,
  ) => ScaleComputedResult;
}
