import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Database,
  Info,
  Minus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { MarketPricesResponse, TrackedVegetable } from '../../types/dashboard';
import { VegetableVisual } from '../VegetableVisual';

interface ReferencePriceSpec {
  commodity: TrackedVegetable;
  tamilName: string;
  wholesalePriceLabel: string;
}

const REFERENCE_VEGETABLE_PRICES: ReferencePriceSpec[] = [
  { commodity: 'Potato', tamilName: 'Urulaikilangu', wholesalePriceLabel: '₹32/kg' },
  { commodity: 'Tomato', tamilName: 'Thakkali', wholesalePriceLabel: '₹32/kg' },
  { commodity: 'Cabbage', tamilName: 'Muttaikose', wholesalePriceLabel: '₹29/kg' },
  { commodity: 'Broccoli', tamilName: 'Exotic', wholesalePriceLabel: '₹60–₹80/kg' },
  { commodity: 'Carrot', tamilName: 'Ooty Carrot', wholesalePriceLabel: '₹34/kg' },
  { commodity: 'Beans', tamilName: 'French Beans', wholesalePriceLabel: '₹60/kg' },
  { commodity: 'Beetroot', tamilName: 'Beetroot', wholesalePriceLabel: '₹36/kg' },
  { commodity: 'Chow Chow', tamilName: 'Chayote', wholesalePriceLabel: '₹25–₹30/kg' },
  { commodity: 'Garlic', tamilName: 'Regular / Hill', wholesalePriceLabel: '₹143/kg' },
  { commodity: 'Peas', tamilName: 'Green Peas', wholesalePriceLabel: '₹53/kg' },
  { commodity: 'Cucumber', tamilName: 'Vellarikka', wholesalePriceLabel: '₹28/kg' },
  { commodity: 'Radish', tamilName: 'Mullangi', wholesalePriceLabel: '₹33/kg' },
];

interface CurrentPriceSectionProps {
  data: MarketPricesResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onImportCsv: (
    csvText: string,
    unitMode: 'auto' | 'quintal' | 'kg',
  ) => Promise<{ importedCount: number; matchedCommodities: string[] }>;
  onClearImport: () => Promise<void>;
}

export const CurrentPriceSection: React.FC<CurrentPriceSectionProps> = ({
  data,
  loading,
  error,
  onRefresh,
  onImportCsv,
  onClearImport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [unitMode, setUnitMode] = useState<'auto' | 'quintal' | 'kg'>('auto');
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const liveLookup = useMemo(() => {
    const map = new Map<TrackedVegetable, NonNullable<MarketPricesResponse['items']>[number]>();
    for (const item of data?.items ?? []) {
      if (item.available) {
        map.set(item.commodity, item);
      }
    }
    return map;
  }, [data?.items]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return REFERENCE_VEGETABLE_PRICES;
    return REFERENCE_VEGETABLE_PRICES.filter(
      (item) =>
        item.commodity.toLowerCase().includes(q) ||
        item.tamilName.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const hasAnyLiveRecord = liveLookup.size > 0;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportStatus(null);
    setIsImporting(true);
    try {
      const text = await file.text();
      const res = await onImportCsv(text, unitMode);
      setImportStatus({
        type: 'success',
        text: `Imported ${res.importedCount} market records across ${res.matchedCommodities.length} vegetables (${res.matchedCommodities.join(', ')}).`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to parse CSV file.',
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <section className="space-y-6">
      {/* Section Header & Search Controls */}
      <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
                Mandi Wholesale Price (₹/kg)
              </h2>
              <span className="text-xs font-semibold text-[#246642]">
                · {hasAnyLiveRecord ? 'Live / Imported + Reference Prices' : 'Reference Prices'}
              </span>
            </div>
            <p className="text-sm text-[#4a6154] mt-1">
              Nilgiris vegetable wholesale rates in Indian Rupees per kilogram. Prices are indicative and subject to market variation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowImportPanel((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#f3f1e8] hover:bg-[#e5e2d5] text-[#123724] border border-[#2d7d50]/25 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Import CSV Dataset</span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#52685b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by vegetable or Tamil name (e.g. Potato, Urulaikilangu, Thakkali)..."
            aria-label="Search vegetables"
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20 text-sm text-[#13221a] placeholder:text-[#7c9084]"
          />
        </div>

        {/* Reference Prices Clarity Notice */}
        <div className="p-3.5 rounded-xl bg-[#f3f1e8] border border-[#e2dfd2] text-[#2d4438] text-xs sm:text-sm flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#123724]">
              Reference Prices (Initial Mandi Baseline)
            </p>
            <p className="mt-0.5 text-xs text-[#4a6154]">
              These values are provided as initial reference wholesale prices, not live real-time mandi quotes. Prices are indicative and subject to market variation.
            </p>
          </div>
        </div>

        {/* Optional AGMARKNET / Kaggle CSV Import Drawer */}
        {showImportPanel && (
          <div className="p-4 rounded-xl bg-[#faf9f4] border border-[#d6d2c2] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#123724]">
                  Load AGMARKNET / Kaggle Commodity CSV
                </h3>
                <p className="text-xs text-[#4a6154] mt-0.5">
                  Upload a CSV with Commodity, Date/Arrival_Date, Market, District, and Modal_Price columns to overlay recorded mandi prices.
                </p>
              </div>

              {(data?.importedRecordCount ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={onClearImport}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b91c1c] hover:underline cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear Imported ({data?.importedRecordCount})</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <select
                value={unitMode}
                onChange={(e) => setUnitMode(e.target.value as 'auto' | 'quintal' | 'kg')}
                aria-label="CSV price unit"
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#c8d4cb] text-xs sm:text-sm font-medium text-[#13221a]"
              >
                <option value="auto">Auto-detect unit (₹/Quintal if &gt; 350)</option>
                <option value="quintal">Reported in ₹/Quintal (divide by 100)</option>
                <option value="kg">Already reported in ₹/kg</option>
              </select>

              <label className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#14532d] hover:bg-[#123724] text-white text-xs sm:text-sm font-semibold cursor-pointer">
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isImporting ? 'Importing...' : 'Choose CSV File'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {importStatus && (
              <p
                role="status"
                className={`text-xs font-medium ${
                  importStatus.type === 'success' ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {importStatus.text}
              </p>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm"
          >
            {error}
          </div>
        )}
      </div>

      {/* 12 Vegetable Price Grid (Matches Expected Card Design) */}
      {filteredList.length === 0 ? (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-[#123724]">
            No vegetables matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs font-semibold text-[#246642] underline underline-offset-4 cursor-pointer"
          >
            Show all 12 vegetables
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredList.map((refItem) => {
            const liveItem = liveLookup.get(refItem.commodity);

            return (
              <article
                key={refItem.commodity}
                className="bg-white border border-[#e2dfd2] rounded-2xl p-3.5 shadow-xs flex flex-col justify-between transition-shadow hover:shadow-sm"
              >
                <div>
                  <VegetableVisual
                    name={refItem.commodity}
                    className="w-full h-44 rounded-xl"
                  />

                  <div className="pt-3.5 px-1 space-y-1">
                    <h3 className="font-display text-lg font-bold text-[#13221a] leading-snug">
                      {refItem.commodity}
                    </h3>

                    <p className="font-display text-2xl font-bold text-[#14532d] tabular-nums">
                      {liveItem && liveItem.pricePerKg !== null
                        ? `₹${liveItem.pricePerKg.toFixed(2)}/kg`
                        : refItem.wholesalePriceLabel}
                    </p>

                    <p className="text-sm text-[#52685b]">
                      {refItem.tamilName}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 px-1 border-t border-[#ece9dd] text-xs text-[#4a6154] space-y-1">
                  {liveItem ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span>{liveItem.market ?? 'Mandi'}</span>
                        <span className="font-mono text-[11px] tabular-nums">
                          {liveItem.lastUpdatedDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold">
                        {liveItem.movement === 'increased' && (
                          <span className="inline-flex items-center gap-1 text-[#15803d]">
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Price increased</span>
                          </span>
                        )}
                        {liveItem.movement === 'decreased' && (
                          <span className="inline-flex items-center gap-1 text-[#b91c1c]">
                            <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Price decreased</span>
                          </span>
                        )}
                        {liveItem.movement === 'stable' && (
                          <span className="inline-flex items-center gap-1 text-[#4a6154]">
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Price stable</span>
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#246642]">Reference Price</span>
                      <span className="text-[11px] text-[#52685b]">Wholesale · Nilgiris</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Data Transparency Box */}
      <aside className="bg-[#f3f1e8] border border-[#e2dfd2] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#394f43]">
        <Database className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#123724]">Data Transparency — Mandi Wholesale Price (₹/kg)</p>
          <p>
            Displayed baseline values are clearly labeled as <strong>Reference Prices</strong> for The Nilgiris district. Prices are indicative and subject to market variation. When live AGMARKNET (<code className="font-mono">data.gov.in</code>) or Kaggle CSV datasets are loaded, recorded wholesale rates (₹/quintal ÷ 100) are shown with their actual dates.
          </p>
        </div>
      </aside>
    </section>
  );
};
