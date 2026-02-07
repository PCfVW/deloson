import { memo, useState, useCallback, useEffect } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceLine,
  ResponsiveContainer,
  ReferenceDot,
} from 'recharts';
import type { LayerJourneyNodeData } from '../types';
import { pValueToColor, pValueToTextColor, formatPValue, formatMean, shortModelName } from '../utils/colors';

const BAR_AREA_H = 100; // pixels available for bar + error bar drawing

function LayerJourneyNode({ data }: NodeProps<Node<LayerJourneyNodeData, 'layerJourney'>>) {
  const { results, bestLayer, currentIndex: initialIndex, model } = data;
  const [index, setIndex] = useState(initialIndex);

  // Sync with external changes (model switch)
  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex]);

  const current = results[index];
  const isBest = current?.layer === bestLayer;

  // Scale so that the tallest bar + its upper error whisker fits exactly in BAR_AREA_H
  const maxExtent = Math.max(
    ...results.flatMap((r) => [r.python_mean + r.python_std, r.rust_mean + r.rust_std]),
  );

  // P-value trajectory data for sparkline
  const trajectoryData = results.map((r) => ({
    layer: r.layer,
    negLogP: -Math.log10(Math.max(r.p_value, 1e-20)),
  }));

  const handleSlider = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setIndex(parseInt(e.target.value));
  }, []);

  if (!current) return null;

  const scale = BAR_AREA_H / maxExtent;
  const pyBarH = current.python_mean * scale;
  const pyErrH = current.python_std * scale;
  const rsBarH = current.rust_mean * scale;
  const rsErrH = current.rust_std * scale;

  const bgColor = pValueToColor(current.p_value);
  const textColor = pValueToTextColor(current.p_value);

  const significanceStars =
    current.p_value < 1e-5 ? '***' : current.p_value < 1e-3 ? '**' : current.p_value < 0.05 ? '*' : 'n.s.';

  return (
    <div
      className={`rounded-xl border-2 bg-white shadow-lg transition-shadow duration-500 ${
        isBest ? 'animate-best-glow border-amber-400' : 'border-gray-200'
      }`}
      style={{ width: 420 }}
    >
      <Handle type="target" position={Position.Left} className="!bg-blue-500" />
      <Handle type="source" position={Position.Right} className="!bg-blue-500" />

      {/* Header with layer number + significance */}
      <div
        className="flex items-center justify-between px-4 py-2.5 rounded-t-xl transition-colors duration-300"
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">Layer {current.layer}</span>
          {isBest && <span className="text-xs opacity-80">BEST</span>}
        </div>
        <div className="text-right">
          <div className="text-xs opacity-80">{shortModelName(model)}</div>
          <div className="text-sm font-mono font-bold">{significanceStars}</div>
        </div>
      </div>

      {/* Main content: bars + stats */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex gap-6">
          {/* Animated bars drawn in SVG for precise control */}
          <svg width={90} height={BAR_AREA_H + 20} className="flex-shrink-0">
            {/* Python bar */}
            <rect
              x={4}
              y={BAR_AREA_H - pyBarH}
              width={32}
              height={Math.max(pyBarH, 1)}
              rx={3}
              fill="#f97316"
              className="transition-all duration-300 ease-out"
            />
            {/* Python error bar: centered on bar top, ±1 std */}
            <line
              x1={20} y1={BAR_AREA_H - pyBarH - pyErrH}
              x2={20} y2={BAR_AREA_H - pyBarH + pyErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />
            <line
              x1={14} y1={BAR_AREA_H - pyBarH - pyErrH}
              x2={26} y2={BAR_AREA_H - pyBarH - pyErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />
            <line
              x1={14} y1={BAR_AREA_H - pyBarH + pyErrH}
              x2={26} y2={BAR_AREA_H - pyBarH + pyErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />

            {/* Rust bar */}
            <rect
              x={54}
              y={BAR_AREA_H - rsBarH}
              width={32}
              height={Math.max(rsBarH, 1)}
              rx={3}
              fill="#14b8a6"
              className="transition-all duration-300 ease-out"
            />
            {/* Rust error bar */}
            <line
              x1={70} y1={BAR_AREA_H - rsBarH - rsErrH}
              x2={70} y2={BAR_AREA_H - rsBarH + rsErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />
            <line
              x1={64} y1={BAR_AREA_H - rsBarH - rsErrH}
              x2={76} y2={BAR_AREA_H - rsBarH - rsErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />
            <line
              x1={64} y1={BAR_AREA_H - rsBarH + rsErrH}
              x2={76} y2={BAR_AREA_H - rsBarH + rsErrH}
              stroke="#374151" strokeWidth={1.5}
              className="transition-all duration-300"
            />

            {/* Labels */}
            <text x={20} y={BAR_AREA_H + 14} textAnchor="middle" fontSize={10} fill="#6b7280">Python</text>
            <text x={70} y={BAR_AREA_H + 14} textAnchor="middle" fontSize={10} fill="#6b7280">Rust</text>
          </svg>

          {/* Stats panel */}
          <div className="flex-1 space-y-1.5 pt-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Python</span>
              <span className="font-mono text-gray-800">
                {formatMean(current.python_mean)} &plusmn; {formatMean(current.python_std)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Rust</span>
              <span className="font-mono text-gray-800">
                {formatMean(current.rust_mean)} &plusmn; {formatMean(current.rust_std)}
              </span>
            </div>
            <div className="border-t border-gray-100 pt-1" />
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Ratio</span>
              <span className="font-bold text-gray-800">{current.ratio.toFixed(2)}x</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">t-stat</span>
              <span className="font-mono text-gray-800">{current.t_statistic.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">p-value</span>
              <span className="font-mono font-bold text-gray-800">{formatPValue(current.p_value)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* P-value trajectory chart */}
      <div className="px-4 pb-1">
        <div className="text-[9px] text-gray-400 uppercase tracking-wider mb-0.5">
          Significance Across Layers
        </div>
        <div style={{ height: 70 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trajectoryData} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
              <XAxis dataKey="layer" tick={{ fontSize: 8 }} tickLine={false} axisLine={false} />
              <YAxis hide domain={['dataMin - 0.5', 'dataMax + 0.5']} />
              <ReferenceLine y={-Math.log10(0.05)} stroke="#e5e7eb" strokeDasharray="3 3" />
              <Line
                type="monotone"
                dataKey="negLogP"
                stroke="#3b82f6"
                strokeWidth={1.5}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              <ReferenceDot
                x={current.layer}
                y={-Math.log10(Math.max(current.p_value, 1e-20))}
                r={isBest ? 6 : 4}
                fill={isBest ? '#ef4444' : bgColor}
                stroke="#fff"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scrubber — nopan/nodrag prevent React Flow from capturing mouse events */}
      <div className="px-4 pb-3 nopan nodrag">
        <input
          type="range"
          min={0}
          max={results.length - 1}
          value={index}
          onChange={handleSlider}
          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-[9px] text-gray-400 mt-0.5">
          <span>L{results[0].layer}</span>
          <span className="text-gray-600 font-medium">
            {index + 1} / {results.length} layers
          </span>
          <span>L{results[results.length - 1].layer}</span>
        </div>
      </div>
    </div>
  );
}

export default memo(LayerJourneyNode);
