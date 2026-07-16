import { TrendingUp, TrendingDown, DollarSign, Zap, BarChart3 } from 'lucide-react';
import { AssetWithPrice } from '../types';
import { formatUSD, formatPct } from '../utils/coingecko';

interface DashboardProps {
  assetsWithPrices: AssetWithPrice[];
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPct: number;
  totalMonthlyStaking: number;
  loading: boolean;
}

interface StatCardProps {
  title: string;
  value: string;
  sub?: string;
  positive?: boolean | null;
  icon: React.ReactNode;
  gradient: string;
}

function StatCard({ title, value, sub, positive, icon, gradient }: StatCardProps) {
  return (
    <div className="card flex flex-col gap-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <span className="text-white/40 text-sm font-medium">{title}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${gradient}`}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        {sub && (
          <p className={`text-sm mt-1 font-medium ${
            positive === true ? 'text-accent-green' :
            positive === false ? 'text-accent-red' :
            'text-white/40'
          }`}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({
  assetsWithPrices,
  totalValue,
  totalProfitLoss,
  totalProfitLossPct,
  totalMonthlyStaking,
  loading,
}: DashboardProps) {
  const isPositive = totalProfitLoss >= 0;

  // Top performers
  const sorted = [...assetsWithPrices].sort((a, b) => b.profitLossPct - a.profitLossPct);
  const topGainers = sorted.filter((a) => a.profitLossPct > 0).slice(0, 3);
  const topLosers = sorted.filter((a) => a.profitLossPct < 0).reverse().slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Portfolio Value"
          value={loading && totalValue === 0 ? '—' : formatUSD(totalValue)}
          icon={<DollarSign size={18} className="text-accent-blue" />}
          gradient="bg-accent-blue/10"
        />
        <StatCard
          title="Total Profit / Loss"
          value={loading && totalProfitLoss === 0 ? '—' : formatUSD(totalProfitLoss)}
          sub={assetsWithPrices.length > 0 ? formatPct(totalProfitLossPct) : undefined}
          positive={isPositive}
          icon={
            isPositive
              ? <TrendingUp size={18} className="text-accent-green" />
              : <TrendingDown size={18} className="text-accent-red" />
          }
          gradient={isPositive ? 'bg-accent-green/10' : 'bg-accent-red/10'}
        />
        <StatCard
          title="Monthly Staking Rewards"
          value={formatUSD(totalMonthlyStaking)}
          sub={totalMonthlyStaking > 0 ? `${formatUSD(totalMonthlyStaking * 12)} / year` : 'Add APR to assets'}
          positive={totalMonthlyStaking > 0 ? true : null}
          icon={<Zap size={18} className="text-accent-gold" />}
          gradient="bg-accent-gold/10"
        />
      </div>

      {/* Allocation & Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Allocation */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-white/40" />
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Allocation</h3>
          </div>
          {assetsWithPrices.length === 0 ? (
            <p className="text-white/30 text-sm py-4 text-center">No assets yet</p>
          ) : (
            <div className="space-y-3">
              {assetsWithPrices
                .sort((a, b) => b.currentValue - a.currentValue)
                .map((asset) => {
                  const pct = totalValue > 0 ? (asset.currentValue / totalValue) * 100 : 0;
                  return (
                    <div key={asset.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-white">{asset.symbol}</span>
                        <span className="text-white/50">{pct.toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-accent-blue to-accent-purple rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Top performers */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-white/40" />
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Performance</h3>
          </div>
          {assetsWithPrices.length === 0 ? (
            <p className="text-white/30 text-sm py-4 text-center">No assets yet</p>
          ) : (
            <div className="space-y-2">
              {topGainers.map((a) => (
                <div key={a.id} className="flex items-center justify-between bg-accent-green/5 rounded-xl px-3 py-2">
                  <span className="font-medium text-white text-sm">{a.symbol}</span>
                  <span className="badge-green">{formatPct(a.profitLossPct)}</span>
                </div>
              ))}
              {topLosers.map((a) => (
                <div key={a.id} className="flex items-center justify-between bg-accent-red/5 rounded-xl px-3 py-2">
                  <span className="font-medium text-white text-sm">{a.symbol}</span>
                  <span className="badge-red">{formatPct(a.profitLossPct)}</span>
                </div>
              ))}
              {topGainers.length === 0 && topLosers.length === 0 && (
                <p className="text-white/30 text-sm py-2 text-center">No P&L data yet — prices loading</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
