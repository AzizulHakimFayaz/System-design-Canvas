import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Database,
  Globe,
  Pause,
  Play,
  Shield,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';

interface DemoPhase {
  id: number;
  label: string;
  fdeActive: boolean;
  cachePlaced: boolean;
  selectedId: 'gateway' | 'triage' | 'cache' | 'postgres';
  cursorPos: { x: number; y: number };
  inspectorTitle: string;
  inspectorTech: string;
  inspectorWhy: string;
  inspectorTradeoff: string;
}

const PHASES: DemoPhase[] = [
  {
    id: 0,
    label: 'Routing live architecture traffic',
    fdeActive: false,
    cachePlaced: false,
    selectedId: 'gateway',
    cursorPos: { x: 24, y: 44 },
    inspectorTitle: 'API Gateway',
    inspectorTech: 'Kong / Envoy',
    inspectorWhy: 'Centralizes auth, rate limiting, and TLS termination before compute.',
    inspectorTradeoff: 'Adds a single routing hop; requires multi-AZ redundancy.',
  },
  {
    id: 1,
    label: 'Dropping Redis Cache onto canvas',
    fdeActive: false,
    cachePlaced: true,
    selectedId: 'cache',
    cursorPos: { x: 64, y: 24 },
    inspectorTitle: 'Redis Cache',
    inspectorTech: 'Redis 7 Cluster',
    inspectorWhy: 'Sub-millisecond read cache for hot routing rules and session state.',
    inspectorTradeoff: 'Cache invalidation complexity; TTL drift on sudden rule edits.',
  },
  {
    id: 2,
    label: 'Enabling 7-Layer FDE Teaching Lens',
    fdeActive: true,
    cachePlaced: true,
    selectedId: 'triage',
    cursorPos: { x: 47, y: 50 },
    inspectorTitle: 'Triage Service',
    inspectorTech: 'Deterministic Rules Engine',
    inspectorWhy: 'Auditable baseline logic before introducing any probabilistic model.',
    inspectorTradeoff: 'Manual rule upkeep; optional LLM adapter kept dashed for later.',
  },
  {
    id: 3,
    label: 'Inspecting storage & human review loop',
    fdeActive: true,
    cachePlaced: true,
    selectedId: 'postgres',
    cursorPos: { x: 74, y: 66 },
    inspectorTitle: 'Relational Database',
    inspectorTech: 'PostgreSQL 16',
    inspectorWhy: 'ACID audit trail for every ticket decision and human override.',
    inspectorTradeoff: 'Vertical write ceiling; pair with read replicas as load grows.',
  },
];

export const HeroCanvasDemo: React.FC = () => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const stepMs = 50;
    const phaseDurationMs = 2800;
    const totalDurationMs = phaseDurationMs * PHASES.length;

    let elapsed = phaseIdx * phaseDurationMs;
    const timer = window.setInterval(() => {
      elapsed = (elapsed + stepMs) % totalDurationMs;
      const nextPhase = Math.floor(elapsed / phaseDurationMs);
      setPhaseIdx(nextPhase);
      setProgress((elapsed / totalDurationMs) * 100);
    }, stepMs);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const phase = PHASES[phaseIdx];

  return (
    <div className="rs-demo-shell" aria-label="Animated preview of System Design Canvas">
      {/* Top editor chrome matching RedSun app bezel */}
      <div className="rs-demo-topbar">
        <div className="rs-demo-brand">
          <span className="rs-demo-wordmark">
            <span>SYS</span>
            <span style={{ fontWeight: 400, opacity: 0.72 }}>CANVAS</span>
            <span className="rs-demo-wordmark-dot" aria-hidden="true" />
          </span>
          <span className="rs-demo-saved">Support-Ticket Triage</span>
        </div>

        <div className="rs-demo-toolbar-pills">
          <span className={`rs-demo-pill ${phase.fdeActive ? 'is-active' : ''}`}>
            <Sparkles size={11} aria-hidden="true" />
            <span>FDE Lens</span>
          </span>
          <span className="rs-demo-pill">Technical Dark</span>
          <span className="rs-demo-pill">SVG / PNG / JSON</span>
        </div>

        <button
          type="button"
          className="rs-demo-play-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause canvas animation' : 'Play canvas animation'}
        >
          {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
          <span>{playing ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      {/* Main 3-pane editor body */}
      <div className="rs-demo-body">
        {/* Left mini component library */}
        <aside className="rs-demo-sidebar" aria-hidden="true">
          <div className="rs-demo-sidebar-head">Components</div>
          <div className="rs-demo-lib-item">
            <Globe size={13} />
            <span>Browser Client</span>
          </div>
          <div className="rs-demo-lib-item">
            <Shield size={13} />
            <span>API Gateway</span>
          </div>
          <div className="rs-demo-lib-item">
            <Cpu size={13} />
            <span>API Service</span>
          </div>
          <div className={`rs-demo-lib-item ${phaseIdx === 1 ? 'is-dragging' : ''}`}>
            <Zap size={13} />
            <span>Redis Cache</span>
          </div>
          <div className="rs-demo-lib-item">
            <Database size={13} />
            <span>PostgreSQL</span>
          </div>
          <div className="rs-demo-lib-item">
            <UserCheck size={13} />
            <span>Human Review</span>
          </div>
        </aside>

        {/* Center interactive-style animated canvas */}
        <div className="rs-demo-stage">
          <div className="rs-demo-grid-bg" aria-hidden="true" />

          {/* Animated SVG connections + flowing data packets */}
          <svg
            className="rs-demo-edges"
            viewBox="0 0 800 420"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="rsEdgeWarm" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f66f14" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#ffad75" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="rsEdgeCool" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#f66f14" stopOpacity="0.85" />
              </linearGradient>
            </defs>

            {/* Browser -> API Gateway */}
            <path
              d="M 148 195 C 185 195, 195 195, 228 195"
              className="rs-demo-edge-line"
              stroke="url(#rsEdgeCool)"
            />
            <circle r="3.5" className="rs-demo-packet rs-packet-1">
              <animateMotion
                dur="2.4s"
                repeatCount="indefinite"
                path="M 148 195 C 185 195, 195 195, 228 195"
              />
            </circle>

            {/* API Gateway -> Triage Service */}
            <path
              d="M 358 195 C 390 195, 396 195, 428 195"
              className="rs-demo-edge-line"
              stroke="url(#rsEdgeWarm)"
            />
            <circle r="3.5" className="rs-demo-packet rs-packet-2">
              <animateMotion
                dur="2.2s"
                repeatCount="indefinite"
                path="M 358 195 C 390 195, 396 195, 428 195"
              />
            </circle>

            {/* Triage Service -> PostgreSQL */}
            <path
              d="M 564 215 C 600 215, 600 282, 636 282"
              className="rs-demo-edge-line"
              stroke="url(#rsEdgeCool)"
            />
            <circle r="3.5" className="rs-demo-packet rs-packet-3">
              <animateMotion
                dur="2.6s"
                repeatCount="indefinite"
                path="M 564 215 C 600 215, 600 282, 636 282"
              />
            </circle>

            {/* Triage Service -> Human Review (dashed feedback loop) */}
            <path
              d="M 496 240 C 496 322, 370 330, 315 330"
              className="rs-demo-edge-line is-dashed"
              stroke="url(#rsEdgeWarm)"
            />

            {/* Triage Service -> Redis Cache (appears in phase >= 1) */}
            <path
              d="M 564 176 C 600 176, 600 104, 636 104"
              className={`rs-demo-edge-line rs-demo-edge-cache ${phase.cachePlaced ? 'is-visible' : ''}`}
              stroke="url(#rsEdgeWarm)"
            />
            {phase.cachePlaced && (
              <circle r="3.5" className="rs-demo-packet rs-packet-1">
                <animateMotion
                  dur="1.9s"
                  repeatCount="indefinite"
                  path="M 564 176 C 600 176, 600 104, 636 104"
                />
              </circle>
            )}
          </svg>

          {/* Canvas Nodes */}
          <div className="rs-demo-node" style={{ left: '3%', top: '38%' }}>
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-1">User &amp; Workflow</span>}
            <div className="rs-node-head">
              <Globe size={13} />
              <span>Web Client</span>
            </div>
            <div className="rs-node-sub">React SPA · HTTPS</div>
          </div>

          <div
            className={`rs-demo-node ${phase.selectedId === 'gateway' ? 'is-selected' : ''}`}
            style={{ left: '28%', top: '38%' }}
          >
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-4">Frontend &amp; API</span>}
            <div className="rs-node-head">
              <Shield size={13} />
              <span>API Gateway</span>
            </div>
            <div className="rs-node-sub">Auth · Rate Limit</div>
          </div>

          <div
            className={`rs-demo-node ${phase.selectedId === 'triage' ? 'is-selected' : ''}`}
            style={{ left: '53%', top: '38%' }}
          >
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-6">Triage Logic</span>}
            <div className="rs-node-head">
              <Cpu size={13} />
              <span>Triage Service</span>
            </div>
            <div className="rs-node-sub">Rules Baseline</div>
          </div>

          <div
            className={`rs-demo-node rs-node-cache ${phase.cachePlaced ? 'is-placed' : ''} ${phase.selectedId === 'cache' ? 'is-selected' : ''}`}
            style={{ left: '79%', top: '16%' }}
          >
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-5">Backend &amp; Data</span>}
            <div className="rs-node-head">
              <Zap size={13} />
              <span>Redis Cache</span>
            </div>
            <div className="rs-node-sub">Hot Rules · TTL 60s</div>
          </div>

          <div
            className={`rs-demo-node ${phase.selectedId === 'postgres' ? 'is-selected' : ''}`}
            style={{ left: '79%', top: '59%' }}
          >
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-5">Backend &amp; Data</span>}
            <div className="rs-node-head">
              <Database size={13} />
              <span>PostgreSQL</span>
            </div>
            <div className="rs-node-sub">Audit Ledger</div>
          </div>

          <div className="rs-demo-node rs-node-review" style={{ left: '22%', top: '71%' }}>
            {phase.fdeActive && <span className="rs-fde-chip rs-fde-3">Human Review</span>}
            <div className="rs-node-head">
              <UserCheck size={13} />
              <span>Agent Review UI</span>
            </div>
            <div className="rs-node-sub">Approve / Override</div>
          </div>

          {/* Animated virtual pointer */}
          <div
            className="rs-demo-cursor"
            style={{
              transform: `translate(${phase.cursorPos.x * 5.2}px, ${phase.cursorPos.y * 3.1}px)`,
            }}
            aria-hidden="true"
          >
            <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
              <path
                d="M1.5 1.5L16 11.2L9.4 12.6L6.2 19.5L1.5 1.5Z"
                fill="#ffffff"
                stroke="#060910"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Right Design Rationale Inspector */}
        <aside className="rs-demo-inspector" aria-hidden="true">
          <div className="rs-demo-inspector-head">Design Rationale</div>
          <div className="rs-demo-inspector-title">{phase.inspectorTitle}</div>
          <div className="rs-demo-inspector-tech">{phase.inspectorTech}</div>
          <div className="rs-demo-inspector-block">
            <span className="rs-demo-inspector-key">Why this choice</span>
            <p>{phase.inspectorWhy}</p>
          </div>
          <div className="rs-demo-inspector-block">
            <span className="rs-demo-inspector-key">Tradeoffs</span>
            <p>{phase.inspectorTradeoff}</p>
          </div>
        </aside>
      </div>

      {/* Bottom video-like playback scrubber */}
      <div className="rs-demo-footer">
        <span className="rs-demo-phase-label">{phase.label}</span>
        <div className="rs-demo-track" aria-hidden="true">
          <div className="rs-demo-track-fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="rs-demo-phase-dots">
          {PHASES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`rs-demo-step-btn ${idx === phaseIdx ? 'is-current' : ''}`}
              onClick={() => {
                setPhaseIdx(idx);
                setProgress(((idx + 0.15) / PHASES.length) * 100);
              }}
              aria-label={`Jump to step ${idx + 1}: ${p.label}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
