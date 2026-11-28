# ResearchGraph — Visual AI Research Whiteboard

An agentic visual research whiteboard for literature review, automated reproduction, and human-in-the-loop experimentation.

Papers, web links, datasets, code repos, notes, and experiment results live as connected boxes (nodes) on an interactive canvas. AI agents read sources, synthesize trade-offs, cluster domains, run experiments, and save results as new nodes—with total researcher oversight (Pause, Approve, Reject, Redirect).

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
