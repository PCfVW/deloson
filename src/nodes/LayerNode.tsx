import { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { LayerNodeData } from '../types';
import { useDelosonStore } from '../store';
import { pValueToColor, pValueToTextColor } from '../utils/colors';

function LayerNode({ data }: NodeProps<Node<LayerNodeData, 'layer'>>) {
  const selectLayer = useDelosonStore((s) => s.selectLayer);
  const currentSelection = useDelosonStore((s) => s.selectedLayer);

  const handleClick = useCallback(() => {
    // Toggle: clicking the same layer deselects it
    selectLayer(currentSelection === data.layer ? null : data.layer);
  }, [selectLayer, currentSelection, data.layer]);

  const bgColor = pValueToColor(data.pValue);
  const textColor = pValueToTextColor(data.pValue);

  // Bar heights: scale relative to max of the two means, capped at 36px
  const maxMean = Math.max(data.pythonMean, data.rustMean, 0.001);
  const pyHeight = Math.round((data.pythonMean / maxMean) * 36);
  const rsHeight = Math.round((data.rustMean / maxMean) * 36);

  return (
    <div
      onClick={handleClick}
      className={`rounded-md cursor-pointer transition-all duration-200 w-[90px] h-[76px] flex flex-col items-center justify-between py-1.5 px-2 ${
        data.isSelected ? 'ring-2 ring-blue-500 shadow-lg scale-105' : ''
      } ${data.isBestLayer ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`}
      style={{ backgroundColor: bgColor }}
      title={`Layer ${data.layer}\np = ${data.pValue.toExponential(2)}\nRatio: ${data.ratio.toFixed(2)}x`}
    >
      {/* Layer number */}
      <div className="text-xs font-bold" style={{ color: textColor }}>
        L{data.layer}
      </div>

      {/* Mini bars: Python (orange) and Rust (teal) */}
      <div className="flex items-end gap-1 h-[40px]">
        <div
          className="w-3 rounded-t-sm bg-orange-500"
          style={{ height: `${pyHeight}px` }}
        />
        <div
          className="w-3 rounded-t-sm bg-teal-500"
          style={{ height: `${rsHeight}px` }}
        />
      </div>

      {/* p-value tier label */}
      <div className="text-[8px] font-medium" style={{ color: textColor }}>
        {data.pValue < 1e-5 ? '***' : data.pValue < 1e-3 ? '**' : data.pValue < 0.05 ? '*' : 'n.s.'}
      </div>

      <Handle type="target" position={Position.Left} className="!bg-gray-400 !w-1.5 !h-1.5" />
      <Handle type="source" position={Position.Right} className="!bg-gray-400 !w-1.5 !h-1.5" />
    </div>
  );
}

export default memo(LayerNode);
