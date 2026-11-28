import React, { useState, useEffect } from 'react';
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

const AGENT_BADGE_CONFIG: Record<string, { initial: string; bg: string; text: string }> = {
  Reader: { initial: 'R', bg: 'bg-accent-sky', text: 'text-bg' },
  Summarizer: { initial: 'S', bg: 'bg-accent-teal', text: 'text-bg' },
  Clusterer: { initial: 'C', bg: 'bg-accent-amber', text: 'text-bg' },
  Debugger: { initial: 'D', bg: 'bg-accent-orchid', text: 'text-bg' },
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

  // Details Tab state
  const [notesText, setNotesText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');

  // Redirect input state
  const [redirectActionId, setRedirectActionId] = useState<string | null>(null);
  const [redirectPrompt, setRedirectPrompt] = useState('');

  useEffect(() => {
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
    if (selectedNode) {
      updateNode(selectedNode.id, { notes: notesText });
    }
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
    updateNode(selectedNode.id, {
      tags: selectedNode.tags.filter((t) => t !== tagToRemove),
    });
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

  const getStatusBadge = (status: ActionStatus) => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent-sky text-bg font-medium animate-pulse">
            running
          </span>
        );
      case 'awaiting_approval':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent-amber text-bg font-medium">
            <ShieldAlert className="w-2.5 h-2.5 text-bg" />
            awaiting approval
          </span>
        );
      case 'approved':
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent-green text-bg font-medium">
            done
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-3 text-text-faint border border-border font-medium">
            paused
          </span>
        );
      case 'rejected':
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent-coral text-bg font-medium">
            {status === 'rejected' ? 'rejected' : 'failed'}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-88 border-l border-border bg-surface flex flex-col h-full z-20 select-none">
      {/* Top Header & Tabs */}
      <div className="p-3 border-b border-border bg-surface flex items-center justify-between">
        <div className="flex items-center gap-1 p-0.5 bg-surface-2 rounded-card border border-border text-xs">
          <button
            onClick={() => setActiveSideTab('agents')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
              activeSideTab === 'agents'
                ? 'bg-surface-3 text-text'
                : 'text-text-muted hover:text-text'
            }`}
          >
            <Bot className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Agents</span>
          </button>

          <button
            onClick={() => setActiveSideTab('timeline')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
              activeSideTab === 'timeline'
                ? 'bg-surface-3 text-text'
                : 'text-text-muted hover:text-text'
            }`}
          >
            <History className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Timeline</span>
          </button>

          <button
            onClick={() => setActiveSideTab('details')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
              activeSideTab === 'details'
                ? 'bg-surface-3 text-text'
                : 'text-text-muted hover:text-text'
            }`}
          >
            <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Details</span>
          </button>
        </div>

        <button
          onClick={() => setSidePanelOpen(false)}
          className="p-1.5 rounded-card text-text-muted hover:text-text hover:bg-surface-2 transition-colors duration-120"
          title="Close panel"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Tab 1: AGENTS */}
      {activeSideTab === 'agents' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {/* Agent Fleet Roster */}
          <div>
            <span className="text-[11px] uppercase font-semibold text-text-muted tracking-wider block mb-2">
              Active Agent Team
            </span>
            <div className="grid grid-cols-2 gap-2">
              {agents.map((ag) => {
                const badge = AGENT_BADGE_CONFIG[ag.name] || { initial: ag.name[0], bg: 'bg-surface-3', text: 'text-text' };
                return (
                  <div
                    key={ag.name}
                    className="p-2.5 rounded-card border border-border bg-surface-2 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-5 h-5 rounded-[5px] ${badge.bg} ${badge.text} flex items-center justify-center font-mono font-bold text-[10px]`}>
                          {badge.initial}
                        </span>
                        <span className="font-medium text-xs text-text">{ag.name}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-text-muted line-clamp-1">{ag.role}</p>
                    <span className="text-[10px] font-mono text-text-faint block">
                      Score: {ag.score}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Action Queue with Controls */}
          <div>
            <span className="text-[11px] uppercase font-semibold text-text-muted tracking-wider block mb-2">
              Live Action Log ({agentActions.length})
            </span>

            {agentActions.length === 0 ? (
              <div className="p-6 rounded-card border border-dashed border-border-strong text-center text-xs text-text-faint">
                No agent actions yet. Add a source paper in Lane 1 to activate the fleet.
              </div>
            ) : (
              <div className="space-y-2">
                {agentActions.map((action) => {
                  const badge = AGENT_BADGE_CONFIG[action.agent] || { initial: action.agent[0], bg: 'bg-surface-3', text: 'text-text' };
                  return (
                    <div
                      key={action.id}
                      className="p-3 rounded-card border border-border bg-surface-2 space-y-2 transition-colors duration-120 hover:border-border-strong"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-[6px] ${badge.bg} ${badge.text} flex items-center justify-center font-mono font-bold text-xs`}>
                            {badge.initial}
                          </span>
                          <span className="font-mono text-xs font-medium text-text">
                            {action.agent}
                          </span>
                        </div>
                        {getStatusBadge(action.status)}
                      </div>

                      <p className="font-medium text-xs text-text leading-snug">
                        {action.action}
                      </p>
                      <p className="text-[11px] text-text-muted leading-relaxed font-normal">
                        {action.reason}
                      </p>

                      {/* Controls: Pause / Approve / Reject / Redirect */}
                      <div className="flex items-center gap-1.5 pt-1.5 border-t border-border">
                        {action.status === 'running' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'paused')}
                            className="h-6 px-2 rounded-card border border-border-strong hover:bg-surface-3 text-text-muted hover:text-text text-[11px] font-medium flex items-center gap-1 transition-colors duration-120 cursor-pointer"
                          >
                            <Pause className="w-2.5 h-2.5" strokeWidth={1.75} />
                            <span>Pause</span>
                          </button>
                        )}

                        {action.status === 'paused' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'running')}
                            className="h-6 px-2 rounded-card bg-accent-sky text-bg text-[11px] font-medium flex items-center gap-1 transition-colors duration-120 cursor-pointer hover:opacity-90"
                          >
                            <Play className="w-2.5 h-2.5 text-bg" strokeWidth={1.75} />
                            <span>Resume</span>
                          </button>
                        )}

                        {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                          <>
                            <button
                              onClick={() => handleStatusChange(action.id, 'approved')}
                              className="h-6 px-2 rounded-card bg-accent-teal text-bg text-[11px] font-medium flex items-center gap-1 transition-colors duration-120 cursor-pointer hover:opacity-90"
                            >
                              <Check className="w-2.5 h-2.5 text-bg" strokeWidth={2} />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(action.id, 'rejected')}
                              className="h-6 px-2 rounded-card text-accent-coral border border-accent-coral/40 hover:bg-accent-coral/10 text-[11px] font-medium flex items-center gap-1 transition-colors duration-120 cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setRedirectActionId(redirectActionId === action.id ? null : action.id)}
                          className="h-6 px-2 rounded-card border border-border-strong hover:bg-surface-3 text-text-muted hover:text-text text-[11px] font-medium flex items-center gap-1 transition-colors duration-120 cursor-pointer ml-auto"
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
                            className="flex-1 bg-surface border border-border rounded-card px-2 py-1 text-xs text-text focus:outline-none focus:border-accent-amber"
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1 bg-accent-amber text-bg rounded-card text-xs font-medium"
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

      {/* Tab 2: TIMELINE */}
      {activeSideTab === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 precision-scrollbar">
          <span className="text-[11px] uppercase font-semibold text-text-muted tracking-wider block mb-1">
            Immutable Audit History
          </span>

          <div className="relative border-l border-border-strong ml-3 pl-4 space-y-4">
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="relative text-xs space-y-0.5">
                <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-accent-amber" />
                <span className="text-[10px] font-mono text-text-faint">Step {idx + 1}</span>
                <p className="text-text font-normal leading-relaxed">{entry}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: DETAILS */}
      {activeSideTab === 'details' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {!selectedNode ? (
            <div className="p-8 rounded-card border border-dashed border-border-strong text-center text-xs text-text-faint">
              Select any card in the pipeline lanes to inspect and edit its details.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Chip */}
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-medium tracking-wider bg-surface-2 text-text-muted border border-border">
                  {selectedNode.type}
                </span>
                <span className="text-[10px] text-text-faint font-mono">By {selectedNode.created_by}</span>
              </div>

              {/* Title & Edit */}
              <div>
                {isEditingTitle ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full bg-surface-2 border border-accent-amber rounded-card p-2 text-xs font-medium text-text focus:outline-none"
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingTitle(false)}
                        className="h-7 px-2.5 rounded-card text-xs text-text-muted hover:text-text border border-border-strong"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveTitle}
                        className="h-7 px-3 rounded-card text-xs bg-accent-amber text-bg font-medium"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="group flex items-start justify-between gap-2">
                    <h3 className="font-medium text-sm text-text leading-snug">
                      {selectedNode.title}
                    </h3>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-text-faint hover:text-text"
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
                    className="inline-flex items-center gap-1 mt-1 text-xs text-accent-sky hover:underline break-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    <span>Open link</span>
                  </a>
                )}
              </div>

              {/* Summary */}
              <div className="bg-surface-2 border border-border rounded-card p-3 space-y-1">
                <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                  Summary
                </span>
                <p className="text-xs text-text-muted leading-relaxed font-normal">
                  {selectedNode.summary}
                </p>
              </div>

              {/* Metrics if present */}
              {selectedNode.metrics && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                    Benchmark Metrics
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <div key={k} className="p-2 rounded-card bg-surface-2 border border-border">
                        <span className="text-[10px] uppercase font-mono text-text-faint block">{k}</span>
                        <span className="font-mono text-base font-semibold text-text">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Researcher Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                  Researcher Notes
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  onBlur={handleNotesBlur}
                  rows={3}
                  placeholder="Add experimental notes..."
                  className="w-full bg-surface-2 border border-border rounded-card p-2.5 text-xs text-text focus:outline-none focus:border-accent-amber leading-relaxed placeholder-text-faint"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-card bg-surface-2 text-text-muted border border-border text-xs font-mono"
                    >
                      <span>#{tag}</span>
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="text-text-faint hover:text-accent-coral"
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
                    className="flex-1 bg-surface-2 border border-border rounded-card px-2.5 py-1 text-xs text-text focus:outline-none focus:border-accent-amber"
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="h-7 px-2.5 bg-accent-amber text-bg rounded-card text-xs font-medium"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Linked Entities */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                  Linked Entities ({linkedNodes.length})
                </label>
                {linkedNodes.length === 0 ? (
                  <p className="text-xs text-text-faint italic">No connections yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {linkedNodes.map(({ edge, otherNode, direction }) => (
                      <div
                        key={edge.id}
                        onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                        className="flex items-center justify-between p-2 rounded-card bg-surface-2 border border-border hover:border-border-strong hover:bg-surface-3 cursor-pointer text-xs transition-colors duration-120"
                      >
                        <div className="overflow-hidden">
                          <span className="text-[10px] text-text-faint font-mono">
                            {direction === 'outgoing' ? '➜' : '⬅'} {edge.label || 'connected to'}
                          </span>
                          <p className="font-medium text-text truncate max-w-[200px]">
                            {otherNode ? otherNode.title : edge.to}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete Node */}
              <div className="pt-3 border-t border-border flex justify-end">
                <button
                  onClick={() => {
                    deleteNode(selectedNode.id);
                    setSelectedNodeId(null);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-card text-xs text-accent-coral border border-accent-coral/40 hover:bg-accent-coral/10 transition-colors duration-120 font-medium"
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
