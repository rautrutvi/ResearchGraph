import React from 'react';
import {
  History,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  ArrowRight,
  FlaskConical,
  Clock,
  ArrowLeft,
  Lightbulb
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ResearchMemoryPage: React.FC = () => {
  const { setActiveScreen } = useWorkspaceStore();

  const memoryTimeline = [
    {
      id: 'mem-1',
      date: 'Step 1 • Initial Benchmark Attempt',
      title: 'Baseline Execution on WiderFace',
      type: 'failure',
      description: 'Run encountered Out-Of-Memory (OOM) error allocating buffer on CPU validation loop.',
      error: 'RuntimeError: [CPU allocator] out of memory allocating 3.8GB memory buffer',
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
      title: 'YOLO-Face INT8 Achieved 91.2% AP at 18.4ms Latency',
      type: 'success',
      description: 'Satisfies core laptop CPU latency constraint (< 25ms per frame) while exceeding 88% AP accuracy requirement.',
      metrics: {
        accuracy: '91.2% mAP',
        latency: '18.4ms / frame',
        fps: '54 FPS'
      },
      agent: 'Reader-01 & Debugger-01',
      status: 'Verified'
    },
    {
      id: 'mem-4',
      date: 'Step 4 • "What If" Resolution Downscaling',
      title: 'Input Dimension Reduced to 64x64: 2x FPS Boost',
      type: 'success',
      description: 'Downscaling input resolution cut inference latency in half to 9.2ms (108 FPS) with negligible 2.8% loss in small face detection recall.',
      metrics: {
        accuracy: '88.4% mAP',
        latency: '9.2ms / frame',
        fps: '108 FPS'
      },
      agent: 'Clusterer-01 & Debugger-01',
      status: 'Pareto Optimum'
    }
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-6">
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
              <History className="w-5 h-5 text-slate-700" />
              <span>Research Memory & Timeline</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Historical registry of experimental milestones, intercepted failures, debugger fixes, and verified metrics.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-700 hover:bg-slate-50 font-medium shadow-sm transition-colors"
          >
            Open Canvas
          </button>
        </div>

        {/* Suggested Next Experiment Card */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span className="text-[11px] uppercase font-mono font-semibold tracking-wider text-slate-500">
              Agent Recommendation
            </span>
          </div>

          <h3 className="text-sm font-semibold text-slate-900">
            Suggested Next Experiment: Structured Kernel Pruning on BlazeFace 5x5 Modules
          </h3>

          <p className="text-xs text-slate-600 leading-relaxed font-normal">
            Based on the memory timeline, INT8 YOLO-Face achieved 18.4ms latency. However, BlazeFace's 5x5 depthwise convolution architecture has 60% lower theoretical FLOPs. Synthesizing BlazeFace with our validated INT8 quantization pipeline is predicted to reach <span className="font-semibold text-slate-900">5.8ms per frame (&gt;170 FPS)</span> with &gt;86% AP.
          </p>

          <div className="pt-1">
            <button
              onClick={() => setActiveScreen('experiment')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Launch Recommended Experiment</span>
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase font-mono tracking-wider text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Experiment Log</span>
          </h2>

          <div className="space-y-3">
            {memoryTimeline.map((item) => {
              const isFail = item.type === 'failure';
              const isFix = item.type === 'fix';

              let badgeColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
              let badgeText = 'Success';
              if (isFail) {
                badgeColor = 'text-rose-700 bg-rose-50 border-rose-200';
                badgeText = 'Failure';
              } else if (isFix) {
                badgeColor = 'text-amber-700 bg-amber-50 border-amber-200';
                badgeText = 'Fix Applied';
              }

              return (
                <div key={item.id} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-slate-400 font-medium">{item.date}</span>
                    <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${badgeColor}`}>
                      {badgeText}: {item.status}
                    </span>
                  </div>

                  <h3 className="font-semibold text-xs text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{item.description}</p>

                  {item.error && (
                    <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-800 font-mono text-xs">
                      <span className="font-semibold">Captured Exception: </span>
                      {item.error}
                    </div>
                  )}

                  {item.fix && (
                    <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-mono text-xs">
                      <span className="font-semibold">Applied Patch: </span>
                      {item.fix}
                    </div>
                  )}

                  {item.metrics && (
                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                      <div className="p-2 rounded bg-slate-50 border border-slate-200 text-center">
                        <span className="text-[9px] text-slate-400 block font-medium uppercase">Accuracy</span>
                        <span className="font-semibold text-slate-900">{item.metrics.accuracy}</span>
                      </div>
                      <div className="p-2 rounded bg-slate-50 border border-slate-200 text-center">
                        <span className="text-[9px] text-slate-400 block font-medium uppercase">Latency</span>
                        <span className="font-semibold text-slate-900">{item.metrics.latency}</span>
                      </div>
                      <div className="p-2 rounded bg-slate-50 border border-slate-200 text-center">
                        <span className="text-[9px] text-slate-400 block font-medium uppercase">Throughput</span>
                        <span className="font-semibold text-slate-900">{item.metrics.fps}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono">Agent: {item.agent}</span>
                    <button
                      onClick={() => setActiveScreen('workspace')}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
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
