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
    accent: '#93C5FD',
    bg: '#1E3A8A', // Solid bright navy blue
    border: '2px solid #60A5FA',
    titleColor: '#FFFFFF',
    descColor: '#DBEAFE',
    btnBg: '#3B82F6',
    btnText: '#FFFFFF',
  },
  purple: {
    accent: '#E9D5FF',
    bg: '#581C87', // Solid bright purple
    border: '2px solid #C084FC',
    titleColor: '#FFFFFF',
    descColor: '#F3E8FF',
    btnBg: '#9333EA',
    btnText: '#FFFFFF',
  },
  orange: {
    accent: '#FEF3C7',
    bg: '#78350F', // Solid bright orange/amber
    border: '2px solid #FCD34D',
    titleColor: '#FFFFFF',
    descColor: '#FEF3C7',
    btnBg: '#F59E0B',
    btnText: '#000000',
  },
  green: {
    accent: '#D1FAE5',
    bg: '#065F46', // Solid bright emerald
    border: '2px solid #6EE7B7',
    titleColor: '#FFFFFF',
    descColor: '#D1FAE5',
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
      className="p-4 rounded-xl text-left space-y-2.5 select-none my-1 shadow-lg"
      style={{
        backgroundColor: colors.bg,
        border: colors.border,
      }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-5 h-5 shrink-0" style={{ color: colors.accent }} strokeWidth={2.5} />
        <h4 className="text-xs font-black uppercase tracking-wider text-white">
          {title}
        </h4>
      </div>

      <p className="text-[11px] leading-relaxed font-medium" style={{ color: colors.descColor }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all duration-150 cursor-pointer shadow-md hover:opacity-90 active:scale-95 mt-1"
          style={{ backgroundColor: colors.btnBg, color: colors.btnText }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
