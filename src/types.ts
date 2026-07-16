export interface Asset {
  id: string;
  coin: string;        // e.g. "bitcoin"
  symbol: string;      // e.g. "BTC"
  name: string;        // e.g. "Bitcoin"
  amount: number;
  buyPrice: number;    // USD per coin at purchase
  apr?: number;        // optional staking APR in %
  addedAt: number;     // timestamp
}

export interface AssetWithPrice extends Asset {
  currentPrice: number;
  currentValue: number;
  profitLoss: number;
  profitLossPct: number;
  dailyReward: number;
  monthlyReward: number;
  yearlyReward: number;
}

export interface CoinOption {
  id: string;
  symbol: string;
  name: string;
}

export type Tab = 'dashboard' | 'portfolio' | 'staking';
