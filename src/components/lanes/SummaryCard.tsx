import React from 'react';
import {
  Bot,
  Sliders,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface SummaryCardProps {
  node: ResearchNode;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ node }) => {
  const { selectedNodeId, setSelectedNodeId, deleteNode } = useWorkspaceStore();
  const isSelected = selectedNodeId === node.id;

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', node.id);
      }}
      className={`relative group bg-surface-2 rounded-card border-l-[3px] border-l-accent-teal border border-border p-3 transition-colors duration-120 hover:bg-surface-3 hover:border-border-strong cursor-grab active:cursor-grabbing select-none animate-card-enter ${
        isSelected ? 'border-accent-amber ring-1 ring-accent-amber' : ''
      }`}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5 text-accent-teal" strokeWidth={1.75} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded text-text-faint hover:text-accent-coral transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-medium text-xs text-text line-clamp-1 leading-snug mb-1.5">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* 3-line structured summary */}
      <p className="text-[11px] text-text-muted line-clamp-3 leading-relaxed bg-surface border border-border rounded-card p-2 mb-2 font-normal">
        {node.summary}
      </p>

      {/* Key Trade-Offs Pill */}
      {node.notes && (
        <div className="flex items-start gap-1.5 p-2 rounded-card bg-surface border border-border text-[11px] text-text-faint mb-2">
          <Sliders className="w-3 h-3 text-accent-teal shrink-0 mt-0.5" strokeWidth={1.75} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags */}
      <div className="pt-2 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded bg-surface border border-border text-text-faint font-mono text-[10px]"
            >
              #{t}
            </span>
          ))}
        </div>
        <span className="text-[10px] text-text-faint font-mono">By Summarizer</span>
      </div>
    </div>
  );
};
