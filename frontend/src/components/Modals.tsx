import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="help-modal-title" className="modal-title">
            Keyboard Shortcuts &amp; Quick Guide
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close help dialog"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)' }}>
          Drag components, web icons, or images directly onto the canvas—including images dragged
          from another browser tab or your desktop. Right-click anywhere for quick actions.
        </p>

        <div className="shortcut-grid">
          <span>Command Palette</span>
          <span className="kbd">Ctrl + K</span>
          <span>Select tool / Pan tool</span>
          <span className="kbd">V / H</span>
          <span>Temporary pan while dragging</span>
          <span className="kbd">Space + Drag</span>
          <span>Select all nodes &amp; edges</span>
          <span className="kbd">Ctrl + A</span>
          <span>Copy / Paste (nodes, images, URLs)</span>
          <span className="kbd">Ctrl + C / Ctrl + V</span>
          <span>Duplicate selected node</span>
          <span className="kbd">Ctrl + D</span>
          <span>Delete selected node or edge</span>
          <span className="kbd">Delete / Backspace</span>
          <span>Undo / Redo</span>
          <span className="kbd">Ctrl + Z / Ctrl + Y</span>
          <span>Zoom in / out</span>
          <span className="kbd">+ / -</span>
          <span>Fit diagram / Reset 100%</span>
          <span className="kbd">F / 0</span>
          <span>Toggle FDE Lens / Present</span>
          <span className="kbd">L / P</span>
          <span>Exit Presentation / Close dialog</span>
          <span className="kbd">Esc</span>
        </div>

        <p style={{ margin: '12px 0 0', fontSize: '11.5px', color: 'var(--text-muted)' }}>
          Local-first workspace: Your saved diagrams stay in browser storage. Searching Web Icons
          queries the public Iconify icon directory on demand.
        </p>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="confirm-modal-title" className="modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onCancel}
            aria-label="Cancel"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{message}</p>
        <div className="modal-footer">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
