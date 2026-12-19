import type { CSSProperties } from 'react';

// Decorative only: deterministic coordinates keep the server and client identical.
const PARTICLES = [
  [7, 19, 0], [17, 61, 2], [28, 32, 4], [41, 78, 1],
  [54, 16, 5], [66, 64, 3], [79, 28, 6], [91, 73, 2],
];

export function TechAtmosphere() {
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
    </div>
  );
}