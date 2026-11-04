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
  Sparkles,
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
      default: return Sparkles;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-8 select-none">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600" />
            <span>Topic Focus & Semantic Clusters</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Entities clustered by semantic research domain, shared dependencies, and experimental lineage.
          </p>
        </div>

        <div className="space-y-6">
          {Object.entries(groups).map(([groupTitle, groupNodes]) => (
            <div
              key={groupTitle}
              className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                  <h3 className="font-bold text-sm text-slate-900">{groupTitle}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">
                    {groupNodes.length} entities
                  </span>
                </div>
              </div>

              {groupNodes.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 italic text-center">
                  No entities in this cluster yet. Run "Organize" or add sources to populate.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupNodes.map((node) => {
                    const Icon = getIcon(node.type);
                    return (
                      <div
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:border-sky-300 hover:bg-white cursor-pointer transition-all space-y-2.5 group flex flex-col justify-between shadow-sm"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-sky-700 font-bold">
                              <Icon className="w-3.5 h-3.5" />
                              <span>{node.type}</span>
                            </span>
                            <span className="text-[10px] font-mono text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              {node.created_by}
                            </span>
                          </div>

                          <h4 className="font-bold text-xs text-slate-900 leading-snug group-hover:text-sky-700 transition-colors">
                            {node.title}
                          </h4>

                          <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                            {node.summary}
                          </p>
                        </div>

                        {/* Footer */}
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {node.tags.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="text-[9px] font-mono bg-white text-slate-700 px-1.5 py-0.5 rounded border border-slate-200"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>

                          <span className="text-[11px] text-sky-700 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                            <span>Inspect</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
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
