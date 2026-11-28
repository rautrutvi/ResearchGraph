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
      <defs>
        <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.7" />
        </linearGradient>

        <filter id="glow-edge" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.15" />
        </filter>
      </defs>

      {lines.map((line) => {
        const dx = Math.abs(line.toX - line.fromX) * 0.5;
        const pathData = `M ${line.fromX} ${line.fromY} C ${line.fromX + dx} ${line.fromY}, ${line.toX - dx} ${line.toY}, ${line.toX} ${line.toY}`;
        const midX = (line.fromX + line.toX) / 2;
        const midY = (line.fromY + line.toY) / 2;

        return (
          <g key={line.id} className="transition-all duration-300">
            {/* Background wider hit target */}
            <path
              d={pathData}
              fill="none"
              stroke={line.suggested ? '#f59e0b' : '#94a3b8'}
              strokeWidth={line.suggested ? 2.5 : 2}
              strokeDasharray={line.suggested ? '6 4' : undefined}
              className={line.suggested ? 'animate-pulse' : ''}
              opacity={line.suggested ? 0.9 : 0.45}
            />

            {/* If suggested link: render small Accept / Reject interactive badge */}
            {line.suggested && (
              <foreignObject
                x={midX - 60}
                y={midY - 14}
                width={120}
                height={28}
                className="overflow-visible pointer-events-auto"
              >
                <div className="flex items-center justify-center gap-1 bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 shadow-sm px-2 py-0.5 rounded-full text-[10px] select-none">
                  <span className="text-amber-800 dark:text-amber-300 font-semibold text-[9px] mr-0.5">
                    Suggested
                  </span>
                  <button
                    onClick={() => acceptSuggestedEdge(line.id)}
                    className="p-0.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                    title="Accept connection"
                  >
                    <Check className="w-2.5 h-2.5" />
                  </button>
                  <button
                    onClick={() => rejectSuggestedEdge(line.id)}
                    className="p-0.5 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Reject"
                  >
                    <X className="w-2.5 h-2.5" />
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
