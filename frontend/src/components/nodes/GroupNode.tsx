import React from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Lock } from 'lucide-react';
import type { GroupNodeData } from '../../types/diagram';

interface GroupNodeProps extends NodeProps {
  data: GroupNodeData;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(56, 189, 248, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const GroupNode: React.FC<GroupNodeProps> = ({ data, selected }) => {
  const accent = data.accent || '#38BDF8';
  const fillOpacity = data.fillOpacity ?? 0.05;

  return (
    <div
      className={`group-zone-node ${selected ? 'selected' : ''}`}
      style={{
        borderColor: selected ? '#38bdf8' : hexToRgba(accent, 0.45),
        borderStyle: data.borderStyle || 'dashed',
        backgroundColor: hexToRgba(accent, fillOpacity),
      }}
      role="region"
      aria-label={`Zone: ${data.label}`}
    >
      <NodeResizer
        isVisible={Boolean(selected && !data.locked)}
        minWidth={200}
        minHeight={130}
        lineStyle={{ borderColor: '#38bdf8', borderWidth: 1.5 }}
        handleStyle={{
          width: 9,
          height: 9,
          borderRadius: 3,
          backgroundColor: '#38bdf8',
          border: '1.5px solid #0b1120',
        }}
      />

      <div className="group-zone-header">
        <span
          className="group-zone-dot"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
        <span className="group-zone-title" style={{ color: accent }}>
          {data.label || 'Architecture Zone'}
        </span>
        {data.subtitle ? (
          <span className="group-zone-subtitle">{data.subtitle}</span>
        ) : null}
        {data.locked && (
          <Lock
            size={11}
            style={{ color: 'var(--text-muted)', marginLeft: 'auto' }}
            aria-label="Locked"
          />
        )}
      </div>
    </div>
  );
};
