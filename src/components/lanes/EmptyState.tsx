import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  colorScheme?: 'blue' | 'purple' | 'orange' | 'green';
}

const schemeColors = {
  blue: {
    accent: '#60A5FA',
    bg: '#162744',
    border: '2px dashed #3B82F6',
    titleColor: '#BFDBFE',
    descColor: '#93C5FD',
    btnBg: '#3B82F6',
    btnText: '#FFFFFF',
  },
  purple: {
    accent: '#C084FC',
    bg: '#25173D',
    border: '2px dashed #8B5CF6',
    titleColor: '#E9D5FF',
    descColor: '#D8B4FE',
    btnBg: '#8B5CF6',
    btnText: '#FFFFFF',
  },
  orange: {
    accent: '#FBBF24',
    bg: '#331F0A',
    border: '2px dashed #F59E0B',
    titleColor: '#FEF3C7',
    descColor: '#FDE68A',
    btnBg: '#F59E0B',
    btnText: '#000000',
  },
  green: {
    accent: '#34D399',
    bg: '#112C1D',
    border: '2px dashed #10B981',
    titleColor: '#D1FAE5',
    descColor: '#A7F3D0',
    btnBg: '#10B981',
    btnText: '#000000',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  colorScheme = 'blue',
}) => {
  const colors = schemeColors[colorScheme];

  return (
    <div
      className="p-5 rounded-xl text-left space-y-3 select-none my-1 shadow-md"
      style={{
        backgroundColor: colors.bg,
        border: colors.border,
      }}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="w-5 h-5" style={{ color: colors.accent }} strokeWidth={2} />
        <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.titleColor }}>
          {title}
        </h4>
      </div>

      <p className="text-[12px] leading-relaxed font-normal" style={{ color: colors.descColor }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90 active:scale-95 mt-1"
          style={{ backgroundColor: colors.btnBg, color: colors.btnText }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
