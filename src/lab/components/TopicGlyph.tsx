import { Discipline, TopicId } from "../types/science";
import { renderExtendedGlyph } from "./TopicGlyphExtended";

interface TopicGlyphProps {
  topicId: TopicId;
  discipline?: Discipline;
  active?: boolean;
}

export function TopicGlyph({ topicId, discipline, active = false }: TopicGlyphProps) {
  const stroke = active ? "var(--ember)" : "currentColor";
  const accent = active ? "var(--ember)" : "var(--muted-foreground)";

  switch (topicId) {
    case "states-of-matter":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="24" r="2.2" fill={stroke} />
          <circle cx="16" cy="24" r="2.2" fill={stroke} />
          <circle cx="13" cy="18.5" r="2.2" fill={stroke} />
          <circle cx="24" cy="11" r="2.2" fill={accent} />
          <circle cx="28" cy="17" r="2.2" fill={accent} />
          <path d="M19 14l4-3" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "lever-mechanics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 21l24-6" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M18 18l-4 9h8l-4-9z" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="7" y="13" width="5" height="5" rx="1" fill={accent} />
        </svg>
      );
    case "seasons-phases":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.6" />
          <path d="M13 7l10 22" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M8 21c6-2 14-2 20-5" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );
    case "water-cycle":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11 18a5 5 0 0 1 9.5-2A4 4 0 1 1 24 23H12a4 4 0 0 1-1-5z"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M14 26v4M18 26v4M22 26v4"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "lunar-phases":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 9a9 9 0 0 1 0 18 5.5 9 0 0 0 0-18z" fill={accent} />
        </svg>
      );
    case "buoyancy-density":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 19q4-2 8 0t8 0 8 0" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="13" y="13" width="10" height="10" rx="1.5" stroke={stroke} strokeWidth="1.6" />
          <path
            d="M18 29v-4m-2 2l2-2 2 2"
            stroke={accent}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "sound-waves":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 15h4l5-4v14l-5-4H7v-6z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M21 13c2 2 2 8 0 10M25 10c3 4 3 12 0 16"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "simple-circuits":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="9" width="20" height="18" rx="2" stroke={stroke} strokeWidth="1.4" />
          <circle cx="28" cy="18" r="3.5" fill={accent} stroke={stroke} strokeWidth="1.2" />
          <path d="M6 16h4M7 20h2" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "heat-transfer":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M10 25c0-4 3-6 3-10 2 2 3 4 3 6 1-2 2-5 1-8 4 3 6 7 6 12a6.5 6.5 0 0 1-13 0z"
            stroke={accent}
            strokeWidth="1.5"
          />
          <path d="M25 11l4-3M26 17h4" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "plate-tectonics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M5 17h11l5 9M21 17h10"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 12h4l-2-2m15 2h-4l2-2"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "photosynthesis-basics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M9 26C9 15 17 9 27 9c0 10-6 17-18 17z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9 26l11-11" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "food-web-energy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 7L7 28h22L18 7z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M13 17h10M10 23h16" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
    case "cell-osmosis":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 1.5" />
          <circle cx="18" cy="18" r="4" stroke={accent} strokeWidth="1.3" />
          <path d="M5 18h6m14 0h6" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "atomic-basics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3.2" fill={accent} />
          <circle cx="18" cy="18" r="9.5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="27.5" cy="18" r="2" fill={stroke} />
          <circle cx="8.5" cy="18" r="2" fill={stroke} />
        </svg>
      );
    case "rock-cycle":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M10 25l5-14 7 4 4 10H10z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 21h12M14 17h7" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "projectile-motion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 27Q18 6 29 27"
            stroke={stroke}
            strokeWidth="1.7"
            strokeDasharray="3 2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="16.5" r="2.6" fill={accent} />
          <path
            d="M5 27h26"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "titration-curve":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 28c6 0 9-2 11-10s4-10 11-10"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.5" fill={accent} />
          <path d="M7 29h22M7 7v22" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        </svg>
      );
    case "harmonic-oscillator":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 18c2-9 4-9 6 0s4 7 6 0 4-5 6 0 4 3 6 0"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="5"
            y1="18"
            x2="31"
            y2="18"
            stroke={accent}
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "wave-interference":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="12" cy="18" r="3" stroke={stroke} strokeWidth="1.6" />
          <circle cx="12" cy="18" r="8" stroke={accent} strokeWidth="1.2" strokeDasharray="2 2" />
          <circle cx="24" cy="18" r="3" stroke={stroke} strokeWidth="1.6" />
          <circle cx="24" cy="18" r="8" stroke={accent} strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M18 5v26" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.45" />
        </svg>
      );
    case "orbital-mechanics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse
            cx="18"
            cy="18"
            rx="14"
            ry="8.5"
            transform="rotate(-20 18 18)"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <circle cx="13" cy="19.5" r="3.2" fill={accent} />
          <circle cx="28.5" cy="13" r="2.2" fill={stroke} />
        </svg>
      );
    case "bohr-effect":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 28C11 28 13 10 22 9c4-.4 7 0 8 0"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M6 28C14 28 17 13 26 11c2-.3 3.5-.3 4-.3"
            stroke={accent}
            strokeWidth="1.35"
            strokeDasharray="2.5 2.5"
            strokeLinecap="round"
          />
          <path
            d="M6 29h24M6 7v22"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "atomic-orbitals":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 18C12 12 12 6 18 6s6 6 0 12z" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 18C12 24 12 30 18 30s6-6 0-12z" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 18C12 12 6 12 6 18s6 6 12 0z" stroke={accent} strokeWidth="1.3" />
          <path d="M18 18C24 12 30 12 30 18s-6 6-12 0z" stroke={accent} strokeWidth="1.3" />
          <circle cx="18" cy="18" r="1.8" fill={stroke} />
        </svg>
      );
    case "enzyme-kinetics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M10 11a9 9 0 1 0 15.8 5.5L20 18l5.8-4.5A9 9 0 0 0 10 11z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="23" y="15.5" width="5" height="5" rx="1" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "faraday-induction":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M13 10c-2.5 0-2.5 16 0 16M18 10c-2.5 0-2.5 16 0 16M23 10c-2.5 0-2.5 16 0 16"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect
            x="5"
            y="14.5"
            width="10"
            height="7"
            rx="1"
            fill={accent}
            fillOpacity="0.22"
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path
            d="M27 18h4m-2-2l2 2-2 2"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "plant-vascular":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M14 6v24M22 6v24" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M14 14l-3 3m3-3l3 3"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 22l-3-3m3 3l3-3"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "gas-kinetics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="24" height="20" rx="2.5" stroke={stroke} strokeWidth="1.5" />
          <path d="M21 8v20" stroke={accent} strokeWidth="1.5" strokeDasharray="2 2" />
          <circle cx="12" cy="14" r="2" fill={stroke} />
          <circle cx="15" cy="22" r="2" fill={accent} />
          <circle cx="10.5" cy="21" r="1.5" fill={stroke} />
        </svg>
      );
    case "dna-replication":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 26c4-6 8-6 10-8m0 0c2-2 4-8 10-10M18 18c2 2 4 8 10 10"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M11 22h5m6-10h4m-4 12h4"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "snells-law":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="18" x2="30" y2="18" stroke={stroke} strokeWidth="1.4" />
          <line
            x1="18"
            y1="7"
            x2="18"
            y2="29"
            stroke={stroke}
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
          <path
            d="M8 9l10 9 5 10"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "thin-lens-optics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 6c4 6 4 18 0 24-4-6-4-18 0-24z" stroke={stroke} strokeWidth="1.5" />
          <path d="M6 12h12l11 9M6 18h24" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "ohms-law-power":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 18h5l2-4 3 8 3-8 3 8 2-4h6"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="11" stroke={accent} strokeOpacity="0.35" strokeWidth="1.2" />
        </svg>
      );
    case "doppler-effect":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="22" cy="18" r="2.2" fill={accent} />
          <circle cx="19" cy="18" r="6" stroke={stroke} strokeWidth="1.3" />
          <circle cx="15" cy="18" r="10.5" stroke={stroke} strokeOpacity="0.6" strokeWidth="1.2" />
        </svg>
      );
    case "momentum-collisions":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="14" width="8" height="8" rx="1.5" fill={stroke} />
          <rect x="21" y="14" width="8" height="8" rx="1.5" fill={accent} />
          <path d="M16 18h4m-2-3v6" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "reaction-rates":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 25c5 0 6-14 11-14s6 16 13 16"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M6 25c5 0 7-8 11-8s6 10 13 10"
            stroke={accent}
            strokeWidth="1.4"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "chemical-equilibrium":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 14h19l-4-4M28 22H9l4 4"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "mitosis-meiosis":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="12" ry="8" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M15 14l2 4-2 4M21 14l-2 4 2 4"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "hardy-weinberg":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 27Q18 7 29 27" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 10Q18 26 29 27" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "blackbody-spectra":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 28C10 28 12 9 16 9s5 19 14 19"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle
            cx="24"
            cy="12"
            r="4"
            fill={accent}
            fillOpacity="0.25"
            stroke={accent}
            strokeWidth="1.4"
          />
        </svg>
      );
    case "rc-circuit":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 27C10 15 16 11 29 10"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M15 19v8M19 19v8" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "photoelectric-effect":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 9l8 8" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line
            x1="12"
            y1="26"
            x2="24"
            y2="14"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="25" cy="23" r="2.3" fill={accent} />
        </svg>
      );
    case "electrochemical-cell":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="6" y="14" width="9" height="14" rx="1.5" stroke={stroke} strokeWidth="1.4" />
          <rect x="21" y="14" width="9" height="14" rx="1.5" stroke={stroke} strokeWidth="1.4" />
          <path
            d="M12 16v-4a6 6 0 0 1 12 0v4"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "action-potential":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M5 24h7l3-15 4 19 3-4h9"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "thermodynamic-cycles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M9 10c6 2 11 4 17 7-1 5-3 8-8 10-5-2-8-7-9-17z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M16 9l3 2-3 2" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "stellar-hr-diagram":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 9c4 7 12 12 20 18" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="11" cy="11" r="2.2" fill={accent} />
          <circle
            cx="24"
            cy="12"
            r="3"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1.2"
          />
        </svg>
      );
    case "entropy-boltzmann":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="10" width="22" height="16" rx="2" stroke={stroke} strokeWidth="1.5" />
          <line x1="18" y1="10" x2="18" y2="26" stroke={stroke} strokeDasharray="2 2" />
          <circle cx="12" cy="16" r="1.7" fill={accent} />
          <circle cx="14" cy="21" r="1.7" fill={accent} />
          <circle cx="23" cy="15" r="1.7" fill={stroke} />
          <circle cx="24" cy="21" r="1.7" fill={stroke} />
        </svg>
      );
    case "relativity-dilation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="7" y1="10" x2="29" y2="10" stroke={stroke} strokeWidth="1.6" />
          <line x1="7" y1="26" x2="29" y2="26" stroke={stroke} strokeWidth="1.6" />
          <path
            d="M10 26l8-16 8 16"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "magnetic-fields":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="14" width="18" height="8" rx="1.5" stroke={stroke} strokeWidth="1.6" />
          <line x1="18" y1="14" x2="18" y2="22" stroke={stroke} strokeWidth="1.4" />
          <path
            d="M12 14c0-6 12-6 12 0M12 22c0 6 12 6 12 0"
            stroke={accent}
            strokeWidth="1.3"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "pulley-systems":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="12" r="5" stroke={stroke} strokeWidth="1.6" />
          <path d="M13 12v14M23 12v10" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="10" y="25" width="8" height="5" rx="1" fill={accent} />
        </svg>
      );
    case "friction-ramps":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 27h24L26 11 6 27z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <rect
            x="15"
            y="12"
            width="6"
            height="6"
            rx="1"
            transform="rotate(-38 18 15)"
            fill={accent}
          />
        </svg>
      );
    case "acid-base-litmus":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M14 7h8v6l5 14H9l5-14V7z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M11 21h14l2 6H9l2-6z" fill={accent} fillOpacity="0.45" />
        </svg>
      );
    case "mixtures-solutions":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="8" width="18" height="20" rx="2" stroke={stroke} strokeWidth="1.5" />
          <circle cx="14" cy="18" r="1.8" fill={accent} />
          <circle cx="21" cy="15" r="1.8" fill={accent} />
          <rect x="13" y="23" width="4" height="3" fill={stroke} />
          <rect x="19" y="23" width="4" height="3" fill={stroke} />
        </svg>
      );
    case "chemical-vs-physical":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="14" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="11" cy="22" r="3" stroke={stroke} strokeWidth="1.5" />
          <path d="M16 18h4m-1-2l2 2-2 2" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="25" cy="18" r="3.5" fill={accent} />
        </svg>
      );
    case "human-lungs":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 7v9M15 16c-5 0-8 4-8 10 0 3 2 4 5 4 3 0 4-2 4-5v-9h-1zM21 16c5 0 8 4 8 10 0 3-2 4-5 4-3 0-4-2-4-5v-9h1z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "heart-circulation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 28s-9-6-9-13a5.5 5.5 0 0 1 9-4 5.5 5.5 0 0 1 9 4c0 7-9 13-9 13z"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 18h3l2-4 2 7 2-3h3"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "solar-system-scale":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3.5" fill={accent} />
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.2" />
          <circle cx="18" cy="18" r="13" stroke={stroke} strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="26" cy="18" r="1.8" fill={stroke} />
          <circle cx="11" cy="7" r="2.2" fill={accent} />
        </svg>
      );
    case "greenhouse-effect":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 25c4-7 20-7 24 0" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M12 8l4 10M22 20c1-4 1-7-2-10"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "uniform-circular-motion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="28" cy="18" r="2.6" fill={accent} />
          <path
            d="M28 18H19m3-2l-3 2 3 2M28 15V8"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "electrostatics-coulomb":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="18" r="4" stroke={accent} strokeWidth="1.6" />
          <circle cx="25" cy="18" r="4" stroke={stroke} strokeWidth="1.6" />
          <path
            d="M11 16v4M9 18h4M23 18h4"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "half-life-decay":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 9c4 12 10 17 22 18" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 27h22M7 8v19" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
        </svg>
      );
    case "stoichiometry-limiting":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="13" r="3" fill={stroke} />
          <circle cx="10" cy="23" r="3" fill={accent} />
          <path d="M16 18h4" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="26" cy="18" r="4" fill={accent} />
        </svg>
      );
    case "molecular-polarity":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="13" r="3.5" fill={accent} />
          <circle cx="10" cy="24" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="26" cy="24" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <path d="M12 22l4-6M24 22l-4-6" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case "periodic-trends":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="20" width="5" height="8" fill={stroke} />
          <rect x="15" y="15" width="5" height="13" fill={accent} />
          <rect x="23" y="9" width="5" height="19" fill={stroke} />
        </svg>
      );
    case "transcription-translation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 21h24" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M11 21v-4M16 21v-4M21 21v-4M26 21v-4"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <ellipse cx="18" cy="15" rx="7" ry="5" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "natural-selection":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 18c-5-8-11-6-10 0 1 5 6 6 10 0zM18 18c5-8 11-6 10 0-1 5-6 6-10 0z"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="2" fill={accent} />
        </svg>
      );
    case "predator-prey-cycles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 20c4-10 8-10 12 0s8 10 12 0"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6 24c4-8 8 4 12-4s8-6 12 2"
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "exoplanet-transits":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="16"
            r="8"
            fill={accent}
            fillOpacity="0.28"
            stroke={accent}
            strokeWidth="1.4"
          />
          <circle cx="20" cy="16" r="3" fill={stroke} />
          <path d="M6 28h7l2 3h6l2-3h7" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "standing-waves-pipes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 18c4-8 8-8 12 0s8 8 12 0M6 18c4 8 8 8 12 0s8-8 12 0"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="2" fill={accent} />
        </svg>
      );
    case "magnetic-lorentz":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 24h7a8 8 0 1 0-4-15"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="10" cy="9" r="2" fill={stroke} />
        </svg>
      );
    case "double-slit-quantum":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M12 7v7M12 17v2M12 22v7" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M26 9v4M26 16v4M26 23v4"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "gauss-capacitor-dielectric":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="13" y1="8" x2="13" y2="28" stroke={stroke} strokeWidth="2.2" />
          <line x1="23" y1="8" x2="23" y2="28" stroke={stroke} strokeWidth="2.2" />
          <rect x="16" y="10" width="4" height="16" rx="1" fill={accent} />
        </svg>
      );
    case "buffer-henderson":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 25c6 0 7-6 12-7 5-1 6-7 12-7"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <rect
            x="12"
            y="14"
            width="12"
            height="8"
            rx="1.5"
            stroke={stroke}
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "gibbs-spontaneity":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="7" y1="18" x2="29" y2="18" stroke={stroke} strokeOpacity="0.4" />
          <line
            x1="8"
            y1="10"
            x2="28"
            y2="26"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.4" fill={stroke} />
        </svg>
      );
    case "hybridization-vsepr":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 8v10l-9 7M18 18l9 7"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="3" fill={accent} />
        </svg>
      );
    case "calvin-light-reactions":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 18h22" stroke={stroke} strokeWidth="2.2" />
          <circle cx="13" cy="18" r="3" fill={accent} />
          <circle cx="23" cy="18" r="3" fill={accent} />
          <path d="M23 11v14" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "lac-operon":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="22" x2="30" y2="22" stroke={stroke} strokeWidth="2" />
          <rect x="9" y="16" width="5" height="6" fill={stroke} />
          <rect x="16" y="16" width="5" height="6" fill={accent} />
          <rect x="23" y="16" width="6" height="6" fill={stroke} fillOpacity="0.5" />
        </svg>
      );
    case "hubble-expansion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="2.2" fill={accent} />
          <path
            d="M12 12l-4-4M24 12l4-4M12 24l-4 4M24 24l4 4"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "static-electricity":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 7v11M18 18l-6 9M18 18l6 9"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="18" cy="7" r="2.5" fill={accent} />
        </svg>
      );
    case "light-reflection-mirrors":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="7" y1="27" x2="29" y2="27" stroke={stroke} strokeWidth="2" />
          <path
            d="M9 11l9 16 9-16"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "pendulum-time-period":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="8" y1="8" x2="28" y2="8" stroke={stroke} strokeWidth="1.6" />
          <line x1="18" y1="8" x2="25" y2="24" stroke={stroke} strokeWidth="1.6" />
          <circle cx="25" cy="25" r="3.5" fill={accent} />
        </svg>
      );
    case "filtration-distillation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M9 9h18l-7 10v8h-4v-8L9 9z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="30" r="1.8" fill={accent} />
        </svg>
      );
    case "rusting-combustion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="11" y="7" width="14" height="22" rx="7" stroke={stroke} strokeWidth="1.6" />
          <path d="M11 20h14" stroke={accent} strokeWidth="2" />
          <circle cx="18" cy="24" r="2" fill={accent} />
        </svg>
      );
    case "digestive-system-enzymes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 7v6c0 4 6 3 6 8s-6 6-10 4"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="2.2" fill={accent} />
        </svg>
      );
    case "germination-tropism":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 27c0-8 2-12 8-15" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="26" cy="9" r="2.5" fill={accent} />
          <path d="M14 27h8" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "soil-erosion-layers":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="9" width="20" height="18" rx="3" stroke={stroke} strokeWidth="1.6" />
          <line x1="8" y1="15" x2="28" y2="15" stroke={accent} strokeWidth="1.6" />
          <line x1="8" y1="21" x2="28" y2="21" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "tides-gravity":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="11" ry="7" stroke={accent} strokeWidth="1.6" />
          <circle cx="18" cy="18" r="4.5" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case "eclipses-umbra":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="15" cy="18" r="7" fill={accent} fillOpacity="0.85" />
          <circle cx="21" cy="18" r="7" fill="#0F172A" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case "vernier-micrometer":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 14h22v7H7z" stroke={stroke} strokeWidth="1.6" />
          <path d="M11 14v9M16 14v5M21 14v9" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "hookes-law-springs":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 6v4l-5 3 10 3-10 3 10 3-5 3v4"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="13" y="27" width="10" height="4" rx="1" fill={accent} />
        </svg>
      );
    case "archimedes-upthrust":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 10v18h16V10" stroke={stroke} strokeWidth="1.6" />
          <rect x="14" y="16" width="8" height="8" rx="1.5" fill={accent} fillOpacity="0.8" />
        </svg>
      );
    case "boyles-charles-laws":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="10" y="9" width="16" height="19" rx="2" stroke={stroke} strokeWidth="1.6" />
          <line x1="10" y1="16" x2="26" y2="16" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    case "isotopes-mass-number":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="16" cy="17" r="3" fill={accent} />
          <circle cx="21" cy="17" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18.5" cy="21" r="3" fill={stroke} fillOpacity="0.5" />
        </svg>
      );
    case "ionic-covalent-bonding":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="13" cy="18" r="6" stroke={stroke} strokeWidth="1.6" />
          <circle cx="23" cy="18" r="6" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
    case "photosynthesis-limiting":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M9 26c4-9 10-14 18-16-2 9-7 15-18 16z" stroke={stroke} strokeWidth="1.6" />
          <circle cx="25" cy="24" r="2.2" fill={accent} />
        </svg>
      );
    case "human-eye-defects":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 18c4-6 20-6 24 0-4 6-20 6-24 0z" stroke={stroke} strokeWidth="1.6" />
          <circle cx="18" cy="18" r="3.5" fill={accent} />
        </svg>
      );
    case "mendelian-punnett":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="9" width="18" height="18" rx="2" stroke={stroke} strokeWidth="1.6" />
          <line x1="18" y1="9" x2="18" y2="27" stroke={stroke} strokeWidth="1.4" />
          <line x1="9" y1="18" x2="27" y2="18" stroke={stroke} strokeWidth="1.4" />
          <rect x="10" y="10" width="7" height="7" fill={accent} fillOpacity="0.65" />
        </svg>
      );
    case "keplers-orbital-periods":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3" fill={accent} />
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.2" />
          <circle cx="18" cy="18" r="13" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />
        </svg>
      );
    case "wheatstone-meter-bridge":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 7l10 11-10 11L8 18 18 7z" stroke={stroke} strokeWidth="1.6" />
          <line x1="18" y1="7" x2="18" y2="29" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
    case "youngs-modulus-wire":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 27L22 11l6 3" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="8" y1="27" x2="28" y2="27" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "logic-gates-ics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M11 10h7a8 8 0 0 1 0 16h-7V10z" stroke={stroke} strokeWidth="1.7" />
          <line x1="6" y1="14" x2="11" y2="14" stroke={stroke} strokeWidth="1.5" />
          <line x1="6" y1="22" x2="11" y2="22" stroke={stroke} strokeWidth="1.5" />
          <line x1="26" y1="18" x2="31" y2="18" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case "bernoulli-venturi":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 10c6 0 8 4 12 4s6-4 12-4M6 26c6 0 8-4 12-4s6 4 12 4"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="10"
            y1="18"
            x2="26"
            y2="18"
            stroke={accent}
            strokeWidth="1.6"
            strokeDasharray="3 2"
          />
        </svg>
      );
    case "photoionization-spectra":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="8" y1="10" x2="28" y2="10" stroke={stroke} strokeWidth="1.5" />
          <line x1="8" y1="18" x2="28" y2="18" stroke={stroke} strokeWidth="1.5" />
          <line x1="8" y1="26" x2="28" y2="26" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 10v16" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "born-haber-lattice":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M9 24h7V12h11v15" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="27" cy="27" r="2.2" fill={accent} />
        </svg>
      );
    case "colligative-boiling-freezing":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="15" y="7" width="6" height="17" rx="3" stroke={stroke} strokeWidth="1.6" />
          <circle cx="18" cy="26" r="4" fill={accent} />
        </svg>
      );
    case "water-potential-osmometry":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="9" width="18" height="18" rx="4" stroke={stroke} strokeWidth="1.6" />
          <rect x="13" y="13" width="10" height="10" rx="3" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
    case "gel-electrophoresis-pcr":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="7" width="18" height="22" rx="2" stroke={stroke} strokeWidth="1.5" />
          <line x1="12" y1="13" x2="17" y2="13" stroke={accent} strokeWidth="2.2" />
          <line x1="12" y1="19" x2="17" y2="19" stroke={stroke} strokeWidth="2" />
          <line x1="19" y1="16" x2="24" y2="16" stroke={accent} strokeWidth="2.2" />
          <line x1="19" y1="24" x2="24" y2="24" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "escape-velocity-blackhole":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="6" fill="#0F172A" stroke={accent} strokeWidth="1.8" />
          <path d="M9 12c4-4 14-4 18 0" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "fractions-ratios-bars":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="24" height="6" rx="1.5" stroke={stroke} strokeWidth="1.4" />
          <rect x="6" y="10" width="16" height="6" rx="1.5" fill={accent} />
          <rect x="6" y="20" width="24" height="6" rx="1.5" stroke={stroke} strokeWidth="1.4" />
          <rect x="6" y="20" width="12" height="6" rx="1.5" fill={stroke} fillOpacity="0.65" />
        </svg>
      );
    case "pythagorean-theorem-tiles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="10,25 10,13 24,25"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="5" y="13" width="5" height="12" stroke={accent} strokeWidth="1.2" />
          <rect x="10" y="25" width="14" height="5" stroke={accent} strokeWidth="1.2" />
        </svg>
      );
    case "circle-pi-circumference":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="17" r="9" stroke={stroke} strokeWidth="1.6" />
          <line
            x1="18"
            y1="17"
            x2="27"
            y2="17"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="7"
            y1="29"
            x2="29"
            y2="29"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "linear-slope-intercept":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 28h22M14 7v22" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
          <line
            x1="7"
            y1="25"
            x2="28"
            y2="9"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="14" cy="19.5" r="2.2" fill={stroke} />
        </svg>
      );
    case "perimeter-area-polygons":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="8,26 14,10 28,10 22,26"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line
            x1="14"
            y1="10"
            x2="14"
            y2="26"
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "probability-dice-spinner":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="20" height="20" rx="4" stroke={stroke} strokeWidth="1.6" />
          <circle cx="13" cy="13" r="1.8" fill={accent} />
          <circle cx="18" cy="18" r="1.8" fill={accent} />
          <circle cx="23" cy="23" r="1.8" fill={accent} />
        </svg>
      );
    case "mean-median-mode-spread":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="23" x2="30" y2="23" stroke={stroke} strokeWidth="1.6" />
          <polygon points="18,23 14,29 22,29" fill={accent} />
          <circle cx="11" cy="18" r="2" fill={stroke} />
          <circle cx="17" cy="18" r="2" fill={stroke} />
          <circle cx="25" cy="18" r="2" fill={accent} />
        </svg>
      );
    case "angles-parallel-transversal":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="13" x2="30" y2="13" stroke={stroke} strokeWidth="1.6" />
          <line x1="6" y1="23" x2="30" y2="23" stroke={stroke} strokeWidth="1.6" />
          <line
            x1="11"
            y1="29"
            x2="25"
            y2="7"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "coordinate-transformations":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="7,24 14,24 10,16"
            stroke={stroke}
            strokeWidth="1.4"
            strokeDasharray="2 1.5"
          />
          <polygon points="21,18 28,18 24,10" stroke={accent} strokeWidth="1.6" />
          <path d="M15 17l5-3" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "nets-surface-volume":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 7l9 5v12l-9 5-9-5V12l9-5z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M9 12l9 5 9-5M18 17v12" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "quadratic-parabola-roots":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="6"
            y1="23"
            x2="30"
            y2="23"
            stroke={stroke}
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <path d="M8 9Q18 33 28 9" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="23" r="2" fill={accent} />
          <circle cx="24" cy="23" r="2" fill={accent} />
        </svg>
      );
    case "unit-circle-trig":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="14" cy="18" r="8" stroke={stroke} strokeWidth="1.5" />
          <line x1="14" y1="18" x2="20" y2="12" stroke={accent} strokeWidth="1.6" />
          <path
            d="M23 18c2-6 4-6 6 0s2 6 4 0"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "systems-linear-elimination":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="7"
            y1="27"
            x2="29"
            y2="9"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="7"
            y1="11"
            x2="29"
            y2="26"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.8" fill={accent} />
        </svg>
      );
    case "exponential-growth-compound":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 27c8 0 15-4 21-19" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 28h22M7 8v20" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
        </svg>
      );
    case "logarithm-inverse-curves":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="7"
            y1="29"
            x2="29"
            y2="7"
            stroke={stroke}
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
          <path d="M8 26c6-1 11-5 14-18" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10 28c1-6 5-11 18-14" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "circle-theorems-chords":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10" stroke={stroke} strokeWidth="1.5" />
          <path d="M10 24l8-16 8 16" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 24l8-6 8 6" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );
    case "arithmetic-geometric-series":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="22" width="4" height="6" fill={stroke} />
          <rect x="13" y="18" width="4" height="10" fill={stroke} />
          <rect x="19" y="13" width="4" height="15" fill={accent} />
          <rect x="25" y="7" width="4" height="21" fill={accent} />
        </svg>
      );
    case "normal-distribution-zscore":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M5 26c5 0 7-17 13-17s8 17 13 17"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="9"
            x2="18"
            y2="26"
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "permutations-combinations":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="9" r="2.2" fill={accent} />
          <circle cx="13" cy="17" r="2.2" fill={stroke} />
          <circle cx="23" cy="17" r="2.2" fill={stroke} />
          <circle cx="9" cy="25" r="2.2" fill={stroke} />
          <circle cx="18" cy="25" r="2.2" fill={accent} />
          <circle cx="27" cy="25" r="2.2" fill={stroke} />
        </svg>
      );
    case "sine-cosine-laws":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="7,26 15,9 29,24"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 24a5 5 0 0 0 3-4" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "derivative-tangent-secant":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 27Q17 25 27 8" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <line
            x1="10"
            y1="26"
            x2="29"
            y2="14"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="20" r="2.2" fill={accent} />
        </svg>
      );
    case "riemann-definite-integral":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect
            x="8"
            y="18"
            width="5"
            height="9"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1"
          />
          <rect
            x="13"
            y="13"
            width="5"
            height="14"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1"
          />
          <rect
            x="18"
            y="10"
            width="5"
            height="17"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1"
          />
          <rect
            x="23"
            y="15"
            width="5"
            height="12"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1"
          />
          <path d="M7 22Q16 6 29 17" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "vectors-dot-cross-2d3d":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 26l18-4M8 26l10-16" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <path
            d="M8 26l20-18"
            stroke={accent}
            strokeWidth="1.6"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "matrices-linear-transforms":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M10 9H7v18h3M26 9h3v18h-3"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <polygon
            points="12,23 16,13 24,13 20,23"
            fill={accent}
            fillOpacity="0.3"
            stroke={accent}
            strokeWidth="1.4"
          />
        </svg>
      );
    case "complex-argand-de-moivre":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 18h22M18 7v22" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 2" />
          <line
            x1="18"
            y1="18"
            x2="25"
            y2="11"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="25" cy="11" r="2.2" fill={accent} />
        </svg>
      );
    case "conic-sections-eccentricity":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="11" ry="6.5" stroke={stroke} strokeWidth="1.6" />
          <circle cx="12" cy="18" r="2" fill={accent} />
          <circle cx="24" cy="18" r="2" fill={accent} />
        </svg>
      );
    case "taylor-maclaurin-series":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 18c4-10 8-10 12 0s8 10 12 0"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M8 24Q18 6 28 22"
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "differential-equations-slope":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 14l4-3M16 14l4-3M24 14l4-3M8 24l4-3M16 24l4-3M24 24l4-3"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M7 27c6-3 13-9 22-18" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "binomial-poisson-distributions":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="21" width="4" height="7" fill={stroke} />
          <rect x="13" y="13" width="4" height="15" fill={accent} />
          <rect x="19" y="10" width="4" height="18" fill={accent} />
          <rect x="25" y="18" width="4" height="10" fill={stroke} />
        </svg>
      );
    case "fourier-harmonic-synthesis":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 22V12h12v10h12V12" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <path
            d="M6 18c3-7 6-7 9 0s6 7 9 0 3-4 6 0"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pressure-force-area":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 21v7h20v-9" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path
            d="M9 17h5v4H9zM20 13h7v6h-7z"
            fill={accent}
            fillOpacity="0.35"
            stroke={accent}
            strokeWidth="1.3"
          />
          <path d="M11.5 9v6M23.5 11V6" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "speed-distance-time-graphs":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 9v18h22" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M8 25l8-8h6l6-7"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "electromagnet-coil-lab":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="15" width="20" height="6" rx="1.5" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M12 13v10M16 13v10M20 13v10M24 13v10"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="18" cy="27" r="2" fill={accent} />
        </svg>
      );
    case "color-prism-dispersion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,9 9,26 27,26"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M5 17l8 1" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M23 18l8-4M24 20l7 1M25 22l6 4"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "periodic-table-families":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="10" width="5" height="16" stroke={accent} strokeWidth="1.4" />
          <rect x="13" y="16" width="10" height="10" stroke={stroke} strokeWidth="1.4" />
          <rect x="24" y="10" width="5" height="16" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "diffusion-brownian-motion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="9" width="20" height="18" rx="2" stroke={stroke} strokeWidth="1.4" />
          <circle cx="13" cy="18" r="2" fill={accent} />
          <circle cx="19" cy="14" r="1.6" fill={accent} />
          <circle cx="22" cy="21" r="1.4" fill={stroke} />
          <path d="M13 18l6-4 3 7" stroke={accent} strokeWidth="1.1" strokeDasharray="2 2" />
        </svg>
      );
    case "combustion-fire-triangle":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,8 8,27 28,27"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M18 14c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7z" fill={accent} />
        </svg>
      );
    case "plant-vs-animal-cell":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="9" width="22" height="18" rx="4" stroke={stroke} strokeWidth="1.6" />
          <circle
            cx="15"
            cy="18"
            r="4"
            fill={accent}
            fillOpacity="0.3"
            stroke={accent}
            strokeWidth="1.4"
          />
          <ellipse cx="23" cy="15" rx="3" ry="2" fill={stroke} />
        </svg>
      );
    case "microscope-magnification-lab":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M16 9l5 9-3 2-5-9z" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M21 14c4 3 4 10-1 13H10"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="22"
            x2="20"
            y2="22"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "human-skeleton-joints":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11 10v13l14 4"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="23" r="3" fill={accent} />
        </svg>
      );
    case "carbon-nitrogen-cycles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="10" r="3" fill={accent} />
          <circle cx="10" cy="24" r="3" stroke={stroke} strokeWidth="1.4" />
          <circle cx="26" cy="24" r="3" stroke={stroke} strokeWidth="1.4" />
          <path
            d="M15 12l-4 9M14 25h8M24 21l-4-9"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "earth-layers-seismic":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18" cy="18" r="6" stroke={accent} strokeWidth="1.3" />
          <circle cx="18" cy="18" r="2.5" fill={accent} />
        </svg>
      );
    case "integers-number-line-ops":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="6"
            y1="22"
            x2="30"
            y2="22"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M12 22c0-6 12-6 12 0" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="22" r="2" fill={stroke} />
          <circle cx="24" cy="22" r="2" fill={accent} />
        </svg>
      );
    case "prime-factor-lcm-gcf":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="14" cy="18" r="7" stroke={stroke} strokeWidth="1.5" />
          <circle cx="22" cy="18" r="7" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "proportions-scale-drawings":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="18" width="8" height="8" stroke={stroke} strokeWidth="1.4" />
          <rect x="16" y="10" width="12" height="16" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
    case "work-energy-rollercoaster":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 12c5 0 7 15 13 15s7-9 11-9"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="17" cy="25" r="2.5" fill={accent} />
        </svg>
      );
    case "torque-rotational-equilibrium":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="7"
            y1="16"
            x2="29"
            y2="16"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <polygon
            points="18,16 14,25 22,25"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="9" y="18" width="4" height="5" fill={accent} />
          <rect x="24" y="18" width="3" height="4" fill={stroke} />
        </svg>
      );
    case "transformers-ac-transmission":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="14" y="9" width="8" height="18" stroke={stroke} strokeWidth="1.5" />
          <path
            d="M8 12c3 0 3 4 0 4s-3 4 0 4 3 4 0 4M28 11c-3 0-3 3 0 3s3 3 0 3-3 3 0 3 3 3 0 3"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "specific-heat-calorimetry":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 11v16h16V11" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <rect
            x="14"
            y="18"
            width="8"
            height="6"
            fill={accent}
            fillOpacity="0.45"
            stroke={accent}
            strokeWidth="1.3"
          />
        </svg>
      );
    case "electrolysis-brine-copper":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 13v15h20V13" stroke={stroke} strokeWidth="1.5" />
          <rect x="12" y="10" width="3" height="12" fill={accent} />
          <rect x="21" y="10" width="3" height="12" fill={stroke} />
        </svg>
      );
    case "alkanes-alkenes-isomers":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="18" r="2.8" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18" cy="18" r="2.8" stroke={accent} strokeWidth="1.5" />
          <circle cx="26" cy="18" r="2.8" stroke={stroke} strokeWidth="1.5" />
          <path d="M13 18h2M21 17h2M21 19h2" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "mole-molarity-dilutions":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M15 8h6v6l5 12a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2l5-12V8z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M12 22h12" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "reflex-arc-synapse":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 22l7-10h8l7 10"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="12" r="2.5" fill={accent} />
        </svg>
      );
    case "kidney-nephron-filtration":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M12 12c0 8 2 16 6 16s6-8 6-16"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="12" cy="11" r="3" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "immune-antibody-response":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 27v-9m0 0l-6-7m6 7l6-7"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="9" r="2.5" fill={accent} />
        </svg>
      );
    case "moon-orbits-libration-roche":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="5"
            fill={accent}
            fillOpacity="0.35"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <ellipse
            cx="18"
            cy="18"
            rx="12"
            ry="4.5"
            transform="rotate(-18 18 18)"
            stroke={accent}
            strokeWidth="1.4"
            strokeDasharray="2 1.5"
          />
        </svg>
      );
    case "inequalities-linear-programming":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="10,26 10,13 21,11 26,20 20,26"
            fill={accent}
            fillOpacity="0.3"
            stroke={accent}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "polynomial-zeros-endbehavior":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="6"
            y1="18"
            x2="30"
            y2="18"
            stroke={stroke}
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <path
            d="M7 26c3-14 6-14 9 0s6 12 13-14"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "set-theory-venn-operations":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="14" cy="15" r="6" stroke={stroke} strokeWidth="1.4" />
          <circle cx="22" cy="15" r="6" stroke={stroke} strokeWidth="1.4" />
          <circle cx="18" cy="22" r="6" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "geometric-constructions-loci":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,8 8,26 28,26"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="20" r="5.5" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "ac-rlc-impedance-resonance":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 25c5 0 8-14 12-14s7 14 12 14"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="9"
            x2="18"
            y2="27"
            stroke={stroke}
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "diffraction-grating-spectroscopy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M12 9v4M12 16v4M12 23v4" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M13 18h15M13 18l14-7M13 18l14 7"
            stroke={accent}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "nuclear-fission-fusion-binding":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="18" r="4" fill={accent} />
          <path d="M15 18l7-6M15 18l7 6" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="25" cy="12" r="2.8" stroke={stroke} strokeWidth="1.4" />
          <circle cx="25" cy="24" r="2.8" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "projectile-air-drag-terminal":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 25Q18 6 29 25" stroke={stroke} strokeWidth="1.3" strokeDasharray="2.5 2" />
          <path d="M7 25Q17 9 23 25" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "sn1-sn2-reaction-mechanisms":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3.5" fill={stroke} />
          <path
            d="M8 18h5M23 14l4-4M23 22l4 4"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "spectroscopy-ir-nmr-mass":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 12h6l2 14 2-14h5l2 9 2-9h5"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "crystal-unit-cells-bragg":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="13" width="12" height="12" stroke={stroke} strokeWidth="1.4" />
          <rect x="15" y="9" width="12" height="12" stroke={accent} strokeWidth="1.4" />
          <circle cx="18" cy="17" r="2" fill={accent} />
        </svg>
      );
    case "cellular-respiration-etc":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="11" ry="7" stroke={stroke} strokeWidth="1.6" />
          <path
            d="M10 18c2-3 4 3 6 0s4 3 6 0 4 3 4 0"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "cardiac-ecg-pressure-loop":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 19h5l2-4 3 11 3-17 3 13 2-3h6"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "crispr-recombinant-cloning":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 14h22M7 22h22" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M18 10v16"
            stroke={accent}
            strokeWidth="1.8"
            strokeDasharray="3 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "cosmic-microwave-dark-matter":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="10"
            stroke={accent}
            strokeOpacity="0.4"
            strokeWidth="2.5"
            strokeDasharray="3 2"
          />
          <ellipse cx="18" cy="18" rx="7" ry="2.8" transform="rotate(-25 18 18)" fill={stroke} />
        </svg>
      );
    case "sorting-algorithms-ics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="20" width="4" height="8" fill={stroke} />
          <rect x="13" y="15" width="4" height="13" fill={stroke} />
          <rect x="19" y="12" width="4" height="16" fill={accent} />
          <rect x="25" y="8" width="4" height="20" fill={accent} />
        </svg>
      );
    case "binary-alu-floating-point":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M9 11h4v14H9M17 11h10v14H17z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M22 15v6M19 18h6" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "eigenvalues-eigenvectors-2d":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="9"
            y1="27"
            x2="27"
            y2="9"
            stroke={stroke}
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
          <line
            x1="12"
            y1="24"
            x2="24"
            y2="12"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="24" cy="12" r="2.2" fill={accent} />
        </svg>
      );
    case "probability-bayes-theorem":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="9" width="20" height="18" rx="2" stroke={stroke} strokeWidth="1.5" />
          <line x1="18" y1="9" x2="18" y2="27" stroke={stroke} strokeWidth="1.2" />
          <rect x="9" y="10" width="8" height="7" fill={accent} fillOpacity="0.6" />
        </svg>
      );
    default:
      return renderExtendedGlyph(topicId, stroke, accent, discipline);
  }
}
