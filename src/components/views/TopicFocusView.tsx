import React from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  FileText,
  Database,
  Code2,
  StickyNote,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  HelpCircle,
  Layers,
  ArrowRight
} from 'lucide-react';
import { ResearchNode, NodeType } from '../../types';

export const TopicFocusView: React.FC = () => {
  const { nodes, setSelectedNodeId } = useWorkspaceStore();

  const groups: Record<string, ResearchNode[]> = {
    'Face Detection & Edge Inference': nodes.filter(
      (n) => n.group === 'Face Detection' || n.id.startsWith('node-p') || n.id.startsWith('node-c') || n.id.startsWith('node-d')
    ),
    'Hypotheses & Constraints': nodes.filter(
      (n) => n.type === 'question' || n.type === 'note'
    ),
    'Experiment Results & Patches': nodes.filter(
      (n) => n.type === 'result' || n.type === 'failure' || n.type === 'fix'
    ),
  };

  const getIcon = (type: NodeType) => {
    switch (type) {
      case 'paper': return FileText;
      case 'dataset': return Database;
      case 'code': return Code2;
      case 'note': return StickyNote;
      case 'result': return CheckCircle2;
      case 'failure': return AlertTriangle;
      case 'fix': return Wrench;
      case 'question': return HelpCircle;
      default: return Layers;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6 select-none">
      <div className="max-w-5xl mx-auto">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-slate-700" />
            <span>Topic Focus & Clusters</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Entities organized by semantic domain and experiment lineage.
          </p>
        </div>

        <div className="space-y-4">
          {Object.entries(groups).map(([groupTitle, groupNodes]) => (
            <div
              key={groupTitle}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-700" />
                  <h3 className="font-semibold text-sm text-slate-900">{groupTitle}</h3>
                  <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">
                    {groupNodes.length}
                  </span>
                </div>
              </div>

              {groupNodes.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 italic text-center">
                  No entities in this cluster.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groupNodes.map((n) => {
                    const Icon = getIcon(n.type);
                    return (
                      <div
                        key={n.id}
                        onClick={() => setSelectedNodeId(n.id)}
                        className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 uppercase">
                            <Icon className="w-3.5 h-3.5 text-slate-600" />
                            <span>{n.type}</span>
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                        </div>
                        <h4 className="font-semibold text-xs text-slate-900 line-clamp-1">{n.title}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{n.summary}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
