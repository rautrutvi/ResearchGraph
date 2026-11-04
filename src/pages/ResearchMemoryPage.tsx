import React from 'react';
import {
  History,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Sparkles,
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
      title: 'CUDA/CPU Baseline Execution (Batch Size 32)',
      type: 'failure',
      description: 'Run crashed with Out-Of-Memory (OOM) error allocating 3.8GB memory buffer on WiderFace validation loop.',
      error: 'RuntimeError: [CPU allocator] out of memory allocating 3.8GB memory buffer',
      agent: 'Debugger-01',
      nodeId: 'node-fail',
      status: 'Captured & Diagnosed'
    },
    {
      id: 'mem-2',
      date: 'Step 2 • Debugger Automated Remediation',
      title: 'Micro-batching & INT8 Post-Training Dynamic Quantization',
      type: 'fix',
      description: 'Debugger reduced batch size from 32 to 8, enabled torch.ao.quantization and OpenVINO INT8 CPU execution engine. Peak RAM dropped from 3.8GB to 640MB.',
      fix: 'Reduced batch size to 8 + torch.quantization.quantize_dynamic applied',
      agent: 'Debugger-01',
      nodeId: 'node-fix',
      status: 'Verified & Patched'
    },
    {
      id: 'mem-3',
      date: 'Step 3 • Verified SOTA Benchmark',
      title: 'YOLO-Face INT8 Achieved 91.2% AP at 18.4ms Latency',
      type: 'success',
      description: 'Satisfies core laptop CPU latency constraint (< 25ms per frame) while exceeding 88% AP accuracy requirement.',
      metrics: {
        accuracy: '91.2% mAP',
        latency: '18.4ms / frame',
        fps: '54 FPS'
      },
      agent: 'Reader-01 & Debugger-01',
      nodeId: 'node-res-1',
      status: 'Goal Met'
    },
    {
      id: 'mem-4',
      date: 'Step 4 • "What If" Resolution Downscaling',
      title: 'Input Dimension Reduced to 64x64: 2x FPS Boost',
      type: 'success',
      description: 'Downscaling input resolution cut inference latency in half to 9.2ms (108 FPS!) with only a negligible 2.8% loss in small face detection recall.',
      metrics: {
        accuracy: '88.4% mAP',
        latency: '9.2ms / frame',
        fps: '108 FPS'
      },
      agent: 'Clusterer-01 & Debugger-01',
      nodeId: 'node-res-whatif',
      status: 'Discovered Pareto Optimum'
    }
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-8">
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
              <History className="w-6 h-6 text-amber-600" />
              <span>Research Memory & Knowledge Timeline</span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Immutable historical registry of experiments, diagnostic stack traces, debugger fixes, and verified findings.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-700 hover:bg-slate-100 font-bold shadow-sm transition-colors"
          >
            Open Whiteboard Canvas
          </button>
        </div>

        {/* Suggested Next Experiment Card */}
        <div className="p-6 rounded-3xl bg-white border border-sky-300 shadow-md relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Sparkles className="w-28 h-28 text-sky-600" />
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-sky-100 text-sky-700">
                <Lightbulb className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono uppercase tracking-wider font-extrabold text-sky-700">
                AI Agent Fleet Recommendation
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Suggested Next Experiment: Structured Kernel Pruning on BlazeFace 5x5 Modules
            </h3>

            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed font-normal">
              Based on the memory timeline, INT8 YOLO-Face achieved 18.4ms latency. However, BlazeFace's 5x5 depthwise convolution architecture has 60% lower theoretical FLOPs. Synthesizing BlazeFace with our validated INT8 quantization pipeline is predicted to reach <b className="text-emerald-700 font-bold">5.8ms per frame (&gt;170 FPS)</b> with &gt;86% AP.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={() => setActiveScreen('experiment')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Launch Recommended Experiment</span>
              </button>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase font-mono tracking-wider text-slate-700 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Experiment History & Interventions</span>
          </h2>

          <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-6">
            {memoryTimeline.map((item) => {
              const isFail = item.type === 'failure';
              const isFix = item.type === 'fix';

              let badgeIcon = CheckCircle2;
              let badgeColor = 'text-emerald-800 bg-emerald-100 border-emerald-300';
              if (isFail) {
                badgeIcon = AlertTriangle;
                badgeColor = 'text-rose-800 bg-rose-100 border-rose-300';
              } else if (isFix) {
                badgeIcon = Wrench;
                badgeColor = 'text-amber-800 bg-amber-100 border-amber-300';
              }

              const Icon = badgeIcon;

              return (
                <div key={item.id} className="relative group">
                  {/* Timeline bullet dot */}
                  <div
                    className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border flex items-center justify-center shadow-sm ${badgeColor}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>

                  {/* Card */}
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all space-y-2.5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500 font-semibold">{item.date}</span>
                      <span className={`text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
                        {item.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900">{item.title}</h3>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal">{item.description}</p>

                    {item.error && (
                      <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 font-mono text-xs">
                        <span className="font-bold">Error Captured: </span>
                        {item.error}
                      </div>
                    )}

                    {item.fix && (
                      <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                        <span className="font-bold">Debugger Resolution: </span>
                        {item.fix}
                      </div>
                    )}

                    {item.metrics && (
                      <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <span className="text-[10px] text-slate-500 font-semibold block">Accuracy</span>
                          <span className="font-bold text-emerald-800">{item.metrics.accuracy}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <span className="text-[10px] text-slate-500 font-semibold block">Latency</span>
                          <span className="font-bold text-sky-800">{item.metrics.latency}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <span className="text-[10px] text-slate-500 font-semibold block">Throughput</span>
                          <span className="font-bold text-slate-800">{item.metrics.fps}</span>
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono">Attributed to: {item.agent}</span>
                      <button
                        onClick={() => {
                          setActiveScreen('workspace');
                        }}
                        className="text-sky-700 hover:text-sky-900 flex items-center gap-1 font-bold"
                      >
                        <span>Locate on Canvas</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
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
