import React from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  ExternalLink,
  Trash2,
  Sparkles
} from 'lucide-react';
import { NodeType } from '../../types';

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

  const getBorderColor = (type: NodeType) => {
    switch (type) {
      case 'paper': return 'border-sky-300 hover:border-sky-500';
      case 'dataset': return 'border-teal-300 hover:border-teal-500';
      case 'code': return 'border-indigo-300 hover:border-indigo-500';
      case 'result': return 'border-emerald-400 hover:border-emerald-600';
      case 'failure': return 'border-rose-400 hover:border-rose-600';
      case 'fix': return 'border-amber-400 hover:border-amber-600';
      case 'question': return 'border-purple-300 hover:border-purple-500';
      default: return 'border-slate-300 hover:border-slate-400';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 select-none">
      <div className="max-w-7xl mx-auto space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600" />
            <span>Research Card Grid</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Visual card matrix of all {filtered.length} nodes across research branches.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((node) => {
            const isSelected = selectedNodeId === node.id;
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`p-4 rounded-3xl border bg-white cursor-pointer transition-all flex flex-col justify-between space-y-3 group shadow-sm ${
                  isSelected
                    ? 'ring-2 ring-sky-500 shadow-md border-sky-400'
                    : `${getBorderColor(node.type)} hover:shadow-md`
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-sky-700">
                      {node.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 font-semibold">{node.created_by}</span>
                  </div>

                  <h3 className="font-bold text-xs text-slate-900 line-clamp-2 leading-snug group-hover:text-sky-700 transition-colors">
                    {node.title}
                  </h3>

                  <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                    {node.summary}
                  </p>

                  {node.metrics && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 font-mono text-[10px] flex items-center justify-between text-emerald-900 font-bold">
                      <span>{node.metrics.accuracy || 'Accuracy'}</span>
                      <span className="text-sky-800">{node.metrics.latency || 'Latency'}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {node.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {node.link && (
                      <a
                        href={node.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded text-slate-500 hover:text-sky-700 hover:bg-slate-100"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNode(node.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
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
