import { useState, useEffect, useCallback } from 'react';
import { Asset, AssetWithPrice } from '../types';
import { loadAssets, saveAssets } from '../utils/storage';
import { getPrices } from '../utils/coingecko';

const REFRESH_INTERVAL = 60_000; // 1 minute

export function usePortfolio() {
  const [assets, setAssets] = useState<Asset[]>(() => loadAssets());
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPrices = useCallback(async (assetList: Asset[]) => {
    if (assetList.length === 0) return;
    setLoading(true);
    try {
      const ids = [...new Set(assetList.map((a) => a.coin))];
      const priceMap = await getPrices(ids);
      setPrices(priceMap);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch prices on mount and on interval
  useEffect(() => {
    fetchPrices(assets);
    const timer = setInterval(() => fetchPrices(assets), REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [assets, fetchPrices]);

  const addAsset = useCallback((asset: Asset) => {
    setAssets((prev) => {
      const next = [...prev, asset];
      saveAssets(next);
      return next;
    });
  }, []);

  const updateAsset = useCallback((id: string, updates: Partial<Asset>) => {
    setAssets((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
      saveAssets(next);
      return next;
    });
  }, []);

  const removeAsset = useCallback((id: string) => {
    setAssets((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveAssets(next);
      return next;
    });
  }, []);

  const assetsWithPrices: AssetWithPrice[] = assets.map((asset) => {
    const currentPrice = prices[asset.coin] ?? 0;
    const currentValue = currentPrice * asset.amount;
    const costBasis = asset.buyPrice * asset.amount;
    const profitLoss = currentValue - costBasis;
    const profitLossPct = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;
    const apr = asset.apr ?? 0;
    const yearlyReward = (currentValue * apr) / 100;
    const monthlyReward = yearlyReward / 12;
    const dailyReward = yearlyReward / 365;

    return {
      ...asset,
      currentPrice,
      currentValue,
      profitLoss,
      profitLossPct,
      dailyReward,
      monthlyReward,
      yearlyReward,
    };
  });

  const totalValue = assetsWithPrices.reduce((s, a) => s + a.currentValue, 0);
  const totalCost = assets.reduce((s, a) => s + a.buyPrice * a.amount, 0);
  const totalProfitLoss = totalValue - totalCost;
  const totalProfitLossPct = totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0;
  const totalMonthlyStaking = assetsWithPrices.reduce((s, a) => s + a.monthlyReward, 0);

  return {
    assets,
    assetsWithPrices,
    prices,
    loading,
    lastUpdated,
    totalValue,
    totalCost,
    totalProfitLoss,
    totalProfitLossPct,
    totalMonthlyStaking,
    addAsset,
    updateAsset,
    removeAsset,
    refreshPrices: () => fetchPrices(assets),
  };
}
