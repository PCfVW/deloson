import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { FindingNodeData } from '../types';
import { formatPValue, pValueToColor, shortModelName } from '../utils/colors';

function FindingNode({ data }: NodeProps<Node<FindingNodeData, 'finding'>>) {
  const bgColor = pValueToColor(data.bestPValue);

  return (
    <div className="rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm w-52">
      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Finding</div>
      <div className="text-xs text-gray-600 mt-1 truncate" title={data.model}>
        {shortModelName(data.model)}
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Best layer</span>
          <span className="font-bold text-gray-800">L{data.bestLayer}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Ratio</span>
          <span className="font-bold text-gray-800">{data.bestRatio.toFixed(2)}x</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">p-value</span>
          <span className="font-bold text-gray-800">{formatPValue(data.bestPValue)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">t-stat</span>
          <span className="font-bold text-gray-800">{data.bestTStat.toFixed(2)}</span>
        </div>
      </div>

      {/* Significance badge */}
      <div
        className="mt-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-center text-white"
        style={{ backgroundColor: bgColor }}
      >
        {data.bestPValue < 1e-5 ? 'Highly Significant' : data.bestPValue < 0.01 ? 'Significant' : 'Marginal'}
      </div>

      <Handle type="target" position={Position.Left} className="!bg-blue-400 !w-2 !h-2" />
    </div>
  );
}

export default memo(FindingNode);
