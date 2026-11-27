import React from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  ExternalLink,
  Trash2
} from 'lucide-react';
import { NodeType } from '../../types';

export const ListView: React.FC = () => {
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

  const getBadgeStyle = (type: NodeType) => {
    switch (type) {
      case 'paper': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'dataset': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'code': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'result': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'failure': return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'fix': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'question': return 'bg-blue-50 text-blue-800 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 select-none">
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Knowledge Inventory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tabular directory of all {filtered.length} research entities, benchmarks, and experiment states.
          </p>
        </div>

        <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500 font-medium">
              <tr>
                <th className="py-2.5 px-3.5">Type</th>
                <th className="py-2.5 px-3.5">Title & Summary</th>
                <th className="py-2.5 px-3.5">Creator</th>
                <th className="py-2.5 px-3.5">Tags</th>
                <th className="py-2.5 px-3.5">Metrics</th>
                <th className="py-2.5 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <tr
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border font-medium ${getBadgeStyle(
                          node.type
                        )}`}
                      >
                        {node.type}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 max-w-sm">
                      <p className="font-semibold text-slate-900 truncate">{node.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{node.summary}</p>
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap font-mono text-[11px] text-slate-400">
                      {node.created_by}
                    </td>
                    <td className="py-3 px-3.5">
                      <div className="flex flex-wrap gap-1">
                        {node.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap font-mono text-[11px]">
                      {node.metrics ? (
                        <span className="text-slate-800 font-medium">
                          {node.metrics.accuracy || node.metrics.latency}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {node.link && (
                          <a
                            href={node.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Open link"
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
                          title="Delete entity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
