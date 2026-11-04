import React, { useState } from 'react';
import {
  Bot,
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  CornerDownRight,
  ShieldAlert,
  Terminal,
  ChevronUp,
  ChevronDown,
  Clock
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ActionStatus } from '../../types';

export const AgentPanel: React.FC = () => {
  const {
    agentActions,
    agents,
    controllerFeed,
    updateAgentActionStatus,
    isAgentPanelOpen,
    setAgentPanelOpen,
    isOrganizing
  } = useWorkspaceStore();

  const [activeTab, setActiveTab] = useState<'actions' | 'roster' | 'controller'>('actions');
  const [redirectPromptId, setRedirectPromptId] = useState<string | null>(null);
  const [redirectReason, setRedirectReason] = useState('');

  const handleStatusChange = async (actionId: string, status: ActionStatus) => {
    await updateAgentActionStatus(actionId, status);
  };

  const handleRedirectSubmit = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    if (!redirectReason.trim()) return;
    await updateAgentActionStatus(actionId, 'paused', `Redirected by user: ${redirectReason}`);
    setRedirectPromptId(null);
    setRedirectReason('');
  };

  const getStatusBadge = (status: ActionStatus) => {
    switch (status) {
      case 'running':
        return (
          <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300 animate-pulse font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-600 animate-ping" />
            Running
          </span>
        );
      case 'awaiting_approval':
        return (
          <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold">
            <ShieldAlert className="w-3 h-3 text-amber-700" />
            Needs Approval
          </span>
        );
      case 'approved':
      case 'done':
        return (
          <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
            Done
          </span>
        );
      case 'paused':
        return (
          <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 font-semibold">
            <Pause className="w-3 h-3 text-slate-500" />
            Paused
          </span>
        );
      case 'rejected':
      case 'failed':
        return (
          <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-bold">
            <XCircle className="w-3 h-3 text-rose-700" />
            {status === 'rejected' ? 'Rejected' : 'Failed'}
          </span>
        );
      default:
        return null;
    }
  };

  // If collapsed: show a sleek floating dock pill at bottom center
  if (!isAgentPanelOpen && !isOrganizing) {
    return (
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 select-none">
        <button
          onClick={() => setAgentPanelOpen(true)}
          className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-300 shadow-xl text-slate-800 text-xs transition-all hover:scale-105 group font-medium"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold text-slate-900 flex items-center gap-1.5">
            <Bot className="w-4 h-4 text-sky-600" />
            <span>AI Fleet Active</span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-[11px] text-slate-600 font-mono">
            {agentActions[0]?.action ? agentActions[0].action.slice(0, 36) + '...' : 'Standby'}
          </span>
          <ChevronUp className="w-4 h-4 text-slate-500 group-hover:text-sky-600 transition-colors" />
        </button>
      </div>
    );
  }

  // Expanded panel
  return (
    <div className="border-t border-slate-200 bg-white/98 backdrop-blur-xl z-20 transition-all select-none shadow-2xl">
      {/* Header Bar */}
      <div className="h-9 px-4 flex items-center justify-between border-b border-slate-200 bg-slate-50/80">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Bot className="w-4 h-4 text-sky-600" />
            <span>AI Agent Fleet</span>
          </div>

          <div className="h-3.5 w-[1px] bg-slate-300" />

          {/* Controller ticker line */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 overflow-hidden max-w-md">
            <Terminal className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="text-[11px] font-mono text-emerald-800 truncate font-semibold">
              {controllerFeed[0] || 'Controller active.'}
            </span>
          </div>
        </div>

        {/* Tab Switcher & Collapse Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTab('actions')}
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                activeTab === 'actions'
                  ? 'bg-white text-sky-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Log ({agentActions.length})
            </button>
            <button
              onClick={() => setActiveTab('roster')}
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                activeTab === 'roster'
                  ? 'bg-white text-sky-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Agents ({agents.length})
            </button>
            <button
              onClick={() => setActiveTab('controller')}
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                activeTab === 'controller'
                  ? 'bg-white text-sky-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Controller
            </button>
          </div>

          <button
            onClick={() => setAgentPanelOpen(false)}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Minimize panel"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded Content Area */}
      <div className="h-48 overflow-y-auto p-3 text-xs">
        {activeTab === 'actions' && (
          <div className="space-y-2">
            {agentActions.map((action) => (
              <div
                key={action.id}
                className={`p-3 rounded-2xl border transition-all ${
                  action.status === 'awaiting_approval'
                    ? 'bg-amber-50/70 border-amber-300'
                    : action.status === 'running'
                    ? 'bg-sky-50/70 border-sky-300'
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 overflow-hidden flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        {action.agent}
                      </span>
                      {getStatusBadge(action.status)}
                      <span className="text-[10px] font-mono text-slate-600">
                        Confidence: <b className="text-sky-700">{action.score}%</b>
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {action.timestamp}
                      </span>
                    </div>

                    <p className="font-bold text-slate-900 text-xs leading-snug">
                      {action.action}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                      {action.reason}
                    </p>
                  </div>

                  {/* Action control buttons */}
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    {action.status === 'running' && (
                      <button
                        onClick={() => handleStatusChange(action.id, 'paused')}
                        className="px-2.5 py-1 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 text-[11px] font-medium transition-colors shadow-sm"
                      >
                        <Pause className="w-3 h-3 text-amber-600" />
                        <span>Pause</span>
                      </button>
                    )}

                    {action.status === 'paused' && (
                      <button
                        onClick={() => handleStatusChange(action.id, 'running')}
                        className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 text-[11px] font-bold transition-colors shadow-sm"
                      >
                        <Play className="w-3 h-3 text-emerald-600" />
                        <span>Resume</span>
                      </button>
                    )}

                    {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                      <>
                        <button
                          onClick={() => handleStatusChange(action.id, 'approved')}
                          className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 text-[11px] font-bold transition-colors shadow-sm"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(action.id, 'rejected')}
                          className="px-3 py-1 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 flex items-center gap-1 text-[11px] font-semibold transition-colors shadow-sm"
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    <button
                      onClick={() =>
                        setRedirectPromptId(redirectPromptId === action.id ? null : action.id)
                      }
                      className="px-2.5 py-1 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 text-[11px] font-medium transition-colors shadow-sm"
                    >
                      <CornerDownRight className="w-3 h-3 text-sky-600" />
                      <span>Redirect</span>
                    </button>
                  </div>
                </div>

                {/* Redirect prompt input */}
                {redirectPromptId === action.id && (
                  <form
                    onSubmit={(e) => handleRedirectSubmit(e, action.id)}
                    className="mt-2.5 pt-2 border-t border-slate-200 flex gap-2"
                  >
                    <input
                      type="text"
                      value={redirectReason}
                      onChange={(e) => setRedirectReason(e.target.value)}
                      placeholder="e.g. Focus on MobileNet backbone..."
                      className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-1 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold"
                    >
                      Send
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'roster' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {agents.map((ag) => (
              <div
                key={ag.name}
                className="p-3 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between shadow-sm"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: ag.avatarColor }}
                    />
                    <span className="font-bold text-slate-900 text-xs font-mono">{ag.name}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {ag.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mb-1.5 line-clamp-1">{ag.role}</p>
                <div className="text-[10px] font-mono text-sky-800 font-bold">
                  Score: {ag.score}% Accuracy
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'controller' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 font-mono text-xs space-y-1.5 text-slate-800">
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs">
                <span className="text-slate-400 shrink-0">[{idx + 1}]</span>
                <span className="text-emerald-900 leading-relaxed font-medium">{entry}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
