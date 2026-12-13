import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface StellarHrDiagramSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const STAGES = [
  { id: "ms", label: "Main Sequence" },
  { id: "giant", label: "Red Giant / Supergiant" },
  { id: "remnant", label: "White Dwarf / Remnant" },
] as const;

function tempToStarColor(tempK: number) {
  if (tempK > 15000) return "#93C5FD";
  if (tempK > 7500) return "#E0F2FE";
  if (tempK > 5200) return "#FEF08A";
  if (tempK > 3900) return "#FDBA74";
  return "#F87171";
}

export function StellarHrDiagramSim({ onSaveObservation }: StellarHrDiagramSimProps) {
  const topic = TOPIC_MAP["stellar-hr-diagram"];
  const [massSolar, setMassSolar] = useState(1.0); // 0.3 .. 20 M_sun
  const [stage, setStage] = useState<(typeof STAGES)[number]["id"]>("ms");

  const star = useMemo(() => {
    const msL = Math.pow(massSolar, 3.5);
    const msT = 5778 * Math.pow(massSolar, 0.54);
    const lifetimeGyr = 10 / Math.pow(massSolar, 2.5);

    if (stage === "ms") {
      const r = Math.pow(massSolar, 0.78);
      return {
        tempK: Math.min(34000, Math.round(msT)),
        lumSolar: msL,
        radiusSolar: r,
        spectral:
          msT > 25000 ? "O/B Blue" : msT > 7500 ? "A/F White" : msT > 5000 ? "G Yellow" : "K/M Red",
        lifetimeGyr,
      };
    }
    if (stage === "giant") {
      const lum = Math.max(120, msL * (massSolar > 6 ? 18 : 240));
      const t = massSolar > 8 ? 3800 : 3400;
      const r = Math.sqrt(lum) * Math.pow(5778 / t, 2);
      return {
        tempK: t,
        lumSolar: lum,
        radiusSolar: r,
        spectral: massSolar > 8 ? "Red Supergiant" : "Red Giant (RGB/AGB)",
        lifetimeGyr,
      };
    }
    // Remnant: White Dwarf (if <8 M_sun) or Neutron Star / Core collapse (<> 8)
    if (massSolar <= 8) {
      return {
        tempK: 22000,
        lumSolar: 0.012,
        radiusSolar: 0.01,
        spectral: "White Dwarf (Carbon/Oxygen)",
        lifetimeGyr,
      };
    }
    return {
      tempK: 32000,
      lumSolar: 0.004,
      radiusSolar: 0.002,
      spectral: "Supernova → Neutron / BH",
      lifetimeGyr,
    };
  }, [massSolar, stage]);

  // Map (T, L) onto H-R Diagram (X inverted: hot 35,000K left -> cool 2,800K right; Y log10(L))
  const mapHrX = (t: number) =>
    44 +
    ((Math.log10(35000) - Math.log10(Math.max(2800, Math.min(35000, t)))) /
      (Math.log10(35000) - Math.log10(2800))) *
      520;
  const mapHrY = (l: number) =>
    132 - ((Math.log10(Math.max(1e-3, Math.min(1e6, l))) + 3) / 9) * 106;

  const msTrack = useMemo(() => {
    const pts: string[] = [];
    [0.25, 0.5, 1.0, 2.0, 5.0, 12.0, 22.0].forEach((m, i) => {
      const t = 5778 * Math.pow(m, 0.54);
      const l = Math.pow(m, 3.5);
      pts.push(`${i === 0 ? "M" : "L"} ${mapHrX(t).toFixed(1)} ${mapHrY(l).toFixed(1)}`);
    });
    return pts.join(" ");
  }, []);

  const starCol = tempToStarColor(star.tempK);
  const visualR = Math.max(
    8,
    Math.min(82, 16 + Math.log10(Math.max(0.005, star.radiusSolar) * 20) * 18),
  );

  const metrics: MetricSnapshot[] = [
    { label: "Surface Temp (T)", value: star.tempK.toLocaleString(), unit: "K" },
    {
      label: "Luminosity (L/L☉)",
      value:
        star.lumSolar >= 10 ? Math.round(star.lumSolar).toLocaleString() : star.lumSolar.toFixed(3),
      unit: "L☉",
    },
    {
      label: "Radius (R/R☉)",
      value:
        star.radiusSolar >= 10
          ? Math.round(star.radiusSolar).toString()
          : star.radiusSolar.toFixed(2),
      unit: "R☉",
    },
    {
      label: "MS Lifetime",
      value:
        star.lifetimeGyr >= 1
          ? star.lifetimeGyr.toFixed(1)
          : `${Math.round(star.lifetimeGyr * 1000)} Myr`,
      unit: star.lifetimeGyr >= 1 ? "Gyr" : undefined,
    },
  ];

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setMassSolar(1.0);
        setStage("ms");
      }}
      canvasStage={
        <div className="w-full h-[290px] sm:h-[320px] bg-slate-950 flex items-center justify-around px-6">
          {/* Star disk preview */}
          <svg
            viewBox="0 0 300 240"
            className="w-64 h-60"
            role="img"
            aria-label="Star photosphere visualization"
          >
            <circle cx="150" cy="120" r={visualR + 18} fill={starCol} fillOpacity="0.16" />
            <circle cx="150" cy="120" r={visualR} fill={starCol} />
            <text x="150" y="226" textAnchor="middle" className="fill-slate-200 text-xs font-mono">
              {star.spectral} · {massSolar.toFixed(1)} M☉
            </text>
          </svg>

          <div className="hidden sm:block text-xs font-mono text-slate-300 space-y-2 max-w-[240px]">
            <div className="text-amber-300 font-semibold">Core Fusion State</div>
            <div>
              {stage === "ms"
                ? "Hydrostatic equilibrium: core H → He fusion balances inward gravity."
                : stage === "giant"
                  ? "Core H exhausted; shell burning inflates outer envelope while core fuses He/C."
                  : massSolar <= 8
                    ? "Electron degeneracy pressure supports inert C/O white dwarf cooling into darkness."
                    : "Iron core collapse triggers Type II supernova explosion."}
            </div>
          </div>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Hertzsprung–Russell (H–R) Diagram (Hot Left ← Temp → Cool Right)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">{star.spectral}</span>
          </div>
          <svg
            viewBox="0 0 600 148"
            className="w-full h-32 block"
            role="img"
            aria-label="Hertzsprung-Russell diagram"
          >
            <line x1="44" y1="18" x2="44" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <line x1="44" y1="132" x2="574" y2="132" stroke="currentColor" strokeOpacity="0.4" />
            <path
              d={msTrack}
              fill="none"
              stroke="#64748B"
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
            <circle
              cx={mapHrX(star.tempK)}
              cy={mapHrY(star.lumSolar)}
              r="6.5"
              fill={starCol}
              stroke="#0F172A"
              strokeWidth="2"
            />
            <text x="44" y="144" className="fill-sky-400 text-[10px] font-mono">
              35,000 K (O)
            </text>
            <text
              x="309"
              y="144"
              textAnchor="middle"
              className="fill-amber-400 text-[10px] font-mono"
            >
              5,800 K (Sun)
            </text>
            <text x="574" y="144" textAnchor="end" className="fill-rose-400 text-[10px] font-mono">
              2,800 K (M)
            </text>
          </svg>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Initial Stellar Mass (M / M☉)
              </span>
              <span className="font-mono text-[var(--foreground)]">{massSolar.toFixed(1)} M☉</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={20.0}
              step={0.3}
              value={massSolar}
              onChange={(e) => setMassSolar(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>
          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">
              Evolutionary Stage
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--parchment)] rounded-lg">
              {STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStage(s.id)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer truncate ${
                    stage === s.id
                      ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {s.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={`${massSolar.toFixed(1)} M☉ · ${star.spectral}`}
      dynamicInsightBody={`Because luminosity scales as M³·⁵ while fuel supply scales as M, a ${massSolar.toFixed(
        1,
      )} M☉ star burns through main-sequence hydrogen in ${
        star.lifetimeGyr >= 1
          ? `${star.lifetimeGyr.toFixed(1)} billion years`
          : `${Math.round(star.lifetimeGyr * 1000)} million years`
      }.`}
      observationSummary={`${massSolar.toFixed(1)} M☉ (${stage}) -> T=${star.tempK}K, L=${star.lumSolar.toFixed(2)} L☉`}
      onSaveObservation={onSaveObservation}
    />
  );
}
