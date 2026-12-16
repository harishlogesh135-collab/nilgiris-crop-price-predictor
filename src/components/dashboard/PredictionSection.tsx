import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Minus,
  TrendingUp,
} from 'lucide-react';
import {
  TRACKED_VEGETABLES,
  type CommodityPredictionResult,
  type TrackedVegetable,
} from '../../types/dashboard';
import { PredictionChart } from './PredictionChart';
import { VegetableVisual } from '../VegetableVisual';

interface PredictionSectionProps {
  dataRefreshToken: number;
  onJumpToImport: () => void;
}

export const PredictionSection: React.FC<PredictionSectionProps> = ({
  dataRefreshToken,
  onJumpToImport,
}) => {
  const [selectedCrop, setSelectedCrop] = useState<TrackedVegetable>('Potato');
  const [horizonDays, setHorizonDays] = useState<3 | 5 | 7>(3);
  const [prediction, setPrediction] = useState<CommodityPredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPrediction = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/predictions?commodity=${encodeURIComponent(selectedCrop)}`,
        );
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error || 'Failed to compute prediction.');
        }
        const payload = (await res.json()) as CommodityPredictionResult;
        if (active) {
          setPrediction(payload);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to reach prediction engine.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPrediction();
    return () => {
      active = false;
    };
  }, [selectedCrop, dataRefreshToken]);

  const activeForecast =
    horizonDays === 3
      ? prediction?.forecasts.day3
      : horizonDays === 5
      ? prediction?.forecasts.day5
      : prediction?.forecasts.day7;

  const expectedDiff =
    activeForecast && prediction?.currentPricePerKg !== null && prediction?.currentPricePerKg !== undefined
      ? Number((activeForecast.predictedPricePerKg - prediction.currentPricePerKg).toFixed(2))
      : null;

  const expectedPct =
    expectedDiff !== null && prediction?.currentPricePerKg
      ? Number(((expectedDiff / prediction.currentPricePerKg) * 100).toFixed(1))
      : null;

  const trendState =
    expectedDiff === null
      ? 'unavailable'
      : expectedDiff > 0.25
      ? 'increasing'
      : expectedDiff < -0.25
      ? 'decreasing'
      : 'stable';

  return (
    <section className="space-y-6">
      {/* Selector & Horizon Controls */}
      <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
              Crop Price Prediction
            </h2>
            <p className="text-sm text-[#4a6154] mt-1">
              Chronological time-series ML forecasting combining historical mandi prices and Open-Meteo Nilgiris weather data.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label
              htmlFor="prediction-crop"
              className="block text-xs font-semibold text-[#13221a] mb-1.5"
            >
              Select Vegetable
            </label>
            <select
              id="prediction-crop"
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value as TrackedVegetable)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm font-semibold text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
            >
              {TRACKED_VEGETABLES.map((veg) => (
                <option key={veg} value={veg}>
                  {veg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#13221a] mb-1.5">
              Forecast Horizon
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f3f1e8] rounded-xl border border-[#e2dfd2]">
              {([3, 5, 7] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setHorizonDays(days)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    horizonDays === days
                      ? 'bg-[#14532d] text-white shadow-xs'
                      : 'text-[#394f43] hover:text-[#123724]'
                  }`}
                >
                  Next {days} Days
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-8 text-center text-sm text-[#4a6154]">
          Evaluating chronological time-series models for {selectedCrop}...
        </div>
      )}

      {!loading && prediction && prediction.status === 'insufficient_data' && (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4">
              <VegetableVisual
                name={prediction.commodity}
                className="w-full h-44 rounded-xl"
              />
            </div>
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#b45309]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chronological Validation Guard Active</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
                {prediction.message}
              </h3>
              <p className="text-sm text-[#4a6154] leading-relaxed">
                {prediction.disclaimer} Currently available records for{' '}
                <strong>{prediction.commodity}</strong>:{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {prediction.sampleCount}
                </span>{' '}
                daily observations.
              </p>
              <p className="text-xs text-[#52685b]">{prediction.weatherFactorSummary}</p>

              <button
                type="button"
                onClick={onJumpToImport}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#14532d] hover:bg-[#123724] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Import AGMARKNET / Kaggle CSV in Current Price</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && prediction && prediction.status === 'ready' && activeForecast && (
        <div className="space-y-6">
          {/* Primary Forecast Summary Card */}
          <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#ece9dd]">
              <div>
                <p className="text-xs font-medium text-[#246642]">
                  {prediction.dataScope} · {prediction.selectedModel}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#123724] mt-0.5">
                  {prediction.commodity} — {horizonDays}-Day Estimate
                </h3>
              </div>
              <div className="text-xs text-[#4a6154] sm:text-right">
                <p>
                  Forecast date:{' '}
                  <span className="font-mono font-semibold text-[#13221a] tabular-nums">
                    {activeForecast.date}
                  </span>
                </p>
                <p>
                  Last updated:{' '}
                  <span className="font-mono text-[#13221a] tabular-nums">
                    {prediction.lastUpdatedDate}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#faf9f4] border border-[#e5e2d5]">
                <p className="text-xs text-[#4a6154]">Current Wholesale Price</p>
                <p className="font-display text-2xl font-bold text-[#13221a] mt-1 tabular-nums">
                  ₹{prediction.currentPricePerKg?.toFixed(2)}/kg
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0]">
                <p className="text-xs text-[#166534]">
                  Estimated Price (Day +{horizonDays})
                </p>
                <p className="font-display text-2xl font-bold text-[#14532d] mt-1 tabular-nums">
                  ₹{activeForecast.predictedPricePerKg.toFixed(2)}/kg
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#faf9f4] border border-[#e5e2d5]">
                <p className="text-xs text-[#4a6154]">Expected Change</p>
                <p
                  className={`font-display text-2xl font-bold mt-1 tabular-nums ${
                    trendState === 'increasing'
                      ? 'text-[#15803d]'
                      : trendState === 'decreasing'
                      ? 'text-[#b91c1c]'
                      : 'text-[#394f43]'
                  }`}
                >
                  {expectedDiff !== null
                    ? `${expectedDiff >= 0 ? '+' : '-'}₹${Math.abs(expectedDiff).toFixed(2)}/kg`
                    : '—'}
                </p>
                {expectedPct !== null && (
                  <p className="text-xs font-mono text-[#4a6154] mt-0.5 tabular-nums">
                    ({expectedPct >= 0 ? '+' : ''}
                    {expectedPct}%)
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#faf9f4] border border-[#e5e2d5]">
                <p className="text-xs text-[#4a6154]">95% Prediction Interval</p>
                <p className="font-mono text-base font-semibold text-[#13221a] mt-1.5 tabular-nums">
                  ₹{activeForecast.lowerBoundPerKg.toFixed(2)} – ₹
                  {activeForecast.upperBoundPerKg.toFixed(2)}
                </p>
                <p className="mt-1 text-xs font-semibold flex items-center gap-1">
                  {trendState === 'increasing' && (
                    <span className="inline-flex items-center gap-1 text-[#15803d]">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Price may increase
                    </span>
                  )}
                  {trendState === 'decreasing' && (
                    <span className="inline-flex items-center gap-1 text-[#b91c1c]">
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Price may decrease
                    </span>
                  )}
                  {trendState === 'stable' && (
                    <span className="inline-flex items-center gap-1 text-[#4a6154]">
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      Price likely stable
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Prediction Graph */}
            <div className="pt-2">
              <PredictionChart
                historical={prediction.historicalSeries}
                forecasts={prediction.forecasts.allDays}
              />
            </div>

            <p className="text-xs text-[#4a6154] bg-[#faf9f4] border border-[#e5e2d5] rounded-xl p-3">
              <strong className="text-[#123724]">Estimate Notice:</strong>{' '}
              {prediction.disclaimer} {prediction.message}
            </p>
          </div>

          {/* Model Validation Metrics & Chronological Comparison */}
          <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#123724]">
                  Chronological Model Validation
                </h3>
                <p className="text-xs text-[#4a6154] mt-0.5">
                  Trained on first {prediction.trainSampleCount} observations and tested out-of-sample on last {prediction.testSampleCount} observations (zero future leakage).
                </p>
              </div>
              <TrendingUp className="w-5 h-5 text-[#246642] shrink-0" aria-hidden="true" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#e5e2d5] text-[#4a6154]">
                    <th className="py-2.5 pr-4 font-semibold">Model</th>
                    <th className="py-2.5 px-4 font-semibold text-right">MAE (₹/kg)</th>
                    <th className="py-2.5 px-4 font-semibold text-right">RMSE (₹/kg)</th>
                    <th className="py-2.5 pl-4 font-semibold text-right">MAPE (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ece9dd]">
                  {prediction.modelComparison.map((m) => {
                    const isSelected = m.modelName === prediction.selectedModel;
                    return (
                      <tr
                        key={m.modelName}
                        className={isSelected ? 'bg-[#f0fdf4]/70 font-semibold text-[#123724]' : ''}
                      >
                        <td className="py-2.5 pr-4">
                          {m.modelName}
                          {isSelected ? ' (Selected)' : ''}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {m.mae.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {m.rmse.toFixed(2)}
                        </td>
                        <td className="py-2.5 pl-4 text-right font-mono tabular-nums">
                          {m.mape.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-[#52685b]">{prediction.weatherFactorSummary}</p>
          </div>
        </div>
      )}

      {/* Data Transparency Box */}
      <aside className="bg-[#f3f1e8] border border-[#e2dfd2] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#394f43]">
        <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#123724]">Data Transparency — Forecasting Engine</p>
          <p>
            Price Forecast: Chronological time-series ML pipeline comparing Ridge Linear Regression, Random Forest, Gradient Boosted Trees, and Seasonal AR over historical AGMARKNET/Kaggle records paired with Open-Meteo rainfall &amp; temperature series.
          </p>
        </div>
      </aside>
    </section>
  );
};
