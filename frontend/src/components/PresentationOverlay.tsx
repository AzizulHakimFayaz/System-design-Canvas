import React from 'react';
import { Layers, Maximize2, X } from 'lucide-react';

interface PresentationOverlayProps {
  title: string;
  fdeLensEnabled: boolean;
  onToggleFdeLens: () => void;
  onFitView: () => void;
  onExit: () => void;
}

export const PresentationOverlay: React.FC<PresentationOverlayProps> = ({
  title,
  fdeLensEnabled,
  onToggleFdeLens,
  onFitView,
  onExit,
}) => {
  return (
    <>
      <div className="presentation-title-pill" aria-label="Diagram title">
        {title || 'Untitled Architecture'}
      </div>
      <div className="presentation-overlay" role="toolbar" aria-label="Presentation controls">
        <button
          type="button"
          className={`btn btn-sm ${fdeLensEnabled ? 'btn-active' : 'btn-ghost'}`}
          onClick={onToggleFdeLens}
          aria-pressed={fdeLensEnabled}
          title="Toggle FDE Project Layers overlay"
        >
          <Layers size={14} aria-hidden="true" />
          <span>FDE Lens</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onFitView}
          title="Fit diagram to screen (F)"
        >
          <Maximize2 size={14} aria-hidden="true" />
          <span>Fit</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={onExit}
          title="Exit presentation mode (Esc)"
        >
          <X size={14} aria-hidden="true" />
          <span>Exit Presentation</span>
        </button>
      </div>
    </>
  );
};
