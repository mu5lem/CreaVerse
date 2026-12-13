import { Discipline, TopicId } from "../types/science";

export function renderExtendedGlyph(
  topicId: TopicId,
  stroke: string,
  accent: string,
  discipline?: Discipline,
) {
  switch (topicId) {
    case "thermal-expansion-bimetallic":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 22c6 0 12-3 19-10" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 25c6 0 12-3 19-10" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "shadow-formation-pinhole":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="17" y1="8" x2="17" y2="16" stroke={stroke} strokeWidth="2" />
          <line x1="17" y1="20" x2="17" y2="28" stroke={stroke} strokeWidth="2" />
          <path
            d="M7 11l20 14M7 25l20-14"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "energy-transformations-pendulum":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 12h10c4 0 7 4 12 4" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M6 21h10c4 0 6 4 12 5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "convection-sea-land-breeze":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 22c0-7 16-7 16 0s-16 6-16 0z" stroke={accent} strokeWidth="1.6" />
          <path d="M6 27h24" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "electric-bell-relay":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M11 21a7 7 0 0 1 14 0" stroke={stroke} strokeWidth="1.7" />
          <circle cx="18" cy="24" r="2.2" fill={accent} />
          <path d="M8 12h7" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "element-compound-mixture-lab":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="12" cy="14" r="3" fill={stroke} />
          <circle cx="22" cy="12" r="2.5" fill={accent} />
          <circle cx="26" cy="16" r="2.5" fill={accent} />
          <circle cx="15" cy="24" r="2.5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="24" cy="24" r="2.5" fill={accent} />
        </svg>
      );
    case "chromatography-ink-separation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="12" y="7" width="12" height="22" rx="1.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18" cy="12" r="2" fill={accent} />
          <circle cx="18" cy="18" r="2" fill={stroke} />
          <circle cx="18" cy="24" r="1.8" fill={accent} />
        </svg>
      );
    case "evaporation-crystallization":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,9 25,18 18,27 11,18"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M18 9v18M11 18h14" stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
    case "metals-vs-nonmetals-lab":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect
            x="8"
            y="13"
            width="9"
            height="10"
            rx="1.5"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1.5"
          />
          <polygon
            points="24,12 29,21 20,24"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "air-composition-oxygen-candle":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="12" y="8" width="12" height="20" rx="2" stroke={stroke} strokeWidth="1.5" />
          <path d="M12 22h12" stroke={accent} strokeWidth="2" />
          <circle cx="18" cy="16" r="2" fill={accent} />
        </svg>
      );
    case "reversible-irreversible-changes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M9 14h16l-3-3M27 22H11l3 3"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "water-hardness-soap-lather":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="13" cy="14" r="3" stroke={accent} strokeWidth="1.5" />
          <circle cx="20" cy="12" r="2.4" stroke={stroke} strokeWidth="1.4" />
          <circle cx="23" cy="18" r="3.2" stroke={accent} strokeWidth="1.5" />
          <path d="M9 26h18" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "neutralization-antacid-stomach":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 8c-4 6-6 9-6 13a6 6 0 0 0 12 0c0-4-2-7-6-13z"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <path d="M15 21h6M18 18v6" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "alloy-structure-strength":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="13" r="2.5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="18" cy="13" r="3.3" fill={accent} />
          <circle cx="25" cy="13" r="2.5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="13" cy="22" r="2.5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="22" cy="22" r="2.5" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "fossil-fuels-fractional-intro":
    case "fractional-distillation-petro":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="13" y="7" width="10" height="22" rx="3" stroke={stroke} strokeWidth="1.5" />
          <path d="M13 13h10M13 18h10M13 23h10" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case "flower-pollination-fertilization":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="14" r="3" fill={accent} />
          <circle cx="18" cy="8" r="2.5" stroke={stroke} strokeWidth="1.3" />
          <circle cx="12" cy="13" r="2.5" stroke={stroke} strokeWidth="1.3" />
          <circle cx="24" cy="13" r="2.5" stroke={stroke} strokeWidth="1.3" />
          <path d="M18 17v11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "vertebrae-invertebrate-key":
    case "phylogenetic-cladogram-ap":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 26l10-16 10 16M13 18l5-8M23 18l-5 8"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="10" r="2" fill={accent} />
        </svg>
      );
    case "human-teeth-plaque-decay":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11 11c0-3 3-3 7-1 4-2 7-2 7 1 0 5-2 14-4 14-1.5 0-2-5-3-5s-1.5 5-3 5c-2 0-4-9-4-14z"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <circle cx="20" cy="14" r="1.8" fill={accent} />
        </svg>
      );
    case "microbes-yeast-fermentation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M14 20h8l2 8H12l2-8z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <circle
            cx="18"
            cy="13"
            r="5"
            fill={accent}
            fillOpacity="0.35"
            stroke={accent}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "human-eye-pupil-reflex":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 18c4-6 20-6 24 0-4 6-20 6-24 0z" stroke={stroke} strokeWidth="1.6" />
          <circle cx="18" cy="18" r="4" stroke={accent} strokeWidth="1.5" />
          <circle cx="18" cy="18" r="1.8" fill={accent} />
        </svg>
      );
    case "leaf-stomata-transpiration":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="18" rx="4" ry="8" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="22" cy="18" rx="4" ry="8" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="18" cy="18" rx="2" ry="5" fill={accent} fillOpacity="0.5" />
        </svg>
      );
    case "ecosystem-adaptations-biomes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 9v18M13 15v5h5M23 13v6h-5"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8 27h20" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "food-chain-bioaccumulation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,8 8,27 28,27"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon points="18,8 14,15 22,15" fill={accent} />
        </svg>
      );
    case "decimals-place-value-grid":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="20" height="20" stroke={stroke} strokeWidth="1.4" />
          <path d="M15 8v20M22 8v20M8 15h20M8 22h20" stroke={stroke} strokeOpacity="0.45" />
          <rect x="8" y="8" width="7" height="20" fill={accent} fillOpacity="0.5" />
        </svg>
      );
    case "percentage-discount-tax-bars":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line
            x1="10"
            y1="26"
            x2="26"
            y2="10"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="24" cy="24" r="2.5" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case "order-of-operations-pemdas":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M12 9c-3 4-3 14 0 18M24 9c3 4 3 14 0 18"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M15 18h6M18 15v6" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "symmetry-rotational-tessellation":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon points="18,8 26,13 26,23 18,28 10,23 10,13" stroke={stroke} strokeWidth="1.5" />
          <line
            x1="18"
            y1="8"
            x2="18"
            y2="28"
            stroke={accent}
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "pie-charts-bar-histograms":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.6" />
          <path d="M18 18V9a9 9 0 0 1 8 5l-8 4z" fill={accent} />
        </svg>
      );
    case "triangle-angles-inequality":
    case "similar-triangles-truss-heights":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="7,26 17,9 29,26"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="11,26 17,16 23,26"
            stroke={accent}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "unit-rates-speed-pricing":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="13" x2="30" y2="13" stroke={stroke} strokeWidth="1.5" />
          <line x1="6" y1="23" x2="30" y2="23" stroke={accent} strokeWidth="1.5" />
          <line x1="16" y1="10" x2="16" y2="26" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "constellations-circumpolar-sky":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="2.5" fill={accent} />
          <path
            d="M10 12a10 10 0 0 1 16 0M26 24a10 10 0 0 1-16 0"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "comets-asteroids-meteors":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="24" r="3" fill={accent} />
          <path
            d="M13 22l15-13M14 24l14-8"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mars-rovers-gravity-weight":
    case "escape-speed-atmosphere":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="20" r="8" stroke={stroke} strokeWidth="1.6" />
          <path d="M18 12V6m-3 3l3-3 3 3" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "sundial-solar-noon-shadow":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="24" rx="11" ry="4" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 24l5-13" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "earth-atmosphere-aurora":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 25a11 11 0 0 1 22 0" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 16c4-5 12-5 16 0" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "moon-craters-impact-energy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 24h5c2 3 10 3 12 0h5"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M18 9v10m-3-3l3 3 3-3" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "space-telescopes-wavelengths":
    case "radio-vs-optical-dish":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M9 22c3-8 15-8 18 0" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <line x1="18" y1="16" x2="18" y2="10" stroke={accent} strokeWidth="1.6" />
          <circle cx="18" cy="9" r="2" fill={accent} />
        </svg>
      );
    case "day-night-timezones-longitude":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 9a9 9 0 0 0 0 18z" fill={accent} fillOpacity="0.45" />
        </svg>
      );
    case "inner-rocky-vs-gas-giants":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="11" cy="18" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="23" cy="18" r="7" stroke={accent} strokeWidth="1.6" />
          <line
            x1="16"
            y1="9"
            x2="16"
            y2="27"
            stroke={stroke}
            strokeOpacity="0.35"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "artificial-satellites-leo-geo":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="4" fill={stroke} />
          <circle cx="18" cy="18" r="10" stroke={accent} strokeWidth="1.3" strokeDasharray="3 2" />
          <rect x="26" y="16" width="4" height="4" fill={accent} />
        </svg>
      );
    case "center-of-mass-toppling":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="10,27 18,9 26,27"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="19" r="2.2" fill={accent} />
          <line
            x1="18"
            y1="19"
            x2="18"
            y2="27"
            stroke={accent}
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "total-internal-reflection-fiber":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="6" y="12" width="24" height="12" rx="2" stroke={stroke} strokeWidth="1.4" />
          <path d="M7 22l7-8 8 8 7-8" stroke={accent} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case "electronic-configuration-shells":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="2.5" fill={accent} />
          <circle cx="18" cy="18" r="6" stroke={stroke} strokeWidth="1.3" />
          <circle cx="18" cy="18" r="10" stroke={stroke} strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="28" cy="18" r="1.8" fill={accent} />
        </svg>
      );
    case "titration-volumetric-flask":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 6v9M14 17h8l4 10H10l4-10z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M12 24h12" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    case "enthalpy-endo-exothermic":
    case "hess-cycle-calorimetry-fsc":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 14h6c3-7 7-7 10 9h6"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M7 27h22" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
        </svg>
      );
    case "reactivity-series-displacement":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="15" y="7" width="6" height="16" rx="1" stroke={stroke} strokeWidth="1.5" />
          <path d="M9 17v11h18V17" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18" cy="21" r="2.2" fill={accent} />
        </svg>
      );
    case "esters-carboxylic-alcohols":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 22l7-5 6 4 7-4"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="15"
            y1="17"
            x2="15"
            y2="10"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="15" cy="9" r="2" fill={accent} />
        </svg>
      );
    case "salts-precipitation-solubility":
    case "ksp-solubility-common-ion":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 10v17h16V10" stroke={stroke} strokeWidth="1.5" />
          <rect x="11" y="23" width="14" height="3" fill={accent} />
          <circle cx="15" cy="18" r="1.4" fill={accent} />
          <circle cx="21" cy="20" r="1.4" fill={accent} />
        </svg>
      );
    case "haber-process-yield-control":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="9" y="10" width="18" height="16" rx="3" stroke={stroke} strokeWidth="1.5" />
          <path d="M13 16h10M23 20H13" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "human-brain-lobes-homeostasis":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 26c-6 0-10-4-10-9a7 7 0 0 1 10-6 7 7 0 0 1 10 6c0 5-4 9-10 9z"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M18 11v15" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
    case "hormones-insulin-glucagon":
    case "menstrual-hormone-feedback":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 18c4-9 8-9 12 0s8 9 8 0"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line
            x1="6"
            y1="18"
            x2="30"
            y2="18"
            stroke={stroke}
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
        </svg>
      );
    case "nitrogen-fixation-symbiosis":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 8v19M18 19l-6 5M18 22l6 4"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="24" r="2.2" fill={accent} />
          <circle cx="24" cy="26" r="2.2" fill={accent} />
        </svg>
      );
    case "heart-valves-ecg-pulse-hs":
    case "respiration-aerobic-anaerobic":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 19h5l2-6 3 12 3-14 2 8h7"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "ecology-quadrat-sampling":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="20" height="20" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 8v20M8 18h20" stroke={stroke} strokeOpacity="0.45" />
          <circle cx="13" cy="13" r="1.8" fill={accent} />
          <circle cx="23" cy="23" r="1.8" fill={accent} />
        </svg>
      );
    case "cloning-selective-breeding":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="13" cy="18" r="5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="23" cy="18" r="5" stroke={accent} strokeWidth="1.5" />
          <circle cx="13" cy="18" r="1.8" fill={accent} />
          <circle cx="23" cy="18" r="1.8" fill={accent} />
        </svg>
      );
    case "trigonometric-graphs-phase":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="6" y1="18" x2="30" y2="18" stroke={stroke} strokeOpacity="0.4" />
          <path
            d="M6 18c3-9 6-9 9 0s6 9 9 0 6-9 6 0"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "coordinate-midpoints-circles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.6" />
          <line x1="18" y1="18" x2="24" y2="12" stroke={accent} strokeWidth="1.5" />
          <line
            x1="19"
            y1="7"
            x2="29"
            y2="17"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "rational-functions-asymptotes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="18" y1="7" x2="18" y2="29" stroke={stroke} strokeDasharray="2 2" />
          <path
            d="M7 16c6 0 9-2 10-8M19 28c1-6 4-8 10-8"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "cumulative-frequency-boxplots":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="7" y1="18" x2="29" y2="18" stroke={stroke} strokeWidth="1.5" />
          <rect
            x="13"
            y="13"
            width="10"
            height="10"
            fill={accent}
            fillOpacity="0.35"
            stroke={accent}
            strokeWidth="1.5"
          />
          <line x1="18" y1="13" x2="18" y2="23" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case "matrices-2x2-cramer-matric":
    case "markov-chains-steady-state":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11 9H8v18h3M25 9h3v18h-3"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="14" cy="14" r="1.8" fill={accent} />
          <circle cx="22" cy="14" r="1.8" fill={stroke} />
          <circle cx="14" cy="22" r="1.8" fill={stroke} />
          <circle cx="22" cy="22" r="1.8" fill={accent} />
        </svg>
      );
    case "retrograde-motion-epicycles":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 22c7-8 14-8 10-2s-1 7 12-4"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "solar-flares-sunspot-cycle":
    case "solar-fusion-pp-chain":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="8" stroke={stroke} strokeWidth="1.6" />
          <circle cx="15" cy="17" r="1.8" fill={accent} />
          <circle cx="21" cy="19" r="1.8" fill={accent} />
          <path d="M25 13c4-2 5 3 2 5" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "parallax-distance-parsec":
    case "galactic-parallax-cepheids":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,8 10,27 26,27"
            stroke={stroke}
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
          <circle cx="18" cy="8" r="2.2" fill={accent} />
          <circle cx="10" cy="27" r="2" fill={stroke} />
          <circle cx="26" cy="27" r="2" fill={stroke} />
        </svg>
      );
    case "binary-star-light-curves":
    case "roche-lobe-mass-transfer":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="13" cy="16" r="4" fill={accent} />
          <circle cx="23" cy="16" r="3" stroke={stroke} strokeWidth="1.5" />
          <path d="M7 26h7l2 3 3-3h10" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "planetary-rings-roche-limit":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="5" fill={accent} />
          <ellipse
            cx="18"
            cy="18"
            rx="12"
            ry="4"
            transform="rotate(-20 18 18)"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "asteroids-kirkwood-gaps":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="11" width="5" height="16" fill={stroke} />
          <rect x="16" y="13" width="4" height="14" fill={accent} />
          <rect x="24" y="10" width="5" height="17" fill={stroke} />
        </svg>
      );
    case "stellar-magnitudes-flux":
    case "supernova-type1a-dark-energy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3.5" fill={accent} />
          <path
            d="M18 7v4M18 25v4M7 18h4M25 18h4M10 10l3 3M23 23l3 3"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "spectral-classes-obafgkm":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="7" y="12" width="22" height="12" rx="2" stroke={stroke} strokeWidth="1.5" />
          <line x1="12" y1="12" x2="12" y2="24" stroke={accent} strokeWidth="1.6" />
          <line x1="18" y1="12" x2="18" y2="24" stroke={accent} strokeWidth="1.6" />
          <line x1="23" y1="12" x2="23" y2="24" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "tidal-heating-io-europa":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="9" ry="6" stroke={stroke} strokeWidth="1.6" />
          <circle cx="18" cy="18" r="2.5" fill={accent} />
        </svg>
      );
    case "lagrange-points-jwst":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="12" cy="18" r="4" fill={accent} />
          <circle cx="23" cy="18" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="29" cy="18" r="1.5" fill={accent} />
          <circle cx="18" cy="10" r="1.5" fill={stroke} />
        </svg>
      );
    case "hohmann-transfer-mars":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="2.5" fill={accent} />
          <circle cx="18" cy="18" r="6" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="18" cy="18" r="11" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
          <path
            d="M12 18a9 8.5 0 0 1 17 0"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "albedo-planetary-equilibrium":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="20" r="7" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 9l5 6m0-6l5 6" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "meteor-shower-radiant":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="14" r="2" fill={accent} />
          <path
            d="M18 14l-10 12M18 14l10 12M18 14l-2 14M18 14l5 13"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "supernova-remnants-elements":
    case "gauss-electric-flux-spheres":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10" stroke={stroke} strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="18" cy="18" r="6" stroke={accent} strokeWidth="1.4" />
          <circle cx="18" cy="18" r="2.2" fill={accent} />
        </svg>
      );
    case "gravitation-potential-wells":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 10c7 0 9 18 12 18s5-18 12-18"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <ellipse cx="18" cy="10" rx="12" ry="3" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case "polarization-malus-law":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="14" cy="18" r="7" stroke={stroke} strokeWidth="1.4" />
          <line x1="14" y1="12" x2="14" y2="24" stroke={stroke} strokeWidth="1.5" />
          <circle cx="22" cy="18" r="7" stroke={accent} strokeWidth="1.4" />
          <line x1="18" y1="14" x2="26" y2="22" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "compton-scattering-xrays":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 18h10l9-8M16 18l9 8"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="16" cy="18" r="2.5" fill={stroke} />
        </svg>
      );
    case "arrhenius-activation-energy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M7 9l22 18" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 8v20h22" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.3" />
        </svg>
      );
    case "transition-metals-crystal-field":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="9" y1="12" x2="17" y2="12" stroke={accent} strokeWidth="2" />
          <line x1="19" y1="12" x2="27" y2="12" stroke={accent} strokeWidth="2" />
          <line x1="8" y1="24" x2="14" y2="24" stroke={stroke} strokeWidth="2" />
          <line x1="15" y1="24" x2="21" y2="24" stroke={stroke} strokeWidth="2" />
          <line x1="22" y1="24" x2="28" y2="24" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "benzene-electrophilic-aromatic":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="18,7 27,12.5 27,23.5 18,29 9,23.5 9,12.5"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <circle cx="18" cy="18" r="5" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "stereochemistry-enantiomers-optical":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="18" y1="7" x2="18" y2="29" stroke={stroke} strokeDasharray="2 2" />
          <circle cx="11" cy="18" r="3" stroke={accent} strokeWidth="1.5" />
          <circle cx="25" cy="18" r="3" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case "raoult-vapor-pressure-azeotrope":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M8 25c6-12 14-14 20-16M8 25c6-3 14-6 20-16"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "hardy-weinberg-selection-ap":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M7 18l5-4 5 7 5-10 7 4"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "synaptic-transmission-neuro":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 14h10a4 4 0 0 1 0 8H8" stroke={stroke} strokeWidth="1.6" />
          <path d="M24 11v14" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="18" r="1.5" fill={accent} />
        </svg>
      );
    case "muscle-sarcomere-sliding":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="8" y1="12" x2="16" y2="12" stroke={stroke} strokeWidth="2" />
          <line x1="20" y1="12" x2="28" y2="12" stroke={stroke} strokeWidth="2" />
          <line x1="12" y1="18" x2="24" y2="18" stroke={accent} strokeWidth="3" />
          <line x1="8" y1="24" x2="16" y2="24" stroke={stroke} strokeWidth="2" />
          <line x1="20" y1="24" x2="28" y2="24" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "dna-operon-epigenetics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="13" cy="18" r="4" stroke={stroke} strokeWidth="1.5" />
          <circle cx="23" cy="18" r="4" stroke={stroke} strokeWidth="1.5" />
          <path d="M7 14h22" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "chi-square-genetics-ap":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11 11l14 14M25 11L11 25"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="26" cy="10" r="2" fill={accent} />
        </svg>
      );
    case "photosynthesis-c3-c4-cam":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.4" />
          <circle
            cx="18"
            cy="18"
            r="4.5"
            fill={accent}
            fillOpacity="0.4"
            stroke={accent}
            strokeWidth="1.4"
          />
        </svg>
      );
    case "kidney-loop-of-henle-adh":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M12 8v15a6 6 0 0 0 12 0V8"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <line x1="15" y1="18" x2="21" y2="18" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
    case "signal-transduction-gpcr":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="9" r="2.2" fill={accent} />
          <circle cx="12" cy="19" r="2.2" fill={stroke} />
          <circle cx="24" cy="19" r="2.2" fill={stroke} />
          <path
            d="M18 11l-6 6M18 11l6 6M12 21l-4 6M24 21l4 6"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "partial-derivatives-gradients":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="10" ry="7" stroke={stroke} strokeWidth="1.4" />
          <ellipse cx="18" cy="18" rx="5" ry="3.5" stroke={stroke} strokeWidth="1.3" />
          <path d="M18 18l8-6" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "integration-by-parts-volumes":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="13" cy="18" rx="3" ry="8" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="23" cy="18" rx="2.5" ry="5" stroke={accent} strokeWidth="1.5" />
          <path d="M13 10l10 3M13 26l10-3" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "parametric-polar-roses":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M18 8c3 4 3 16 0 20-3-4-3-16 0-20z" stroke={accent} strokeWidth="1.4" />
          <path d="M8 18c4-3 16-3 20 0-4 3-16 3-20 0z" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "hypothesis-testing-pvalues":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 25c5 0 7-15 12-15s7 15 12 15" stroke={stroke} strokeWidth="1.6" />
          <path d="M24 18l6 7h-6z" fill={accent} />
        </svg>
      );
    case "binary-search-trees-ics":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="10" r="2.5" fill={accent} />
          <circle cx="11" cy="20" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="25" cy="20" r="2.5" stroke={stroke} strokeWidth="1.5" />
          <path d="M16 12l-4 6M20 12l4 6" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "gravitational-lensing-einstein":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="8" stroke={accent} strokeWidth="2" strokeDasharray="5 2" />
          <circle cx="18" cy="18" r="3" fill={stroke} />
        </svg>
      );
    case "doppler-spectroscopy-exoplanets":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="4" fill={accent} />
          <circle cx="28" cy="18" r="2" fill={stroke} />
          <path d="M12 18c0-3 12-3 12 0" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );
    case "chandrasekhar-white-dwarf":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="5" fill={stroke} />
          <path
            d="M9 18h3M24 18h3M18 9v3M18 24v3"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pulsar-lighthouse-spindown":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3.5" fill={accent} />
          <path d="M18 18L9 9M18 18l9 9" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="18" cy="18" rx="10" ry="4" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case "cmb-blackbody-anisotropy":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="11" ry="7" stroke={stroke} strokeWidth="1.5" />
          <circle cx="14" cy="17" r="2" fill={accent} />
          <circle cx="22" cy="19" r="1.8" fill={stroke} />
        </svg>
      );
    case "accretion-disk-eddington":
    case "kerr-black-hole-ergosphere":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="12" ry="4" stroke={accent} strokeWidth="1.8" />
          <circle cx="18" cy="18" r="4" fill="#0F172A" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "jeans-instability-star-birth":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="9" stroke={stroke} strokeWidth="1.3" strokeDasharray="3 2" />
          <path
            d="M9 18h4M23 18h4M18 9v4M18 23v4"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "synchrotron-jet-relativistic":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="3" fill={stroke} />
          <path d="M18 15V6M18 21v9" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="18" cy="18" rx="8" ry="2.5" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
    case "cosmic-nucleosynthesis-bbn":
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <circle cx="15" cy="15" r="3" fill={accent} />
          <circle cx="21" cy="15" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="15" cy="21" r="3" stroke={stroke} strokeWidth="1.5" />
          <circle cx="21" cy="21" r="3" fill={accent} />
        </svg>
      );
    default: {
      const inferred =
        discipline ??
        (topicId.startsWith("phys-")
          ? "Physics"
          : topicId.startsWith("chem-")
            ? "Chemistry"
            : topicId.startsWith("bio-")
              ? "Biology"
              : topicId.startsWith("math-")
                ? "Mathematics"
                : topicId.startsWith("cs-")
                  ? "Computer Science"
                  : "Astronomy");
      if (inferred === "Computer Science") {
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
            <rect x="11" y="11" width="14" height="14" rx="2.5" stroke={stroke} strokeWidth="1.6" />
            <rect x="15" y="15" width="6" height="6" rx="1" fill={accent} fillOpacity="0.65" />
            <path
              d="M15 7v4M21 7v4M15 25v4M21 25v4M7 15h4M7 21h4M25 15h4M25 21h4"
              stroke={accent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        );
      }
      if (inferred === "Physics") {
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
            <path
              d="M6 18c4-9 8-9 12 0s8 9 12 0"
              stroke={accent}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="18" cy="18" r="2.2" fill={stroke} />
          </svg>
        );
      }
      if (inferred === "Chemistry") {
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
            <path
              d="M14 8h8v5l5 13H9l5-13V8z"
              stroke={stroke}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M11 21h14l1.8 5H9.2L11 21z" fill={accent} fillOpacity="0.45" />
          </svg>
        );
      }
      if (inferred === "Biology") {
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
            <ellipse cx="18" cy="18" rx="10" ry="7" stroke={stroke} strokeWidth="1.5" />
            <circle cx="18" cy="18" r="3" fill={accent} />
          </svg>
        );
      }
      if (inferred === "Mathematics") {
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
            <path d="M8 27h20M9 27V9" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.2" />
            <path
              d="M10 25C15 24 19 14 27 10"
              stroke={accent}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
          <ellipse
            cx="18"
            cy="18"
            rx="11"
            ry="6.5"
            transform="rotate(-18 18 18)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="3" fill={accent} />
        </svg>
      );
    }
  }
}
