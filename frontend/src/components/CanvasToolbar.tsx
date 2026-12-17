import React, { useEffect, useRef, useState } from 'react';
import {
  BoxSelect,
  Copy,
  CopyPlus,
  Grid,
  Hand,
  Map,
  Maximize2,
  MousePointer2,
  Palette,
  Redo2,
  RotateCcw,
  StickyNote,
  Undo2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BackgroundPattern, CanvasTheme } from '../types/diagram';

interface CanvasToolbarProps {
  interactionMode: 'select' | 'pan';
  zoomPercent: number;
  canUndo: boolean;
  canRedo: boolean;
  hasSelection: boolean;
  showMinimap: boolean;
  canvasTheme: CanvasTheme;
  backgroundPattern: BackgroundPattern;
  onSetMode: (mode: 'select' | 'pan') => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onResetView: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopySelected: () => void;
  onDuplicateSelected: () => void;
  onAddNote: () => void;
  onAddGroup: () => void;
  onAutoLayout: () => void;
  onToggleMinimap: () => void;
  onCanvasThemeChange: (theme: CanvasTheme) => void;
  onBackgroundPatternChange: (pattern: BackgroundPattern) => void;
}

export const CanvasToolbar: React.FC<CanvasToolbarProps> = ({
  interactionMode,
  zoomPercent,
  canUndo,
  canRedo,
  hasSelection,
  showMinimap,
  canvasTheme,
  backgroundPattern,
  onSetMode,
  onZoomIn,
  onZoomOut,
  onFitView,
  onResetView,
  onUndo,
  onRedo,
  onCopySelected,
  onDuplicateSelected,
  onAddNote,
  onAddGroup,
  onAutoLayout,
  onToggleMinimap,
  onCanvasThemeChange,
  onBackgroundPatternChange,
}) => {
  const [themeOpen, setThemeOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!themeOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemeOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [themeOpen]);

  return (
    <div className="canvas-toolbar" role="toolbar" aria-label="Canvas controls">
      <button
        type="button"
        className={`btn btn-icon btn-sm ${interactionMode === 'select' ? 'btn-active' : 'btn-ghost'}`}
        onClick={() => onSetMode('select')}
        aria-label="Select tool (V)"
        aria-pressed={interactionMode === 'select'}
        title="Select tool (V)"
      >
        <MousePointer2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`btn btn-icon btn-sm ${interactionMode === 'pan' ? 'btn-active' : 'btn-ghost'}`}
        onClick={() => onSetMode('pan')}
        aria-label="Pan hand tool (H)"
        aria-pressed={interactionMode === 'pan'}
        title="Pan hand tool (H or hold Space)"
      >
        <Hand size={15} aria-hidden="true" />
      </button>

      <span className="topbar-divider" aria-hidden="true" />

      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Undo (Ctrl+Z)"
        title="Undo (Ctrl+Z)"
      >
        <Undo2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onRedo}
        disabled={!canRedo}
        aria-label="Redo (Ctrl+Y)"
        title="Redo (Ctrl+Y)"
      >
        <Redo2 size={15} aria-hidden="true" />
      </button>

      <span className="topbar-divider" aria-hidden="true" />

      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onCopySelected}
        disabled={!hasSelection}
        aria-label="Copy selected nodes & lines (Ctrl+C)"
        title="Copy selected nodes & lines (Ctrl+C)"
      >
        <Copy size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onDuplicateSelected}
        disabled={!hasSelection}
        aria-label="Duplicate selected nodes & lines (Ctrl+D)"
        title="Duplicate selected nodes & lines (Ctrl+D)"
      >
        <CopyPlus size={15} aria-hidden="true" />
      </button>

      <span className="topbar-divider" aria-hidden="true" />

      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onZoomOut}
        aria-label="Zoom out (-)"
        title="Zoom out (-)"
      >
        <ZoomOut size={15} aria-hidden="true" />
      </button>
      <span className="zoom-readout" aria-label={`Current zoom ${zoomPercent} percent`}>
        {zoomPercent}%
      </span>
      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onZoomIn}
        aria-label="Zoom in (+)"
        title="Zoom in (+)"
      >
        <ZoomIn size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onFitView}
        aria-label="Fit diagram to view (F)"
        title="Fit diagram to view (F)"
      >
        <Maximize2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn-icon btn-sm btn-ghost"
        onClick={onResetView}
        aria-label="Reset zoom to 100% (0)"
        title="Reset view to 100% (0)"
      >
        <RotateCcw size={14} aria-hidden="true" />
      </button>

      <span className="topbar-divider" aria-hidden="true" />

      <button
        type="button"
        className="btn btn-sm btn-ghost"
        onClick={onAddGroup}
        title="Add Architecture Zone / VPC boundary"
      >
        <BoxSelect size={14} aria-hidden="true" />
        <span>Zone</span>
      </button>
      <button
        type="button"
        className="btn btn-sm btn-ghost"
        onClick={onAddNote}
        title="Add a movable note or callout"
      >
        <StickyNote size={14} aria-hidden="true" />
        <span>Note</span>
      </button>
      <button
        type="button"
        className="btn btn-sm btn-ghost"
        onClick={onAutoLayout}
        title="Auto-arrange diagram nodes cleanly"
      >
        <Wand2 size={14} aria-hidden="true" />
        <span>Auto-Layout</span>
      </button>
      <div className="toolbar-popover-wrap" ref={popoverRef}>
        <button
          type="button"
          className={`btn btn-sm ${themeOpen ? 'btn-active' : 'btn-ghost'}`}
          onClick={() => setThemeOpen((prev) => !prev)}
          aria-expanded={themeOpen}
          title="Canvas theme & grid background"
        >
          <Palette size={14} aria-hidden="true" />
          <span>Theme</span>
        </button>

        {themeOpen && (
          <div className="theme-popover" role="dialog" aria-label="Canvas theme and background">
            <div className="theme-popover-section">
              <span className="theme-popover-label">Canvas Theme</span>
              <div className="theme-swatch-grid">
                {(
                  [
                    { id: 'dark', label: 'Dark', bg: '#141414', dot: '#94a3b8' },
                    { id: 'blueprint', label: 'Blueprint', bg: '#0c1930', dot: '#38bdf8' },
                    { id: 'slate', label: 'Slate', bg: '#1a202c', dot: '#a78bfa' },
                    { id: 'light', label: 'Paper', bg: '#f1f5f9', dot: '#334155' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-choice-btn ${canvasTheme === t.id ? 'active' : ''}`}
                    onClick={() => onCanvasThemeChange(t.id)}
                  >
                    <span
                      className="theme-choice-swatch"
                      style={{ backgroundColor: t.bg, borderColor: t.dot }}
                    />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="theme-popover-section">
              <span className="theme-popover-label">
                <Grid size={11} aria-hidden="true" />
                <span>Grid Background</span>
              </span>
              <div className="pattern-choice-row">
                {(
                  [
                    { id: 'dots', label: 'Dots' },
                    { id: 'lines', label: 'Grid' },
                    { id: 'cross', label: 'Cross' },
                    { id: 'none', label: 'Clean' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pattern-choice-btn ${backgroundPattern === p.id ? 'active' : ''}`}
                    onClick={() => onBackgroundPatternChange(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        className={`btn btn-icon btn-sm ${showMinimap ? 'btn-active' : 'btn-ghost'}`}
        onClick={onToggleMinimap}
        aria-label="Toggle minimap"
        aria-pressed={showMinimap}
        title="Toggle minimap"
      >
        <Map size={15} aria-hidden="true" />
      </button>
    </div>
  );
};
