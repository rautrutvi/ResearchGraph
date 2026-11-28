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
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative group rounded-lg p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter card-glow-teal"
      style={{
        backgroundColor: 'var(--surface-2)',
        borderLeft: '4px solid #2EC4B6',
        border: isSelected ? '1.5px solid var(--amber)' : '1px solid var(--border)',
        borderLeftWidth: '4px',
        borderLeftColor: '#2EC4B6',
        boxShadow: isSelected ? '0 0 0 2px rgba(242,169,59,0.25)' : undefined,
      }}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: 'rgba(46,196,182,0.2)' }}
          >
            <Bot className="w-3.5 h-3.5" style={{ color: '#2EC4B6' }} strokeWidth={1.75} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#2EC4B6' }}>
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded transition-colors hover:opacity-80"
          style={{ color: 'var(--text-faint)' }}
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-xs line-clamp-1 leading-snug mb-2" style={{ color: 'var(--text)' }}>
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* Summary text */}
      <p
        className="text-[11px] line-clamp-3 leading-relaxed rounded-lg p-2.5 mb-2 font-normal"
        style={{
          backgroundColor: 'rgba(46,196,182,0.06)',
          border: '1px solid rgba(46,196,182,0.15)',
          color: 'var(--text-muted)',
        }}
      >
        {node.summary}
      </p>

      {/* Key Trade-Offs */}
      {node.notes && (
        <div
          className="flex items-start gap-1.5 p-2.5 rounded-lg text-[11px] mb-2"
          style={{
            backgroundColor: 'rgba(46,196,182,0.06)',
            border: '1px solid rgba(46,196,182,0.15)',
            color: 'var(--text-faint)',
          }}
        >
          <Sliders className="w-3 h-3 shrink-0 mt-0.5" style={{ color: '#2EC4B6' }} strokeWidth={1.75} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags */}
      <div className="pt-2 flex items-center justify-between" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-md font-mono text-[10px]"
              style={{
                backgroundColor: 'rgba(46,196,182,0.12)',
                color: '#2EC4B6',
                border: '1px solid rgba(46,196,182,0.25)',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
        <span className="text-[10px] font-mono font-semibold" style={{ color: '#2EC4B6' }}>Summarizer</span>
      </div>
    </div>
  );
};
