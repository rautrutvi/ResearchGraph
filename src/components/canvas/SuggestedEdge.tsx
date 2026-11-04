import { memo } from 'react';
import {
  EdgeProps,
  getBezierPath,
  BaseEdge
} from '@xyflow/react';
import { Check, X, Sparkles } from 'lucide-react';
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

  const edgeLabel = label || (data?.label as string) || (isSuggested ? 'AI Suggested Link' : '');

  return (
    <g className="react-flow__edge-group">
      {/* Light glow aura behind dotted edge for instant visibility */}
      {isSuggested && (
        <path
          d={edgePath}
          fill="none"
          stroke="#0284c7"
          strokeWidth={8}
          strokeOpacity={0.18}
          style={{ filter: 'blur(3px)' }}
        />
      )}

      {/* Main Edge Path */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isSuggested ? '#0284c7' : '#94a3b8',
          strokeWidth: isSuggested ? 3.5 : 2,
          strokeDasharray: isSuggested ? '8 6' : undefined,
          strokeLinecap: 'round',
          cursor: 'pointer',
        }}
      />

      {/* Interactive Label & Accept/Reject Buttons */}
      <g
        transform={`translate(${labelX}, ${labelY})`}
        style={{ pointerEvents: 'all' }}
        className="nodrag nopan"
      >
        <foreignObject
          width={300}
          height={86}
          x={-150}
          y={-40}
          style={{ overflow: 'visible', pointerEvents: 'all' }}
        >
          <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-auto select-none">
            {/* Label Chip */}
            {edgeLabel && (
              <div
                className={`px-3 py-1 rounded-full text-xs font-bold shadow-md border flex items-center gap-1.5 ${
                  isSuggested
                    ? 'bg-white text-sky-800 border-sky-400 ring-2 ring-sky-100'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {isSuggested && <Sparkles className="w-3.5 h-3.5 text-sky-600 animate-spin" />}
                <span>{edgeLabel}</span>
              </div>
            )}

            {/* Accept / Reject Buttons for AI Proposals */}
            {isSuggested && (
              <div className="flex items-center gap-2 bg-white border border-sky-200 p-1.5 rounded-full shadow-lg ring-2 ring-sky-50">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    acceptSuggestedEdge(id);
                  }}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all text-xs font-bold active:scale-95 cursor-pointer"
                  title="Approve AI suggested connection"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Accept</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    rejectSuggestedEdge(id);
                  }}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 transition-all text-xs font-semibold active:scale-95 cursor-pointer shadow-sm"
                  title="Reject AI suggestion"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            )}
          </div>
        </foreignObject>
      </g>
    </g>
  );
});

SuggestedEdge.displayName = 'SuggestedEdge';
