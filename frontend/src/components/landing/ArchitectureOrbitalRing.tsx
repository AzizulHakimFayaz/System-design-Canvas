import React from 'react';

interface OrbitalNode {
  angleDeg: number;
  label: string;
  tag: string;
  accent?: boolean;
  icon: 'gateway' | 'compute' | 'cache' | 'database' | 'queue' | 'metrics' | 'client' | 'review';
}

// 8 architectural system nodes evenly spaced every 45° around the orbital blueprint wheel
// At scroll 0°, the top arch prominently showcases Client -> API Gateway -> Compute Core -> Cache -> Database,
// and as the wheel rotates smoothly +90° clockwise on scroll, Queue, Metrics, and Human Review sweep across the horizon!
const ORBITAL_NODES: OrbitalNode[] = [
  { angleDeg: -90, label: 'Compute Core', tag: 'L4 · API', accent: true, icon: 'compute' },
  { angleDeg: -45, label: 'Redis Cache', tag: 'L5 · Fast', accent: true, icon: 'cache' },
  { angleDeg: 0, label: 'PostgreSQL', tag: 'L5 · Data', icon: 'database' },
  { angleDeg: 45, label: 'Event Stream', tag: 'Async Bus', icon: 'queue' },
  { angleDeg: 90, label: 'Observability', tag: 'L7 · Ops', icon: 'metrics' },
  { angleDeg: 135, label: 'Human Review', tag: 'L3 · FDE', icon: 'review' },
  { angleDeg: 180, label: 'Web Client', tag: 'L1 · User', icon: 'client' },
  { angleDeg: -135, label: 'API Gateway', tag: 'Edge · TLS', accent: true, icon: 'gateway' },
];

const renderNodeIcon = (icon: OrbitalNode['icon']) => {
  switch (icon) {
    case 'gateway':
      return (
        <path
          d="M0 -8 L7 -5 V1 C7 5.5 3.8 8.5 0 10 C-3.8 8.5 -7 5.5 -7 1 V-5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'compute':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-6" y="-6" width="12" height="12" rx="2" />
          <rect x="-2.5" y="-2.5" width="5" height="5" rx="0.8" />
          <path d="M-3 -9 V-6 M3 -9 V-6 M-3 6 V9 M3 6 V9 M-9 -3 H-6 M-9 3 H-6 M6 -3 H9 M6 3 H9" />
        </g>
      );
    case 'cache':
      return (
        <path
          d="M1 -9 L-6 1 H0 L-1 9 L6 -1 H0 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'database':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <ellipse cx="0" cy="-6" rx="7" ry="2.8" />
          <path d="M-7 -6 V5 C-7 6.8 -3.9 8 0 8 C3.9 8 7 6.8 7 5 V-6" />
          <path d="M-7 -0.5 C-7 1.2 -3.9 2.5 0 2.5 C3.9 2.5 7 1.2 7 -0.5" />
        </g>
      );
    case 'queue':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <rect x="-8" y="-5" width="4.5" height="10" rx="1.2" />
          <rect x="-2.25" y="-5" width="4.5" height="10" rx="1.2" />
          <rect x="3.5" y="-5" width="4.5" height="10" rx="1.2" />
        </g>
      );
    case 'metrics':
      return (
        <path
          d="M-8 3 H-4.5 L-2 -6 L2 6 L4.5 -1 H8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'review':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="-1.5" cy="-4.5" r="3.2" />
          <path d="M-7.5 7 C-7.5 3.6 -4.8 1.5 -1.5 1.5 C0.8 1.5 2.7 2.4 3.8 4" />
          <path d="M3 6.2 L5.2 8.2 L9 3.6" />
        </g>
      );
    case 'client':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="0" cy="0" r="7.5" />
          <ellipse cx="0" cy="0" rx="3.4" ry="7.5" />
          <path d="M-7.5 0 H7.5" />
        </g>
      );
  }
};

// Precompute 72 precision blueprint degree ticks around the monumental outer drafting bezel
const DEGREE_TICKS = Array.from({ length: 72 }, (_, i) => {
  const angle = (i * 5 * Math.PI) / 180;
  const isMajor = i % 6 === 0;
  const rInner = isMajor ? 398 : 406;
  const rOuter = 418;
  return {
    i,
    isMajor,
    x1: 450 + Math.cos(angle) * rInner,
    y1: 450 + Math.sin(angle) * rInner,
    x2: 450 + Math.cos(angle) * rOuter,
    y2: 450 + Math.sin(angle) * rOuter,
  };
});

export const ArchitectureOrbitalRing: React.FC = () => {
  const cx = 450;
  const cy = 450;
  const nodeOrbitRadius = 364;

  return (
    <div className="rs-arch-wheel" aria-hidden="true">
      {/* Deep warm solar cavity glow inside the architecture dial */}
      <div className="rs-ring-core-glow" />

      {/* Top radiant solar flare hugging the upper architecture arch */}
      <div className="rs-arch-top-flare" />

      <svg
        className="rs-arch-svg"
        viewBox="0 0 900 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Blueprint dot grid inside the inner chamber */}
          <pattern id="rsArchBlueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#ffad75" fillOpacity="0.22" />
          </pattern>

          <clipPath id="rsArchInnerClip">
            <circle cx={cx} cy={cy} r="306" />
          </clipPath>

          {/* Main structural arch bevel gradient — blazing solar orange at top, brushed obsidian below */}
          <linearGradient id="rsArchRingMetal" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffc57d" stopOpacity="0.96" />
            <stop offset="22%" stopColor="#f66f14" stopOpacity="0.88" />
            <stop offset="46%" stopColor="#4f2512" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#161b26" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#0a0d14" stopOpacity="0.9" />
          </linearGradient>

          {/* Razor-sharp outer specular rim */}
          <linearGradient id="rsArchOuterRim" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#ffad75" stopOpacity="0.68" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
          </linearGradient>

          {/* Glowing signal bus gradient */}
          <linearGradient id="rsArchSignalStroke" x1="15%" y1="0%" x2="85%" y2="60%">
            <stop offset="0%" stopColor="#ffad75" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#ffbd73" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#f66f14" stopOpacity="0.25" />
          </linearGradient>

          {/* Soft glow filter for live packets & active nodes */}
          <filter id="rsArchGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Circular motion paths for orbiting architecture data packets */}
          <path
            id="rsOrbitPathOuter"
            d="M 450 86 A 364 364 0 1 1 449.9 86 Z"
          />
          <path
            id="rsOrbitPathInner"
            d="M 450 184 A 266 266 0 1 0 450.1 184 Z"
          />
        </defs>

        {/* 1. Inner Blueprint Dot Canvas + Concentric 7-Layer FDE Orbit Tracks */}
        <g clipPath="url(#rsArchInnerClip)">
          <circle cx={cx} cy={cy} r="306" fill="url(#rsArchBlueprintGrid)" />
          {/* Subtle architectural crosshairs */}
          <line x1={cx - 306} y1={cy} x2={cx + 306} y2={cy} stroke="#ffad75" strokeOpacity="0.08" strokeDasharray="4 6" />
          <line x1={cx} y1={cy - 306} x2={cx} y2={cy + 306} stroke="#ffad75" strokeOpacity="0.08" strokeDasharray="4 6" />
          {/* Diagonal topology spokes connecting opposite nodes */}
          <line x1={cx - 220} y1={cy - 220} x2={cx + 220} y2={cy + 220} stroke="#f66f14" strokeOpacity="0.1" />
          <line x1={cx + 220} y1={cy - 220} x2={cx - 220} y2={cy + 220} stroke="#f66f14" strokeOpacity="0.1" />
        </g>

        {/* Concentric FDE Layer Rings */}
        <circle cx={cx} cy={cy} r="266" stroke="#ffad75" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="5 7" />
        <circle cx={cx} cy={cy} r="222" stroke="#f66f14" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="176" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="2 8" />

        {/* 2. Primary Thick Architectural Chassis Ring (monumental 1144px RedSun arch scale) */}
        <circle
          cx={cx}
          cy={cy}
          r="364"
          stroke="#0a0e16"
          strokeWidth="108"
          strokeOpacity="0.92"
        />
        <circle
          cx={cx}
          cy={cy}
          r="364"
          stroke="url(#rsArchRingMetal)"
          strokeWidth="106"
          strokeOpacity="0.44"
        />

        {/* Highlighted glowing upper solar arc sweeping across the structural chassis */}
        <path
          d="M 142 256 A 364 364 0 0 1 758 256"
          stroke="url(#rsArchRingMetal)"
          strokeWidth="96"
          strokeLinecap="butt"
          strokeOpacity="0.62"
        />

        {/* Razor-sharp metallic outer & inner bezel rims */}
        <circle cx={cx} cy={cy} r="418" stroke="url(#rsArchOuterRim)" strokeWidth="2.4" />
        <circle cx={cx} cy={cy} r="310" stroke="url(#rsArchOuterRim)" strokeWidth="2" strokeOpacity="0.88" />

        {/* Mid-track glowing data pipeline rail connecting all 8 architecture nodes */}
        <circle
          cx={cx}
          cy={cy}
          r={nodeOrbitRadius}
          stroke="url(#rsArchSignalStroke)"
          strokeWidth="1.6"
          strokeDasharray="8 6"
        />

        {/* 3. Precision Drafting / Engineering Degree Ticks along the outer bevel */}
        <g>
          {DEGREE_TICKS.map((t) => (
            <line
              key={t.i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isMajor ? '#ffcf99' : '#ffffff'}
              strokeOpacity={t.isMajor ? 0.52 : 0.18}
              strokeWidth={t.isMajor ? 1.5 : 1}
            />
          ))}
        </g>

        {/* 4. Live Animated Data Packets Streaming Along the Orbital System Bus */}
        <g filter="url(#rsArchGlow)">
          <circle r="4.5" fill="#fff2df">
            <animateMotion dur="9s" repeatCount="indefinite">
              <mpath href="#rsOrbitPathOuter" />
            </animateMotion>
          </circle>
          <circle r="3.5" fill="#ffad75">
            <animateMotion dur="9s" begin="-4.5s" repeatCount="indefinite">
              <mpath href="#rsOrbitPathOuter" />
            </animateMotion>
          </circle>
          <circle r="3" fill="#f66f14">
            <animateMotion dur="13s" repeatCount="indefinite">
              <mpath href="#rsOrbitPathInner" />
            </animateMotion>
          </circle>
          <circle r="2.8" fill="#ffcf99">
            <animateMotion dur="13s" begin="-6.5s" repeatCount="indefinite">
              <mpath href="#rsOrbitPathInner" />
            </animateMotion>
          </circle>
        </g>

        {/* 5. Eight Distributed Architecture Node Pods Mounted Around the Orbital Wheel */}
        {ORBITAL_NODES.map((node) => {
          const rad = (node.angleDeg * Math.PI) / 180;
          const x = cx + Math.cos(rad) * nodeOrbitRadius;
          const y = cy + Math.sin(rad) * nodeOrbitRadius;
          const tangentRot = node.angleDeg + 90;

          return (
            <g key={node.label} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tangentRot})`}>
              {/* Radial connector spoke from node into inner FDE ring */}
              <line
                x1="0"
                y1="27"
                x2="0"
                y2="98"
                stroke={node.accent ? '#ffad75' : '#f66f14'}
                strokeOpacity={node.accent ? 0.55 : 0.28}
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {/* Inner connection port dot */}
              <circle
                cx="0"
                cy="98"
                r="3.2"
                fill={node.accent ? '#ffbd73' : '#f66f14'}
                fillOpacity={node.accent ? 0.95 : 0.65}
              />

              {/* Sleek dark obsidian architecture node card tangent to the ring (generous width for labels) */}
              <rect
                x="-76"
                y="-26"
                width="152"
                height="52"
                rx="13"
                fill="#0b0f18"
                fillOpacity="0.95"
                stroke={node.accent ? '#ffad75' : 'rgba(247, 114, 24, 0.45)'}
                strokeWidth={node.accent ? '1.5' : '1.1'}
              />

              {/* Subtle warm inner highlight bar at top of node pod */}
              <line
                x1="-58"
                y1="-25"
                x2="58"
                y2="-25"
                stroke={node.accent ? '#ffd9ad' : '#f66f14'}
                strokeOpacity={node.accent ? 0.85 : 0.4}
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* Left & right magnetic handle ports (signature System Design Canvas motif!) */}
              <circle cx="-76" cy="0" r="3.5" fill="#0b0f18" stroke="#ffad75" strokeWidth="1.4" />
              <circle cx="76" cy="0" r="3.5" fill="#0b0f18" stroke="#ffad75" strokeWidth="1.4" />

              {/* Icon housing */}
              <rect
                x="-64"
                y="-15"
                width="30"
                height="30"
                rx="8"
                fill={node.accent ? 'rgba(246, 111, 20, 0.24)' : 'rgba(255, 255, 255, 0.05)'}
                stroke={node.accent ? 'rgba(255, 173, 117, 0.55)' : 'rgba(255, 255, 255, 0.14)'}
                strokeWidth="1"
              />
              <g
                transform="translate(-49, 0)"
                style={{ color: node.accent ? '#ffd29d' : '#cbd5e1' }}
              >
                {renderNodeIcon(node.icon)}
              </g>

              {/* Node title & FDE layer tag */}
              <text
                x="-24"
                y="-3"
                fill="#ffffff"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                {node.label}
              </text>
              <text
                x="-24"
                y="12"
                fill={node.accent ? '#ffad75' : 'rgba(255, 255, 255, 0.55)'}
                fontSize="9.5"
                fontWeight="500"
                fontFamily="Inter, sans-serif"
              >
                {node.tag}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
