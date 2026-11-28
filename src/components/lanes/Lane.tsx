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
    bg: '#111C30', // 100% Solid Opaque Blue Panel
    border: '2px solid #2563EB',
    headerBg: '#1D4ED8', // Solid Vivid Royal Blue
    headerBorder: '2px solid #60A5FA',
    dot: '#93C5FD',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#1E3A8A',
    countBorder: '#93C5FD',
    countText: '#FFFFFF',
    dropBorder: '#60A5FA',
    boxGlow: '0 4px 16px rgba(0,0,0,0.5)',
  },
  purple: {
    bg: '#201035', // 100% Solid Opaque Purple Panel
    border: '2px solid #7C3AED',
    headerBg: '#7E22CE', // Solid Vivid Royal Purple
    headerBorder: '2px solid #C084FC',
    dot: '#E9D5FF',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#581C87',
    countBorder: '#D8B4FE',
    countText: '#FFFFFF',
    dropBorder: '#C084FC',
    boxGlow: '0 4px 16px rgba(0,0,0,0.5)',
  },
  orange: {
    bg: '#2E1505', // 100% Solid Opaque Amber/Orange Panel
    border: '2px solid #EA580C',
    headerBg: '#C2410C', // Solid Vivid Orange
    headerBorder: '2px solid #FDBA74',
    dot: '#FEF3C7',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#7C2D12',
    countBorder: '#FDE68A',
    countText: '#FFFFFF',
    dropBorder: '#FDBA74',
    boxGlow: '0 4px 16px rgba(0,0,0,0.5)',
  },
  green: {
    bg: '#0A2117', // 100% Solid Opaque Emerald Panel
    border: '2px solid #059669',
    headerBg: '#047857', // Solid Vivid Emerald Green
    headerBorder: '2px solid #6EE7B7',
    dot: '#D1FAE5',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#064E3B',
    countBorder: '#A7F3D0',
    countText: '#FFFFFF',
    dropBorder: '#6EE7B7',
    boxGlow: '0 4px 16px rgba(0,0,0,0.5)',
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
      className="flex-1 min-w-[240px] max-w-[360px] flex flex-col rounded-2xl overflow-hidden transition-all duration-200 select-none shadow-2xl"
      style={{
        backgroundColor: theme.bg,
        border: isDragOver ? `3px solid ${theme.dropBorder}` : theme.border,
        boxShadow: theme.boxGlow,
        opacity: 1,
      }}
    >
      {/* 100% Solid Opaque Header */}
      <div
        className="px-4 py-3 shrink-0"
        style={{
          backgroundColor: theme.headerBg,
          borderBottom: theme.headerBorder,
          opacity: 1,
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{
                backgroundColor: theme.dot,
                boxShadow: `0 0 8px ${theme.dot}`,
              }}
            />
            <Icon className="w-4.5 h-4.5 shrink-0" style={{ color: theme.iconColor }} strokeWidth={2.5} />
            <h3
              className="text-xs font-black uppercase tracking-wider truncate"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
          </div>

          <span
            className="px-2 py-0.5 rounded-full text-xs font-mono font-black shrink-0 shadow"
            style={{
              backgroundColor: theme.countBg,
              color: theme.countText,
              border: `1.5px solid ${theme.countBorder}`,
            }}
          >
            {count}
          </span>
        </div>

        <p className="text-[11px] font-bold text-white pl-5 truncate">
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 relative precision-scrollbar" style={{ opacity: 1 }}>
        {children}
      </div>
    </div>
  );
};
