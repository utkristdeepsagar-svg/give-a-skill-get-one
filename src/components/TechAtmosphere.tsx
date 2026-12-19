import type { CSSProperties } from 'react';

// Decorative only: deterministic coordinates keep the server and client identical.
const PARTICLES = [
  [7, 19, 0], [17, 61, 2], [28, 32, 4], [41, 78, 1],
  [54, 16, 5], [66, 64, 3], [79, 28, 6], [91, 73, 2],
];

const LANDING_PARTICLES = [
  [4, 40, 1], [11, 78, 3], [22, 12, 5], [36, 55, 2],
  [49, 88, 4], [61, 34, 0], [73, 70, 6], [84, 14, 3],
  [94, 48, 5], [97, 82, 1],
];

interface TechAtmosphereProps {
  /** Adds the layered landing-page art: perspective floor, orbital trails, circuit edges and orbs. */
  rich?: boolean;
}

export function TechAtmosphere({ rich = false }: TechAtmosphereProps) {
  return (
    <div className="ss-atmosphere" aria-hidden="true">
      <div className="ss-mesh" />
      <div className="ss-tech-grid" />
      <div className="ss-orb ss-orb-lavender" />
      <div className="ss-orb ss-orb-blue" />
      <svg className="ss-circuits" viewBox="0 0 1200 700" fill="none" preserveAspectRatio="xMidYMid slice">
        <g stroke="currentColor" strokeWidth="1">
          <path d="M0 180h140l60 60h110m-310 55h98l45-45h75M1200 90h-170l-50 50h-94m314 312h-136l-52-52h-90M1020 700V550l-60-60H820M160 700V550l50-50h75" />
          <circle cx="310" cy="240" r="5" /><circle cx="218" cy="250" r="5" />
          <circle cx="886" cy="140" r="5" /><circle cx="922" cy="400" r="5" />
          <circle cx="820" cy="490" r="5" /><circle cx="285" cy="500" r="5" />
        </g>
      </svg>
      {PARTICLES.map(([left, top, delay], index) => (
        <span key={index} className="ss-particle" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `-${delay}s` } as CSSProperties} />
      ))}

      {rich && (
        <>
          <div className="ss-ref-floor" />
          <svg
            className="ss-ref-circuits ss-ref-circuits-left"
            viewBox="0 0 240 520"
            fill="none"
            preserveAspectRatio="xMinYMin meet"
          >
            <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-6 22h74l22 22v52l18 18h44v74" />
              <path d="M26 -6v66l26 26v62l16 16v58" />
              <path d="M-6 168h48l28 28v96l-20 20h-44" />
              <path d="M118 44h34v58l-18 18v40" />
              <path d="M-6 322h60l30 30v70" />
              <path d="M66 496v-56l22-22h30" />
              <path d="M170 108v72l20 20v64" />
            </g>
            <g fill="currentColor">
              <circle cx="108" cy="96" r="3.4" />
              <circle cx="170" cy="238" r="3.4" />
              <circle cx="102" cy="108" r="3.4" />
              <circle cx="170" cy="366" r="3.4" />
              <circle cx="84" cy="498" r="3.4" />
              <circle cx="136" cy="458" r="3.4" />
              <circle cx="84" cy="422" r="3.4" />
            </g>
          </svg>
          <svg
            className="ss-ref-circuits ss-ref-circuits-right"
            viewBox="0 0 260 560"
            fill="none"
            preserveAspectRatio="xMaxYMin meet"
          >
            <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M266 34h-92l-24 24v46l-18 18h-38v58" />
              <path d="M222 -6v84l-28 28v52l-14 14" />
              <path d="M266 150h-56l-30 30v78l18 18h44" />
              <path d="M148 70h-30v54l16 16v48" />
              <path d="M266 402h-74l-24 24v82l-18 18h-42" />
              <path d="M-4 270h48l26 26v64l18 18v76" />
              <path d="M-4 398h34l22 22v78" />
            </g>
            <g fill="currentColor">
              <circle cx="140" cy="120" r="3.4" />
              <circle cx="94" cy="218" r="3.4" />
              <circle cx="136" cy="106" r="3.4" />
              <circle cx="94" cy="358" r="3.4" />
              <circle cx="112" cy="526" r="3.4" />
              <circle cx="170" cy="526" r="3.4" />
              <circle cx="170" cy="402" r="3.4" />
            </g>
          </svg>
          <div className="ss-ref-rings" />
          <div className="ss-orb ss-ref-orb-left" />
          <div className="ss-orb ss-ref-orb-right" />
          <div className="ss-orb ss-ref-orb-mid" />
          <div className="ss-orb ss-ref-orb-top" />
          {LANDING_PARTICLES.map(([left, top, delay], index) => (
            <span
              key={`land-${index}`}
              className="ss-particle ss-ref-particle"
              style={{ left: `${left}%`, top: `${top}%`, animationDelay: `-${delay}s` } as CSSProperties}
            />
          ))}
        </>
      )}
    </div>
  );
}
