import { ScienceTopicMeta } from "../../types/science";
import { ASTRONOMY_SCALE_A } from "./specsAstronomyA";
import { ASTRONOMY_SCALE_B } from "./specsAstronomyB";
import { ASTRONOMY_SCALE_UNI } from "./specsAstronomyUni";
import { BIOLOGY_SCALE_A } from "./specsBiologyA";
import { BIOLOGY_SCALE_B } from "./specsBiologyB";
import { BIOLOGY_SCALE_UNI } from "./specsBiologyUni";
import { CHEMISTRY_SCALE_A } from "./specsChemistryA";
import { CHEMISTRY_SCALE_B } from "./specsChemistryB";
import { CHEMISTRY_SCALE_UNI } from "./specsChemistryUni";
import { CS_SCALE_A } from "./specsComputerScienceA";
import { CS_SCALE_B } from "./specsComputerScienceB";
import { CS_SCALE_SCHOOL } from "./specsComputerScienceSchool";
import { MATH_SCALE_A } from "./specsMathA";
import { MATH_SCALE_B } from "./specsMathB";
import { MATH_SCALE_UNI } from "./specsMathUni";
import { PHYSICS_SCALE_A } from "./specsPhysicsA";
import { PHYSICS_SCALE_B } from "./specsPhysicsB";
import { PHYSICS_SCALE_UNI } from "./specsPhysicsUni";
import { ScaleLabSpec } from "./typesScale";

export const ALL_SCALE_SPECS: ScaleLabSpec[] = [
  ...PHYSICS_SCALE_A,
  ...PHYSICS_SCALE_B,
  ...PHYSICS_SCALE_UNI,
  ...CHEMISTRY_SCALE_A,
  ...CHEMISTRY_SCALE_B,
  ...CHEMISTRY_SCALE_UNI,
  ...BIOLOGY_SCALE_A,
  ...BIOLOGY_SCALE_B,
  ...BIOLOGY_SCALE_UNI,
  ...MATH_SCALE_A,
  ...MATH_SCALE_B,
  ...MATH_SCALE_UNI,
  ...ASTRONOMY_SCALE_A,
  ...ASTRONOMY_SCALE_B,
  ...ASTRONOMY_SCALE_UNI,
  ...CS_SCALE_A,
  ...CS_SCALE_B,
  ...CS_SCALE_SCHOOL,
];

export const SCALE_TOPICS_META: ScienceTopicMeta[] = ALL_SCALE_SPECS.map((s) => s.meta);

export const SCALE_SPEC_MAP: Record<string, ScaleLabSpec> = Object.fromEntries(
  ALL_SCALE_SPECS.map((s) => [s.meta.id, s]),
);
