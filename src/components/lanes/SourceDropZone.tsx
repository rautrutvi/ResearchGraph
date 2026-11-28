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
    { type: 'paper' as NodeType, label: 'Paper', bg: '#1D4ED8', color: '#FFFFFF' },
    { type: 'code' as NodeType, label: 'Code', bg: '#4338CA', color: '#FFFFFF' },
    { type: 'dataset' as NodeType, label: 'Data', bg: '#B45309', color: '#FFFFFF' },
  ];

  return (
    <div className="space-y-2.5" style={{ opacity: 1 }}>
      {/* Drop Zone - 100% Solid Opaque Lighter Blue Box (Pops against dark navy lane) */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative rounded-xl p-3.5 text-center transition-all duration-200 cursor-pointer select-none shadow-xl"
        style={{
          border: isDragging ? '3px solid #FFFFFF' : '2px solid #60A5FA',
          backgroundColor: '#2563EB', // Lighter Solid Blue
          opacity: 1,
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
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shadow-md"
            style={{ backgroundColor: '#1E40AF' }}
          >
            <UploadCloud className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xs font-black text-white tracking-wide">
            Drag papers here or click to upload
          </span>
          <span className="text-[10px] font-bold text-blue-100">
            PDF, arXiv links, GitHub URLs, notes
          </span>
        </div>
      </div>

      {/* Quick Paste & Add Form - Solid Blue Box */}
      <form
        onSubmit={handleLinkSubmit}
        className="space-y-2 p-2.5 rounded-xl shadow-xl"
        style={{ backgroundColor: '#1D4ED8', border: '2px solid #60A5FA', opacity: 1 }}
      >
        <div className="relative">
          <Link2
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-white"
            strokeWidth={2.5}
          />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Paste URL, arXiv link or title..."
            disabled={isSubmitting}
            className="w-full rounded-lg pl-8 pr-2.5 py-1.5 text-xs font-bold focus:outline-none transition-all placeholder-blue-200 text-white"
            style={{
              backgroundColor: '#1E40AF',
              border: '1.5px solid #93C5FD',
              color: '#FFFFFF',
              opacity: 1,
            }}
          />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Type Selector */}
          <div
            className="flex items-center p-0.5 rounded-lg text-[10px]"
            style={{ backgroundColor: '#1E40AF', border: '1px solid #60A5FA' }}
          >
            {typeButtons.map((btn) => (
              <button
                key={btn.type}
                type="button"
                onClick={() => setSelectedType(btn.type)}
                className="px-2 py-0.5 rounded-md font-bold transition-all"
                style={{
                  backgroundColor: selectedType === btn.type ? btn.bg : 'transparent',
                  color: '#FFFFFF',
                }}
                title={btn.label}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!linkInput.trim() || isSubmitting}
            className="flex-1 h-7 flex items-center justify-center gap-1 px-2.5 rounded-lg text-xs font-black transition-all duration-150 cursor-pointer hover:opacity-95 active:scale-95 disabled:opacity-40 shadow-md"
            style={{ backgroundColor: '#F59E0B', color: '#000000' }}
          >
            {isSubmitting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                <span>Add</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="h-7 w-7 rounded-lg flex items-center justify-center transition-all duration-150 shadow-md"
            style={{
              backgroundColor: '#F59E0B',
              color: '#000000',
            }}
            title="Write a note"
          >
            <StickyNote className="w-3.5 h-3.5" strokeWidth={2.5} />
          </button>
        </div>
      </form>

      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: '#000000' }}>
          <div
            className="w-full max-w-md p-5 space-y-4 rounded-2xl shadow-2xl"
            style={{ backgroundColor: '#1E40AF', border: '2.5px solid #93C5FD', opacity: 1 }}
          >
            <div className="flex items-center justify-between pb-2" style={{ borderBottom: '1.5px solid #60A5FA' }}>
              <div className="flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-amber-300" strokeWidth={2.5} />
                <h3 className="text-sm font-black text-white">Write Research Note</h3>
              </div>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-white hover:text-amber-300"
              >
                <X className="w-5 h-5" strokeWidth={2.5} />
              </button>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider block mb-1 text-amber-300">
                  Note Title / Hypothesis
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Constraint: Latency must stay under 25ms"
                  className="w-full rounded-lg p-2.5 text-xs text-white placeholder-blue-200 focus:outline-none font-bold"
                  style={{
                    backgroundColor: '#1E3A8A',
                    border: '1.5px solid #93C5FD',
                    opacity: 1,
                  }}
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase tracking-wider block mb-1 text-purple-200">
                  Observations / Details
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add experimental criteria, target hardware specifications, or literature notes..."
                  rows={4}
                  className="w-full rounded-lg p-2.5 text-xs text-white placeholder-blue-200 focus:outline-none font-medium"
                  style={{
                    backgroundColor: '#1E3A8A',
                    border: '1.5px solid #93C5FD',
                    opacity: 1,
                  }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="h-8 px-3 rounded-lg text-xs font-bold text-white hover:bg-blue-900"
                  style={{ border: '1.5px solid #60A5FA' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!noteTitle.trim() || isSubmitting}
                  className="h-8 px-4 rounded-lg text-xs font-black text-black shadow-lg hover:opacity-90"
                  style={{ backgroundColor: '#F59E0B' }}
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
