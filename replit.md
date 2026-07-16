# CryptoFolio — Crypto Portfolio Tracker

A modern dark-themed crypto portfolio tracker built with React, TypeScript, and Tailwind CSS.

## Stack

- **React 18** + **TypeScript** — frontend UI
- **Vite** — dev server and bundler (port 5000)
- **Tailwind CSS** — styling
- **CoinGecko API** — live price data (public, no API key required)
- **localStorage** — portfolio persistence (key: `crypto_portfolio_v1`)

## Running the app

```bash
npm run dev
```

The workflow **"Start application"** runs `npm run dev` on port 5000.

## Project structure

```
src/
  types.ts                  — shared TypeScript types (Asset, AssetWithPrice, Tab)
  hooks/usePortfolio.ts     — core state: assets, live prices, CRUD, totals
  utils/storage.ts          — localStorage read/write helpers
  utils/coingecko.ts        — CoinGecko API calls + formatting helpers
  components/
    Header.tsx              — sticky nav with tab switcher and refresh button
    Dashboard.tsx           — summary cards, allocation bars, performance list
    PortfolioTable.tsx      — full asset table with add/edit/delete
    AddAssetModal.tsx       — modal for adding or editing an asset
    StakingCalculator.tsx   — staking rewards breakdown per asset
  App.tsx                   — root component, tab routing
  index.css                 — Tailwind base + custom component classes
```

## Features

- **Dashboard** — total value, profit/loss, monthly staking rewards, allocation bars, top gainers/losers
- **Portfolio** — add assets (coin search via CoinGecko, amount, buy price, APR), edit, delete, full P&L table
- **Staking** — daily / monthly / yearly reward breakdown for any asset with APR set
- Prices auto-refresh every 60 seconds; manual refresh via the ↻ button
- Double-click-to-confirm delete pattern to prevent accidents

## User preferences

- Dark fintech theme (TradingView / Apple style)
- Clean, expandable code structure
- No backend — all data lives in the browser
