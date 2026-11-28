import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  colorScheme: 'blue' | 'purple' | 'orange' | 'green';
}

const colorMap = {
  blue: {
    bg: 'bg-blue-50/80 dark:bg-blue-950/20',
    border: 'border-blue-200/80 dark:border-blue-800/40',
    text: 'text-blue-600 dark:text-blue-400',
    btn: 'bg-blue-600 hover:bg-blue-700 text-white',
  },
  purple: {
    bg: 'bg-purple-50/80 dark:bg-purple-950/20',
    border: 'border-purple-200/80 dark:border-purple-800/40',
    text: 'text-purple-600 dark:text-purple-400',
    btn: 'bg-purple-600 hover:bg-purple-700 text-white',
  },
  orange: {
    bg: 'bg-amber-50/80 dark:bg-amber-950/20',
    border: 'border-amber-200/80 dark:border-amber-800/40',
    text: 'text-amber-600 dark:text-amber-400',
    btn: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  green: {
    bg: 'bg-emerald-50/80 dark:bg-emerald-950/20',
    border: 'border-emerald-200/80 dark:border-emerald-800/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  colorScheme,
}) => {
  const colors = colorMap[colorScheme];

  return (
    <div className={`p-6 rounded-2xl border-2 border-dashed ${colors.border} ${colors.bg} text-center flex flex-col items-center justify-center space-y-3 transition-all my-2 select-none`}>
      <div className={`w-11 h-11 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200/60 dark:border-slate-700 flex items-center justify-center ${colors.text}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="space-y-1 max-w-[260px]">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">{description}</p>
      </div>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all hover:scale-[1.02] cursor-pointer ${colors.btn}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
