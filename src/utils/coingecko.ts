const BASE = 'https://api.coingecko.com/api/v3';

export interface CoinSearchResult {
  id: string;
  symbol: string;
  name: string;
}

// Search coins by query
export async function searchCoins(query: string): Promise<CoinSearchResult[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(`${BASE}/search?query=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();
    return (data.coins ?? []).slice(0, 10).map((c: { id: string; symbol: string; name: string }) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
    }));
  } catch {
    return [];
  }
}

// Get current price for a single coin
export async function getCoinPrice(coinId: string): Promise<number | null> {
  try {
    const res = await fetch(
      `${BASE}/simple/price?ids=${coinId}&vs_currencies=usd`
    );
    if (!res.ok) throw new Error('Price fetch failed');
    const data = await res.json();
    return data[coinId]?.usd ?? null;
  } catch {
    return null;
  }
}

// Get current prices for multiple coins
export async function getPrices(coinIds: string[]): Promise<Record<string, number>> {
  if (coinIds.length === 0) return {};
  try {
    const ids = coinIds.join(',');
    const res = await fetch(
      `${BASE}/simple/price?ids=${ids}&vs_currencies=usd`
    );
    if (!res.ok) throw new Error('Prices fetch failed');
    const data = await res.json();
    const result: Record<string, number> = {};
    for (const id of coinIds) {
      if (data[id]?.usd) result[id] = data[id].usd;
    }
    return result;
  } catch {
    return {};
  }
}

export function formatUSD(value: number, compact = false): string {
  if (compact && Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (compact && Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(2)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

export function formatPct(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}
