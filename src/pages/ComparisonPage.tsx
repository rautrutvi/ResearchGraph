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
  Layers,
  Bot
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
      <div className={`p-4 rounded-xl border-2 text-xs space-y-2 h-full flex flex-col justify-between shadow-md ${
        isOurApp
          ? 'bg-[#152342] border-[#F2A93B] text-white font-bold'
          : 'bg-[#090D18] border-[#1E293B] text-[#E2E8F0] font-medium'
      }`}>
        <div className="flex items-center gap-1.5 font-extrabold mb-1">
          {item.status === 'yes' && <Check className="w-4 h-4 text-[#10B981] shrink-0 stroke-[3]" />}
          {item.status === 'partial' && <Minus className="w-4 h-4 text-[#F2A93B] shrink-0 stroke-[3]" />}
          {item.status === 'no' && <X className="w-4 h-4 text-[#EF4444] shrink-0 stroke-[3]" />}
          <span className={`text-[10px] uppercase font-mono tracking-wide ${
            isOurApp
              ? 'text-[#F2A93B] font-extrabold'
              : item.status === 'yes' ? 'text-[#10B981]' : item.status === 'partial' ? 'text-amber-400' : 'text-[#EF4444]'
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
      isDarkMode ? 'dark bg-[#080B12] text-[#FFFFFF]' : 'light bg-[#0F172A] text-[#FFFFFF]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-5 precision-scrollbar">
        {/* Deep Dark Banner with High-Contrast Text */}
        <div className="p-6 rounded-2xl border-2 border-[#1E293B] shadow-xl bg-[#0D1322] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F2A93B] text-[#080B12] flex items-center justify-center shrink-0 shadow-md">
              <Scale className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-[#1D4ED8] text-white">
                  FEATURE MATRIX
                </span>
                <span className="text-xs text-[#94A3B8] font-mono">• Research Workflow Benchmark</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FFFFFF]">
                Capability Benchmark & Comparison
              </h1>
              <p className="text-xs mt-1 text-[#CBD5E1] max-w-2xl font-medium">
                Comparing ResearchGraph against conventional note-taking tools, citation managers, and static graph visualizers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveScreen('workspace')}
              className="h-9 px-4 rounded-xl text-xs font-bold border-2 border-[#334155] bg-[#1E293B] hover:bg-[#334155] text-[#FFFFFF] transition-all cursor-pointer shadow-sm"
            >
              Back to Lanes
            </button>
            <button
              onClick={() => setActiveScreen('workspace')}
              className="flex items-center gap-2 h-9 px-5 rounded-xl font-extrabold text-xs shadow-md transition-all cursor-pointer hover:brightness-110 text-[#080B12]"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <span>Launch Whiteboard</span>
              <ArrowRight className="w-4 h-4 text-[#080B12] stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex items-center gap-2 border-b-2 border-[#1E293B] pb-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#F2A93B] text-[#080B12] shadow-md'
                : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
            }`}
          >
            All Capabilities ({comparisonRows.length})
          </button>
          <button
            onClick={() => setActiveCategory('spatial')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'spatial'
                ? 'bg-[#F2A93B] text-[#080B12] shadow-md'
                : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Spatial Whiteboard</span>
          </button>
          <button
            onClick={() => setActiveCategory('agents')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'agents'
                ? 'bg-[#F2A93B] text-[#080B12] shadow-md'
                : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
            }`}
          >
            <Bot className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Autonomous Agents</span>
          </button>
          <button
            onClick={() => setActiveCategory('reproduce')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'reproduce'
                ? 'bg-[#F2A93B] text-[#080B12] shadow-md'
                : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Reproduction & Memory</span>
          </button>
        </div>

        {/* Matrix Comparison Table */}
        <div className="border-2 border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl bg-[#0D1322]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1E293B] bg-[#121A30] text-xs font-extrabold uppercase tracking-wider text-white">
                  <th className="p-4 w-1/4">Feature & Architecture</th>
                  <th className="p-4 w-1/4 border-x-2 border-[#1E293B] bg-[#1C2C54] text-[#F2A93B]">
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      <Sparkles className="w-4 h-4 text-[#F2A93B]" />
                      <span>ResearchGraph</span>
                    </div>
                  </th>
                  <th className="p-4 w-1/6 text-[#CBD5E1]">Notion / Obsidian</th>
                  <th className="p-4 w-1/6 text-[#CBD5E1]">Zotero / Mendeley</th>
                  <th className="p-4 w-1/6 text-[#CBD5E1]">Connected Papers</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1E293B]">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#141B30] transition-colors">
                    <td className="p-4 font-extrabold text-xs text-white align-top">
                      {row.feature}
                    </td>
                    <td className="p-3 align-top border-x-2 border-[#1E293B] bg-[#142345]/50">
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