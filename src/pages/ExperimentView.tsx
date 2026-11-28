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
  ArrowLeft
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
    setActiveScreen,
    loadSampleProject
  } = useWorkspaceStore();

  const papers = nodes.filter((n) => n.type === 'paper' || n.type === 'code');
  const [selectedPaperId, setSelectedPaperId] = useState<string>(papers[0]?.id || '');
  const [whatIfImageSize, setWhatIfImageSize] = useState<number>(64);
  const [whatIfBatchSize, setWhatIfBatchSize] = useState<number>(8);
  const [whatIfQuantization, setWhatIfQuantization] = useState<string>('INT8');

  React.useEffect(() => {
    if (!selectedPaperId && papers.length > 0) {
      setSelectedPaperId(papers[0].id);
    }
  }, [papers, selectedPaperId]);

  const resultNodes = nodes.filter((n) => n.type === 'result');
  const baseResultNode = resultNodes[0];

  const handleRunReproduce = async () => {
    await runExperimentSequence(selectedPaperId);
  };

  const handleRunWhatIf = async () => {
    if (!baseResultNode) return;
    await runWhatIfSequence(baseResultNode.id, whatIfImageSize);
  };

  const stepLabels = [
    { key: 'setup', label: '1. Environment', icon: Layers },
    { key: 'install', label: '2. Dependencies', icon: Cpu },
    { key: 'run', label: '3. Execution', icon: Activity },
    { key: 'failure', label: '4. Intercept Issue', icon: AlertTriangle },
    { key: 'fix', label: '5. Debugger Patch', icon: Wrench },
    { key: 'result', label: '6. Verification', icon: CheckCircle2 },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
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
              <FlaskConical className="w-5 h-5 text-blue-600" />
              <span>Experiment Reproduction Engine</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated reproduction pipeline with stack trace capture and self-healing Debugger agents.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-700 hover:bg-slate-50 font-medium transition-colors shadow-sm"
          >
            View on Canvas
          </button>
        </div>

        {/* Paper Selection & Action Card */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider block">
              Target Architecture
            </span>
            <div className="flex items-center gap-3">
              {papers.length > 0 ? (
                <select
                  value={selectedPaperId}
                  onChange={(e) => setSelectedPaperId(e.target.value)}
                  disabled={isExperimentRunning}
                  className="bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-600 min-w-[320px]"
                >
                  {papers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 italic">No papers or code added yet.</span>
                  <button
                    onClick={loadSampleProject}
                    className="px-2.5 py-1 rounded bg-purple-50 text-purple-700 text-xs font-semibold hover:bg-purple-100 border border-purple-200"
                  >
                    Load Sample Project
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunReproduce}
              disabled={isExperimentRunning || papers.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm disabled:opacity-50 transition-colors"
            >
              {isExperimentRunning ? (
                <>
                  <Activity className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing in Sandbox...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Reproduce Benchmark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stepper Pipeline */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
            <span className="uppercase font-mono text-[11px] text-slate-500 tracking-wider">
              Execution Progression
            </span>
            {isExperimentRunning && (
              <span className="text-blue-600 font-mono text-[11px] font-medium">
                Step {currentExperimentStep + 1} of 6 executing...
              </span>
            )}
          </div>

          {/* Stepper Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {stepLabels.map((step, idx) => {
              const Icon = step.icon;
              const isPast = experimentSteps.length > 0 && currentExperimentStep > idx;
              const isCurrent = experimentSteps.length > 0 && currentExperimentStep === idx;
              const isFail = step.key === 'failure' && isPast;
              const isFix = step.key === 'fix' && isPast;

              let cardBg = 'bg-slate-50 border-slate-200 text-slate-500';
              if (isFail) cardBg = 'bg-rose-50 border-rose-200 text-rose-800 font-medium';
              else if (isFix) cardBg = 'bg-amber-50 border-amber-200 text-amber-800 font-medium';
              else if (isPast) cardBg = 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium';
              else if (isCurrent) cardBg = 'bg-blue-50 border-blue-400 text-blue-900 font-medium ring-1 ring-blue-400';

              return (
                <div key={step.key} className={`p-3 rounded-lg border transition-all text-left ${cardBg}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </div>
                  <p className="text-[11px] font-medium leading-tight">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Step Log Output */}
          {experimentSteps.length > 0 && (
            <div className="mt-3 p-3.5 rounded-lg bg-slate-900 font-mono text-xs space-y-2 text-slate-200">
              <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5 text-slate-100 font-medium text-xs">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sandbox Subprocess Output</span>
                </span>
                <span className="text-[10px] text-slate-400">Target Architecture: Intel Core / x86_64</span>
              </div>

              {experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">[{s.step.toUpperCase()}]</span>
                    <span className="font-semibold text-slate-100">{s.title}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] pl-4">{s.description}</p>
                  {s.error && (
                    <div className="p-2 rounded bg-rose-950/60 border border-rose-600/40 text-rose-300 text-[11px] mt-1 pl-3 font-mono">
                      <b>Stack Trace: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-2 rounded bg-amber-950/60 border border-amber-600/40 text-amber-300 text-[11px] mt-1 pl-3 font-mono">
                      <b>Debugger Fix: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-2 rounded bg-emerald-950/50 border border-emerald-600/40 text-emerald-300 text-[11px] mt-1 flex items-center justify-between font-mono">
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
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-slate-700" />
                <span>Sensitivity Analysis ("What If" Testing)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Vary experimental hyperparameters and generate a child result node linked to baseline findings.
              </p>
            </div>
            {baseResultNode && (
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                Baseline: {baseResultNode.metrics?.accuracy || '91.2%'} @ 18.4ms
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-600 font-medium flex items-center justify-between">
                <span>Resolution</span>
                <span className="text-slate-900 font-semibold">{whatIfImageSize}px</span>
              </label>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={whatIfImageSize}
                onChange={(e) => setWhatIfImageSize(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>32px</span>
                <span>128px (Base)</span>
                <span>256px</span>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-600 font-medium flex items-center justify-between">
                <span>Batch Size</span>
                <span className="text-slate-900 font-semibold">{whatIfBatchSize}</span>
              </label>
              <select
                value={whatIfBatchSize}
                onChange={(e) => setWhatIfBatchSize(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-md p-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
              >
                <option value={1}>1 (Single Stream)</option>
                <option value={8}>8 (Recommended)</option>
                <option value={16}>16 (Thermal Limit)</option>
              </select>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-600 font-medium flex items-center justify-between">
                <span>Precision</span>
                <span className="text-slate-900 font-semibold">{whatIfQuantization}</span>
              </label>
              <select
                value={whatIfQuantization}
                onChange={(e) => setWhatIfQuantization(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-md p-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
              >
                <option value="INT8">INT8 (CPU Accelerated)</option>
                <option value="FP16">FP16 Half</option>
                <option value="FP32">FP32 Full</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleRunWhatIf}
              disabled={isWhatIfRunning || !baseResultNode}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-sm disabled:opacity-50 transition-colors"
            >
              {isWhatIfRunning ? (
                <>
                  <Activity className="w-3.5 h-3.5 animate-spin" />
                  <span>Re-running Parameter Test...</span>
                </>
              ) : (
                <>
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Re-run Parameter Test & Link</span>
                </>
              )}
            </button>
          </div>

          {/* Side by side comparison cards */}
          {whatIfComparison && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-semibold text-xs text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Comparative Results</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Linked to parent on canvas</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Old Baseline */}
                <div className="p-3 rounded-md bg-white border border-slate-200 space-y-1.5 shadow-sm">
                  <span className="text-[10px] uppercase font-mono text-slate-400 font-semibold">Baseline (128px)</span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">Accuracy (mAP):</span>
                    <span className="font-semibold text-slate-900">{whatIfComparison.old.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">Latency:</span>
                    <span className="font-semibold text-slate-900">{whatIfComparison.old.latency}</span>
                  </div>
                </div>

                {/* New Variation */}
                <div className="p-3 rounded-md bg-white border border-slate-200 space-y-1.5 shadow-sm">
                  <span className="text-[10px] uppercase font-mono text-blue-600 font-semibold">
                    Variation ({whatIfComparison.new.imageSize}px)
                  </span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">Accuracy (mAP):</span>
                    <span className="font-semibold text-slate-900">{whatIfComparison.new.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">Latency:</span>
                    <span className="font-semibold text-blue-600">{whatIfComparison.new.latency}</span>
                  </div>
                </div>
              </div>

              {/* Conclusion narrative */}
              <div className="p-3 rounded bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans">
                <span className="font-semibold text-slate-900">Synthesis: </span>
                {whatIfComparison.conclusion}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
