import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  type EdgeProps,
} from '@xyflow/react';
import type { DiagramEdgeData } from '../../types/diagram';

function getStrokeDasharray(
  lineStyle: DiagramEdgeData['lineStyle'],
  isOptional?: boolean,
): string | undefined {
  if (isOptional || lineStyle === 'dashed') return '6 5';
  if (lineStyle === 'dotted') return '2 5';
  return undefined;
}

function pickEdgeColor(edgeData: DiagramEdgeData, selected?: boolean): string {
  if (selected) return '#38bdf8';
  if (edgeData.isOptionalFuture) return '#52525b';
  if (edgeData.lineStyle === 'dashed') return '#52525b';
  if (edgeData.lineStyle === 'dotted') return '#45b5aa';
  return '#d99b26';
}

function pickPacketColor(edgeData: DiagramEdgeData): string {
  if (edgeData.isOptionalFuture) return '#a78bfa';
  if (edgeData.lineStyle === 'dotted') return '#38bdf8';
  if (edgeData.lineStyle === 'dashed') return '#2dd4bf';
  return '#2dd4bf';
}

export const ArchitectureEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
  markerStart,
}) => {
  const edgeData = (data ?? {
    label: '',
    payload: '',
    direction: 'forward',
    lineStyle: 'solid',
    routing: 'bezier',
  }) as DiagramEdgeData;

  const routing = edgeData.routing ?? 'bezier';
  const [edgePath, labelX, labelY] =
    routing === 'smoothstep'
      ? getSmoothStepPath({
          sourceX,
          sourceY,
          sourcePosition,
          targetX,
          targetY,
          targetPosition,
          borderRadius: 16,
        })
      : getBezierPath({
          sourceX,
          sourceY,
          sourcePosition,
          targetX,
          targetY,
          targetPosition,
          curvature: 0.35,
        });

  const strokeColor = pickEdgeColor(edgeData, selected);
  const packetColor = pickPacketColor(edgeData);
  const dash = getStrokeDasharray(edgeData.lineStyle, edgeData.isOptionalFuture);
  const isBidirectional = edgeData.direction === 'bidirectional';
  const duration = edgeData.isOptionalFuture ? '4.4s' : edgeData.lineStyle === 'dotted' ? '3.4s' : '2.8s';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        markerStart={markerStart}
        interactionWidth={22}
        style={{
          stroke: strokeColor,
          strokeWidth: selected ? 2.4 : 1.85,
          strokeDasharray: dash,
          strokeOpacity: selected ? 1 : 0.9,
        }}
      />

      {/* Crisp colored data-packet dots riding directly along the SVG path */}
      {edgeData.direction !== 'none' && edgeData.animated !== false && (
        <g className="edge-packet-group" style={{ pointerEvents: 'none' }}>
          {/* Primary forward-moving dot */}
          <g>
            <circle r={5.5} fill={packetColor} fillOpacity={0.2} />
            <circle r={3.6} fill={packetColor} />
            <animateMotion
              dur={duration}
              repeatCount="indefinite"
              path={edgePath}
              calcMode="linear"
            />
          </g>

          {/* Secondary staggered dot (warm amber / sky contrast like reference diagram) */}
          {!edgeData.isOptionalFuture && (
            <g>
              <circle r={5} fill={isBidirectional ? '#f59e0b' : '#38bdf8'} fillOpacity={0.18} />
              <circle r={3.2} fill={isBidirectional ? '#f59e0b' : '#38bdf8'} />
              <animateMotion
                dur={duration}
                begin={isBidirectional ? '0s' : `-${parseFloat(duration) / 2}s`}
                repeatCount="indefinite"
                path={edgePath}
                keyPoints={isBidirectional ? '1;0' : '0;1'}
                keyTimes="0;1"
                calcMode="linear"
              />
            </g>
          )}
        </g>
      )}

      {edgeData.label ? (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
              zIndex: selected ? 20 : 10,
            }}
            className="nodrag nopan"
          >
            <div
              className={`edge-label-pill ${selected ? 'selected' : ''} ${
                edgeData.isOptionalFuture ? 'optional' : ''
              }`}
              title={edgeData.payload ? `${edgeData.label} — ${edgeData.payload}` : edgeData.label}
            >
              {edgeData.label}
            </div>
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
};
