import React, { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { ImageOff, Lock } from 'lucide-react';
import type { ImageNodeData } from '../../types/diagram';

interface ImageNodeProps extends NodeProps {
  data: ImageNodeData;
}

export const ImageNode: React.FC<ImageNodeProps> = ({ data, selected }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`image-node ${selected ? 'selected' : ''} ${
        data.showFrame ? 'framed' : 'frameless'
      }`}
      style={{
        borderRadius: `${data.borderRadius ?? 10}px`,
        opacity: data.opacity ?? 1,
      }}
      role="group"
      aria-label={data.caption || 'Canvas image'}
    >
      <NodeResizer
        isVisible={Boolean(selected && !data.locked)}
        minWidth={96}
        minHeight={72}
        lineStyle={{ borderColor: '#38bdf8', borderWidth: 1.5 }}
        handleStyle={{
          width: 9,
          height: 9,
          borderRadius: 3,
          backgroundColor: '#38bdf8',
          border: '1.5px solid #0b1120',
        }}
      />

      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="arch-handle"
        aria-label="Connection handle left"
      />
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="arch-handle"
        aria-label="Connection handle top"
      />

      {data.locked && (
        <span className="node-lock-badge" title="Locked position">
          <Lock size={10} aria-hidden="true" />
        </span>
      )}

      <div className="image-node-media">
        {data.src && !imgError ? (
          <img
            src={data.src}
            alt={data.caption || 'Architecture media'}
            draggable={false}
            crossOrigin="anonymous"
            onError={() => setImgError(true)}
            style={{
              objectFit: data.fit || 'contain',
              borderRadius: data.showFrame
                ? `${Math.max(0, (data.borderRadius ?? 10) - 4)}px`
                : `${data.borderRadius ?? 10}px`,
            }}
          />
        ) : (
          <div className="image-node-fallback">
            <ImageOff size={24} aria-hidden="true" />
            <span>{data.src ? 'Could not load image' : 'No image URL'}</span>
          </div>
        )}
      </div>

      {data.caption ? (
        <div className="image-node-caption">{data.caption}</div>
      ) : null}

      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="arch-handle"
        aria-label="Output handle right"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="arch-handle"
        aria-label="Output handle bottom"
      />
    </div>
  );
};
