import { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { LineChart, Line, ReferenceLine, ResponsiveContainer } from 'recharts';
import type { ModelNodeData } from '../types';
import { useDelosonStore } from '../store';
import { formatPValue } from '../utils/colors';

function ModelNode({ data }: NodeProps<Node<ModelNodeData, 'model'>>) {
  const selectModel = useDelosonStore((s) => s.selectModel);

  const handleClick = useCallback(() => {
    selectModel(data.fileKey);
  }, [selectModel, data.fileKey]);

  // Sparkline data: -log10(p) so higher = more significant
  const sparkData = data.pValues.map((p, i) => ({
    i,
    logP: -Math.log10(Math.max(p, 1e-20)),
  }));

  return (
    <div
      onClick={handleClick}
      className={`rounded-lg border-2 bg-white px-3 py-2 shadow-sm w-56 cursor-pointer transition-all duration-200 ${
        data.isSelected
          ? 'border-blue-500 shadow-md ring-2 ring-blue-200'
          : 'border-gray-200 hover:border-gray-400'
      }`}
    >
      <div
        className="text-xs font-bold text-gray-800 truncate"
        title={data.model}
      >
        {data.shortName}
      </div>
      <div className="text-[10px] text-gray-500 mt-0.5">
        {data.nLayers} layers &middot; best: L{data.bestLayer}
      </div>
      <div className="text-[10px] text-gray-500">
        p = {formatPValue(data.bestPValue)}
      </div>

      {/* P-value sparkline */}
      <div className="mt-1 h-8">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparkData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
            <Line
              type="monotone"
              dataKey="logP"
              stroke={data.isSelected ? '#3b82f6' : '#9ca3af'}
              strokeWidth={1.5}
              dot={false}
            />
            <ReferenceLine
              y={-Math.log10(0.05)}
              stroke="#ef4444"
              strokeDasharray="2 2"
              strokeWidth={0.5}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <Handle type="target" position={Position.Left} className="!bg-gray-400 !w-2 !h-2" />
      <Handle type="source" position={Position.Right} className="!bg-blue-400 !w-2 !h-2" />
    </div>
  );
}

export default memo(ModelNode);
