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
      className="relative z-10 rounded-[12px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#3E9874' : isSelected ? '#3E9874' : '#12704F',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#093D2D' }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-white">
            {typeLabel}
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded-[4px] text-white hover:bg-[#3E9874] transition-colors"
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
          className="p-2.5 rounded-[10px] text-[10px] font-mono mb-2 font-bold text-white"
          style={{
            backgroundColor: '#E5484D',
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5 text-[#FFE3CC]">
            Error Captured:
          </span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch - Inner Box */}
      {isFix && node.experimentData?.fixLog && (
        <div
          className="p-2.5 rounded-[10px] text-[10px] font-mono mb-2 font-bold"
          style={{
            backgroundColor: '#A98BEA',
            color: '#1E0B44',
          }}
        >
          <span className="block text-[9px] uppercase tracking-wider mb-0.5 text-[#1E0B44]">
            Remediation:
          </span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Metric Number Tiles - Inner Box (--green-inner #7FD9AE, dark mono text #052A1D) */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2">
          {node.metrics.accuracy && (
            <div
              className="rounded-[10px] p-2.5 text-center"
              style={{
                backgroundColor: '#7FD9AE',
              }}
            >
              <span className="text-[9px] uppercase font-mono font-bold block mb-0.5 text-[#052A1D]">
                Accuracy
              </span>
              <span className="text-xl font-bold font-mono tracking-tight text-[#052A1D]">
                {node.metrics.accuracy}
              </span>
            </div>
          )}
          {node.metrics.latency && (
            <div
              className="rounded-[10px] p-2.5 text-center"
              style={{
                backgroundColor: '#7FD9AE',
              }}
            >
              <span className="text-[9px] uppercase font-mono font-bold block mb-0.5 text-[#052A1D]">
                Latency
              </span>
              <span className="text-xl font-bold font-mono tracking-tight text-[#052A1D]">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Sensitivity Testing Control - No divider line */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-1">
          {!showWhatIfControls ? (
            <button
              onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(true); }}
              className="w-full h-7 flex items-center justify-center gap-1.5 px-2 rounded-[6px] text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: '#F2A93B',
                color: '#14161B',
              }}
            >
              <Sliders className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Sensitivity Test ("What-If")</span>
            </button>
          ) : (
            <div
              className="rounded-[10px] p-2.5 space-y-2"
              style={{
                backgroundColor: '#7FD9AE',
              }}
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#052A1D]">
                <span>Vary Dimension:</span>
                <span className="font-mono text-[#052A1D] text-sm">{sliderVal}px</span>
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
                  className="h-7 px-2 text-[10px] font-bold rounded-[6px] text-white cursor-pointer hover:bg-[#0E543C]"
                  style={{
                    backgroundColor: '#093D2D',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Answer Box - Inner Box (--green-inner #7FD9AE, dark text #052A1D, radius 10px) */}
      {isAnswer && (
        <div
          className="p-2.5 rounded-[10px] text-xs my-1"
          style={{
            backgroundColor: '#7FD9AE',
            color: '#052A1D',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold mb-0.5 text-[#052A1D]">
            <Award className="w-4 h-4 text-[#052A1D]" strokeWidth={2} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[10px] leading-relaxed font-normal text-[#052A1D]">
            Satisfies all constraints with zero performance regressions.
          </p>
        </div>
      )}
    </div>
  );
};
