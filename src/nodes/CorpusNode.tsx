import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import type { CorpusNodeData } from '../types';

function CorpusNode({ data }: NodeProps<Node<CorpusNodeData, 'corpus'>>) {
  return (
    <div className="rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm w-48">
      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Corpus</div>
      <div className="text-sm font-bold text-gray-800 mt-1">{data.corpusFormat}</div>
      <div className="text-xs text-gray-500 mt-1">
        {data.pythonN} Python + {data.rustN} Rust samples
      </div>
      <Handle type="source" position={Position.Right} className="!bg-gray-400 !w-2 !h-2" />
    </div>
  );
}

export default memo(CorpusNode);
