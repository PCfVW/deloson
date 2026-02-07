import { memo, useCallback, useRef, useState } from 'react';
import type { NodeProps, Node } from '@xyflow/react';
import type { DropNodeData } from '../types';
import { useDelosonStore } from '../store';
import { validateLayerScanFile } from '../utils/validate';

function DropNode({ data }: NodeProps<Node<DropNodeData, 'drop'>>) {
  const loadFile = useDelosonStore((s) => s.loadFile);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith('.json')) {
        setError('Must be a .json file');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          if (!validateLayerScanFile(parsed)) {
            setError('Invalid layer_scan format');
            return;
          }
          loadFile(file.name, parsed);
          setError(null);
        } catch {
          setError('Failed to parse JSON');
        }
      };
      reader.readAsText(file);
    },
    [loadFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`rounded-lg border-2 border-dashed px-4 py-3 w-56 cursor-pointer transition-all duration-200 text-center ${
        isDragOver
          ? 'border-blue-400 bg-blue-50'
          : error
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
      }`}
    >
      <div className="text-lg text-gray-400">+</div>
      <div className="text-xs text-gray-500">{data.label}</div>
      {error && <div className="text-[10px] text-red-500 mt-1">{error}</div>}
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        onChange={handleFileInput}
        className="hidden"
      />
    </div>
  );
}

export default memo(DropNode);
