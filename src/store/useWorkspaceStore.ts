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
  INITIAL_CONTROLLER_FEED
} from '../mock/seedData';
import * as api from '../api';

const STORAGE_KEY = 'researchgraph_workspace_state_v1';

interface WorkspaceState {
  // Core Graph State
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  agents: AgentInfo[];
  agentActions: AgentAction[];
  controllerFeed: string[];
  
  // Navigation & UI State
  selectedNodeId: string | null;
  searchQuery: string;
  typeFilter: string | null;
  viewMode: ViewMode;
  activeScreen: ActiveScreen;
  showExportModal: boolean;

  // Visual Layout Toggles (for a clean, uncluttered interface)
  isLeftSidebarOpen: boolean;
  isRightPanelOpen: boolean;
  isAgentPanelOpen: boolean;
  
  // Simulation & Process States
  isOrganizing: boolean;
  organizePaused: boolean;
  organizeTimerIds: number[];
  
  isExperimentRunning: boolean;
  experimentPaused: boolean;
  currentExperimentStep: number;
  experimentSteps: api.ExperimentResultStep[];
  whatIfComparison: any | null;
  isWhatIfRunning: boolean;

  // Actions
  setSelectedNodeId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setTypeFilter: (type: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveScreen: (screen: ActiveScreen) => void;
  setShowExportModal: (show: boolean) => void;
  setLeftSidebarOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  setAgentPanelOpen: (open: boolean) => void;
  toggleLeftSidebar: () => void;
  toggleAgentPanel: () => void;
  
  // Data Modifications
  addNode: (node: ResearchNode) => void;
  updateNode: (id: string, updates: Partial<ResearchNode>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: ResearchEdge) => void;
  deleteEdge: (id: string) => void;
  acceptSuggestedEdge: (edgeId: string) => void;
  rejectSuggestedEdge: (edgeId: string) => void;
  
  // Source Addition with Fake Loading
  addNewSource: (urlOrTitle: string, type?: NodeType) => Promise<ResearchNode>;
  
  // Agent Control
  updateAgentActionStatus: (actionId: string, status: ActionStatus, comment?: string) => Promise<void>;
  addControllerMessage: (message: string) => void;
  
  // Scripted Demo Workflows
  startOrganizeSequence: () => Promise<void>;
  pauseOrganizeSequence: () => void;
  resumeOrganizeSequence: () => void;
  cancelOrganizeSequence: () => void;
  
  runExperimentSequence: (paperId?: string, params?: any) => Promise<void>;
  runWhatIfSequence: (baseResultId: string, imageSize: number) => Promise<void>;
  
  resetWorkspace: () => void;
}

// Load from localStorage or seed
const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.nodes && parsed.edges) {
        const hasSuggested = parsed.edges.some((e: any) => e.suggested);
        if (!hasSuggested) {
          const initSuggested = SEED_EDGES.find((e) => e.suggested);
          if (initSuggested && !parsed.edges.some((e: any) => e.id === initSuggested.id)) {
            parsed.edges.push(initSuggested);
          }
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse localStorage state:', e);
  }
  return null;
};

const saved = loadSavedState();

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  nodes: saved?.nodes || SEED_NODES,
  edges: saved?.edges || SEED_EDGES,
  agents: saved?.agents || INITIAL_AGENTS,
  agentActions: saved?.agentActions || INITIAL_ACTIONS,
  controllerFeed: saved?.controllerFeed || INITIAL_CONTROLLER_FEED,
  
  selectedNodeId: null,
  searchQuery: '',
  typeFilter: null,
  viewMode: 'graph',
  activeScreen: 'landing',
  showExportModal: false,
  isLeftSidebarOpen: true,
  isRightPanelOpen: false,
  isAgentPanelOpen: false,
  
  isOrganizing: false,
  organizePaused: false,
  organizeTimerIds: [],
  
  isExperimentRunning: false,
  experimentPaused: false,
  currentExperimentStep: 0,
  experimentSteps: [],
  whatIfComparison: null,
  isWhatIfRunning: false,

  setSelectedNodeId: (id) => set({ selectedNodeId: id, isRightPanelOpen: id !== null }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setTypeFilter: (typeFilter) => set({ typeFilter }),
  setViewMode: (viewMode) => set({ viewMode }),
  setActiveScreen: (activeScreen) => set({ activeScreen }),
  setShowExportModal: (showExportModal) => set({ showExportModal }),
  setLeftSidebarOpen: (isLeftSidebarOpen) => set({ isLeftSidebarOpen }),
  setRightPanelOpen: (isRightPanelOpen) => set({ isRightPanelOpen }),
  setAgentPanelOpen: (isAgentPanelOpen) => set({ isAgentPanelOpen }),
  toggleLeftSidebar: () => set((s) => ({ isLeftSidebarOpen: !s.isLeftSidebarOpen })),
  toggleAgentPanel: () => set((s) => ({ isAgentPanelOpen: !s.isAgentPanelOpen })),

  addNode: (node) => {
    set((state) => {
      const updatedNodes = [...state.nodes, node];
      persistState(updatedNodes, state.edges, state.agents, state.agentActions, state.controllerFeed);
      return { nodes: updatedNodes, selectedNodeId: node.id };
    });
  },

  updateNode: (id, updates) => {
    set((state) => {
      const updatedNodes = state.nodes.map((n) => (n.id === id ? { ...n, ...updates } : n));
      persistState(updatedNodes, state.edges, state.agents, state.agentActions, state.controllerFeed);
      return { nodes: updatedNodes };
    });
  },

  deleteNode: (id) => {
    set((state) => {
      const updatedNodes = state.nodes.filter((n) => n.id !== id);
      const updatedEdges = state.edges.filter((e) => e.from !== id && e.to !== id);
      const nextSelected = state.selectedNodeId === id ? null : state.selectedNodeId;
      persistState(updatedNodes, updatedEdges, state.agents, state.agentActions, state.controllerFeed);
      return { nodes: updatedNodes, edges: updatedEdges, selectedNodeId: nextSelected };
    });
  },

  addEdge: (edge) => {
    set((state) => {
      // Prevent duplicates
      const exists = state.edges.some((e) => e.from === edge.from && e.to === edge.to);
      if (exists) return state;
      const updatedEdges = [...state.edges, edge];
      persistState(state.nodes, updatedEdges, state.agents, state.agentActions, state.controllerFeed);
      return { edges: updatedEdges };
    });
  },

  deleteEdge: (id) => {
    set((state) => {
      const updatedEdges = state.edges.filter((e) => e.id !== id);
      persistState(state.nodes, updatedEdges, state.agents, state.agentActions, state.controllerFeed);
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
        agent: 'Researcher (User)',
        action: 'Approved AI suggested relation edge',
        reason: `Researcher approved edge ${edgeId}. Solidified relation in research knowledge graph.`,
        status: 'approved',
        score: 100,
        timestamp: 'Just now'
      };

      const updatedActions = [acceptAction, ...state.agentActions];
      persistState(state.nodes, updatedEdges, state.agents, updatedActions, state.controllerFeed);
      return { edges: updatedEdges, agentActions: updatedActions };
    });
  },

  rejectSuggestedEdge: (edgeId) => {
    set((state) => {
      const updatedEdges = state.edges.filter((e) => e.id !== edgeId);
      const rejectAction: AgentAction = {
        id: `act-reject-${Date.now()}`,
        agent: 'Researcher (User)',
        action: 'Rejected AI suggested relation edge',
        reason: `Researcher rejected candidate relationship ${edgeId}. Edge removed from graph.`,
        status: 'rejected',
        score: 100,
        timestamp: 'Just now'
      };
      const updatedActions = [rejectAction, ...state.agentActions];
      persistState(state.nodes, updatedEdges, state.agents, updatedActions, state.controllerFeed);
      return { edges: updatedEdges, agentActions: updatedActions };
    });
  },

  addNewSource: async (urlOrTitle, type) => {
    const loadingAction: AgentAction = {
      id: `act-add-${Date.now()}`,
      agent: 'Reader-01',
      action: `Ingesting source: ${urlOrTitle.substring(0, 36)}...`,
      reason: 'Parsing paper metadata, abstract, and repository architecture.',
      status: 'running',
      score: 95,
      timestamp: 'Just now'
    };

    set((state) => ({ agentActions: [loadingAction, ...state.agentActions] }));

    const newNode = await api.addSource({ urlOrTitle, type });

    set((state) => {
      const updatedNodes = [...state.nodes, newNode];
      const completedAction: AgentAction = {
        ...loadingAction,
        status: 'done',
        action: `Ingested ${newNode.type}: ${newNode.title}`,
        targetNodeId: newNode.id
      };
      const updatedActions = state.agentActions.map((a) => (a.id === loadingAction.id ? completedAction : a));
      persistState(updatedNodes, state.edges, state.agents, updatedActions, state.controllerFeed);
      return { nodes: updatedNodes, agentActions: updatedActions, selectedNodeId: newNode.id };
    });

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
      persistState(state.nodes, state.edges, state.agents, updatedActions, state.controllerFeed);
      return { agentActions: updatedActions };
    });
  },

  addControllerMessage: (message) => {
    set((state) => {
      const updatedFeed = [message, ...state.controllerFeed.slice(0, 20)];
      persistState(state.nodes, state.edges, state.agents, state.agentActions, updatedFeed);
      return { controllerFeed: updatedFeed };
    });
  },

  startOrganizeSequence: async () => {
    const { nodes, edges, agentActions } = get();
    if (get().isOrganizing) return;

    set({ isOrganizing: true, organizePaused: false, isAgentPanelOpen: true });

    // Step 1: Reader Agent reads papers
    const action1: AgentAction = {
      id: `act-org-1-${Date.now()}`,
      agent: 'Reader-01',
      action: 'Reading candidate face detection architectures',
      reason: 'Parsing YOLO-Face, BlazeFace, and RetinaFace specifications and benchmarks.',
      status: 'running',
      score: 97,
      timestamp: 'Just now'
    };
    set((state) => ({ agentActions: [action1, ...state.agentActions] }));

    await new Promise((r) => setTimeout(r, 1200));
    if (!get().isOrganizing) return;

    // Step 2: Summarizer fills summaries
    const action2: AgentAction = {
      id: `act-org-2-${Date.now()}`,
      agent: 'Summarizer-02',
      action: 'Synthesizing architectural trade-offs & CPU viability',
      reason: 'Extracting model depth, parameter counts, and reported CPU inference times.',
      status: 'running',
      score: 95,
      timestamp: 'Just now'
    };

    // Update node summaries in place
    const updatedNodesWithSummaries = get().nodes.map((node) => {
      if (node.id === 'node-p1') {
        return {
          ...node,
          summary: 'YOLO-Face: Real-time detection with custom anchors for varying face sizes. Darknet backbone. Accuracy: 89.9% AP, FP32 CPU latency ~32ms.',
          status: 'verified' as const,
          group: 'Face Detection'
        };
      }
      if (node.id === 'node-p2') {
        return {
          ...node,
          summary: 'BlazeFace: Google MobileNet variant with 5x5 depthwise convolutions for extreme speed. Accuracy: 84.2% AP, Mobile/CPU latency ~11ms.',
          status: 'verified' as const,
          group: 'Face Detection'
        };
      }
      if (node.id === 'node-p3') {
        return {
          ...node,
          summary: 'RetinaFace: Single-shot multi-task pyramid with dense 5-point facial landmark regression. SOTA Accuracy: 92.4% AP, CPU latency ~48ms.',
          status: 'verified' as const,
          group: 'Face Detection'
        };
      }
      if (node.id === 'node-d1' || node.id === 'node-c1') {
        return { ...node, group: 'Face Detection' };
      }
      return node;
    });

    set((state) => ({
      nodes: updatedNodesWithSummaries,
      agentActions: [
        action2,
        { ...action1, status: 'done' },
        ...state.agentActions.filter((a) => a.id !== action1.id)
      ]
    }));

    await new Promise((r) => setTimeout(r, 1300));
    if (!get().isOrganizing) return;

    // Step 3: Clusterer creates "Face Detection" group and adds 3 suggested edges
    const suggestedEdges: ResearchEdge[] = [
      {
        id: `sugg-p1-d1-${Date.now()}`,
        from: 'node-p1',
        to: 'node-d1',
        label: 'evaluates against',
        suggested: true
      },
      {
        id: `sugg-p2-d1-${Date.now()}`,
        from: 'node-p2',
        to: 'node-d1',
        label: 'evaluates against',
        suggested: true
      },
      {
        id: `sugg-p3-d1-${Date.now()}`,
        from: 'node-p3',
        to: 'node-d1',
        label: 'evaluates against',
        suggested: true
      }
    ];

    const action3: AgentAction = {
      id: `act-org-3-${Date.now()}`,
      agent: 'Clusterer-01',
      action: 'Created "Face Detection" cluster & proposed 3 candidate benchmark edges',
      reason: 'All 3 papers evaluate on WIDER FACE Benchmark dataset. Proposing relations awaiting researcher approval.',
      status: 'awaiting_approval',
      score: 94,
      timestamp: 'Just now'
    };

    const newEdges = [...get().edges, ...suggestedEdges];
    const newActions = [
      action3,
      { ...action2, status: 'done' },
      ...get().agentActions.filter((a) => a.id !== action2.id && a.id !== action1.id),
      { ...action1, status: 'done' }
    ];

    set((state) => {
      persistState(state.nodes, newEdges, state.agents, newActions, state.controllerFeed);
      return {
        edges: newEdges,
        agentActions: newActions,
        isOrganizing: false
      };
    });

    get().addControllerMessage('Clusterer-01 completed semantic organization. 3 suggested edges require user approval.');
  },

  pauseOrganizeSequence: () => {
    set({ organizePaused: true, isOrganizing: false });
    get().addControllerMessage('Organize sequence paused by user.');
  },

  resumeOrganizeSequence: () => {
    get().startOrganizeSequence();
  },

  cancelOrganizeSequence: () => {
    set({ isOrganizing: false, organizePaused: false });
    get().addControllerMessage('Organize sequence canceled.');
  },

  runExperimentSequence: async (paperId, params) => {
    set({ isExperimentRunning: true, experimentPaused: false, currentExperimentStep: 0 });

    const experimentResult = await api.runExperiment({
      nodeId: paperId || 'node-p1',
      paperTitle: 'YOLO-Face V2',
      parameters: {
        batchSize: 32,
        imageSize: 128,
        quantization: 'FP32',
        device: 'CPU'
      }
    });

    set({ experimentSteps: experimentResult.steps });

    // Step-by-step timed execution
    // 0: Setup
    set({ currentExperimentStep: 0 });
    await new Promise((r) => setTimeout(r, 800));

    // 1: Install
    set({ currentExperimentStep: 1 });
    await new Promise((r) => setTimeout(r, 900));

    // 2: Run
    set({ currentExperimentStep: 2 });
    await new Promise((r) => setTimeout(r, 1100));

    // 3: Failure (OOM)
    set({ currentExperimentStep: 3 });
    const failNode = experimentResult.failureNode;
    set((state) => ({
      nodes: [...state.nodes, failNode],
      edges: [...state.edges, experimentResult.edges[0]],
      selectedNodeId: failNode.id
    }));
    get().addControllerMessage('Debugger intercepted execution crash: CPU memory OOM on batch collation.');

    await new Promise((r) => setTimeout(r, 1300));

    // 4: Fix (Debugger patch)
    set({ currentExperimentStep: 4 });
    const fixNode = experimentResult.fixNode;
    set((state) => ({
      nodes: [...state.nodes, fixNode],
      edges: [...state.edges, experimentResult.edges[1]],
      selectedNodeId: fixNode.id
    }));
    get().addControllerMessage('Debugger applied fix: reduced batch size to 8 & enabled INT8 dynamic quantization.');

    await new Promise((r) => setTimeout(r, 1400));

    // 5: Result (91% Accuracy)
    set({ currentExperimentStep: 5 });
    const resultNode = experimentResult.resultNode;
    set((state) => {
      const finalNodes = [...state.nodes, resultNode];
      const finalEdges = [...state.edges, experimentResult.edges[2]];
      persistState(finalNodes, finalEdges, state.agents, state.agentActions, state.controllerFeed);
      return {
        nodes: finalNodes,
        edges: finalEdges,
        selectedNodeId: resultNode.id,
        isExperimentRunning: false
      };
    });

    get().addControllerMessage('Experiment completed successfully: Result node created with 91% accuracy (18ms latency).');
  },

  runWhatIfSequence: async (baseResultId, imageSize) => {
    set({ isWhatIfRunning: true });

    const whatIfResult = await api.rerunExperiment(baseResultId, {
      imageSize,
      batchSize: 8,
      quantization: 'INT8'
    });

    set((state) => {
      const updatedNodes = [...state.nodes, whatIfResult.newResultNode];
      const updatedEdges = [...state.edges, whatIfResult.comparisonEdge];
      persistState(updatedNodes, updatedEdges, state.agents, state.agentActions, state.controllerFeed);
      return {
        nodes: updatedNodes,
        edges: updatedEdges,
        selectedNodeId: whatIfResult.newResultNode.id,
        whatIfComparison: whatIfResult.metricsComparison,
        isWhatIfRunning: false
      };
    });

    get().addControllerMessage(`What-If experiment evaluated: image_size=${imageSize} resulted in ${whatIfResult.newResultNode.metrics?.accuracy} and ${whatIfResult.newResultNode.metrics?.latency}.`);
  },

  resetWorkspace: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({
      nodes: SEED_NODES,
      edges: SEED_EDGES,
      agents: INITIAL_AGENTS,
      agentActions: INITIAL_ACTIONS,
      controllerFeed: INITIAL_CONTROLLER_FEED,
      selectedNodeId: null,
      searchQuery: '',
      typeFilter: null,
      isOrganizing: false,
      isExperimentRunning: false,
      whatIfComparison: null
    });
  }
}));

function persistState(
  nodes: ResearchNode[],
  edges: ResearchEdge[],
  agents: AgentInfo[],
  agentActions: AgentAction[],
  controllerFeed: string[]
) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        nodes,
        edges,
        agents,
        agentActions,
        controllerFeed
      })
    );
  } catch (err) {
    console.error('Failed to write to localStorage:', err);
  }
}
