import React, { useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { LaneType, useWorkspaceStore } from '../../store/useWorkspaceStore';

interface LaneProps {
  laneType: LaneType;
  title: string;
  hint: string;
  icon: LucideIcon;
  count: number;
  colorScheme: 'blue' | 'purple' | 'orange' | 'green';
  children: React.ReactNode;
}

const colorTheme = {
  blue: {
    laneBg: '#1D3F8F',
    border: '1px solid #4A7BE0',
    innerBg: '#3B6BD0',
    mutedText: '#D3E0FF',
    dragOverBg: '#2B54B5',
  },
  purple: {
    laneBg: '#43207F',
    border: '1px solid #8554DB',
    innerBg: '#7340C8',
    mutedText: '#E4D9FF',
    dragOverBg: '#5B2DA8',
  },
  orange: {
    laneBg: '#6E2E08',
    border: '1px solid #D06E22',
    innerBg: '#B85A14',
    mutedText: '#FFE3CC',
    dragOverBg: '#8F4210',
  },
  green: {
    laneBg: '#0B4F3A',
    border: '1px solid #2FA27B',
    innerBg: '#1F8A66',
    mutedText: '#D2F5E6',
    dragOverBg: '#11694D',
  },
};

export const Lane: React.FC<LaneProps> = ({
  laneType,
  title,
  hint,
  icon: Icon,
  count,
  colorScheme,
  children
}) => {
  const { snapNodeToLane } = useWorkspaceStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const theme = colorTheme[colorScheme];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const nodeId = e.dataTransfer.getData('text/plain');
    if (nodeId) {
      snapNodeToLane(nodeId, laneType);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="flex-1 min-w-[240px] max-w-[360px] flex flex-col rounded-[12px] overflow-hidden select-none"
      style={{
        backgroundColor: isDragOver ? theme.dragOverBg : theme.laneBg,
        border: theme.border,
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      {/* Lane Header - Sits on the lane color itself, separated by 1px solid border */}
      <div
        className="px-4 py-3 shrink-0"
        style={{
          borderBottom: theme.border,
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 shrink-0 text-white" strokeWidth={2} />
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-white">
              {title}
            </h3>
          </div>

          <span
            className="px-2 py-0.5 rounded-[6px] text-xs font-mono font-bold"
            style={{
              backgroundColor: theme.innerBg,
              color: '#FFFFFF',
              border: theme.border,
            }}
          >
            {count}
          </span>
        </div>

        <p
          className="text-[11px] font-normal pl-6"
          style={{ color: theme.mutedText }}
        >
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 relative precision-scrollbar">
        {children}
      </div>
    </div>
  );
};
