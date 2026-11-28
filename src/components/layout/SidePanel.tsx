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

const AGENT_BADGE_CONFIG: Record<string, { initial: string; color: string }> = {
  Reader: { initial: 'R', color: '#5AA9FF' },
  Summarizer: { initial: 'S', color: '#2EC4B6' },
  Clusterer: { initial: 'C', color: '#F2A93B' },
  Debugger: { initial: 'D', color: '#B58CFF' },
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
    const configs: Record<string, { label: string; chipClass: string }> = {
      running: { label: 'running', chipClass: 'chip-running' },
      awaiting_approval: { label: 'awaiting approval', chipClass: 'chip-awaiting' },
      approved: { label: 'done', chipClass: 'chip-done' },
      done: { label: 'done', chipClass: 'chip-done' },
      paused: { label: 'paused', chipClass: 'chip-paused' },
      rejected: { label: 'rejected', chipClass: 'chip-failed' },
      failed: { label: 'failed', chipClass: 'chip-failed' },
    };
    const cfg = configs[status];
    if (!cfg) return null;
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold ${cfg.chipClass}`}>
        {status === 'awaiting_approval' && <ShieldAlert className="w-2.5 h-2.5" />}
        {cfg.label}
      </span>
    );
  };

  const tabConfig = [
    { key: 'agents', label: 'Agents', icon: Bot, color: '#5AA9FF' },
    { key: 'timeline', label: 'Timeline', icon: History, color: '#F2A93B' },
    { key: 'details', label: 'Details', icon: Info, color: '#2EC4B6' },
  ];

  return (
    <aside
      className="w-88 flex flex-col h-full z-20 select-none"
      style={{ backgroundColor: 'var(--surface)', borderLeft: '1px solid var(--border)' }}
    >
      {/* Header & Tabs */}
      <div className="p-3 sidepanel-header flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1 p-1 rounded-lg text-xs" style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {tabConfig.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeSideTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveSideTab(tab.key as any)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150"
                style={{
                  backgroundColor: isActive ? 'var(--surface-3)' : 'transparent',
                  color: isActive ? tab.color : 'var(--text-muted)',
                  boxShadow: isActive ? `inset 0 -2px 0 ${tab.color}` : 'none',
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
          className="p-1.5 rounded-lg transition-colors duration-150"
          style={{ color: 'var(--text-muted)' }}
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
            <span className="text-[11px] uppercase font-bold tracking-widest block mb-2.5" style={{ color: '#5AA9FF' }}>
              Active Agent Team
            </span>
            <div className="grid grid-cols-2 gap-2">
              {agents.map((ag) => {
                const badge = AGENT_BADGE_CONFIG[ag.name] || { initial: ag.name[0], color: '#6B7385' };
                return (
                  <div
                    key={ag.name}
                    className="p-2.5 rounded-lg space-y-1"
                    style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-[10px]"
                        style={{ backgroundColor: badge.color, color: 'var(--bg)' }}
                      >
                        {badge.initial}
                      </span>
                      <span className="font-semibold text-xs" style={{ color: 'var(--text)' }}>{ag.name}</span>
                    </div>
                    <p className="text-[11px] line-clamp-1" style={{ color: 'var(--text-muted)' }}>{ag.role}</p>
                    <span className="text-[10px] font-mono font-bold block" style={{ color: badge.color }}>
                      Score: {ag.score}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Log */}
          <div>
            <span className="text-[11px] uppercase font-bold tracking-widest block mb-2.5" style={{ color: '#F2A93B' }}>
              Live Action Log ({agentActions.length})
            </span>

            {agentActions.length === 0 ? (
              <div
                className="p-6 rounded-lg text-center text-xs"
                style={{
                  border: '1.5px dashed var(--border-strong)',
                  color: 'var(--text-faint)',
                }}
              >
                No agent actions yet. Add a source paper in Lane 1 to activate the fleet.
              </div>
            ) : (
              <div className="space-y-2">
                {agentActions.map((action) => {
                  const badge = AGENT_BADGE_CONFIG[action.agent] || { initial: action.agent[0], color: '#6B7385' };
                  return (
                    <div
                      key={action.id}
                      className="p-3 rounded-lg space-y-2 transition-all duration-150"
                      style={{
                        backgroundColor: 'var(--surface-2)',
                        border: '1px solid var(--border)',
                        borderLeft: `3px solid ${badge.color}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-xs"
                            style={{ backgroundColor: badge.color, color: 'var(--bg)' }}
                          >
                            {badge.initial}
                          </span>
                          <span className="font-mono text-xs font-bold" style={{ color: 'var(--text)' }}>
                            {action.agent}
                          </span>
                        </div>
                        {getStatusChip(action.status)}
                      </div>

                      <p className="font-semibold text-xs leading-snug" style={{ color: 'var(--text)' }}>
                        {action.action}
                      </p>
                      <p className="text-[11px] leading-relaxed font-normal" style={{ color: 'var(--text-muted)' }}>
                        {action.reason}
                      </p>

                      {/* Controls */}
                      <div className="flex items-center gap-1.5 pt-1.5" style={{ borderTop: '1px solid var(--border)' }}>
                        {action.status === 'running' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'paused')}
                            className="h-6 px-2.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
                            style={{ border: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}
                          >
                            <Pause className="w-2.5 h-2.5" strokeWidth={1.75} />
                            <span>Pause</span>
                          </button>
                        )}

                        {action.status === 'paused' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'running')}
                            className="h-6 px-2.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer hover:opacity-90"
                            style={{ backgroundColor: '#5AA9FF', color: 'var(--bg)' }}
                          >
                            <Play className="w-2.5 h-2.5" strokeWidth={1.75} />
                            <span>Resume</span>
                          </button>
                        )}

                        {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                          <>
                            <button
                              onClick={() => handleStatusChange(action.id, 'approved')}
                              className="h-6 px-2.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer hover:opacity-90"
                              style={{ backgroundColor: '#2EC4B6', color: 'var(--bg)' }}
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(action.id, 'rejected')}
                              className="h-6 px-2.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer hover:opacity-80"
                              style={{ color: '#FF6B5B', border: '1px solid rgba(255,107,91,0.4)' }}
                            >
                              <X className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setRedirectActionId(redirectActionId === action.id ? null : action.id)}
                          className="h-6 px-2.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ml-auto"
                          style={{ border: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}
                        >
                          <CornerDownRight className="w-2.5 h-2.5" strokeWidth={1.75} />
                          <span>Redirect</span>
                        </button>
                      </div>

                      {/* Redirect input */}
                      {redirectActionId === action.id && (
                        <form onSubmit={(e) => handleRedirectSubmit(e, action.id)} className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={redirectPrompt}
                            onChange={(e) => setRedirectPrompt(e.target.value)}
                            placeholder="Provide new instructions..."
                            className="flex-1 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                            style={{
                              backgroundColor: 'var(--surface)',
                              border: '1px solid var(--border)',
                              color: 'var(--text)',
                            }}
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="px-3 py-1 rounded-lg text-xs font-bold"
                            style={{ backgroundColor: '#F2A93B', color: 'var(--bg)' }}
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
          <span className="text-[11px] uppercase font-bold tracking-widest block mb-2" style={{ color: '#F2A93B' }}>
            Immutable Audit History
          </span>

          <div className="relative ml-3 pl-4 space-y-4" style={{ borderLeft: '2px solid var(--border-strong)' }}>
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="relative text-xs space-y-0.5">
                <div
                  className="absolute -left-[21px] top-1 w-3 h-3 rounded-full"
                  style={{ backgroundColor: '#F2A93B', boxShadow: '0 0 6px rgba(242,169,59,0.5)' }}
                />
                <span className="text-[10px] font-mono font-bold" style={{ color: '#F2A93B' }}>Step {idx + 1}</span>
                <p className="font-normal leading-relaxed" style={{ color: 'var(--text)' }}>{entry}</p>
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
              className="p-8 rounded-lg text-center text-xs"
              style={{
                border: '1.5px dashed var(--border-strong)',
                color: 'var(--text-faint)',
              }}
            >
              Select any card in the pipeline lanes to inspect and edit its details.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Chip */}
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-0.5 rounded-md text-[10px] uppercase font-mono font-bold tracking-wider"
                  style={{
                    backgroundColor: 'rgba(90,169,255,0.12)',
                    color: '#5AA9FF',
                    border: '1px solid rgba(90,169,255,0.25)',
                  }}
                >
                  {selectedNode.type}
                </span>
                <span className="text-[10px] font-mono" style={{ color: 'var(--text-faint)' }}>By {selectedNode.created_by}</span>
              </div>

              {/* Title & Edit */}
              <div>
                {isEditingTitle ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full rounded-lg p-2 text-xs font-semibold focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-2)',
                        border: '1px solid var(--amber)',
                        color: 'var(--text)',
                      }}
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingTitle(false)}
                        className="h-7 px-2.5 rounded-lg text-xs"
                        style={{ color: 'var(--text-muted)', border: '1px solid var(--border-strong)' }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveTitle}
                        className="h-7 px-3 rounded-lg text-xs font-bold"
                        style={{ backgroundColor: '#F2A93B', color: 'var(--bg)' }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="group flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm leading-snug" style={{ color: 'var(--text)' }}>
                      {selectedNode.title}
                    </h3>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-1"
                      style={{ color: 'var(--text-faint)' }}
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
                    className="inline-flex items-center gap-1 mt-1 text-xs hover:underline break-all"
                    style={{ color: '#5AA9FF' }}
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    <span>Open link</span>
                  </a>
                )}
              </div>

              {/* Summary */}
              <div
                className="rounded-lg p-3 space-y-1"
                style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: '#2EC4B6' }}>
                  Summary
                </span>
                <p className="text-xs leading-relaxed font-normal" style={{ color: 'var(--text-muted)' }}>
                  {selectedNode.summary}
                </p>
              </div>

              {/* Metrics */}
              {selectedNode.metrics && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: '#6FCF6A' }}>
                    Benchmark Metrics
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <div
                        key={k}
                        className="p-2.5 rounded-lg"
                        style={{ backgroundColor: 'rgba(111,207,106,0.08)', border: '1px solid rgba(111,207,106,0.2)' }}
                      >
                        <span className="text-[10px] uppercase font-mono block" style={{ color: 'var(--text-faint)' }}>{k}</span>
                        <span className="font-mono text-base font-bold" style={{ color: '#6FCF6A' }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: '#B58CFF' }}>
                  Researcher Notes
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  onBlur={handleNotesBlur}
                  rows={3}
                  placeholder="Add experimental notes..."
                  className="w-full rounded-lg p-2.5 text-xs leading-relaxed focus:outline-none"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: '#F2A93B' }}>
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono"
                      style={{
                        backgroundColor: 'rgba(242,169,59,0.12)',
                        color: '#F2A93B',
                        border: '1px solid rgba(242,169,59,0.25)',
                      }}
                    >
                      <span>#{tag}</span>
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:opacity-80"
                        style={{ color: '#FF6B5B' }}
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
                    className="flex-1 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      color: 'var(--text)',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="h-7 px-3 rounded-lg text-xs font-bold"
                    style={{ backgroundColor: '#F2A93B', color: 'var(--bg)' }}
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Linked Entities */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: '#5AA9FF' }}>
                  Linked Entities ({linkedNodes.length})
                </label>
                {linkedNodes.length === 0 ? (
                  <p className="text-xs italic" style={{ color: 'var(--text-faint)' }}>No connections yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {linkedNodes.map(({ edge, otherNode, direction }) => (
                      <div
                        key={edge.id}
                        onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                        className="flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs transition-all duration-150"
                        style={{
                          backgroundColor: 'var(--surface-2)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div className="overflow-hidden">
                          <span className="text-[10px] font-mono" style={{ color: 'var(--text-faint)' }}>
                            {direction === 'outgoing' ? '➜' : '⬅'} {edge.label || 'connected to'}
                          </span>
                          <p className="font-semibold truncate max-w-[200px]" style={{ color: 'var(--text)' }}>
                            {otherNode ? otherNode.title : edge.to}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} strokeWidth={1.75} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete */}
              <div className="pt-3 flex justify-end" style={{ borderTop: '1px solid var(--border)' }}>
                <button
                  onClick={() => { deleteNode(selectedNode.id); setSelectedNodeId(null); }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 hover:opacity-90"
                  style={{ color: '#FF6B5B', border: '1px solid rgba(255,107,91,0.4)' }}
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
