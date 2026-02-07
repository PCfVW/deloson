import type { LayerScanFile } from '../types';

export function validateLayerScanFile(data: unknown): data is LayerScanFile {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;

  if (typeof obj.model !== 'string') return false;
  if (typeof obj.corpus_format !== 'string') return false;
  if (typeof obj.n_layers !== 'number') return false;
  if (typeof obj.best_layer !== 'number') return false;
  if (typeof obj.best_p_value !== 'number') return false;

  if (!Array.isArray(obj.scanned_layers)) return false;
  if (!obj.scanned_layers.every((l: unknown) => typeof l === 'number')) return false;

  if (!Array.isArray(obj.results)) return false;
  if (obj.results.length === 0) return false;

  const requiredKeys = [
    'layer', 'python_mean', 'python_std', 'python_n',
    'rust_mean', 'rust_std', 'rust_n',
    'ratio', 't_statistic', 'df', 'p_value',
  ] as const;

  for (const result of obj.results) {
    if (typeof result !== 'object' || result === null) return false;
    const r = result as Record<string, unknown>;
    for (const key of requiredKeys) {
      if (typeof r[key] !== 'number') return false;
    }
  }

  return true;
}
