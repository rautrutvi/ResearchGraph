import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Sliders,
  Award,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface ResultCardProps {
  node: ResearchNode;
}

export const ResultCard: React.FC<ResultCardProps> = ({ node }) => {
  const {
    selectedNodeId,
    setSelectedNodeId,
    deleteNode,
    runWhatIfSequence,
    isWhatIfRunning
  } = useWorkspaceStore();

  const [sliderVal, setSliderVal] = useState<number>(64);
  const [showWhatIfControls, setShowWhatIfControls] = useState<boolean>(false);

  const isSelected = selectedNodeId === node.id;
  const isFailure = node.type === 'failure';
  const isFix = node.type === 'fix';
  const isAnswer = node.title.toLowerCase().includes('answer') || node.tags.includes('Final Answer');

  const cardConfig = isFailure
    ? {
        bg: '#3B1414',
        border: '2px solid #DC2626',
        borderLeft: '5px solid #F87171',
        badgeBg: '#7F1D1D',
        badgeText: '#FEE2E2',
        titleColor: '#FCA5A5',
      }
    : isFix
    ? {
        bg: '#2C1642',
        border: '2px solid #7C3AED',
        borderLeft: '5px solid #C084FC',
        badgeBg: '#4C1D95',
        badgeText: '#F3E8FF',
        titleColor: '#D8B4FE',
      }
    : {
        bg: '#123320',
        border: '2px solid #059669',
        borderLeft: '5px solid #34D399',
        badgeBg: '#064E3B',
        badgeText: '#D1FAE5',
        titleColor: '#A7F3D0',
      };

  const Icon = isFailure ? AlertTriangle : isFix ? Wrench : isAnswer ? Award : CheckCircle2;
  const typeLabel = isAnswer ? 'Synthesized Answer' : isFailure ? 'Intercepted Issue' : isFix ? 'Debugger Patch' : 'Verified Result';

  const handleWhatIfRun = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await runWhatIfSequence(node.id, sliderVal);
  };

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative group rounded-xl p-3.5 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-lg"
      style={{
        backgroundColor: cardConfig.bg,
        border: isSelected ? '2.5px solid #FFFFFF' : cardConfig.border,
        borderLeft: cardConfig.borderLeft,
        boxShadow: isSelected ? '0 0 16px rgba(52,211,153,0.6)' : '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center font-bold"
            style={{ backgroundColor: cardConfig.badgeBg, color: cardConfig.badgeText }}
          >
            <Icon className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: cardConfig.titleColor }}>
            {typeLabel}
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-gray-300 hover:text-white transition-colors"
          title="Remove result"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-bold text-xs text-white line-clamp-2 leading-snug mb-1">
        {node.title}
      </h4>

      {/* Description */}
      <p className="text-[11px] line-clamp-3 leading-relaxed mb-2 font-normal text-gray-200">
        {node.summary}
      </p>

      {/* Failure Stack Trace */}
      {isFailure && node.experimentData?.errorLog && (
        <div
          className="p-2.5 rounded-lg text-[11px] font-mono mb-2 shadow-inner"
          style={{
            backgroundColor: '#260B0B',
            border: '1.5px solid #DC2626',
            color: '#FCA5A5',
          }}
        >
          <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5 text-red-300">Error Captured:</span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch */}
      {isFix && node.experimentData?.fixLog && (
        <div
          className="p-2.5 rounded-lg text-[11px] font-mono mb-2 shadow-inner"
          style={{
            backgroundColor: '#1A0C2B',
            border: '1.5px solid #7C3AED',
            color: '#D8B4FE',
          }}
        >
          <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5 text-purple-300">Remediation:</span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Big Number Metrics - Solid colored boxes */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2.5">
          {node.metrics.accuracy && (
            <div
              className="rounded-xl p-3 text-center shadow-inner"
              style={{
                backgroundColor: '#081A10',
                border: '2px solid #10B981',
              }}
            >
              <span className="text-[10px] uppercase font-mono font-bold block mb-0.5 text-emerald-300">
                Accuracy
              </span>
              <span className="text-2xl font-black font-mono tracking-tight text-emerald-400">
                {node.metrics.accuracy}
              </span>
            </div>
          )}
          {node.metrics.latency && (
            <div
              className="rounded-xl p-3 text-center shadow-inner"
              style={{
                backgroundColor: '#0A172E',
                border: '2px solid #3B82F6',
              }}
            >
              <span className="text-[10px] uppercase font-mono font-bold block mb-0.5 text-blue-300">
                Latency
              </span>
              <span className="text-2xl font-black font-mono tracking-tight text-blue-400">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Controls */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          {!showWhatIfControls ? (
            <button
              onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(true); }}
              className="w-full h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90"
              style={{
                backgroundColor: '#10B981',
                color: '#000000',
              }}
            >
              <Sliders className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Sensitivity Analysis ("What-If" Test)</span>
            </button>
          ) : (
            <div
              className="rounded-xl p-3 space-y-2.5 shadow-inner"
              style={{ backgroundColor: '#091A10', border: '1.5px solid #10B981' }}
            >
              <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
                <span>Vary Dimension:</span>
                <span className="font-mono font-black text-emerald-400 text-sm">{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] font-mono text-emerald-300">
                <span>32px (Speed)</span>
                <span>128px (Base)</span>
                <span>256px (AP)</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 h-8 flex items-center justify-center gap-1 px-2 rounded-lg text-xs font-bold transition-all duration-150 shadow disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: '#10B981', color: '#000000' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run What-If'}</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(false); }}
                  className="h-8 px-3 text-xs font-semibold rounded-lg text-white"
                  style={{ border: '1px solid #10B981' }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Answer Box */}
      {isAnswer && (
        <div
          className="p-3 rounded-xl text-xs font-normal my-2 shadow-inner"
          style={{
            backgroundColor: '#0B2416',
            border: '2px solid #10B981',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold mb-1 text-emerald-300">
            <Award className="w-4 h-4" strokeWidth={2} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[11px] leading-relaxed text-emerald-100">
            Synthesized recommendation satisfies all researcher constraints with zero regressions.
          </p>
        </div>
      )}
    </div>
  );
};
