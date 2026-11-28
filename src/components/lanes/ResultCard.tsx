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
        bg: '#DC2626', // Solid Bright Red
        border: '2px solid #FECACA',
        borderLeft: '6px solid #FFFFFF',
        badgeBg: '#B91C1C',
      }
    : isFix
    ? {
        bg: '#7C3AED', // Solid Bright Purple
        border: '2px solid #E9D5FF',
        borderLeft: '6px solid #FFFFFF',
        badgeBg: '#6D28D9',
      }
    : {
        bg: '#059669', // Solid Lighter Emerald (Pops against dark emerald #042217 lane)
        border: '2px solid #A7F3D0',
        borderLeft: '6px solid #FFFFFF',
        badgeBg: '#047857',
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
      className="relative group rounded-xl p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-xl"
      style={{
        backgroundColor: cardConfig.bg,
        border: isSelected ? '3px solid #FFFFFF' : cardConfig.border,
        borderLeft: cardConfig.borderLeft,
        boxShadow: isSelected ? '0 0 16px rgba(255,255,255,0.9)' : '0 4px 10px rgba(0,0,0,0.4)',
        opacity: 1,
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center font-bold shadow"
            style={{ backgroundColor: cardConfig.badgeBg }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
            {typeLabel}
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-white/80 hover:text-white transition-colors"
          title="Remove result"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-extrabold text-xs text-white line-clamp-2 leading-snug mb-1">
        {node.title}
      </h4>

      {/* Description */}
      <p className="text-[11px] line-clamp-3 leading-relaxed mb-2 font-medium text-white">
        {node.summary}
      </p>

      {/* Failure Stack Trace */}
      {isFailure && node.experimentData?.errorLog && (
        <div
          className="p-2 rounded-lg text-[10px] font-mono mb-2 shadow-inner font-bold text-white"
          style={{
            backgroundColor: '#B91C1C',
            border: '1.5px solid #FECACA',
            opacity: 1,
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5 text-red-100">Error Captured:</span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch */}
      {isFix && node.experimentData?.fixLog && (
        <div
          className="p-2 rounded-lg text-[10px] font-mono mb-2 shadow-inner font-bold text-white"
          style={{
            backgroundColor: '#6D28D9',
            border: '1.5px solid #E9D5FF',
            opacity: 1,
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5 text-purple-100">Remediation:</span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Big Number Metrics - 100% Solid Opaque Colored boxes */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2">
          {node.metrics.accuracy && (
            <div
              className="rounded-xl p-2 text-center shadow-inner"
              style={{
                backgroundColor: '#047857',
                border: '2px solid #A7F3D0',
                opacity: 1,
              }}
            >
              <span className="text-[9px] uppercase font-mono font-black block mb-0.5 text-emerald-100">
                Accuracy
              </span>
              <span className="text-xl font-black font-mono tracking-tight text-white">
                {node.metrics.accuracy}
              </span>
            </div>
          )}
          {node.metrics.latency && (
            <div
              className="rounded-xl p-2 text-center shadow-inner"
              style={{
                backgroundColor: '#047857',
                border: '2px solid #A7F3D0',
                opacity: 1,
              }}
            >
              <span className="text-[9px] uppercase font-mono font-black block mb-0.5 text-emerald-100">
                Latency
              </span>
              <span className="text-xl font-black font-mono tracking-tight text-white">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Controls */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-1.5 pt-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
          {!showWhatIfControls ? (
            <button
              onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(true); }}
              className="w-full h-7 flex items-center justify-center gap-1.5 px-2 rounded-lg text-[11px] font-black transition-all duration-150 cursor-pointer shadow hover:opacity-95 active:scale-95"
              style={{
                backgroundColor: '#F59E0B',
                color: '#000000',
              }}
            >
              <Sliders className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>Sensitivity Test ("What-If")</span>
            </button>
          ) : (
            <div
              className="rounded-xl p-2.5 space-y-2 shadow-inner"
              style={{ backgroundColor: '#047857', border: '1.5px solid #A7F3D0', opacity: 1 }}
            >
              <div className="flex items-center justify-between text-xs font-black text-white">
                <span>Vary Dimension:</span>
                <span className="font-mono font-black text-emerald-100 text-sm">{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full cursor-pointer accent-emerald-300"
              />

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 h-7 flex items-center justify-center gap-1 px-2 rounded-lg text-[10px] font-black transition-all duration-150 shadow disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: '#F59E0B', color: '#000000' }}
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={2.5} />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run'}</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(false); }}
                  className="h-7 px-2 text-[10px] font-bold rounded-lg text-white"
                  style={{ border: '1px solid #A7F3D0' }}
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
          className="p-2.5 rounded-xl text-xs font-normal my-1 shadow-inner"
          style={{
            backgroundColor: '#047857',
            border: '2px solid #A7F3D0',
            opacity: 1,
          }}
        >
          <div className="flex items-center gap-1.5 font-black mb-0.5 text-white">
            <Award className="w-4 h-4 text-amber-300" strokeWidth={2.5} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[10px] leading-relaxed text-emerald-100 font-bold">
            Satisfies all constraints with zero performance regressions.
          </p>
        </div>
      )}
    </div>
  );
};
