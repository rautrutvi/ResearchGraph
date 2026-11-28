import React, { useState } from 'react';
import {
  X,
  Bot,
  History,
  Info,
  Play,
  Pause,
  Check,
  CornerDownRight,
  ShieldAlert,
  ExternalLink,
  FileEdit,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ActionStatus } from '../../types';

const AGENT_BADGE_CONFIG: Record<string, { initial: string; bg: string; color: string }> = {
  Reader: { initial: 'R', bg: '#1D3F8F', color: '#FFFFFF' },
  Summarizer: { initial: 'S', bg: '#43207F', color: '#FFFFFF' },
  Clusterer: { initial: 'C', bg: '#6E2E08', color: '#FFFFFF' },
  Debugger: { initial: 'D', bg: '#0B4F3A', color: '#FFFFFF' },
};

export const SidePanel: React.FC = () => {
  const {
    isSidePanelOpen,
    setSidePanelOpen,
    activeSideTab,
    setActiveSideTab,
    agentActions,
    agents,
    controllerFeed,
    updateAgentActionStatus,
    selectedNodeId,
    setSelectedNodeId,
    nodes,
    edges,
    updateNode,
    deleteNode
  } = useWorkspaceStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  const [notesText, setNotesText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [redirectActionId, setRedirectActionId] = useState<string | null>(null);
  const [redirectPrompt, setRedirectPrompt] = useState('');

  React.useEffect(() => {
    if (selectedNode) {
      setNotesText(selectedNode.notes || '');
      setTitleInput(selectedNode.title);
      setIsEditingTitle(false);
    }
  }, [selectedNode?.id]);

  if (!isSidePanelOpen) return null;

  const handleStatusChange = async (actionId: string, status: ActionStatus) => {
    await updateAgentActionStatus(actionId, status);
  };

  const handleRedirectSubmit = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    if (!redirectPrompt.trim()) return;
    await updateAgentActionStatus(actionId, 'paused', `Redirected by researcher: ${redirectPrompt}`);
    setRedirectActionId(null);
    setRedirectPrompt('');
  };

  const handleNotesBlur = () => {
    if (selectedNode) updateNode(selectedNode.id, { notes: notesText });
  };

  const handleSaveTitle = () => {
    if (selectedNode && titleInput.trim()) {
      updateNode(selectedNode.id, { title: titleInput.trim() });
      setIsEditingTitle(false);
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim() || !selectedNode) return;
    const tag = newTagInput.trim().replace(/^#/, '');
    if (!selectedNode.tags.includes(tag)) {
      updateNode(selectedNode.id, { tags: [...selectedNode.tags, tag] });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedNode) return;
    updateNode(selectedNode.id, { tags: selectedNode.tags.filter((t) => t !== tagToRemove) });
  };

  const connectedEdges = selectedNode
    ? edges.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
    : [];

  const linkedNodes = connectedEdges.map((edge) => {
    const isOut = edge.from === selectedNode?.id;
    const otherId = isOut ? edge.to : edge.from;
    const otherNode = nodes.find((n) => n.id === otherId);
    return { edge, otherNode, direction: isOut ? 'outgoing' : 'incoming' };
  });

  const getStatusChip = (status: ActionStatus) => {
    const configs: Record<string, { label: string; bg: string; text: string }> = {
      running: { label: 'running', bg: '#3B6BD0', text: '#FFFFFF' },
      awaiting_approval: { label: 'awaiting approval', bg: '#F2A93B', text: '#14161B' },
      approved: { label: 'done', bg: '#2FBF71', text: '#14161B' },
      done: { label: 'done', bg: '#2FBF71', text: '#14161B' },
      paused: { label: 'paused', bg: '#3E465A', text: '#E8EAEE' },
      rejected: { label: 'rejected', bg: '#E5484D', text: '#FFFFFF' },
      failed: { label: 'failed', bg: '#E5484D', text: '#FFFFFF' },
    };
    const cfg = configs[status];
    if (!cfg) return null;
    return (
      <span
        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-[4px] font-bold"
        style={{
          backgroundColor: cfg.bg,
          color: cfg.text,
        }}
      >
        {status === 'awaiting_approval' && <ShieldAlert className="w-2.5 h-2.5" />}
        {cfg.label}
      </span>
    );
  };

  const tabConfig = [
    { key: 'agents', label: 'Agents', icon: Bot },
    { key: 'timeline', label: 'Timeline', icon: History },
    { key: 'details', label: 'Details', icon: Info },
  ];

  return (
    <aside
      className="w-88 flex flex-col h-full z-20 select-none"
      style={{
        backgroundColor: '#1B1E25',
        borderLeft: '1px solid #2F3544',
      }}
    >
      {/* Header & Tabs */}
      <div
        className="p-3 flex items-center justify-between"
        style={{
          backgroundColor: '#1B1E25',
          borderBottom: '1px solid #2F3544',
        }}
      >
        <div
          className="flex items-center gap-1 p-0.5 rounded-[8px] text-xs"
          style={{ backgroundColor: '#232733', border: '1px solid #2F3544' }}
        >
          {tabConfig.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeSideTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveSideTab(tab.key as any)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-[6px] text-xs font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: isActive ? '#2B3040' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#9AA3B2',
                }}
              >
                <TabIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSidePanelOpen(false)}
          className="p-1.5 rounded-[6px] text-[#9AA3B2] hover:text-white transition-colors"
          title="Close panel"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* AGENTS TAB */}
      {activeSideTab === 'agents' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {/* Agent Roster */}
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider block mb-2 text-[#9AA3B2]">
              Active Agent Team
            </span>
            <div className="grid grid-cols-2 gap-2">
              {agents.map((ag) => {
                const badge = AGENT_BADGE_CONFIG[ag.name] || { initial: ag.name[0], bg: '#3E465A', color: '#FFFFFF' };
                return (
                  <div
                    key={ag.name}
                    className="p-2.5 rounded-[8px] space-y-1"
                    style={{
                      backgroundColor: '#232733',
                      border: '1px solid #2F3544',
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-5 h-5 rounded-[4px] flex items-center justify-center font-mono font-bold text-[10px]"
                        style={{ backgroundColor: badge.bg, color: badge.color }}
                      >
                        {badge.initial}
                      </span>
                      <span className="font-bold text-xs text-white">{ag.name}</span>
                    </div>
                    <p className="text-[11px] line-clamp-1 text-[#9AA3B2]">{ag.role}</p>
                    <span className="text-[10px] font-mono text-[#6B7385] block">
                      Score: {ag.score}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Log */}
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider block mb-2 text-[#9AA3B2]">
              Live Action Log ({agentActions.length})
            </span>

            {agentActions.length === 0 ? (
              <div
                className="p-6 rounded-[8px] text-center text-xs font-medium"
                style={{
                  backgroundColor: '#232733',
                  border: '1px dashed #3E465A',
                  color: '#9AA3B2',
                }}
              >
                No agent actions yet. Add a source paper in Lane 1 to activate the fleet.
              </div>
            ) : (
              <div className="space-y-2">
                {agentActions.map((action) => {
                  const badge = AGENT_BADGE_CONFIG[action.agent] || { initial: action.agent[0], bg: '#3E465A', color: '#FFFFFF' };
                  return (
                    <div
                      key={action.id}
                      className="p-3 rounded-[8px] space-y-2"
                      style={{
                        backgroundColor: '#232733',
                        border: '1px solid #2F3544',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-[4px] flex items-center justify-center font-mono font-bold text-xs"
                            style={{ backgroundColor: badge.bg, color: badge.color }}
                          >
                            {badge.initial}
                          </span>
                          <span className="font-mono text-xs font-bold text-white">
                            {action.agent}
                          </span>
                        </div>
                        {getStatusChip(action.status)}
                      </div>

                      <p className="font-bold text-xs leading-snug text-white">
                        {action.action}
                      </p>
                      <p className="text-[11px] leading-relaxed font-normal text-[#9AA3B2]">
                        {action.reason}
                      </p>

                      {/* Controls */}
                      <div className="flex items-center gap-1.5 pt-2" style={{ borderTop: '1px solid #2F3544' }}>
                        {action.status === 'running' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'paused')}
                            className="h-6 px-2.5 rounded-[4px] text-[11px] font-medium flex items-center gap-1 cursor-pointer text-[#E8EAEE] hover:bg-[#2B3040] border border-[#3E465A]"
                          >
                            <Pause className="w-2.5 h-2.5" strokeWidth={1.75} />
                            <span>Pause</span>
                          </button>
                        )}

                        {action.status === 'paused' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'running')}
                            className="h-6 px-2.5 rounded-[4px] text-[11px] font-bold flex items-center gap-1 cursor-pointer text-white"
                            style={{ backgroundColor: '#1D3F8F' }}
                          >
                            <Play className="w-2.5 h-2.5" strokeWidth={1.75} />
                            <span>Resume</span>
                          </button>
                        )}

                        {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                          <>
                            <button
                              onClick={() => handleStatusChange(action.id, 'approved')}
                              className="h-6 px-2.5 rounded-[4px] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              style={{ backgroundColor: '#2FBF71', color: '#14161B' }}
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(action.id, 'rejected')}
                              className="h-6 px-2.5 rounded-[4px] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              style={{ backgroundColor: '#E5484D', color: '#FFFFFF' }}
                            >
                              <X className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setRedirectActionId(redirectActionId === action.id ? null : action.id)}
                          className="h-6 px-2.5 rounded-[4px] text-[11px] font-medium flex items-center gap-1 cursor-pointer ml-auto text-[#9AA3B2] hover:text-white border border-[#3E465A]"
                        >
                          <CornerDownRight className="w-2.5 h-2.5" strokeWidth={1.75} />
                          <span>Redirect</span>
                        </button>
                      </div>

                      {/* Redirect prompt input */}
                      {redirectActionId === action.id && (
                        <form onSubmit={(e) => handleRedirectSubmit(e, action.id)} className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={redirectPrompt}
                            onChange={(e) => setRedirectPrompt(e.target.value)}
                            placeholder="Provide new instructions..."
                            className="flex-1 rounded-[6px] px-2.5 py-1 text-xs text-white focus:outline-none"
                            style={{
                              backgroundColor: '#1B1E25',
                              border: '1px solid #F2A93B',
                            }}
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="px-3 py-1 rounded-[6px] text-xs font-bold"
                            style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                          >
                            Send
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TIMELINE TAB */}
      {activeSideTab === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 precision-scrollbar">
          <span className="text-[11px] uppercase font-bold tracking-wider block mb-2 text-[#9AA3B2]">
            Immutable Audit History
          </span>

          <div className="relative ml-3 pl-4 space-y-4" style={{ borderLeft: '1px solid #3E465A' }}>
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="relative text-xs space-y-0.5">
                <div
                  className="absolute -left-[20px] top-1.5 w-2 h-2 rounded-full"
                  style={{ backgroundColor: '#F2A93B' }}
                />
                <span className="text-[10px] font-mono text-[#6B7385]">Step {idx + 1}</span>
                <p className="font-normal leading-relaxed text-[#E8EAEE]">{entry}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAILS TAB */}
      {activeSideTab === 'details' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {!selectedNode ? (
            <div
              className="p-8 rounded-[8px] text-center text-xs font-medium"
              style={{
                backgroundColor: '#232733',
                border: '1px dashed #3E465A',
                color: '#9AA3B2',
              }}
            >
              Select any card in the pipeline lanes to inspect and edit its details.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Chip */}
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-0.5 rounded-[4px] text-[10px] uppercase font-mono font-bold tracking-wider"
                  style={{
                    backgroundColor: '#232733',
                    color: '#9AA3B2',
                    border: '1px solid #2F3544',
                  }}
                >
                  {selectedNode.type}
                </span>
                <span className="text-[10px] font-mono text-[#6B7385]">By {selectedNode.created_by}</span>
              </div>

              {/* Title & Edit */}
              <div>
                {isEditingTitle ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full rounded-[6px] p-2 text-xs font-bold text-white focus:outline-none"
                      style={{
                        backgroundColor: '#232733',
                        border: '1px solid #F2A93B',
                      }}
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingTitle(false)}
                        className="h-7 px-2.5 rounded-[6px] text-xs font-medium text-[#9AA3B2] border border-[#3E465A]"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveTitle}
                        className="h-7 px-3 rounded-[6px] text-xs font-bold"
                        style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="group flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm leading-snug text-white">
                      {selectedNode.title}
                    </h3>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#6B7385] hover:text-white"
                      title="Edit title"
                    >
                      <FileEdit className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                )}

                {selectedNode.link && (
                  <a
                    href={selectedNode.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-[#5AA9FF] hover:underline break-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    <span>Open link</span>
                  </a>
                )}
              </div>

              {/* Summary Box */}
              <div
                className="rounded-[8px] p-3 space-y-1"
                style={{ backgroundColor: '#232733', border: '1px solid #2F3544' }}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider block text-[#9AA3B2]">
                  Summary
                </span>
                <p className="text-xs leading-relaxed font-normal text-[#E8EAEE]">
                  {selectedNode.summary}
                </p>
              </div>

              {/* Metrics */}
              {selectedNode.metrics && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-[#9AA3B2]">
                    Benchmark Metrics
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <div
                        key={k}
                        className="p-2.5 rounded-[8px] text-center"
                        style={{ backgroundColor: '#232733', border: '1px solid #2F3544' }}
                      >
                        <span className="text-[10px] uppercase font-mono block text-[#6B7385]">{k}</span>
                        <span className="font-mono text-base font-bold text-white">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block text-[#9AA3B2]">
                  Researcher Notes
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  onBlur={(e) => {
                    e.target.style.border = '1px solid #2F3544';
                    handleNotesBlur();
                  }}
                  rows={3}
                  placeholder="Add experimental notes..."
                  className="w-full rounded-[8px] p-2.5 text-xs text-white placeholder-[#6B7385] leading-relaxed focus:outline-none"
                  style={{
                    backgroundColor: '#232733',
                    border: '1px solid #2F3544',
                  }}
                  onFocus={(e) => { e.target.style.border = '1px solid #F2A93B'; }}
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider block text-[#9AA3B2]">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-xs font-mono"
                      style={{
                        backgroundColor: '#232733',
                        color: '#9AA3B2',
                        border: '1px solid #2F3544',
                      }}
                    >
                      <span>#{tag}</span>
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="text-[#6B7385] hover:text-[#E5484D] font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <form onSubmit={handleAddTag} className="flex gap-1.5">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="+ New tag"
                    className="flex-1 rounded-[6px] px-2.5 py-1 text-xs text-white placeholder-[#6B7385] focus:outline-none"
                    style={{
                      backgroundColor: '#232733',
                      border: '1px solid #2F3544',
                    }}
                    onFocus={(e) => { e.target.style.border = '1px solid #F2A93B'; }}
                    onBlur={(e) => { e.target.style.border = '1px solid #2F3544'; }}
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="h-7 px-3 rounded-[6px] text-xs font-bold"
                    style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Linked Entities */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider block text-[#9AA3B2]">
                  Linked Entities ({linkedNodes.length})
                </label>
                {linkedNodes.length === 0 ? (
                  <p className="text-xs italic text-[#6B7385]">No connections yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {linkedNodes.map(({ edge, otherNode, direction }) => (
                      <div
                        key={edge.id}
                        onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                        className="flex items-center justify-between p-2 rounded-[8px] cursor-pointer text-xs transition-colors"
                        style={{
                          backgroundColor: '#232733',
                          border: '1px solid #2F3544',
                        }}
                      >
                        <div className="overflow-hidden">
                          <span className="text-[10px] font-mono text-[#6B7385]">
                            {direction === 'outgoing' ? '➜' : '⬅'} {edge.label || 'connected to'}
                          </span>
                          <p className="font-bold truncate max-w-[200px] text-white">
                            {otherNode ? otherNode.title : edge.to}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#9AA3B2]" strokeWidth={1.75} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete */}
              <div className="pt-3 flex justify-end" style={{ borderTop: '1px solid #2F3544' }}>
                <button
                  onClick={() => { deleteNode(selectedNode.id); setSelectedNodeId(null); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-bold text-[#E5484D] border border-[#E5484D]/40 hover:bg-[#E5484D]/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Delete Card</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
