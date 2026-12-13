import React, { useEffect, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface SortingAlgorithmsIcsSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

type SortAlgo = "bubble" | "insertion" | "quick";

interface SortStep {
  arr: number[];
  compare: [number, number] | null;
  sortedCount: number;
  comparisons: number;
  swaps: number;
}

function buildSteps(initial: number[], algo: SortAlgo): SortStep[] {
  const a = [...initial];
  const n = a.length;
  const steps: SortStep[] = [
    { arr: [...a], compare: null, sortedCount: 0, comparisons: 0, swaps: 0 },
  ];
  let comparisons = 0;
  let swaps = 0;

  if (algo === "bubble") {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        comparisons++;
        steps.push({ arr: [...a], compare: [j, j + 1], sortedCount: i, comparisons, swaps });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          steps.push({ arr: [...a], compare: [j, j + 1], sortedCount: i, comparisons, swaps });
        }
      }
    }
  } else if (algo === "insertion") {
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        steps.push({ arr: [...a], compare: [j - 1, j], sortedCount: i, comparisons, swaps });
        if (a[j - 1] > a[j]) {
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          swaps++;
          steps.push({ arr: [...a], compare: [j - 1, j], sortedCount: i, comparisons, swaps });
          j--;
        } else {
          break;
        }
      }
    }
  } else {
    const qs = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const pivot = a[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        steps.push({ arr: [...a], compare: [j, hi], sortedCount: 0, comparisons, swaps });
        if (a[j] < pivot) {
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            steps.push({ arr: [...a], compare: [i, j], sortedCount: 0, comparisons, swaps });
          }
          i++;
        }
      }
      if (i !== hi) {
        [a[i], a[hi]] = [a[hi], a[i]];
        swaps++;
        steps.push({ arr: [...a], compare: [i, hi], sortedCount: 0, comparisons, swaps });
      }
      qs(lo, i - 1);
      qs(i + 1, hi);
    };
    qs(0, n - 1);
  }

  steps.push({ arr: [...a], compare: null, sortedCount: n, comparisons, swaps });
  return steps;
}

const DEFAULT_ARRAY = [68, 22, 85, 41, 14, 92, 53, 30, 74, 48, 19, 61];

export function SortingAlgorithmsIcsSim({ onSaveObservation }: SortingAlgorithmsIcsSimProps) {
  const topic = TOPIC_MAP["sorting-algorithms-ics"];
  const [algo, setAlgo] = useState<SortAlgo>("quick");
  const [baseArray, setBaseArray] = useState<number[]>(DEFAULT_ARRAY);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const steps = useMemo(() => buildSteps(baseArray, algo), [algo, baseArray]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const frame = steps[safeIdx];
  const isDone = safeIdx >= steps.length - 1;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((i) => Math.min(steps.length - 1, i + 1));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length]);

  const shuffleArray = () => {
    const next = [...baseArray];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setBaseArray(next);
    setStepIdx(0);
    setIsPlaying(true);
  };

  const complexityLabel = algo === "quick" ? "O(n log n)" : "O(n²)";

  const metrics: MetricSnapshot[] = [
    {
      label: "Algorithm",
      value:
        algo === "bubble" ? "Bubble Sort" : algo === "insertion" ? "Insertion Sort" : "Quick Sort",
      unit: complexityLabel,
    },
    { label: "Comparisons", value: `${frame.comparisons}`, unit: "ops" },
    { label: "Swaps", value: `${frame.swaps}`, unit: "moves" },
    {
      label: "Trace Step",
      value: `${safeIdx} / ${steps.length - 1}`,
      unit: isDone ? "Sorted" : "Running",
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      isPlaying={isPlaying}
      onTogglePlay={() => {
        if (isDone) setStepIdx(0);
        setIsPlaying((p) => !p);
      }}
      onStep={() => {
        setIsPlaying(false);
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      }}
      onReset={() => {
        setBaseArray(DEFAULT_ARRAY);
        setStepIdx(0);
        setIsPlaying(true);
      }}
      stageToolbarExtra={
        <button
          type="button"
          onClick={shuffleArray}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      }
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 580 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Sorting algorithm bar array visualizer"
          >
            <text x="16" y="22" className="fill-slate-200 text-[11px] font-mono">
              ICS Sorting Lab · {algo.toUpperCase()} ({complexityLabel}) · Comparisons=
              {frame.comparisons} · Swaps={frame.swaps}
            </text>

            {frame.arr.map((val, idx) => {
              const barW = 34;
              const gap = 10;
              const x = 32 + idx * (barW + gap);
              const h = (val / 100) * 188;
              const y = 236 - h;
              const isCompared =
                frame.compare && (frame.compare[0] === idx || frame.compare[1] === idx);
              const fill = isDone ? "#10B981" : isCompared ? "#F59E0B" : "#38BDF8";
              return (
                <g key={idx}>
                  <rect x={x} y={y} width={barW} height={h} rx="5" fill={fill} fillOpacity="0.88" />
                  <text
                    x={x + barW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-slate-200 text-[10.5px] font-mono font-semibold"
                  >
                    {val}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="254"
                    textAnchor="middle"
                    className="fill-slate-500 text-[9.5px] font-mono"
                  >
                    [{idx}]
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Asymptotic Growth: O(n log n) vs. O(n²) Operations at Scale
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">n = 12..1,000 items</span>
          </div>
          <svg
            viewBox="0 0 600 120"
            className="w-full h-28 block"
            role="img"
            aria-label="Big-O growth comparison"
          >
            {[
              { n: 100, quad: 10000, nlogn: 664 },
              { n: 500, quad: 250000, nlogn: 4483 },
              { n: 1000, quad: 1000000, nlogn: 9966 },
            ].map((row, i) => (
              <g key={row.n}>
                <text x="16" y={28 + i * 32} className="fill-slate-400 text-[10.5px] font-mono">
                  n = {row.n}:
                </text>
                <rect
                  x="96"
                  y={16 + i * 32}
                  width={(row.quad / 1000000) * 320}
                  height="10"
                  rx="3"
                  fill="#F43F5E"
                />
                <rect
                  x="96"
                  y={29 + i * 32}
                  width={Math.max(5, (row.nlogn / 1000000) * 320)}
                  height="10"
                  rx="3"
                  fill="#10B981"
                />
                <text x="430" y={28 + i * 32} className="fill-slate-300 text-[10px] font-mono">
                  n²={row.quad.toLocaleString()} vs n log n={row.nlogn.toLocaleString()}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Sorting Algorithm
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {(["bubble", "insertion", "quick"] as SortAlgo[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    setAlgo(a);
                    setStepIdx(0);
                    setIsPlaying(true);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    algo === a
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Step Timeline</span>
              <span className="font-mono text-[var(--foreground)]">
                {safeIdx} / {steps.length - 1}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={steps.length - 1}
              step={1}
              value={safeIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${algo.toUpperCase()} Sort (${complexityLabel})`}
      dynamicInsightBody={
        algo === "quick"
          ? `Quick Sort partitions elements around a pivot recursively, needing only ${steps[steps.length - 1].comparisons} comparisons on this 12-item array.`
          : `Quadratic ${algo} sort scans adjacent pairs repeatedly (${steps[steps.length - 1].comparisons} comparisons here), slowing sharply as n grows.`
      }
      observationSummary={`${algo} sort on ${baseArray.length} items -> ${steps[steps.length - 1].comparisons} comparisons, ${steps[steps.length - 1].swaps} swaps`}
      onSaveObservation={onSaveObservation}
    />
  );
}
