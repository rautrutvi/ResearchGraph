import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const CursorShowcase: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-3 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold shadow-lg"
        style={{
          backgroundColor: '#FFFFFF',
          color: '#14161B',
          cursor: 'var(--cursor-target)',
          border: '1.5px solid #14161B',
        }}
        title="View custom cursor inspection panel"
      >
        <Eye className="w-3.5 h-3.5" />
        <span>Cursors</span>
      </button>
    );
  }

  const cursorList = [
    {
      name: 'Default',
      label: 'Connected Nodes',
      hotspot: '2, 2',
      cursorVar: 'var(--cursor-default)',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <line x1="12" y1="14" x2="18" y2="17" stroke="#14161B" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="17" x2="26" y2="10" stroke="#14161B" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="17" x2="25" y2="25" stroke="#14161B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="17" r="3.5" fill="#D5DAE3" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="17" cy="16" r="1" fill="#FFFFFF" />
          <circle cx="26" cy="10" r="3" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="25" cy="9" r="0.8" fill="#D5DAE3" />
          <circle cx="25" cy="25" r="3" fill="#D5DAE3" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="0.8" fill="#FFFFFF" />
          <path d="M2 2 L2 20 L7 15 L11 23 L14 21 L10 14 L17 14 Z" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="3,3 3,17 6,14 7,4" fill="#D5DAE3" opacity="0.7" />
        </svg>
      )
    },
    {
      name: 'Buttons / Tabs',
      label: 'Target Ring',
      hotspot: '16, 16',
      cursorVar: 'var(--cursor-target)',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="10" fill="none" stroke="#14161B" strokeWidth="4" />
          <circle cx="16" cy="16" r="10" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="16" cy="16" r="2.5" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" />
        </svg>
      )
    },
    {
      name: 'Paper / Search',
      label: 'Magnifying Glass',
      hotspot: '12, 12',
      cursorVar: 'var(--cursor-magnify)',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <line x1="18" y1="18" x2="28" y2="28" stroke="#14161B" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="18" y1="18" x2="28" y2="28" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="8.5" fill="#D5DAE3" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="5.5" fill="none" stroke="#14161B" strokeWidth="1" strokeDasharray="2 2" />
          <path d="M7 9 A6 6 0 0 1 15 7" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.5" fill="#14161B" />
        </svg>
      )
    },
    {
      name: 'Reproduce / Run',
      label: 'Research Atom',
      hotspot: '16, 16',
      cursorVar: 'var(--cursor-atom)',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(45 16 16)" fill="none" stroke="#14161B" strokeWidth="2" />
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(45 16 16)" fill="none" stroke="#D5DAE3" strokeWidth="1" />
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(-45 16 16)" fill="none" stroke="#14161B" strokeWidth="2" />
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(-45 16 16)" fill="none" stroke="#D5DAE3" strokeWidth="1" />
          <circle cx="24.5" cy="7.5" r="2.25" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="7.5" cy="7.5" r="2.25" fill="#D5DAE3" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="24.5" cy="24.5" r="2.25" fill="#D5DAE3" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="4.5" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="14.5" cy="14.5" r="1.25" fill="#D5DAE3" />
        </svg>
      )
    }
  ];

  return (
    <div
      className="fixed bottom-3 right-4 z-40 p-3 rounded-[12px] shadow-2xl border border-white/20 select-none max-w-2xl"
      style={{
        backgroundColor: 'rgba(11, 14, 23, 0.95)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#14161B]" />
          <h4 className="text-xs font-bold text-white font-mono">
            Research Cursors: White #FFFFFF + Grey #D5DAE3 + 1.5px #14161B Outline
          </h4>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 rounded text-white/60 hover:text-white"
          style={{ cursor: 'var(--cursor-target)' }}
          title="Minimize inspection panel"
        >
          <EyeOff className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        {cursorList.map((c) => (
          <div
            key={c.name}
            className="rounded-[8px] p-2 flex flex-col items-center gap-1.5"
            style={{
              backgroundColor: '#161D2B',
              cursor: c.cursorVar,
            }}
            title={`Hover to test ${c.label} (${c.cursorVar})`}
          >
            <div className="flex items-center gap-1 justify-center">
              {/* Rendered on Blue Lane sample */}
              <div
                className="w-8 h-8 rounded flex items-center justify-center p-0.5"
                style={{ backgroundColor: '#2563EB', cursor: c.cursorVar }}
                title="Visible on Blue Lane #2563EB"
              >
                {c.svg}
              </div>
              {/* Rendered on Orange Lane sample */}
              <div
                className="w-8 h-8 rounded flex items-center justify-center p-0.5"
                style={{ backgroundColor: '#EA580C', cursor: c.cursorVar }}
                title="Visible on Orange Lane #EA580C"
              >
                {c.svg}
              </div>
              {/* Rendered on Dark Background sample */}
              <div
                className="w-8 h-8 rounded flex items-center justify-center p-0.5"
                style={{ backgroundColor: '#0B0E17', border: '1px solid #1E293B', cursor: c.cursorVar }}
                title="Visible on Dark Canvas #0B0E17"
              >
                {c.svg}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-white leading-tight">{c.name}</div>
              <div className="text-[9px] font-mono text-[#D5DAE3]">{c.label}</div>
              <div className="text-[8px] font-mono text-white/50">hotspot: {c.hotspot}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
