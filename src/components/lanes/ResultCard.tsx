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
  const [isHovered, setIsHovered] = useState(false);

  const isSelected = selectedNodeId === node.id;
  const isFailure = node.type === 'failure';
  const isFix = node.type === 'fix';
  const isAnswer = node.title.toLowerCase().includes('answer') || node.tags.includes('Final Answer');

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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative z-10 rounded-[10px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#187A5A' : '#11694D',
        border: isSelected ? '2px solid #F2A93B' : '1px solid #2FA27B',
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#0B4F3A', border: '1px solid #2FA27B' }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-white">
            {typeLabel}
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded-[4px] text-white hover:bg-[#1F8A66] transition-colors"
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
      <p className="text-[11px] line-clamp-3 leading-relaxed mb-2 font-normal" style={{ color: '#D2F5E6' }}>
        {node.summary}
      </p>

      {/* Failure Stack Trace - Inner Box */}
      {isFailure && node.experimentData?.errorLog && (
        <div
          className="p-2 rounded-[8px] text-[10px] font-mono mb-2 font-bold text-white"
          style={{
            backgroundColor: '#8A1F1F',
            border: '1px solid #E5484D',
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5" style={{ color: '#FFE3CC' }}>
            Error Captured:
          </span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch - Inner Box */}
      {isFix && node.experimentData?.fixLog && (
        <div
          className="p-2 rounded-[8px] text-[10px] font-mono mb-2 font-bold text-white"
          style={{
            backgroundColor: '#7340C8',
            border: '1px solid #8554DB',
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5" style={{ color: '#E4D9FF' }}>
            Remediation:
          </span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Metric Number Tiles - Inner Box (--green-inner, big mono white numbers, tiny uppercase label in --green-muted-text) */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2">
          {node.metrics.accuracy && (
            <div
              className="rounded-[8px] p-2 text-center"
              style={{
                backgroundColor: '#1F8A66',
                border: '1px solid #2FA27B',
              }}
            >
              <span
                className="text-[9px] uppercase font-mono font-bold block mb-0.5"
                style={{ color: '#D2F5E6' }}
              >
                Accuracy
              </span>
              <span className="text-xl font-bold font-mono tracking-tight text-white">
                {node.metrics.accuracy}
              </span>
            </div>
          )}
          {node.metrics.latency && (
            <div
              className="rounded-[8px] p-2 text-center"
              style={{
                backgroundColor: '#1F8A66',
                border: '1px solid #2FA27B',
              }}
            >
              <span
                className="text-[9px] uppercase font-mono font-bold block mb-0.5"
                style={{ color: '#D2F5E6' }}
              >
                Latency
              </span>
              <span className="text-xl font-bold font-mono tracking-tight text-white">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Sensitivity Testing Control */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-2" style={{ borderTop: '1px solid #2FA27B' }}>
          {!showWhatIfControls ? (
            <button
              onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(true); }}
              className="w-full h-7 flex items-center justify-center gap-1.5 px-2 rounded-[6px] text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: '#F2A93B',
                color: '#14161B',
                boxShadow: '0 1px 2px #00000066',
              }}
            >
              <Sliders className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Sensitivity Test ("What-If")</span>
            </button>
          ) : (
            <div
              className="rounded-[8px] p-2.5 space-y-2"
              style={{
                backgroundColor: '#1F8A66',
                border: '1px solid #2FA27B',
              }}
            >
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span>Vary Dimension:</span>
                <span className="font-mono text-white text-sm">{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full cursor-pointer accent-[#F2A93B]"
              />

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 h-7 flex items-center justify-center gap-1 px-2 rounded-[6px] text-[10px] font-bold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={2} />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run'}</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(false); }}
                  className="h-7 px-2 text-[10px] font-bold rounded-[6px] text-white cursor-pointer"
                  style={{
                    backgroundColor: '#0B4F3A',
                    border: '1px solid #2FA27B',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Answer Box - Inner Box */}
      {isAnswer && (
        <div
          className="p-2.5 rounded-[8px] text-xs my-1"
          style={{
            backgroundColor: '#1F8A66',
            border: '1px solid #2FA27B',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold mb-0.5 text-white">
            <Award className="w-4 h-4 text-white" strokeWidth={2} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[10px] leading-relaxed font-normal" style={{ color: '#D2F5E6' }}>
            Satisfies all constraints with zero performance regressions.
          </p>
        </div>
      )}
    </div>
  );
};
