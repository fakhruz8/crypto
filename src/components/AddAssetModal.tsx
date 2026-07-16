import { useState, useEffect, useRef } from 'react';
import { X, Search, Loader2, CheckCircle2 } from 'lucide-react';
import { Asset, CoinOption } from '../types';
import { searchCoins, getCoinPrice, formatUSD } from '../utils/coingecko';

interface AddAssetModalProps {
  onAdd: (asset: Asset) => void;
  onClose: () => void;
  editAsset?: Asset | null;
  onEdit?: (id: string, updates: Partial<Asset>) => void;
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function AddAssetModal({ onAdd, onClose, editAsset, onEdit }: AddAssetModalProps) {
  const isEdit = !!editAsset;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CoinOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<CoinOption | null>(
    editAsset ? { id: editAsset.coin, symbol: editAsset.symbol, name: editAsset.name } : null
  );
  const [amount, setAmount] = useState(editAsset ? String(editAsset.amount) : '');
  const [buyPrice, setBuyPrice] = useState(editAsset ? String(editAsset.buyPrice) : '');
  const [apr, setApr] = useState(editAsset?.apr ? String(editAsset.apr) : '');
  const [fetchingPrice, setFetchingPrice] = useState(false);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || selectedCoin) {
      setResults([]);
      return;
    }
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      const coins = await searchCoins(query);
      setResults(coins);
      setSearching(false);
    }, 400);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [query, selectedCoin]);

  // Fetch current price when coin is selected
  useEffect(() => {
    if (!selectedCoin) return;
    setFetchingPrice(true);
    getCoinPrice(selectedCoin.id).then((price) => {
      setCurrentPrice(price);
      setFetchingPrice(false);
    });
  }, [selectedCoin]);

  function selectCoin(coin: CoinOption) {
    setSelectedCoin(coin);
    setQuery('');
    setResults([]);
  }

  function clearCoin() {
    setSelectedCoin(null);
    setCurrentPrice(null);
    setQuery('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCoin || !amount || !buyPrice) return;
    setSaving(true);

    if (isEdit && editAsset && onEdit) {
      onEdit(editAsset.id, {
        coin: selectedCoin.id,
        symbol: selectedCoin.symbol,
        name: selectedCoin.name,
        amount: parseFloat(amount),
        buyPrice: parseFloat(buyPrice),
        apr: apr ? parseFloat(apr) : undefined,
      });
    } else {
      const asset: Asset = {
        id: generateId(),
        coin: selectedCoin.id,
        symbol: selectedCoin.symbol,
        name: selectedCoin.name,
        amount: parseFloat(amount),
        buyPrice: parseFloat(buyPrice),
        apr: apr ? parseFloat(apr) : undefined,
        addedAt: Date.now(),
      };
      onAdd(asset);
    }

    setSuccess(true);
    await new Promise((r) => setTimeout(r, 600));
    onClose();
  }

  const isValid = selectedCoin && parseFloat(amount) > 0 && parseFloat(buyPrice) > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-dark-800 rounded-2xl border border-white/10 shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-white/5">
          <h2 className="text-lg font-bold text-white">{isEdit ? 'Edit Asset' : 'Add Asset'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Coin Search */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Coin</label>
            {selectedCoin ? (
              <div className="flex items-center justify-between bg-dark-700 rounded-xl px-4 py-2.5 border border-white/10">
                <div>
                  <span className="font-semibold text-white">{selectedCoin.symbol}</span>
                  <span className="text-white/40 text-sm ml-2">{selectedCoin.name}</span>
                </div>
                {!isEdit && (
                  <button type="button" onClick={clearCoin} className="text-white/30 hover:text-white transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">
                  {searching ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
                </div>
                <input
                  className="input-dark pl-9"
                  placeholder="Search Bitcoin, Ethereum…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
                {results.length > 0 && (
                  <div className="absolute top-full mt-1 w-full bg-dark-700 border border-white/10 rounded-xl overflow-hidden shadow-xl z-10">
                    {results.map((coin) => (
                      <button
                        key={coin.id}
                        type="button"
                        onClick={() => selectCoin(coin)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                      >
                        <span className="font-semibold text-white text-sm">{coin.symbol}</span>
                        <span className="text-white/40 text-sm">{coin.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Current Price info */}
          {selectedCoin && (
            <div className="flex items-center justify-between bg-dark-700/50 rounded-xl px-4 py-2.5 text-sm">
              <span className="text-white/40">Current price</span>
              <span className="font-semibold text-white">
                {fetchingPrice ? (
                  <Loader2 size={14} className="animate-spin inline" />
                ) : currentPrice ? (
                  formatUSD(currentPrice)
                ) : (
                  '—'
                )}
              </span>
            </div>
          )}

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Amount</label>
            <input
              type="number"
              className="input-dark"
              placeholder="e.g. 0.5"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="any"
            />
          </div>

          {/* Buy Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Buy Price (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">$</span>
              <input
                type="number"
                className="input-dark pl-7"
                placeholder="0.00"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                min="0"
                step="any"
              />
            </div>
            {currentPrice && buyPrice && (
              <p className="text-xs text-white/30">
                Market now: {formatUSD(currentPrice)} — you paid {formatUSD(parseFloat(buyPrice))}
              </p>
            )}
          </div>

          {/* APR */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">
              Staking APR % <span className="text-white/30 normal-case font-normal">(optional)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                className="input-dark pr-8"
                placeholder="e.g. 5.0"
                value={apr}
                onChange={(e) => setApr(e.target.value)}
                min="0"
                step="any"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">%</span>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || saving}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {success ? (
                <CheckCircle2 size={16} />
              ) : saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : null}
              {success ? 'Saved!' : isEdit ? 'Save Changes' : 'Add Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
