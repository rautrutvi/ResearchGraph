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

        // Right side of source card -> Left side of target card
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
      className="absolute inset-0 pointer-events-none z-10 overflow-visible"
      style={{ width: '100%', height: '100%', minWidth: '1400px' }}
    >
      {lines.map((line) => {
        const dx = Math.abs(line.toX - line.fromX) * 0.5;
        const pathData = `M ${line.fromX} ${line.fromY} C ${line.fromX + dx} ${line.fromY}, ${line.toX - dx} ${line.toY}, ${line.toX} ${line.toY}`;
        const midX = (line.fromX + line.toX) / 2;
        const midY = (line.fromY + line.toY) / 2;

        return (
          <g key={line.id} className="transition-all duration-120">
            {/* Edge line */}
            <path
              d={pathData}
              fill="none"
              stroke={line.suggested ? '#F2A93B' : '#3E465A'}
              strokeWidth={1.5}
              strokeDasharray={line.suggested ? '4 4' : undefined}
              opacity={line.suggested ? 0.9 : 0.75}
            />

            {/* If suggested link: render small Accept / Reject interactive badge */}
            {line.suggested && (
              <foreignObject
                x={midX - 58}
                y={midY - 14}
                width={116}
                height={28}
                className="overflow-visible pointer-events-auto"
              >
                <div className="flex items-center justify-center gap-1 bg-surface-2 border border-accent-amber/80 px-2 py-0.5 rounded-card text-[10px] select-none shadow-sm">
                  <span className="text-accent-amber font-mono text-[9px] mr-0.5 font-medium">
                    Suggested
                  </span>
                  <button
                    onClick={() => acceptSuggestedEdge(line.id)}
                    className="p-0.5 rounded bg-accent-teal hover:bg-[#28B0A3] text-bg transition-colors cursor-pointer"
                    title="Accept connection"
                  >
                    <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => rejectSuggestedEdge(line.id)}
                    className="p-0.5 rounded text-accent-coral hover:bg-surface-3 transition-colors cursor-pointer"
                    title="Reject"
                  >
                    <X className="w-2.5 h-2.5" strokeWidth={2.5} />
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
