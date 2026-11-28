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

  // User rule: Hide curved connector lines between and behind the lanes.
  // Store data, edges and action logic remain completely untouched.
  return null;
};
