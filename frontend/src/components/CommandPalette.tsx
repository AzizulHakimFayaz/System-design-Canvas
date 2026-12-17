import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BoxSelect,
  Download,
  FilePlus2,
  Grid,
  Home,
  Layers,
  LayoutDashboard,
  Maximize2,
  Play,
  Search,
  Sparkles,
  StickyNote,
  Wand2,
} from 'lucide-react';
import { CATALOG_ITEMS } from '../data/catalog';
import type { CatalogItem, VisualStyle } from '../types/diagram';

export interface CommandItem {
  id: string;
  group: 'Actions' | 'Layout & View' | 'Add Component' | 'Export';
  label: string;
  hint?: string;
  keywords?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onGoDashboard: () => void;
  onNewBlank: () => void;
  onAddComponent: (item: CatalogItem) => void;
  onAddNote: () => void;
  onAddGroup: () => void;
  onAutoLayout: (dir: 'LR' | 'TB') => void;
  onFitView: () => void;
  onToggleGrid: () => void;
  onToggleMinimap: () => void;
  onToggleFdeLens: () => void;
  onSetVisualStyle: (style: VisualStyle) => void;
  onEnterPresentation: () => void;
  onExportJson: () => void;
  onExportPng: () => void;
  onExportSvg: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onGoDashboard,
  onNewBlank,
  onAddComponent,
  onAddNote,
  onAddGroup,
  onAutoLayout,
  onFitView,
  onToggleGrid,
  onToggleMinimap,
  onToggleFdeLens,
  onSetVisualStyle,
  onEnterPresentation,
  onExportJson,
  onExportPng,
  onExportSvg,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      {
        id: 'go-dashboard',
        group: 'Actions',
        label: 'Open Templates & Workspace Dashboard',
        hint: 'Home',
        keywords: 'dashboard templates home projects',
        icon: <Home size={14} />,
        run: onGoDashboard,
      },
      {
        id: 'new-blank',
        group: 'Actions',
        label: 'Create New Blank Diagram',
        keywords: 'new blank empty',
        icon: <FilePlus2 size={14} />,
        run: onNewBlank,
      },
      {
        id: 'add-zone',
        group: 'Actions',
        label: 'Add Architecture Zone / VPC Frame',
        keywords: 'group zone vpc boundary frame subnet',
        icon: <BoxSelect size={14} />,
        run: onAddGroup,
      },
      {
        id: 'add-note',
        group: 'Actions',
        label: 'Add Movable Design Note',
        keywords: 'note callout sticky comment',
        icon: <StickyNote size={14} />,
        run: onAddNote,
      },
      {
        id: 'auto-layout-lr',
        group: 'Layout & View',
        label: 'Auto-Layout Diagram (Left → Right)',
        hint: 'Topological',
        keywords: 'layout arrange organize horizontal dagre',
        icon: <Wand2 size={14} />,
        run: () => onAutoLayout('LR'),
      },
      {
        id: 'auto-layout-tb',
        group: 'Layout & View',
        label: 'Auto-Layout Diagram (Top → Bottom)',
        hint: 'Topological',
        keywords: 'layout arrange organize vertical',
        icon: <Wand2 size={14} />,
        run: () => onAutoLayout('TB'),
      },
      {
        id: 'fit-view',
        group: 'Layout & View',
        label: 'Fit Diagram to Screen',
        hint: 'F',
        keywords: 'zoom fit center',
        icon: <Maximize2 size={14} />,
        run: onFitView,
      },
      {
        id: 'toggle-fde',
        group: 'Layout & View',
        label: 'Toggle 7-Layer FDE Teaching Lens',
        hint: 'L',
        keywords: 'fde layer lens teaching',
        icon: <Layers size={14} />,
        run: onToggleFdeLens,
      },
      {
        id: 'toggle-grid',
        group: 'Layout & View',
        label: 'Toggle Canvas Dot Grid',
        keywords: 'grid background dots',
        icon: <Grid size={14} />,
        run: onToggleGrid,
      },
      {
        id: 'toggle-minimap',
        group: 'Layout & View',
        label: 'Toggle Minimap Overview',
        keywords: 'minimap map overview',
        icon: <LayoutDashboard size={14} />,
        run: onToggleMinimap,
      },
      {
        id: 'style-tech',
        group: 'Layout & View',
        label: 'Visual Style: Technical Dark',
        keywords: 'style theme technical dark',
        icon: <Sparkles size={14} />,
        run: () => onSetVisualStyle('technical'),
      },
      {
        id: 'style-iso',
        group: 'Layout & View',
        label: 'Visual Style: Isometric 2.5D',
        keywords: 'style theme isometric 2.5d 3d',
        icon: <Sparkles size={14} />,
        run: () => onSetVisualStyle('isometric'),
      },
      {
        id: 'style-sketch',
        group: 'Layout & View',
        label: 'Visual Style: Sketch / Hand-drawn',
        keywords: 'style theme sketch hand drawn whiteboard',
        icon: <Sparkles size={14} />,
        run: () => onSetVisualStyle('sketch'),
      },
      {
        id: 'present',
        group: 'Layout & View',
        label: 'Enter Full-Screen Presentation Mode',
        hint: 'P',
        keywords: 'present demo fullscreen record',
        icon: <Play size={14} />,
        run: onEnterPresentation,
      },
      {
        id: 'export-png',
        group: 'Export',
        label: 'Export High-DPI PNG (2x Dark)',
        keywords: 'export png image download',
        icon: <Download size={14} />,
        run: onExportPng,
      },
      {
        id: 'export-svg',
        group: 'Export',
        label: 'Export Crisp Vector SVG',
        keywords: 'export svg vector download',
        icon: <Download size={14} />,
        run: onExportSvg,
      },
      {
        id: 'export-json',
        group: 'Export',
        label: 'Export Portable Project (.sdc.json)',
        keywords: 'export json save backup',
        icon: <Download size={14} />,
        run: onExportJson,
      },
    ];

    const catalogCommands: CommandItem[] = CATALOG_ITEMS.map((item) => ({
      id: `add-${item.type}`,
      group: 'Add Component',
      label: `Add ${item.name}`,
      hint: item.defaultTechnology,
      keywords: `${item.name} ${item.type} ${item.defaultTechnology} ${(item.keywords ?? []).join(' ')}`,
      icon: <Sparkles size={13} />,
      run: () => onAddComponent(item),
    }));

    return [...base, ...catalogCommands];
  }, [
    onGoDashboard,
    onNewBlank,
    onAddComponent,
    onAddNote,
    onAddGroup,
    onAutoLayout,
    onFitView,
    onToggleGrid,
    onToggleMinimap,
    onToggleFdeLens,
    onSetVisualStyle,
    onEnterPresentation,
    onExportJson,
    onExportPng,
    onExportSvg,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 18);
    return commands
      .filter((c) => `${c.label} ${c.group} ${c.keywords ?? ''}`.toLowerCase().includes(q))
      .slice(0, 20);
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-modal">
        <div className="cmd-input-row">
          <Search size={16} className="cmd-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search components (e.g. 'layout', 'redis', 'zone', 'png')..."
          />
          <span className="kbd">Esc</span>
        </div>

        <div className="cmd-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No commands matching "{query}".</div>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`cmd-item ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  cmd.run();
                  onClose();
                }}
              >
                <span className="cmd-item-left">
                  <span className="cmd-item-icon">{cmd.icon}</span>
                  <span>{cmd.label}</span>
                </span>
                <span className="cmd-item-right">
                  {cmd.hint ? <span className="cmd-item-hint">{cmd.hint}</span> : null}
                  <span className="cmd-item-group">{cmd.group}</span>
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
