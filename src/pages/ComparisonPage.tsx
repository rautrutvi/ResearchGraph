import React from 'react';
import {
  Scale,
  Check,
  X,
  Minus,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ComparisonPage: React.FC = () => {
  const { setActiveScreen } = useWorkspaceStore();

  const comparisonRows = [
    {
      feature: 'Interactive Spatial Whiteboard (Knowledge Graph)',
      researchGraph: { val: '2D canvas with drag, zoom, cluster grouping, and live connections', status: 'yes' },
      notion: { val: 'Linear text documents or static Kanban boards', status: 'partial' },
      zotero: { val: 'Folder tree directory only', status: 'no' },
      connectedPapers: { val: 'Read-only static similarity graph', status: 'partial' },
      jupyter: { val: 'Sequential cells (no spatial canvas)', status: 'no' },
    },
    {
      feature: 'Autonomous Agent Fleet (Read, Summarize, Cluster)',
      researchGraph: { val: 'Multi-agent coordination (Reader, Summarizer, Clusterer)', status: 'yes' },
      notion: { val: 'Single-turn LLM text assistant', status: 'partial' },
      zotero: { val: 'No agent capabilities', status: 'no' },
      connectedPapers: { val: 'Static embedding distance heuristic', status: 'no' },
      jupyter: { val: 'Manual prompt scripts', status: 'no' },
    },
    {
      feature: 'Human-in-the-Loop Controls (Pause / Approve / Reject)',
      researchGraph: { val: 'Fine-grained Pause, Approve, Reject & Redirect for every action', status: 'yes' },
      notion: { val: 'Accept/Discard text generation', status: 'partial' },
      zotero: { val: 'N/A', status: 'no' },
      connectedPapers: { val: 'N/A', status: 'no' },
      jupyter: { val: 'Manual code editing', status: 'partial' },
    },
    {
      feature: 'Suggested Edges with Dotted Preview & 1-Click Accept',
      researchGraph: { val: 'Interactive dotted candidate edges with 1-click Accept / Reject', status: 'yes' },
      notion: { val: 'Manual [[wiki]] backlinks only', status: 'no' },
      zotero: { val: 'Manual "Related" links', status: 'no' },
      connectedPapers: { val: 'Fixed similarity lines (cannot edit)', status: 'partial' },
      jupyter: { val: 'No graph edge concept', status: 'no' },
    },
    {
      feature: 'Self-Healing Experiment Reproduction (Debugger Agent)',
      researchGraph: { val: 'Automated reproduction with stack trace capture & auto-patching', status: 'yes' },
      notion: { val: 'No code execution runtime', status: 'no' },
      zotero: { val: 'No code execution runtime', status: 'no' },
      connectedPapers: { val: 'No code execution runtime', status: 'no' },
      jupyter: { val: 'Manual debugging & execution in cell', status: 'partial' },
    },
    {
      feature: '"What If" Sensitivity Analysis with Side-by-Side Diffs',
      researchGraph: { val: '1-click parameter variations linked to baseline parent nodes', status: 'yes' },
      notion: { val: 'Manual copy-paste tables', status: 'no' },
      zotero: { val: 'No execution engine', status: 'no' },
      connectedPapers: { val: 'No execution engine', status: 'no' },
      jupyter: { val: 'Manual script re-runs & plotting', status: 'partial' },
    },
    {
      feature: 'Persistent Research Memory & Failure Archive',
      researchGraph: { val: 'Immutable timeline of failures, fixes & Pareto optimums', status: 'yes' },
      notion: { val: 'Unstructured text notes', status: 'partial' },
      zotero: { val: 'Citation library only', status: 'no' },
      connectedPapers: { val: 'Session resets on tab close', status: 'no' },
      jupyter: { val: 'Kernel state lost on restart', status: 'no' },
    },
  ];

  const renderStatus = (item: { val: string; status: string }, isOurApp = false) => {
    return (
      <div className={`p-3 rounded-lg border text-xs space-y-1 h-full flex flex-col justify-between ${
        isOurApp
          ? 'bg-blue-50/50 border-blue-200 text-slate-900'
          : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}>
        <div className="flex items-center gap-1.5 font-medium mb-1">
          {item.status === 'yes' && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
          {item.status === 'partial' && <Minus className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
          {item.status === 'no' && <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className={`text-[11px] font-mono ${isOurApp ? 'text-blue-900 font-semibold' : 'text-slate-500'}`}>
            {item.status === 'yes' ? 'Supported' : item.status === 'partial' ? 'Partial' : 'Not Supported'}
          </span>
        </div>
        <p className="leading-relaxed text-[11px]">{item.val}</p>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-6xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setActiveScreen('workspace')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Canvas</span>
              </button>
            </div>
            <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-slate-700" />
              <span>Comparative Benchmark</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Evaluating ResearchGraph against existing tools across Spatial Mapping, Multi-Agent Autonomy, and Reproducibility.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-sm transition-colors"
          >
            <span>Launch Canvas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="p-3.5 w-1/4">Capability</th>
                  <th className="p-3.5 w-1/5 bg-blue-50/60 text-blue-900 border-x border-blue-100">
                    ResearchGraph
                  </th>
                  <th className="p-3.5 w-1/6">Notion / Obsidian</th>
                  <th className="p-3.5 w-1/6">Zotero</th>
                  <th className="p-3.5 w-1/6">Connected Papers</th>
                  <th className="p-3.5 w-1/6">Jupyter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-3.5 font-medium text-slate-900 align-top">
                      {row.feature}
                    </td>
                    <td className="p-2.5 bg-blue-50/20 border-x border-blue-100/60 align-top">
                      {renderStatus(row.researchGraph, true)}
                    </td>
                    <td className="p-2.5 align-top">
                      {renderStatus(row.notion)}
                    </td>
                    <td className="p-2.5 align-top">
                      {renderStatus(row.zotero)}
                    </td>
                    <td className="p-2.5 align-top">
                      {renderStatus(row.connectedPapers)}
                    </td>
                    <td className="p-2.5 align-top">
                      {renderStatus(row.jupyter)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
