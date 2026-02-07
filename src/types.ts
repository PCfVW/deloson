import type { Node } from '@xyflow/react';

// === JSON Data Types (matching plip-rs universal_v2.0 schema) ===

export interface PositionConversionStats {
  total_samples: number;
  successful_conversions: number;
  failed_conversions: number;
  fuzzy_matches: number;
}

export interface LayerResult {
  layer: number;
  python_mean: number;
  python_std: number;
  python_n: number;
  rust_mean: number;
  rust_std: number;
  rust_n: number;
  ratio: number;
  t_statistic: number;
  df: number;
  p_value: number;
}

export interface LayerScanFile {
  model: string;
  corpus_format: string;
  n_layers: number;
  scanned_layers: number[];
  best_layer: number;
  best_p_value: number;
  position_conversion_stats: PositionConversionStats;
  results: LayerResult[];
}

// === React Flow Node Data Types ===

export type CorpusNodeData = {
  corpusFormat: string;
  pythonN: number;
  rustN: number;
  [key: string]: unknown;
};

export type ModelNodeData = {
  model: string;
  shortName: string;
  nLayers: number;
  bestLayer: number;
  bestPValue: number;
  pValues: number[];
  isSelected: boolean;
  fileKey: string;
  [key: string]: unknown;
};

export type LayerNodeData = {
  layer: number;
  pythonMean: number;
  pythonStd: number;
  rustMean: number;
  rustStd: number;
  pValue: number;
  ratio: number;
  isBestLayer: boolean;
  isSelected: boolean;
  [key: string]: unknown;
};

export type LayerJourneyNodeData = {
  results: LayerResult[];
  bestLayer: number;
  currentIndex: number;
  model: string;
  [key: string]: unknown;
};

export type FindingNodeData = {
  model: string;
  bestLayer: number;
  bestPValue: number;
  bestRatio: number;
  bestTStat: number;
  [key: string]: unknown;
};

export type DropNodeData = {
  label: string;
  [key: string]: unknown;
};

// === Architecture Comparator Node Data Types ===

export type ComparisonMetric = 'cohenD' | 'ratio' | 'negLogP';

export type ModelsControlNodeData = {
  models: { fileKey: string; shortName: string; color: string; checked: boolean }[];
  [key: string]: unknown;
};

export type MetricControlNodeData = {
  selected: ComparisonMetric;
  [key: string]: unknown;
};

export type DepthRangeNodeData = {
  range: [number, number]; // 0–1
  [key: string]: unknown;
};

export type ComparisonChartNodeData = {
  series: {
    fileKey: string;
    shortName: string;
    color: string;
    points: { relativeDepth: number; value: number; layer: number }[];
    bestRelativeDepth: number;
  }[];
  metric: ComparisonMetric;
  depthRange: [number, number];
  [key: string]: unknown;
};

// === React Flow Type-Safe Node Aliases ===

export type CorpusNode = Node<CorpusNodeData, 'corpus'>;
export type ModelFlowNode = Node<ModelNodeData, 'model'>;
export type LayerFlowNode = Node<LayerNodeData, 'layer'>;
export type FindingFlowNode = Node<FindingNodeData, 'finding'>;
export type DropFlowNode = Node<DropNodeData, 'drop'>;
export type LayerJourneyFlowNode = Node<LayerJourneyNodeData, 'layerJourney'>;

export type ModelsControlFlowNode = Node<ModelsControlNodeData, 'modelsControl'>;
export type MetricControlFlowNode = Node<MetricControlNodeData, 'metricControl'>;
export type DepthRangeFlowNode = Node<DepthRangeNodeData, 'depthRange'>;
export type ComparisonChartFlowNode = Node<ComparisonChartNodeData, 'comparisonChart'>;

export type AppNode =
  | CorpusNode | ModelFlowNode | LayerFlowNode | FindingFlowNode | DropFlowNode | LayerJourneyFlowNode
  | ModelsControlFlowNode | MetricControlFlowNode | DepthRangeFlowNode | ComparisonChartFlowNode;
