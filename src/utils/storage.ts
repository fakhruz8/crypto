import { Asset } from '../types';

const STORAGE_KEY = 'crypto_portfolio_v1';

export function loadAssets(): Asset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Asset[];
  } catch {
    return [];
  }
}

export function saveAssets(assets: Asset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
}
