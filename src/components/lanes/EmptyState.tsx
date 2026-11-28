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
    bg: '#2B54B5',
    border: '1.5px dashed #4A7BE0',
    mutedText: '#D3E0FF',
  },
  purple: {
    bg: '#5B2DA8',
    border: '1.5px dashed #8554DB',
    mutedText: '#E4D9FF',
  },
  orange: {
    bg: '#8F4210',
    border: '1.5px dashed #D06E22',
    mutedText: '#FFE3CC',
  },
  green: {
    bg: '#11694D',
    border: '1.5px dashed #2FA27B',
    mutedText: '#D2F5E6',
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
      className="p-3.5 rounded-[10px] text-left space-y-2.5 select-none my-1"
      style={{
        backgroundColor: colors.bg,
        border: colors.border,
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0 text-white" strokeWidth={2} />
        <h4 className="text-xs font-bold text-white">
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
            boxShadow: '0 1px 2px #00000066',
          }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
