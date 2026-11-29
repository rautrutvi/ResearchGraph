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
    <div className={`flex flex-col h-screen w-screen overflow-hidden select-none transition-colors ${
      isDarkMode ? 'dark bg-[#080B12] text-[#FFFFFF]' : 'light bg-[#0F172A] text-[#FFFFFF]'
    }`}>
      <TopBar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-5 precision-scrollbar">
        {/* Deep Dark Banner with High-Contrast Text */}
        <div className="p-6 rounded-2xl border-2 border-[#1E293B] shadow-xl bg-[#0D1322] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-md">
              <History className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-[#6D28D9] text-white">
                  IMMUTABLE PROVENANCE
                </span>
                <span className="text-xs text-[#94A3B8] font-mono">• Persistent Workspace Ledger</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FFFFFF]">
                Research Memory & Timeline
              </h1>
              <p className="text-xs mt-1 text-[#CBD5E1] max-w-2xl font-medium">
                Permanent record of experimental milestones, intercepted failures, debugger patches, and Pareto optimums.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveScreen('workspace')}
              className="h-9 px-4 rounded-xl text-xs font-bold border-2 border-[#334155] bg-[#1E293B] hover:bg-[#334155] text-[#FFFFFF] transition-all cursor-pointer shadow-sm"
            >
              Back to Lanes
            </button>
            <button
              onClick={() => setActiveScreen('experiment')}
              className="h-9 flex items-center gap-1.5 px-5 rounded-xl font-extrabold text-xs shadow-md transition-all cursor-pointer hover:brightness-110 text-[#080B12]"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#080B12] stroke-[2.5]" />
              <span>Reproduce Engine</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 rounded-xl border-2 border-[#1E293B] bg-[#0D1322] flex flex-wrap items-center justify-between gap-4 shadow-md">
          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#A855F7] mr-1" />
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-[#7C3AED] text-white shadow-md'
                  : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
              }`}
            >
              All Events ({memoryTimeline.length})
            </button>
            <button
              onClick={() => setFilterType('failure')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'failure'
                  ? 'bg-[#EF4444] text-white shadow-md'
                  : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
              }`}
            >
              Failures
            </button>
            <button
              onClick={() => setFilterType('fix')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'fix'
                  ? 'bg-[#A855F7] text-white shadow-md'
                  : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
              }`}
            >
              Debugger Fixes
            </button>
            <button
              onClick={() => setFilterType('success')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                filterType === 'success'
                  ? 'bg-[#10B981] text-[#080B12] shadow-md font-extrabold'
                  : 'bg-[#141B30] text-[#CBD5E1] hover:text-[#FFFFFF] border border-[#1E293B]'
              }`}
            >
              Verified Benchmarks
            </button>
          </div>

          {/* Search Field */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search memory timeline..."
              className="w-full rounded-lg pl-8 pr-3 py-1.5 text-xs font-bold bg-[#141B30] border-2 border-[#334155] text-[#FFFFFF] focus:outline-none focus:border-[#F2A93B]"
            />
          </div>
        </div>

        {/* Timeline Items with Deep Contrast */}
        <div className="relative pl-6 sm:pl-8 border-l-4 border-[#7C3AED] space-y-6 my-6">
          {filteredTimeline.map((item) => {
            const isFail = item.type === 'failure';
            const isFix = item.type === 'fix';
            const isSuccess = item.type === 'success';

            let dotColor = 'bg-[#10B981] ring-[#10B981]/40';
            let badgeStyle = 'bg-[#062417] text-[#10B981] border-[#10B981]';

            if (isFail) {
              dotColor = 'bg-[#EF4444] ring-[#EF4444]/40';
              badgeStyle = 'bg-[#2A080E] text-[#EF4444] border-[#EF4444]';
            } else if (isFix) {
              dotColor = 'bg-[#A855F7] ring-[#A855F7]/40';
              badgeStyle = 'bg-[#1D0C30] text-[#C084FC] border-[#A855F7]';
            }

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <span className={`absolute -left-[33px] sm:-left-[41px] top-5 w-4 h-4 rounded-full ring-4 ${dotColor}`} />

                {/* Card Container */}
                <div className="p-5 rounded-2xl border-2 border-[#1E293B] bg-[#0D1322] shadow-xl space-y-3.5 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1E293B] pb-2.5">
                    <span className="text-xs font-mono font-extrabold text-[#F2A93B]">
                      {item.date}
                    </span>
                    <span className={`text-[10px] font-mono uppercase font-extrabold px-3 py-0.5 rounded-full border-2 ${badgeStyle}`}>
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base flex items-center gap-2 text-[#FFFFFF]">
                      {isFail && <AlertTriangle className="w-4 h-4 text-[#EF4444] stroke-[2.5]" />}
                      {isFix && <Wrench className="w-4 h-4 text-[#A855F7] stroke-[2.5]" />}
                      {isSuccess && <Award className="w-4 h-4 text-[#10B981] stroke-[2.5]" />}
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-xs mt-1 leading-relaxed text-[#CBD5E1] font-medium">
                      {item.description}
                    </p>
                  </div>

                  {/* Failure Stack Box */}
                  {item.error && (
                    <div className="p-3.5 rounded-xl bg-[#2A080E] border-2 border-[#EF4444] font-mono text-xs text-[#FCA5A5] shadow">
                      <b className="text-[#EF4444] text-sm block mb-1">STACK TRACE CAPTURED: </b>
                      {item.error}
                    </div>
                  )}

                  {/* Fix Box */}
                  {item.fix && (
                    <div className="p-3.5 rounded-xl bg-[#1D0C30] border-2 border-[#A855F7] font-mono text-xs text-[#E9D5FF] shadow">
                      <b className="text-[#C084FC] text-sm block mb-1">AUTOMATED PATCH: </b>
                      {item.fix}
                    </div>
                  )}

                  {/* Metrics Box */}
                  {item.metrics && (
                    <div className="p-4 rounded-xl border-2 border-[#10B981] bg-[#062417] flex flex-wrap items-center justify-between gap-4 font-mono font-extrabold text-xs text-[#A7F3D0] shadow">
                      <span>Verified Accuracy: {item.metrics.accuracy}</span>
                      <span>Latency: {item.metrics.latency}</span>
                      <span>Throughput: {item.metrics.fps}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#94A3B8] pt-1">
                    <span>Provenance Agent: <strong className="text-white">{item.agent}</strong></span>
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