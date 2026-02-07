import { create } from 'zustand';
import type { Edge } from '@xyflow/react';
import type { LayerScanFile, LayerResult, AppNode, ComparisonMetric } from './types';
import { shortModelName, modelColor, cohensD, ratio, negLogP } from './utils/colors';

// Layout constants — Layer Journey area (upper region)
const CORPUS_X = 50;
const CORPUS_Y = 200;
const MODEL_X = 300;
const MODEL_START_Y = 50;
const MODEL_SPACING_Y = 130;
const JOURNEY_X = 630;
const JOURNEY_Y = 60;
const FINDING_X = 1130;
const FINDING_Y = 160;
const DROP_OFFSET_Y = 80;

// Layout constants — Architecture Comparator (below Layer Journey)
const COMPARATOR_Y_OFFSET = 950;
const CTRL_X = 50;
const CHART_X = 350;
const MODELS_CTRL_Y = COMPARATOR_Y_OFFSET;
const METRIC_CTRL_Y = COMPARATOR_Y_OFFSET + 220;
const DEPTH_CTRL_Y = COMPARATOR_Y_OFFSET + 370;
const CHART_Y = COMPARATOR_Y_OFFSET + 30;

interface DelosonState {
  files: Map<string, LayerScanFile>;
  selectedModelKey: string | null;
  selectedLayer: number | null;
  nodes: AppNode[];
  edges: Edge[];
  detailResult: LayerResult | null;
  selectedModelName: string | null;

  // Architecture Comparator state
  comparisonModels: Set<string>;
  comparisonMetric: ComparisonMetric;
  comparisonDepthRange: [number, number];

  // Actions
  loadFile: (key: string, data: LayerScanFile) => void;
  selectModel: (key: string | null) => void;
  selectLayer: (layer: number | null) => void;
  toggleComparisonModel: (fileKey: string) => void;
  setComparisonMetric: (metric: ComparisonMetric) => void;
  setComparisonDepthRange: (range: [number, number]) => void;
}

/** Compute the metric value for a LayerResult */
function metricValue(r: LayerResult, metric: ComparisonMetric): number {
  switch (metric) {
    case 'cohenD': return cohensD(r);
    case 'ratio': return ratio(r);
    case 'negLogP': return negLogP(r);
  }
}

/** Build comparison chart series data for included models */
function buildComparisonSeries(
  files: Map<string, LayerScanFile>,
  includedKeys: Set<string>,
  metric: ComparisonMetric,
) {
  const series: {
    fileKey: string;
    shortName: string;
    color: string;
    points: { relativeDepth: number; value: number; layer: number }[];
    bestRelativeDepth: number;
  }[] = [];

  for (const fileKey of includedKeys) {
    const file = files.get(fileKey);
    if (!file) continue;

    const results = file.results;
    if (results.length === 0) continue;

    const firstLayer = results[0].layer;
    const lastLayer = results[results.length - 1].layer;
    const span = lastLayer - firstLayer;

    const points = results.map((r) => ({
      relativeDepth: span > 0 ? (r.layer - firstLayer) / span : 0.5,
      value: metricValue(r, metric),
      layer: r.layer,
    }));

    const bestRelativeDepth = span > 0
      ? (file.best_layer - firstLayer) / span
      : 0.5;

    series.push({
      fileKey,
      shortName: shortModelName(file.model),
      color: modelColor(fileKey),
      points,
      bestRelativeDepth,
    });
  }

  return series;
}

function buildGraph(
  files: Map<string, LayerScanFile>,
  selectedModelKey: string | null,
  _selectedLayer: number | null,
  comparisonModels: Set<string>,
  comparisonMetric: ComparisonMetric,
  comparisonDepthRange: [number, number],
): { nodes: AppNode[]; edges: Edge[]; detailResult: LayerResult | null; selectedModelName: string | null } {
  const nodes: AppNode[] = [];
  const edges: Edge[] = [];
  const detailResult: LayerResult | null = null;
  let selectedModelName: string | null = null;

  // 1. Corpus node
  const firstFile = files.values().next().value as LayerScanFile | undefined;
  nodes.push({
    id: 'corpus',
    type: 'corpus',
    position: { x: CORPUS_X, y: CORPUS_Y },
    data: {
      corpusFormat: firstFile?.corpus_format ?? 'universal_v2.0',
      pythonN: 10,
      rustN: 10,
    },
    draggable: false,
  });

  // 2. Model nodes (stacked vertically)
  const fileKeys = Array.from(files.keys());
  fileKeys.forEach((key, i) => {
    const file = files.get(key)!;
    const isSelected = key === selectedModelKey;

    nodes.push({
      id: `model-${key}`,
      type: 'model',
      position: { x: MODEL_X, y: MODEL_START_Y + i * MODEL_SPACING_Y },
      data: {
        model: file.model,
        shortName: shortModelName(file.model),
        nLayers: file.n_layers,
        bestLayer: file.best_layer,
        bestPValue: file.best_p_value,
        pValues: file.results.map((r) => r.p_value),
        isSelected,
        fileKey: key,
      },
      draggable: false,
    });

    // Corpus → Model edge
    edges.push({
      id: `corpus-to-${key}`,
      source: 'corpus',
      target: `model-${key}`,
      type: 'smoothstep',
      style: { stroke: isSelected ? '#3b82f6' : '#d1d5db', strokeWidth: isSelected ? 2 : 1 },
      animated: isSelected,
    });
  });

  // 3. Drop node (below last model)
  const dropY = MODEL_START_Y + fileKeys.length * MODEL_SPACING_Y + DROP_OFFSET_Y;
  nodes.push({
    id: 'drop',
    type: 'drop',
    position: { x: MODEL_X, y: dropY },
    data: { label: 'Drop layer_scan JSON' },
    draggable: false,
  });

  // 4. Layer Journey node + Finding node (only for selected model)
  if (selectedModelKey && files.has(selectedModelKey)) {
    const file = files.get(selectedModelKey)!;
    selectedModelName = file.model;
    const results = file.results;

    // If best_layer is a sentinel (not in scanned results), pick the layer with lowest p-value
    const bestInResults = results.find((r) => r.layer === file.best_layer);
    const effectiveBest = bestInResults
      ?? results.reduce((best, r) => r.p_value < best.p_value ? r : best, results[0]);
    const effectiveBestLayer = effectiveBest.layer;

    nodes.push({
      id: 'journey',
      type: 'layerJourney',
      position: { x: JOURNEY_X, y: JOURNEY_Y },
      data: {
        results,
        bestLayer: effectiveBestLayer,
        currentIndex: Math.max(0, results.findIndex((r) => r.layer === effectiveBestLayer)),
        model: file.model,
      },
      draggable: false,
    });

    edges.push({
      id: 'model-to-journey',
      source: `model-${selectedModelKey}`,
      target: 'journey',
      type: 'smoothstep',
      style: { stroke: '#3b82f6', strokeWidth: 2 },
      animated: true,
    });

    nodes.push({
      id: 'finding',
      type: 'finding',
      position: { x: FINDING_X, y: FINDING_Y },
      data: {
        model: file.model,
        bestLayer: effectiveBestLayer,
        bestPValue: effectiveBest.p_value,
        bestRatio: effectiveBest.ratio,
        bestTStat: effectiveBest.t_statistic,
      },
      draggable: false,
    });

    edges.push({
      id: 'journey-to-finding',
      source: 'journey',
      target: 'finding',
      type: 'smoothstep',
      style: { stroke: '#3b82f6', strokeWidth: 2 },
      animated: true,
    });
  }

  // 5. Architecture Comparator nodes (always present when files loaded)
  if (files.size > 0) {
    const modelList = fileKeys.map((key) => ({
      fileKey: key,
      shortName: shortModelName(files.get(key)!.model),
      color: modelColor(key),
      checked: comparisonModels.has(key),
    }));

    // Models control node
    nodes.push({
      id: 'models-control',
      type: 'modelsControl',
      position: { x: CTRL_X, y: MODELS_CTRL_Y },
      data: { models: modelList },
      draggable: false,
    });

    // Metric control node
    nodes.push({
      id: 'metric-control',
      type: 'metricControl',
      position: { x: CTRL_X, y: METRIC_CTRL_Y },
      data: { selected: comparisonMetric },
      draggable: false,
    });

    // Depth range node
    nodes.push({
      id: 'depth-range',
      type: 'depthRange',
      position: { x: CTRL_X, y: DEPTH_CTRL_Y },
      data: { range: comparisonDepthRange },
      draggable: false,
    });

    // Comparison chart node
    const series = buildComparisonSeries(files, comparisonModels, comparisonMetric);
    nodes.push({
      id: 'comparison-chart',
      type: 'comparisonChart',
      position: { x: CHART_X, y: CHART_Y },
      data: { series, metric: comparisonMetric, depthRange: comparisonDepthRange },
      draggable: false,
    });

    // Edges: control nodes → chart (dashed gray)
    const ctrlEdgeStyle = { stroke: '#9ca3af', strokeWidth: 1, strokeDasharray: '5 3' };
    edges.push({
      id: 'models-ctrl-to-chart',
      source: 'models-control',
      target: 'comparison-chart',
      type: 'smoothstep',
      style: ctrlEdgeStyle,
    });
    edges.push({
      id: 'metric-ctrl-to-chart',
      source: 'metric-control',
      target: 'comparison-chart',
      type: 'smoothstep',
      style: ctrlEdgeStyle,
    });
    edges.push({
      id: 'depth-ctrl-to-chart',
      source: 'depth-range',
      target: 'comparison-chart',
      type: 'smoothstep',
      style: ctrlEdgeStyle,
    });
  }

  return { nodes, edges, detailResult, selectedModelName };
}

export const useDelosonStore = create<DelosonState>((set, get) => ({
  files: new Map(),
  selectedModelKey: null,
  selectedLayer: null,
  nodes: [],
  edges: [],
  detailResult: null,
  selectedModelName: null,
  comparisonModels: new Set(),
  comparisonMetric: 'cohenD',
  comparisonDepthRange: [0, 1],

  loadFile: (key, data) => {
    const files = new Map(get().files);
    files.set(key, data);
    const selectedModelKey = get().selectedModelKey ?? key;
    // Auto-include new models in comparator
    const comparisonModels = new Set(get().comparisonModels);
    comparisonModels.add(key);
    const graph = buildGraph(files, selectedModelKey, get().selectedLayer, comparisonModels, get().comparisonMetric, get().comparisonDepthRange);
    set({ files, selectedModelKey, comparisonModels, ...graph });
  },

  selectModel: (key) => {
    const s = get();
    const graph = buildGraph(s.files, key, null, s.comparisonModels, s.comparisonMetric, s.comparisonDepthRange);
    set({ selectedModelKey: key, selectedLayer: null, ...graph });
  },

  selectLayer: (layer) => {
    const s = get();
    const graph = buildGraph(s.files, s.selectedModelKey, layer, s.comparisonModels, s.comparisonMetric, s.comparisonDepthRange);
    set({ selectedLayer: layer, ...graph });
  },

  toggleComparisonModel: (fileKey) => {
    const s = get();
    const comparisonModels = new Set(s.comparisonModels);
    if (comparisonModels.has(fileKey)) {
      comparisonModels.delete(fileKey);
    } else {
      comparisonModels.add(fileKey);
    }
    const graph = buildGraph(s.files, s.selectedModelKey, s.selectedLayer, comparisonModels, s.comparisonMetric, s.comparisonDepthRange);
    set({ comparisonModels, ...graph });
  },

  setComparisonMetric: (metric) => {
    const s = get();
    const graph = buildGraph(s.files, s.selectedModelKey, s.selectedLayer, s.comparisonModels, metric, s.comparisonDepthRange);
    set({ comparisonMetric: metric, ...graph });
  },

  setComparisonDepthRange: (range) => {
    const s = get();
    const graph = buildGraph(s.files, s.selectedModelKey, s.selectedLayer, s.comparisonModels, s.comparisonMetric, range);
    set({ comparisonDepthRange: range, ...graph });
  },
}));
