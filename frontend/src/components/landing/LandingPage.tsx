import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Code2,
  Compass,
  Download,
  Layers,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { WorkspaceUser } from '../../utils/storage';
import { HeroCanvasDemo } from './HeroCanvasDemo';
import '../../styles/landing.css';

interface LandingPageProps {
  currentUser: WorkspaceUser | null;
  onSignUpComplete: (user: WorkspaceUser) => void;
  onGoToDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onSignUpComplete,
  onGoToDashboard,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const ringScrollRef = useRef<HTMLDivElement>(null);
  const fadeCurtainRef = useRef<HTMLDivElement>(null);
  const appWrapperRef = useRef<HTMLDivElement>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [nameInput, setNameInput] = useState(currentUser?.name ?? '');
  const [emailInput, setEmailInput] = useState(currentUser?.email ?? '');
  const [roleInput, setRoleInput] = useState(currentUser?.role ?? 'Systems Engineer');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline bottom CTA quick signup state
  const [ctaName, setCtaName] = useState('');
  const [ctaEmail, setCtaEmail] = useState('');
  const [ctaError, setCtaError] = useState<string | null>(null);

  // Exact RedSun IX2 a-41 scroll-unfold choreography with smoothing: 93 inertia lerp
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetP = 0;
    let currentP = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransforms = (p: number) => {
      // Exact RedSun a-41 keyframe curves (0 -> 50% scroll progress):
      // 1. .hero-content glides DOWN +408px while fading 1 -> 0 behind the ring
      if (heroContentRef.current) {
        const heroY = p * 408;
        const heroOpacity = Math.max(0, 1 - p * 1.12);
        heroContentRef.current.style.transform = `translate3d(0, ${heroY.toFixed(2)}px, 0)`;
        heroContentRef.current.style.opacity = heroOpacity.toFixed(4);
      }

      // 2. .circle-wrapper glides DOWN +200px while rotating clockwise 0deg -> +90deg
      if (ringScrollRef.current) {
        const ringY = p * 200;
        const ringRot = p * 90;
        ringScrollRef.current.style.transform = `translate3d(0, ${ringY.toFixed(2)}px, 0) rotate(${ringRot.toFixed(2)}deg)`;
      }

      // 3. .fade curtain sweeps UP +30px -> -40px to dissolve lower ring behind app
      if (fadeCurtainRef.current) {
        const fadeY = 30 - p * 70;
        fadeCurtainRef.current.style.transform = `translate3d(0, ${fadeY.toFixed(2)}px, 0)`;
      }

      // 4. .app-wrapper glides UP +40px -> -17px and blooms 1.0 -> 1.05 after 20%
      if (appWrapperRef.current) {
        const appY = 40 - p * 57;
        const scaleT = Math.max(0, Math.min(1, (p - 0.2) / 0.8));
        const appScale = 1 + scaleT * 0.05;
        appWrapperRef.current.style.transform = `translate3d(0, ${appY.toFixed(2)}px, 0) scale(${appScale.toFixed(4)})`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(48, Math.max(4, now - lastTime));
      lastTime = now;

      // Frame-rate independent exponential smoothing matching Webflow smoothing: 93 (~0.072 per 16.67ms)
      const alpha = 1 - Math.pow(1 - 0.072, dt / 16.6667);
      const diff = targetP - currentP;

      if (Math.abs(diff) < 0.00025) {
        currentP = targetP;
        applyTransforms(currentP);
        rafId = 0;
        return;
      }

      currentP += diff * alpha;
      applyTransforms(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const travel = Math.max(520, Math.min(760, window.innerHeight * 0.78));
      targetP = Math.min(1, Math.max(0, el.scrollTop / travel));
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Set exact initial keyframe 0 posture immediately
    applyTransforms(0);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Scroll reveal for below-the-fold sections
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll('.rs-reveal'));
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((t) => t.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { root, threshold: 0.14 },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const openAuth = (mode: 'signup' | 'signin') => {
    setAuthMode(mode);
    setFormError(null);
    setAuthModalOpen(true);
  };

  const completeSignUp = (rawName: string, rawEmail: string, role: string) => {
    const cleanEmail = rawEmail.trim();
    const cleanName = rawName.trim() || cleanEmail.split('@')[0] || 'Architect';

    const user: WorkspaceUser = {
      id: `user-${Date.now().toString(36)}`,
      name: cleanName,
      email: cleanEmail || 'local@workspace.dev',
      role,
      signedUpAt: new Date().toISOString(),
    };

    onSignUpComplete(user);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'signup' && nameInput.trim().length < 2) {
      setFormError('Please enter your name to set up your workspace.');
      return;
    }
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    setAuthModalOpen(false);
    completeSignUp(nameInput, emailInput, roleInput);
  };

  const handleInlineCtaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ctaEmail.trim() || !ctaEmail.includes('@')) {
      setCtaError('Enter a valid email to jump straight into your dashboard.');
      return;
    }
    setCtaError(null);
    completeSignUp(ctaName, ctaEmail, 'Systems Engineer');
  };

  return (
    <div ref={scrollContainerRef} className="rs-landing-root">
      {/* Top-Left Volumetric Diagonal Light Rays (Screenshot 4) */}
      <div className="rs-light-rays" aria-hidden="true">
        <div className="rs-ray rs-ray-1" />
        <div className="rs-ray rs-ray-2" />
        <div className="rs-ray-ambient" />
      </div>

      {/* Sticky Glass Navbar (Exact RedSun Layout — Screenshot 1) */}
      <header className="rs-nav-wrap">
        <div className="rs-container rs-nav">
          <button
            type="button"
            className="rs-wordmark"
            onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span>SYS</span>
            <span className="rs-wordmark-dim">CANVAS</span>
            <span className="rs-wordmark-dot" aria-hidden="true" />
          </button>

          <nav className="rs-nav-links" aria-label="Primary navigation">
            <a
              href="#top"
              className="rs-nav-link is-current"
              onClick={(e) => {
                e.preventDefault();
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Home
            </a>
            <a href="#features" className="rs-nav-link">
              Features
            </a>
            <a href="#workflow" className="rs-nav-link">
              Workflow
            </a>
            <a href="#access" className="rs-nav-link">
              Workspace
            </a>
            <a href="#signup-cta" className="rs-nav-link">
              Get Started
            </a>
          </nav>

          <div className="rs-nav-actions">
            {currentUser ? (
              <button type="button" className="rs-btn-glow" onClick={onGoToDashboard}>
                <span>Open Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="rs-btn-glow"
                onClick={() => openAuth('signup')}
              >
                <span>Sign Up Free</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section with Exact RedSun Split Badge, Headline, Buttons, 3D Rotating Solar Ring & Unfolding Canvas */}
      <section id="top" className="rs-hero">
        <div className="rs-container">
          <div ref={heroContentRef} className="rs-hero-content">
            <div className="rs-load-1">
              <a href="#features" className="rs-ease-badge">
                <span className="rs-whats-new">Whats New</span>
                <span>FDE Canvas v1.0</span>
                <ChevronRight size={14} aria-hidden="true" />
              </a>
            </div>

            <div className="rs-load-2">
              <h1 className="rs-hero-title">
                Intelligent Architecture
                <br />
                Made Effortless.
              </h1>
            </div>

            <div className="rs-load-3">
              <p className="rs-hero-subtitle">
                Gain clarity and map every engineering tradeoff with SysCanvas. Our interactive
                canvas turns complex architectures into crystal-clear systems.
              </p>
            </div>

            <div className="rs-load-4">
              <div className="rs-hero-actions">
                <a href="#features" className="rs-btn-simple">
                  <span>Read More</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  className="rs-btn-glow"
                  onClick={() => (currentUser ? onGoToDashboard() : openAuth('signup'))}
                >
                  <span>{currentUser ? 'Open Dashboard' : 'Sign Up Free'}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Massive 3D Brushed-Metallic Solar Ring + Unfolding Animated Canvas Showcase */}
          <div className="rs-home-app-wrapper">
            <div className="rs-circle-wrapper" aria-hidden="true">
              <div className="rs-ring-unfold-layer">
                <div ref={ringScrollRef} className="rs-ring-scroll-layer">
                  <div className="rs-ring-core-glow" />
                  <div className="rs-torus-shell">
                    <div className="rs-torus-body" />
                    <div className="rs-torus-bevel" />
                    <div className="rs-torus-flare" />
                  </div>
                </div>
              </div>
            </div>

            <div ref={appWrapperRef} className="rs-app-wrapper">
              <div className="rs-app-unfold-layer">
                <div ref={fadeCurtainRef} className="rs-app-fade-curtain" aria-hidden="true" />
                <div className="rs-app-side-glow" aria-hidden="true" />
                <div className="rs-app-holder">
                  <HeroCanvasDemo />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Section */}
      <section id="features" className="rs-section">
        <div className="rs-container">
          <div className="rs-section-head rs-reveal">
            <h2 className="rs-section-title">Built for Real Architecture Work</h2>
            <p className="rs-section-desc">
              Every panel, node, and export is engineered for system design walkthroughs, technical
              specs, and camera-ready presentations.
            </p>
          </div>

          <div className="rs-bento-grid">
            <div className="rs-bento-wrap rs-bento-span-2 rs-reveal">
              <div className="rs-bento-card">
                <div>
                  <div className="rs-bento-icon" aria-hidden="true">
                    <LayoutGrid size={19} />
                  </div>
                  <h3>27 Starter Components Across 6 Categories</h3>
                  <p>
                    Drag clients, gateways, compute clusters, databases, queues, and observability
                    blocks onto an infinite canvas with magnetic handles and auto-layout.
                  </p>
                </div>
                <div className="rs-bento-visual">
                  <div className="rs-chip-grid">
                    <span className="rs-mini-chip is-warm">API Gateway</span>
                    <span className="rs-mini-chip">Load Balancer</span>
                    <span className="rs-mini-chip">Worker Pool</span>
                    <span className="rs-mini-chip is-warm">PostgreSQL</span>
                    <span className="rs-mini-chip">Redis Cache</span>
                    <span className="rs-mini-chip">Event Stream</span>
                    <span className="rs-mini-chip">Object Storage</span>
                    <span className="rs-mini-chip is-warm">Metrics &amp; Alerts</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rs-bento-wrap rs-reveal">
              <div className="rs-bento-card">
                <div>
                  <div className="rs-bento-icon" aria-hidden="true">
                    <Layers size={19} />
                  </div>
                  <h3>7-Layer FDE Lens</h3>
                  <p>
                    Connect technical components directly to user workflows, human review loops,
                    triage logic, and operations handoff.
                  </p>
                </div>
                <div className="rs-bento-visual">
                  <div className="rs-chip-grid">
                    <span className="rs-mini-chip is-warm">User &amp; Workflow</span>
                    <span className="rs-mini-chip">Human Review</span>
                    <span className="rs-mini-chip">Triage &amp; Eval</span>
                    <span className="rs-mini-chip">Ops &amp; Handoff</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rs-bento-wrap rs-reveal">
              <div className="rs-bento-card">
                <div>
                  <div className="rs-bento-icon" aria-hidden="true">
                    <Compass size={19} />
                  </div>
                  <h3>3 Reversible Visual Styles</h3>
                  <p>
                    Switch cleanly between Technical Dark, 2.5D Isometric, and Sketch without
                    breaking handle routing or exports.
                  </p>
                </div>
                <div className="rs-bento-visual">
                  <div className="rs-style-preview-row">
                    <div className="rs-style-tile">Technical</div>
                    <div className="rs-style-tile is-iso">2.5D Iso</div>
                    <div className="rs-style-tile is-sketch">Sketch</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rs-bento-wrap rs-bento-span-2 rs-reveal">
              <div className="rs-bento-card">
                <div>
                  <div className="rs-bento-icon" aria-hidden="true">
                    <Download size={19} />
                  </div>
                  <h3>Portable Exports &amp; Zero Lock-In</h3>
                  <p>
                    Export bounds-fitted vector SVG, high-DPI transparent or dark PNG, and
                    versioned JSON files validated against schema 1.0.0.
                  </p>
                </div>
                <div className="rs-bento-visual">
                  <div className="rs-chip-grid">
                    <span className="rs-mini-chip is-warm">Standalone SVG</span>
                    <span className="rs-mini-chip is-warm">High-DPI PNG</span>
                    <span className="rs-mini-chip">Versioned .sdc.json</span>
                    <span className="rs-mini-chip">100% Browser LocalStorage</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Powerful Features Section */}
      <section id="workflow" className="rs-section rs-features-section">
        <div className="rs-features-glow" aria-hidden="true" />
        <div className="rs-container">
          <div className="rs-section-head rs-reveal">
            <h2 className="rs-section-title">Powerful Features</h2>
            <p className="rs-section-desc">
              Go beyond boxes and arrows — document the engineering decisions that actually matter.
            </p>
          </div>

          <div className="rs-features-stack">
            <div className="rs-feature-row rs-reveal">
              <div className="rs-feature-copy">
                <h3>Design Rationale Built Into Every Node</h3>
                <p>
                  Every component and connection carries structured fields for technology choice,
                  responsibility, why it was chosen, tradeoffs, and constraints.
                </p>
                <ul className="rs-feature-list">
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Record protocols, payload shapes, and sync vs. async flows on edges</span>
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Present full-screen at 1080p with pan, zoom, and optional FDE legend</span>
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Use Command Palette, undo/redo, grouping zones, and alignment tools</span>
                  </li>
                </ul>
              </div>

              <div className="rs-feature-panel">
                <div className="rs-rationale-card">
                  <div className="rs-rationale-row">
                    <span className="rs-rationale-label">Component · Triage Service</span>
                    <p>Deterministic rules engine with explicit human approve/edit loop.</p>
                  </div>
                  <div className="rs-rationale-row">
                    <span className="rs-rationale-label">Why this choice</span>
                    <p>
                      Predictable latency and clear auditability before introducing an optional LLM
                      adapter.
                    </p>
                  </div>
                  <div className="rs-rationale-row">
                    <span className="rs-rationale-label">Tradeoffs &amp; constraints</span>
                    <p>
                      Requires manual rule curation; edge cases route straight to Agent Review UI.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rs-feature-row is-reversed rs-reveal">
              <div className="rs-feature-copy">
                <h3>Start From Prebuilt Templates or Blank Canvas</h3>
                <p>
                  Sign up and land directly in your multi-project Dashboard with starter templates,
                  a built-in Learning Hub, and one-click JSON import.
                </p>
                <ul className="rs-feature-list">
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Includes synthetic Support-Ticket Triage FDE reference architecture</span>
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Drag web icons or custom images directly onto your canvas</span>
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    <span>Instant autosave across multiple local workspace projects</span>
                  </li>
                </ul>
              </div>

              <div className="rs-feature-panel">
                <div className="rs-rationale-card">
                  <div className="rs-rationale-row">
                    <span className="rs-rationale-label">Dashboard · Multi-Project Workspace</span>
                    <p>Live SVG thumbnail previews, search, duplicate, export, and quick launch.</p>
                  </div>
                  <div className="rs-rationale-row">
                    <span className="rs-rationale-label">Customizable Workspace Themes</span>
                    <p>
                      Defaults to RedSun — switch anytime to Midnight, Emerald, Violet, or Paper
                      Light inside Profile → Settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Column Workspace Access Section */}
      <section id="access" className="rs-section">
        <div className="rs-container">
          <div className="rs-section-head rs-reveal">
            <h2 className="rs-section-title">Start Designing Immediately</h2>
            <p className="rs-section-desc">
              Everything in v1 runs locally in your browser with instant access after sign-up.
            </p>
          </div>

          <div className="rs-tiers-grid">
            <div className="rs-tier-card rs-reveal">
              <div>
                <h3 className="rs-tier-name">Solo Architect</h3>
                <div className="rs-tier-price">Free</div>
                <p className="rs-tier-sub">Complete local-first editor with unlimited diagrams.</p>
                <ul className="rs-feature-list">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>All 27 starter components &amp; custom zones</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>SVG, PNG, and schema 1.0.0 JSON export</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Multi-project Dashboard &amp; autosave</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                className="rs-btn-simple"
                onClick={() => (currentUser ? onGoToDashboard() : openAuth('signup'))}
              >
                <span>Open workspace</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="rs-tier-card is-featured rs-reveal">
              <div>
                <h3 className="rs-tier-name">FDE Teaching Studio</h3>
                <div className="rs-tier-price">Included</div>
                <p className="rs-tier-sub">Built for walkthroughs, reviews, and screen recording.</p>
                <ul className="rs-feature-list">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>7-Layer FDE teaching overlay &amp; legend</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>3 visual styles: Dark, 2.5D Iso, Sketch</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Full-screen 1080p Presentation Mode</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Design Rationale &amp; Tradeoffs Inspector</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                className="rs-btn-glow"
                onClick={() => (currentUser ? onGoToDashboard() : openAuth('signup'))}
              >
                <span>Sign up &amp; launch now</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="rs-tier-card rs-reveal">
              <div>
                <h3 className="rs-tier-name">Backend Schema API</h3>
                <div className="rs-tier-price">Optional</div>
                <p className="rs-tier-sub">Decoupled FastAPI + Pydantic v2 boundary included.</p>
                <ul className="rs-feature-list">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Strict schemaVersion 1.0.0 validation</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Ready for v2 team sync extensions</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>Zero external API calls required for v1</span>
                  </li>
                </ul>
              </div>
              <button type="button" className="rs-btn-simple" onClick={onGoToDashboard}>
                <Code2 size={15} aria-hidden="true" />
                <span>Explore templates</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Signature RedSun Corner-Glow Styled CTA Box with Direct Sign-Up */}
      <section id="signup-cta" className="rs-section">
        <div className="rs-container">
          <div className="rs-cta-box rs-reveal">
            <div>
              <h2>Ready to Map Your Next Architecture?</h2>
              <p>
                Create your local workspace profile in seconds and jump straight into the
                interactive System Design Canvas dashboard.
              </p>
            </div>

            <form className="rs-inline-signup" onSubmit={handleInlineCtaSubmit} noValidate>
              <input
                type="text"
                className="rs-input"
                placeholder="Your name"
                value={ctaName}
                onChange={(e) => setCtaName(e.target.value)}
                aria-label="Your name"
              />
              <input
                type="email"
                className="rs-input"
                placeholder="you@company.com"
                value={ctaEmail}
                onChange={(e) => setCtaEmail(e.target.value)}
                aria-label="Email address"
              />
              {ctaError && <p className="rs-form-error">{ctaError}</p>}
              <button type="submit" className="rs-btn-glow">
                <span>Sign up &amp; go to Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="rs-footer">
        <div className="rs-container rs-footer-inner">
          <div className="rs-wordmark" style={{ fontSize: 18 }}>
            <span>SYS</span>
            <span className="rs-wordmark-dim">CANVAS</span>
            <span className="rs-wordmark-dot" aria-hidden="true" />
          </div>
          <p className="rs-footer-note">
            Local-first system architecture editor · All diagrams stay in your browser.
          </p>
        </div>
      </footer>

      {/* Sign Up / Sign In Modal */}
      {authModalOpen && (
        <div
          className="rs-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rs-auth-title"
          onClick={() => setAuthModalOpen(false)}
        >
          <div className="rs-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="rs-modal-close"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close modal"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <h2 id="rs-auth-title" className="rs-modal-title">
              {authMode === 'signup' ? 'Create your workspace' : 'Welcome back'}
            </h2>
            <p className="rs-modal-sub">
              {authMode === 'signup'
                ? 'Sign up locally and jump straight into your architecture dashboard.'
                : 'Enter your email to open your saved local projects.'}
            </p>

            <form onSubmit={handleModalSubmit} noValidate>
              {authMode === 'signup' && (
                <div className="rs-field">
                  <label htmlFor="rs-signup-name">Full name</label>
                  <input
                    id="rs-signup-name"
                    type="text"
                    className="rs-input"
                    placeholder="Alex Rivera"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    autoFocus
                  />
                </div>
              )}

              <div className="rs-field">
                <label htmlFor="rs-signup-email">Work email</label>
                <input
                  id="rs-signup-email"
                  type="email"
                  className="rs-input"
                  placeholder="alex@team.dev"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  autoFocus={authMode === 'signin'}
                />
              </div>

              {authMode === 'signup' && (
                <div className="rs-field">
                  <label htmlFor="rs-signup-role">Role</label>
                  <select
                    id="rs-signup-role"
                    className="rs-input"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                  >
                    <option value="Systems Engineer">Systems Engineer</option>
                    <option value="Forward Deployed Engineer">Forward Deployed Engineer</option>
                    <option value="Staff / Principal Architect">Staff / Principal Architect</option>
                    <option value="Backend / Platform Developer">Backend / Platform Developer</option>
                    <option value="Student / Learner">Student / Learner</option>
                  </select>
                </div>
              )}

              {formError && <p className="rs-form-error">{formError}</p>}

              <button type="submit" className="rs-btn-glow" style={{ width: '100%' }}>
                <span>
                  {authMode === 'signup' ? 'Sign up & open Dashboard' : 'Sign in & open Dashboard'}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
