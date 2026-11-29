import React from 'react';
import {
  History,
  FlaskConical,
  Clock,
  ArrowLeft,
  Lightbulb,
  ArrowRight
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
      error: 'RuntimeError: [Allocator] out of memory allocating 3.8GB memory buffer',
      agent: 'Debugger-01',
      status: 'Diagnosed'
    },
    {
      id: 'mem-2',
      date: 'Step 2 • Debugger Automated Remediation',
      title: 'Micro-batching & INT8 Post-Training Quantization',
      type: 'fix',
      description: 'Debugger reduced batch size from 32 to 8, applied torch.ao.quantization. Peak RAM dropped from 3.8GB to 640MB.',
      fix: 'Batch size reduced to 8 + INT8 dynamic quantization applied',
      agent: 'Debugger-01',
      status: 'Patched'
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
      status: 'Verified'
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
      isDarkMode ? 'dark bg-[#0B0E17] text-[#F8FAFC]' : 'light bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-6 precision-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setActiveScreen('workspace')}
                className="text-xs font-medium text-text-muted hover:text-text flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Canvas</span>
              </button>
            </div>
            <h1 className="text-xl font-semibold text-text flex items-center gap-2">
              <History className="w-5 h-5 text-accent-amber" strokeWidth={1.75} />
              <span>Research Memory & Timeline</span>
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              Historical registry of experimental milestones, intercepted failures, debugger fixes, and verified metrics.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="h-8 px-3 rounded-card bg-transparent border border-border-strong text-xs text-text-muted hover:text-text hover:bg-surface-3 font-medium transition-colors"
          >
            Open Canvas
          </button>
        </div>

        {/* Suggested Next Experiment Card */}
        <div className="p-4 rounded-panel bg-surface border border-border space-y-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-accent-amber" strokeWidth={1.75} />
            <span className="text-[11px] uppercase font-mono font-semibold tracking-wider text-text-muted">
              Agent Recommendation
            </span>
          </div>

          <h3 className="text-sm font-medium text-text">
            Suggested Next Experiment: Structured Kernel Pruning on Attention Modules
          </h3>

          <p className="text-xs text-text-muted leading-relaxed font-normal">
            Based on the memory timeline, INT8 quantization achieved 16.4ms latency. Next step: synthesize structured kernel sparsity with our validated INT8 quantization pipeline to target <span className="font-semibold text-text">5.8ms per token (&gt;170 tok/s)</span> with &gt;90% accuracy.
          </p>

          <div className="pt-1">
            <button
              onClick={() => setActiveScreen('experiment')}
              className="h-8 flex items-center gap-1.5 px-3 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg font-medium text-xs transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5 text-bg" strokeWidth={1.75} />
              <span>Launch Recommended Experiment</span>
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase font-mono tracking-wider text-text-muted flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />
            <span>Experiment Log</span>
          </h2>

          <div className="space-y-3">
            {memoryTimeline.map((item) => {
              const isFail = item.type === 'failure';
              const isFix = item.type === 'fix';

              let badgeColor = 'text-accent-green bg-surface-2 border-accent-green/40';
              let badgeText = 'Success';
              if (isFail) {
                badgeColor = 'text-accent-coral bg-surface-2 border-accent-coral/40';
                badgeText = 'Failure';
              } else if (isFix) {
                badgeColor = 'text-accent-orchid bg-surface-2 border-accent-orchid/40';
                badgeText = 'Fix Applied';
              }

              return (
                <div key={item.id} className="p-4 rounded-panel bg-surface border border-border space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-text-faint">{item.date}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeColor}`}>
                      {badgeText}: {item.status}
                    </span>
                  </div>

                  <h3 className="font-medium text-xs text-text">{item.title}</h3>
                  <p className="text-xs text-text-muted leading-relaxed font-normal">{item.description}</p>

                  {item.error && (
                    <div className="p-2.5 rounded-card bg-surface-2 border border-accent-coral/40 text-accent-coral font-mono text-xs">
                      <span className="font-semibold">Captured Exception: </span>
                      {item.error}
                    </div>
                  )}

                  {item.fix && (
                    <div className="p-2.5 rounded-card bg-surface-2 border border-accent-orchid/40 text-accent-orchid font-mono text-xs">
                      <span className="font-semibold">Applied Patch: </span>
                      {item.fix}
                    </div>
                  )}

                  {item.metrics && (
                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                      <div className="p-2 rounded-card bg-surface-2 border border-border text-center">
                        <span className="text-[10px] text-text-faint block uppercase">Accuracy</span>
                        <span className="font-semibold text-text">{item.metrics.accuracy}</span>
                      </div>
                      <div className="p-2 rounded-card bg-surface-2 border border-border text-center">
                        <span className="text-[10px] text-text-faint block uppercase">Latency</span>
                        <span className="font-semibold text-text">{item.metrics.latency}</span>
                      </div>
                      <div className="p-2 rounded-card bg-surface-2 border border-border text-center">
                        <span className="text-[10px] text-text-faint block uppercase">Throughput</span>
                        <span className="font-semibold text-text">{item.metrics.fps}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-text-faint">
                    <span className="font-mono">Agent: {item.agent}</span>
                    <button
                      onClick={() => setActiveScreen('workspace')}
                      className="text-accent-amber hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Locate on Canvas</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
