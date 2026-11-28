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
    { type: 'paper' as NodeType, label: 'Paper', bg: '#1E3A8A', color: '#93C5FD' },
    { type: 'code' as NodeType, label: 'Code', bg: '#312E81', color: '#C7D2FE' },
    { type: 'dataset' as NodeType, label: 'Data', bg: '#78350F', color: '#FDE68A' },
  ];

  return (
    <div className="space-y-3">
      {/* Drop Zone - Solid colored navy box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative rounded-xl p-5 text-center transition-all duration-200 cursor-pointer select-none shadow-md"
        style={{
          border: isDragging ? '2.5px solid #60A5FA' : '2px dashed #3B82F6',
          backgroundColor: isDragging ? '#1E3A6E' : '#142542',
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

        <div className="flex flex-col items-center justify-center space-y-1.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-1"
            style={{ backgroundColor: '#2563EB' }}
          >
            <UploadCloud className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <span className="text-xs font-bold text-white tracking-wide">
            Drag papers here or click to upload
          </span>
          <span className="text-[11px] font-medium" style={{ color: '#93C5FD' }}>
            PDF, arXiv links, GitHub URLs, datasets or notes
          </span>
        </div>
      </div>

      {/* Quick Paste & Add Form - Solid Blue Box */}
      <form
        onSubmit={handleLinkSubmit}
        className="space-y-2.5 p-3 rounded-xl shadow-md"
        style={{ backgroundColor: '#172B4D', border: '1.5px solid #2563EB' }}
      >
        <div className="relative">
          <Link2
            className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-blue-400"
            strokeWidth={2}
          />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Paste URL, arXiv link or title..."
            disabled={isSubmitting}
            className="w-full rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none transition-all placeholder-blue-300"
            style={{
              backgroundColor: '#0F1C33',
              border: '1.5px solid #3B82F6',
              color: '#FFFFFF',
            }}
          />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Type Selector */}
          <div
            className="flex items-center p-0.5 rounded-lg text-[11px]"
            style={{ backgroundColor: '#0F1C33', border: '1px solid #2563EB' }}
          >
            {typeButtons.map((btn) => (
              <button
                key={btn.type}
                type="button"
                onClick={() => setSelectedType(btn.type)}
                className="px-2.5 py-1 rounded-md font-bold transition-all"
                style={{
                  backgroundColor: selectedType === btn.type ? btn.bg : 'transparent',
                  color: selectedType === btn.type ? btn.color : '#94A3B8',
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
            className="flex-1 h-8 flex items-center justify-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer hover:opacity-90 active:scale-95 disabled:opacity-40 shadow"
            style={{ backgroundColor: '#3B82F6', color: '#FFFFFF' }}
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>Add Source</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150 shadow"
            style={{
              backgroundColor: '#3B82F6',
              color: '#FFFFFF',
            }}
            title="Write a note"
          >
            <StickyNote className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </form>

      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}>
          <div
            className="w-full max-w-md p-5 space-y-4 rounded-2xl shadow-2xl"
            style={{ backgroundColor: '#13213B', border: '2px solid #3B82F6' }}
          >
            <div className="flex items-center justify-between pb-2" style={{ borderBottom: '1px solid #2563EB' }}>
              <div className="flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-amber-400" strokeWidth={2} />
                <h3 className="text-sm font-bold text-white">Write Research Note</h3>
              </div>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-amber-300">
                  Note Title / Hypothesis
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Constraint: Latency must stay under 25ms"
                  className="w-full rounded-lg p-2.5 text-xs text-white placeholder-gray-400 focus:outline-none"
                  style={{
                    backgroundColor: '#0F1A2E',
                    border: '1.5px solid #3B82F6',
                  }}
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-purple-300">
                  Observations / Details
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add experimental criteria, target hardware specifications, or literature notes..."
                  rows={4}
                  className="w-full rounded-lg p-2.5 text-xs text-white placeholder-gray-400 focus:outline-none"
                  style={{
                    backgroundColor: '#0F1A2E',
                    border: '1.5px solid #3B82F6',
                  }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="h-8 px-3 rounded-lg text-xs font-semibold text-gray-300 hover:text-white"
                  style={{ border: '1px solid #3B82F6' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!noteTitle.trim() || isSubmitting}
                  className="h-8 px-4 rounded-lg text-xs font-bold text-white shadow hover:opacity-90"
                  style={{ backgroundColor: '#2563EB' }}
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
