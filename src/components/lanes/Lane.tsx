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
    bg: '#172554', // Solid rich dark blue
    border: '2px solid #3B82F6',
    headerBg: '#1D4ED8', // Solid bright royal blue
    headerBorder: '2px solid #60A5FA',
    dot: '#93C5FD',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#1E3A8A',
    countBorder: '#93C5FD',
    countText: '#FFFFFF',
    dropBorder: '#93C5FD',
    dropBg: '#1E40AF',
    boxGlow: '0 4px 14px rgba(29, 78, 216, 0.4)',
  },
  purple: {
    bg: '#3B0764', // Solid rich dark purple
    border: '2px solid #A855F7',
    headerBg: '#7E22CE', // Solid bright royal purple
    headerBorder: '2px solid #C084FC',
    dot: '#E9D5FF',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#581C87',
    countBorder: '#D8B4FE',
    countText: '#FFFFFF',
    dropBorder: '#C084FC',
    dropBg: '#6B21A8',
    boxGlow: '0 4px 14px rgba(126, 34, 206, 0.4)',
  },
  orange: {
    bg: '#451A03', // Solid rich dark amber/orange
    border: '2px solid #F59E0B',
    headerBg: '#B45309', // Solid bright amber/orange
    headerBorder: '2px solid #FCD34D',
    dot: '#FEF3C7',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#78350F',
    countBorder: '#FDE68A',
    countText: '#FFFFFF',
    dropBorder: '#FCD34D',
    dropBg: '#92400E',
    boxGlow: '0 4px 14px rgba(180, 83, 9, 0.4)',
  },
  green: {
    bg: '#022C22', // Solid rich dark emerald
    border: '2px solid #10B981',
    headerBg: '#047857', // Solid bright emerald green
    headerBorder: '2px solid #6EE7B7',
    dot: '#D1FAE5',
    titleColor: '#FFFFFF',
    iconColor: '#FFFFFF',
    countBg: '#065F46',
    countBorder: '#A7F3D0',
    countText: '#FFFFFF',
    dropBorder: '#6EE7B7',
    dropBg: '#065F46',
    boxGlow: '0 4px 14px rgba(4, 120, 87, 0.4)',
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
      className="flex-1 min-w-[240px] max-w-[360px] flex flex-col rounded-2xl overflow-hidden transition-all duration-200 select-none shadow-xl"
      style={{
        backgroundColor: theme.bg,
        border: isDragOver ? `3px solid ${theme.dropBorder}` : theme.border,
        boxShadow: theme.boxGlow,
      }}
    >
      {/* Lane Header - 100% Solid Bright Colored Header */}
      <div
        className="px-4 py-3 shrink-0"
        style={{
          backgroundColor: theme.headerBg,
          borderBottom: theme.headerBorder,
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
            className="px-2 py-0.5 rounded-full text-xs font-mono font-black shrink-0"
            style={{
              backgroundColor: theme.countBg,
              color: theme.countText,
              border: `1.5px solid ${theme.countBorder}`,
            }}
          >
            {count}
          </span>
        </div>

        <p className="text-[11px] font-semibold text-white/90 pl-5 truncate">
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
