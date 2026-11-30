import React, { useState } from 'react';
import {
  History,
  FlaskConical,
  Clock,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Wrench,
  Award,
  Filter,
  Search,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';

export const ResearchMemoryPage: React.FC = () => {
  const { setActiveScreen, isDarkMode } = useWorkspaceStore();
  const [filterType, setFilterType] = useState<'all' | 'failure' | 'fix' | 'success'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const memoryTimeline = [
    {
      id: 'mem-1',
      date: 'Step 1 • Initial Benchmark Attempt',
      title: 'Baseline Validation Run (Batch Size 32)',
      type: 'failure',
      description: 'Run encountered Out-Of-Memory (OOM) error allocating buffer on evaluation loop.',
      error: 'RuntimeError: [Allocator] out of memory allocating 3.8GB memory buffer on GPU 0',
      agent: 'Debugger-01',
      status: 'Intercepted',
      tag: 'CUDA OOM'
    },
    {
      id: 'mem-2',
      date: 'Step 2 • Debugger Automated Remediation',
      title: 'Micro-batching & INT8 Post-Training Quantization',
      type: 'fix',
      description: 'Debugger reduced batch size from 32 to 8, applied torch.ao.quantization. Peak RAM dropped from 3.8GB to 640MB.',
      fix: 'Batch size reduced to 8 + INT8 dynamic quantization applied',
      agent: 'Debugger-01',
      status: 'Patched & Verified',
      tag: 'Auto Patch'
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
      status: 'Verified Optimum',
      tag: 'Benchmark'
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
      status: 'Pareto Optimum',
      tag: 'Sensitivity'
    }
  ];

  const filteredTimeline = memoryTimeline.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch =
      searchTerm === '' ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.status.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className={`flex flex-col min-h-[100dvh] w-full max-w-full overflow-x-hidden select-none transition-colors ${
      isDarkMode
        ? 'bg-[#0B0E17] text-[#F8FAFC]'
        : 'bg-[#F1F5F9] text-[#0F172A]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-5 precision-scrollbar">
        {/* Banner with adaptive Dark/Light theme */}
        <div className={`p-6 rounded-2xl border shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
          isDarkMode
            ? 'bg-[#0E1528] border-white/15 text-white'
            : 'bg-white border-slate-300 text-slate-900 shadow-sm'
        }`}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <History className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-purple-600 text-white">
                  IMMUTABLE PROVENANCE
                </span>
                <span className={`text-xs font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  • Persistent Workspace Ledger
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Research Memory & Timeline
              </h1>
              <p className={`text-xs mt-1 max-w-2xl font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Permanent record of experimental milestones, intercepted failures, debugger patches, and Pareto optimums.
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
              onClick={() => setActiveScreen('experiment')}
              className="h-9 flex items-center gap-1.5 px-5 rounded-xl font-extrabold text-xs shadow-md transition-all cursor-pointer hover:brightness-110 text-[#0B0E17]"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#0B0E17] stroke-[2.5]" />
              <span>Reproduce Engine</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 shadow-sm transition-colors ${
          isDarkMode
            ? 'bg-[#0E1528] border-white/15'
            : 'bg-white border-slate-300'
        }`}>
          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            <Filter className={`w-4 h-4 mr-1 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} />
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-purple-600 text-white shadow-md'
                  : isDarkMode
                    ? 'bg-[#141B30] text-slate-300 hover:text-white border border-white/10'
                    : 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300'
              }`}
            >
              All Events ({memoryTimeline.length})
            </button>
            <button
              onClick={() => setFilterType('failure')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'failure'
                  ? 'bg-rose-600 text-white shadow-md'
                  : isDarkMode
                    ? 'bg-[#141B30] text-slate-300 hover:text-white border border-white/10'
                    : 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300'
              }`}
            >
              Failures
            </button>
            <button
              onClick={() => setFilterType('fix')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'fix'
                  ? 'bg-purple-600 text-white shadow-md'
                  : isDarkMode
                    ? 'bg-[#141B30] text-slate-300 hover:text-white border border-white/10'
                    : 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300'
              }`}
            >
              Debugger Fixes
            </button>
            <button
              onClick={() => setFilterType('success')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'success'
                  ? 'bg-emerald-600 text-white shadow-md font-extrabold'
                  : isDarkMode
                    ? 'bg-[#141B30] text-slate-300 hover:text-white border border-white/10'
                    : 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300'
              }`}
            >
              Verified Benchmarks
            </button>
          </div>

          {/* Search Field */}
          <div className="relative min-w-[220px]">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search memory timeline..."
              className={`w-full rounded-lg pl-8 pr-3 py-1.5 text-xs font-bold border focus:outline-none focus:border-[#F2A93B] ${
                isDarkMode
                  ? 'bg-[#141B30] border-white/20 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>
        </div>

        {/* Timeline Items */}
        <div className={`relative pl-6 sm:pl-8 border-l-4 space-y-6 my-6 ${isDarkMode ? 'border-purple-600/40' : 'border-purple-500'}`}>
          {filteredTimeline.map((item) => {
            const isFail = item.type === 'failure';
            const isFix = item.type === 'fix';
            const isSuccess = item.type === 'success';

            let dotColor = 'bg-emerald-500 ring-emerald-500/40';
            let badgeStyle = isDarkMode
              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500'
              : 'bg-emerald-100 text-emerald-800 border-emerald-400';

            if (isFail) {
              dotColor = 'bg-rose-500 ring-rose-500/40';
              badgeStyle = isDarkMode
                ? 'bg-rose-950/60 text-rose-300 border-rose-500'
                : 'bg-rose-100 text-rose-800 border-rose-400';
            } else if (isFix) {
              dotColor = 'bg-purple-500 ring-purple-500/40';
              badgeStyle = isDarkMode
                ? 'bg-purple-950/60 text-purple-300 border-purple-500'
                : 'bg-purple-100 text-purple-800 border-purple-400';
            }

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <span className={`absolute -left-[33px] sm:-left-[41px] top-5 w-4 h-4 rounded-full ring-4 ${dotColor}`} />

                {/* Card Container */}
                <div className={`p-5 rounded-2xl border shadow-sm space-y-3.5 transition-all ${
                  isDarkMode
                    ? 'bg-[#0E1528] border-white/15 hover:border-white/25 text-white'
                    : 'bg-white border-slate-300 hover:border-slate-400 text-slate-900 shadow-sm'
                }`}>
                  <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                    <span className="text-xs font-mono font-extrabold text-[#F2A93B]">
                      {item.date}
                    </span>
                    <span className={`text-[10px] font-mono uppercase font-extrabold px-3 py-0.5 rounded-full border ${badgeStyle}`}>
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base flex items-center gap-2">
                      {isFail && <AlertTriangle className="w-4 h-4 text-rose-500 stroke-[2.5]" />}
                      {isFix && <Wrench className="w-4 h-4 text-purple-500 stroke-[2.5]" />}
                      {isSuccess && <Award className="w-4 h-4 text-emerald-500 stroke-[2.5]" />}
                      <span>{item.title}</span>
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {item.description}
                    </p>
                  </div>

                  {/* Failure Stack Box */}
                  {item.error && (
                    <div className={`p-3.5 rounded-xl border-2 font-mono text-xs shadow-sm ${
                      isDarkMode ? 'bg-rose-950/60 border-rose-500 text-rose-200' : 'bg-rose-50 border-rose-400 text-rose-900'
                    }`}>
                      <b className="text-rose-600 text-sm block mb-1">STACK TRACE CAPTURED: </b>
                      {item.error}
                    </div>
                  )}

                  {/* Fix Box */}
                  {item.fix && (
                    <div className={`p-3.5 rounded-xl border-2 font-mono text-xs shadow-sm ${
                      isDarkMode ? 'bg-purple-950/60 border-purple-500 text-purple-200' : 'bg-purple-50 border-purple-400 text-purple-900'
                    }`}>
                      <b className="text-purple-600 text-sm block mb-1">AUTOMATED PATCH: </b>
                      {item.fix}
                    </div>
                  )}

                  {/* Metrics Box */}
                  {item.metrics && (
                    <div className={`p-4 rounded-xl border-2 flex flex-wrap items-center justify-between gap-4 font-mono font-extrabold text-xs shadow-sm ${
                      isDarkMode
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                        : 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    }`}>
                      <span>Verified Accuracy: {item.metrics.accuracy}</span>
                      <span>Latency: {item.metrics.latency}</span>
                      <span>Throughput: {item.metrics.fps}</span>
                    </div>
                  )}

                  <div className={`flex items-center justify-between text-xs pt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span>Provenance Agent: <strong className={isDarkMode ? 'text-white' : 'text-slate-900'}>{item.agent}</strong></span>
                    <button
                      onClick={() => setActiveScreen('experiment')}
                      className="text-[#F2A93B] hover:underline flex items-center gap-1 font-extrabold cursor-pointer"
                    >
                      <span>Re-inspect in Sandbox</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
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