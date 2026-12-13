import React, { useMemo, useState } from "react";
import { SimulationShell } from "../components/SimulationShell";
import { TOPIC_MAP } from "../data/topics";
import { MetricSnapshot } from "../types/science";

interface PhotoionizationSpectraSimProps {
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function wavelengthToColor(nm: number): string {
  if (nm < 380) return "#8B5CF6"; // UV
  if (nm < 450) return "#6366F1"; // Violet
  if (nm < 495) return "#3B82F6"; // Blue
  if (nm < 570) return "#10B981"; // Green
  if (nm < 590) return "#EAB308"; // Yellow
  if (nm < 620) return "#F97316"; // Orange
  if (nm <= 750) return "#EF4444"; // Red
  return "#FB7185"; // IR
}

export function PhotoionizationSpectraSim({ onSaveObservation }: PhotoionizationSpectraSimProps) {
  const topic = TOPIC_MAP["photoionization-spectra"];
  const [nInitial, setNInitial] = useState(3);
  const [nFinal, setNFinal] = useState(2);

  const calc = useMemo(() => {
    const valid = nInitial > nFinal;
    const high = Math.max(nInitial, nFinal);
    const low = Math.min(nInitial, nFinal);
    const eHigh = -13.6 / (high * high);
    const eLow = -13.6 / (low * low);
    const deltaE = high === low ? 0 : eHigh - eLow; // positive eV
    // Rydberg R_H = 1.097373e7 m^-1 -> lambda in nm
    const lambdaNm = deltaE > 0 ? 1239.84 / deltaE : 0;
    const series =
      low === 1
        ? "Lyman Series (UV)"
        : low === 2
          ? "Balmer Series (Visible)"
          : low === 3
            ? "Paschen Series (IR)"
            : "Brackett Series (IR)";
    const band =
      lambdaNm === 0
        ? "No Transition"
        : lambdaNm < 380
          ? "Ultraviolet (UV)"
          : lambdaNm <= 750
            ? "Visible Photon"
            : "Infrared (IR)";
    return {
      valid,
      deltaE,
      lambdaNm,
      series,
      band,
      color: wavelengthToColor(lambdaNm),
    };
  }, [nFinal, nInitial]);

  const metrics: MetricSnapshot[] = [
    { label: "Transition", value: `n=${nInitial} → n=${nFinal}`, unit: undefined },
    { label: "Photon Energy ΔE", value: calc.deltaE.toFixed(2), unit: "eV" },
    {
      label: "Wavelength (λ)",
      value: calc.lambdaNm > 0 ? calc.lambdaNm.toFixed(1) : "—",
      unit: calc.lambdaNm > 0 ? "nm" : "",
    },
    { label: "Spectral Band", value: calc.band, unit: undefined },
  ];

  // Energy level Y coordinates on SVG (-13.6 eV at bottom y=245, 0 eV at top y=45)
  const levelY = (n: number) => {
    const e = -13.6 / (n * n);
    return 45 + (-e / 13.6) * 200;
  };

  return (
    <SimulationShell
      topic={topic}
      onReset={() => {
        setNInitial(3);
        setNFinal(2);
      }}
      canvasStage={
        <div className="bg-[#090F1D] p-3 sm:p-4">
          <svg
            viewBox="0 0 560 280"
            className="w-full h-[270px] sm:h-[300px] block"
            role="img"
            aria-label="Hydrogen Bohr energy level diagram and emitted photon"
          >
            <text x="16" y="20" className="fill-slate-200 text-[11px] font-mono">
              Hydrogen Energy Ladder (E_n = −13.6 / n² eV) ·{" "}
              {calc.lambdaNm > 0 ? calc.series : "Select n_i ≠ n_f"}
            </text>

            {/* Bohr Energy Levels n = 1..6 */}
            {[1, 2, 3, 4, 5, 6].map((n) => {
              const y = levelY(n);
              const e = -13.6 / (n * n);
              const isStart = n === nInitial;
              const isEnd = n === nFinal;
              return (
                <g key={n}>
                  <line
                    x1="78"
                    y1={y}
                    x2="310"
                    y2={y}
                    stroke={isStart ? "#38BDF8" : isEnd ? "#10B981" : "#475569"}
                    strokeWidth={isStart || isEnd ? 2.4 : 1.2}
                  />
                  <text
                    x="68"
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-300 text-[10px] font-mono"
                  >
                    n={n}
                  </text>
                  <text x="318" y={y + 3} className="fill-slate-400 text-[9.5px] font-mono">
                    {e.toFixed(2)} eV
                  </text>
                </g>
              );
            })}

            {/* Ionization Continuum */}
            <line
              x1="78"
              y1="45"
              x2="310"
              y2="45"
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text x="318" y="48" className="fill-slate-400 text-[9.5px] font-mono">
              0.00 eV (n=∞)
            </text>

            {/* Transition Arrow & Emitted/Absorbed Photon Wave */}
            {nInitial !== nFinal && (
              <>
                <line
                  x1="194"
                  y1={levelY(nInitial)}
                  x2="194"
                  y2={levelY(nFinal)}
                  stroke={calc.color}
                  strokeWidth="3"
                />
                <circle cx="194" cy={levelY(nInitial)} r="5" fill="#38BDF8" />
                <circle cx="194" cy={levelY(nFinal)} r="5" fill="#10B981" />

                {/* Emitted Photon Badge */}
                <rect
                  x="392"
                  y="96"
                  width="142"
                  height="84"
                  rx="10"
                  fill="#0F172A"
                  stroke={calc.color}
                  strokeWidth="2"
                />
                <text
                  x="463"
                  y="118"
                  textAnchor="middle"
                  className="fill-slate-200 text-[11px] font-mono font-semibold"
                >
                  {nInitial > nFinal ? "EMITTED PHOTON" : "ABSORBED PHOTON"}
                </text>
                <text
                  x="463"
                  y="139"
                  textAnchor="middle"
                  fill={calc.color}
                  className="text-[15px] font-mono font-bold"
                >
                  λ = {calc.lambdaNm.toFixed(1)} nm
                </text>
                <text
                  x="463"
                  y="158"
                  textAnchor="middle"
                  className="fill-slate-300 text-[10px] font-mono"
                >
                  ΔE = {calc.deltaE.toFixed(2)} eV
                </text>
                <text
                  x="463"
                  y="172"
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px] font-mono"
                >
                  {calc.band}
                </text>
              </>
            )}
          </svg>
        </div>
      }
      secondaryChart={
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Balmer Visible Line Spectrum (400–700 nm)
            </h3>
            <span className="text-xs font-mono text-[var(--ember-text)]">
              Hα 656 · Hβ 486 · Hγ 434 · Hδ 410 nm
            </span>
          </div>
          <div className="relative h-12 rounded-xl bg-[#070B16] border border-[var(--border)] overflow-hidden">
            {[
              { nm: 410.2, label: "Hδ" },
              { nm: 434.0, label: "Hγ" },
              { nm: 486.1, label: "Hβ" },
              { nm: 656.3, label: "Hα" },
            ].map((line) => {
              const pct = ((line.nm - 380) / (720 - 380)) * 100;
              const isMatch = Math.abs(calc.lambdaNm - line.nm) < 2;
              return (
                <div
                  key={line.label}
                  className="absolute top-0 bottom-0 transition-all"
                  style={{
                    left: `${pct}%`,
                    width: isMatch ? "4px" : "2px",
                    backgroundColor: wavelengthToColor(line.nm),
                    opacity: isMatch ? 1 : 0.45,
                  }}
                >
                  <span className="absolute bottom-1 left-1.5 text-[9px] font-mono text-slate-300 whitespace-nowrap">
                    {line.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <>
          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Initial Quantum Shell (n_i)
              </span>
              <span className="font-mono text-[var(--foreground)]">n = {nInitial}</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={nInitial}
              onChange={(e) => setNInitial(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">
                Final Quantum Shell (n_f)
              </span>
              <span className="font-mono text-[var(--foreground)]">n = {nFinal}</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={nFinal}
              onChange={(e) => setNFinal(Number(e.target.value))}
              className="w-full sci-slider"
            />
          </label>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[
              { label: "Lyman α", ni: 2, nf: 1 },
              { label: "Balmer Hα", ni: 3, nf: 2 },
              { label: "Balmer Hβ", ni: 4, nf: 2 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setNInitial(preset.ni);
                  setNFinal(preset.nf);
                }}
                className="py-1.5 px-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </>
      }
      metrics={metrics}
      dynamicInsightTitle={
        nInitial === nFinal ? "Same Orbit — Zero Photon Change" : `${calc.series}`
      }
      dynamicInsightBody={
        nInitial === nFinal
          ? "Move n_i and n_f to different energy levels to trigger photon emission (n_i > n_f) or absorption (n_i < n_f)."
          : `${nInitial > nFinal ? "Dropping" : "Jumping"} between n=${nInitial} and n=${nFinal} changes electron energy by ${calc.deltaE.toFixed(2)} eV, producing a ${calc.band.toLowerCase()} line at ${calc.lambdaNm.toFixed(1)} nm.`
      }
      observationSummary={`H-Spectrum: n${nInitial}->n${nFinal}, dE=${calc.deltaE.toFixed(2)}eV, lambda=${calc.lambdaNm.toFixed(1)}nm (${calc.series})`}
      onSaveObservation={onSaveObservation}
    />
  );
}
