import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Check, X } from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface ConnectorLine {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  suggested: boolean;
  label?: string;
}

export const ConnectorOverlay: React.FC<{ containerRef: React.RefObject<HTMLDivElement> }> = ({ containerRef }) => {
  const { edges, acceptSuggestedEdge, rejectSuggestedEdge, nodes } = useWorkspaceStore();
  const [lines, setLines] = useState<ConnectorLine[]>([]);

  const calculateLines = useCallback(() => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const scrollLeft = containerRef.current.scrollLeft;
    const scrollTop = containerRef.current.scrollTop;

    const computedLines: ConnectorLine[] = [];

    edges.forEach((edge) => {
      const fromEl = document.getElementById(`card-${edge.from}`);
      const toEl = document.getElementById(`card-${edge.to}`);

      if (fromEl && toEl) {
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        const fromX = fromRect.right - containerRect.left + scrollLeft;
        const fromY = fromRect.top + fromRect.height / 2 - containerRect.top + scrollTop;
        const toX = toRect.left - containerRect.left + scrollLeft;
        const toY = toRect.top + toRect.height / 2 - containerRect.top + scrollTop;

        computedLines.push({
          id: edge.id,
          fromX,
          fromY,
          toX,
          toY,
          suggested: edge.suggested,
          label: edge.label,
        });
      }
    });

    setLines(computedLines);
  }, [edges, nodes, containerRef]);

  useEffect(() => {
    calculateLines();
    const timer = setTimeout(calculateLines, 100);
    const timer2 = setTimeout(calculateLines, 400);

    const handleResizeOrScroll = () => {
      calculateLines();
    };

    window.addEventListener('resize', handleResizeOrScroll);
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleResizeOrScroll);
    }

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      window.removeEventListener('resize', handleResizeOrScroll);
      if (container) {
        container.removeEventListener('scroll', handleResizeOrScroll);
      }
    };
  }, [calculateLines, containerRef]);

  if (lines.length === 0) return null;

  return (
    <svg
      className="absolute inset-0 pointer-events-none z-10 overflow-visible w-full h-full"
    >
      {lines.map((line) => {
        const dx = Math.abs(line.toX - line.fromX) * 0.5;
        const pathData = `M ${line.fromX} ${line.fromY} C ${line.fromX + dx} ${line.fromY}, ${line.toX - dx} ${line.toY}, ${line.toX} ${line.toY}`;
        const midX = (line.fromX + line.toX) / 2;
        const midY = (line.fromY + line.toY) / 2;

        return (
          <g key={line.id} className="transition-all duration-120">
            <path
              d={pathData}
              fill="none"
              stroke={line.suggested ? '#F59E0B' : '#94A3B8'}
              strokeWidth={2.5}
              strokeDasharray={line.suggested ? '6 4' : undefined}
              opacity={1}
            />

            {line.suggested && (
              <foreignObject
                x={midX - 58}
                y={midY - 14}
                width={116}
                height={28}
                className="overflow-visible pointer-events-auto"
              >
                <div className="flex items-center justify-center gap-1 bg-[#1E293B] border-2 border-amber-500 px-2 py-0.5 rounded-lg text-[10px] select-none shadow-xl">
                  <span className="text-amber-300 font-mono text-[9px] mr-0.5 font-bold">
                    Suggested
                  </span>
                  <button
                    onClick={() => acceptSuggestedEdge(line.id)}
                    className="p-1 rounded bg-emerald-500 text-black hover:bg-emerald-400 transition-colors cursor-pointer"
                    title="Accept connection"
                  >
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </button>
                  <button
                    onClick={() => rejectSuggestedEdge(line.id)}
                    className="p-1 rounded bg-red-600 text-white hover:bg-red-500 transition-colors cursor-pointer"
                    title="Reject"
                  >
                    <X className="w-3 h-3" strokeWidth={3} />
                  </button>
                </div>
              </foreignObject>
            )}
          </g>
        );
      })}
    </svg>
  );
};
