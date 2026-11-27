import React from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  ExternalLink,
  Trash2,
  LayoutGrid
} from 'lucide-react';

export const GridView: React.FC = () => {
  const { nodes, selectedNodeId, setSelectedNodeId, deleteNode, searchQuery } = useWorkspaceStore();

  const filtered = nodes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 select-none">
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-slate-700" />
            <span>Card Grid</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Card overview of all {filtered.length} entities in this workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((node) => {
            const isSelected = selectedNodeId === node.id;
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`p-3.5 rounded-lg border bg-white cursor-pointer transition-colors flex flex-col justify-between space-y-2.5 ${
                  isSelected
                    ? 'border-blue-600 ring-1 ring-blue-600 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-medium text-slate-400">
                      {node.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{node.created_by}</span>
                  </div>

                  <h3 className="font-semibold text-xs text-slate-900 line-clamp-2 leading-snug">
                    {node.title}
                  </h3>

                  <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed font-normal">
                    {node.summary}
                  </p>

                  {node.metrics && (
                    <div className="bg-slate-50 border border-slate-200 rounded p-1.5 font-mono text-[10px] flex items-center justify-between text-slate-800">
                      <span>{node.metrics.accuracy || 'Metric'}</span>
                      <span>{node.metrics.latency}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {node.tags.slice(0, 2).map((t) => (
                      <span key={t} className="px-1.5 py-0.2 rounded bg-slate-50 text-slate-600 text-[10px]">
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {node.link && (
                      <a
                        href={node.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Open publication"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNode(node.id);
                      }}
                      className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
