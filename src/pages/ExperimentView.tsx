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
  Server,
  RefreshCw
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
    { key: 'setup', label: '1. Environment Init', icon: Layers, desc: 'Container sandbox & CUDA' },
    { key: 'install', label: '2. Dependencies', icon: Cpu, desc: 'PyTorch, FlashAttn & AWQ' },
    { key: 'run', label: '3. Baseline Run', icon: Activity, desc: 'Batch eval across MMLU' },
    { key: 'failure', label: '4. Intercept Issue', icon: AlertTriangle, desc: 'OOM stack trace caught' },
    { key: 'fix', label: '5. Debugger Patch', icon: Wrench, desc: 'Batch-8 + INT8 applied' },
    { key: 'result', label: '6. Verified Pass', icon: CheckCircle2, desc: 'Accuracy & latency check' },
  ];

  return (
    <div className={`flex flex-col min-h-[100dvh] w-full max-w-full overflow-x-hidden select-none transition-colors ${
      isDarkMode
        ? 'bg-[#0B0E17] text-[#F8FAFC]'
        : 'bg-[#F1F5F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-5 precision-scrollbar">
        {/* Banner with adaptive Dark/Light theme */}
        <div className={`p-6 rounded-2xl border shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
          isDarkMode
            ? 'bg-[#0E1528] border-white/15 text-white'
            : 'bg-white border-slate-300 text-slate-900 shadow-sm'
        }`}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F2A93B] text-[#0B0E17] flex items-center justify-center shrink-0 shadow-md">
              <FlaskConical className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-600 text-white">
                  SANDBOX RUNNER
                </span>
                <span className={`text-xs font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  • Linux x86_64 / PyTorch 2.3
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Experiment Reproduction Engine
              </h1>
              <p className={`text-xs mt-1 max-w-2xl font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Automated reproduction pipeline with CUDA profiling, stack trace interception, and self-healing Debugger agents.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveScreen('workspace')}
              className={`h-9 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-sm ${
                isDarkMode
                  ? 'border-white/20 bg-white/5 hover:bg-white/10 text-white'
                  : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              Back to Lanes
            </button>
            <button
              onClick={handleRunReproduce}
              disabled={isExperimentRunning || papers.length === 0}
              className="h-9 flex items-center gap-2 px-5 rounded-xl font-extrabold text-xs disabled:opacity-50 transition-all shadow-md cursor-pointer hover:brightness-110 text-[#0B0E17]"
              style={{ backgroundColor: '#F2A93B' }}
            >
              {isExperimentRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0B0E17]" />
                  <span>Simulating...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#0B0E17] stroke-[3]" />
                  <span>Execute Reproduction</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Paper Target & Architecture Bar */}
        <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 shadow-sm transition-colors ${
          isDarkMode
            ? 'bg-[#0E1528] border-white/15'
            : 'bg-white border-slate-300'
        }`}>
          <div className="flex items-center gap-3">
            <Server className="w-4 h-4 text-[#F2A93B]" />
            <span className={`text-xs font-bold uppercase font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              Target Paper:
            </span>
            {papers.length > 0 ? (
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                disabled={isExperimentRunning}
                className={`border rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-[#F2A93B] min-w-[280px] sm:min-w-[360px] ${
                  isDarkMode
                    ? 'bg-[#162038] border-white/20 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {papers.map((p) => (
                  <option key={p.id} value={p.id} className={isDarkMode ? 'bg-[#0E1528] text-white' : 'bg-white text-slate-900'}>
                    {p.title}
                  </option>
                ))}
              </select>
            ) : (
              <span className={`text-xs italic ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                No papers loaded in pipeline.
              </span>
            )}
          </div>

          {baseResultNode && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>Baseline:</span>
              <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold shadow-sm">
                {baseResultNode.metrics?.accuracy || '91.8% Accuracy'}
              </span>
            </div>
          )}
        </div>

        {/* View Switcher Tabs */}
        <div className={`flex items-center gap-2 border-b pb-2 ${isDarkMode ? 'border-white/10' : 'border-slate-300'}`}>
          <button
            onClick={() => setActiveTab('stepper')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stepper'
                ? 'bg-[#F2A93B] text-[#0B0E17] shadow-md'
                : isDarkMode
                  ? 'bg-[#131C30] text-slate-300 hover:text-white hover:bg-white/10'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Pipeline Progression</span>
          </button>
          <button
            onClick={() => setActiveTab('terminal')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'terminal'
                ? 'bg-[#F2A93B] text-[#0B0E17] shadow-md'
                : isDarkMode
                  ? 'bg-[#131C30] text-slate-300 hover:text-white hover:bg-white/10'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Sandbox Console Output</span>
            {experimentSteps.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1 animate-pulse" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('sensitivity')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sensitivity'
                ? 'bg-[#F2A93B] text-[#0B0E17] shadow-md'
                : isDarkMode
                  ? 'bg-[#131C30] text-slate-300 hover:text-white hover:bg-white/10'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 stroke-[2.5]" />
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
                  ? 'bg-[#0E1528] border border-white/15 text-white'
                  : 'bg-white border border-slate-300 text-slate-900 shadow-sm';

                let iconStyle = isDarkMode ? 'bg-white/10 text-[#F2A93B]' : 'bg-slate-100 text-blue-600';

                if (isFail) {
                  cardStyle = isDarkMode
                    ? 'bg-rose-950/40 border-2 border-rose-500 text-white shadow-md'
                    : 'bg-rose-50 border-2 border-rose-500 text-rose-950 shadow-sm';
                  iconStyle = 'bg-rose-500 text-white';
                } else if (isFix) {
                  cardStyle = isDarkMode
                    ? 'bg-purple-950/40 border-2 border-purple-500 text-white shadow-md'
                    : 'bg-purple-50 border-2 border-purple-500 text-purple-950 shadow-sm';
                  iconStyle = 'bg-purple-600 text-white';
                } else if (isPast) {
                  cardStyle = isDarkMode
                    ? 'bg-emerald-950/40 border-2 border-emerald-500 text-white shadow-md'
                    : 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 shadow-sm';
                  iconStyle = 'bg-emerald-600 text-white';
                } else if (isCurrent) {
                  cardStyle = isDarkMode
                    ? 'bg-[#1A2544] border-2 border-[#F2A93B] text-white ring-2 ring-[#F2A93B]'
                    : 'bg-amber-50 border-2 border-amber-500 text-amber-950 ring-2 ring-amber-400';
                  iconStyle = 'bg-[#F2A93B] text-[#0B0E17]';
                }

                return (
                  <div key={step.key} className={`p-4 rounded-xl transition-all ${cardStyle}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${iconStyle}`}>
                        <Icon className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      {isPast && (
                        <span className="text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                          Verified Pass
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-full bg-[#F2A93B] text-[#0B0E17] animate-pulse">
                          Running
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-sm mb-1">{step.label}</h3>
                    <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{step.desc}</p>
                  </div>
                );
              })}
            </div>

            {experimentSteps.length === 0 && (
              <div className={`p-8 rounded-2xl border text-center space-y-3 shadow-sm ${
                isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-300'
              }`}>
                <Activity className="w-8 h-8 text-[#F2A93B] mx-auto stroke-[2.5]" />
                <h4 className="font-extrabold text-base">Pipeline Ready for Execution</h4>
                <p className={`text-xs max-w-md mx-auto font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  Click <strong className="text-[#F2A93B]">"Execute Reproduction"</strong> above to run containerized sandbox verification and observe real-time debugger interventions.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Terminal Console */}
        {activeTab === 'terminal' && (
          <div className="p-5 rounded-2xl bg-[#0B0F19] border-2 border-slate-800 text-slate-100 font-mono text-xs space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="flex items-center gap-2 text-emerald-400 font-extrabold">
                <Terminal className="w-4 h-4" />
                <span>Sandbox Container Console (STDOUT / STDERR)</span>
              </span>
              <span className="text-[10px] text-slate-400">Node ID: experiment-runner-01</span>
            </div>

            {experimentSteps.length > 0 ? (
              experimentSteps.slice(0, currentExperimentStep + 1).map((s, i) => (
                <div key={i} className="space-y-2 pb-3 border-b border-slate-800 last:border-0">
                  <div className="flex items-center gap-2 font-extrabold">
                    <span className="text-[#F2A93B]">[{s.step.toUpperCase()}]</span>
                    <span className="text-white text-sm">{s.title}</span>
                  </div>
                  <p className="text-slate-300 pl-4 text-xs font-sans">{s.description}</p>
                  {s.error && (
                    <div className="p-3.5 rounded-lg bg-rose-950/80 border-2 border-rose-500 text-rose-200 text-xs mt-2 font-mono">
                      <b className="text-rose-400 text-sm block mb-1">ERROR INTERCEPTED: </b> {s.error}
                    </div>
                  )}
                  {s.fix && (
                    <div className="p-3.5 rounded-lg bg-purple-950/80 border-2 border-purple-500 text-purple-200 text-xs mt-2 font-mono">
                      <b className="text-purple-300 text-sm block mb-1">DEBUGGER AUTOMATED PATCH: </b> {s.fix}
                    </div>
                  )}
                  {s.metrics && (
                    <div className="p-3.5 rounded-lg bg-emerald-950/80 border-2 border-emerald-500 text-emerald-200 text-xs mt-2 flex flex-wrap items-center justify-between font-extrabold">
                      <span>Accuracy: {s.metrics.accuracy}</span>
                      <span>Latency: {s.metrics.latency}</span>
                      <span>Throughput: {s.metrics.throughput}</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 italic font-sans font-medium">
                Terminal idle. Execute reproduction to stream logs.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Sensitivity Analysis */}
        {activeTab === 'sensitivity' && (
          <div className={`p-6 rounded-2xl border shadow-md space-y-6 ${
            isDarkMode ? 'bg-[#0E1528] border-white/15' : 'bg-white border-slate-300'
          }`}>
            <div>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${isDarkMode ? 'text-purple-400' : 'text-purple-700'}`}>
                <Sliders className="w-5 h-5" />
                <span>Hyperparameter Sensitivity Sweep</span>
              </h3>
              <p className={`text-xs mt-1 font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Dynamically scale image resolution, batch size, and precision quantization to preview Pareto trade-offs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#141B30] border-white/10' : 'bg-slate-50 border-slate-300'
              }`}>
                <div className="flex items-center justify-between text-xs font-extrabold mb-2.5">
                  <span>Image Resolution</span>
                  <span className="font-mono text-[#F2A93B] font-extrabold text-sm">{whatIfImageSize}px</span>
                </div>
                <input
                  type="range"
                  min="32"
                  max="128"
                  step="32"
                  value={whatIfImageSize}
                  onChange={(e) => setWhatIfImageSize(Number(e.target.value))}
                  className="w-full accent-[#F2A93B] cursor-pointer"
                />
              </div>

              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#141B30] border-white/10' : 'bg-slate-50 border-slate-300'
              }`}>
                <div className="flex items-center justify-between text-xs font-extrabold mb-2.5">
                  <span>Batch Size</span>
                  <span className="font-mono text-[#F2A93B] font-extrabold text-sm">{whatIfBatchSize}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="32"
                  step="1"
                  value={whatIfBatchSize}
                  onChange={(e) => setWhatIfBatchSize(Number(e.target.value))}
                  className="w-full accent-[#F2A93B] cursor-pointer"
                />
              </div>

              <div className={`p-4 rounded-xl border ${
                isDarkMode ? 'bg-[#141B30] border-white/10' : 'bg-slate-50 border-slate-300'
              }`}>
                <div className="flex items-center justify-between text-xs font-extrabold mb-2.5">
                  <span>Quantization Type</span>
                  <span className="font-mono text-[#F2A93B] font-extrabold text-sm">{whatIfQuantization}</span>
                </div>
                <select
                  value={whatIfQuantization}
                  onChange={(e) => setWhatIfQuantization(e.target.value)}
                  className={`w-full rounded-lg px-3 py-1.5 text-xs font-bold border focus:outline-none focus:border-[#F2A93B] ${
                    isDarkMode ? 'bg-[#1E293B] border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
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
                className="h-10 flex items-center gap-2 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs disabled:opacity-50 transition-all shadow-md cursor-pointer"
              >
                <TrendingUp className="w-4 h-4 stroke-[2.5]" />
                <span>Simulate Parameter Variation</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};