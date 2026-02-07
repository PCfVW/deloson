import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { MetricControlNodeData, ComparisonMetric } from '../types';
import { useDelosonStore } from '../store';

const METRICS: { value: ComparisonMetric; label: string; description: string }[] = [
  { value: 'cohenD', label: "Cohen's d", description: 'Standardized effect size' },
  { value: 'ratio', label: 'Ratio', description: 'Python / Rust mean' },
  { value: 'negLogP', label: '-log\u2081\u2080(p)', description: 'Statistical significance' },
];

function MetricControlNode({ data }: NodeProps<Node<MetricControlNodeData, 'metricControl'>>) {
  const setComparisonMetric = useDelosonStore((s) => s.setComparisonMetric);

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-white shadow-lg" style={{ width: 220 }}>
      <Handle type="source" position={Position.Right} className="!bg-gray-400" />

      <div className="px-4 py-2.5 border-b border-gray-100">
        <div className="text-xs text-gray-400 uppercase tracking-wider">Metric</div>
      </div>

      <div className="px-4 py-3 space-y-2 nopan nodrag">
        {METRICS.map((m) => (
          <label key={m.value} className="flex items-start gap-2.5 cursor-pointer group">
            <input
              type="radio"
              name="comparison-metric"
              checked={data.selected === m.value}
              onChange={() => setComparisonMetric(m.value)}
              className="mt-0.5 w-3.5 h-3.5 cursor-pointer accent-blue-500"
            />
            <div>
              <div className="text-sm text-gray-700 group-hover:text-gray-900 font-medium">
                {m.label}
              </div>
              <div className="text-[10px] text-gray-400">{m.description}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

export default memo(MetricControlNode);
