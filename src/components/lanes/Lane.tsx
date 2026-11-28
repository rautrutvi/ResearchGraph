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
    bg: '#0F1829',
    border: '2px solid #2563EB',
    headerBg: '#172744',
    headerBorder: '2px solid #2563EB',
    dot: '#3B82F6',
    titleColor: '#93C5FD',
    iconColor: '#60A5FA',
    countBg: '#1E3A8A',
    countBorder: '#3B82F6',
    countText: '#DBEAFE',
    dropBorder: '#3B82F6',
    dropBg: '#172B4D',
    boxGlow: '0 4px 20px rgba(37,99,235,0.25)',
  },
  purple: {
    bg: '#1A102A',
    border: '2px solid #7C3AED',
    headerBg: '#27173F',
    headerBorder: '2px solid #7C3AED',
    dot: '#A855F7',
    titleColor: '#D8B4FE',
    iconColor: '#C084FC',
    countBg: '#4C1D95',
    countBorder: '#8B5CF6',
    countText: '#F3E8FF',
    dropBorder: '#A855F7',
    dropBg: '#2D1B4D',
    boxGlow: '0 4px 20px rgba(124,58,237,0.25)',
  },
  orange: {
    bg: '#241405',
    border: '2px solid #D97706',
    headerBg: '#361E08',
    headerBorder: '2px solid #D97706',
    dot: '#F59E0B',
    titleColor: '#FDE68A',
    iconColor: '#FBBF24',
    countBg: '#78350F',
    countBorder: '#F59E0B',
    countText: '#FEF3C7',
    dropBorder: '#F59E0B',
    dropBg: '#3D220A',
    boxGlow: '0 4px 20px rgba(217,119,6,0.25)',
  },
  green: {
    bg: '#0A1E14',
    border: '2px solid #059669',
    headerBg: '#112F1F',
    headerBorder: '2px solid #059669',
    dot: '#10B981',
    titleColor: '#A7F3D0',
    iconColor: '#34D399',
    countBg: '#064E3B',
    countBorder: '#10B981',
    countText: '#D1FAE5',
    dropBorder: '#10B981',
    dropBg: '#163825',
    boxGlow: '0 4px 20px rgba(5,150,105,0.25)',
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
      className="flex-1 min-w-[320px] max-w-[370px] flex flex-col rounded-2xl overflow-hidden transition-all duration-200 select-none"
      style={{
        backgroundColor: theme.bg,
        border: isDragOver ? `2.5px solid ${theme.dropBorder}` : theme.border,
        boxShadow: theme.boxGlow,
      }}
    >
      {/* Lane Header - Solid vibrant color */}
      <div
        className="p-4"
        style={{
          backgroundColor: theme.headerBg,
          borderBottom: theme.headerBorder,
        }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2.5">
            <span
              className="w-3 h-3 rounded-full"
              style={{
                backgroundColor: theme.dot,
                boxShadow: `0 0 10px ${theme.dot}`,
              }}
            />
            <Icon className="w-4.5 h-4.5" style={{ color: theme.iconColor }} strokeWidth={2} />
            <h3
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
          </div>

          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold"
            style={{
              backgroundColor: theme.countBg,
              color: theme.countText,
              border: `1.5px solid ${theme.countBorder}`,
            }}
          >
            {count}
          </span>
        </div>

        <p className="text-[12px] font-medium pl-5" style={{ color: '#94A3B8' }}>
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 relative precision-scrollbar">
        {children}
      </div>
    </div>
  );
};
