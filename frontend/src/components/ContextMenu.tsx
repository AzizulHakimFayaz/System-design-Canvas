import React, { useEffect, useRef } from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpToLine,
  BoxSelect,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Lock,
  Maximize2,
  StickyNote,
  Trash2,
  Unlock,
  Wand2,
  Zap,
} from 'lucide-react';

export type ContextMenuTarget =
  | { kind: 'pane'; clientX: number; clientY: number; flowPos: { x: number; y: number } }
  | { kind: 'node'; clientX: number; clientY: number; nodeId: string; locked: boolean }
  | { kind: 'edge'; clientX: number; clientY: number; edgeId: string; animated: boolean };

interface ContextMenuProps {
  target: ContextMenuTarget | null;
  hasClipboard: boolean;
  multiSelectCount: number;
  onClose: () => void;
  onAddNoteAt: (pos: { x: number; y: number }) => void;
  onAddGroupAt: (pos: { x: number; y: number }) => void;
  onAutoLayout: (dir: 'LR' | 'TB') => void;
  onFitView: () => void;
  onSelectAll: () => void;
  onCopySelected: () => void;
  onPasteClipboard: () => void;
  onDuplicateNode: (nodeId: string) => void;
  onDuplicateEdge: (edgeId: string) => void;
  onDuplicateSelected: () => void;
  onToggleLock: (nodeId: string) => void;
  onBringToFront: (nodeId: string) => void;
  onSendToBack: (nodeId: string) => void;
  onReverseEdge: (edgeId: string) => void;
  onToggleEdgeAnimated: (edgeId: string, nextAnimated: boolean) => void;
  onDeleteSelected: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  target,
  hasClipboard,
  multiSelectCount,
  onClose,
  onAddNoteAt,
  onAddGroupAt,
  onAutoLayout,
  onFitView,
  onSelectAll,
  onCopySelected,
  onPasteClipboard,
  onDuplicateNode,
  onDuplicateEdge,
  onDuplicateSelected,
  onToggleLock,
  onBringToFront,
  onSendToBack,
  onReverseEdge,
  onToggleEdgeAnimated,
  onDeleteSelected,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!target) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [target, onClose]);

  if (!target) return null;

  const left = Math.min(target.clientX, window.innerWidth - 230);
  const top = Math.min(target.clientY, window.innerHeight - 280);

  return (
    <div
      ref={menuRef}
      className="context-menu"
      style={{ left, top }}
      role="menu"
      aria-label="Canvas context menu"
    >
      {target.kind === 'pane' && (
        <>
          {hasClipboard && (
            <>
              <button
                type="button"
                className="context-menu-item"
                role="menuitem"
                onClick={() => {
                  onPasteClipboard();
                  onClose();
                }}
              >
                <ClipboardPaste size={14} />
                <span>Paste Copied Items (Ctrl+V)</span>
              </button>
              <div className="dropdown-sep" />
            </>
          )}
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onAddGroupAt(target.flowPos);
              onClose();
            }}
          >
            <BoxSelect size={14} />
            <span>Add Zone / VPC Frame here</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onAddNoteAt(target.flowPos);
              onClose();
            }}
          >
            <StickyNote size={14} />
            <span>Add Design Note here</span>
          </button>
          <div className="dropdown-sep" />
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onAutoLayout('LR');
              onClose();
            }}
          >
            <Wand2 size={14} />
            <span>Auto-Layout (Left → Right)</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onFitView();
              onClose();
            }}
          >
            <Maximize2 size={14} />
            <span>Fit Diagram to Screen</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onSelectAll();
              onClose();
            }}
          >
            <Copy size={14} />
            <span>Select All (Ctrl+A)</span>
          </button>
        </>
      )}

      {target.kind === 'node' && (
        <>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onCopySelected();
              onClose();
            }}
          >
            <Copy size={14} />
            <span>
              {multiSelectCount > 1
                ? `Copy ${multiSelectCount} Items & Lines (Ctrl+C)`
                : 'Copy (Ctrl+C)'}
            </span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              if (multiSelectCount > 1) {
                onDuplicateSelected();
              } else {
                onDuplicateNode(target.nodeId);
              }
              onClose();
            }}
          >
            <CopyPlus size={14} />
            <span>
              {multiSelectCount > 1
                ? `Duplicate Selection & Lines (Ctrl+D)`
                : 'Duplicate (Ctrl+D)'}
            </span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onToggleLock(target.nodeId);
              onClose();
            }}
          >
            {target.locked ? <Unlock size={14} /> : <Lock size={14} />}
            <span>{target.locked ? 'Unlock Position' : 'Lock Position'}</span>
          </button>
          <div className="dropdown-sep" />
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onBringToFront(target.nodeId);
              onClose();
            }}
          >
            <ArrowUpToLine size={14} />
            <span>Bring to Front</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onSendToBack(target.nodeId);
              onClose();
            }}
          >
            <ArrowDownToLine size={14} />
            <span>Send to Back</span>
          </button>
          <div className="dropdown-sep" />
          <button
            type="button"
            className="context-menu-item danger"
            role="menuitem"
            onClick={() => {
              onDeleteSelected();
              onClose();
            }}
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </>
      )}

      {target.kind === 'edge' && (
        <>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onDuplicateEdge(target.edgeId);
              onClose();
            }}
          >
            <CopyPlus size={14} />
            <span>Duplicate Connection (Ctrl+D)</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onReverseEdge(target.edgeId);
              onClose();
            }}
          >
            <ArrowLeftRight size={14} />
            <span>Reverse Flow Direction</span>
          </button>
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onToggleEdgeAnimated(target.edgeId, !target.animated);
              onClose();
            }}
          >
            <Zap size={14} />
            <span>{target.animated ? 'Pause Packet Animation' : 'Animate Data Packets'}</span>
          </button>
          <div className="dropdown-sep" />
          <button
            type="button"
            className="context-menu-item danger"
            role="menuitem"
            onClick={() => {
              onDeleteSelected();
              onClose();
            }}
          >
            <Trash2 size={14} />
            <span>Delete Connection</span>
          </button>
        </>
      )}
    </div>
  );
};
