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
      case 'paper': return 'bg-sky-100 text-sky-800 border-sky-300 font-bold';
      case 'dataset': return 'bg-teal-100 text-teal-800 border-teal-300 font-bold';
      case 'code': return 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold';
      case 'result': return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'failure': return 'bg-rose-100 text-rose-900 border-rose-300 font-bold';
      case 'fix': return 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
      case 'question': return 'bg-purple-100 text-purple-900 border-purple-300 font-bold';
      default: return 'bg-slate-100 text-slate-700 border-slate-300 font-bold';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 select-none">
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Knowledge Inventory</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tabular view of all {filtered.length} research entities, benchmarks, and experiment states.
          </p>
        </div>

        <div className="border border-slate-200 rounded-3xl bg-white overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-600 font-bold">
              <tr>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Title & Context</th>
                <th className="py-3 px-4">Attribution</th>
                <th className="py-3 px-4">Tags</th>
                <th className="py-3 px-4">Status / Telemetry</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <tr
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-sky-50/60' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase border ${getBadgeStyle(
                          node.type
                        )}`}
                      >
                        {node.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="font-bold text-slate-900 truncate">{node.title}</p>
                      <p className="text-[11px] text-slate-600 line-clamp-1">{node.summary}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px] text-slate-600">
                      {node.created_by}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {node.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-mono border border-slate-200"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px]">
                      {node.metrics ? (
                        <span className="text-emerald-800 font-extrabold">
                          {node.metrics.accuracy || node.metrics.latency}
                        </span>
                      ) : (
                        <span className="text-slate-600">{node.status}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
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
