import React, { useState } from 'react';
import {
  FlaskConical,
  Play,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Cpu,
  Terminal,
  Activity,
  Layers,
  Sliders,
  TrendingUp,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ExperimentView: React.FC = () => {
  const {
    nodes,
    isExperimentRunning,
    currentExperimentStep,
    experimentSteps,
    runExperimentSequence,
    runWhatIfSequence,
    whatIfComparison,
    isWhatIfRunning,
    setActiveScreen
  } = useWorkspaceStore();

  const [selectedPaperId, setSelectedPaperId] = useState<string>('node-p1');
  const [whatIfImageSize, setWhatIfImageSize] = useState<number>(64);
  const [whatIfBatchSize, setWhatIfBatchSize] = useState<number>(8);
  const [whatIfQuantization, setWhatIfQuantization] = useState<string>('INT8');

  const papers = nodes.filter((n) => n.type === 'paper');

  const resultNodes = nodes.filter((n) => n.type === 'result');
  const baseResultNode = resultNodes.find((n) => n.id === 'node-res-1') || resultNodes[0];

  const handleRunReproduce = async () => {
    await runExperimentSequence(selectedPaperId);
  };

  const handleRunWhatIf = async () => {
    if (!baseResultNode) return;
    await runWhatIfSequence(baseResultNode.id, whatIfImageSize);
  };

  const stepLabels = [
    { key: 'setup', label: '1. Setup Env', icon: Layers },
    { key: 'install', label: '2. Dependencies', icon: Cpu },
    { key: 'run', label: '3. Execution', icon: Activity },
    { key: 'failure', label: '4. Intercept Failure', icon: AlertTriangle },
    { key: 'fix', label: '5. Debugger Fix', icon: Wrench },
    { key: 'result', label: '6. SOTA Verified', icon: CheckCircle2 },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-6xl mx-auto w-full space-y-6">
        {/* Breadcrumb / Header */}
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
              <FlaskConical className="w-6 h-6 text-emerald-600" />
              <span>Experiment Reproduction Engine</span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Auto-reproduce candidate architectures with synthetic sandboxed execution and self-healing Debugger agents.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-700 hover:bg-slate-100 font-bold transition-colors shadow-sm"
          >
            View on Whiteboard Canvas
          </button>
        </div>

        {/* Paper Selection & Action Banner */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase text-slate-500 font-bold tracking-wider">
              Target Architecture
            </span>
            <div className="flex items-center gap-3">
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                disabled={isExperimentRunning}
                className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-500 min-w-[320px]"
              >
                {papers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunReproduce}
              disabled={isExperimentRunning}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isExperimentRunning ? (
                <>
                  <Activity className="w-4 h-4 animate-spin text-white" />
                  <span>Reproducing in Sandbox...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Reproduce Benchmark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Multi-step progress pipeline */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span className="flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Activity className="w-4 h-4 text-sky-600" />
              <span>Step-by-Step Reproduction Pipeline</span>
            </span>
            {isExperimentRunning && (
              <span className="text-emerald-700 font-mono text-[11px] font-bold animate-pulse">
                Agent executing step {currentExperimentStep + 1} of 6...
              </span>
            )}
          </div>

          {/* Stepper bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {stepLabels.map((step, idx) => {
              const Icon = step.icon;
              const isPast = experimentSteps.length > 0 && currentExperimentStep > idx;
              const isCurrent = experimentSteps.length > 0 && currentExperimentStep === idx;
              const isFail = step.key === 'failure' && isPast;
              const isFix = step.key === 'fix' && isPast;

              let cardBg = 'bg-slate-50 border-slate-200 text-slate-500';
              if (isFail) cardBg = 'bg-rose-50 border-rose-300 text-rose-800 font-bold';
              else if (isFix) cardBg = 'bg-amber-50 border-amber-300 text-amber-900 font-bold';
              else if (isPast) cardBg = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
              else if (isCurrent) cardBg = 'bg-sky-50 border-sky-400 text-sky-900 ring-2 ring-sky-300 font-bold';

              return (
                <div key={step.key} className={`p-3 rounded-2xl border transition-all text-left shadow-sm ${cardBg}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className="w-4 h-4" />
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                  </div>
                  <p className="font-bold text-[11px] leading-tight">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Step Log Output */}
          {experimentSteps.length > 0 && (
            <div className="mt-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-xs space-y-2 text-slate-200">
              <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5 text-slate-100 font-semibold">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sandbox Execution Console</span>
                </span>
                <span className="text-[10px] text-slate-400">Subprocess PID: 14022 • Target: CPU</span>
              </div>

              {experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">[{s.step.toUpperCase()}]</span>
                    <span className="font-semibold text-slate-100">{s.title}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] pl-4">{s.description}</p>
                  {s.error && (
                    <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-[11px] mt-1 pl-4">
                      <b>Captured Stack Trace: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-300 text-[11px] mt-1 pl-4">
                      <b>Debugger Patch: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-[11px] mt-1 flex items-center justify-between font-bold">
                      <span>Accuracy: {s.metrics.accuracy}</span>
                      <span>Latency: {s.metrics.latency}</span>
                      <span>Throughput: {s.metrics.throughput}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* "What If" Parameter Variation Box */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-sky-600" />
                <span>"What If" Parameter Variation Testing</span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Alter hyperparameters to discover new trade-offs. Creates a linked comparison node on the whiteboard canvas.
              </p>
            </div>
            {baseResultNode && (
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                Baseline: {baseResultNode.metrics?.accuracy || '91.2%'} @ 18.4ms
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono uppercase text-slate-600 font-bold flex items-center justify-between">
                <span>Input Image Size</span>
                <span className="text-sky-700 font-extrabold">{whatIfImageSize}px</span>
              </label>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={whatIfImageSize}
                onChange={(e) => setWhatIfImageSize(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>32px (Speed)</span>
                <span>128px (Base)</span>
                <span>256px (AP)</span>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono uppercase text-slate-600 font-bold flex items-center justify-between">
                <span>Batch Size</span>
                <span className="text-sky-700 font-extrabold">{whatIfBatchSize}</span>
              </label>
              <select
                value={whatIfBatchSize}
                onChange={(e) => setWhatIfBatchSize(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-xl p-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:border-sky-500"
              >
                <option value={1}>1 (Realtime Single Stream)</option>
                <option value={8}>8 (Debugger Recommended)</option>
                <option value={16}>16 (Near Thermal Limit)</option>
              </select>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono uppercase text-slate-600 font-bold flex items-center justify-between">
                <span>Quantization</span>
                <span className="text-sky-700 font-extrabold">{whatIfQuantization}</span>
              </label>
              <select
                value={whatIfQuantization}
                onChange={(e) => setWhatIfQuantization(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:border-sky-500"
              >
                <option value="INT8">INT8 Dynamic (CPU Accelerated)</option>
                <option value="FP16">FP16 Half Precision</option>
                <option value="FP32">FP32 Full Precision</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleRunWhatIf}
              disabled={isWhatIfRunning || !baseResultNode}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isWhatIfRunning ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  <span>Re-running What-If Parameter Test...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Re-run "What If" & Link on Canvas</span>
                </>
              )}
            </button>
          </div>

          {/* Side by side comparison cards */}
          {whatIfComparison && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Empirical Result Comparison: Baseline vs What-If</span>
                </span>
                <span className="text-[10px] text-sky-800 font-mono font-bold">Linked to parent node</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Old Baseline */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-sm">
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Baseline (Image 128px)</span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-600">Accuracy (mAP):</span>
                    <span className="font-bold text-slate-900">{whatIfComparison.old.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-600">Latency:</span>
                    <span className="font-bold text-slate-900">{whatIfComparison.old.latency}</span>
                  </div>
                </div>

                {/* New Variation */}
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-2 shadow-sm">
                  <span className="text-[10px] uppercase font-mono text-emerald-900 font-bold">
                    What-If Variation (Image {whatIfComparison.new.imageSize}px)
                  </span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-700 font-semibold">Accuracy (mAP):</span>
                    <span className="font-extrabold text-emerald-900">{whatIfComparison.new.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-700 font-semibold">Latency:</span>
                    <span className="font-extrabold text-sky-900">{whatIfComparison.new.latency}</span>
                  </div>
                </div>
              </div>

              {/* Conclusion narrative */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans shadow-sm">
                <span className="font-bold text-sky-800">Automated Synthesis: </span>
                {whatIfComparison.conclusion}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
