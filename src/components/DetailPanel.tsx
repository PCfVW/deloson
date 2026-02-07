import { useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ErrorBar,
  ResponsiveContainer,
  Cell,
  Tooltip,
} from 'recharts';
import { useDelosonStore } from '../store';
import { formatPValue, formatMean, pValueToColor, shortModelName } from '../utils/colors';

export default function DetailPanel() {
  const detailResult = useDelosonStore((s) => s.detailResult);
  const selectedModelName = useDelosonStore((s) => s.selectedModelName);
  const selectLayer = useDelosonStore((s) => s.selectLayer);

  const handleClose = useCallback(() => {
    selectLayer(null);
  }, [selectLayer]);

  if (!detailResult) return null;

  const barData = [
    {
      name: 'Python',
      mean: detailResult.python_mean,
      std: detailResult.python_std,
      fill: '#f97316',
    },
    {
      name: 'Rust',
      mean: detailResult.rust_mean,
      std: detailResult.rust_std,
      fill: '#14b8a6',
    },
  ];

  const significanceLabel =
    detailResult.p_value < 1e-5
      ? 'Highly Significant (***)'
      : detailResult.p_value < 1e-3
        ? 'Very Significant (**)'
        : detailResult.p_value < 0.05
          ? 'Significant (*)'
          : 'Not Significant (n.s.)';

  return (
    <div className="absolute top-4 right-4 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div>
          <div className="text-sm font-bold text-gray-800">Layer {detailResult.layer}</div>
          <div className="text-[10px] text-gray-500">
            {selectedModelName ? shortModelName(selectedModelName) : ''}
          </div>
        </div>
        <button
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none p-1"
          aria-label="Close detail panel"
        >
          &times;
        </button>
      </div>

      {/* Bar chart */}
      <div className="px-4 pt-3 pb-1">
        <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
          Mean Attention Weight
        </div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 10, bottom: 5, left: 10 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} width={45} />
              <Tooltip
                formatter={(value) => typeof value === 'number' ? value.toFixed(4) : String(value ?? '')}
                labelStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="mean" barSize={40} radius={[4, 4, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
                <ErrorBar dataKey="std" width={6} strokeWidth={1.5} stroke="#374151" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Statistics table */}
      <div className="px-4 pb-3 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Python mean</span>
          <span className="font-mono text-gray-800">
            {formatMean(detailResult.python_mean)} &plusmn; {formatMean(detailResult.python_std)}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Rust mean</span>
          <span className="font-mono text-gray-800">
            {formatMean(detailResult.rust_mean)} &plusmn; {formatMean(detailResult.rust_std)}
          </span>
        </div>
        <div className="border-t border-gray-100 pt-1.5" />
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Ratio</span>
          <span className="font-bold text-gray-800">{detailResult.ratio.toFixed(2)}x</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">t-statistic</span>
          <span className="font-mono text-gray-800">{detailResult.t_statistic.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">df</span>
          <span className="font-mono text-gray-800">{detailResult.df.toFixed(1)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">p-value</span>
          <span className="font-mono font-bold text-gray-800">
            {formatPValue(detailResult.p_value)}
          </span>
        </div>

        {/* Significance badge */}
        <div
          className="mt-2 rounded-full px-3 py-1 text-[10px] font-bold text-center text-white"
          style={{ backgroundColor: pValueToColor(detailResult.p_value) }}
        >
          {significanceLabel}
        </div>
      </div>
    </div>
  );
}
