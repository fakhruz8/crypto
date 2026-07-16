import { RefreshCw } from 'lucide-react';
import { Tab } from '../types';

interface HeaderProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  loading: boolean;
  lastUpdated: Date | null;
  onRefresh: () => void;
}

const tabs: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'staking', label: 'Staking' },
];

export default function Header({ activeTab, setActiveTab, loading, lastUpdated, onRefresh }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-sm font-bold">
              ₿
            </div>
            <span className="font-bold text-white tracking-tight">CryptoFolio</span>
          </div>

          {/* Nav Tabs */}
          <nav className="flex gap-1 bg-dark-800 rounded-xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-dark-600 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Refresh */}
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-white/30 hidden sm:block">
                {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-2 rounded-xl bg-dark-700 hover:bg-dark-600 text-white/50 hover:text-white transition-all duration-200 active:scale-95 disabled:opacity-40"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
