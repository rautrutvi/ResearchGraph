# ResearchGraph — Visual AI Research Whiteboard

An agentic visual research whiteboard for literature review, automated reproduction, and human-in-the-loop experimentation.

Papers, web links, datasets, code repos, notes, and experiment results live as connected boxes (nodes) on an interactive canvas. AI agents read sources, synthesize trade-offs, cluster domains, run experiments, and save results as new nodes—with total researcher oversight (Pause, Approve, Reject, Redirect).

---

## Quick Start

```bash
# Navigate to the workspace directory
cd C:\Users\JIGNYASA\.gemini\antigravity\scratch\research-graph

# Start development server
npm run dev

# Or build for production
npm run build
```

---

## Core Architecture & Stack

- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS (dark research-lab theme with sky/indigo/emerald accents)
- **State Management**: Zustand with persistent `localStorage` synchronization
- **Canvas Engine**: React Flow (`@xyflow/react`) with custom draggable nodes, minimap, zoom controls, and dotted suggested edges
- **Icons**: Lucide React
- **API Boundary**: Decoupled `src/api/` layer matching future FastAPI endpoints (1:1 drop-in replacement)

---

## Data Shapes

```typescript
// Node
interface ResearchNode {
  id: string;
  type: "paper" | "webpage" | "dataset" | "code" | "note" | "result" | "failure" | "fix" | "question";
  title: string;
  link?: string;
  summary: string;
  tags: string[];
  group?: string;
  position: { x: number; y: number };
  status: "active" | "archived" | "pending" | "verified" | "failed";
  created_by: "user" | string;
}

// Edge (suggested = AI proposal awaiting researcher Accept/Reject)
interface ResearchEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  suggested: boolean;
}

// AgentAction
interface AgentAction {
  id: string;
  agent: string;
  action: string;
  reason: string;
  status: "running" | "paused" | "awaiting_approval" | "approved" | "rejected" | "done" | "failed";
  score: number;
  timestamp: string;
}
```

---

## Demo Story Walkthrough (Face Detection on Constrained Edge Hardware)

1. **Seed State**:
   - 3 candidate papers: YOLO-Face, BlazeFace, RetinaFace
   - 1 dataset: WIDER FACE Benchmark (32k images)
   - 1 code repository: `yolo-face-v2-pytorch`
   - 1 note: Inference latency constraint `< 25ms per frame`
   - 1 core question: *"Which approach is fastest on a laptop CPU?"*

2. **Add Source**:
   - Paste an arXiv or GitHub URL into the Left Sidebar.
   - Click **Add Node** to observe real-time agent ingestion with loading states.

3. **Organize Sequence**:
   - Click **Organize with Agents** on the Top Bar.
   - **Reader-01** reads full papers.
   - **Summarizer-02** populates latency and parameter trade-off summaries.
   - **Clusterer-01** groups the models into the *Face Detection* cluster and proposes 3 dotted suggested edges.
   - Click **Accept** directly on the candidate edges to solidify them into permanent graph relations.

4. **Reproduce Experiment**:
   - Switch to **Reproduce & What-If** view.
   - Click **Reproduce Benchmark**.
   - Watch the multi-step pipeline: Setup → Dependencies → Execution.
   - The initial batch size of 32 triggers a simulated `CPU Memory OOM`.
   - The **Debugger-01** agent intercepts the crash, auto-patches micro-batching (batch=8) and enables INT8 dynamic quantization.
   - A verified green Result node is created on the whiteboard canvas (*"Accuracy 91.2%, Latency 18.4ms"*).

5. **"What If" Parameter Variation**:
   - In the What-If tester, slide Input Image Size from `128px` to `64px`.
   - Click **Re-run "What If"**.
   - Inspect side-by-side metric comparison: 2x FPS speedup (9.2ms / 108 FPS) with only a 2.8% AP loss.
   - A new linked Result node appears on the canvas connected to the baseline.

6. **Research Memory & Next Experiment**:
   - Visit **Memory Timeline** to review historical failures, fixes, and the AI agent recommendation for BlazeFace 5x5 structured pruning.

7. **Architectural Comparison**:
   - Visit **Compare** to see why ResearchGraph outperforms Notion, Zotero, Connected Papers, and Jupyter by combining Map + Agents + Memory.

8. **Export**:
   - Click **Export** on the Top Bar to view live Markdown preview and download `researchgraph-workspace.md`.
