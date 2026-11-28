import React from 'react';
import {
  Layers,
  Sparkles,
  Check,
  X,
  Share2,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface GroupCardProps {
  node: ResearchNode;
}

export const GroupCard: React.FC<GroupCardProps> = ({ node }) => {
  const {
    edges,
    selectedNodeId,
    setSelectedNodeId,
    deleteNode,
    acceptSuggestedEdge,
    rejectSuggestedEdge
  } = useWorkspaceStore();

  const isSelected = selectedNodeId === node.id;

  // Find suggested edges related to this group or connected nodes
  const suggestedEdges = edges.filter((e) => e.suggested);

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', node.id);
      }}
      className={`relative group bg-white dark:bg-slate-800 rounded-2xl border-l-[5px] border-l-amber-500 border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-grab active:cursor-grabbing select-none ${
        isSelected ? 'ring-2 ring-amber-500/80 shadow-md border-amber-300 dark:border-amber-600' : ''
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="p-1 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-1 leading-snug mb-1">
        {node.title}
      </h4>
      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-2.5">
        {node.summary}
      </p>

      {/* Suggested Relationship Link Section */}
      {suggestedEdges.length > 0 && (
        <div className="bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-xl p-2.5 space-y-2 mb-2">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-600" />
            <span>AI Suggested Relationship</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1.5 bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-amber-200/60 dark:border-amber-900 text-[11px]"
            >
              <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                {edge.label || 'Candidate Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    acceptSuggestedEdge(edge.id);
                  }}
                  className="flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold transition-colors cursor-pointer"
                  title="Accept candidate link"
                >
                  <Check className="w-3 h-3" />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    rejectSuggestedEdge(edge.id);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Reject"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
        <span className="font-mono">Created by Clusterer</span>
        <span className="px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
          Mapped
        </span>
      </div>
    </div>
  );
};
