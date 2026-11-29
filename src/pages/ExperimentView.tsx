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
    loadSampleProject,
    isDarkMode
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
    <div className={`flex flex-col h-screen w-screen overflow-hidden select-none transition-colors ${
      isDarkMode ? 'dark bg-[#0B0E17] text-[#F8FAFC]' : 'light bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6 precision-scrollbar">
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
              <FlaskConical className="w-5 h-5 text-accent-amber" strokeWidth={1.75} />
              <span>Experiment Reproduction Engine</span>
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              Automated reproduction pipeline with stack trace capture and self-healing Debugger agents.
            </p>
          </div>

          <button
            onClick={() => setActiveScreen('workspace')}
            className="h-8 px-3 rounded-card bg-transparent border border-border-strong text-xs text-text-muted hover:text-text hover:bg-surface-3 font-medium transition-colors"
          >
            View on Canvas
          </button>
        </div>

        {/* Paper Selection & Action Card */}
        <div className="p-4 rounded-panel bg-surface border border-border flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider block">
              Target Architecture
            </span>
            <div className="flex items-center gap-3">
              {papers.length > 0 ? (
                <select
                  value={selectedPaperId}
                  onChange={(e) => setSelectedPaperId(e.target.value)}
                  disabled={isExperimentRunning}
                  className="bg-surface-2 border border-border rounded-card px-3 py-1.5 text-xs text-text font-medium focus:outline-none focus:border-accent-amber min-w-[320px]"
                >
                  {papers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-faint italic">No sources added yet.</span>
                  <button
                    onClick={loadSampleProject}
                    className="h-7 px-2.5 rounded-card bg-surface-2 text-text-muted text-xs font-medium hover:text-text border border-border-strong"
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
              className="h-8 flex items-center gap-2 px-4 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg font-medium text-xs disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isExperimentRunning ? (
                <>
                  <Activity className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing in Sandbox...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-bg" strokeWidth={1.75} />
                  <span>Reproduce Benchmark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stepper Pipeline */}
        <div className="p-4 rounded-panel bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-text">
            <span className="uppercase font-mono text-[11px] text-text-muted tracking-wider">
              Execution Progression
            </span>
            {isExperimentRunning && (
              <span className="text-accent-amber font-mono text-[11px] font-medium">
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

              let cardBg = 'bg-surface-2 border-border text-text-faint';
              if (isFail) cardBg = 'bg-surface-2 border-accent-coral text-accent-coral font-medium';
              else if (isFix) cardBg = 'bg-surface-2 border-accent-orchid text-accent-orchid font-medium';
              else if (isPast) cardBg = 'bg-surface-2 border-accent-green text-accent-green font-medium';
              else if (isCurrent) cardBg = 'bg-surface-3 border-accent-amber text-text font-medium ring-1 ring-accent-amber';

              return (
                <div key={step.key} className={`p-3 rounded-card border transition-colors text-left ${cardBg}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-accent-green" strokeWidth={2} />}
                  </div>
                  <p className="text-[11px] font-medium leading-tight">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Step Log Output */}
          {experimentSteps.length > 0 && (
            <div className="mt-3 p-3.5 rounded-card bg-surface-2 font-mono text-xs space-y-2 text-text border border-border">
              <div className="flex items-center justify-between text-text-muted border-b border-border pb-2">
                <span className="flex items-center gap-1.5 text-text font-medium text-xs">
                  <Terminal className="w-3.5 h-3.5 text-accent-green" strokeWidth={1.75} />
                  <span>Sandbox Subprocess Output</span>
                </span>
                <span className="text-[10px] text-text-faint">Target Architecture: Linux / x86_64</span>
              </div>

              {experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-text-faint">[{s.step.toUpperCase()}]</span>
                    <span className="font-semibold text-text">{s.title}</span>
                  </div>
                  <p className="text-text-muted text-[11px] pl-4">{s.description}</p>
                  {s.error && (
                    <div className="p-2 rounded-card bg-surface border border-accent-coral/40 text-accent-coral text-[11px] mt-1 pl-3 font-mono">
                      <b>Stack Trace: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-2 rounded-card bg-surface border border-accent-orchid/40 text-accent-orchid text-[11px] mt-1 pl-3 font-mono">
                      <b>Debugger Fix: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-2 rounded-card bg-surface border border-accent-green/40 text-text text-[11px] mt-1 flex items-center justify-between font-mono">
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
        <div className="p-4 rounded-panel bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-text flex items-center gap-2">
                <Sliders className="w-4 h-4 text-text-muted" strokeWidth={1.75} />
                <span>Sensitivity Analysis ("What If" Testing)</span>
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Vary experimental hyperparameters and generate a child result node linked to baseline findings.
              </p>
            </div>
            {baseResultNode && (
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-surface-2 text-text-muted border border-border">
                Baseline: {baseResultNode.metrics?.accuracy || '91.2%'} @ 18.4ms
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-surface-2 p-3 rounded-card border border-border space-y-1.5">
              <label className="text-[11px] font-mono text-text-muted font-medium flex items-center justify-between">
                <span>Resolution</span>
                <span className="text-text font-semibold">{whatIfImageSize}px</span>
              </label>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={whatIfImageSize}
                onChange={(e) => setWhatIfImageSize(Number(e.target.value))}
                className="w-full accent-[#F2A93B] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-text-faint font-mono">
                <span>32px</span>
                <span>128px (Base)</span>
                <span>256px</span>
              </div>
            </div>

            <div className="bg-surface-2 p-3 rounded-card border border-border space-y-1.5">
              <label className="text-[11px] font-mono text-text-muted font-medium flex items-center justify-between">
                <span>Batch Size</span>
                <span className="text-text font-semibold">{whatIfBatchSize}</span>
              </label>
              <select
                value={whatIfBatchSize}
                onChange={(e) => setWhatIfBatchSize(Number(e.target.value))}
                className="w-full bg-surface border border-border rounded-card p-1.5 text-xs text-text focus:outline-none focus:border-accent-amber"
              >
                <option value={1}>1 (Single Stream)</option>
                <option value={8}>8 (Recommended)</option>
                <option value={16}>16 (Thermal Limit)</option>
              </select>
            </div>

            <div className="bg-surface-2 p-3 rounded-card border border-border space-y-1.5">
              <label className="text-[11px] font-mono text-text-muted font-medium flex items-center justify-between">
                <span>Precision</span>
                <span className="text-text font-semibold">{whatIfQuantization}</span>
              </label>
              <select
                value={whatIfQuantization}
                onChange={(e) => setWhatIfQuantization(e.target.value)}
                className="w-full bg-surface border border-border rounded-card p-1.5 text-xs text-text focus:outline-none focus:border-accent-amber"
              >
                <option value="INT8">INT8 (Accelerated)</option>
                <option value="FP16">FP16 Half</option>
                <option value="FP32">FP32 Full</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleRunWhatIf}
              disabled={isWhatIfRunning || !baseResultNode}
              className="h-8 flex items-center gap-2 px-4 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg font-medium text-xs disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isWhatIfRunning ? (
                <>
                  <Activity className="w-3.5 h-3.5 animate-spin" />
                  <span>Re-running Parameter Test...</span>
                </>
              ) : (
                <>
                  <Sliders className="w-3.5 h-3.5 text-bg" strokeWidth={1.75} />
                  <span>Re-run Parameter Test & Link</span>
                </>
              )}
            </button>
          </div>

          {/* Side by side comparison cards */}
          {whatIfComparison && (
            <div className="p-4 rounded-card bg-surface-2 border border-border space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-semibold text-xs text-text flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-accent-green" strokeWidth={1.75} />
                  <span>Comparative Results</span>
                </span>
                <span className="text-[10px] text-text-faint font-mono">Linked to parent on canvas</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Old Baseline */}
                <div className="p-3 rounded-card bg-surface border border-border space-y-1.5">
                  <span className="text-[10px] uppercase font-mono text-text-faint font-semibold">Baseline (128px)</span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-text-muted">Accuracy (mAP):</span>
                    <span className="font-semibold text-text">{whatIfComparison.old.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-text-muted">Latency:</span>
                    <span className="font-semibold text-text">{whatIfComparison.old.latency}</span>
                  </div>
                </div>

                {/* New Variation */}
                <div className="p-3 rounded-card bg-surface border border-border space-y-1.5">
                  <span className="text-[10px] uppercase font-mono text-accent-amber font-semibold">
                    Variation ({whatIfComparison.new.imageSize}px)
                  </span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-text-muted">Accuracy (mAP):</span>
                    <span className="font-semibold text-text">{whatIfComparison.new.accuracy}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-text-muted">Latency:</span>
                    <span className="font-semibold text-accent-green">{whatIfComparison.new.latency}</span>
                  </div>
                </div>
              </div>

              {/* Conclusion narrative */}
              <div className="p-3 rounded-card bg-surface border border-border text-xs text-text-muted leading-relaxed font-sans">
                <span className="font-semibold text-text">Synthesis: </span>
                {whatIfComparison.conclusion}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
