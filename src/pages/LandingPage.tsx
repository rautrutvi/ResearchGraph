import React from 'react';
import {
  Network,
  Bot,
  BrainCircuit,
  ArrowRight,
  Scale
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';

export const LandingPage: React.FC = () => {
  const { setActiveScreen } = useWorkspaceStore();

  const handleTryDemo = () => {
    setActiveScreen('workspace');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top minimal bar */}
      <header className="h-14 border-b border-slate-200 px-6 flex items-center justify-between max-w-6xl mx-auto w-full bg-white">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-900 flex items-center justify-center text-white">
            <Network className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm text-slate-900 tracking-tight">
            ResearchGraph
          </span>
        </div>

        <nav className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <button
            onClick={() => setActiveScreen('workspace')}
            className="hover:text-slate-900 transition-colors"
          >
            Canvas
          </button>
          <button
            onClick={() => setActiveScreen('experiment')}
            className="hover:text-slate-900 transition-colors"
          >
            Reproduce
          </button>
          <button
            onClick={() => setActiveScreen('memory')}
            className="hover:text-slate-900 transition-colors"
          >
            Memory
          </button>
          <button
            onClick={() => setActiveScreen('comparison')}
            className="hover:text-slate-900 transition-colors"
          >
            Compare
          </button>
          <button
            onClick={handleTryDemo}
            className="px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-medium transition-colors"
          >
            Launch Demo
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 py-16 flex flex-col items-center text-center space-y-6 flex-1 justify-center">
        {/* Subhead Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
          <span>AI-Powered Visual Research Whiteboard</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 max-w-3xl leading-tight">
          One workspace. One team of agents. Smarter research.
        </h1>

        {/* One-line problem statement */}
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed font-normal">
          Tired of 50-tab browser sprawl, broken arXiv notes, and days wasted trying to replicate ML repos? ResearchGraph connects sources, automates reproduction, and gives you total human-in-the-loop control.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handleTryDemo}
            className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-colors"
          >
            <span>Try Face Detection Benchmark</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveScreen('comparison')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors shadow-sm"
          >
            <Scale className="w-3.5 h-3.5 text-slate-500" />
            <span>Comparison Matrix</span>
          </button>
        </div>

        {/* 3 Highlight Cards (Map, Agents, Memory) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 text-left w-full">
          {/* Card 1: Interactive Knowledge Map */}
          <div
            onClick={() => setActiveScreen('workspace')}
            className="p-5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all space-y-2.5 group"
          >
            <div className="w-8 h-8 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
              <Network className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-900">
              1. Spatial Knowledge Map
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Papers, GitHub repos, datasets, and hypotheses are nodes on an infinite canvas. AI clusters themes and proposes candidate relationships for your sign-off.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium pt-1">
              <span>Open canvas</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>

          {/* Card 2: Cooperative Agent Team */}
          <div
            onClick={() => setActiveScreen('experiment')}
            className="p-5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all space-y-2.5 group"
          >
            <div className="w-8 h-8 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-900">
              2. Agent Fleet with Full Control
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Specialized agents read papers, extract insights, and debug crashes. Pause, approve, reject, or redirect any agent action in real time.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium pt-1">
              <span>Inspect debugger fix</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>

          {/* Card 3: Persistent Research Memory */}
          <div
            onClick={() => setActiveScreen('memory')}
            className="p-5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all space-y-2.5 group"
          >
            <div className="w-8 h-8 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-900">
              3. Verified Memory & "What-If"
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Never re-test dead ends. Every success, failure, and patch is indexed into an immutable timeline. Run "What If" sensitivity tests with side-by-side metric diffs.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium pt-1">
              <span>View memory timeline</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-400 max-w-6xl mx-auto w-full flex items-center justify-between">
        <span>ResearchGraph • Visual AI Research Whiteboard</span>
        <span>Formal & Accessible Interface</span>
      </footer>
    </div>
  );
};
