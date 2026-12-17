import React, { useEffect, useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Lock } from 'lucide-react';
import { CATEGORY_MAP } from '../../data/catalog';
import { FDE_LAYER_MAP } from '../../data/fdeLayers';
import type { ComponentNodeData } from '../../types/diagram';
import { ComponentGlyph } from '../ComponentGlyph';

interface ComponentNodeProps extends NodeProps {
  data: ComponentNodeData & { _showFdeLens?: boolean };
}

export const ComponentNode: React.FC<ComponentNodeProps> = ({ data, selected }) => {
  const [customIconFailed, setCustomIconFailed] = useState(false);

  useEffect(() => {
    setCustomIconFailed(false);
  }, [data.customIconUrl]);

  const effectiveCategory = data.categoryOverride || data.category;
  const categoryMeta = CATEGORY_MAP[effectiveCategory];
  const accent = data.accentOverride || categoryMeta?.accent || '#38BDF8';
  const fdeMeta = data.fdeLayer ? FDE_LAYER_MAP[data.fdeLayer] : undefined;
  const showFde = Boolean(data._showFdeLens && fdeMeta);
  const inlineTechTypes = new Set(['user', 'shared-store', 'cpu-meter']);
  const inlineTitleTypes = new Set(['cpu-meter']);
  const hasCustomIcon = Boolean(data.customIconUrl && !customIconFailed);
  const showTitleBelow = hasCustomIcon || !inlineTitleTypes.has(data.catalogType);
  const showTechBelow = Boolean(
    data.technology && (hasCustomIcon || !inlineTechTypes.has(data.catalogType)),
  );

  return (
    <div
      className={`arch-node ${selected ? 'selected' : ''} ${
        data.isOptionalFuture ? 'optional-future' : ''
      }`}
      style={
        showFde && fdeMeta
          ? {
              boxShadow: `0 0 0 1px ${fdeMeta.color}44, 0 0 22px ${fdeMeta.color}18`,
              backgroundColor: `${fdeMeta.color}0a`,
            }
          : undefined
      }
      role="group"
      aria-label={`${data.label}${data.technology ? `, ${data.technology}` : ''}`}
      title={data.responsibility || undefined}
    >
      {data.locked && (
        <span className="node-lock-badge" title="Locked position">
          <Lock size={10} aria-hidden="true" />
        </span>
      )}

      {/* Omnidirectional handles (ConnectionMode.Loose allows any handle to be source or target) */}
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="arch-handle"
        style={{ top: 65 }}
        aria-label={`Connection handle left for ${data.label}`}
      />
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="arch-handle"
        aria-label={`Connection handle top for ${data.label}`}
      />

      {/* Frameless custom architectural illustration or web icon/image */}
      <div className="arch-glyph-stage">
        {hasCustomIcon && data.customIconUrl ? (
          <div
            className="arch-custom-icon-frame"
            style={{ borderColor: `${accent}55`, boxShadow: `0 8px 24px ${accent}1a` }}
          >
            <img
              src={data.customIconUrl}
              alt={data.label}
              draggable={false}
              onError={() => setCustomIconFailed(true)}
            />
          </div>
        ) : (
          <ComponentGlyph
            catalogType={data.catalogType}
            accent={accent}
            isOptionalFuture={Boolean(data.isOptionalFuture)}
            size="node"
            label={data.label}
            technology={data.technology}
          />
        )}
      </div>

      {/* Clean serif label & compact metadata directly underneath */}
      {(showTitleBelow || showTechBelow || data.isOptionalFuture || (showFde && fdeMeta)) && (
        <div className="arch-node-caption">
          {showTitleBelow ? (
            <div className="arch-node-title">{data.label || 'Component'}</div>
          ) : null}

          {(showTechBelow || data.isOptionalFuture) && (
            <div className="arch-node-tech-row">
              {showTechBelow ? <span className="arch-node-tech">{data.technology}</span> : null}
              {data.isOptionalFuture ? (
                <span className="arch-node-optional-badge">
                  {data.optionalBadge || 'Later if justified'}
                </span>
              ) : null}
            </div>
          )}

          {showFde && fdeMeta ? (
            <div
              className="arch-node-fde-tag"
              style={{
                backgroundColor: fdeMeta.badgeBg,
                color: fdeMeta.color,
                borderColor: `${fdeMeta.color}55`,
              }}
            >
              <span>L{fdeMeta.order}</span>
              <span>·</span>
              <span>{fdeMeta.shortName}</span>
            </div>
          ) : null}
        </div>
      )}

      {/* Output handles (Right & Bottom) */}
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="arch-handle"
        style={{ top: 65 }}
        aria-label={`Output handle right for ${data.label}`}
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="arch-handle"
        aria-label={`Output handle bottom for ${data.label}`}
      />
    </div>
  );
};
