import { useEffect, useCallback } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  type NodeTypes,
} from '@xyflow/react';
import { useDelosonStore } from './store';

import CorpusNodeComponent from './nodes/CorpusNode';
import ModelNodeComponent from './nodes/ModelNode';
import LayerNodeComponent from './nodes/LayerNode';
import LayerJourneyNodeComponent from './nodes/LayerJourneyNode';
import FindingNodeComponent from './nodes/FindingNode';
import DropNodeComponent from './nodes/DropNode';
import ModelsControlNodeComponent from './nodes/ModelsControlNode';
import MetricControlNodeComponent from './nodes/MetricControlNode';
import DepthRangeNodeComponent from './nodes/DepthRangeNode';
import ComparisonChartNodeComponent from './nodes/ComparisonChartNode';

// IMPORTANT: defined outside component to avoid re-initialization
const nodeTypes: NodeTypes = {
  corpus: CorpusNodeComponent,
  model: ModelNodeComponent,
  layer: LayerNodeComponent,
  layerJourney: LayerJourneyNodeComponent,
  finding: FindingNodeComponent,
  drop: DropNodeComponent,
  modelsControl: ModelsControlNodeComponent,
  metricControl: MetricControlNodeComponent,
  depthRange: DepthRangeNodeComponent,
  comparisonChart: ComparisonChartNodeComponent,
};

function Flow() {
  const nodes = useDelosonStore((s) => s.nodes);
  const edges = useDelosonStore((s) => s.edges);
  const loadFile = useDelosonStore((s) => s.loadFile);
  const selectModel = useDelosonStore((s) => s.selectModel);
  const selectedModelKey = useDelosonStore((s) => s.selectedModelKey);
  const files = useDelosonStore((s) => s.files);
  const { fitView } = useReactFlow();

  // Load data files from build-time manifest
  useEffect(() => {
    (async () => {
      const manifestResp = await fetch(import.meta.env.BASE_URL + 'data/manifest.json');
      const manifest: { files: string[] } = await manifestResp.json();
      for (const filename of manifest.files) {
        const resp = await fetch(import.meta.env.BASE_URL + 'data/' + filename);
        const json = await resp.json();
        loadFile(filename, json);
      }
    })();
  }, [loadFile]);

  // Fit view when selection changes
  useEffect(() => {
    if (nodes.length > 0) {
      const timeout = setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
      return () => clearTimeout(timeout);
    }
  }, [nodes.length, selectedModelKey, fitView]);

  // Keyboard navigation: number keys switch models
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        const keys = Array.from(files.keys());
        if (num <= keys.length) {
          selectModel(keys[num - 1]);
        }
      }
    },
    [selectModel, files],
  );

  return (
    <div className="w-screen h-screen relative" onKeyDown={handleKeyDown} tabIndex={0}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        defaultEdgeOptions={{ type: 'smoothstep' }}
        proOptions={{ hideAttribution: false }}
      >
        <Background gap={20} size={1} color="#f1f5f9" />
        <Controls position="bottom-left" />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            if (n.type === 'layerJourney') return '#3b82f6';
            if (n.type === 'comparisonChart') return '#8b5cf6';
            if (n.type === 'model') return (n.data as { isSelected: boolean }).isSelected ? '#3b82f6' : '#d1d5db';
            return '#e5e7eb';
          }}
          maskColor="rgba(0,0,0,0.08)"
          className="!bg-white/80 !border-gray-200"
        />
      </ReactFlow>

      {/* Title overlay */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-gray-100">
        <h1 className="text-base font-bold text-gray-800">
          Deloson{' '}
          <span className="text-gray-400 text-sm font-normal">&mdash; Layer Journey + Comparator</span>
        </h1>
        <div className="text-[10px] text-gray-400 mt-0.5">
          &delta;&eta;&lambda;&omicron;&sigma;&omicron;&nu; &mdash; Make it manifest
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-20 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm border border-gray-100">
        <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Significance</div>
        <div className="flex items-center gap-2">
          {[
            { color: '#1e40af', label: 'p<10\u207B\u2075' },
            { color: '#3b82f6', label: 'p<10\u207B\u00B3' },
            { color: '#93c5fd', label: 'p<0.01' },
            { color: '#bfdbfe', label: 'p<0.05' },
            { color: '#e5e7eb', label: 'n.s.' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
              <span className="text-[9px] text-gray-500">{label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-orange-500" />
            <span className="text-[9px] text-gray-500">Python</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-teal-500" />
            <span className="text-[9px] text-gray-500">Rust</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
