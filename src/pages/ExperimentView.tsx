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
  Sparkles,
  Zap,
  Info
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
      isDarkMode ? 'dark bg-[#07090E] text-[#F8FAFC]' : 'light bg-[#F1F5F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-5xl mx-auto w-full space-y-6 precision-scrollbar">
        {/* Breadcrumb Header */}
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
              <div className="p-2 rounded-xl bg-[#F2A93B]/20 text-[#F2A93B] border border-[#F2A93B]/40">
                <FlaskConical className="w-6 h-6" strokeWidth={2} />
              </div>
              <span>Experiment Reproduction Engine</span>
            </h1>
            <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Automated sandbox runner with stack trace interception, memory profiling, and self-healing Debugger agents.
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

        {/* Paper Selection & Action Card */}
        <div className={`p-5 rounded-2xl border shadow-md flex flex-wrap items-center justify-between gap-4 ${
          isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
        }`}>
          <div className="space-y-1.5">
            <span className="text-[11px] uppercase font-bold font-mono text-[#F2A93B] tracking-wider block">
              TARGET PAPER / CODEBASE
            </span>
            <div className="flex items-center gap-3">
              {papers.length > 0 ? (
                <select
                  value={selectedPaperId}
                  onChange={(e) => setSelectedPaperId(e.target.value)}
                  disabled={isExperimentRunning}
                  className={`border rounded-lg px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#F2A93B] min-w-[320px] ${
                    isDarkMode ? 'bg-[#162038] border-white/20 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'
                  }`}
                >
                  {papers.map((p) => (
                    <option key={p.id} value={p.id} className={isDarkMode ? 'bg-[#0E1528]' : 'bg-white'}>
                      {p.title}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 italic">No papers loaded in pipeline.</span>
                  <button
                    onClick={loadSampleProject}
                    className="h-8 px-3 rounded-lg bg-[#F2A93B] text-[#14161B] text-xs font-bold hover:brightness-110 shadow"
                  >
                    Load Sample Project
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleRunReproduce}
            disabled={isExperimentRunning || papers.length === 0}
            className="h-10 flex items-center gap-2 px-6 rounded-xl font-bold text-xs disabled:opacity-50 transition-all shadow-lg cursor-pointer hover:brightness-110"
            style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
          >
            {isExperimentRunning ? (
              <>
                <Activity className="w-4 h-4 animate-spin text-[#14161B]" />
                <span>Simulating Sandbox Run...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-[#14161B]" strokeWidth={2.5} />
                <span>Run Reproduction & Fix</span>
              </>
            )}
          </button>
        </div>

        {/* Stepper Pipeline Progression */}
        <div className={`p-5 rounded-2xl border shadow-md space-y-4 ${
          isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="uppercase font-mono text-xs font-bold tracking-wider text-blue-400">
              EXECUTION PROGRESSION
            </span>
            {isExperimentRunning && (
              <span className="text-[#F2A93B] font-mono text-xs font-bold animate-pulse">
                Step {currentExperimentStep + 1} of 6 in progress...
              </span>
            )}
          </div>

          {/* Stepper Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {stepLabels.map((step, idx) => {
              const Icon = step.icon;
              const isPast = experimentSteps.length > 0 && currentExperimentStep > idx;
              const isCurrent = experimentSteps.length > 0 && currentExperimentStep === idx;
              const isFail = step.key === 'failure' && isPast;
              const isFix = step.key === 'fix' && isPast;

              let cardBg = isDarkMode
                ? 'bg-[#121A30] border-white/10 text-slate-400'
                : 'bg-slate-50 border-slate-200 text-slate-500';

              if (isFail) {
                cardBg = isDarkMode
                  ? 'bg-rose-950/40 border-rose-500 text-rose-300 font-bold ring-1 ring-rose-500'
                  : 'bg-rose-50 border-rose-400 text-rose-700 font-bold';
              } else if (isFix) {
                cardBg = isDarkMode
                  ? 'bg-purple-950/40 border-purple-500 text-purple-300 font-bold ring-1 ring-purple-500'
                  : 'bg-purple-50 border-purple-400 text-purple-700 font-bold';
              } else if (isPast) {
                cardBg = isDarkMode
                  ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 font-bold'
                  : 'bg-emerald-50 border-emerald-400 text-emerald-700 font-bold';
              } else if (isCurrent) {
                cardBg = isDarkMode
                  ? 'bg-[#1A2544] border-[#F2A93B] text-white font-bold ring-2 ring-[#F2A93B]'
                  : 'bg-amber-50 border-amber-400 text-amber-900 font-bold ring-2 ring-amber-400';
              }

              return (
                <div key={step.key} className={`p-3.5 rounded-xl border transition-all text-left ${cardBg}`}>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="w-4 h-4" strokeWidth={2} />
                    {isPast && <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={2.5} />}
                  </div>
                  <p className="text-xs font-semibold leading-tight">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Terminal Console Logs */}
          {experimentSteps.length > 0 && (
            <div className={`mt-4 p-4 rounded-xl font-mono text-xs space-y-3 border shadow-inner ${
              isDarkMode ? 'bg-[#05070D] border-white/15 text-slate-200' : 'bg-slate-900 border-slate-800 text-slate-100'
            }`}>
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <Terminal className="w-4 h-4" />
                  <span>Sandbox Subprocess Output (STDOUT / STDERR)</span>
                </span>
                <span className="text-[10px] text-slate-400">Arch: Linux x86_64 / CUDA 12.2</span>
              </div>

              {experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="text-[#F2A93B]">[{s.step.toUpperCase()}]</span>
                    <span className="text-white">{s.title}</span>
                  </div>
                  <p className="text-slate-300 text-xs pl-4">{s.description}</p>
                  {s.error && (
                    <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/80 text-rose-300 text-xs mt-1.5 font-mono shadow">
                      <b>Stack Trace: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-3 rounded-lg bg-purple-950/60 border border-purple-500/80 text-purple-200 text-xs mt-1.5 font-mono shadow">
                      <b>Debugger Fix: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/80 text-emerald-200 text-xs mt-1.5 flex flex-wrap items-center justify-between font-mono font-bold shadow">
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

        {/* Sensitivity Analysis ("What If" Testing) */}
        <div className={`p-5 rounded-2xl border shadow-md space-y-4 ${
          isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h3 className="font-bold text-sm flex items-center gap-2 text-purple-400">
                <Sliders className="w-4 h-4 text-purple-400" strokeWidth={2} />
                <span>Sensitivity Analysis ("What If" Testing)</span>
              </h3>
              <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Simulate hyperparameter adjustments and verify real-time metric trade-offs before executing on cluster.
              </p>
            </div>
            {baseResultNode && (
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border ${
                isDarkMode ? 'bg-white/5 border-white/20 text-[#F2A93B]' : 'bg-amber-50 border-amber-300 text-amber-800'
              }`}>
                Baseline: {baseResultNode.metrics?.accuracy || '91.8%'} @ 16.4ms
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Control 1 */}
            <div className={`p-3.5 rounded-xl border ${
              isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Input Dimension</span>
                <span className="font-mono text-purple-400">{whatIfImageSize}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="128"
                step="32"
                value={whatIfImageSize}
                onChange={(e) => setWhatIfImageSize(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Control 2 */}
            <div className={`p-3.5 rounded-xl border ${
              isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Batch Size</span>
                <span className="font-mono text-purple-400">{whatIfBatchSize}</span>
              </div>
              <input
                type="range"
                min="1"
                max="32"
                step="1"
                value={whatIfBatchSize}
                onChange={(e) => setWhatIfBatchSize(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Control 3 */}
            <div className={`p-3.5 rounded-xl border ${
              isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Quantization</span>
                <span className="font-mono text-purple-400">{whatIfQuantization}</span>
              </div>
              <select
                value={whatIfQuantization}
                onChange={(e) => setWhatIfQuantization(e.target.value)}
                className={`w-full rounded-lg px-2.5 py-1 text-xs font-bold border ${
                  isDarkMode ? 'bg-[#162038] border-white/20 text-white' : 'bg-white border-slate-300 text-slate-800'
                }`}
              >
                <option value="INT4">INT4 (Ultra Fast)</option>
                <option value="INT8">INT8 (Recommended)</option>
                <option value="FP16">FP16 (High Precision)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleRunWhatIf}
              disabled={isWhatIfRunning || !baseResultNode}
              className="h-9 flex items-center gap-2 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs disabled:opacity-50 transition-all shadow-md cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Simulate Parameter Variation</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};