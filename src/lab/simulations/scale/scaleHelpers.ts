import { Discipline, EducationLevel } from "../../types/science";
import { ScaleLabSpec, ScaleSceneKind } from "./typesScale";

export interface CompactSpecInput {
  id: string;
  title: string;
  discipline: Discipline;
  level: EducationLevel;
  subfield: string;
  equation: string;
  summary: string;
  keyTakeaway: string;
  scene: ScaleSceneKind;
  animated?: boolean;
  c1: [string, number, number, number, string, number];
  c2: [string, number, number, number, string, number];
  c3?: [string, number, number, number, string, number];
  mode?: [string, string];
  calc: (
    v1: number,
    v2: number,
    v3: number,
    mode: "a" | "b",
  ) => {
    m: [string, string, string?][];
    r1: number;
    r2: number;
    ang?: number;
    curve: (x: number) => number;
    axes: [string, string];
    state: string;
    title: string;
    body: string;
    sum: string;
    color?: string;
  };
}

export function buildScaleSpec(r: CompactSpecInput): ScaleLabSpec {
  return {
    meta: {
      id: r.id,
      title: r.title,
      discipline: r.discipline,
      level: r.level,
      subfield: r.subfield,
      equation: r.equation,
      summary: r.summary,
      keyTakeaway: r.keyTakeaway,
    },
    scene: r.scene,
    animated: r.animated ?? true,
    controls: [
      {
        label: r.c1[0],
        min: r.c1[1],
        max: r.c1[2],
        step: r.c1[3],
        unit: r.c1[4],
        defaultValue: r.c1[5],
      },
      {
        label: r.c2[0],
        min: r.c2[1],
        max: r.c2[2],
        step: r.c2[3],
        unit: r.c2[4],
        defaultValue: r.c2[5],
      },
      ...(r.c3
        ? [
            {
              label: r.c3[0],
              min: r.c3[1],
              max: r.c3[2],
              step: r.c3[3],
              unit: r.c3[4],
              defaultValue: r.c3[5],
            },
          ]
        : []),
    ] as ScaleLabSpec["controls"],
    ...(r.mode ? { modeToggle: { labelA: r.mode[0], labelB: r.mode[1], defaultMode: "a" } } : {}),
    evaluate: ([v1, v2, v3], mode) => {
      const res = r.calc(v1, v2, v3, mode);
      const pts: number[] = [];
      for (let i = 0; i <= 20; i++) {
        pts.push(res.curve(i / 20));
      }
      return {
        metrics: res.m.map(([label, value, unit]) => ({ label, value, unit })),
        insightTitle: res.title,
        insightBody: res.body,
        summary: res.sum,
        stage: {
          primaryRatio: Math.max(0.05, Math.min(0.98, res.r1)),
          secondaryRatio: Math.max(0.05, Math.min(0.98, res.r2)),
          angleDeg: res.ang,
          curvePoints: pts,
          curveLabels: res.axes,
          stateText: res.state,
          accentHex: res.color,
        },
      };
    },
  };
}
