import React from 'react';
import {
  Scale,
  Check,
  X,
  Minus,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Bot,
  Network,
  BrainCircuit
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ComparisonPage: React.FC = () => {
  const { setActiveScreen } = useWorkspaceStore();

  const comparisonRows = [
    {
      feature: 'Interactive Visual Canvas (Knowledge Graph)',
      researchGraph: { val: 'Native 2D Canvas with drag, zoom & live cluster grouping', status: 'yes' },
      notion: { val: 'Linear document / static board', status: 'partial' },
      zotero: { val: 'Folder tree only', status: 'no' },
      connectedPapers: { val: 'Read-only static similarity graph', status: 'partial' },
      jupyter: { val: 'Sequential cells (no spatial map)', status: 'no' },
    },
    {
      feature: 'Autonomous Agent Fleet (Read, Summarize, Cluster)',
      researchGraph: { val: 'Multi-agent team (Reader, Summarizer, Clusterer)', status: 'yes' },
      notion: { val: 'Single-turn LLM text assistant', status: 'partial' },
      zotero: { val: 'No agent capabilities', status: 'no' },
      connectedPapers: { val: 'Static embedding distance heuristic', status: 'no' },
      jupyter: { val: 'Manual prompt scripts', status: 'no' },
    },
    {
      feature: 'Human-in-the-Loop Controls (Pause / Approve / Reject)',
      researchGraph: { val: 'Fine-grained Pause, Approve, Reject & Redirect for every step', status: 'yes' },
      notion: { val: 'Accept/Discard text generation', status: 'partial' },
      zotero: { val: 'N/A', status: 'no' },
      connectedPapers: { val: 'N/A', status: 'no' },
      jupyter: { val: 'Manual code editing', status: 'partial' },
    },
    {
      feature: 'Suggested Edges with Dotted Preview',
      researchGraph: { val: 'Interactive dotted candidate edges with 1-click Accept', status: 'yes' },
      notion: { val: 'Manual [[wiki]] backlinks only', status: 'no' },
      zotero: { val: 'Manual "Related" links', status: 'no' },
      connectedPapers: { val: 'Fixed similarity lines (cannot edit)', status: 'partial' },
      jupyter: { val: 'No graph edge concept', status: 'no' },
    },
    {
      feature: 'Self-Healing Experiment Reproduction (Debugger Agent)',
      researchGraph: { val: 'Automated reproduction with stack trace intercept & auto-patching', status: 'yes' },
      notion: { val: 'No code runtime', status: 'no' },
      zotero: { val: 'No code runtime', status: 'no' },
      connectedPapers: { val: 'No code runtime', status: 'no' },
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
      <div className={`p-3 rounded-2xl border text-xs space-y-1 h-full flex flex-col justify-between ${
        isOurApp
          ? 'bg-sky-50/70 border-sky-300 text-slate-900 shadow-sm'
          : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}>
        <div className="flex items-center gap-1.5 font-bold mb-1">
          {item.status === 'yes' && <Check className="w-4 h-4 text-emerald-600 stroke-[3] shrink-0" />}
          {item.status === 'partial' && <Minus className="w-4 h-4 text-amber-600 stroke-[3] shrink-0" />}
          {item.status === 'no' && <X className="w-4 h-4 text-rose-500 stroke-[3] shrink-0" />}
          <span className={isOurApp ? 'text-sky-800 font-mono text-[11px] font-bold' : 'text-slate-600 font-mono text-[11px]'}>
            {item.status === 'yes' ? 'Supported' : item.status === 'partial' ? 'Partial' : 'Not Supported'}
          </span>
        </div>
        <p className="leading-snug text-[11px]">{item.val}</p>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setActiveScreen('workspace')}
                className="text-xs font-mono font-semibold text-slate-500 hover:text-sky-700 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Canvas</span>
              </button>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <Scale className="w-6 h-6 text-indigo-600" />
              <span>Architectural Comparison: ResearchGraph vs Ecosystem</span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Why leading AI and systems researchers replace disconnected tools with a unified graph-native agent swarm.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all cursor-pointer"
          >
            <span>Launch Research Whiteboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3-in-1 Difference Callout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-sky-200 shadow-sm flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 shrink-0">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">1. Spatial Knowledge Map</h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                Replaces tab sprawl and folder hierarchies with a fluid 2D whiteboard of papers, code, and datasets.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-indigo-200 shadow-sm flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">2. Autonomous Agent Team</h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                Reader, Summarizer, Clusterer, and Debugger act as tireless lab assistants with pause & approve oversight.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-amber-200 shadow-sm flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 shrink-0">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">3. Verified Research Memory</h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                Failed executions and debugger fixes become permanent assets that guide next experiment proposals.
              </p>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="border border-slate-200 rounded-3xl bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono uppercase tracking-wider text-slate-600">
                  <th className="p-4 w-1/4">Capability / Workflow</th>
                  <th className="p-4 w-1/5 text-sky-800 bg-sky-50/60 border-x border-sky-200 font-bold">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                      <span>ResearchGraph</span>
                    </div>
                  </th>
                  <th className="p-4 w-1/6">Notion / Obsidian</th>
                  <th className="p-4 w-1/6">Zotero</th>
                  <th className="p-4 w-1/6">Connected Papers</th>
                  <th className="p-4 w-1/6">Jupyter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-800 align-top">
                      {row.feature}
                    </td>
                    <td className="p-3 bg-sky-50/30 border-x border-sky-200/80 align-top">
                      {renderStatus(row.researchGraph, true)}
                    </td>
                    <td className="p-3 align-top">{renderStatus(row.notion)}</td>
                    <td className="p-3 align-top">{renderStatus(row.zotero)}</td>
                    <td className="p-3 align-top">{renderStatus(row.connectedPapers)}</td>
                    <td className="p-3 align-top">{renderStatus(row.jupyter)}</td>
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
