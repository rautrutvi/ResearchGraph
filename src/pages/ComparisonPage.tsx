import React, { useState } from 'react';
import {
  Scale,
  Check,
  X,
  Minus,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap,
  CheckCircle2,
  Layers,
  Bot,
  BrainCircuit,
  Sliders,
  History,
  ShieldAlert
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ComparisonPage: React.FC = () => {
  const { setActiveScreen, isDarkMode } = useWorkspaceStore();
  const [activeCategory, setActiveCategory] = useState<'all' | 'spatial' | 'agents' | 'reproduce'>('all');

  const comparisonRows = [
    {
      category: 'spatial',
      feature: 'Interactive Spatial Whiteboard (Knowledge Graph)',
      researchGraph: { val: '2D canvas with drag, zoom, cluster grouping, and live connections', status: 'yes' },
      notion: { val: 'Linear text documents or static Kanban boards', status: 'partial' },
      zotero: { val: 'Folder tree directory only', status: 'no' },
      connectedPapers: { val: 'Read-only static similarity graph', status: 'partial' },
      jupyter: { val: 'Sequential cells (no spatial canvas)', status: 'no' },
    },
    {
      category: 'agents',
      feature: 'Autonomous Agent Fleet (Read, Summarize, Cluster)',
      researchGraph: { val: 'Multi-agent coordination (Reader, Summarizer, Clusterer)', status: 'yes' },
      notion: { val: 'Single-turn LLM text assistant', status: 'partial' },
      zotero: { val: 'No agent capabilities', status: 'no' },
      connectedPapers: { val: 'Static embedding distance heuristic', status: 'no' },
      jupyter: { val: 'Manual prompt scripts', status: 'no' },
    },
    {
      category: 'agents',
      feature: 'Human-in-the-Loop Controls (Pause / Approve / Reject)',
      researchGraph: { val: 'Fine-grained Pause, Approve, Reject & Redirect for every action', status: 'yes' },
      notion: { val: 'Accept/Discard text generation', status: 'partial' },
      zotero: { val: 'N/A', status: 'no' },
      connectedPapers: { val: 'N/A', status: 'no' },
      jupyter: { val: 'Manual code editing', status: 'partial' },
    },
    {
      category: 'spatial',
      feature: 'Suggested Edges with Dotted Preview & 1-Click Accept',
      researchGraph: { val: 'Interactive dotted candidate edges with 1-click Accept / Reject', status: 'yes' },
      notion: { val: 'Manual [[wiki]] backlinks only', status: 'no' },
      zotero: { val: 'Manual "Related" links', status: 'no' },
      connectedPapers: { val: 'Fixed similarity lines (cannot edit)', status: 'partial' },
      jupyter: { val: 'No graph edge concept', status: 'no' },
    },
    {
      category: 'reproduce',
      feature: 'Self-Healing Experiment Reproduction (Debugger Agent)',
      researchGraph: { val: 'Simulates reproduction, intercepts stack traces, and suggests code patches', status: 'yes' },
      notion: { val: 'No execution engine', status: 'no' },
      zotero: { val: 'No execution engine', status: 'no' },
      connectedPapers: { val: 'No execution engine', status: 'no' },
      jupyter: { val: 'Manual debugging & execution in cell', status: 'partial' },
    },
    {
      category: 'reproduce',
      feature: '"What If" Sensitivity Analysis with Side-by-Side Diffs',
      researchGraph: { val: '1-click parameter variations linked to baseline parent nodes', status: 'yes' },
      notion: { val: 'Manual copy-paste tables', status: 'no' },
      zotero: { val: 'No execution engine', status: 'no' },
      connectedPapers: { val: 'No execution engine', status: 'no' },
      jupyter: { val: 'Manual script re-runs & plotting', status: 'partial' },
    },
    {
      category: 'reproduce',
      feature: 'Persistent Research Memory & Failure Archive',
      researchGraph: { val: 'Immutable timeline of failures, fixes & Pareto optimums', status: 'yes' },
      notion: { val: 'Unstructured text notes', status: 'partial' },
      zotero: { val: 'Citation library only', status: 'no' },
      connectedPapers: { val: 'Session resets on tab close', status: 'no' },
      jupyter: { val: 'Kernel state lost on restart', status: 'no' },
    },
  ];

  const filteredRows = activeCategory === 'all'
    ? comparisonRows
    : comparisonRows.filter(r => r.category === activeCategory);

  const renderStatus = (item: { val: string; status: string }, isOurApp = false) => {
    return (
      <div className={`p-4 rounded-xl border text-xs space-y-2 h-full flex flex-col justify-between ${
        isOurApp
          ? isDarkMode
            ? 'bg-[#142345] border-[#F2A93B]/80 text-white font-medium shadow'
            : 'bg-amber-50/80 border-amber-400 text-slate-900 font-medium shadow'
          : isDarkMode
            ? 'bg-[#0B101E] border-white/10 text-slate-300'
            : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}>
        <div className="flex items-center gap-1.5 font-bold mb-1">
          {item.status === 'yes' && <Check className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={2.5} />}
          {item.status === 'partial' && <Minus className="w-4 h-4 text-[#F2A93B] shrink-0" strokeWidth={2.5} />}
          {item.status === 'no' && <X className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={2.5} />}
          <span className={`text-[10px] uppercase font-mono tracking-wide ${
            isOurApp
              ? 'text-[#F2A93B] font-bold'
              : item.status === 'yes' ? 'text-emerald-400' : item.status === 'partial' ? 'text-amber-400' : 'text-slate-500'
          }`}>
            {item.status === 'yes' ? 'Full Support' : item.status === 'partial' ? 'Partial' : 'Not Supported'}
          </span>
        </div>
        <p className="leading-relaxed text-xs">{item.val}</p>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden select-none transition-colors ${
      isDarkMode ? 'dark bg-[#07090E] text-[#F8FAFC]' : 'light bg-[#F4F6F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6 precision-scrollbar">
        {/* Modern Clean Header Banner */}
        <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          isDarkMode
            ? 'bg-gradient-to-r from-[#0E1528] to-[#141B33] border-white/15'
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40 flex items-center justify-center shrink-0 shadow">
              <Scale className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  FEATURE MATRIX
                </span>
                <span className="text-xs text-slate-400">• Research Workflow Evaluation</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Capability Benchmark & Comparison
              </h1>
              <p className={`text-xs mt-1 max-w-2xl ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Comparing ResearchGraph against conventional note-taking tools, citation managers, and static graph visualizers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveScreen('workspace')}
              className={`h-9 px-4 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isDarkMode ? 'border-white/20 bg-white/5 hover:bg-white/10 text-white' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              Back to Lanes
            </button>
            <button
              onClick={() => setActiveScreen('workspace')}
              className="flex items-center gap-2 h-9 px-5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer hover:brightness-110"
              style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            >
              <span>Launch Whiteboard</span>
              <ArrowRight className="w-4 h-4 text-[#14161B]" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            All Capabilities ({comparisonRows.length})
          </button>
          <button
            onClick={() => setActiveCategory('spatial')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'spatial'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Spatial Whiteboard</span>
          </button>
          <button
            onClick={() => setActiveCategory('agents')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'agents'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Autonomous Agents</span>
          </button>
          <button
            onClick={() => setActiveCategory('reproduce')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'reproduce'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Reproduction & Memory</span>
          </button>
        </div>

        {/* Matrix Comparison Table */}
        <div className={`border rounded-2xl overflow-hidden shadow-lg ${
          isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-xs font-bold uppercase tracking-wider ${
                  isDarkMode ? 'bg-[#121A30] border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}>
                  <th className="p-4 w-1/4">Feature & Architecture</th>
                  <th className={`p-4 w-1/4 border-x ${
                    isDarkMode ? 'bg-[#19274A] text-[#F2A93B] border-white/10' : 'bg-amber-100/90 text-amber-900 border-amber-300'
                  }`}>
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      <Sparkles className="w-4 h-4 text-[#F2A93B]" />
                      <span>ResearchGraph</span>
                    </div>
                  </th>
                  <th className="p-4 w-1/6">Notion / Obsidian</th>
                  <th className="p-4 w-1/6">Zotero / Mendeley</th>
                  <th className="p-4 w-1/6">Connected Papers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className={`transition-colors ${
                    isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'
                  }`}>
                    <td className="p-4 font-bold text-xs align-top">
                      {row.feature}
                    </td>
                    <td className={`p-3 align-top border-x ${
                      isDarkMode ? 'bg-[#121D38]/50 border-white/10' : 'bg-amber-50/40 border-amber-200'
                    }`}>
                      {renderStatus(row.researchGraph, true)}
                    </td>
                    <td className="p-3 align-top">
                      {renderStatus(row.notion)}
                    </td>
                    <td className="p-3 align-top">
                      {renderStatus(row.zotero)}
                    </td>
                    <td className="p-3 align-top">
                      {renderStatus(row.connectedPapers)}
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