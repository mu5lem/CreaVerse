import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface DigestiveSystemEnzymesSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const ORGANS = [
  {
    name: "Mouth",
    optimalPh: 7.0,
    enzyme: "Salivary Amylase",
    substrate: "Starch → Maltose",
    color: "#38BDF8",
  },
  {
    name: "Stomach",
    optimalPh: 2.0,
    enzyme: "Pepsin + HCl",
    substrate: "Protein → Peptides",
    color: "#F97316",
  },
  {
    name: "Small Intestine",
    optimalPh: 8.0,
    enzyme: "Trypsin & Lipase",
    substrate: "Lipids/Peptides → Monomers",
    color: "#10B981",
  },
];

export function DigestiveSystemEnzymesSim({ onSaveObservation }: DigestiveSystemEnzymesSimProps) {
  const topic = TOPIC_MAP["digestive-system-enzymes"];
  const [organIdx, setOrganIdx] = useState(1);
  const [testPh, setTestPh] = useState(2.0);
  const [tempC, setTempC] = useState(37);

  const organ = ORGANS[organIdx];

  const activityFor = (optPh: number, ph: number, t: number) => {
    const phFactor = Math.exp(-Math.pow(ph - optPh, 2) / 2.2);
    const tempFactor =
      t > 52 ? Math.max(0, 1 - (t - 52) / 14) : Math.exp(-Math.pow(t - 37, 2) / 220);
    return Math.round(phFactor * tempFactor * 100);
  };

  const activePct = activityFor(organ.optimalPh, testPh, tempC);

  const activityCurve = useMemo(() => {
    const pts: string[] = [];
    for (let ph = 1; ph <= 11; ph += 0.25) {
      const act = activityFor(organ.optimalPh, ph, tempC);
      const x = 44 + ((ph - 1) / 10) * 530;
      const y = 132 - (act / 100) * 106;
      pts.push(`${ph === 1 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [organ.optimalPh, tempC]);

  const metrics: MetricSnapshot[] = [
    { label: "Active Organ", value: organ.name, unit: undefined },
    { label: "Enzyme", value: organ.enzyme.split(" ")[0], unit: undefined },
    { label: "Chamber pH", value: testPh.toFixed(1), unit: "pH" },
    { label: "Digestion Activity", value: `${activePct}%`, unit: undefined },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setOrganIdx(1);
        setTestPh(2.0);
        setTempC(37);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Digestive enzyme reaction test tube"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              {organ.name}: {organ.enzyme} ({organ.substrate}) · {activePct}% Activity
            </text>

            {/* 3 Organ Stations on Left */}
            {ORGANS.map((o, idx) => {
              const selected = idx === organIdx;
              const yPos = 66 + idx * 66;
              return (
                <g
                  key={o.name}
                  onClick={() => {
                    setOrganIdx(idx);
                    setTestPh(o.optimalPh);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x="26"
                    y={yPos}
                    width="180"
                    height="50"
                    rx="12"
                    fill={selected ? "rgba(56, 189, 248, 0.16)" : "#0F172A"}
                    stroke={selected ? o.color : "#334155"}
                    strokeWidth={selected ? 2 : 1.2}
                  />
                  <text x="42" y={yPos + 22} className="fill-white text-[12px] font-bold">
                    {o.name}
                  </text>
                  <text x="42" y={yPos + 38} className="fill-slate-400 text-[10px] font-mono">
                    {o.enzyme} (pH {o.optimalPh})
                  </text>
                </g>
              );
            })}

            {/* Right: Enzymatic Cleavage Visualization */}
            <g transform="translate(245, 58)">
              <rect
                x="0"
                y="0"
                width="285"
                height="196"
                rx="16"
                fill="#0F172A"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <text
                x="142"
                y="26"
                textAnchor="middle"
                className="fill-slate-300 text-[11px] font-mono"
              >
                {tempC > 55
                  ? "ENZYME DENATURED (>55 °C)"
                  : activePct > 60
                    ? "Rapid Nutrient Breakdown"
                    : "Low Activity (Suboptimal pH/Temp)"}
              </text>

              {/* Polymer chains vs cleaved monomers */}
              {Array.from({ length: 6 }).map((_, i) => {
                const broken = i < Math.round((activePct / 100) * 6);
                const yRow = 56 + i * 22;
                return broken ? (
                  <g key={i}>
                    <circle cx="80" cy={yRow} r="6" fill={organ.color} />
                    <circle cx="142" cy={yRow} r="6" fill={organ.color} />
                    <circle cx="204" cy={yRow} r="6" fill={organ.color} />
                  </g>
                ) : (
                  <g key={i}>
                    <line x1="88" y1={yRow} x2="196" y2={yRow} stroke="#64748B" strokeWidth="3" />
                    <circle cx="88" cy={yRow} r="6" fill="#94A3B8" />
                    <circle cx="142" cy={yRow} r="6" fill="#94A3B8" />
                    <circle cx="196" cy={yRow} r="6" fill="#94A3B8" />
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              {organ.enzyme} Activity Curve Across pH 1 – 11 (at {tempC} °C)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Activity: {activePct}%
            </span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Digestive enzyme pH curve"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path d={activityCurve} fill="none" stroke={organ.color} strokeWidth="2.4" />
            <circle
              cx={44 + ((testPh - 1) / 10) * 530}
              cy={132 - (activePct / 100) * 106}
              r="5.5"
              fill="var(--ember)"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-slate-400 text-[10px] font-mono">
              pH 1 (Acidic)
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              pH 6
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              pH 11 (Alkaline)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Digestive Organ
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {ORGANS.map((o, idx) => (
                <button
                  key={o.name}
                  type="button"
                  onClick={() => {
                    setOrganIdx(idx);
                    setTestPh(o.optimalPh);
                  }}
                  className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    organIdx === idx
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {o.name}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Chamber pH Level</span>
              <span className="font-mono text-[var(--foreground)]">pH {testPh.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={11.0}
              step={0.5}
              value={testPh}
              onChange={(e) => setTestPh(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">Incubation Temperature</span>
              <span className="font-mono text-[var(--foreground)]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={10}
              max={65}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        tempC > 55 ? "Thermal Denaturation" : `${organ.enzyme} Optimal pH = ${organ.optimalPh}`
      }
      dynamicInsightBody={
        tempC > 55
          ? `Heating above 55 °C unfolds ${organ.enzyme}'s 3D active site, collapsing digestion to ${activePct}%.`
          : `${organ.enzyme} peaks near pH ${organ.optimalPh} (${organ.substrate}). At pH ${testPh.toFixed(1)} and ${tempC} °C, digestion rate is ${activePct}%.`
      }
      observationSummary={`${organ.name} (${organ.enzyme}), pH=${testPh}, T=${tempC}C -> ${activePct}%`}
      onSaveObservation={onSaveObservation}
    />
  );
}
