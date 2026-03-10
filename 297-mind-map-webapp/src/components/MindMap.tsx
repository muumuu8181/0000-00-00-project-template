'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  Panel,
  useReactFlow,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { toPng } from 'html-to-image';
import { Plus, Trash2, FileJson, Image as ImageIcon } from 'lucide-react';

const initialNodes: Node[] = [
  { id: '1', position: { x: 0, y: 0 }, data: { label: 'Central Idea' }, type: 'input' },
  { id: '2', position: { x: 0, y: 100 }, data: { label: 'Topic 1' } },
];
const initialEdges: Edge[] = [{ id: 'e1-2', source: '1', target: '2' }];

const COLORS = [
  '#ffcccc', '#ccffcc', '#ccccff', '#ffffcc', '#ffccff', '#ccffff', '#ffffff', '#e0e0e0'
];

function MindMapContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { getNodes, getEdges } = useReactFlow();

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const addNode = useCallback(() => {
    const id = `${new Date().getTime()}`;
    const newNode: Node = {
      id,
      position: {
        x: Math.random() * 400,
        y: Math.random() * 400,
      },
      data: { label: `New Node` },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [setNodes]);

  const updateNodeColor = useCallback((color: string) => {
    if (!selectedNodeId) return;
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNodeId) {
          return {
            ...node,
            style: { ...node.style, backgroundColor: color },
          };
        }
        return node;
      })
    );
  }, [selectedNodeId, setNodes]);

  const deleteSelectedNode = useCallback(() => {
      if (!selectedNodeId) return;
      setNodes((nds) => nds.filter((node) => node.id !== selectedNodeId));
      setEdges((eds) => eds.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId));
      setSelectedNodeId(null);
  }, [selectedNodeId, setNodes, setEdges]);

  const exportJson = useCallback(() => {
    const data = { nodes: getNodes(), edges: getEdges() };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mindmap.json';
    link.click();
    URL.revokeObjectURL(url);
  }, [getNodes, getEdges]);

  const exportPng = useCallback(() => {
    if (reactFlowWrapper.current === null) {
      return;
    }

    toPng(reactFlowWrapper.current, {
      backgroundColor: '#fff',
      filter: (node) => {
        const exclusionClasses = ['react-flow__controls', 'react-flow__minimap', 'react-flow__panel'];
        return !exclusionClasses.some((cls) => node.classList?.contains(cls));
      }
    }).then((dataUrl) => {
      const link = document.createElement('a');
      link.download = 'mindmap.png';
      link.href = dataUrl;
      link.click();
    });
  }, []);

  return (
    <div className="w-full h-full" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
      >
        <Controls />
        <MiniMap />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />

        <Panel position="top-right" className="flex gap-2 p-2 bg-white rounded shadow-lg border border-gray-200">
           <button onClick={addNode} className="p-2 hover:bg-gray-100 rounded" title="Add Node" aria-label="add-node">
             <Plus size={20} />
           </button>
           <button onClick={exportJson} className="p-2 hover:bg-gray-100 rounded" title="Export JSON" aria-label="export-json">
             <FileJson size={20} />
           </button>
           <button onClick={exportPng} className="p-2 hover:bg-gray-100 rounded" title="Export PNG" aria-label="export-png">
             <ImageIcon size={20} />
           </button>
           {selectedNodeId && (
               <button onClick={deleteSelectedNode} className="p-2 hover:bg-red-100 text-red-600 rounded" title="Delete Node" aria-label="delete-node">
                   <Trash2 size={20} />
               </button>
           )}
        </Panel>

        {selectedNodeId && (
            <Panel position="top-center" className="bg-white p-2 rounded shadow-lg border border-gray-200 flex gap-1">
                {COLORS.map((color) => (
                    <button
                        key={color}
                        className="w-6 h-6 rounded-full border border-gray-300"
                        style={{ backgroundColor: color }}
                        onClick={() => updateNodeColor(color)}
                        title={color}
                        aria-label={`color-${color}`}
                    />
                ))}
            </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export default function MindMap() {
  return (
    <ReactFlowProvider>
      <MindMapContent />
    </ReactFlowProvider>
  );
}
