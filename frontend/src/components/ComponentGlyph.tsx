import React from 'react';

interface ComponentGlyphProps {
  catalogType: string;
  accent: string;
  isOptionalFuture?: boolean;
  size?: 'node' | 'thumb';
  label?: string;
  technology?: string;
}

const CROWD_PEOPLE: Array<[number, number, number]> = [
  // Back row (higher y is lower on screen)
  [70, 34, 0.72],
  [57, 41, 0.78],
  [83, 41, 0.78],
  [44, 49, 0.82],
  [70, 48, 0.85],
  [96, 49, 0.82],
  // Mid-upper
  [35, 60, 0.86],
  [54, 58, 0.9],
  [86, 58, 0.9],
  [105, 60, 0.86],
  [70, 62, 0.94],
  // Mid-lower
  [39, 73, 0.9],
  [57, 73, 0.95],
  [83, 73, 0.95],
  [101, 73, 0.9],
  [70, 79, 0.98],
  // Front row
  [46, 89, 0.95],
  [94, 89, 0.95],
  [60, 96, 1],
  [80, 96, 1],
  [70, 102, 1],
];

/**
 * Crisp dark-mode system architecture SVG illustrations modeled on matte-charcoal
 * technical diagrams with serif typography, glowing status LEDs, rose-outlined
 * cylinders, hexagonal load balancers, radial telemetry gauges, and session stores.
 */
export const ComponentGlyph: React.FC<ComponentGlyphProps> = ({
  catalogType,
  accent,
  isOptionalFuture = false,
  size = 'node',
  label,
  technology,
}) => {
  const strokeMain = '#c6c6ce';
  const strokeSoft = '#7c7c86';
  const strokeSubtle = '#45454e';
  const fillBody = '#202024';
  const fillDeep = '#17171a';
  const dash = isOptionalFuture ? '5 3.5' : undefined;

  const isThumb = size === 'thumb';
  const width = isThumb ? 34 : 148;
  const height = isThumb ? 26 : 118;

  const renderArtwork = () => {
    switch (catalogType) {
      /* ==================== PEOPLE & CLIENTS ==================== */
      case 'user': {
        const badgeText = (technology || '100,000 users').trim();
        const clippedBadge = badgeText.length > 18 ? `${badgeText.slice(0, 17)}…` : badgeText;
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Top pill badge ("100,000 users") */}
            {!isThumb && (
              <g>
                <rect
                  x="16"
                  y="2"
                  width="108"
                  height="23"
                  rx="5"
                  fill="#1d1d21"
                  stroke="#3f3f47"
                  strokeWidth="1.2"
                />
                <text
                  x="70"
                  y="17.5"
                  textAnchor="middle"
                  fill="#ededf0"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  fontSize="12"
                  fontWeight="500"
                >
                  {clippedBadge}
                </text>
              </g>
            )}
            {/* Dense organic crowd of overlapping user silhouettes */}
            <g transform={isThumb ? 'translate(0, -10) scale(1.06)' : undefined}>
              {CROWD_PEOPLE.map(([cx, cy, opacity], i) => (
                <g key={i} opacity={opacity}>
                  <path
                    d={`M${cx - 8.2} ${cy + 12} C${cx - 8.2} ${cy + 5.6} ${cx + 8.2} ${cy + 5.6} ${cx + 8.2} ${cy + 12}`}
                    fill="#141416"
                    stroke="#9898a0"
                    strokeWidth="1.35"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r="3.8"
                    fill="#141416"
                    stroke="#9898a0"
                    strokeWidth="1.35"
                  />
                </g>
              ))}
            </g>
          </g>
        );
      }

      case 'support-agent':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="62" cy="40" r="14" fill={fillBody} stroke={strokeMain} strokeWidth="1.8" />
            <path
              d="M44 39c0-10.5 8-18.5 18-18.5s18 8 18 18.5"
              fill="none"
              stroke={accent}
              strokeWidth="2.1"
            />
            <rect x="40" y="35" width="6" height="12" rx="2.5" fill={accent} />
            <rect x="78" y="35" width="6" height="12" rx="2.5" fill={accent} />
            <path d="M81 47c0 5-4 8-10 8" fill="none" stroke={accent} strokeWidth="1.7" />
            <path
              d="M35 88c0-14 12-23 27-23s27 9 27 23"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
            />
            {/* Health / approval checkmark badge */}
            <circle cx="101" cy="30" r="11" fill="#13261b" stroke="#4ade80" strokeWidth="1.7" />
            <path d="M96 30.2l3.2 3.3 6.3-6.6" fill="none" stroke="#4ade80" strokeWidth="1.9" />
          </g>
        );

      case 'browser':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="16"
              y="22"
              width="108"
              height="76"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <line x1="16" y1="38" x2="124" y2="38" stroke={strokeSubtle} strokeWidth="1.4" />
            <circle cx="27" cy="30" r="2.3" fill="#f87171" />
            <circle cx="36" cy="30" r="2.3" fill="#eab308" />
            <circle cx="45" cy="30" r="2.3" fill="#4ade80" />
            <rect x="55" y="27.5" width="56" height="5" rx="2.5" fill={fillDeep} stroke={strokeSubtle} strokeWidth="0.9" />
            <rect x="26" y="48" width="34" height="38" rx="4" fill={fillDeep} stroke="#5eead4" strokeWidth="1.4" />
            <line x1="70" y1="53" x2="112" y2="53" stroke={strokeMain} strokeWidth="1.8" />
            <line x1="70" y1="64" x2="104" y2="64" stroke={strokeSoft} strokeWidth="1.6" />
            <line x1="70" y1="75" x2="96" y2="75" stroke={strokeSoft} strokeWidth="1.6" />
          </g>
        );

      case 'mobile-app':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="44"
              y="12"
              width="52"
              height="96"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <line x1="62" y1="21" x2="78" y2="21" stroke={strokeSoft} strokeWidth="1.8" />
            <rect x="52" y="31" width="36" height="20" rx="3.5" fill={fillDeep} stroke="#5eead4" strokeWidth="1.4" />
            <line x1="52" y1="62" x2="88" y2="62" stroke={strokeMain} strokeWidth="1.6" />
            <line x1="52" y1="72" x2="78" y2="72" stroke={strokeSoft} strokeWidth="1.6" />
            <line x1="52" y1="82" x2="84" y2="82" stroke={strokeSoft} strokeWidth="1.6" />
            <circle cx="70" cy="96" r="2.8" fill={strokeSoft} />
          </g>
        );

      case 'admin':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="58" cy="40" r="13" fill={fillBody} stroke={strokeMain} strokeWidth="1.8" />
            <path d="M34 86c0-13 10.5-21 24-21s24 8 24 21" fill={fillBody} stroke={strokeMain} strokeWidth="1.8" />
            <path
              d="M98 34l16 5.5v13c0 10.5-6.5 17-16 21-9.5-4-16-10.5-16-21v-13L98 34z"
              fill={fillDeep}
              stroke="#4ade80"
              strokeWidth="1.8"
            />
            <path d="M91.5 52.5l4.2 4.2 8.5-8.8" fill="none" stroke="#4ade80" strokeWidth="1.9" />
          </g>
        );

      /* ==================== EDGE & SECURITY ==================== */
      case 'load-balancer':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Iconic pointy-top hexagon */}
            <polygon
              points="70,12 112,36 112,84 70,108 28,84 28,36"
              fill="#1d1d21"
              stroke="#c8c8d0"
              strokeWidth="2"
              strokeDasharray={dash}
            />
            <polygon
              points="70,18 106.5,39 106.5,81 70,102 33.5,81 33.5,39"
              fill="none"
              stroke="#34343e"
              strokeWidth="1.1"
            />
            {/* Signature lavender/purple 3-way split arrow */}
            <path d="M44 60h47" stroke="#9b7df7" strokeWidth="2.6" />
            <path d="M57 60c7 0 11-16 29-16" fill="none" stroke="#9b7df7" strokeWidth="2.6" />
            <path d="M57 60c7 0 11 16 29 16" fill="none" stroke="#9b7df7" strokeWidth="2.6" />
            {/* Three crisp arrowheads */}
            <path d="M82.5 40.5l4.5 3.5-4.5 3.5" fill="none" stroke="#9b7df7" strokeWidth="2.2" />
            <path d="M87.5 56.5l4.5 3.5-4.5 3.5" fill="none" stroke="#9b7df7" strokeWidth="2.2" />
            <path d="M82.5 72.5l4.5 3.5-4.5 3.5" fill="none" stroke="#9b7df7" strokeWidth="2.2" />
          </g>
        );

      case 'cdn':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="10"
              y="20"
              width="120"
              height="80"
              rx="9"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeDasharray={dash}
            />
            <path
              d="M24 44h18M28 52h14M32 60h10M60 36h22M58 44h28M64 52h20M68 60h14M92 40h24M94 48h20M98 56h16"
              stroke="#3a3a44"
              strokeWidth="2.6"
              strokeDasharray="1 5"
            />
            {[
              [34, 56],
              [70, 38],
              [104, 52],
            ].map(([x, y], idx) => (
              <g key={idx}>
                <rect x={x - 7} y={y - 7} width="14" height="14" rx="3" fill={fillDeep} stroke="#5eead4" strokeWidth="1.5" />
                <circle cx={x} cy={y} r="2.4" fill="#5eead4" />
              </g>
            ))}
          </g>
        );

      case 'rate-limiter':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="34" y="18" width="72" height="12" rx="3.5" fill={fillBody} stroke={strokeMain} strokeWidth="1.8" />
            <circle cx="96" cy="24" r="2.4" fill="#4ade80" />
            <rect x="40" y="30" width="8" height="72" rx="2" fill={fillBody} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="92" y="30" width="8" height="72" rx="2" fill={fillBody} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="48" y="56" width="54" height="10" rx="2.5" fill="#dc2626" stroke={strokeMain} strokeWidth="1.4" />
            <path d="M57 56l-5 10M69 56l-5 10M81 56l-5 10M93 56l-5 10" stroke="#f4f4f5" strokeWidth="2.4" />
            <circle cx="44" cy="61" r="4" fill={fillDeep} stroke="#eab308" strokeWidth="1.8" />
          </g>
        );

      case 'api-gateway':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="36"
              y="12"
              width="68"
              height="96"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            {[28, 44, 60, 76, 92].map((y, idx) => {
              const dotColors = ['#4ade80', '#5eead4', '#9b7df7', '#dfb2bc', '#eab308'];
              return (
                <g key={y}>
                  <line x1="46" y1={y} x2="67" y2={y} stroke={strokeSoft} strokeWidth="2.1" />
                  <path d={`M72 ${y}h11m-3-3l3 3-3 3`} fill="none" stroke={strokeMain} strokeWidth="1.4" />
                  <circle cx="92" cy={y} r="3.4" fill={dotColors[idx]} />
                </g>
              );
            })}
          </g>
        );

      case 'waf':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M70 14l34 12v24c0 22-14 36-34 45-20-9-34-23-34-45V26l34-12z"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.9"
              strokeDasharray={dash}
            />
            <path d="M48 48h44M48 62h44M62 48v14M78 48v14M70 62v18" stroke="#eab308" strokeWidth="1.8" />
          </g>
        );

      case 'dns':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="70" cy="60" r="34" fill={fillBody} stroke={strokeMain} strokeWidth="1.9" strokeDasharray={dash} />
            <ellipse cx="70" cy="60" rx="15" ry="34" fill="none" stroke="#5eead4" strokeWidth="1.5" />
            <line x1="36" y1="60" x2="104" y2="60" stroke="#5eead4" strokeWidth="1.5" />
            <line x1="41" y1="45" x2="99" y2="45" stroke={strokeSoft} strokeWidth="1.3" />
            <line x1="41" y1="75" x2="99" y2="75" stroke={strokeSoft} strokeWidth="1.3" />
          </g>
        );

      /* ==================== COMPUTE ==================== */
      case 'api-service':
      case 'container-cluster':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Tall vertical server rack chassis */}
            <rect
              x="34"
              y="10"
              width="68"
              height="102"
              rx="6"
              fill="#202024"
              stroke="#c4c4cc"
              strokeWidth="1.9"
              strokeDasharray={dash}
            />
            {/* Top rack blade: horizontal slot + green LED */}
            <rect x="40" y="17" width="56" height="17" rx="3" fill="#18181c" stroke="#4c4c55" strokeWidth="1.1" />
            <line x1="46" y1="25.5" x2="73" y2="25.5" stroke="#8e8e98" strokeWidth="2.1" />
            <circle cx="88" cy="25.5" r="2.2" fill="#4ade80" />

            {/* Blades 2, 3, 4: LED dot matrix + 3 vertical vent slits */}
            {[
              { y: 39, lit: [false, true, true, false, false] },
              { y: 61, lit: [true, true, false, true, false] },
              { y: 83, lit: [true, false, false, false, false] },
            ].map((blade, bIdx) => (
              <g key={bIdx}>
                <rect
                  x="40"
                  y={blade.y}
                  width="56"
                  height="18"
                  rx="3"
                  fill="#18181c"
                  stroke="#4c4c55"
                  strokeWidth="1.1"
                />
                {blade.lit.map((isOn, dIdx) => {
                  const cx = 46.5 + dIdx * 6.3;
                  const cy = blade.y + 9;
                  return (
                    <g key={dIdx}>
                      {isOn && <circle cx={cx} cy={cy} r="3.4" fill="#4ade80" fillOpacity="0.24" />}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isOn ? 1.7 : 1.4}
                        fill={isOn ? '#4ade80' : '#4a4a54'}
                      />
                    </g>
                  );
                })}
                {/* 3 vertical vent slits on right */}
                <line x1="81" y1={blade.y + 4.5} x2="81" y2={blade.y + 13.5} stroke="#5e5e69" strokeWidth="1.3" />
                <line x1="85.5" y1={blade.y + 4.5} x2="85.5" y2={blade.y + 13.5} stroke="#5e5e69" strokeWidth="1.3" />
                <line x1="90" y1={blade.y + 4.5} x2="90" y2={blade.y + 13.5} stroke="#5e5e69" strokeWidth="1.3" />
              </g>
            ))}

            {/* Overlapping green health checkmark badge on top-right corner */}
            <circle cx="102" cy="18" r="10.5" fill="#13251a" stroke="#4ade80" strokeWidth="1.7" />
            <path d="M97.2 18.2l3.1 3.2 6.2-6.4" fill="none" stroke="#4ade80" strokeWidth="1.9" />
          </g>
        );

      case 'web-frontend':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="14"
              y="22"
              width="112"
              height="76"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <rect x="24" y="34" width="38" height="52" rx="4.5" fill={fillDeep} stroke="#9b7df7" strokeWidth="1.5" />
            <line x1="31" y1="47" x2="54" y2="47" stroke="#9b7df7" strokeWidth="2.1" />
            <line x1="31" y1="59" x2="49" y2="59" stroke={strokeSoft} strokeWidth="1.8" />
            <line x1="31" y1="71" x2="52" y2="71" stroke={strokeSoft} strokeWidth="1.8" />
            <line x1="72" y1="42" x2="106" y2="42" stroke={strokeMain} strokeWidth="2.1" />
            <circle cx="114" cy="42" r="3" fill="#4ade80" />
            <line x1="72" y1="60" x2="106" y2="60" stroke={strokeSoft} strokeWidth="2.1" />
            <circle cx="114" cy="60" r="3" fill="#5eead4" />
            <line x1="72" y1="78" x2="106" y2="78" stroke={strokeSoft} strokeWidth="2.1" />
            <circle cx="114" cy="78" r="3" fill="#eab308" />
          </g>
        );

      case 'worker':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="20"
              y="22"
              width="100"
              height="76"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <circle cx="56" cy="60" r="14" fill="none" stroke="#9b7df7" strokeWidth="2.2" />
            <circle cx="56" cy="60" r="5" fill="#9b7df7" />
            <path
              d="M56 41v5M56 74v5M37 60h5M70 60h5M42.5 46.5l3.5 3.5M66 70l3.5 3.5M69.5 46.5L66 50M46 70l-3.5 3.5"
              stroke="#9b7df7"
              strokeWidth="2.1"
            />
            <line x1="84" y1="45" x2="108" y2="45" stroke={strokeMain} strokeWidth="2" />
            <line x1="84" y1="60" x2="105" y2="60" stroke={strokeSoft} strokeWidth="2" />
            <line x1="84" y1="75" x2="103" y2="75" stroke="#4ade80" strokeWidth="2" />
          </g>
        );

      case 'serverless-function':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="28"
              y="18"
              width="84"
              height="84"
              rx="10"
              fill={fillBody}
              stroke="#eab308"
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <path
              d="M74 30L52 64h16l-4 26 24-35H71l3-25z"
              fill="#eab30826"
              stroke="#eab308"
              strokeWidth="2"
            />
          </g>
        );

      case 'external-service':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="18"
              y="22"
              width="104"
              height="76"
              rx="10"
              fill={fillBody}
              stroke={isOptionalFuture ? '#9b7df7' : strokeMain}
              strokeWidth="1.8"
              strokeDasharray={isOptionalFuture ? '6 4' : dash}
            />
            <path
              d="M46 72h48a12 12 0 0 0 1.4-23.9A17 17 0 0 0 62 42a14 14 0 0 0-16 14 10 10 0 0 0 0 16z"
              fill={fillDeep}
              stroke={isOptionalFuture ? '#c4b5fd' : strokeMain}
              strokeWidth="1.8"
            />
            <circle cx="70" cy="59" r="3.2" fill={isOptionalFuture ? '#9b7df7' : '#5eead4'} />
          </g>
        );

      /* ==================== DATA ==================== */
      case 'relational-database':
      case 'document-store':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Subtle dark heat / load wisps above cylinder */}
            <path
              d="M57 18c-2-4 2-7 0-11M70 16c-2-4 2-7 0-11M83 18c-2-4 2-7 0-11"
              fill="none"
              stroke="#2e2e34"
              strokeWidth="1.4"
            />
            {/* Iconic single 3D cylinder with dusty-rose outline and dark plum-charcoal body */}
            <path
              d="M26 32v62c0 7.2 19.7 13 44 13s44-5.8 44-13V32"
              fill="#242023"
              stroke="#dfb2bc"
              strokeWidth="1.9"
              strokeDasharray={dash}
            />
            <ellipse
              cx="70"
              cy="32"
              rx="44"
              ry="12.5"
              fill="#332d31"
              stroke="#dfb2bc"
              strokeWidth="1.9"
              strokeDasharray={dash}
            />
            {/* Internal subtle curved tier dividers */}
            <path
              d="M27 56c8 6.5 24 9.5 43 9.5s35-3 43-9.5"
              fill="none"
              stroke="#483f45"
              strokeWidth="1.2"
            />
            <path
              d="M27 77c8 6.5 24 9.5 43 9.5s35-3 43-9.5"
              fill="none"
              stroke="#483f45"
              strokeWidth="1.2"
            />
            {/* Glowing cyan/teal horizontal data bars inside segments */}
            <line x1="45" y1="52" x2="78" y2="52" stroke="#5eead4" strokeWidth="2.3" />
            <line x1="45" y1="69" x2="88" y2="69" stroke="#5eead4" strokeWidth="2.3" />
            <line x1="45" y1="75" x2="68" y2="75" stroke="#5eead4" strokeWidth="2.3" strokeOpacity="0.85" />
            <line x1="45" y1="90" x2="93" y2="90" stroke="#5eead4" strokeWidth="2.3" />
            <line x1="45" y1="96" x2="77" y2="96" stroke="#5eead4" strokeWidth="2.3" strokeOpacity="0.85" />
          </g>
        );

      case 'shared-store': {
        const kvText = (technology || 'ticket → ben').trim();
        const clippedKv = kvText.length > 15 ? `${kvText.slice(0, 14)}…` : kvText;
        const leftLabel = (label && label.length <= 10 ? label.toLowerCase() : 'sessions');
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Outer crisp rounded sessions store frame */}
            <rect
              x="4"
              y="32"
              width="132"
              height="62"
              rx="10"
              fill="#19191d"
              stroke="#c8c8d0"
              strokeWidth="1.9"
              strokeDasharray={dash}
            />
            {/* Recessed inner frame */}
            <rect
              x="10"
              y="39"
              width="120"
              height="48"
              rx="6"
              fill="#1c1c21"
              stroke="#45454f"
              strokeWidth="1.1"
            />
            {/* Small top-left accent line + serif "sessions" label */}
            <line x1="17" y1="53" x2="29" y2="53" stroke="#9ca3af" strokeWidth="1.6" />
            {!isThumb && (
              <text
                x="17"
                y="74"
                fill="#ededf0"
                fontFamily="Georgia, 'Times New Roman', serif"
                fontSize="13"
                fontWeight="500"
              >
                {leftLabel}
              </text>
            )}
            {/* Inner monospace key-value pill ("ticket → ben") */}
            <rect
              x="66"
              y="48"
              width="58"
              height="29"
              rx="6"
              fill="#25252b"
              stroke="#3c3c46"
              strokeWidth="1.1"
            />
            {!isThumb ? (
              <text
                x="95"
                y="66"
                textAnchor="middle"
                fill="#e4e4e7"
                fontFamily="'JetBrains Mono', ui-monospace, monospace"
                fontSize="8.8"
                fontWeight="500"
              >
                {clippedKv}
              </text>
            ) : (
              <line x1="74" y1="62.5" x2="116" y2="62.5" stroke="#5eead4" strokeWidth="2.2" />
            )}
            {/* Overlapping teal mini-cylinder on top-right border */}
            <path
              d="M111 22v16c0 2.5 14 2.5 14 0V22"
              fill="#152424"
              stroke="#2dd4bf"
              strokeWidth="1.6"
            />
            <ellipse cx="118" cy="22" rx="7" ry="2.8" fill="#1e3535" stroke="#2dd4bf" strokeWidth="1.6" />
          </g>
        );
      }

      case 'cache':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="28"
              y="14"
              width="84"
              height="92"
              rx="12"
              fill="#201c15"
              stroke="#eab308"
              strokeWidth="2"
              strokeDasharray={dash}
            />
            <ellipse cx="70" cy="36" rx="26" ry="8.5" fill="#2b2418" stroke="#eab308" strokeWidth="1.6" />
            <path d="M44 36v44c0 4.7 11.6 8.5 26 8.5s26-3.8 26-8.5V36" fill="none" stroke="#eab308" strokeWidth="1.6" />
            <path d="M73 46l-10 16h9l-3 15 12-18h-9l1-13z" fill="#fbbf24" />
          </g>
        );

      case 'object-storage':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="26"
              y="16"
              width="88"
              height="88"
              rx="10"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <rect x="38" y="29" width="17" height="15" rx="2.5" fill={fillDeep} stroke="#4ade80" strokeWidth="1.5" />
            <rect x="61.5" y="29" width="17" height="15" rx="2.5" fill={fillDeep} stroke="#5eead4" strokeWidth="1.5" />
            <rect x="85" y="29" width="17" height="15" rx="2.5" fill={fillDeep} stroke={strokeSoft} strokeWidth="1.5" />
            <circle cx="86" cy="74" r="14" fill={fillDeep} stroke="#eab308" strokeWidth="1.7" />
            <path d="M79 67l14 14M93 67L79 81" stroke="#eab308" strokeWidth="1.6" />
          </g>
        );

      case 'search-index':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="18"
              y="22"
              width="104"
              height="76"
              rx="9"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <circle cx="56" cy="57" r="15" fill={fillDeep} stroke="#5eead4" strokeWidth="2" />
            <line x1="67" y1="68" x2="80" y2="81" stroke="#5eead4" strokeWidth="2.6" />
            <line x1="84" y1="43" x2="110" y2="43" stroke={strokeMain} strokeWidth="2" />
            <line x1="84" y1="56" x2="105" y2="56" stroke={strokeSoft} strokeWidth="2" />
            <line x1="84" y1="69" x2="108" y2="69" stroke={strokeSoft} strokeWidth="2" />
          </g>
        );

      /* ==================== MESSAGING ==================== */
      case 'message-queue':
      case 'event-stream':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="8"
              y="36"
              width="124"
              height="48"
              rx="8"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            {[18, 46, 74, 102].map((x, idx) => (
              <g key={x}>
                <rect
                  x={x}
                  y="48"
                  width="21"
                  height="24"
                  rx="3"
                  fill={fillDeep}
                  stroke={idx === 3 ? '#eab308' : strokeMain}
                  strokeWidth="1.5"
                />
                <path
                  d={`M${x} 49l10.5 9.5 10.5-9.5`}
                  fill="none"
                  stroke={idx === 3 ? '#eab308' : strokeSoft}
                  strokeWidth="1.4"
                />
              </g>
            ))}
          </g>
        );

      case 'notification-service':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="26"
              y="18"
              width="88"
              height="84"
              rx="11"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <path
              d="M70 33c-11 0-18 7.5-18 18v11l-6 7h48l-6-7V51c0-10.5-7-18-18-18z"
              fill={fillDeep}
              stroke="#eab308"
              strokeWidth="1.9"
            />
            <path d="M64 74a6 6 0 0 0 12 0" fill="none" stroke="#eab308" strokeWidth="1.9" />
          </g>
        );

      /* ==================== OPERATIONS ==================== */
      case 'metrics-monitoring':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Left Circular Dial Gauge: Latency (200 ms) */}
            <circle cx="37" cy="52" r="30" fill="#1b1b1f" stroke="#45454f" strokeWidth="1.6" />
            <circle cx="37" cy="52" r="23.5" fill="none" stroke="#2a2a32" strokeWidth="4.5" />
            {/* Lime-green active arc on left */}
            <path
              d="M21 69 A23.5 23.5 0 0 1 16 40"
              fill="none"
              stroke="#84cc16"
              strokeWidth="4.8"
            />
            {/* White indicator dot on arc */}
            <circle cx="16.5" cy="41" r="3.4" fill="#ffffff" />
            {!isThumb && (
              <>
                <text
                  x="37"
                  y="56"
                  textAnchor="middle"
                  fill="#f4f4f5"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  fontSize="13.5"
                  fontWeight="600"
                >
                  200
                  <tspan fontSize="8" fill="#a1a1aa">
                    {' '}ms
                  </tspan>
                </text>
                <text
                  x="37"
                  y="98"
                  textAnchor="middle"
                  fill="#eab308"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  fontSize="12"
                >
                  latency
                </text>
              </>
            )}

            {/* Right Circular Dial Gauge: Throughput (1,500 / s) */}
            <circle cx="103" cy="52" r="30" fill="#1b1b1f" stroke="#45454f" strokeWidth="1.6" />
            <circle cx="103" cy="52" r="23.5" fill="none" stroke="#2a2a32" strokeWidth="4.5" />
            {/* Emerald-green active arc */}
            <path
              d="M87 69 A23.5 23.5 0 0 1 94 30"
              fill="none"
              stroke="#4ade80"
              strokeWidth="4.2"
            />
            {/* Red max threshold marker at 12 o'clock */}
            <line x1="103" y1="22" x2="103" y2="33" stroke="#ef4444" strokeWidth="2.4" />
            {/* Crisp white needle */}
            <line x1="103" y1="53" x2="94" y2="38" stroke="#f4f4f5" strokeWidth="2" />
            <circle cx="103" cy="53" r="2.2" fill="#f4f4f5" />
            {!isThumb && (
              <>
                <text
                  x="103"
                  y="68"
                  textAnchor="middle"
                  fill="#4ade80"
                  fontFamily="'JetBrains Mono', ui-monospace, monospace"
                  fontSize="8.8"
                  fontWeight="600"
                >
                  1,500 / s
                </text>
                <text
                  x="103"
                  y="98"
                  textAnchor="middle"
                  fill="#eab308"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  fontSize="12"
                >
                  throughput
                </text>
              </>
            )}
          </g>
        );

      case 'cpu-meter': {
        const cpuText = (label || 'CPU 45%').trim();
        const pctMatch = (technology || cpuText).match(/(\d{1,3})\s*%/);
        const pct = pctMatch ? Math.min(100, Math.max(5, Number(pctMatch[1]))) : 45;
        const barWidth = Math.round((102 * pct) / 100);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {!isThumb && (
              <text
                x="70"
                y="49"
                textAnchor="middle"
                fill="#f4f4f5"
                fontFamily="Georgia, 'Times New Roman', serif"
                fontSize="17"
                fontWeight="500"
              >
                {cpuText}
              </text>
            )}
            <rect
              x="16"
              y="60"
              width="108"
              height="13"
              rx="6.5"
              fill="#19191d"
              stroke="#484852"
              strokeWidth="1.5"
            />
            <rect
              x="19"
              y="62.5"
              width={barWidth}
              height="8"
              rx="4"
              fill="#eab308"
            />
          </g>
        );
      }

      case 'logs':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="14"
              y="26"
              width="112"
              height="68"
              rx="9"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeDasharray={dash}
            />
            <path d="M24 62c8-11 16 5 24-6s14 5 22-4" fill="none" stroke="#4ade80" strokeWidth="2" />
            <rect x="78" y="54" width="6" height="18" rx="1.5" fill="#5eead4" />
            <rect x="88" y="46" width="6" height="26" rx="1.5" fill="#5eead4" />
            <rect x="98" y="50" width="6" height="22" rx="1.5" fill="#5eead4" />
            <rect x="108" y="42" width="6" height="30" rx="1.5" fill="#eab308" />
          </g>
        );

      case 'alerting':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M70 18L114 96H26L70 18z"
              fill={fillBody}
              stroke="#eab308"
              strokeWidth="2"
              strokeDasharray={dash}
            />
            <line x1="70" y1="44" x2="70" y2="68" stroke="#eab308" strokeWidth="3" />
            <circle cx="70" cy="80" r="3" fill="#eab308" />
          </g>
        );

      case 'secrets-config':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="22"
              y="22"
              width="96"
              height="76"
              rx="10"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <circle cx="52" cy="60" r="12" fill={fillDeep} stroke="#eab308" strokeWidth="2.2" />
            <path d="M64 60h38m-8 0v10m-11-10v7" stroke="#eab308" strokeWidth="2.2" />
          </g>
        );

      case 'llm-model':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="18" width="100" height="84" rx="14" fill={fillBody} stroke="#c084fc" strokeWidth="1.9" strokeDasharray={dash} />
            <path d="M70 30 L76 52 L98 58 L76 64 L70 86 L64 64 L42 58 L64 52 Z" fill="rgba(192,132,252,0.16)" stroke="#c084fc" strokeWidth="2" />
            <circle cx="42" cy="34" r="3" fill="#38bdf8" />
            <circle cx="98" cy="34" r="2.5" fill="#f472b6" />
            <circle cx="98" cy="84" r="3" fill="#34d399" />
          </g>
        );

      case 'ai-agent':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="24" y="22" width="92" height="76" rx="14" fill={fillBody} stroke="#c084fc" strokeWidth="1.9" strokeDasharray={dash} />
            <circle cx="70" cy="54" r="16" fill={fillDeep} stroke="#c084fc" strokeWidth="2" />
            <circle cx="64" cy="52" r="2.5" fill="#38bdf8" />
            <circle cx="76" cy="52" r="2.5" fill="#38bdf8" />
            <path d="M63 60 Q70 65 77 60" stroke="#34d399" strokeWidth="1.8" />
            <path d="M40 82 H100" stroke={strokeSoft} strokeWidth="1.6" />
            <circle cx="46" cy="82" r="3" fill="#c084fc" />
            <circle cx="70" cy="82" r="3" fill="#38bdf8" />
            <circle cx="94" cy="82" r="3" fill="#34d399" />
          </g>
        );

      case 'vector-db':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="70" cy="28" rx="42" ry="12" fill={fillBody} stroke="#c084fc" strokeWidth="1.9" />
            <path d="M28 28 v62 c0 7 18.8 12 42 12 s42-5 42-12 V28" fill={fillBody} stroke="#c084fc" strokeWidth="1.9" strokeDasharray={dash} />
            <ellipse cx="70" cy="28" rx="42" ry="12" fill={fillDeep} stroke="#c084fc" strokeWidth="1.9" />
            <circle cx="52" cy="64" r="3.5" fill="#38bdf8" />
            <circle cx="72" cy="54" r="3.5" fill="#c084fc" />
            <circle cx="88" cy="70" r="3.5" fill="#34d399" />
            <circle cx="64" cy="80" r="3" fill="#f59e0b" />
            <path d="M52 64 L72 54 L88 70 L64 80 Z" stroke="#c084fc" strokeOpacity="0.6" strokeWidth="1.4" />
          </g>
        );

      case 'embedding-service':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="22" width="104" height="76" rx="10" fill={fillBody} stroke={strokeMain} strokeWidth="1.8" strokeDasharray={dash} />
            <rect x="28" y="34" width="24" height="52" rx="4" fill={fillDeep} stroke="#38bdf8" strokeWidth="1.6" />
            <path d="M58 60 H74 M70 55 L75 60 L70 65" stroke="#c084fc" strokeWidth="2" />
            <rect x="82" y="34" width="30" height="12" rx="3" fill="rgba(192,132,252,0.22)" stroke="#c084fc" strokeWidth="1.4" />
            <rect x="82" y="54" width="30" height="12" rx="3" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="1.4" />
            <rect x="82" y="74" width="30" height="12" rx="3" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1.4" />
          </g>
        );

      case 'mcp-server':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="22" y="20" width="96" height="80" rx="12" fill={fillBody} stroke="#c084fc" strokeWidth="1.8" strokeDasharray={dash} />
            <circle cx="70" cy="60" r="14" fill={fillDeep} stroke="#c084fc" strokeWidth="2" />
            <path d="M70 30 V46 M70 74 V90 M36 60 H56 M84 60 H104" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="70" cy="30" r="4" fill="#34d399" />
            <circle cx="70" cy="90" r="4" fill="#f59e0b" />
            <circle cx="36" cy="60" r="4" fill="#38bdf8" />
            <circle cx="104" cy="60" r="4" fill="#f472b6" />
          </g>
        );

      case 'ai-guardrails':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path d="M70 16 L108 30 V58 C108 82 90 98 70 106 C50 98 32 82 32 58 V30 Z" fill={fillBody} stroke="#c084fc" strokeWidth="2" strokeDasharray={dash} />
            <path d="M56 60 L66 70 L86 48" stroke="#34d399" strokeWidth="3" />
          </g>
        );

      case 'gpu-cluster':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="22" width="100" height="76" rx="10" fill={fillBody} stroke="#c084fc" strokeWidth="1.8" strokeDasharray={dash} />
            <rect x="36" y="36" width="68" height="48" rx="6" fill={fillDeep} stroke="#34d399" strokeWidth="1.8" />
            <path d="M48 48 H64 V64 H48 Z M74 48 H92 V64 H74 Z" fill="rgba(52,211,153,0.18)" stroke="#34d399" strokeWidth="1.4" />
            <path d="M36 14 V22 M54 14 V22 M70 14 V22 M86 14 V22 M104 14 V22 M36 98 V106 M54 98 V106 M70 98 V106 M86 98 V106 M104 98 V106" stroke={strokeSoft} strokeWidth="2" />
          </g>
        );

      case 'feature-store':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="20" width="100" height="22" rx="6" fill={fillBody} stroke="#c084fc" strokeWidth="1.8" />
            <rect x="20" y="49" width="100" height="22" rx="6" fill={fillBody} stroke="#38bdf8" strokeWidth="1.8" />
            <rect x="20" y="78" width="100" height="22" rx="6" fill={fillBody} stroke="#34d399" strokeWidth="1.8" />
            <circle cx="34" cy="31" r="3" fill="#c084fc" />
            <circle cx="34" cy="60" r="3" fill="#38bdf8" />
            <circle cx="34" cy="89" r="3" fill="#34d399" />
            <line x1="46" y1="31" x2="104" y2="31" stroke={strokeSoft} strokeWidth="2" />
            <line x1="46" y1="60" x2="94" y2="60" stroke={strokeSoft} strokeWidth="2" />
            <line x1="46" y1="89" x2="100" y2="89" stroke={strokeSoft} strokeWidth="2" />
          </g>
        );

      case 'model-registry':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="22" y="18" width="96" height="84" rx="10" fill={fillBody} stroke="#c084fc" strokeWidth="1.8" strokeDasharray={dash} />
            <circle cx="70" cy="48" r="16" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
            <path d="M62 48 L68 54 L79 42" stroke="#34d399" strokeWidth="2.2" />
            <path d="M40 78 H100 M48 88 H92" stroke={strokeSoft} strokeWidth="2" />
          </g>
        );

      case 'auth-idp':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="22" y="20" width="96" height="80" rx="12" fill={fillBody} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray={dash} />
            <circle cx="54" cy="52" r="10" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
            <path d="M38 80 C38 69 45 64 54 64 C63 64 70 69 70 80" stroke="#f59e0b" strokeWidth="2" />
            <rect x="78" y="44" width="26" height="32" rx="5" fill={fillDeep} stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="91" cy="60" r="3" fill="#34d399" />
          </g>
        );

      case 'reverse-proxy':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="22" width="100" height="76" rx="10" fill={fillBody} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray={dash} />
            <path d="M32 60 H64 M64 60 L96 40 M64 60 L96 60 M64 60 L96 80" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="64" cy="60" r="5" fill="#f59e0b" />
            <circle cx="98" cy="40" r="3.5" fill="#34d399" />
            <circle cx="98" cy="60" r="3.5" fill="#34d399" />
            <circle cx="98" cy="80" r="3.5" fill="#34d399" />
          </g>
        );

      case 'service-mesh':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="20" width="104" height="80" rx="12" fill={fillBody} stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="5 4" />
            <path d="M46 42 L94 42 L94 78 L46 78 Z M46 42 L94 78 M94 42 L46 78" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.6" />
            <circle cx="46" cy="42" r="6" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
            <circle cx="94" cy="42" r="6" fill={fillDeep} stroke="#34d399" strokeWidth="2" />
            <circle cx="46" cy="78" r="6" fill={fillDeep} stroke="#c084fc" strokeWidth="2" />
            <circle cx="94" cy="78" r="6" fill={fillDeep} stroke="#38bdf8" strokeWidth="2" />
          </g>
        );

      case 'vpn-bastion':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="24" y="22" width="92" height="76" rx="12" fill={fillBody} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray={dash} />
            <rect x="48" y="54" width="44" height="30" rx="6" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
            <path d="M56 54 V44 C56 36 84 36 84 44 V54" stroke="#f59e0b" strokeWidth="2.2" />
            <circle cx="70" cy="69" r="3.5" fill="#34d399" />
          </g>
        );

      case 'cron-scheduler':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="70" cy="60" r="38" fill={fillBody} stroke="#818cf8" strokeWidth="2" strokeDasharray={dash} />
            <circle cx="70" cy="60" r="30" fill={fillDeep} stroke={strokeSoft} strokeWidth="1.2" />
            <path d="M70 38 V60 L86 70" stroke="#38bdf8" strokeWidth="2.6" />
            <circle cx="70" cy="60" r="3.5" fill="#f59e0b" />
          </g>
        );

      case 'graphql-bff':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <polygon points="70,18 106,39 106,81 70,102 34,81 34,39" fill={fillBody} stroke="#f472b6" strokeWidth="2" strokeDasharray={dash} />
            <polygon points="70,28 96,76 44,76" fill="none" stroke="#f472b6" strokeWidth="1.6" />
            <circle cx="70" cy="18" r="4.5" fill="#f472b6" />
            <circle cx="106" cy="39" r="4.5" fill="#f472b6" />
            <circle cx="106" cy="81" r="4.5" fill="#f472b6" />
            <circle cx="70" cy="102" r="4.5" fill="#f472b6" />
            <circle cx="34" cy="81" r="4.5" fill="#f472b6" />
            <circle cx="34" cy="39" r="4.5" fill="#f472b6" />
          </g>
        );

      case 'websocket-gateway':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="22" width="100" height="76" rx="12" fill={fillBody} stroke="#818cf8" strokeWidth="1.8" strokeDasharray={dash} />
            <path d="M36 48 H104 M94 40 L104 48 L94 56" stroke="#34d399" strokeWidth="2.2" />
            <path d="M104 72 H36 M46 64 L36 72 L46 80" stroke="#38bdf8" strokeWidth="2.2" />
          </g>
        );

      case 'payment-gateway':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="26" width="104" height="68" rx="10" fill={fillBody} stroke="#818cf8" strokeWidth="1.9" strokeDasharray={dash} />
            <rect x="18" y="42" width="104" height="12" fill="rgba(129,140,248,0.28)" />
            <rect x="30" y="66" width="24" height="14" rx="3" fill="#f59e0b" fillOpacity="0.85" />
            <line x1="64" y1="73" x2="108" y2="73" stroke={strokeSoft} strokeWidth="2.4" />
          </g>
        );

      case 'data-warehouse':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="20" width="100" height="80" rx="10" fill={fillBody} stroke="#34d399" strokeWidth="1.9" strokeDasharray={dash} />
            <rect x="34" y="56" width="14" height="30" rx="2" fill="#38bdf8" fillOpacity="0.8" />
            <rect x="54" y="40" width="14" height="46" rx="2" fill="#34d399" fillOpacity="0.85" />
            <rect x="74" y="48" width="14" height="38" rx="2" fill="#c084fc" fillOpacity="0.85" />
            <rect x="94" y="32" width="14" height="54" rx="2" fill="#f59e0b" fillOpacity="0.85" />
          </g>
        );

      case 'time-series-db':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="22" width="104" height="76" rx="10" fill={fillBody} stroke="#34d399" strokeWidth="1.8" strokeDasharray={dash} />
            <path d="M28 76 L46 56 L62 68 L80 38 L96 54 L112 34" stroke="#34d399" strokeWidth="2.4" />
            <circle cx="80" cy="38" r="3.5" fill="#f59e0b" />
            <circle cx="112" cy="34" r="3.5" fill="#38bdf8" />
          </g>
        );

      case 'graph-db':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="20" width="100" height="80" rx="12" fill={fillBody} stroke="#34d399" strokeWidth="1.8" strokeDasharray={dash} />
            <path d="M48 44 L88 38 L94 74 L52 80 Z M48 44 L94 74" stroke={strokeSoft} strokeWidth="1.8" />
            <circle cx="48" cy="44" r="8" fill={fillDeep} stroke="#38bdf8" strokeWidth="2" />
            <circle cx="88" cy="38" r="7" fill={fillDeep} stroke="#34d399" strokeWidth="2" />
            <circle cx="94" cy="74" r="8" fill={fillDeep} stroke="#c084fc" strokeWidth="2" />
            <circle cx="52" cy="80" r="7" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
          </g>
        );

      case 'blob-lake':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="22" width="104" height="76" rx="10" fill={fillBody} stroke="#34d399" strokeWidth="1.8" strokeDasharray={dash} />
            <path d="M30 48 Q46 38 62 48 T94 48 T110 48" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M30 66 Q46 56 62 66 T94 66 T110 66" stroke="#34d399" strokeWidth="2.2" />
            <path d="M30 82 Q46 74 62 82 T94 82 T110 82" stroke="#2dd4bf" strokeWidth="2" />
          </g>
        );

      case 'pub-sub':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="20" width="104" height="80" rx="10" fill={fillBody} stroke="#f472b6" strokeWidth="1.8" strokeDasharray={dash} />
            <circle cx="42" cy="60" r="9" fill={fillDeep} stroke="#f472b6" strokeWidth="2" />
            <path d="M52 56 L92 38 M52 60 H92 M52 64 L92 82" stroke="#f472b6" strokeWidth="2" />
            <circle cx="98" cy="38" r="5" fill="#38bdf8" />
            <circle cx="98" cy="60" r="5" fill="#34d399" />
            <circle cx="98" cy="82" r="5" fill="#f59e0b" />
          </g>
        );

      case 'cdc-connector':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="24" width="104" height="72" rx="10" fill={fillBody} stroke="#f472b6" strokeWidth="1.8" strokeDasharray={dash} />
            <ellipse cx="44" cy="46" rx="14" ry="6" fill={fillDeep} stroke="#34d399" strokeWidth="1.8" />
            <path d="M30 46 v24 c0 3.5 6.3 6 14 6 s14-2.5 14-6 V46" stroke="#34d399" strokeWidth="1.8" />
            <path d="M64 60 H98 M90 52 L98 60 L90 68" stroke="#f472b6" strokeWidth="2.4" />
            <circle cx="106" cy="60" r="4" fill="#38bdf8" />
          </g>
        );

      case 'dead-letter-queue':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="24" width="100" height="72" rx="10" fill={fillBody} stroke="#f87171" strokeWidth="1.9" strokeDasharray="5 4" />
            <rect x="34" y="44" width="72" height="34" rx="5" fill={fillDeep} stroke="#f87171" strokeWidth="1.8" />
            <path d="M34 46 L70 64 L106 46" stroke="#f87171" strokeWidth="1.8" />
            <circle cx="104" cy="34" r="9" fill="#f87171" />
            <path d="M104 30 V35 M104 38 V38.5" stroke="#111113" strokeWidth="2.2" />
          </g>
        );

      case 'distributed-tracing':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="20" width="104" height="80" rx="10" fill={fillBody} stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray={dash} />
            <rect x="28" y="34" width="84" height="10" rx="4" fill="#38bdf8" fillOpacity="0.85" />
            <rect x="42" y="52" width="52" height="10" rx="4" fill="#2dd4bf" fillOpacity="0.85" />
            <rect x="64" y="70" width="44" height="10" rx="4" fill="#c084fc" fillOpacity="0.85" />
            <rect x="28" y="70" width="28" height="10" rx="4" fill="#f59e0b" fillOpacity="0.85" />
          </g>
        );

      case 'ci-cd-pipeline':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="24" width="104" height="72" rx="10" fill={fillBody} stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray={dash} />
            <circle cx="40" cy="60" r="10" fill={fillDeep} stroke="#38bdf8" strokeWidth="2" />
            <circle cx="70" cy="60" r="10" fill={fillDeep} stroke="#f59e0b" strokeWidth="2" />
            <circle cx="100" cy="60" r="10" fill={fillDeep} stroke="#34d399" strokeWidth="2" />
            <line x1="50" y1="60" x2="60" y2="60" stroke={strokeMain} strokeWidth="2" />
            <line x1="80" y1="60" x2="90" y2="60" stroke={strokeMain} strokeWidth="2" />
            <path d="M96 60 L99 63 L105 56" stroke="#34d399" strokeWidth="2" />
          </g>
        );

      case 'feature-flags':
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="22" width="100" height="76" rx="10" fill={fillBody} stroke="#2dd4bf" strokeWidth="1.8" strokeDasharray={dash} />
            <rect x="38" y="38" width="64" height="18" rx="9" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1.8" />
            <circle cx="92" cy="47" r="6" fill="#34d399" />
            <rect x="38" y="66" width="64" height="18" rx="9" fill={fillDeep} stroke={strokeSoft} strokeWidth="1.8" />
            <circle cx="48" cy="75" r="6" fill="#94a3b8" />
          </g>
        );

      default:
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="20"
              y="24"
              width="100"
              height="72"
              rx="9"
              fill={fillBody}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeDasharray={dash}
            />
            <line x1="36" y1="50" x2="104" y2="50" stroke={strokeMain} strokeWidth="2.2" />
            <line x1="36" y1="68" x2="84" y2="68" stroke={strokeSoft} strokeWidth="2" />
          </g>
        );
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 120"
      fill="none"
      aria-hidden="true"
      className="component-glyph-svg"
    >
      {renderArtwork()}
    </svg>
  );
};
