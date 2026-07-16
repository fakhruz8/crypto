import { useState } from 'react';
import { Tab } from './types';
import { usePortfolio } from './hooks/usePortfolio';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PortfolioTable from './components/PortfolioTable';
import StakingCalculator from './components/StakingCalculator';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const {
    assetsWithPrices,
    totalValue,
    totalProfitLoss,
    totalProfitLossPct,
    totalMonthlyStaking,
    loading,
    lastUpdated,
    addAsset,
    updateAsset,
    removeAsset,
    refreshPrices,
  } = usePortfolio();

  return (
    <div className="min-h-screen bg-dark-900">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={refreshPrices}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            assetsWithPrices={assetsWithPrices}
            totalValue={totalValue}
            totalProfitLoss={totalProfitLoss}
            totalProfitLossPct={totalProfitLossPct}
            totalMonthlyStaking={totalMonthlyStaking}
            loading={loading}
          />
        )}
        {activeTab === 'portfolio' && (
          <PortfolioTable
            assetsWithPrices={assetsWithPrices}
            onAdd={addAsset}
            onEdit={updateAsset}
            onRemove={removeAsset}
            loading={loading}
          />
        )}
        {activeTab === 'staking' && (
          <StakingCalculator assetsWithPrices={assetsWithPrices} />
        )}
      </main>
    </div>
  );
}
