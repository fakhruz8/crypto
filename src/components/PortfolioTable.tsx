import { useState } from 'react';
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { AssetWithPrice, Asset } from '../types';
import { formatUSD, formatPct } from '../utils/coingecko';
import AddAssetModal from './AddAssetModal';

interface PortfolioTableProps {
  assetsWithPrices: AssetWithPrice[];
  onAdd: (asset: Asset) => void;
  onEdit: (id: string, updates: Partial<Asset>) => void;
  onRemove: (id: string) => void;
  loading: boolean;
}

export default function PortfolioTable({
  assetsWithPrices,
  onAdd,
  onEdit,
  onRemove,
  loading,
}: PortfolioTableProps) {
  const [showModal, setShowModal] = useState(false);
  const [editAsset, setEditAsset] = useState<AssetWithPrice | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function handleEdit(asset: AssetWithPrice) {
    setEditAsset(asset);
    setShowModal(true);
  }

  function handleDelete(id: string) {
    if (confirmDelete === id) {
      onRemove(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">My Portfolio</h2>
        <button
          onClick={() => { setEditAsset(null); setShowModal(true); }}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          Add Asset
        </button>
      </div>

      {assetsWithPrices.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-dark-700 flex items-center justify-center">
            <TrendingUp size={24} className="text-white/20" />
          </div>
          <div className="text-center">
            <p className="text-white/60 font-medium">No assets yet</p>
            <p className="text-white/30 text-sm mt-1">Add your first crypto asset to get started</p>
          </div>
          <button
            onClick={() => { setEditAsset(null); setShowModal(true); }}
            className="btn-primary flex items-center gap-2 text-sm mt-2"
          >
            <Plus size={16} />
            Add Asset
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Coin', 'Amount', 'Buy Price', 'Current Price', 'Current Value', 'P&L', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-white/30 uppercase tracking-wider px-5 py-3.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {assetsWithPrices.map((asset, i) => {
                    const isPositive = asset.profitLoss >= 0;
                    return (
                      <tr
                        key={asset.id}
                        className={`border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}
                      >
                        <td className="px-5 py-4">
                          <div>
                            <p className="font-semibold text-white">{asset.symbol}</p>
                            <p className="text-xs text-white/40">{asset.name}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-white/80 font-mono text-sm">
                          {asset.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })}
                        </td>
                        <td className="px-5 py-4 text-white/60 text-sm font-mono">
                          {formatUSD(asset.buyPrice)}
                        </td>
                        <td className="px-5 py-4 text-white font-mono text-sm">
                          {loading && asset.currentPrice === 0 ? (
                            <span className="text-white/30">Loading…</span>
                          ) : asset.currentPrice === 0 ? (
                            <span className="text-white/30 flex items-center gap-1">
                              <AlertCircle size={12} /> N/A
                            </span>
                          ) : (
                            formatUSD(asset.currentPrice)
                          )}
                        </td>
                        <td className="px-5 py-4 font-semibold text-white text-sm">
                          {asset.currentPrice === 0 ? '—' : formatUSD(asset.currentValue)}
                        </td>
                        <td className="px-5 py-4">
                          {asset.currentPrice === 0 ? (
                            <span className="text-white/30">—</span>
                          ) : (
                            <div>
                              <p className={`font-semibold text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                                {isPositive ? '+' : ''}{formatUSD(asset.profitLoss)}
                              </p>
                              <p className={`text-xs flex items-center gap-0.5 ${isPositive ? 'text-accent-green/70' : 'text-accent-red/70'}`}>
                                {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                                {formatPct(asset.profitLossPct)}
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleEdit(asset)}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-white transition-colors"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(asset.id)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                confirmDelete === asset.id
                                  ? 'bg-accent-red/20 text-accent-red'
                                  : 'hover:bg-white/10 text-white/30 hover:text-accent-red'
                              }`}
                              title={confirmDelete === asset.id ? 'Click again to confirm' : 'Delete'}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {assetsWithPrices.map((asset) => {
              const isPositive = asset.profitLoss >= 0;
              return (
                <div key={asset.id} className="card space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-white">{asset.symbol}</p>
                      <p className="text-xs text-white/40">{asset.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{asset.currentPrice > 0 ? formatUSD(asset.currentValue) : '—'}</p>
                      {asset.currentPrice > 0 && (
                        <p className={`text-xs font-medium ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                          {formatPct(asset.profitLossPct)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-white/30 text-xs">Amount</p>
                      <p className="text-white font-mono">{asset.amount}</p>
                    </div>
                    <div>
                      <p className="text-white/30 text-xs">Buy Price</p>
                      <p className="text-white font-mono">{formatUSD(asset.buyPrice)}</p>
                    </div>
                    <div>
                      <p className="text-white/30 text-xs">Now</p>
                      <p className="text-white font-mono">{asset.currentPrice > 0 ? formatUSD(asset.currentPrice) : '—'}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => handleEdit(asset)} className="btn-ghost flex-1 text-xs flex items-center justify-center gap-1.5 py-1.5">
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(asset.id)}
                      className={`flex-1 text-xs flex items-center justify-center gap-1.5 py-1.5 rounded-xl font-medium transition-all ${
                        confirmDelete === asset.id
                          ? 'bg-accent-red/20 text-accent-red'
                          : 'bg-white/5 text-white/50 hover:text-accent-red'
                      }`}
                    >
                      <Trash2 size={12} /> {confirmDelete === asset.id ? 'Confirm?' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showModal && (
        <AddAssetModal
          onAdd={onAdd}
          onClose={() => { setShowModal(false); setEditAsset(null); }}
          editAsset={editAsset}
          onEdit={onEdit}
        />
      )}
    </div>
  );
}
