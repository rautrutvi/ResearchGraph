import React from 'react';
import {
  History,
  FlaskConical,
  Clock,
  ArrowLeft,
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  ShieldCheck,
  TrendingUp,
  Award
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ResearchMemoryPage: React.FC = () => {
  const { setActiveScreen, isDarkMode } = useWorkspaceStore();

  const memoryTimeline = [
    {
      id: 'mem-1',
      date: 'Step 1 • Initial Benchmark Attempt',
      title: 'Baseline Validation Run (Batch Size 32)',
      type: 'failure',
      description: 'Run encountered Out-Of-Memory (OOM) error allocating buffer on evaluation loop.',
      error: 'RuntimeError: [Allocator] out of memory allocating 3.8GB memory buffer on GPU 0',
      agent: 'Debugger-01',
      status: 'Intercepted'
    },
    {
      id: 'mem-2',
      date: 'Step 2 • Debugger Automated Remediation',
      title: 'Micro-batching & INT8 Post-Training Quantization',
      type: 'fix',
      description: 'Debugger reduced batch size from 32 to 8, applied torch.ao.quantization. Peak RAM dropped from 3.8GB to 640MB.',
      fix: 'Batch size reduced to 8 + INT8 dynamic quantization applied',
      agent: 'Debugger-01',
      status: 'Patched & Verified'
    },
    {
      id: 'mem-3',
      date: 'Step 3 • Verified Benchmark',
      title: 'Quantized INT8 Model Achieved 91.8% Accuracy at 16.4ms Latency',
      type: 'success',
      description: 'Satisfies core hardware latency constraint (< 30ms) while exceeding 90% benchmark accuracy requirement.',
      metrics: {
        accuracy: '91.8% Score',
        latency: '16.4ms',
        fps: '61 tok/s'
      },
      agent: 'Reader-01 & Debugger-01',
      status: 'Verified Optimum'
    },
    {
      id: 'mem-4',
      date: 'Step 4 • "What If" Sensitivity Analysis',
      title: 'Dimension Scaled to 64px / Sparsity: 2x Throughput Boost',
      type: 'success',
      description: 'Downscaling parameter complexity cut inference latency in half to 7.4ms (135 tok/s) with negligible 2.2% drop in accuracy.',
      metrics: {
        accuracy: '89.6% Score',
        latency: '7.4ms',
        fps: '135 tok/s'
      },
      agent: 'Clusterer-01 & Debugger-01',
      status: 'Pareto Optimum'
    }
  ];

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden select-none transition-colors ${
      isDarkMode ? 'dark bg-[#07090E] text-[#F8FAFC]' : 'light bg-[#F1F5F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-6 precision-scrollbar">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <button
                onClick={() => setActiveScreen('workspace')}
                className="text-xs font-semibold text-blue-500 hover:underline flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Canvas Lanes</span>
              </button>
            </div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
                <History className="w-6 h-6" strokeWidth={2} />
              </div>
              <span>Research Memory & Provenance Timeline</span>
            </h1>
            <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Immutable ledger of experimental milestones, intercepted failures, debugger patches, and Pareto optimums.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className={`h-9 px-4 rounded-lg font-semibold text-xs border transition-all cursor-pointer ${
              isDarkMode
                ? 'bg-white/5 border-white/20 text-white hover:bg-white/10'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            Open Whiteboard
          </button>
        </div>

        {/* Informational Callout */}
        <div className={`p-4 rounded-2xl border flex items-start gap-3 shadow-sm ${
          isDarkMode ? 'bg-[#0E1528] border-blue-500/30 text-slate-200' : 'bg-blue-50 border-blue-200 text-blue-900'
        }`}>
          <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold block">Why Research Memory Matters</span>
            <p className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
              Every parameter change and benchmark run is indexed. When other agents or collaborators join your workspace, they never re-test known dead-ends or repeat costly GPU allocation crashes.
            </p>
          </div>
        </div>

        {/* Timeline List */}
        <div className="relative pl-6 sm:pl-8 border-l-2 border-purple-500/30 space-y-6 my-6">
          {memoryTimeline.map((item, idx) => {
            const isFail = item.type === 'failure';
            const isFix = item.type === 'fix';
            const isSuccess = item.type === 'success';

            let dotColor = 'bg-emerald-500 ring-emerald-500/30';
            let badgeBg = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';

            if (isFail) {
              dotColor = 'bg-rose-500 ring-rose-500/30';
              badgeBg = 'bg-rose-500/15 text-rose-400 border-rose-500/40';
            } else if (isFix) {
              dotColor = 'bg-purple-500 ring-purple-500/30';
              badgeBg = 'bg-purple-500/15 text-purple-400 border-purple-500/40';
            }

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <span className={`absolute -left-[31px] sm:-left-[39px] top-4 w-4 h-4 rounded-full ring-4 ${dotColor}`} />

                {/* Card Container */}
                <div className={`p-5 rounded-2xl border shadow-md space-y-3 transition-all ${
                  isDarkMode
                    ? 'bg-[#0E1528] border-white/15 hover:border-white/25'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      {item.date}
                    </span>
                    <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${badgeBg}`}>
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base flex items-center gap-2">
                      {isFail && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                      {isFix && <Wrench className="w-4 h-4 text-purple-400" />}
                      {isSuccess && <Award className="w-4 h-4 text-emerald-400" />}
                      <span>{item.title}</span>
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {item.description}
                    </p>
                  </div>

                  {/* Failure Stack Box */}
                  {item.error && (
                    <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/60 font-mono text-xs text-rose-300">
                      <span className="font-bold">Error Captured: </span>
                      {item.error}
                    </div>
                  )}

                  {/* Fix Box */}
                  {item.fix && (
                    <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-500/60 font-mono text-xs text-purple-200">
                      <span className="font-bold">Remediation: </span>
                      {item.fix}
                    </div>
                  )}

                  {/* Metrics Box */}
                  {item.metrics && (
                    <div className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-4 font-mono font-bold text-xs ${
                      isDarkMode ? 'bg-[#06080F] border-emerald-500/40 text-emerald-300' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    }`}>
                      <span>Metric: {item.metrics.accuracy}</span>
                      <span>Latency: {item.metrics.latency}</span>
                      <span>Throughput: {item.metrics.fps}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Logged by: <strong className="text-white">{item.agent}</strong></span>
                    <button
                      onClick={() => setActiveScreen('experiment')}
                      className="text-blue-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <span>Re-inspect Run</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};