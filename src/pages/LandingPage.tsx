import React from 'react';
import {
  Network,
  Bot,
  BrainCircuit,
  ArrowRight,
  Sparkles,
  Scale
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';

export const LandingPage: React.FC = () => {
  const { setActiveScreen } = useWorkspaceStore();

  const handleTryDemo = () => {
    setActiveScreen('workspace');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-sky-500/20 selection:text-sky-900">
      {/* Top minimal bar */}
      <header className="h-16 border-b border-slate-200 px-8 flex items-center justify-between max-w-7xl mx-auto w-full bg-white/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/20">
            <Network className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-base text-slate-900 tracking-tight">
            ResearchGraph
          </span>
        </div>

        <nav className="flex items-center gap-4 text-xs font-semibold text-slate-600">
          <button
            onClick={() => setActiveScreen('workspace')}
            className="hover:text-sky-600 transition-colors"
          >
            Whiteboard
          </button>
          <button
            onClick={() => setActiveScreen('experiment')}
            className="hover:text-sky-600 transition-colors"
          >
            Experiment Engine
          </button>
          <button
            onClick={() => setActiveScreen('memory')}
            className="hover:text-sky-600 transition-colors"
          >
            Research Memory
          </button>
          <button
            onClick={() => setActiveScreen('comparison')}
            className="hover:text-sky-600 transition-colors"
          >
            Comparison
          </button>
          <button
            onClick={handleTryDemo}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition-all shadow-md shadow-sky-600/20"
          >
            Launch Demo
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-16 flex flex-col items-center text-center space-y-8 flex-1 justify-center">
        {/* Hackathon Project Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-300 text-sky-800 text-xs font-mono font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-sky-600 animate-spin" />
          <span>Interactive Visual Research Whiteboard</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl leading-[1.15]">
          One workspace.{' '}
          <span className="bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent">
            One team of agents.
          </span>{' '}
          Smarter research.
        </h1>

        {/* One-line problem statement */}
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed font-normal">
          Tired of 50-tab browser sprawl, broken arXiv notes, and days wasted trying to replicate ML repos? ResearchGraph connects sources, automates reproduction, and gives you total human-in-the-loop control.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={handleTryDemo}
            className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-sky-600/20 active:scale-95 transition-all"
          >
            <span>Try Face Detection Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveScreen('comparison')}
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-sm font-bold transition-all shadow-sm"
          >
            <Scale className="w-4 h-4 text-slate-600" />
            <span>Why Not Notion or Zotero?</span>
          </button>
        </div>

        {/* 3 Highlight Cards (Map, Agents, Memory) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 text-left w-full">
          {/* Card 1: Interactive Knowledge Map */}
          <div
            onClick={() => setActiveScreen('workspace')}
            className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-sky-300 hover:shadow-lg cursor-pointer transition-all shadow-sm space-y-3 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Network className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 group-hover:text-sky-700 transition-colors">
              1. The Living Research Map
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Papers, GitHub code, benchmarks, questions, and hypotheses are nodes on an infinite canvas. AI clusters themes and proposes dotted relationship edges for your sign-off.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-sky-700 font-bold pt-1">
              <span>Open whiteboard</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>

          {/* Card 2: Cooperative Agent Team */}
          <div
            onClick={() => setActiveScreen('experiment')}
            className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-lg cursor-pointer transition-all shadow-sm space-y-3 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-700 transition-colors">
              2. Agent Team with Real Human Control
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Specialized agents: Reader ingests arXiv, Summarizer extracts trade-offs, Debugger fixes memory crashes. Pause, approve, reject, or redirect any action in real time.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-indigo-700 font-bold pt-1">
              <span>Watch Debugger fix OOM</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>

          {/* Card 3: Persistent Research Memory */}
          <div
            onClick={() => setActiveScreen('memory')}
            className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-lg cursor-pointer transition-all shadow-sm space-y-3 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 group-hover:text-amber-700 transition-colors">
              3. Verified Memory & "What-If"
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Never re-test dead ends. Every success, failure, and patch is indexed into an immutable timeline. Run "What If" parameter permutations with side-by-side metric diffs.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-amber-700 font-bold pt-1">
              <span>View memory timeline</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-6 px-8 text-center text-xs text-slate-500 max-w-7xl mx-auto w-full flex items-center justify-between">
        <span>ResearchGraph • Visual AI Research Whiteboard</span>
        <span>Accessible Light Theme • React + Vite + Tailwind</span>
      </footer>
    </div>
  );
};
