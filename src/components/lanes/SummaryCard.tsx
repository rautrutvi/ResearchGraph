import React from 'react';
import {
  Sparkles,
  Bot,
  Sliders,
  Tag,
  CheckCircle2,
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
      className={`relative group bg-white dark:bg-slate-800 rounded-2xl border-l-[5px] border-l-purple-500 border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-grab active:cursor-grabbing select-none animate-fade-in ${
        isSelected ? 'ring-2 ring-purple-500/80 shadow-md border-purple-300 dark:border-purple-600' : ''
      }`}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="p-1 rounded-md bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-1 leading-snug mb-1">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* 3-line structured summary */}
      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed bg-purple-50/40 dark:bg-purple-950/20 border border-purple-100/60 dark:border-purple-900/40 rounded-xl p-2.5 mb-2 font-normal">
        {node.summary}
      </p>

      {/* Key Trade-Offs Pill */}
      {node.notes && (
        <div className="flex items-start gap-1.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-400 mb-2">
          <Sliders className="w-3 h-3 text-purple-600 shrink-0 mt-0.5" />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.2 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-[10px]"
            >
              #{t}
            </span>
          ))}
        </div>
        <span className="text-[10px] text-slate-400 font-mono">By Summarizer</span>
      </div>
    </div>
  );
};
