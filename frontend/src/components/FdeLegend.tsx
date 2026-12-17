import React from 'react';
import { FDE_LAYERS } from '../data/fdeLayers';

interface FdeLegendProps {
  visible: boolean;
}

export const FdeLegend: React.FC<FdeLegendProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <aside className="fde-legend" aria-label="FDE Project Layers legend">
      <div className="fde-legend-title">
        <span>FDE Project Layers</span>
      </div>
      <div className="fde-legend-list">
        {FDE_LAYERS.map((layer) => (
          <div key={layer.id} className="fde-legend-item">
            <span
              className="fde-legend-swatch"
              style={{ backgroundColor: layer.color }}
              aria-hidden="true"
            />
            <span>
              <strong style={{ color: layer.color }}>L{layer.order}</strong> {layer.shortName} —{' '}
              <span style={{ color: 'var(--text-muted)' }}>{layer.fdeFocus}</span>
            </span>
          </div>
        ))}
      </div>
    </aside>
  );
};
