import React, { useState } from 'react';
import {
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Info,
  RefreshCw,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { NilgirisWeatherResponse } from '../../types/dashboard';

interface WeatherSectionProps {
  weather: NilgirisWeatherResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

interface IllustrativeForecastDay {
  dayName: string;
  description: 'Sunny' | 'Likely Rainy' | 'Cloudy' | 'Light Rain' | 'Partly Sunny' | 'Heavy Rain';
  category: 'sunny' | 'partly-sunny' | 'cloudy' | 'rainy';
  tempC: number;
  rainPossibilityPct: number;
}

const ILLUSTRATIVE_NILGIRIS_FORECAST: IllustrativeForecastDay[] = [
  {
    dayName: 'Sunday',
    description: 'Sunny',
    category: 'sunny',
    tempC: 21,
    rainPossibilityPct: 10,
  },
  {
    dayName: 'Monday',
    description: 'Likely Rainy',
    category: 'rainy',
    tempC: 17,
    rainPossibilityPct: 70,
  },
  {
    dayName: 'Tuesday',
    description: 'Cloudy',
    category: 'cloudy',
    tempC: 18,
    rainPossibilityPct: 30,
  },
  {
    dayName: 'Wednesday',
    description: 'Light Rain',
    category: 'rainy',
    tempC: 16,
    rainPossibilityPct: 60,
  },
  {
    dayName: 'Thursday',
    description: 'Partly Sunny',
    category: 'partly-sunny',
    tempC: 20,
    rainPossibilityPct: 20,
  },
  {
    dayName: 'Friday',
    description: 'Likely Rainy',
    category: 'rainy',
    tempC: 17,
    rainPossibilityPct: 75,
  },
  {
    dayName: 'Saturday',
    description: 'Sunny',
    category: 'sunny',
    tempC: 22,
    rainPossibilityPct: 10,
  },
];

const WeatherIcon: React.FC<{
  category: 'sunny' | 'partly-sunny' | 'cloudy' | 'rainy';
  className?: string;
}> = ({ category, className = 'w-6 h-6' }) => {
  if (category === 'sunny') {
    return <Sun className={`${className} text-[#d97706]`} aria-hidden="true" />;
  }
  if (category === 'partly-sunny') {
    return <CloudSun className={`${className} text-[#d97706]`} aria-hidden="true" />;
  }
  if (category === 'rainy') {
    return <CloudRain className={`${className} text-[#0284c7]`} aria-hidden="true" />;
  }
  return <Cloud className={`${className} text-[#4a6154]`} aria-hidden="true" />;
};

function mapLiveRainPossibility(category: 'sunny' | 'cloudy' | 'rainy', rainfallMm: number): number {
  if (category === 'rainy') {
    return rainfallMm >= 10 ? 85 : 65;
  }
  if (category === 'cloudy') {
    return 30;
  }
  return 10;
}

export const WeatherSection: React.FC<WeatherSectionProps> = ({
  weather,
  loading,
  error,
  onRefresh,
}) => {
  const [viewMode, setViewMode] = useState<'illustrative' | 'live'>('illustrative');

  return (
    <section className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
              The Nilgiris Weather Updates
            </h2>
            <p className="text-sm text-[#4a6154] mt-1">
              Easy-to-understand weekly weather guidance for farmers in The Nilgiris district, Tamil Nadu.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-[#f3f1e8] rounded-xl border border-[#e2dfd2]">
              <button
                type="button"
                onClick={() => setViewMode('illustrative')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'illustrative'
                    ? 'bg-[#14532d] text-white'
                    : 'text-[#394f43] hover:text-[#123724]'
                }`}
              >
                Illustrative Forecast
              </button>
              <button
                type="button"
                onClick={() => setViewMode('live')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'live'
                    ? 'bg-[#14532d] text-white'
                    : 'text-[#394f43] hover:text-[#123724]'
                }`}
              >
                Live Open-Meteo
              </button>
            </div>

            {viewMode === 'live' && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                aria-label="Refresh live weather"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-60 text-white transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {viewMode === 'illustrative' && (
          <div className="p-3.5 rounded-xl bg-[#f3f1e8] border border-[#e2dfd2] text-[#2d4438] text-xs sm:text-sm flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#123724]">
                Illustrative Demo Weather Forecast — The Nilgiris District
              </p>
              <p className="mt-0.5 text-xs text-[#4a6154]">
                These conditions are illustrative examples for easy reading, not actual live weather forecasts. Switch to &ldquo;Live Open-Meteo&rdquo; for real-time measurements.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ILLUSTRATIVE / DEMO FARMER-FRIENDLY WEATHER VIEW */}
      {viewMode === 'illustrative' && (
        <>
          {/* Current Illustrative Summary */}
          <div className="bg-gradient-to-br from-[#123724] to-[#1b4d33] text-white rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                  <WeatherIcon category="partly-sunny" className="w-9 h-9" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#bbf7d0]">
                    Illustrative Weather · The Nilgiris District
                  </p>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums">
                      20°C
                    </span>
                    <span className="text-base sm:text-lg font-medium text-white/95">
                      Partly Sunny
                    </span>
                  </div>
                  <p className="text-xs text-white/80 mt-1.5">
                    Demo overview for Ooty, Coonoor &amp; Kotagiri farming blocks
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                  <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                    <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Rain Chance</span>
                  </div>
                  <p className="font-display text-xl font-bold mt-1 tabular-nums">20%</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                  <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                    <CloudRain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Humidity</span>
                  </div>
                  <p className="font-display text-xl font-bold mt-1 tabular-nums">72%</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                  <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                    <Wind className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Wind</span>
                  </div>
                  <p className="font-display text-xl font-bold mt-1 tabular-nums">9 km/h</p>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Easy-to-Understand Forecast */}
          <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#123724]">
                  7-Day Illustrative Weather Updates
                </h3>
                <p className="text-xs text-[#4a6154] mt-0.5">
                  Simple daily weather outlook (Illustrative Demo Data)
                </p>
              </div>
              <Thermometer className="w-5 h-5 text-[#246642]" aria-hidden="true" />
            </div>

            <div className="divide-y divide-[#ece9dd]">
              {ILLUSTRATIVE_NILGIRIS_FORECAST.map((day) => (
                <div
                  key={day.dayName}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-[160px]">
                    <div className="w-10 h-10 rounded-xl bg-[#faf9f4] border border-[#e5e2d5] flex items-center justify-center shrink-0">
                      <WeatherIcon category={day.category} className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-[#13221a]">{day.dayName}</p>
                  </div>

                  <p className="text-sm font-semibold text-[#14532d] min-w-[120px]">
                    {day.description}
                  </p>

                  <div className="flex items-center gap-5 text-xs sm:text-sm ml-auto">
                    <span className="text-[#4a6154] font-mono tabular-nums">
                      Rain possibility:{' '}
                      <strong className="text-[#13221a]">{day.rainPossibilityPct}%</strong>
                    </span>
                    <span className="font-mono font-bold text-[#123724] tabular-nums">
                      {day.tempC}°C
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* LIVE OPEN-METEO WEATHER VIEW (with farmer-friendly wording) */}
      {viewMode === 'live' && (
        <>
          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm"
            >
              {error}
            </div>
          )}

          {loading && !weather && (
            <div className="bg-white border border-[#e2dfd2] rounded-2xl p-8 text-center text-sm text-[#4a6154]">
              Loading live weather from Open-Meteo for The Nilgiris...
            </div>
          )}

          {weather && (
            <>
              <div className="bg-gradient-to-br from-[#123724] to-[#1b4d33] text-white rounded-2xl p-6 sm:p-8 shadow-xs">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                      <WeatherIcon
                        category={
                          weather.current.condition === 'Partly Sunny'
                            ? 'partly-sunny'
                            : weather.current.conditionCategory
                        }
                        className="w-9 h-9"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#bbf7d0]">
                        Live Open-Meteo Conditions · Elevation ~{weather.elevationM}m
                      </p>
                      <div className="flex items-baseline gap-3 mt-1">
                        <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums">
                          {weather.current.temperatureC}°C
                        </span>
                        <span className="text-base sm:text-lg font-medium text-white/95">
                          {weather.current.condition}
                        </span>
                      </div>
                      <p className="text-xs text-white/75 mt-1.5 font-mono tabular-nums">
                        Last updated:{' '}
                        {new Date(weather.lastUpdated).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                      <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                        <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Humidity</span>
                      </div>
                      <p className="font-display text-xl font-bold mt-1 tabular-nums">
                        {weather.current.humidityPct}%
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                      <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                        <CloudRain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Rainfall</span>
                      </div>
                      <p className="font-display text-xl font-bold mt-1 tabular-nums">
                        {weather.current.rainfallMm} mm
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
                      <div className="flex items-center gap-1.5 text-xs text-[#bbf7d0]">
                        <Wind className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Wind</span>
                      </div>
                      <p className="font-display text-xl font-bold mt-1 tabular-nums">
                        {weather.current.windSpeedKmh} km/h
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h3 className="font-display text-lg font-bold text-[#123724]">
                    7-Day Live Nilgiris Forecast
                  </h3>
                  <Thermometer className="w-5 h-5 text-[#246642]" aria-hidden="true" />
                </div>

                <div className="divide-y divide-[#ece9dd]">
                  {weather.forecast7Days.map((day) => {
                    const rainChance = mapLiveRainPossibility(
                      day.conditionCategory,
                      day.rainfallMm,
                    );
                    return (
                      <div
                        key={day.date}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-[180px]">
                          <div className="w-10 h-10 rounded-xl bg-[#faf9f4] border border-[#e5e2d5] flex items-center justify-center shrink-0">
                            <WeatherIcon
                              category={
                                day.condition === 'Partly Sunny'
                                  ? 'partly-sunny'
                                  : day.conditionCategory
                              }
                              className="w-5 h-5"
                            />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#13221a]">{day.dayName}</p>
                            <p className="text-xs font-mono text-[#52685b] tabular-nums">
                              {day.date}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-[#14532d] min-w-[120px]">
                          {day.condition}
                        </p>

                        <div className="flex items-center gap-5 text-xs sm:text-sm ml-auto">
                          <span className="text-[#4a6154] font-mono tabular-nums">
                            Rain possibility:{' '}
                            <strong className="text-[#13221a]">{rainChance}%</strong>
                          </span>
                          <span className="font-mono font-bold text-[#123724] tabular-nums">
                            {day.tempMinC}° / {day.tempMaxC}°C
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Data Transparency Box */}
      <aside className="bg-[#f3f1e8] border border-[#e2dfd2] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#394f43]">
        <CloudSun className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#123724]">Data Transparency — Weather Updates</p>
          <p>
            The default &ldquo;Illustrative Forecast&rdquo; displays easy-to-understand demo weather updates (Sunny, Partly Sunny, Cloudy, Light Rain, Likely Rainy) for The Nilgiris and is clearly labeled as illustrative. Live meteorological readings are available anytime via the &ldquo;Live Open-Meteo&rdquo; tab (11.4102° N, 76.6950° E).
          </p>
        </div>
      </aside>
    </section>
  );
};
