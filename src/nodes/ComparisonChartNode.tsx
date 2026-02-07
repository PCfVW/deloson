import { memo, useState, useCallback } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { ComparisonChartNodeData, ComparisonMetric } from '../types';

const METRIC_LABELS: Record<ComparisonMetric, string> = {
  cohenD: "Cohen's d",
  ratio: 'Ratio (Python / Rust)',
  negLogP: '-log\u2081\u2080(p)',
};

/** Merge all series into a single array indexed by relative depth (sampled at 100 points) */
function mergeSeriesData(
  series: ComparisonChartNodeData['series'],
  depthRange: [number, number],
) {
  const [lo, hi] = depthRange;
  const N = 100;
  const step = (hi - lo) / N;
  const merged: Record<string, number | string>[] = [];

  for (let i = 0; i <= N; i++) {
    const depth = lo + i * step;
    const row: Record<string, number | string> = {
      depth: Math.round(depth * 1000) / 10, // percentage with one decimal
    };

    for (const s of series) {
      // Linear interpolation from series points
      const pts = s.points;
      if (pts.length === 0) continue;

      // Find surrounding points
      let val: number | null = null;
      if (depth <= pts[0].relativeDepth) {
        val = pts[0].value;
      } else if (depth >= pts[pts.length - 1].relativeDepth) {
        val = pts[pts.length - 1].value;
      } else {
        for (let j = 0; j < pts.length - 1; j++) {
          if (depth >= pts[j].relativeDepth && depth <= pts[j + 1].relativeDepth) {
            const t = (depth - pts[j].relativeDepth) / (pts[j + 1].relativeDepth - pts[j].relativeDepth);
            val = pts[j].value + t * (pts[j + 1].value - pts[j].value);
            break;
          }
        }
      }
      if (val !== null) {
        row[s.fileKey] = Math.round(val * 1000) / 1000;
      }
    }

    merged.push(row);
  }

  return merged;
}

function ComparisonChartNode({ data }: NodeProps<Node<ComparisonChartNodeData, 'comparisonChart'>>) {
  const { series, metric, depthRange } = data;
  const [hoverDepth, setHoverDepth] = useState<number | null>(null);

  const mergedData = mergeSeriesData(series, depthRange);

  const handleMouseMove = useCallback((state: { activeLabel?: string | number }) => {
    if (state?.activeLabel !== undefined) {
      setHoverDepth(Number(state.activeLabel));
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoverDepth(null);
  }, []);

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-white shadow-lg" style={{ width: 520, minHeight: 400 }}>
      <Handle type="target" position={Position.Left} className="!bg-gray-400" />

      {/* Header */}
      <div className="px-4 py-2.5 border-b border-gray-100">
        <div className="text-sm font-bold text-gray-800">Architecture Comparator</div>
        <div className="text-[10px] text-gray-400">{METRIC_LABELS[metric]} across relative depth</div>
      </div>

      {/* Chart */}
      <div className="px-3 pt-3 pb-2 nopan nodrag" style={{ height: 320 }}>
        {series.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-gray-400">
            Select at least one model
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={mergedData}
              margin={{ top: 10, right: 15, bottom: 5, left: 10 }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="depth"
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
                label={{ value: 'Relative Depth (%)', position: 'insideBottom', offset: -2, fontSize: 10, fill: '#9ca3af' }}
              />
              <YAxis
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
                label={{ value: METRIC_LABELS[metric], angle: -90, position: 'insideLeft', offset: 5, fontSize: 10, fill: '#9ca3af' }}
              />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
                labelFormatter={(label) => `Depth: ${label}%`}
                formatter={(value, name) => {
                  const s = series.find((s) => s.fileKey === name);
                  return [typeof value === 'number' ? value.toFixed(3) : String(value ?? ''), s?.shortName ?? String(name)];
                }}
              />

              {/* Vertical scrubber line */}
              {hoverDepth !== null && (
                <ReferenceLine x={hoverDepth} stroke="#94a3b8" strokeDasharray="3 3" />
              )}

              {/* Significance threshold for -log10(p) */}
              {metric === 'negLogP' && (
                <ReferenceLine
                  y={-Math.log10(0.05)}
                  stroke="#e5e7eb"
                  strokeDasharray="5 3"
                  label={{ value: 'p=0.05', position: 'right', fontSize: 9, fill: '#9ca3af' }}
                />
              )}

              {/* One line per model */}
              {series.map((s) => (
                <Line
                  key={s.fileKey}
                  type="monotone"
                  dataKey={s.fileKey}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend */}
      <div className="px-4 pb-3 flex flex-wrap gap-3">
        {series.map((s) => (
          <div key={s.fileKey} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded" style={{ backgroundColor: s.color }} />
            <span className="text-[10px] text-gray-600">{s.shortName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(ComparisonChartNode);
