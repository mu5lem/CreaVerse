import React, { useEffect, useMemo, useRef, useState } from "react";
import { SimulationShell } from "../../components/SimulationShell";
import { MetricSnapshot } from "../../types/science";
import { SCALE_SPEC_MAP } from "./topicsScale300";
import { ScaleControlDef, ScaleLabSpec, ScaleSceneKind } from "./typesScale";

interface ScaleLabRendererProps {
  topicId: string;
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const DEFAULT_ACCENT: Record<ScaleLabSpec["meta"]["discipline"], string> = {
  Physics: "#38bdf8",
  Chemistry: "#34d399",
  Biology: "#a3e635",
  Mathematics: "#f59e0b",
  Astronomy: "#a78bfa",
  "Computer Science": "#22d3ee",
};

function renderSceneVisual(
  scene: ScaleSceneKind,
  r1: number,
  r2: number,
  ang: number,
  phase: number,
  accent: string,
  stateText: string,
  mode: "a" | "b",
) {
  const pulse = Math.sin(phase);
  const rawLoop = (phase / (Math.PI * 2)) % 1;
  const loop = Number.isFinite(rawLoop) ? (rawLoop + 1) % 1 : 0;

  switch (scene) {
    case "kinematics_motion": {
      const rampAngle = Math.min(48, Math.max(8, ang || r2 * 42));
      const rad = (rampAngle * Math.PI) / 180;
      const run = 290;
      const rise = Math.min(180, Math.tan(rad) * run * 0.55);
      const bx = 130 + run * Math.min(0.85, 0.15 + r1 * 0.65);
      const by = 248 - rise * (1 - Math.min(0.85, 0.15 + r1 * 0.65));
      const slideX = 130 + run * ((loop * 0.78 + 0.1) % 0.85);
      const slideY = 248 - rise * (1 - ((loop * 0.78 + 0.1) % 0.85));
      return (
        <g>
          <line x1="80" y1="252" x2="540" y2="252" stroke="#475569" strokeWidth="2.5" />
          <polygon
            points={`130,252 ${130 + run},252 130,${252 - rise}`}
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth="1.6"
          />
          <g
            transform={`translate(${slideX}, ${slideY - 12}) rotate(${(Math.atan2(rise, run) * 180) / Math.PI})`}
          >
            <rect
              x="-18"
              y="-12"
              width="36"
              height="24"
              rx="4"
              fill={accent}
              fillOpacity="0.9"
              stroke="#f8fafc"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="0" r="3" fill="#0f172a" />
          </g>
          <line
            x1={bx}
            y1={by}
            x2={bx + 54 * r1}
            y2={by + 28 * r1}
            stroke="#fbbf24"
            strokeWidth="2.5"
            markerEnd="url(#arrow-scale)"
          />
          <text x="148" y="275" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Angle/Ratio: {rampAngle.toFixed(0)}°
          </text>
          <text x="380" y="64" fill={accent} fontSize="12" fontFamily="monospace">
            {stateText}
          </text>
        </g>
      );
    }

    case "wave_optics": {
      const freq = 1.5 + r1 * 3.5;
      const amp = 16 + r2 * 44;
      const pts: string[] = [];
      for (let i = 0; i <= 70; i++) {
        const x = 60 + i * 7.2;
        const y =
          160 +
          Math.sin(i * 0.18 * freq - phase * 1.8) * amp * (mode === "b" ? Math.cos(i * 0.06) : 1);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return (
        <g>
          <line
            x1="60"
            y1="160"
            x2="564"
            y2="160"
            stroke="#334155"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />
          <line x1="60" y1={160 - amp} x2="564" y2={160 - amp} stroke="#1e293b" strokeWidth="1" />
          <line x1="60" y1={160 + amp} x2="564" y2={160 + amp} stroke="#1e293b" strokeWidth="1" />
          <polyline
            points={pts.join(" ")}
            fill="none"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle
            cx={60 + 28 * 7.2}
            cy={160 + Math.sin(28 * 0.18 * freq - phase * 1.8) * amp}
            r="5.5"
            fill="#f8fafc"
            stroke={accent}
            strokeWidth="2"
          />
          <text x="64" y="48" fill={accent} fontSize="12" fontFamily="monospace">
            {stateText}
          </text>
        </g>
      );
    }

    case "circuit_field": {
      const dotCount = 8;
      const dots = Array.from({ length: dotCount }, (_, i) => {
        const p = (i / dotCount + loop * (0.3 + r1 * 1.4)) % 1;
        let cx = 140,
          cy = 80;
        if (p < 0.25) {
          cx = 140 + (p / 0.25) * 340;
          cy = 80;
        } else if (p < 0.5) {
          cx = 480;
          cy = 80 + ((p - 0.25) / 0.25) * 160;
        } else if (p < 0.75) {
          cx = 480 - ((p - 0.5) / 0.25) * 340;
          cy = 240;
        } else {
          cx = 140;
          cy = 240 - ((p - 0.75) / 0.25) * 160;
        }
        return { cx, cy, i };
      });
      return (
        <g>
          <rect
            x="140"
            y="80"
            width="340"
            height="160"
            rx="12"
            fill="none"
            stroke="#475569"
            strokeWidth="3"
          />
          <rect
            x="122"
            y="135"
            width="36"
            height="50"
            rx="6"
            fill="#0f172a"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <text
            x="140"
            y="165"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="12"
            fontFamily="monospace"
          >
            EMF
          </text>
          <path
            d="M270 80l10-12 14 24 14-24 14 24 14-24 10 12"
            fill="none"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle
            cx="480"
            cy="160"
            r={16 + r2 * 8}
            fill={accent}
            fillOpacity={0.18 + r1 * 0.45}
            stroke={accent}
            strokeWidth="2"
          />
          {dots.map((d) => (
            <circle key={d.i} cx={d.cx} cy={d.cy} r="4.2" fill="#38bdf8" />
          ))}
          <text
            x="310"
            y="165"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "thermo_fluid": {
      const level = 230 - r1 * 125;
      const agitate = 2 + r2 * 8;
      return (
        <g>
          <rect
            x="180"
            y="75"
            width="240"
            height="175"
            rx="10"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="2.5"
          />
          <rect
            x="184"
            y={level}
            width="232"
            height={246 - level}
            rx="6"
            fill={accent}
            fillOpacity="0.28"
          />
          <rect
            x="184"
            y={Math.max(82, level - 14)}
            width="232"
            height="12"
            rx="3"
            fill="#94a3b8"
          />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 205 + ((i * 37) % 190) + Math.sin(phase * 1.4 + i) * agitate;
            const y =
              level +
              16 +
              ((i * 29) % Math.max(25, 225 - level)) +
              Math.cos(phase * 1.7 + i) * agitate * 0.6;
            return <circle key={i} cx={x} cy={Math.min(240, y)} r="4" fill={accent} />;
          })}
          <path
            d="M230 268q15-10 30 0t30 0 30 0"
            stroke="#f97316"
            strokeWidth={1.5 + r2 * 2.5}
            fill="none"
            strokeLinecap="round"
          />
          <text
            x="300"
            y="54"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "reaction_vessel": {
      const fillH = 60 + r1 * 115;
      return (
        <g>
          <path
            d="M225 70h150l-16 32v130a16 16 0 0 1-16 16H257a16 16 0 0 1-16-16V102z"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="2.5"
          />
          <rect
            x="245"
            y={244 - fillH}
            width="110"
            height={fillH}
            rx="8"
            fill={accent}
            fillOpacity="0.34"
          />
          {Array.from({ length: 10 }, (_, i) => {
            const bx = 260 + ((i * 19) % 85);
            const by = 236 - ((loop * 110 + i * 24) % Math.max(25, fillH));
            return (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r={2.5 + r2 * 2.5}
                fill="#e2e8f0"
                fillOpacity="0.65"
              />
            );
          })}
          <text
            x="300"
            y="52"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "energy_orbital": {
      const shells = Math.max(1, Math.round(1 + r1 * 3));
      return (
        <g>
          <circle cx="300" cy="160" r={10 + r2 * 8} fill={accent} fillOpacity="0.85" />
          {Array.from({ length: shells }, (_, s) => {
            const rad = 38 + s * 28;
            const eAng = phase * (1.8 - s * 0.35) + s * 1.4;
            return (
              <g key={s}>
                <circle
                  cx="300"
                  cy="160"
                  r={rad}
                  fill="none"
                  stroke="#475569"
                  strokeDasharray="3 3"
                  strokeWidth="1.4"
                />
                <circle
                  cx={300 + rad * Math.cos(eAng)}
                  cy={160 + rad * Math.sin(eAng)}
                  r="5"
                  fill="#38bdf8"
                />
                <circle
                  cx={300 - rad * Math.cos(eAng)}
                  cy={160 - rad * Math.sin(eAng)}
                  r="5"
                  fill="#38bdf8"
                />
              </g>
            );
          })}
          <text
            x="300"
            y="286"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "gas_phase": {
      const boxW = 140 + r2 * 180;
      const speed = 1 + r1 * 2.4;
      return (
        <g>
          <rect
            x="130"
            y="80"
            width={boxW}
            height="170"
            rx="6"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="2.2"
          />
          <rect x={130 + boxW} y="76" width="16" height="178" rx="4" fill="#94a3b8" />
          <line
            x1={146 + boxW}
            y1="165"
            x2={220 + boxW * 0.35}
            y2="165"
            stroke="#64748b"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {Array.from({ length: 16 }, (_, i) => {
            const px = 145 + Math.abs(Math.sin(phase * speed * 0.4 + i * 2.1)) * (boxW - 30);
            const py = 95 + Math.abs(Math.cos(phase * speed * 0.45 + i * 1.7)) * 140;
            return <circle key={i} cx={px} cy={py} r="4.2" fill={accent} />;
          })}
          <text
            x="300"
            y="54"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "cell_enzyme": {
      const size = 56 + r1 * 48;
      return (
        <g>
          <ellipse
            cx="300"
            cy="160"
            rx={size * 1.45}
            ry={size}
            fill={accent}
            fillOpacity="0.16"
            stroke={accent}
            strokeWidth="2.4"
            strokeDasharray={mode === "b" ? "6 4" : "none"}
          />
          <ellipse
            cx="300"
            cy="160"
            rx={size * 0.55}
            ry={size * 0.4}
            fill="#38bdf8"
            fillOpacity="0.35"
            stroke="#38bdf8"
            strokeWidth="1.6"
          />
          {Array.from({ length: 10 }, (_, i) => {
            const dx = Math.cos(phase + i * 0.63) * (35 + r2 * 85);
            const dy = Math.sin(phase * 1.2 + i * 0.63) * (25 + r2 * 50);
            return <circle key={i} cx={300 + dx} cy={160 + dy} r="4" fill="#fbbf24" />;
          })}
          <text
            x="300"
            y="46"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "organ_flow": {
      const beatScale = 1 + 0.1 * Math.sin(phase * (1.5 + r1 * 2.5));
      const narrowed = 16 + r2 * 24;
      return (
        <g>
          <path
            d={`M90 ${160 - narrowed} H510 M90 ${160 + narrowed} H510`}
            stroke="#64748b"
            strokeWidth="3"
          />
          {Array.from({ length: 11 }, (_, i) => {
            const x = 95 + ((i * 42 + phase * 35 * (0.4 + r1)) % 415);
            const y = 160 + Math.sin(i * 1.9) * (narrowed * 0.45);
            return (
              <ellipse key={i} cx={x} cy={y} rx="7" ry="4.5" fill={accent} fillOpacity="0.88" />
            );
          })}
          <circle
            cx="300"
            cy="160"
            r={26 * beatScale}
            fill="#f43f5e"
            fillOpacity="0.22"
            stroke="#f43f5e"
            strokeWidth="2"
          />
          <text
            x="300"
            y="64"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "genetics_eco": {
      const barCount = 5;
      return (
        <g>
          {Array.from({ length: barCount }, (_, i) => {
            const h = Math.max(
              18,
              170 * Math.max(0.12, Math.abs(Math.sin(i * 0.75 + r1 * 2.4 + r2 * 1.2))),
            );
            const x = 145 + i * 68;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={240 - h}
                  width="42"
                  height={h}
                  rx="6"
                  fill={accent}
                  fillOpacity={0.35 + (i % 2) * 0.35}
                  stroke={accent}
                  strokeWidth="1.5"
                />
                <text
                  x={x + 21}
                  y="262"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  G{i + 1}
                </text>
              </g>
            );
          })}
          <text
            x="300"
            y="48"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "cartesian_plot": {
      return (
        <g>
          <line x1="90" y1="248" x2="520" y2="248" stroke="#64748b" strokeWidth="1.8" />
          <line x1="305" y1="54" x2="305" y2="270" stroke="#64748b" strokeWidth="1.8" />
          <circle
            cx={140 + r1 * 320}
            cy={230 - r2 * 155}
            r="7"
            fill="#fbbf24"
            stroke="#f8fafc"
            strokeWidth="2"
          />
          <line
            x1="90"
            y1={230 - r2 * 155}
            x2="520"
            y2={230 - r2 * 155}
            stroke="#334155"
            strokeDasharray="3 3"
          />
          <text
            x="305"
            y="42"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "geometry_measure": {
      const rad = ((ang || r1 * 360) * Math.PI) / 180;
      const radius = 58 + r2 * 45;
      const px = 300 + radius * Math.cos(-rad);
      const py = 165 + radius * Math.sin(-rad);
      return (
        <g>
          <circle
            cx="300"
            cy="165"
            r={radius}
            fill={accent}
            fillOpacity="0.1"
            stroke="#475569"
            strokeWidth="2"
          />
          <line x1="300" y1="165" x2={300 + radius} y2="165" stroke="#64748b" strokeWidth="1.5" />
          <line
            x1="300"
            y1="165"
            x2={px}
            y2={py}
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1={px}
            y1="165"
            x2={px}
            y2={py}
            stroke="#fbbf24"
            strokeDasharray="3 3"
            strokeWidth="1.8"
          />
          <circle cx={px} cy={py} r="5.5" fill="#f8fafc" stroke={accent} strokeWidth="2" />
          <text
            x="300"
            y="44"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "stats_prob": {
      const pts: string[] = [];
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const mean = 0.25 + r1 * 0.5;
        const spread = 0.08 + r2 * 0.14;
        const yVal = Math.exp(-Math.pow((u - mean) / spread, 2) / 2);
        pts.push(`${(90 + u * 420).toFixed(1)},${(242 - yVal * 155).toFixed(1)}`);
      }
      return (
        <g>
          <line x1="90" y1="242" x2="510" y2="242" stroke="#64748b" strokeWidth="1.8" />
          <polyline
            points={`90,242 ${pts.join(" ")} 510,242`}
            fill={accent}
            fillOpacity="0.24"
            stroke={accent}
            strokeWidth="2.6"
          />
          <line
            x1={90 + (0.25 + r1 * 0.5) * 420}
            y1="78"
            x2={90 + (0.25 + r1 * 0.5) * 420}
            y2="242"
            stroke="#fbbf24"
            strokeDasharray="4 3"
            strokeWidth="1.8"
          />
          <text
            x="300"
            y="48"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "orbital_gravity": {
      const orbitR = 45 + r1 * 88;
      const ox = 300 + orbitR * Math.cos(phase * (1.6 - r1 * 0.8));
      const oy = 160 + orbitR * 0.65 * Math.sin(phase * (1.6 - r1 * 0.8));
      return (
        <g>
          <ellipse
            cx="300"
            cy="160"
            rx={orbitR}
            ry={orbitR * 0.65}
            fill="none"
            stroke="#475569"
            strokeDasharray="4 3"
            strokeWidth="1.6"
          />
          <circle cx="300" cy="160" r={15 + r2 * 10} fill="#fbbf24" />
          <circle cx="300" cy="160" r={24 + r2 * 14} fill="#fbbf24" fillOpacity="0.16" />
          <circle cx={ox} cy={oy} r="7.5" fill={accent} stroke="#f8fafc" strokeWidth="1.5" />
          <line
            x1="300"
            y1="160"
            x2={ox}
            y2={oy}
            stroke="#94a3b8"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          <text
            x="300"
            y="44"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "stellar_cosmos": {
      const starR = 16 + r2 * 26 + pulse * 1.5;
      return (
        <g>
          <circle cx="300" cy="160" r={starR * 2.2} fill={accent} fillOpacity="0.12" />
          <circle cx="300" cy="160" r={starR * 1.45} fill={accent} fillOpacity="0.22" />
          <circle cx="300" cy="160" r={starR} fill={accent} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + phase * 0.15;
            const d = 55 + (i % 3) * 26 + r1 * 55;
            return (
              <circle
                key={i}
                cx={300 + d * Math.cos(a)}
                cy={160 + d * 0.55 * Math.sin(a)}
                r="2.2"
                fill="#e2e8f0"
                fillOpacity="0.7"
              />
            );
          })}
          <text
            x="300"
            y="44"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "logic_circuit": {
      const bitA = r1 >= 0.5 ? 1 : 0;
      const bitB = r2 >= 0.5 ? 1 : 0;
      const bitOut = mode === "b" ? bitA ^ bitB : bitA & bitB || (r1 + r2 > 1.1 ? 1 : 0);
      const clockX = 96 + ((loop * 408) % 408);
      return (
        <g>
          {/* Input buses */}
          <line
            x1="90"
            y1="115"
            x2="225"
            y2="115"
            stroke={bitA ? "#22d3ee" : "#475569"}
            strokeWidth="3.2"
          />
          <line
            x1="90"
            y1="185"
            x2="225"
            y2="185"
            stroke={bitB ? "#22d3ee" : "#475569"}
            strokeWidth="3.2"
          />
          <circle
            cx="90"
            cy="115"
            r="14"
            fill="#0f172a"
            stroke={bitA ? "#22d3ee" : "#64748b"}
            strokeWidth="2.2"
          />
          <circle
            cx="90"
            cy="185"
            r="14"
            fill="#0f172a"
            stroke={bitB ? "#22d3ee" : "#64748b"}
            strokeWidth="2.2"
          />
          <text
            x="90"
            y="119"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontFamily="monospace"
          >
            {bitA}
          </text>
          <text
            x="90"
            y="189"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontFamily="monospace"
          >
            {bitB}
          </text>

          {/* Logic Gate / ALU IC Package */}
          <rect
            x="225"
            y="92"
            width="150"
            height="116"
            rx="14"
            fill="#0f172a"
            stroke={accent}
            strokeWidth="2.4"
          />
          <path d="M250 135h100M250 165h72" stroke="#1e293b" strokeWidth="2" />
          <text
            x="300"
            y="148"
            textAnchor="middle"
            fill={accent}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="bold"
          >
            {mode === "b" ? "LOGIC / XOR" : "GATE / ALU"}
          </text>
          <text
            x="300"
            y="170"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
          >
            CLK {(0.5 + r1 * 4.5).toFixed(1)} GHz
          </text>

          {/* Output bus */}
          <line
            x1="375"
            y1="150"
            x2="508"
            y2="150"
            stroke={bitOut ? "#34d399" : "#475569"}
            strokeWidth="3.4"
          />
          <circle
            cx="512"
            cy="150"
            r="17"
            fill={bitOut ? "#10b981" : "#0f172a"}
            fillOpacity={bitOut ? 0.25 : 1}
            stroke={bitOut ? "#34d399" : "#64748b"}
            strokeWidth="2.4"
          />
          <text
            x="512"
            y="155"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="13"
            fontFamily="monospace"
          >
            {bitOut}
          </text>

          {/* Live pulse packet */}
          <circle cx={clockX} cy="245" r="4" fill={accent} />
          <polyline
            points="90,256 150,256 150,234 210,234 210,256 270,256 270,234 330,234 330,256 390,256 390,234 450,234 450,256 510,256"
            fill="none"
            stroke="#334155"
            strokeWidth="1.8"
          />
          <text
            x="300"
            y="48"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "algorithm_array": {
      const bars = 10;
      const activeIdx = Math.floor(loop * bars) % bars;
      const cmpIdx = (activeIdx + 1) % bars;
      return (
        <g>
          <line x1="76" y1="244" x2="524" y2="244" stroke="#334155" strokeWidth="1.5" />
          {Array.from({ length: bars }, (_, i) => {
            const norm =
              mode === "b"
                ? 0.18 + (i / (bars - 1)) * 0.72
                : 0.22 + 0.68 * Math.abs(Math.sin((i + 1) * (1.2 + r1 * 1.9) + r2 * 2));
            const h = Math.round(norm * 164);
            const x = 92 + i * 42;
            const isPivot = i === activeIdx;
            const isCmp = i === cmpIdx;
            const fill = isPivot ? "#fbbf24" : isCmp ? "#34d399" : accent;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={244 - h}
                  width="30"
                  height={h}
                  rx="5"
                  fill={fill}
                  fillOpacity={isPivot || isCmp ? 0.92 : 0.45}
                  stroke={fill}
                  strokeWidth="1.5"
                />
                <text
                  x={x + 15}
                  y="264"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  [{i}]
                </text>
              </g>
            );
          })}
          <text
            x="300"
            y="48"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "network_graph": {
      const nodes = [
        { x: 115, y: 155, label: "SRC" },
        { x: 245, y: 95, label: "R1" },
        { x: 245, y: 215, label: "R2" },
        { x: 380, y: 105, label: "SW" },
        { x: 380, y: 215, label: "LB" },
        { x: 495, y: 155, label: "DST" },
      ];
      const edges: [number, number][] = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 4],
        [1, 4],
        [2, 3],
        [3, 5],
        [4, 5],
      ];
      const pktEdge = edges[Math.floor(loop * edges.length) % edges.length];
      const pT = (loop * edges.length) % 1;
      const a = nodes[pktEdge[0]];
      const b = nodes[pktEdge[1]];
      const px = a.x + (b.x - a.x) * pT;
      const py = a.y + (b.y - a.y) * pT;
      return (
        <g>
          {edges.map(([u, v], idx) => (
            <line
              key={idx}
              x1={nodes[u].x}
              y1={nodes[u].y}
              x2={nodes[v].x}
              y2={nodes[v].y}
              stroke={idx % 2 === 0 ? accent : "#475569"}
              strokeOpacity={idx % 2 === 0 ? 0.55 : 0.45}
              strokeWidth={1.5 + r2 * 2}
            />
          ))}
          <circle cx={px} cy={py} r="5.5" fill="#fbbf24" stroke="#f8fafc" strokeWidth="1.5" />
          {nodes.map((n, i) => (
            <g key={n.label}>
              <circle
                cx={n.x}
                cy={n.y}
                r={i === 0 || i === 5 ? 20 : 17}
                fill="#0f172a"
                stroke={i === 0 || i === 5 ? "#34d399" : accent}
                strokeWidth="2.2"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="11"
                fontFamily="monospace"
              >
                {n.label}
              </text>
            </g>
          ))}
          <text
            x="300"
            y="46"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }

    case "memory_cpu": {
      const stages = ["FETCH", "DECODE", "EXEC", "MEM", "WRITE"];
      const activeStage = Math.floor(loop * stages.length) % stages.length;
      const cacheFill = Math.round(r1 * 100);
      return (
        <g>
          {stages.map((st, idx) => {
            const x = 68 + idx * 96;
            const active = idx === activeStage;
            return (
              <g key={st}>
                <rect
                  x={x}
                  y="92"
                  width="82"
                  height="64"
                  rx="10"
                  fill={active ? accent : "#0f172a"}
                  fillOpacity={active ? 0.25 : 1}
                  stroke={active ? accent : "#475569"}
                  strokeWidth={active ? 2.4 : 1.5}
                />
                <text
                  x={x + 41}
                  y="122"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {st}
                </text>
                <text
                  x={x + 41}
                  y="140"
                  textAnchor="middle"
                  fill={active ? accent : "#94a3b8"}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {active ? "ACTIVE" : `S${idx + 1}`}
                </text>
              </g>
            );
          })}
          {/* Cache / Memory Utilization Bar */}
          <rect
            x="68"
            y="192"
            width="466"
            height="46"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.6"
          />
          <rect
            x="74"
            y="198"
            width={Math.max(12, 454 * r1)}
            height="34"
            rx="6"
            fill={accent}
            fillOpacity="0.35"
          />
          <text
            x="300"
            y="220"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontFamily="monospace"
          >
            Utilization / Cache Density: {cacheFill}% · Load {(r2 * 100).toFixed(0)}%
          </text>
          <text
            x="300"
            y="48"
            textAnchor="middle"
            fill={accent}
            fontSize="12"
            fontFamily="monospace"
          >
            {stateText}
          </text>
        </g>
      );
    }
  }
}

export function ScaleLabRenderer({ topicId, onSaveObservation }: ScaleLabRendererProps) {
  const spec = SCALE_SPEC_MAP[topicId];
  if (!spec) return null;
  // Keyed by topic so each simulation gets fresh state (and hooks never run conditionally).
  return (
    <ScaleLabInner
      key={topicId}
      spec={spec}
      topicId={topicId}
      onSaveObservation={onSaveObservation}
    />
  );
}

function ScaleLabInner({
  spec,
  topicId,
  onSaveObservation,
}: ScaleLabRendererProps & { spec: NonNullable<(typeof SCALE_SPEC_MAP)[string]> }) {
  const [values, setValues] = useState<[number, number, number]>(() => [
    spec.controls[0].defaultValue,
    spec.controls[1]?.defaultValue ?? 0,
    spec.controls[2]?.defaultValue ?? 0,
  ]);
  const [mode, setMode] = useState<"a" | "b">(spec.modeToggle?.defaultMode ?? "a");
  const [isPlaying, setIsPlaying] = useState<boolean>(spec.animated ?? true);
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setValues([
      spec.controls[0].defaultValue,
      spec.controls[1]?.defaultValue ?? 0,
      spec.controls[2]?.defaultValue ?? 0,
    ]);
    setMode(spec.modeToggle?.defaultMode ?? "a");
    setIsPlaying(spec.animated ?? true);
    setPhase(0);
  }, [topicId, spec]);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 2.1) % (Math.PI * 20));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const computed = useMemo(() => spec.evaluate(values, mode, phase), [spec, values, mode, phase]);
  const accent = computed.stage.accentHex || DEFAULT_ACCENT[spec.meta.discipline];

  const handleReset = () => {
    setValues([
      spec.controls[0].defaultValue,
      spec.controls[1]?.defaultValue ?? 0,
      spec.controls[2]?.defaultValue ?? 0,
    ]);
    setMode(spec.modeToggle?.defaultMode ?? "a");
    setPhase(0);
  };

  const chartPoints = computed.stage.curvePoints
    .map((y, idx, arr) => {
      const px = 42 + (idx / Math.max(1, arr.length - 1)) * 490;
      const py = 128 - Math.max(0.02, Math.min(0.98, y)) * 102;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");

  const canvasStage = (
    <div className="bg-slate-950 text-slate-100 select-none">
      <svg
        viewBox="0 0 600 310"
        className="w-full h-auto block"
        role="img"
        aria-label={spec.meta.title}
      >
        <defs>
          <marker id="arrow-scale" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#fbbf24" />
          </marker>
        </defs>
        <rect x="0" y="0" width="600" height="310" fill="#090d16" />
        {/* subtle laboratory coordinate grid */}
        {Array.from({ length: 11 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={60 + i * 48}
            y1="24"
            x2={60 + i * 48}
            y2="286"
            stroke="#1e293b"
            strokeWidth="0.7"
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1="36"
            y1={36 + i * 48}
            x2="564"
            y2={36 + i * 48}
            stroke="#1e293b"
            strokeWidth="0.7"
          />
        ))}
        {renderSceneVisual(
          spec.scene,
          computed.stage.primaryRatio,
          computed.stage.secondaryRatio,
          computed.stage.angleDeg ?? 35,
          phase,
          accent,
          computed.stage.stateText,
          mode,
        )}
      </svg>
    </div>
  );

  const secondaryChart = (
    <div>
      <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-2">
        <span className="font-semibold text-[var(--foreground)]">
          Response Curve · {computed.stage.curveLabels[1]} vs {computed.stage.curveLabels[0]}
        </span>
        <span className="font-mono">{computed.summary}</span>
      </div>
      <svg
        viewBox="0 0 560 150"
        className="w-full h-36 bg-[var(--parchment)]/50 rounded-xl border border-[var(--border)]"
      >
        <line
          x1="42"
          y1="128"
          x2="532"
          y2="128"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="1.2"
        />
        <line
          x1="42"
          y1="20"
          x2="42"
          y2="128"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="1.2"
        />
        <polyline
          points={chartPoints}
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="285"
          y="144"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.6"
          fontSize="10"
          fontFamily="monospace"
        >
          {computed.stage.curveLabels[0]}
        </text>
        <text
          x="16"
          y="76"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.6"
          fontSize="10"
          fontFamily="monospace"
          transform="rotate(-90 16 76)"
        >
          {computed.stage.curveLabels[1]}
        </text>
      </svg>
    </div>
  );

  const controls = (
    <div className="space-y-4">
      {spec.modeToggle && (
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--parchment)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => setMode("a")}
            className={`py-1.5 px-2.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              mode === "a"
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {spec.modeToggle.labelA}
          </button>
          <button
            type="button"
            onClick={() => setMode("b")}
            className={`py-1.5 px-2.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              mode === "b"
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {spec.modeToggle.labelB}
          </button>
        </div>
      )}

      {spec.controls
        .filter((ctrl): ctrl is ScaleControlDef => Boolean(ctrl))
        .map((ctrl, idx) => (
          <div key={ctrl.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-medium text-[var(--foreground)]">{ctrl.label}</label>
              <span className="font-mono font-semibold text-[var(--ember-text)] tabular-nums">
                {values[idx]} {ctrl.unit}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={values[idx]}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setValues((prev) => {
                  const next: [number, number, number] = [...prev];
                  next[idx] = v;
                  return next;
                });
              }}
              className="w-full accent-[var(--ember)] cursor-pointer"
            />
          </div>
        ))}
    </div>
  );

  const activeControls = useMemo(
    () =>
      spec.controls
        .filter((ctrl): ctrl is ScaleControlDef => Boolean(ctrl))
        .map((ctrl, idx) => ({
          label: ctrl.label,
          value: String(values[idx]),
          unit: ctrl.unit,
        })),
    [spec.controls, values],
  );

  return (
    <SimulationShell
      topic={spec.meta}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onStep={() => setPhase((p) => p + 0.35)}
      onReset={handleReset}
      canvasStage={canvasStage}
      secondaryChart={secondaryChart}
      controls={controls}
      activeControls={activeControls}
      metrics={computed.metrics}
      dynamicInsightTitle={computed.insightTitle}
      dynamicInsightBody={computed.insightBody}
      observationSummary={computed.summary}
      onSaveObservation={onSaveObservation}
    />
  );
}

export function createScaleSimComponent(topicId: string): React.ComponentType<{
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}> {
  return function BoundScaleSim({ onSaveObservation }) {
    return <ScaleLabRenderer topicId={topicId} onSaveObservation={onSaveObservation} />;
  };
}
