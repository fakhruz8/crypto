import { Zap, TrendingUp } from 'lucide-react';
import { AssetWithPrice } from '../types';
import { formatUSD } from '../utils/coingecko';

interface StakingCalculatorProps {
  assetsWithPrices: AssetWithPrice[];
}

export default function StakingCalculator({ assetsWithPrices }: StakingCalculatorProps) {
  const stakingAssets = assetsWithPrices.filter((a) => (a.apr ?? 0) > 0);

  const totalDaily = stakingAssets.reduce((s, a) => s + a.dailyReward, 0);
  const totalMonthly = stakingAssets.reduce((s, a) => s + a.monthlyReward, 0);
  const totalYearly = stakingAssets.reduce((s, a) => s + a.yearlyReward, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-lg font-bold text-white">Staking Rewards</h2>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Daily Rewards', value: totalDaily },
          { label: 'Monthly Rewards', value: totalMonthly },
          { label: 'Yearly Rewards', value: totalYearly },
        ].map(({ label, value }) => (
          <div key={label} className="card flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-accent-gold" />
              <span className="text-white/40 text-sm">{label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{formatUSD(value)}</p>
          </div>
        ))}
      </div>

      {/* Per-asset breakdown */}
      {stakingAssets.length === 0 ? (
        <div className="card flex flex-col items-center py-14 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-dark-700 flex items-center justify-center">
            <Zap size={24} className="text-white/20" />
          </div>
          <div className="text-center">
            <p className="text-white/60 font-medium">No staking assets</p>
            <p className="text-white/30 text-sm mt-1">
              Add an APR % to any asset in your portfolio to see rewards here.
            </p>
          </div>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Asset', 'Value', 'APR', 'Daily', 'Monthly', 'Yearly'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-white/30 uppercase tracking-wider px-5 py-3.5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stakingAssets.map((asset, i) => (
                  <tr
                    key={asset.id}
                    className={`border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-accent-gold/10 flex items-center justify-center">
                          <Zap size={12} className="text-accent-gold" />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">{asset.symbol}</p>
                          <p className="text-xs text-white/30">{asset.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-white text-sm font-mono">
                      {asset.currentPrice > 0 ? formatUSD(asset.currentValue) : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-accent-gold/10 text-accent-gold text-xs font-semibold px-2 py-0.5 rounded-lg">
                        {asset.apr}%
                      </span>
                    </td>
                    <td className="px-5 py-4 text-accent-green text-sm font-semibold">
                      {formatUSD(asset.dailyReward)}
                    </td>
                    <td className="px-5 py-4 text-accent-green text-sm font-semibold">
                      {formatUSD(asset.monthlyReward)}
                    </td>
                    <td className="px-5 py-4 text-accent-green text-sm font-semibold">
                      {formatUSD(asset.yearlyReward)}
                    </td>
                  </tr>
                ))}
                {/* Totals row */}
                <tr className="bg-dark-700/40 border-t border-white/10">
                  <td className="px-5 py-3" colSpan={3}>
                    <div className="flex items-center gap-1.5 text-white/60 text-xs font-semibold uppercase tracking-wider">
                      <TrendingUp size={12} />
                      Total
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white font-bold text-sm">{formatUSD(totalDaily)}</td>
                  <td className="px-5 py-3 text-white font-bold text-sm">{formatUSD(totalMonthly)}</td>
                  <td className="px-5 py-3 text-white font-bold text-sm">{formatUSD(totalYearly)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
