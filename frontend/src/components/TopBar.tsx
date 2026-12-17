import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Command,
  Download,
  FilePlus2,
  FolderOpen,
  HelpCircle,
  Home,
  Layers,
  Loader2,
  PanelLeft,
  PanelRight,
  Play,
  Upload,
} from 'lucide-react';
import type { SaveStatus, VisualStyle } from '../types/diagram';

interface TopBarProps {
  title: string;
  saveStatus: SaveStatus;
  saveError: string | null;
  visualStyle: VisualStyle;
  fdeLensEnabled: boolean;
  showFdeInExport: boolean;
  onTitleChange: (title: string) => void;
  onVisualStyleChange: (style: VisualStyle) => void;
  onToggleFdeLens: () => void;
  onToggleFdeInExport: () => void;
  onGoDashboard: () => void;
  onOpenCommandPalette: () => void;
  onNewDiagram: () => void;
  onImportClick: () => void;
  onExportJson: () => void;
  onExportSvg: (bg: 'dark' | 'transparent') => void;
  onExportPng: (bg: 'dark' | 'transparent') => void;
  onEnterPresentation: () => void;
  onOpenHelp: () => void;
  onToggleLeftDrawer: () => void;
  onToggleRightDrawer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  saveStatus,
  saveError,
  visualStyle,
  fdeLensEnabled,
  showFdeInExport,
  onTitleChange,
  onVisualStyleChange,
  onToggleFdeLens,
  onToggleFdeInExport,
  onGoDashboard,
  onOpenCommandPalette,
  onNewDiagram,
  onImportClick,
  onExportJson,
  onExportSvg,
  onExportPng,
  onEnterPresentation,
  onOpenHelp,
  onToggleLeftDrawer,
  onToggleRightDrawer,
}) => {
  const [exportOpen, setExportOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [exportOpen]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="btn btn-ghost btn-icon drawer-toggle-btn"
          onClick={onToggleLeftDrawer}
          aria-label="Toggle component library"
          title="Component library"
        >
          <PanelLeft size={17} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn btn-sm btn-ghost topbar-home-btn"
          onClick={onGoDashboard}
          title="Back to Workspace Dashboard & Templates"
          aria-label="Back to Workspace Dashboard"
        >
          <Home size={15} aria-hidden="true" />
          <span className="topbar-home-label">Templates</span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <input
          type="text"
          className="project-title-input"
          value={title}
          title={title}
          onChange={(e) => onTitleChange(e.target.value)}
          aria-label="Diagram title"
          placeholder="Untitled Architecture"
          maxLength={80}
        />

        <span
          className={`save-badge ${saveStatus}`}
          role="status"
          aria-live="polite"
          title={saveError ?? undefined}
        >
          {saveStatus === 'saved' && <CheckCircle2 size={12} aria-hidden="true" />}
          {saveStatus === 'saving' && <Loader2 size={12} aria-hidden="true" />}
          {saveStatus === 'error' && <AlertCircle size={12} aria-hidden="true" />}
          <span>
            {saveStatus === 'saved'
              ? 'Saved locally'
              : saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'unsaved'
                  ? 'Unsaved'
                  : 'Storage error'}
          </span>
        </span>
      </div>

      <div className="topbar-center">
        <div
          className="segmented topbar-style-control"
          role="group"
          aria-label="Diagram visual style"
        >
          {(['technical', 'isometric', 'sketch'] as VisualStyle[]).map((style) => (
            <button
              key={style}
              type="button"
              className={`segmented-btn ${visualStyle === style ? 'active' : ''}`}
              onClick={() => onVisualStyleChange(style)}
              aria-pressed={visualStyle === style}
            >
              {style === 'technical'
                ? 'Technical'
                : style === 'isometric'
                  ? 'Isometric 2.5D'
                  : 'Sketch'}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`btn btn-sm ${fdeLensEnabled ? 'btn-active' : ''}`}
          onClick={onToggleFdeLens}
          aria-pressed={fdeLensEnabled}
          title="Toggle Forward Deployed Engineer project layers (L)"
        >
          <Layers size={14} aria-hidden="true" />
          <span>FDE Lens</span>
        </button>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onOpenCommandPalette}
          title="Command Palette (Ctrl+K)"
          aria-label="Open command palette"
        >
          <Command size={13} aria-hidden="true" />
          <span>Ctrl+K</span>
        </button>

        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onNewDiagram}
          title="Create a new blank diagram"
        >
          <FilePlus2 size={14} aria-hidden="true" />
          <span>New</span>
        </button>

        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onImportClick}
          title="Import editable JSON project file"
        >
          <Upload size={14} aria-hidden="true" />
          <span>Import</span>
        </button>

        <div className="dropdown-wrap" ref={exportMenuRef}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setExportOpen((prev) => !prev)}
            aria-expanded={exportOpen}
            aria-haspopup="menu"
          >
            <Download size={14} aria-hidden="true" />
            <span>Export</span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>

          {exportOpen && (
            <div className="dropdown-menu" role="menu" aria-label="Export options">
              <div className="dropdown-section-label">Editable Project File</div>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  onExportJson();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <FolderOpen size={14} aria-hidden="true" />
                  Portable Project (.sdc.json)
                </span>
                <span className="dropdown-item-meta">v1.0.0</span>
              </button>

              <div className="dropdown-sep" />
              <div className="dropdown-section-label">Image Exports (Content Bounds)</div>

              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  onExportSvg('dark');
                }}
              >
                <span>SVG Vector (Dark canvas)</span>
                <span className="dropdown-item-meta">.svg</span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  onExportSvg('transparent');
                }}
              >
                <span>SVG Vector (Transparent)</span>
                <span className="dropdown-item-meta">.svg</span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  onExportPng('dark');
                }}
              >
                <span>PNG 2x Crisp (Dark canvas)</span>
                <span className="dropdown-item-meta">.png</span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  onExportPng('transparent');
                }}
              >
                <span>PNG 2x Crisp (Transparent)</span>
                <span className="dropdown-item-meta">.png</span>
              </button>

              <div className="dropdown-sep" />
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 9px',
                  fontSize: '11.5px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={showFdeInExport}
                  onChange={onToggleFdeInExport}
                />
                <span>Include FDE layer tags in image export</span>
              </label>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={onEnterPresentation}
          title="Enter presentation mode (P)"
        >
          <Play size={13} aria-hidden="true" />
          <span>Present</span>
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={onOpenHelp}
          aria-label="Help and keyboard shortcuts"
          title="Help & shortcuts"
        >
          <HelpCircle size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-icon drawer-toggle-btn"
          onClick={onToggleRightDrawer}
          aria-label="Toggle details inspector"
          title="Details inspector"
        >
          <PanelRight size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
