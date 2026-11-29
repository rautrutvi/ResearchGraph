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
  Info,
  Server,
  Gauge,
  Check,
  RefreshCw,
  HardDrive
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
  const [activeTab, setActiveTab] = useState<'stepper' | 'terminal' | 'sensitivity'>('stepper');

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
    { key: 'setup', label: 'Environment Init', icon: Layers, desc: 'Container sandbox & CUDA' },
    { key: 'install', label: 'Dependencies', icon: Cpu, desc: 'PyTorch, FlashAttn & AWQ' },
    { key: 'run', label: 'Baseline Run', icon: Activity, desc: 'Batch eval across MMLU' },
    { key: 'failure', label: 'Intercept Issue', icon: AlertTriangle, desc: 'OOM stack trace caught' },
    { key: 'fix', label: 'Debugger Patch', icon: Wrench, desc: 'Batch-8 + INT8 applied' },
    { key: 'result', label: 'Verified Pass', icon: CheckCircle2, desc: 'Accuracy & latency check' },
  ];

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden select-none transition-colors ${
      isDarkMode ? 'dark bg-[#07090E] text-[#F8FAFC]' : 'light bg-[#F4F6F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6 precision-scrollbar">
        {/* Modern Clean Header Banner */}
        <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          isDarkMode
            ? 'bg-gradient-to-r from-[#0E1528] to-[#141B33] border-white/15'
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F2A93B]/20 text-[#F2A93B] border border-[#F2A93B]/40 flex items-center justify-center shrink-0 shadow">
              <FlaskConical className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                  SANDBOX ENVIRONMENT
                </span>
                <span className="text-xs text-slate-400">• Linux x86_64 / PyTorch 2.3</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Experiment Reproduction Engine
              </h1>
              <p className={`text-xs mt-1 max-w-2xl ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Automated reproduction pipeline with CUDA profiling, stack trace interception, and self-healing Debugger agents.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveScreen('workspace')}
              className={`h-9 px-4 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isDarkMode ? 'border-white/20 bg-white/5 hover:bg-white/10 text-white' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              Back to Lanes
            </button>
            <button
              onClick={handleRunReproduce}
              disabled={isExperimentRunning || papers.length === 0}
              className="h-9 flex items-center gap-2 px-5 rounded-xl font-bold text-xs disabled:opacity-50 transition-all shadow-md cursor-pointer hover:brightness-110"
              style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            >
              {isExperimentRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#14161B]" />
                  <span>Simulating...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={2.5} />
                  <span>Execute Reproduction</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Paper Target & Architecture Bar */}
        <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
          isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <Server className="w-4 h-4 text-[#F2A93B]" />
            <span className="text-xs font-bold uppercase font-mono text-slate-400">Target Paper:</span>
            {papers.length > 0 ? (
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                disabled={isExperimentRunning}
                className={`border rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#F2A93B] min-w-[280px] sm:min-w-[360px] ${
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
              <span className="text-xs text-slate-400 italic">No papers loaded in pipeline.</span>
            )}
          </div>

          {baseResultNode && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-400">Baseline Status:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/40">
                {baseResultNode.metrics?.accuracy || '91.8% Accuracy'}
              </span>
            </div>
          )}
        </div>

        {/* Navigation View Switcher (Stepper / Terminal / Sensitivity) */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
          <button
            onClick={() => setActiveTab('stepper')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stepper'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Pipeline Progression</span>
          </button>
          <button
            onClick={() => setActiveTab('terminal')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'terminal'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Sandbox Console Output</span>
            {experimentSteps.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1 animate-pulse" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('sensitivity')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sensitivity'
                ? 'bg-[#F2A93B] text-[#14161B] shadow'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Sensitivity Analysis ("What-If")</span>
          </button>
        </div>

        {/* TAB 1: Stepper Progression */}
        {activeTab === 'stepper' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stepLabels.map((step, idx) => {
                const Icon = step.icon;
                const isPast = experimentSteps.length > 0 && currentExperimentStep > idx;
                const isCurrent = experimentSteps.length > 0 && currentExperimentStep === idx;
                const isFail = step.key === 'failure' && isPast;
                const isFix = step.key === 'fix' && isPast;

                let cardStyle = isDarkMode
                  ? 'bg-[#0E1528] border-white/10 text-slate-400'
                  : 'bg-white border-slate-200 text-slate-500';

                let iconStyle = 'bg-white/5 text-slate-400';

                if (isFail) {
                  cardStyle = isDarkMode
                    ? 'bg-rose-950/30 border-rose-500/80 text-rose-300 ring-1 ring-rose-500'
                    : 'bg-rose-50 border-rose-300 text-rose-800';
                  iconStyle = 'bg-rose-500/20 text-rose-400';
                } else if (isFix) {
                  cardStyle = isDarkMode
                    ? 'bg-purple-950/30 border-purple-500/80 text-purple-300 ring-1 ring-purple-500'
                    : 'bg-purple-50 border-purple-300 text-purple-800';
                  iconStyle = 'bg-purple-500/20 text-purple-400';
                } else if (isPast) {
                  cardStyle = isDarkMode
                    ? 'bg-emerald-950/30 border-emerald-500/80 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-800';
                  iconStyle = 'bg-emerald-500/20 text-emerald-400';
                } else if (isCurrent) {
                  cardStyle = isDarkMode
                    ? 'bg-[#152140] border-[#F2A93B] text-white ring-2 ring-[#F2A93B]'
                    : 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-400';
                  iconStyle = 'bg-[#F2A93B]/20 text-[#F2A93B]';
                }

                return (
                  <div key={step.key} className={`p-4 rounded-xl border shadow-sm transition-all ${cardStyle}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconStyle}`}>
                        <Icon className="w-4 h-4" strokeWidth={2.2} />
                      </div>
                      {isPast && (
                        <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                          Complete
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse">
                          Running
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-white mb-1">{step.label}</h3>
                    <p className="text-xs text-slate-400">{step.desc}</p>
                  </div>
                );
              })}
            </div>

            {experimentSteps.length === 0 && (
              <div className={`p-8 rounded-2xl border text-center space-y-3 ${
                isDarkMode ? 'bg-[#0E1528] border-white/10' : 'bg-white border-slate-200'
              }`}>
                <Activity className="w-8 h-8 text-[#F2A93B] mx-auto opacity-80" />
                <h4 className="font-bold text-base">Pipeline Ready for Execution</h4>
                <p className={`text-xs max-w-md mx-auto ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  Click <strong>"Execute Reproduction"</strong> above to launch the 6-stage verification run and observe real-time debugger interventions.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Terminal Console */}
        {activeTab === 'terminal' && (
          <div className="p-5 rounded-2xl bg-[#05070D] border border-white/15 text-slate-200 font-mono text-xs space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="flex items-center gap-2 text-emerald-400 font-bold">
                <Terminal className="w-4 h-4" />
                <span>Sandbox Container Console (STDOUT / STDERR)</span>
              </span>
              <span className="text-[10px] text-slate-500">Node ID: experiment-runner-01</span>
            </div>

            {experimentSteps.length > 0 ? (
              experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-1.5 pb-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="text-[#F2A93B]">[{s.step.toUpperCase()}]</span>
                    <span className="text-white">{s.title}</span>
                  </div>
                  <p className="text-slate-300 pl-4">{s.description}</p>
                  {s.error && (
                    <div className="p-3 rounded-lg bg-rose-950/70 border border-rose-500 text-rose-300 text-xs mt-2">
                      <b className="text-rose-400">ERROR INTERCEPTED: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-3 rounded-lg bg-purple-950/70 border border-purple-500 text-purple-200 text-xs mt-2">
                      <b className="text-purple-400">DEBUGGER PATCH: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500 text-emerald-200 text-xs mt-2 flex flex-wrap items-center justify-between font-bold">
                      <span>Accuracy: {s.metrics.accuracy}</span>
                      <span>Latency: {s.metrics.latency}</span>
                      <span>Throughput: {s.metrics.throughput}</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-500 italic">
                Terminal idle. Execute reproduction to stream logs.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Sensitivity Analysis */}
        {activeTab === 'sensitivity' && (
          <div className={`p-6 rounded-2xl border shadow-md space-y-6 ${
            isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-200'
          }`}>
            <div>
              <h3 className="font-bold text-base flex items-center gap-2 text-purple-400">
                <Sliders className="w-5 h-5 text-purple-400" />
                <span>Hyperparameter Sensitivity Sweep</span>
              </h3>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Dynamically scale image resolution, batch size, and precision quantization to preview Pareto trade-offs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-xs font-bold mb-2.5">
                  <span>Image Resolution</span>
                  <span className="font-mono text-purple-400 font-extrabold">{whatIfImageSize}px</span>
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

              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-xs font-bold mb-2.5">
                  <span>Batch Size</span>
                  <span className="font-mono text-purple-400 font-extrabold">{whatIfBatchSize}</span>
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

              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#121A30] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-xs font-bold mb-2.5">
                  <span>Quantization Type</span>
                  <span className="font-mono text-purple-400 font-extrabold">{whatIfQuantization}</span>
                </div>
                <select
                  value={whatIfQuantization}
                  onChange={(e) => setWhatIfQuantization(e.target.value)}
                  className={`w-full rounded-lg px-3 py-1.5 text-xs font-bold border ${
                    isDarkMode ? 'bg-[#162038] border-white/20 text-white' : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  <option value="INT4">INT4 (Optimal Speed & Memory)</option>
                  <option value="INT8">INT8 (Recommended Trade-off)</option>
                  <option value="FP16">FP16 (Highest Precision)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleRunWhatIf}
                disabled={isWhatIfRunning || !baseResultNode}
                className="h-10 flex items-center gap-2 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs disabled:opacity-50 transition-all shadow-md cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Simulate Parameter Variation</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};