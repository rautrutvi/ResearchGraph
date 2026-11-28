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
    bg: '#DBEAFE',
    iconColor: '#2563EB',
    titleColor: '#1E3A8A',
    mutedText: '#1E40AF',
  },
  purple: {
    bg: '#EDE9FE',
    iconColor: '#7C3AED',
    titleColor: '#4C1D95',
    mutedText: '#6D28D9',
  },
  orange: {
    bg: '#FFEDD5',
    iconColor: '#EA580C',
    titleColor: '#7C2D12',
    mutedText: '#9A3412',
  },
  green: {
    bg: '#D1FAE5',
    iconColor: '#059669',
    titleColor: '#064E3B',
    mutedText: '#047857',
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
      className="p-3.5 rounded-[12px] text-left space-y-2.5 select-none my-1"
      style={{
        backgroundColor: colors.bg,
      }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0" style={{ color: colors.iconColor }} strokeWidth={2} />
        <h4 className="text-xs font-bold" style={{ color: colors.titleColor }}>
          {title}
        </h4>
      </div>

      <p className="text-[11px] leading-relaxed font-normal" style={{ color: colors.mutedText }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: '#F2A93B',
            color: '#14161B',
          }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
