import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { ModelsControlNodeData } from '../types';
import { useDelosonStore } from '../store';

function ModelsControlNode({ data }: NodeProps<Node<ModelsControlNodeData, 'modelsControl'>>) {
  const toggleComparisonModel = useDelosonStore((s) => s.toggleComparisonModel);

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-white shadow-lg" style={{ width: 220 }}>
      <Handle type="source" position={Position.Right} className="!bg-gray-400" />

      <div className="px-4 py-2.5 border-b border-gray-100">
        <div className="text-xs text-gray-400 uppercase tracking-wider">Models</div>
      </div>

      <div className="px-4 py-3 space-y-2 nopan nodrag">
        {data.models.map((m) => (
          <label key={m.fileKey} className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={m.checked}
              onChange={() => toggleComparisonModel(m.fileKey)}
              className="w-3.5 h-3.5 rounded cursor-pointer accent-blue-500"
            />
            <div
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: m.color }}
            />
            <span className="text-sm text-gray-700 group-hover:text-gray-900 truncate">
              {m.shortName}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default memo(ModelsControlNode);
