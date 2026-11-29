import React from 'react';
import {
  Network,
  Bot,
  BrainCircuit,
  ArrowRight,
  Scale,
  Sparkles,
  FileText,
  Search,
  CheckCircle2,
  Atom,
  Zap,
  Layers,
  ChevronRight,
  Sun,
  Moon,
  FolderOpen
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';

export const LandingPage: React.FC = () => {
  const {
    setActiveScreen,
    isDarkMode,
    toggleDarkMode,
    isCursorTrailEnabled,
    toggleCursorTrail,
    loadSampleProject
  } = useWorkspaceStore();

  const handleLaunchPipeline = () => {
    setActiveScreen('workspace');
  };

  const handleLoadSample = () => {
    loadSampleProject();
    setActiveScreen('workspace');
  };

  return (
    <div className={`min-h-screen w-full flex flex-col justify-between transition-colors duration-200 ${
      isDarkMode ? 'bg-[#0B0E17] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      {/* Clean, Elegant Header for Front Website (NO clutter, NO search input, NO lanes controls) */}
      <header
        className="px-6 py-4 z-20 select-none shadow-md transition-colors"
        style={{
          background: 'linear-gradient(90deg, #1D4ED8 0%, #6D28D9 33%, #C2410C 66%, #047857 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-[10px] flex items-center justify-center shadow-md"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <Network className="w-5 h-5 text-[#14161B]" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight flex items-center gap-2 text-white drop-shadow-sm">
                <span>ResearchGraph</span>
                <span
                  className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-[4px] font-bold"
                  style={{
                    backgroundColor: 'rgba(11, 14, 23, 0.65)',
                    color: '#F8FAFC',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                >
                  AI Whiteboard
                </span>
              </h1>
            </div>
          </div>

          {/* Clean Navigation Links & Direct App Action */}
          <div className="flex items-center gap-3 sm:gap-4">
            <nav className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setActiveScreen('workspace')}
                className="px-3 py-1.5 rounded-[8px] bg-black/30 hover:bg-black/50 text-white font-medium text-xs border border-white/20 transition-all cursor-pointer"
              >
                Lanes
              </button>
              <button
                onClick={() => setActiveScreen('experiment')}
                className="px-3 py-1.5 rounded-[8px] bg-black/30 hover:bg-black/50 text-white font-medium text-xs border border-white/20 transition-all cursor-pointer"
              >
                Reproduce
              </button>
              <button
                onClick={() => setActiveScreen('memory')}
                className="px-3 py-1.5 rounded-[8px] bg-black/30 hover:bg-black/50 text-white font-medium text-xs border border-white/20 transition-all cursor-pointer"
              >
                Memory
              </button>
              <button
                onClick={() => setActiveScreen('comparison')}
                className="px-3 py-1.5 rounded-[8px] bg-black/30 hover:bg-black/50 text-white font-medium text-xs border border-white/20 transition-all cursor-pointer"
              >
                Compare
              </button>
            </nav>

            <div className="h-5 w-[1px] bg-white/25 mx-1" />

            {/* Rainbow trail toggle */}
            <button
              onClick={toggleCursorTrail}
              className={`h-8 w-8 rounded-[8px] flex items-center justify-center border transition-all ${
                isCursorTrailEnabled
                  ? 'border-transparent bg-gradient-to-r from-[#FF3366] via-[#FFD200] to-[#00D2FF] text-white shadow-[0_0_15px_rgba(255,119,0,0.5)]'
                  : 'text-white/60 border-white/20 bg-black/40 hover:bg-black/60 hover:text-white'
              }`}
              title={isCursorTrailEnabled ? 'Disable Rainbow Cursor Trail' : 'Enable Rainbow Cursor Trail'}
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="h-8 w-8 rounded-[8px] flex items-center justify-center border transition-colors text-white border-white/20 bg-black/40 hover:bg-black/60"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5 text-[#F2A93B]" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5 text-[#F2A93B]" strokeWidth={1.75} />}
            </button>

            {/* Open Canvas CTA */}
            <button
              onClick={handleLaunchPipeline}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-[8px] font-bold text-xs shadow-md transition-all cursor-pointer hover:brightness-110"
              style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            >
              <span>Open Canvas</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & Content */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 lg:py-16 flex flex-col items-center text-center">
        {/* Pill Tag */}
        <div
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold font-mono tracking-wide mb-6 border"
          style={{
            backgroundColor: isDarkMode ? 'rgba(242, 169, 59, 0.12)' : 'rgba(242, 169, 59, 0.15)',
            borderColor: '#F2A93B',
            color: '#F2A93B',
          }}
        >
          <Zap className="w-3.5 h-3.5 text-[#F2A93B]" />
          <span>AUTONOMOUS MULTI-AGENT RESEARCH WHITEBOARD</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight mb-5">
          Turn Research Papers into <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-[#1D4ED8] via-[#8B5CF6] via-[#F2A93B] to-[#10B981] bg-clip-text text-transparent">
            Living, Verified Knowledge
          </span>
        </h1>

        {/* Subhead Explanation */}
        <p className={`text-base sm:text-lg max-w-2xl leading-relaxed mb-8 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
          No more 50-tab browser chaos or unverified claims. ResearchGraph reads PDFs, maps relationships across concepts, verifies benchmarks, and generates comprehensive research dossiers with human-in-the-loop control.
        </p>

        {/* Hero Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mb-14">
          <button
            onClick={handleLaunchPipeline}
            className="flex items-center gap-2 px-6 py-3 rounded-[10px] font-bold text-sm shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
            style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
          >
            <span>Launch Research Canvas</span>
            <ArrowRight className="w-4 h-4 text-[#14161B]" strokeWidth={2.5} />
          </button>

          <button
            onClick={handleLoadSample}
            className={`flex items-center gap-2 px-5 py-3 rounded-[10px] font-semibold text-sm border shadow-sm transition-all cursor-pointer ${
              isDarkMode
                ? 'bg-white/5 hover:bg-white/10 text-white border-white/20'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
            }`}
          >
            <FolderOpen className="w-4 h-4 text-[#F2A93B]" />
            <span>Load Sample LLM Project</span>
          </button>

          <button
            onClick={() => setActiveScreen('comparison')}
            className={`flex items-center gap-2 px-5 py-3 rounded-[10px] font-semibold text-sm border shadow-sm transition-all cursor-pointer ${
              isDarkMode
                ? 'bg-white/5 hover:bg-white/10 text-white border-white/20'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
            }`}
          >
            <Scale className="w-4 h-4 text-purple-400" />
            <span>Comparison Matrix</span>
          </button>
        </div>

        {/* 4-Lane Interactive Pipeline Architecture Preview */}
        <div className="w-full text-left mb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#F2A93B]" />
              <span>The 4-Lane Research Pipeline</span>
            </h2>
            <span className={`text-xs font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              End-to-end automated synthesis
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Lane 1: Input */}
            <div
              onClick={() => setActiveScreen('workspace')}
              className={`p-5 rounded-xl border transition-all cursor-pointer hover:shadow-lg group ${
                isDarkMode ? 'bg-[#0E1528] border-blue-600/40 hover:border-blue-500' : 'bg-blue-50/50 border-blue-200 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow">
                  1
                </span>
                <span className="text-[10px] uppercase font-mono font-bold text-blue-500 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30">
                  Input Lane
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-500" />
                <span>Sources & Hypotheses</span>
              </h3>
              <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Drop arXiv PDFs, GitHub repositories, benchmark spreadsheets, and set research constraints.
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-blue-500 font-bold group-hover:translate-x-1 transition-transform">
                <span>Explore Lane</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Lane 2: Summaries */}
            <div
              onClick={() => setActiveScreen('workspace')}
              className={`p-5 rounded-xl border transition-all cursor-pointer hover:shadow-lg group ${
                isDarkMode ? 'bg-[#18112C] border-purple-600/40 hover:border-purple-500' : 'bg-purple-50/50 border-purple-200 hover:border-purple-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs shadow">
                  2
                </span>
                <span className="text-[10px] uppercase font-mono font-bold text-purple-400 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30">
                  Summaries Lane
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-purple-400" />
                <span>Deep Extraction</span>
              </h3>
              <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                AI agent extracts core methodologies, parameter limits, quantitative findings, and trade-offs.
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-purple-400 font-bold group-hover:translate-x-1 transition-transform">
                <span>Explore Lane</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Lane 3: Groups */}
            <div
              onClick={() => setActiveScreen('workspace')}
              className={`p-5 rounded-xl border transition-all cursor-pointer hover:shadow-lg group ${
                isDarkMode ? 'bg-[#211510] border-orange-600/40 hover:border-orange-500' : 'bg-orange-50/50 border-orange-200 hover:border-orange-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs shadow">
                  3
                </span>
                <span className="text-[10px] uppercase font-mono font-bold text-orange-400 px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/30">
                  Groups & Links
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 flex items-center gap-1.5">
                <Network className="w-4 h-4 text-orange-400" />
                <span>Graph Clustering</span>
              </h3>
              <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Semantic clustering uncovers cross-paper agreements, contradictions, and missing connections.
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-orange-400 font-bold group-hover:translate-x-1 transition-transform">
                <span>Explore Lane</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Lane 4: Results */}
            <div
              onClick={() => setActiveScreen('workspace')}
              className={`p-5 rounded-xl border transition-all cursor-pointer hover:shadow-lg group ${
                isDarkMode ? 'bg-[#0E1E17] border-emerald-600/40 hover:border-emerald-500' : 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow">
                  4
                </span>
                <span className="text-[10px] uppercase font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                  Results Lane
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified Findings</span>
              </h3>
              <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Empirical benchmarks, verified accuracy metrics, sensitivity tests, and downloadable dossiers.
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">
                <span>Explore Lane</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>

        {/* Autonomous Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left w-full">
          {/* Feature 1 */}
          <div
            onClick={() => setActiveScreen('experiment')}
            className={`p-6 rounded-2xl border transition-all cursor-pointer hover:shadow-md ${
              isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center mb-4 text-blue-500">
              <Atom className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base mb-2">Automated Reproduction</h3>
            <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Run code pipelines, simulate GPU workloads, and step through failure logs with auto-patching suggestions before committing to costly runs.
            </p>
          </div>

          {/* Feature 2 */}
          <div
            onClick={() => setActiveScreen('memory')}
            className={`p-6 rounded-2xl border transition-all cursor-pointer hover:shadow-md ${
              isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mb-4 text-purple-400">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base mb-2">Immutable Memory Timeline</h3>
            <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Never re-test disproven hypotheses. Every run, parameter tweak, and outcome is stored in a permanent timeline with full provenance tracking.
            </p>
          </div>

          {/* Feature 3 */}
          <div
            onClick={() => setActiveScreen('workspace')}
            className={`p-6 rounded-2xl border transition-all cursor-pointer hover:shadow-md ${
              isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-4 text-[#F2A93B]">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base mb-2">Human-in-the-Loop Agents</h3>
            <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Review agent recommendations, accept or reject proposed links, pause execution anytime, and add strict constraints to guide the research.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`border-t py-6 px-6 text-xs transition-colors ${
        isDarkMode ? 'border-white/10 text-slate-400 bg-black/30' : 'border-slate-200 text-slate-500 bg-slate-100'
      }`}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-[#F2A93B]" />
            <span className="font-bold">ResearchGraph</span>
            <span>— Visual AI Research Whiteboard</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveScreen('workspace')} className="hover:text-blue-500 transition-colors">
              Whiteboard
            </button>
            <button onClick={() => setActiveScreen('experiment')} className="hover:text-blue-500 transition-colors">
              Reproduce
            </button>
            <button onClick={() => setActiveScreen('memory')} className="hover:text-blue-500 transition-colors">
              Memory
            </button>
            <button onClick={() => setActiveScreen('comparison')} className="hover:text-blue-500 transition-colors">
              Compare
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};