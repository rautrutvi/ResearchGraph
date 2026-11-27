import { memo } from 'react';
import {
  EdgeProps,
  getBezierPath,
  BaseEdge
} from '@xyflow/react';
import { Check, X } from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const SuggestedEdge = memo((props: EdgeProps) => {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    label
  } = props;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetPosition,
    targetX,
    targetY,
  });

  const isSuggested = Boolean(data?.suggested);
  const acceptSuggestedEdge = useWorkspaceStore((s) => s.acceptSuggestedEdge);
  const rejectSuggestedEdge = useWorkspaceStore((s) => s.rejectSuggestedEdge);

  const edgeLabel = label || (data?.label as string) || (isSuggested ? 'Suggested Link' : '');

  return (
    <g className="react-flow__edge-group">
      {/* Base Edge Path */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isSuggested ? '#2563eb' : '#94a3b8',
          strokeWidth: isSuggested ? 2.5 : 1.75,
          strokeDasharray: isSuggested ? '6 4' : undefined,
          strokeLinecap: 'round',
        }}
      />

      {/* Interactive Label & Formal Accept/Reject Pill */}
      <g
        transform={`translate(${labelX}, ${labelY})`}
        style={{ pointerEvents: 'all' }}
        className="nodrag nopan"
      >
        <foreignObject
          width={280}
          height={60}
          x={-140}
          y={-24}
          style={{ overflow: 'visible', pointerEvents: 'all' }}
        >
          <div className="flex items-center justify-center gap-1.5 pointer-events-auto select-none">
            {isSuggested ? (
              <div className="flex items-center gap-1.5 bg-white border border-blue-200 pl-2.5 pr-1 py-1 rounded-full shadow-[0_2px_8px_rgba(37,99,235,0.12)]">
                <span className="text-[11px] font-medium text-blue-900 pr-1">
                  {edgeLabel}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    acceptSuggestedEdge(id);
                  }}
                  className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold transition-colors cursor-pointer"
                  title="Accept suggestion"
                >
                  <Check className="w-3 h-3" />
                  <span>Accept</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    rejectSuggestedEdge(id);
                  }}
                  className="p-1 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Reject"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              edgeLabel && (
                <div className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-medium text-slate-600 shadow-sm">
                  {edgeLabel}
                </div>
              )
            )}
          </div>
        </foreignObject>
      </g>
    </g>
  );
});

SuggestedEdge.displayName = 'SuggestedEdge';
