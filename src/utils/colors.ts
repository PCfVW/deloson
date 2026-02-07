export function pValueToColor(p: number): string {
  if (p < 1e-5) return '#1e40af';
  if (p < 1e-3) return '#3b82f6';
  if (p < 0.01) return '#93c5fd';
  if (p < 0.05) return '#bfdbfe';
  return '#e5e7eb';
}

export function pValueToTextColor(p: number): string {
  if (p < 1e-3) return '#ffffff';
  return '#1f2937';
}

export function formatPValue(p: number): string {
  if (p < 1e-4) return p.toExponential(2);
  return p.toFixed(4);
}

export function formatMean(m: number): string {
  return m.toFixed(4);
}

export function shortModelName(model: string): string {
  const parts = model.split('/');
  return parts[parts.length - 1];
}

// === Comparison metrics ===

import type { LayerResult } from '../types';

/** Cohen's d effect size: standardized mean difference */
export function cohensD(r: LayerResult): number {
  const pooledStd = Math.sqrt((r.python_std ** 2 + r.rust_std ** 2) / 2);
  if (pooledStd === 0) return 0;
  return (r.python_mean - r.rust_mean) / pooledStd;
}

/** Simple ratio (python / rust), clamped to avoid Infinity */
export function ratio(r: LayerResult): number {
  if (r.rust_mean === 0) return 0;
  return r.python_mean / r.rust_mean;
}

/** -log10(p), clamped to avoid -log10(0) */
export function negLogP(r: LayerResult): number {
  return -Math.log10(Math.max(r.p_value, 1e-20));
}

/** Model colors for the Architecture Comparator */
export const MODEL_COLORS: Record<string, string> = {
  'layer_scan_universal_starcoder2.json': '#3b82f6',  // blue
  'layer_scan_universal_qwen3b.json': '#f59e0b',      // amber
  'layer_scan_universal_qwen7b.json': '#10b981',      // emerald
  'layer_scan_universal_codegemma.json': '#f43f5e',    // rose
  'layer_scan_universal_codellama.json': '#8b5cf6',    // violet
  'layer_scan_universal_phi3.json': '#06b6d4',         // cyan
};

/** Fallback colors for user-dropped files */
const EXTRA_COLORS = ['#8b5cf6', '#06b6d4', '#84cc16', '#ec4899'];
let extraColorIdx = 0;

export function modelColor(fileKey: string): string {
  if (MODEL_COLORS[fileKey]) return MODEL_COLORS[fileKey];
  const color = EXTRA_COLORS[extraColorIdx % EXTRA_COLORS.length];
  extraColorIdx++;
  MODEL_COLORS[fileKey] = color;
  return color;
}
