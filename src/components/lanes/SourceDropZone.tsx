import React, { useState } from 'react';
import {
  UploadCloud,
  Plus,
  Link2,
  StickyNote,
  Loader2,
  X
} from 'lucide-react';
import { NodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const SourceDropZone: React.FC = () => {
  const { addNewSource } = useWorkspaceStore();
  const [isDragging, setIsDragging] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [selectedType, setSelectedType] = useState<NodeType>('paper');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const fileName = file.name.replace(/\.[^/.]+$/, '');
      setIsSubmitting(true);
      try {
        await addNewSource(fileName, 'paper', ['PDF Upload', 'Local File'], `Uploaded file: ${file.name} (${Math.round(file.size / 1024)} KB)`);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const text = e.dataTransfer.getData('text/plain');
    if (text) {
      setIsSubmitting(true);
      try {
        await addNewSource(text.trim());
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkInput.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addNewSource(linkInput.trim(), selectedType);
      setLinkInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await addNewSource(noteTitle.trim(), 'note', ['Researcher Note'], noteContent.trim());
      setNoteTitle('');
      setNoteContent('');
      setShowNoteModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeButtons = [
    { type: 'paper' as NodeType, label: 'Paper' },
    { type: 'code' as NodeType, label: 'Code' },
    { type: 'dataset' as NodeType, label: 'Data' },
  ];

  return (
    <div className="space-y-2.5">
      {/* Drop Zone: Solid fill #3B82F6, switches to #BFDBFE on drag. No borders. */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative rounded-[12px] p-3 text-center cursor-pointer select-none"
        style={{
          backgroundColor: isDragging ? '#BFDBFE' : '#3B82F6',
        }}
        onClick={() => {
          const input = document.getElementById('source-file-upload') as HTMLInputElement;
          input?.click();
        }}
      >
        <input
          id="source-file-upload"
          type="file"
          className="hidden"
          accept=".pdf,.txt,.md,.json,.csv"
          onChange={async (e) => {
            if (e.target.files && e.target.files.length > 0) {
              const file = e.target.files[0];
              setIsSubmitting(true);
              try {
                await addNewSource(file.name.replace(/\.[^/.]+$/, ''), 'paper', ['Uploaded File'], `Uploaded: ${file.name}`);
              } finally {
                setIsSubmitting(false);
              }
            }
          }}
        />

        <div className="flex flex-col items-center justify-center space-y-1">
          <UploadCloud className="w-5 h-5 text-white" strokeWidth={2} />
          <span className="text-xs font-bold text-white">
            Drag papers here or click to upload
          </span>
          <span className="text-[10px] font-medium" style={{ color: '#E0E7FF' }}>
            PDF, arXiv links, GitHub URLs, notes
          </span>
        </div>
      </div>

      {/* Paste-URL Row: Inner Box (--blue-inner #BFDBFE, dark text #0B1B3F, radius 10px) */}
      <form
        onSubmit={handleLinkSubmit}
        className="space-y-2 p-2.5 rounded-[10px]"
        style={{
          backgroundColor: '#BFDBFE',
        }}
      >
        <div className="relative">
          <Link2
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2"
            style={{ color: '#0B1B3F' }}
            strokeWidth={2}
          />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Paste URL, arXiv link or title..."
            disabled={isSubmitting}
            className="w-full rounded-[6px] pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none placeholder-[#E0E7FF]"
            style={{
              backgroundColor: '#3B82F6',
              color: '#FFFFFF',
            }}
            onFocus={(e) => {
              e.target.style.backgroundColor = '#60A5FA';
            }}
            onBlur={(e) => {
              e.target.style.backgroundColor = '#3B82F6';
            }}
          />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Type Selector */}
          <div
            className="flex items-center p-0.5 rounded-[6px]"
            style={{ backgroundColor: '#3B82F6' }}
          >
            {typeButtons.map((btn) => (
              <button
                key={btn.type}
                type="button"
                onClick={() => setSelectedType(btn.type)}
                className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold"
                style={{
                  backgroundColor: selectedType === btn.type ? '#1D4ED8' : 'transparent',
                  color: selectedType === btn.type ? '#FFFFFF' : '#E0E7FF',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!linkInput.trim() || isSubmitting}
            className="flex-1 h-7 flex items-center justify-center gap-1 px-2.5 rounded-[6px] text-xs font-bold cursor-pointer disabled:opacity-40"
            style={{
              backgroundColor: '#F2A93B',
              color: '#14161B',
            }}
          >
            {isSubmitting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>Add</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="h-7 w-7 rounded-[6px] flex items-center justify-center text-white cursor-pointer hover:bg-[#60A5FA] transition-colors"
            style={{
              backgroundColor: '#3B82F6',
            }}
            title="Write a note"
          >
            <StickyNote className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </button>
        </div>
      </form>

      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div
            className="w-full max-w-md p-5 space-y-4 rounded-[14px]"
            style={{
              backgroundColor: '#2563EB',
            }}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-white" strokeWidth={2} />
                <h3 className="text-sm font-bold text-white">Write Research Note</h3>
              </div>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-white hover:opacity-80"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: '#D3E0FF' }}>
                  Note Title / Hypothesis
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Constraint: Latency must stay under 25ms"
                  className="w-full rounded-[8px] p-2.5 text-xs text-white focus:outline-none placeholder-[#D3E0FF]"
                  style={{
                    backgroundColor: '#2A55B8',
                  }}
                  onFocus={(e) => { e.target.style.backgroundColor = '#3D68C8'; }}
                  onBlur={(e) => { e.target.style.backgroundColor = '#2A55B8'; }}
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: '#D3E0FF' }}>
                  Observations / Details
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add experimental criteria, target hardware specifications, or literature notes..."
                  rows={4}
                  className="w-full rounded-[8px] p-2.5 text-xs text-white focus:outline-none placeholder-[#D3E0FF]"
                  style={{
                    backgroundColor: '#2A55B8',
                  }}
                  onFocus={(e) => { e.target.style.backgroundColor = '#3D68C8'; }}
                  onBlur={(e) => { e.target.style.backgroundColor = '#2A55B8'; }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="h-8 px-3 rounded-[8px] text-xs font-bold text-white cursor-pointer hover:bg-[#3D68C8]"
                  style={{ backgroundColor: '#2A55B8' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!noteTitle.trim() || isSubmitting}
                  className="h-8 px-4 rounded-[8px] text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                >
                  Save to Lane 1
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
