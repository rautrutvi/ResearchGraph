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
          backgroundColor: '#F2A93B',
          color: '#14161B',
          cursor: 'var(--cursor-hand)',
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
          <circle cx="18" cy="17" r="3.5" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="17" cy="16" r="1" fill="#FFFFFF" />
          <circle cx="26" cy="10" r="3" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="25" cy="9" r="0.8" fill="#FFFFFF" />
          <circle cx="25" cy="25" r="3" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="0.8" fill="#FFFFFF" />
          <path d="M2 2 L2 20 L7 15 L11 23 L14 21 L10 14 L17 14 Z" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="3,3 3,17 6,14 7,4" fill="#FFFFFF" opacity="0.45" />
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
          <line x1="18" y1="18" x2="28" y2="28" stroke="#F2A93B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="8.5" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="5" fill="none" stroke="#14161B" strokeWidth="1" strokeDasharray="2 2" />
          <path d="M7 9 A6 6 0 0 1 15 7" fill="none" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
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
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(45 16 16)" fill="none" stroke="#14161B" strokeWidth="1.75" />
          <ellipse cx="16" cy="16" rx="13.5" ry="5" transform="rotate(-45 16 16)" fill="none" stroke="#14161B" strokeWidth="1.75" />
          <circle cx="24.5" cy="7.5" r="2.25" fill="#FFFFFF" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="7.5" cy="7.5" r="2.25" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="24.5" cy="24.5" r="2.25" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="4.5" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" />
          <circle cx="14.5" cy="14.5" r="1.25" fill="#FFFFFF" />
        </svg>
      )
    },
    {
      name: 'Buttons / Tabs',
      label: 'Pointing Hand',
      hotspot: '9, 2',
      cursorVar: 'var(--cursor-hand)',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <path d="M9 2 C7.8 2 6.8 3 6.8 4.5 L6.8 14 C5.8 14 4.5 15 4.5 16.8 C4.5 19 6.2 20.2 7.8 20.8 L7.8 22 C7.8 26 10 29 14.5 29 C19 29 21.5 26 22 23 L23 17 C23.5 15.8 22.5 14.5 21.2 14 C20.2 13.5 19 14 18.5 14.8 L18.5 12 C18.5 10.5 17 10.5 16.2 12 L16.2 11 C16.2 9.5 14.8 9.5 14 11 L14 4.5 C14 3 13 2 11.8 2 Z" fill="#F2A93B" stroke="#14161B" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M8 4 C8 3.5 8.5 3 9 3 C9.5 3 10 3.5 10 4 L10 6 L8 6 Z" fill="#FFFFFF" opacity="0.85" />
        </svg>
      )
    }
  ];

  return (
    <div
      className="fixed bottom-3 right-4 z-40 p-3 rounded-[12px] shadow-2xl border border-white/20 select-none max-w-xl"
      style={{
        backgroundColor: 'rgba(11, 14, 23, 0.95)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F2A93B]" />
          <h4 className="text-xs font-bold text-white font-mono">
            Research Cursors Inspection (Amber #F2A93B + 1.5px #14161B Outline)
          </h4>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 rounded text-white/60 hover:text-white"
          style={{ cursor: 'var(--cursor-hand)' }}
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
                className="w-10 h-10 rounded flex items-center justify-center p-1"
                style={{ backgroundColor: '#2563EB', cursor: c.cursorVar }}
                title="Visible on Blue Lane #2563EB"
              >
                {c.svg}
              </div>
              {/* Rendered on Dark Background sample */}
              <div
                className="w-10 h-10 rounded flex items-center justify-center p-1"
                style={{ backgroundColor: '#0B0E17', border: '1px solid #1E293B', cursor: c.cursorVar }}
                title="Visible on Dark Canvas #0B0E17"
              >
                {c.svg}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-white leading-tight">{c.name}</div>
              <div className="text-[9px] font-mono text-[#F2A93B]">{c.label}</div>
              <div className="text-[8px] font-mono text-white/50">hotspot: {c.hotspot}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
