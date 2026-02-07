import { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { DepthRangeNodeData } from '../types';
import { useDelosonStore } from '../store';

function DepthRangeNode({ data }: NodeProps<Node<DepthRangeNodeData, 'depthRange'>>) {
  const setComparisonDepthRange = useDelosonStore((s) => s.setComparisonDepthRange);
  const [lo, hi] = data.range;

  const handleLoChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = parseFloat(e.target.value);
      setComparisonDepthRange([Math.min(v, hi - 0.05), hi]);
    },
    [hi, setComparisonDepthRange],
  );

  const handleHiChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = parseFloat(e.target.value);
      setComparisonDepthRange([lo, Math.max(v, lo + 0.05)]);
    },
    [lo, setComparisonDepthRange],
  );

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-white shadow-lg" style={{ width: 220 }}>
      <Handle type="source" position={Position.Right} className="!bg-gray-400" />

      <div className="px-4 py-2.5 border-b border-gray-100">
        <div className="text-xs text-gray-400 uppercase tracking-wider">Depth Range</div>
      </div>

      <div className="px-4 py-3 nopan nodrag">
        <div className="flex justify-between text-[10px] text-gray-500 mb-1">
          <span>{Math.round(lo * 100)}%</span>
          <span>{Math.round(hi * 100)}%</span>
        </div>

        {/* Stacked range sliders with overlapping thumb technique */}
        <div className="relative h-6">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={lo}
            onChange={handleLoChange}
            className="absolute inset-0 w-full h-1.5 mt-2 appearance-none cursor-pointer accent-blue-500 bg-gray-200 rounded-lg"
          />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={hi}
            onChange={handleHiChange}
            className="absolute inset-0 w-full h-1.5 mt-2 appearance-none cursor-pointer accent-blue-500 bg-transparent rounded-lg"
          />
        </div>

        <div className="flex justify-between text-[9px] text-gray-400 mt-1">
          <span>0%</span>
          <span>Relative Depth</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
}

export default memo(DepthRangeNode);
