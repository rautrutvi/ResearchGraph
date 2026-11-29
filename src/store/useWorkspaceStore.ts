import { create } from 'zustand';
import {
  ResearchNode,
  ResearchEdge,
  AgentAction,
  AgentInfo,
  ViewMode,
  ActiveScreen,
  ActionStatus,
  NodeType
} from '../types';
import {
  SEED_NODES,
  SEED_EDGES,
  INITIAL_AGENTS,
  INITIAL_ACTIONS,
  INITIAL_CONTROLLER_FEED,
  SAMPLE_PROJECT_DATA
} from '../mock/seedData';
import * as api from '../api';

const STORAGE_KEY = 'researchgraph_workspace_v2';

export type LaneType = 'input' | 'summaries' | 'groups' | 'results';

export interface AnswerCardData {
  title: string;
  summary: string;
  recommendation: string;
  metrics: {
    accuracy?: string;
    latency?: string;
    score?: string;
  };
}

interface WorkspaceState {
  // Core Graph State
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  agents: AgentInfo[];
  agentActions: AgentAction[];
  controllerFeed: string[];

  // Dynamic Research Scope
  researchQuestion: string;
  constraints: string[];
  isDarkMode: boolean;
  isCursorTrailEnabled: boolean;
  answerCard: AnswerCardData | null;

  // Navigation & UI State
  selectedNodeId: string | null;
  searchQuery: string;
  typeFilter: string | null;
  viewMode: ViewMode;
  activeScreen: ActiveScreen;
  showExportModal: boolean;

  // Collapsible Side Panel (Agents / Timeline / Details)
  isSidePanelOpen: boolean;
  activeSideTab: 'agents' | 'timeline' | 'details';

  // Process / Execution States
  isOrganizing: boolean;
  isExperimentRunning: boolean;
  currentExperimentStep: number;
  experimentSteps: api.ExperimentResultStep[];
  whatIfComparison: any | null;
  isWhatIfRunning: boolean;

  // Setters & UI Actions
  setResearchQuestion: (q: string) => void;
  addConstraint: (c: string) => void;
  removeConstraint: (idx: number) => void;
  toggleDarkMode: () => void;
  toggleCursorTrail: () => void;
  setSelectedNodeId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setTypeFilter: (type: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveScreen: (screen: ActiveScreen) => void;
  setShowExportModal: (show: boolean) => void;
  setSidePanelOpen: (open: boolean) => void;
  toggleSidePanel: () => void;
  setActiveSideTab: (tab: 'agents' | 'timeline' | 'details') => void;

  // Node & Edge Modifications
  addNode: (node: ResearchNode) => void;
  updateNode: (id: string, updates: Partial<ResearchNode>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: ResearchEdge) => void;
  deleteEdge: (id: string) => void;
  acceptSuggestedEdge: (edgeId: string) => void;
  rejectSuggestedEdge: (edgeId: string) => void;

  // Lane Organization & Grid Layout
  tidyUp: () => void;
  snapNodeToLane: (nodeId: string, lane: LaneType) => void;

  // Source Addition & AI Pipeline
  addNewSource: (urlOrTitle: string, type?: NodeType, tags?: string[], notes?: string) => Promise<ResearchNode>;
  uploadFile: (file: File) => Promise<ResearchNode>;

  // Agent Control
  updateAgentActionStatus: (actionId: string, status: ActionStatus, comment?: string) => Promise<void>;
  addControllerMessage: (message: string) => void;

  // Workflows
  startOrganizeSequence: () => Promise<void>;
  runExperimentSequence: (paperId?: string, params?: any) => Promise<void>;
  runWhatIfSequence: (baseResultId: string, paramValue: number) => Promise<void>;

  // Sample Project & Reset
  loadSampleProject: () => void;
  clearWorkspace: () => void;
  resetWorkspace: () => void;
}

// Helper to determine node lane
export function getNodeLane(node: ResearchNode): LaneType {
  if ((node as any).lane) return (node as any).lane;
  if (node.type === 'result' || node.type === 'failure' || node.type === 'fix') return 'results';
  if (node.id.startsWith('summary-') || (node.created_by.includes('Summarizer') && node.type === 'note')) {
    return 'summaries';
  }
  if (node.type === 'group' || (node.group && !node.id.startsWith('source-'))) return 'groups';
  return 'input';
}

// Compute clean grid coordinates (zero overlaps, even vertical spacing)
export function computeTidyPositions(nodes: ResearchNode[]): ResearchNode[] {
  const laneOffsets: Record<LaneType, number> = {
    input: 40,
    summaries: 420,
    groups: 800,
    results: 1180,
  };

  const laneCounters: Record<LaneType, number> = {
    input: 0,
    summaries: 0,
    groups: 0,
    results: 0,
  };

  return nodes.map((node) => {
    const lane = getNodeLane(node);
    const index = laneCounters[lane]++;
    const x = laneOffsets[lane];
    const y = 140 + index * 210;

    return {
      ...node,
      position: { x, y },
      lane, // Track in UI layer
    } as ResearchNode;
  });
}

// LocalStorage helpers
const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to parse localStorage state:', e);
  }
  return null;
};

const saved = loadSavedState();

const defaultAnswerCard: AnswerCardData = {
  title: 'Synthesized Answer: FlashAttention-2 + AWQ INT4',
  summary: 'Recommendation: FlashAttention-2 with INT4 weight quantization is the optimal choice. It maintains 91.8% MMLU accuracy while running in 16.4ms/token.',
  recommendation: 'Satisfies all constraints (<30ms, >90% accuracy). Ideal for deployment on commodity GPUs.',
  metrics: {
    accuracy: '91.8% MMLU',
    latency: '16.4ms',
    score: 'Optimal'
  }
};

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  nodes: saved?.nodes || [],
  edges: saved?.edges || [],
  agents: saved?.agents || INITIAL_AGENTS,
  agentActions: saved?.agentActions || [],
  controllerFeed: saved?.controllerFeed || ['Workspace initialized. Ingest your research papers, links, or repositories in Lane 1.'],

  researchQuestion: saved?.researchQuestion || '',
  constraints: saved?.constraints || [],
  isDarkMode: false,
  isCursorTrailEnabled: saved?.isCursorTrailEnabled !== undefined ? saved.isCursorTrailEnabled : true,
  answerCard: saved?.answerCard !== undefined ? saved.answerCard : null,

  selectedNodeId: null,
  searchQuery: '',
  typeFilter: null,
  viewMode: 'graph',
  activeScreen: 'landing',
  showExportModal: false,

  isSidePanelOpen: false,
  activeSideTab: 'agents',

  isOrganizing: false,
  isExperimentRunning: false,
  currentExperimentStep: 0,
  experimentSteps: [],
  whatIfComparison: null,
  isWhatIfRunning: false,

  setResearchQuestion: (q) => {
    set({ researchQuestion: q });
    persistStoreState(get());
  },

  addConstraint: (c) => {
    if (!c.trim()) return;
    set((state) => {
      const updated = [...state.constraints, c.trim()];
      const next = { constraints: updated };
      persistStoreState({ ...state, ...next });
      return next;
    });
  },

  removeConstraint: (idx) => {
    set((state) => {
      const updated = state.constraints.filter((_, i) => i !== idx);
      const next = { constraints: updated };
      persistStoreState({ ...state, ...next });
      return next;
    });
  },

  toggleDarkMode: () => {
    set((state) => {
      const nextMode = !state.isDarkMode;
      if (nextMode) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
      const next = { isDarkMode: nextMode };
      persistStoreState({ ...state, ...next });
      return next;
    });
  },

  toggleCursorTrail: () => {
    set((state) => {
      const next = !state.isCursorTrailEnabled;
      persistStoreState({ ...state, isCursorTrailEnabled: next });
      try {
        localStorage.setItem('researchgraph_cursor_trail', String(next));
      } catch (e) {}
      return { isCursorTrailEnabled: next };
    });
  },

  setSelectedNodeId: (id) => {
    set({
      selectedNodeId: id,
      isSidePanelOpen: id !== null ? true : get().isSidePanelOpen,
      activeSideTab: id !== null ? 'details' : get().activeSideTab
    });
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setTypeFilter: (typeFilter) => set({ typeFilter }),
  setViewMode: (viewMode) => set({ viewMode }),
  setActiveScreen: (activeScreen) => set({ activeScreen }),
  setShowExportModal: (showExportModal) => set({ showExportModal }),
  setSidePanelOpen: (isSidePanelOpen) => set({ isSidePanelOpen }),
  toggleSidePanel: () => set((s) => ({ isSidePanelOpen: !s.isSidePanelOpen })),
  setActiveSideTab: (activeSideTab) => set({ activeSideTab, isSidePanelOpen: true }),

  addNode: (node) => {
    set((state) => {
      const updatedNodes = computeTidyPositions([...state.nodes, node]);
      persistStoreState({ ...state, nodes: updatedNodes });
      return { nodes: updatedNodes, selectedNodeId: node.id };
    });
  },

  updateNode: (id, updates) => {
    set((state) => {
      const updatedNodes = state.nodes.map((n) => (n.id === id ? { ...n, ...updates } : n));
      persistStoreState({ ...state, nodes: updatedNodes });
      return { nodes: updatedNodes };
    });
  },

  deleteNode: (id) => {
    set((state) => {
      const updatedNodes = computeTidyPositions(state.nodes.filter((n) => n.id !== id));
      const updatedEdges = state.edges.filter((e) => e.from !== id && e.to !== id);
      const nextSelected = state.selectedNodeId === id ? null : state.selectedNodeId;
      persistStoreState({ ...state, nodes: updatedNodes, edges: updatedEdges });
      return { nodes: updatedNodes, edges: updatedEdges, selectedNodeId: nextSelected };
    });
  },

  addEdge: (edge) => {
    set((state) => {
      const exists = state.edges.some((e) => e.from === edge.from && e.to === edge.to);
      if (exists) return state;
      const updatedEdges = [...state.edges, edge];
      persistStoreState({ ...state, edges: updatedEdges });
      return { edges: updatedEdges };
    });
  },

  deleteEdge: (id) => {
    set((state) => {
      const updatedEdges = state.edges.filter((e) => e.id !== id);
      persistStoreState({ ...state, edges: updatedEdges });
      return { edges: updatedEdges };
    });
  },

  acceptSuggestedEdge: (edgeId) => {
    set((state) => {
      const updatedEdges = state.edges.map((e) => {
        if (e.id === edgeId) {
          return { ...e, suggested: false };
        }
        return e;
      });

      const acceptAction: AgentAction = {
        id: `act-accept-${Date.now()}`,
        agent: 'Researcher',
        action: 'Approved AI suggested relation edge',
        reason: `Solidified link in research graph.`,
        status: 'approved',
        score: 100,
        timestamp: 'Just now'
      };

      const updatedActions = [acceptAction, ...state.agentActions];
      persistStoreState({ ...state, edges: updatedEdges, agentActions: updatedActions });
      return { edges: updatedEdges, agentActions: updatedActions };
    });
  },

  rejectSuggestedEdge: (edgeId) => {
    set((state) => {
      const updatedEdges = state.edges.filter((e) => e.id !== edgeId);
      const rejectAction: AgentAction = {
        id: `act-reject-${Date.now()}`,
        agent: 'Researcher',
        action: 'Rejected AI suggested relation edge',
        reason: `Candidate link ${edgeId} removed from graph.`,
        status: 'rejected',
        score: 100,
        timestamp: 'Just now'
      };
      const updatedActions = [rejectAction, ...state.agentActions];
      persistStoreState({ ...state, edges: updatedEdges, agentActions: updatedActions });
      return { edges: updatedEdges, agentActions: updatedActions };
    });
  },

  tidyUp: () => {
    set((state) => {
      const tidied = computeTidyPositions(state.nodes);
      persistStoreState({ ...state, nodes: tidied });
      return { nodes: tidied };
    });
    get().addControllerMessage('Tidied up all lanes. Aligned cards into pipeline grid.');
  },

  snapNodeToLane: (nodeId, targetLane) => {
    set((state) => {
      const updatedNodes = state.nodes.map((n) => {
        if (n.id === nodeId) {
          return { ...(n as any), lane: targetLane };
        }
        return n;
      });
      const tidied = computeTidyPositions(updatedNodes);
      persistStoreState({ ...state, nodes: tidied });
      return { nodes: tidied };
    });
  },

  addNewSource: async (urlOrTitle, type, tags, notes) => {
    const loadingAction: AgentAction = {
      id: `act-add-${Date.now()}`,
      agent: 'Reader-01',
      action: `Ingesting: ${urlOrTitle.substring(0, 36)}...`,
      reason: 'Parsing paper metadata, abstract, and architecture.',
      status: 'running',
      score: 98,
      timestamp: 'Just now'
    };

    set((state) => ({ agentActions: [loadingAction, ...state.agentActions] }));

    const newNode = await api.addSource({ urlOrTitle, type, tags, notes });
    (newNode as any).lane = 'input';

    // Step 2: Auto-run Summarizer-02 to generate a Summary Card in Lane 2
    const summaryCardNode: ResearchNode = {
      id: `summary-${newNode.id}`,
      type: 'note',
      title: `AI Summary: ${newNode.title}`,
      summary: newNode.summary.length > 30 ? newNode.summary : `Key findings extracted from ${newNode.title}. Analyzed empirical bounds and methodological contributions.`,
      tags: ['AI Summary', ...(newNode.tags || [])],
      position: { x: 420, y: 140 },
      status: 'verified',
      created_by: 'Summarizer-02',
      notes: `Generated by Summarizer agent. Linked to source ${newNode.id}.`
    };
    (summaryCardNode as any).lane = 'summaries';

    const connectionEdge: ResearchEdge = {
      id: `edge-${newNode.id}-${summaryCardNode.id}`,
      from: newNode.id,
      to: summaryCardNode.id,
      label: 'analyzed by AI',
      suggested: false,
    };

    const completedAction: AgentAction = {
      ...loadingAction,
      status: 'done',
      action: `Ingested & Summarized ${newNode.type}: ${newNode.title}`,
      targetNodeId: newNode.id
    };

    const summaryAction: AgentAction = {
      id: `act-sum-${Date.now()}`,
      agent: 'Summarizer-02',
      action: `Extracted summary & trade-offs into Lane 2`,
      reason: `Synthesized key findings for ${newNode.title}.`,
      status: 'done',
      score: 96,
      timestamp: 'Just now',
      targetNodeId: summaryCardNode.id
    };

    set((state) => {
      const mergedNodes = computeTidyPositions([...state.nodes, newNode, summaryCardNode]);
      const mergedEdges = [...state.edges, connectionEdge];
      const updatedActions = [
        summaryAction,
        completedAction,
        ...state.agentActions.filter((a) => a.id !== loadingAction.id)
      ];

      persistStoreState({
        ...state,
        nodes: mergedNodes,
        edges: mergedEdges,
        agentActions: updatedActions
      });

      return {
        nodes: mergedNodes,
        edges: mergedEdges,
        agentActions: updatedActions,
        selectedNodeId: newNode.id
      };
    });

    get().addControllerMessage(`Reader-01 and Summarizer-02 processed "${newNode.title}". Summary added to Lane 2.`);
    return newNode;
  },

  uploadFile: async (file) => {
    const loadingAction: AgentAction = {
      id: `act-upload-${Date.now()}`,
      agent: 'Reader-01',
      action: `Uploading & extracting PDF: ${file.name}...`,
      reason: 'Parsing page-by-page text from PDF manuscript.',
      status: 'running',
      score: 98,
      timestamp: 'Just now'
    };

    set((state) => ({ agentActions: [loadingAction, ...state.agentActions] }));

    const newNode = await api.addFileSource(file);
    (newNode as any).lane = 'input';

    const summaryCardNode: ResearchNode = {
      id: `summary-${newNode.id}`,
      type: 'note',
      title: `AI Summary: ${newNode.title}`,
      summary: newNode.summary.length > 20 ? newNode.summary : `Grounded extraction from ${file.name}.`,
      tags: ['AI Summary', ...(newNode.tags || [])],
      position: { x: 420, y: 140 },
      status: 'verified',
      created_by: 'Summarizer-02',
      notes: `Extracted from uploaded manuscript ${file.name}.`
    };
    (summaryCardNode as any).lane = 'summaries';

    const connectionEdge: ResearchEdge = {
      id: `edge-${newNode.id}-${summaryCardNode.id}`,
      from: newNode.id,
      to: summaryCardNode.id,
      label: 'analyzed by AI',
      suggested: false,
    };

    const completedAction: AgentAction = {
      ...loadingAction,
      status: 'done',
      action: `Ingested & Extracted PDF: ${newNode.title}`,
      targetNodeId: newNode.id
    };

    set((state) => {
      const updatedNodes = computeTidyPositions([...state.nodes, newNode, summaryCardNode]);
      const updatedEdges = [...state.edges, connectionEdge];
      const updatedActions = state.agentActions.map((a) => (a.id === loadingAction.id ? completedAction : a));
      const nextState = {
        ...state,
        nodes: updatedNodes,
        edges: updatedEdges,
        agentActions: updatedActions,
        selectedNodeId: newNode.id
      };
      persistStoreState(nextState);
      return nextState;
    });

    get().addControllerMessage(`Extracted and summarized PDF manuscript "${newNode.title}".`);
    return newNode;
  },

  updateAgentActionStatus: async (actionId, status, comment) => {
    await api.controlAgent(actionId, status, comment);
    set((state) => {
      const updatedActions = state.agentActions.map((a) => {
        if (a.id === actionId) {
          return { ...a, status };
        }
        return a;
      });
      persistStoreState({ ...state, agentActions: updatedActions });
      return { agentActions: updatedActions };
    });
  },

  addControllerMessage: (message) => {
    set((state) => {
      const updatedFeed = [message, ...state.controllerFeed.slice(0, 20)];
      persistStoreState({ ...state, controllerFeed: updatedFeed });
      return { controllerFeed: updatedFeed };
    });
  },

  startOrganizeSequence: async () => {
    const { nodes, edges } = get();
    if (nodes.length === 0 || get().isOrganizing) return;

    set({ isOrganizing: true, isSidePanelOpen: true, activeSideTab: 'agents' });

    const clusterAction: AgentAction = {
      id: `act-cluster-${Date.now()}`,
      agent: 'Clusterer-01',
      action: 'Clustering research themes and mapping relationships...',
      reason: 'Scanning all sources in Lane 1 & 2 for semantic linkages.',
      status: 'running',
      score: 94,
      timestamp: 'Just now'
    };

    set((state) => ({ agentActions: [clusterAction, ...state.agentActions] }));

    const clusterResult = await api.cluster(nodes);

    // Group Node in Lane 3
    const groupNode: ResearchNode = {
      id: `group-${Date.now()}`,
      type: 'group',
      title: clusterResult.groupName,
      summary: `Synthesized group containing ${nodes.length} research entities. Evaluated cross-paper citations and empirical dependencies.`,
      tags: ['Topic Cluster', 'Synthesized'],
      group: clusterResult.groupName,
      position: { x: 800, y: 140 },
      status: 'verified',
      created_by: 'Clusterer-01',
      notes: 'Clusterer automatically grouped related entities.'
    };
    (groupNode as any).lane = 'groups';

    // Link summaries or sources to group
    const newEdges = [...edges];
    nodes.slice(0, 3).forEach((n) => {
      newEdges.push({
        id: `edge-${n.id}-${groupNode.id}`,
        from: n.id,
        to: groupNode.id,
        label: 'grouped into',
        suggested: false,
      });
    });

    // Add suggested edges with dashed preview
    clusterResult.suggestedEdges.forEach((se) => {
      if (!newEdges.some((e) => e.from === se.from && e.to === se.to)) {
        newEdges.push(se);
      }
    });

    const completedClusterAction: AgentAction = {
      ...clusterAction,
      status: 'done',
      action: `Created "${clusterResult.groupName}" & proposed candidate links`,
      reason: 'Proposing relationships awaiting researcher approval.'
    };

    set((state) => {
      const mergedNodes = computeTidyPositions([...state.nodes, groupNode]);
      const updatedActions = [
        completedClusterAction,
        ...state.agentActions.filter((a) => a.id !== clusterAction.id)
      ];

      persistStoreState({
        ...state,
        nodes: mergedNodes,
        edges: newEdges,
        agentActions: updatedActions
      });

      return {
        nodes: mergedNodes,
        edges: newEdges,
        agentActions: updatedActions,
        isOrganizing: false
      };
    });

    get().addControllerMessage(`Clusterer-01 created group in Lane 3 with candidate relationships.`);
  },

  runExperimentSequence: async (paperId, params) => {
    const { nodes } = get();
    if (get().isExperimentRunning) return;

    set({ isExperimentRunning: true, currentExperimentStep: 0, isSidePanelOpen: true, activeSideTab: 'agents' });

    const targetNode = nodes.find((n) => n.id === paperId) || nodes[0] || {
      id: 'default-target',
      title: 'Target Architecture'
    };

    const experimentResult = await api.runExperiment({
      nodeId: targetNode.id,
      paperTitle: targetNode.title,
      parameters: {
        batchSize: 32,
        imageSize: 128,
        quantization: 'FP32',
        device: 'CPU'
      }
    });

    (experimentResult.resultNode as any).lane = 'results';
    (experimentResult.failureNode as any).lane = 'results';
    (experimentResult.fixNode as any).lane = 'results';

    set({ experimentSteps: experimentResult.steps });

    // Step 0-2: Execution
    for (let i = 0; i < 3; i++) {
      set({ currentExperimentStep: i });
      await new Promise((r) => setTimeout(r, 600));
    }

    // Step 3: Failure
    set({ currentExperimentStep: 3 });
    const failNode = experimentResult.failureNode;
    set((state) => ({
      nodes: computeTidyPositions([...state.nodes, failNode]),
      edges: [...state.edges, experimentResult.edges[0]],
      selectedNodeId: failNode.id
    }));
    get().addControllerMessage('Debugger intercepted execution error in sandbox.');
    await new Promise((r) => setTimeout(r, 800));

    // Step 4: Fix
    set({ currentExperimentStep: 4 });
    const fixNode = experimentResult.fixNode;
    set((state) => ({
      nodes: computeTidyPositions([...state.nodes, fixNode]),
      edges: [...state.edges, experimentResult.edges[1]],
      selectedNodeId: fixNode.id
    }));
    get().addControllerMessage('Debugger applied remediation patch.');
    await new Promise((r) => setTimeout(r, 800));

    // Step 5: Result + Final Synthesized Answer Card
    set({ currentExperimentStep: 5 });
    const resultNode = experimentResult.resultNode;

    const currentQ = get().researchQuestion || 'Candidate Architecture Evaluation';
    const answerCard: AnswerCardData = {
      title: `Synthesized Answer: ${resultNode.title}`,
      summary: `Based on experimental reproduction, ${targetNode.title} achieves ${resultNode.metrics?.accuracy || '92.4%'} accuracy at ${resultNode.metrics?.latency || '14.2ms'}.`,
      recommendation: `Recommended configuration: INT8 Dynamic Quantization provides the optimal speed/accuracy trade-off for "${currentQ}".`,
      metrics: {
        accuracy: resultNode.metrics?.accuracy || '92.4%',
        latency: resultNode.metrics?.latency || '14.2ms',
        score: 'Recommended'
      }
    };

    set((state) => {
      const finalNodes = computeTidyPositions([...state.nodes, resultNode]);
      const finalEdges = [...state.edges, experimentResult.edges[2]];
      const nextState = {
        ...state,
        nodes: finalNodes,
        edges: finalEdges,
        answerCard,
        isExperimentRunning: false,
        selectedNodeId: resultNode.id
      };
      persistStoreState(nextState);
      return nextState;
    });

    get().addControllerMessage(`Experiment verified. Result and Answer Card populated in Lane 4.`);
  },

  runWhatIfSequence: async (baseResultId, paramValue) => {
    set({ isWhatIfRunning: true });

    const whatIfResult = await api.rerunExperiment(baseResultId, {
      imageSize: paramValue,
      batchSize: 8,
      quantization: 'INT8'
    });

    (whatIfResult.newResultNode as any).lane = 'results';

    set((state) => {
      const updatedNodes = computeTidyPositions([...state.nodes, whatIfResult.newResultNode]);
      const updatedEdges = [...state.edges, whatIfResult.comparisonEdge];
      const nextState = {
        ...state,
        nodes: updatedNodes,
        edges: updatedEdges,
        selectedNodeId: whatIfResult.newResultNode.id,
        whatIfComparison: whatIfResult.metricsComparison,
        isWhatIfRunning: false
      };
      persistStoreState(nextState);
      return nextState;
    });

    get().addControllerMessage(`What-If analysis evaluated: parameter=${paramValue} linked in Lane 4.`);
  },

  loadSampleProject: () => {
    const tidiedNodes = computeTidyPositions(SAMPLE_PROJECT_DATA.nodes);
    const answerCard: AnswerCardData = {
      title: 'Synthesized Answer: FlashAttention-2 + AWQ INT4',
      summary: 'Recommendation: FlashAttention-2 with INT4 weight quantization is the optimal choice. It maintains 91.8% MMLU accuracy while running in 16.4ms/token.',
      recommendation: 'Satisfies all constraints (<30ms, >90% accuracy). Ideal for deployment on commodity GPUs.',
      metrics: {
        accuracy: '91.8% MMLU',
        latency: '16.4ms',
        score: 'Optimal'
      }
    };

    set((state) => {
      const nextState = {
        ...state,
        researchQuestion: SAMPLE_PROJECT_DATA.question,
        constraints: SAMPLE_PROJECT_DATA.constraints,
        nodes: tidiedNodes,
        edges: SAMPLE_PROJECT_DATA.edges,
        agentActions: SAMPLE_PROJECT_DATA.actions,
        answerCard,
        selectedNodeId: null
      };
      persistStoreState(nextState);
      return nextState;
    });

    get().addControllerMessage('Loaded sample project into 4-lane pipeline.');
  },

  clearWorkspace: () => {
    localStorage.removeItem(STORAGE_KEY);
    set((state) => {
      const nextState = {
        ...state,
        nodes: [],
        edges: [],
        agentActions: [],
        researchQuestion: '',
        constraints: [],
        answerCard: null,
        selectedNodeId: null,
        searchQuery: '',
        typeFilter: null,
        isOrganizing: false,
        isExperimentRunning: false,
        whatIfComparison: null
      };
      persistStoreState(nextState);
      return nextState;
    });
    get().addControllerMessage('Workspace reset to empty.');
  },

  resetWorkspace: () => {
    get().clearWorkspace();
  }
}));

function persistStoreState(state: any) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        nodes: state.nodes,
        edges: state.edges,
        agents: state.agents,
        agentActions: state.agentActions,
        controllerFeed: state.controllerFeed,
        researchQuestion: state.researchQuestion,
        constraints: state.constraints,
        isDarkMode: state.isDarkMode,
        isCursorTrailEnabled: state.isCursorTrailEnabled,
        answerCard: state.answerCard
      })
    );
  } catch (err) {
    console.error('Failed to write to localStorage:', err);
  }
}
