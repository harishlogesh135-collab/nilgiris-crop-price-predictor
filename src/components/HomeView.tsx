import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudSun,
  MapPin,
  Sprout,
  Tag,
  TrendingUp,
  User,
} from 'lucide-react';
import type { UserProfile } from '../types/auth';
import type {
  DashboardTab,
  MarketPricesResponse,
  NilgirisWeatherResponse,
} from '../types/dashboard';
import { BrandMark } from './BrandMark';
import { CurrentPriceSection } from './dashboard/CurrentPriceSection';
import { CropSuggestionSection } from './dashboard/CropSuggestionSection';
import { PredictionSection } from './dashboard/PredictionSection';
import { WeatherSection } from './dashboard/WeatherSection';
import { ProfileSection } from './dashboard/ProfileSection';

interface HomeViewProps {
  user: UserProfile;
  welcomeNotice: string | null;
  onDismissNotice: () => void;
  onUserUpdated: (updated: UserProfile) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'current-price', label: 'Current Price', shortLabel: 'Price', icon: Tag },
  { id: 'crop-suggestion', label: 'Crop Suggestion', shortLabel: 'Crops', icon: Sprout },
  { id: 'prediction', label: 'Prediction', shortLabel: 'Predict', icon: TrendingUp },
  { id: 'weather', label: 'Weather', shortLabel: 'Weather', icon: CloudSun },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  welcomeNotice,
  onDismissNotice,
  onUserUpdated,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('current-price');
  const [marketData, setMarketData] = useState<MarketPricesResponse | null>(null);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketError, setMarketError] = useState<string | null>(null);
  const [dataRefreshToken, setDataRefreshToken] = useState(0);

  const [weatherData, setWeatherData] = useState<NilgirisWeatherResponse | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  const loadMarketPrices = useCallback(async (forceRefresh = false) => {
    setMarketLoading(true);
    setMarketError(null);
    try {
      const res = await fetch(
        `/api/market-prices${forceRefresh ? '?refresh=true' : ''}`,
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Failed to load market prices.');
      }
      const payload = (await res.json()) as MarketPricesResponse;
      setMarketData(payload);
    } catch (err) {
      setMarketError(
        err instanceof Error ? err.message : 'Unable to fetch market price data.',
      );
    } finally {
      setMarketLoading(false);
    }
  }, []);

  const loadWeather = useCallback(async (forceRefresh = false) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/weather${forceRefresh ? '?refresh=true' : ''}`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Failed to load Nilgiris weather.');
      }
      const payload = (await res.json()) as NilgirisWeatherResponse;
      setWeatherData(payload);
    } catch (err) {
      setWeatherError(
        err instanceof Error ? err.message : 'Unable to reach Open-Meteo weather API.',
      );
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMarketPrices(false);
    loadWeather(false);

    // Refresh weather automatically every 10 minutes
    const timer = setInterval(() => {
      loadWeather(true);
    }, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadMarketPrices, loadWeather]);

  const handleImportCsv = async (
    csvText: string,
    unitMode: 'auto' | 'quintal' | 'kg',
  ) => {
    const res = await fetch('/api/market-data/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csvText, unitMode }),
    });
    const payload = (await res.json()) as {
      importedCount?: number;
      matchedCommodities?: string[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(payload.error || 'CSV import failed.');
    }
    await loadMarketPrices(true);
    setDataRefreshToken((t) => t + 1);
    return {
      importedCount: payload.importedCount ?? 0,
      matchedCommodities: payload.matchedCommodities ?? [],
    };
  };

  const handleClearImport = async () => {
    await fetch('/api/market-data/import', { method: 'DELETE' });
    await loadMarketPrices(true);
    setDataRefreshToken((t) => t + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f4] text-[#13221a]">
      {/* Compact Top Header */}
      <header className="bg-white border-b border-[#e5e2d5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <BrandMark variant="dark" size="sm" />
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#123724] leading-tight">
                Nilgiris Crop Price Predictor
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#246642]">
                Welcome, {user.userName}!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4a6154]">
            <span className="inline-flex items-center gap-1 font-medium text-[#13221a]">
              <MapPin className="w-3.5 h-3.5 text-[#246642] shrink-0" aria-hidden="true" />
              <span>The Nilgiris, Tamil Nadu</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#c8d4cb]">
              ·
            </span>
            <span className="font-mono text-[11px] sm:text-xs tabular-nums">
              {todayFormatted}
            </span>
          </div>
        </div>
      </header>

      {/* Main Dashboard Viewport (padded at bottom for fixed 5-tab bar) */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 space-y-6">
        {welcomeNotice && (
          <div
            role="status"
            className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#16a34a]" aria-hidden="true" />
              <span>{welcomeNotice}</span>
            </div>
            <button
              type="button"
              onClick={onDismissNotice}
              className="text-xs font-semibold text-[#15803d] hover:text-[#14532d] underline underline-offset-4 cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'current-price' && (
          <CurrentPriceSection
            data={marketData}
            loading={marketLoading}
            error={marketError}
            onRefresh={() => loadMarketPrices(true)}
            onImportCsv={handleImportCsv}
            onClearImport={handleClearImport}
          />
        )}

        {activeTab === 'crop-suggestion' && <CropSuggestionSection />}

        {activeTab === 'prediction' && (
          <PredictionSection
            dataRefreshToken={dataRefreshToken}
            onJumpToImport={() => setActiveTab('current-price')}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherSection
            weather={weatherData}
            loading={weatherLoading}
            error={weatherError}
            onRefresh={() => loadWeather(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection
            user={user}
            onUserUpdated={onUserUpdated}
            onLogoutConfirmed={onLogout}
          />
        )}

        <footer className="pt-4 pb-2 text-center">
          <p className="text-xs text-[#52685b]">
            Designed for the Agricultural Community of The Nilgiris, Tamil Nadu.
          </p>
        </footer>
      </main>

      {/* Fixed 5-Button Bottom Navigation Bar */}
      <nav
        aria-label="Primary dashboard navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#d9d5c5] shadow-sm"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-5 h-16 px-1 sm:px-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isSelected ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#14532d] ${
                  isSelected
                    ? 'text-[#14532d] font-semibold'
                    : 'text-[#52685b] hover:text-[#123724] font-medium'
                }`}
              >
                {isSelected && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-1 rounded-b-full bg-[#16a34a]"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`p-1.5 rounded-xl transition-colors ${
                    isSelected ? 'bg-[#e9f5ec]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                </div>
                <span className="text-[10px] sm:text-xs leading-none whitespace-nowrap">
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
