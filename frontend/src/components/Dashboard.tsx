import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Home,
  Layers,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/catalog';
import { ARCHITECTURE_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import type {
  ArchitectureTemplate,
  SystemDesignProject,
  TemplateCategoryId,
} from '../types/diagram';
import type { WorkspaceUser } from '../utils/storage';
import { LearningHub } from './LearningHub';

interface DashboardProps {
  projects: SystemDesignProject[];
  activeProjectId: string | null;
  currentUser?: WorkspaceUser | null;
  onOpenProject: (project: SystemDesignProject) => void;
  onCreateBlank: () => void;
  onCreateFromTemplate: (template: ArchitectureTemplate) => void;
  onDuplicateProject: (project: SystemDesignProject) => void;
  onDeleteProject: (projectId: string) => void;
  onExportProject: (project: SystemDesignProject) => void;
  onImportClick: () => void;
  onImportFileDrop: (file: File) => void;
  onBackToActive?: () => void;
  onGoLanding?: () => void;
  onSignOut?: () => void;
  onOpenSettings?: (tab: 'profile' | 'settings') => void;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return 'Just now';
  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) return 'Just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

const DiagramMiniPreview: React.FC<{ project: SystemDesignProject }> = ({ project }) => {
  const { viewBox, nodeRects, edgePaths, groupRects } = useMemo(() => {
    if (project.nodes.length === 0) {
      return {
        viewBox: '0 0 280 140',
        nodeRects: [],
        edgePaths: [],
        groupRects: [],
      };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const centers = new Map<string, { x: number; y: number }>();
    const rects: Array<{
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      color: string;
      isNote: boolean;
    }> = [];
    const groups: Array<{
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      color: string;
    }> = [];

    for (const n of project.nodes) {
      const w =
        n.width ??
        (n.type === 'groupNode'
          ? 420
          : n.type === 'noteNode'
            ? 240
            : n.type === 'imageNode'
              ? 220
              : 180);
      const h =
        n.height ??
        (n.type === 'groupNode'
          ? 240
          : n.type === 'noteNode'
            ? 120
            : n.type === 'imageNode'
              ? 160
              : 118);

      minX = Math.min(minX, n.position.x);
      minY = Math.min(minY, n.position.y);
      maxX = Math.max(maxX, n.position.x + w);
      maxY = Math.max(maxY, n.position.y + h);

      centers.set(n.id, { x: n.position.x + w / 2, y: n.position.y + h / 2 });

      if (n.type === 'groupNode' && n.data.kind === 'group') {
        groups.push({
          id: n.id,
          x: n.position.x,
          y: n.position.y,
          w,
          h,
          color: n.data.accent || '#38bdf8',
        });
      } else {
        let color = '#38bdf8';
        if (n.data.kind === 'component') {
          const cat = n.data.categoryOverride || n.data.category;
          color = n.data.accentOverride || CATEGORY_MAP[cat]?.accent || '#38bdf8';
        } else if (n.data.kind === 'note') {
          color = '#f59e0b';
        } else if (n.data.kind === 'image') {
          color = '#a78bfa';
        }
        rects.push({
          id: n.id,
          x: n.position.x,
          y: n.position.y,
          w,
          h,
          color,
          isNote: n.type === 'noteNode',
        });
      }
    }

    const pad = 48;
    const vbX = minX - pad;
    const vbY = minY - pad;
    const vbW = Math.max(260, maxX - minX + pad * 2);
    const vbH = Math.max(140, maxY - minY + pad * 2);

    const edges = project.edges
      .map((e) => {
        const s = centers.get(e.source);
        const t = centers.get(e.target);
        if (!s || !t) return null;
        return {
          id: e.id,
          x1: s.x,
          y1: s.y,
          x2: t.x,
          y2: t.y,
          dashed: e.data.lineStyle === 'dashed' || Boolean(e.data.isOptionalFuture),
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return {
      viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
      nodeRects: rects,
      edgePaths: edges,
      groupRects: groups,
    };
  }, [project]);

  if (project.nodes.length === 0) {
    return (
      <div className="dash-preview-empty">
        <LayoutGrid size={22} aria-hidden="true" />
        <span>Empty canvas</span>
      </div>
    );
  }

  return (
    <svg
      className="dash-preview-svg"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {groupRects.map((g) => (
        <rect
          key={g.id}
          x={g.x}
          y={g.y}
          width={g.w}
          height={g.h}
          rx={18}
          fill={g.color}
          fillOpacity={0.07}
          stroke={g.color}
          strokeOpacity={0.45}
          strokeWidth={4}
          strokeDasharray="14 10"
        />
      ))}
      {edgePaths.map((e) => (
        <line
          key={e.id}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="#94a3b8"
          strokeOpacity={0.55}
          strokeWidth={4}
          strokeDasharray={e.dashed ? '12 10' : undefined}
        />
      ))}
      {nodeRects.map((r) => (
        <g key={r.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            rx={r.isNote ? 10 : 18}
            fill="#1c1d22"
            stroke={r.color}
            strokeOpacity={0.85}
            strokeWidth={5}
          />
          <rect
            x={r.x + 22}
            y={r.y + r.h * 0.34}
            width={r.w * 0.52}
            height={14}
            rx={6}
            fill={r.color}
            fillOpacity={0.7}
          />
          <rect
            x={r.x + 22}
            y={r.y + r.h * 0.62}
            width={r.w * 0.34}
            height={10}
            rx={5}
            fill="#94a3b8"
            fillOpacity={0.35}
          />
        </g>
      ))}
    </svg>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  activeProjectId,
  currentUser,
  onOpenProject,
  onCreateBlank,
  onCreateFromTemplate,
  onDuplicateProject,
  onDeleteProject,
  onExportProject,
  onImportClick,
  onImportFileDrop,
  onBackToActive,
  onGoLanding,
  onSignOut,
  onOpenSettings,
}) => {
  const [dashTab, setDashTab] = useState<'workspace' | 'learn'>('workspace');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategoryId>('all');
  const [isFileDragging, setIsFileDragging] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [profileMenuOpen]);

  // Pre-build template preview snapshots once
  const templatePreviews = useMemo(() => {
    const map = new Map<string, SystemDesignProject>();
    for (const t of ARCHITECTURE_TEMPLATES) {
      map.set(t.id, t.createProject());
    }
    return map;
  }, []);

  const query = search.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    if (!query) return projects;
    return projects.filter((p) =>
      `${p.title} ${p.description ?? ''}`.toLowerCase().includes(query),
    );
  }, [projects, query]);

  const filteredTemplates = useMemo(() => {
    return ARCHITECTURE_TEMPLATES.filter((t) => {
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (!query) return true;
      const hay = `${t.name} ${t.tagline} ${t.description} ${t.tags.join(' ')}`.toLowerCase();
      return hay.includes(query);
    });
  }, [selectedCategory, query]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      setIsFileDragging(true);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsFileDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.toLowerCase().endsWith('.json')) {
      onImportFileDrop(file);
    }
  };

  return (
    <div
      className={`dashboard-shell ${isFileDragging ? 'file-dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsFileDragging(false)}
      onDrop={handleDrop}
    >
      {/* Top Workspace Navigation */}
      <header className="dash-header">
        <div className="dash-header-left">
          <button
            type="button"
            className="brand-mark"
            onClick={onGoLanding}
            title="Back to System Design Canvas home"
            style={{ background: 'transparent', border: 'none', padding: 0, cursor: onGoLanding ? 'pointer' : 'default' }}
          >
            <span className="brand-logo" aria-hidden="true">
              <Layers size={15} />
            </span>
            <span className="brand-name-text">System Design Canvas</span>
            <span className="dash-version-pill">Studio</span>
          </button>

          <nav className="dash-nav-tabs" aria-label="Dashboard sections">
            <button
              type="button"
              className={`dash-nav-tab ${dashTab === 'workspace' ? 'active' : ''}`}
              onClick={() => setDashTab('workspace')}
            >
              <LayoutGrid size={14} aria-hidden="true" />
              <span>Templates &amp; Projects</span>
            </button>
            <button
              type="button"
              className={`dash-nav-tab ${dashTab === 'learn' ? 'active' : ''}`}
              onClick={() => setDashTab('learn')}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Learn System Design</span>
            </button>
          </nav>
        </div>

        <div className="dash-search-wrap">
          <Search size={15} className="dash-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="dash-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              dashTab === 'learn'
                ? 'Search roadmap topics (CAP, caching, RAG, sharding...)'
                : 'Search your diagrams or architecture templates...'
            }
            aria-label="Search projects, templates, or learning topics"
          />
          {search && (
            <button
              type="button"
              className="dash-search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="dash-header-right">
          {onBackToActive && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={onBackToActive}
              title="Return to currently open canvas"
            >
              <span>Return to Canvas</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
          <button type="button" className="btn btn-sm btn-ghost" onClick={onImportClick}>
            <Upload size={14} aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={onCreateBlank}>
            <Plus size={14} aria-hidden="true" />
            <span>Blank Canvas</span>
          </button>

          <div ref={profileMenuRef} className="profile-menu-wrap">
            <button
              type="button"
              className="profile-trigger-btn"
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              title="Profile & Settings"
            >
              <span className="profile-avatar-circle" aria-hidden="true">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User size={12} />}
              </span>
              <span>{currentUser?.name ?? 'Profile'}</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>

            {profileMenuOpen && (
              <div className="profile-dropdown" role="menu">
                <div className="profile-dropdown-header">
                  <div className="profile-dropdown-name">{currentUser?.name ?? 'Local Workspace'}</div>
                  <div className="profile-dropdown-email">
                    {currentUser?.email ?? 'Browser local profile'}
                  </div>
                </div>

                {onOpenSettings && (
                  <>
                    <button
                      type="button"
                      className="profile-dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenSettings('settings');
                      }}
                    >
                      <Settings size={14} aria-hidden="true" />
                      <span>Settings &amp; Themes</span>
                    </button>
                    <button
                      type="button"
                      className="profile-dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenSettings('profile');
                      }}
                    >
                      <User size={14} aria-hidden="true" />
                      <span>Edit Profile</span>
                    </button>
                  </>
                )}

                {onGoLanding && (
                  <button
                    type="button"
                    className="profile-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onGoLanding();
                    }}
                  >
                    <Home size={14} aria-hidden="true" />
                    <span>Home Page</span>
                  </button>
                )}

                {currentUser && onSignOut && (
                  <>
                    <div className="profile-dropdown-sep" />
                    <button
                      type="button"
                      className="profile-dropdown-item is-danger"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onSignOut();
                      }}
                    >
                      <LogOut size={14} aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Scrollable Dashboard Content */}
      <main className="dash-main">
        {dashTab === 'learn' ? (
          <LearningHub
            searchQuery={search}
            onLaunchTemplate={onCreateFromTemplate}
          />
        ) : (
          <>
            {/* Hero / Quick Start Strip */}
            <section className="dash-hero">
              <div className="dash-hero-copy">
                <h1>Design production architectures, fast.</h1>
                <p>
                  Start from a blank infinite canvas, launch a battle-tested cloud or AI blueprint,
                  or study the interactive System Design Roadmap. Everything stays local-first in
                  your browser.
                </p>
                <div className="dash-hero-actions">
                  <button type="button" className="btn btn-primary" onClick={onCreateBlank}>
                    <FilePlus2 size={15} aria-hidden="true" />
                    <span>Create Blank Diagram</span>
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setDashTab('learn')}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    <span>Learn System Design Roadmap</span>
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={onImportClick}>
                    <FolderOpen size={15} aria-hidden="true" />
                    <span>Import .sdc.json</span>
                  </button>
                </div>
              </div>

          <div className="dash-hero-stats">
            <div className="dash-stat-card">
              <span className="dash-stat-value">{projects.length}</span>
              <span className="dash-stat-label">Saved Diagrams</span>
            </div>
            <div className="dash-stat-card">
              <span className="dash-stat-value">{ARCHITECTURE_TEMPLATES.length}</span>
              <span className="dash-stat-label">Blueprints</span>
            </div>
            <div className="dash-stat-card">
              <span className="dash-stat-value">200k+</span>
              <span className="dash-stat-label">Web Icons</span>
            </div>
          </div>
        </section>

        {/* Saved User Projects */}
        {projects.length > 0 && (
          <section className="dash-section">
            <div className="dash-section-head">
              <div>
                <h2>Your Workspace</h2>
                <p>Auto-saved locally in your browser. Click any diagram to resume editing.</p>
              </div>
              <span className="dash-count-badge">{filteredProjects.length} diagrams</span>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="dash-empty-filter">
                No saved diagrams match "{search}".
              </div>
            ) : (
              <div className="dash-grid">
                {/* Quick Blank Card */}
                {!query && (
                  <button
                    type="button"
                    className="dash-card dash-blank-card"
                    onClick={onCreateBlank}
                  >
                    <div className="dash-blank-inner">
                      <span className="dash-blank-icon">
                        <Plus size={22} aria-hidden="true" />
                      </span>
                      <strong>New Blank Canvas</strong>
                      <span>Start from an empty grid</span>
                    </div>
                  </button>
                )}

                {filteredProjects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  const componentCount = proj.nodes.filter((n) => n.type !== 'groupNode').length;
                  return (
                    <article
                      key={proj.id}
                      className={`dash-card dash-project-card ${isActive ? 'active' : ''}`}
                    >
                      <button
                        type="button"
                        className="dash-card-preview-btn"
                        onClick={() => onOpenProject(proj)}
                        aria-label={`Open ${proj.title}`}
                      >
                        <DiagramMiniPreview project={proj} />
                        {isActive && <span className="dash-active-pill">Current</span>}
                      </button>

                      <div className="dash-card-body">
                        <div className="dash-card-title-row">
                          <button
                            type="button"
                            className="dash-card-title-link"
                            onClick={() => onOpenProject(proj)}
                            title={proj.title}
                          >
                            {proj.title}
                          </button>
                        </div>

                        <div className="dash-card-meta">
                          <span>
                            {componentCount} node{componentCount === 1 ? '' : 's'} ·{' '}
                            {proj.edges.length} flow{proj.edges.length === 1 ? '' : 's'}
                          </span>
                          <span className="dash-card-time">
                            <Clock size={11} aria-hidden="true" />
                            {formatRelativeTime(proj.updatedAt)}
                          </span>
                        </div>

                        <div className="dash-card-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            style={{ flex: 1 }}
                            onClick={() => onOpenProject(proj)}
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost btn-icon"
                            onClick={() => onDuplicateProject(proj)}
                            title="Duplicate diagram"
                            aria-label={`Duplicate ${proj.title}`}
                          >
                            <Copy size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost btn-icon"
                            onClick={() => onExportProject(proj)}
                            title="Export .sdc.json"
                            aria-label={`Export ${proj.title}`}
                          >
                            <Download size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost btn-icon dash-delete-btn"
                            onClick={() => onDeleteProject(proj.id)}
                            title="Delete diagram"
                            aria-label={`Delete ${proj.title}`}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Prebuilt Architecture Templates Gallery */}
        <section className="dash-section">
          <div className="dash-section-head">
            <div>
              <h2>
                <Sparkles size={16} style={{ color: '#38bdf8', marginRight: 6 }} aria-hidden="true" />
                Prebuilt Architecture Templates
              </h2>
              <p>
                Production-grade system blueprints complete with zones, rationale notes, and
                animated data flows.
              </p>
            </div>

            <div className="dash-filter-pills" role="tablist" aria-label="Template categories">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`dash-filter-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="dash-grid dash-template-grid">
            {/* Blank Canvas Template Card when viewing All and no saved projects */}
            {projects.length === 0 && selectedCategory === 'all' && !query && (
              <button
                type="button"
                className="dash-card dash-blank-card"
                onClick={onCreateBlank}
              >
                <div className="dash-blank-inner">
                  <span className="dash-blank-icon">
                    <Plus size={22} aria-hidden="true" />
                  </span>
                  <strong>Start from Blank</strong>
                  <span>Build your architecture from scratch</span>
                </div>
              </button>
            )}

            {filteredTemplates.map((tpl) => {
              const previewProj = templatePreviews.get(tpl.id);
              const nodeCount = previewProj
                ? previewProj.nodes.filter((n) => n.type !== 'groupNode').length
                : 0;
              return (
                <article key={tpl.id} className="dash-card dash-template-card">
                  <button
                    type="button"
                    className="dash-card-preview-btn"
                    onClick={() => onCreateFromTemplate(tpl)}
                    aria-label={`Use ${tpl.name} template`}
                  >
                    {previewProj ? <DiagramMiniPreview project={previewProj} /> : null}
                    <span
                      className="dash-complexity-badge"
                      style={{ borderColor: `${tpl.accent}55`, color: tpl.accent }}
                    >
                      {tpl.complexity}
                    </span>
                  </button>

                  <div className="dash-card-body">
                    <div className="dash-card-title-row">
                      <strong className="dash-template-name">{tpl.name}</strong>
                      <span className="dash-node-count">{nodeCount} nodes</span>
                    </div>
                    <p className="dash-template-desc">{tpl.description}</p>
                    <div className="dash-tag-row">
                      {tpl.tags.map((tag) => (
                        <span key={tag} className="dash-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary dash-use-tpl-btn"
                      onClick={() => onCreateFromTemplate(tpl)}
                    >
                      <span>Use Template</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
          </>
        )}
      </main>
    </div>
  );
};
