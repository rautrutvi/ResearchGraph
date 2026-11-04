import React, { useMemo, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  Connection,
  NodeChange,
  Node as RFNode,
  Edge as RFEdge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { CustomNode } from './CustomNode';
import { GroupNode } from './GroupNode';
import { SuggestedEdge } from './SuggestedEdge';
import { ResearchNode } from '../../types';

const nodeTypes = {
  customNode: CustomNode,
  groupNode: GroupNode,
};

const edgeTypes = {
  suggestedEdge: SuggestedEdge,
};

export const FlowCanvasInner: React.FC = () => {
  const {
    nodes,
    edges,
    selectedNodeId,
    searchQuery,
    typeFilter,
    setSelectedNodeId,
    updateNode,
    addEdge,
  } = useWorkspaceStore();

  const { fitView, setCenter } = useReactFlow();

  // Filter nodes based on typeFilter
  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (typeFilter && n.type !== typeFilter) return false;
      return true;
    });
  }, [nodes, typeFilter]);

  // Center on search match
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const query = searchQuery.toLowerCase();
    const match = nodes.find(
      (n) =>
        n.title.toLowerCase().includes(query) ||
        n.summary.toLowerCase().includes(query) ||
        n.tags.some((t) => t.toLowerCase().includes(query))
    );

    if (match) {
      setSelectedNodeId(match.id);
      setCenter(match.position.x + 160, match.position.y + 100, {
        zoom: 1.15,
        duration: 400,
      });
    }
  }, [searchQuery, nodes, setCenter, setSelectedNodeId]);

  // Cluster Group
  const clusterGroupNode = useMemo(() => {
    const clusterNodes = filteredNodes.filter((n) => n.group === 'Face Detection');
    if (clusterNodes.length >= 2) {
      const minX = Math.min(...clusterNodes.map((n) => n.position.x)) - 30;
      const minY = Math.min(...clusterNodes.map((n) => n.position.y)) - 40;
      const maxX = Math.max(...clusterNodes.map((n) => n.position.x)) + 350;
      const maxY = Math.max(...clusterNodes.map((n) => n.position.y)) + 260;

      const groupNode: RFNode = {
        id: 'cluster-group-face',
        type: 'groupNode',
        position: { x: minX, y: minY },
        style: { width: maxX - minX, height: maxY - minY, zIndex: -1 },
        data: { label: 'Topic Cluster: Face Detection & Edge Inference', count: clusterNodes.length },
        selectable: false,
        draggable: false,
      };
      return [groupNode];
    }
    return [];
  }, [filteredNodes]);

  // Nodes
  const rfNodes: RFNode[] = useMemo(() => {
    const regularNodes: RFNode[] = filteredNodes.map((n) => {
      const isSearchMatch =
        searchQuery.trim() !== '' &&
        (n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

      return {
        id: n.id,
        type: 'customNode',
        position: n.position,
        selected: selectedNodeId === n.id,
        data: { node: n },
        className: isSearchMatch ? 'ring-4 ring-sky-500 ring-offset-2 ring-offset-white rounded-2xl' : '',
      };
    });

    return [...clusterGroupNode, ...regularNodes];
  }, [filteredNodes, selectedNodeId, searchQuery, clusterGroupNode]);

  // Edges
  const rfEdges: RFEdge[] = useMemo(() => {
    return edges.map((e) => ({
      id: e.id,
      source: e.from,
      target: e.to,
      type: 'suggestedEdge',
      data: { suggested: e.suggested, label: e.label },
    }));
  }, [edges]);

  // Dragging
  const onNodesChange = useCallback(
    (changes: NodeChange<RFNode>[]) => {
      changes.forEach((change) => {
        if (change.type === 'position' && change.position && !change.id.startsWith('cluster-group')) {
          updateNode(change.id, { position: change.position });
        }
      });
    },
    [updateNode]
  );

  // Connecting
  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addEdge({
          id: `edge-${Date.now()}`,
          from: connection.source,
          to: connection.target,
          label: 'connected to',
          suggested: false,
        });
      }
    },
    [addEdge]
  );

  return (
    <div className="w-full h-full relative bg-[#f8fafc]">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => {
          if (!node.id.startsWith('cluster-group')) {
            setSelectedNodeId(node.id);
          }
        }}
        onPaneClick={() => setSelectedNodeId(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#cbd5e1" />
        <Controls
          position="bottom-left"
          className="!m-4 !border-slate-200 !bg-white/95 !backdrop-blur !shadow-lg"
        />
        <MiniMap
          position="bottom-left"
          style={{ marginBottom: 65, marginLeft: 16 }}
          nodeStrokeColor="#0284c7"
          nodeColor={(n) => {
            if (n.id.startsWith('cluster-group')) return 'transparent';
            const dataNode = (n.data?.node as ResearchNode);
            if (dataNode?.type === 'result') return '#10b981';
            if (dataNode?.type === 'failure') return '#f43f5e';
            if (dataNode?.type === 'fix') return '#f59e0b';
            return '#cbd5e1';
          }}
          maskColor="rgba(241, 245, 249, 0.7)"
          className="!border-slate-200 !bg-white/95 !backdrop-blur rounded-2xl overflow-hidden shadow-xl"
        />
      </ReactFlow>
    </div>
  );
};
