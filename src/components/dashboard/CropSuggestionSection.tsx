import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  CloudSun,
  Layers,
  MapPin,
} from 'lucide-react';
import {
  computeExpectedHarvestWindow,
  getSeasonLabelForMonth,
  MONTH_NAMES,
  NILGIRIS_CROP_GUIDANCE,
  NILGIRIS_ZONES,
  type NilgirisElevationZone,
} from '../../data/nilgirisCropGuidance';
import { VegetableVisual } from '../VegetableVisual';

export const CropSuggestionSection: React.FC = () => {
  const currentMonthNumber = new Date().getMonth() + 1;
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthNumber);
  const [selectedZone, setSelectedZone] = useState<NilgirisElevationZone>(NILGIRIS_ZONES[0]);

  const seasonLabel = useMemo(() => getSeasonLabelForMonth(selectedMonth), [selectedMonth]);

  const { recommended, notRecommended } = useMemo(() => {
    const rec = NILGIRIS_CROP_GUIDANCE.filter(
      (entry) =>
        entry.recommendedMonths.includes(selectedMonth) &&
        entry.suitableZones.includes(selectedZone),
    );
    const nonRec = NILGIRIS_CROP_GUIDANCE.filter(
      (entry) =>
        !(
          entry.recommendedMonths.includes(selectedMonth) &&
          entry.suitableZones.includes(selectedZone)
        ),
    );
    return { recommended: rec, notRecommended: nonRec };
  }, [selectedMonth, selectedZone]);

  return (
    <section className="space-y-6">
      {/* Filter Header */}
      <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
            Seasonal Crop Suggestions
          </h2>
          <p className="text-sm text-[#4a6154] mt-1">
            Month-wise and elevation-specific vegetable suitability for The Nilgiris lateritic hill soils.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="suggestion-month"
              className="block text-xs font-semibold text-[#13221a] mb-1.5"
            >
              Sowing Month
            </label>
            <select
              id="suggestion-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm font-medium text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                  {idx + 1 === currentMonthNumber ? ' (Current Month)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="suggestion-zone"
              className="block text-xs font-semibold text-[#13221a] mb-1.5"
            >
              Nilgiris Elevation &amp; Micro-Climate Zone
            </label>
            <select
              id="suggestion-zone"
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value as NilgirisElevationZone)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm font-medium text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
            >
              {NILGIRIS_ZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 border-t border-[#ece9dd] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-semibold text-[#14532d]">
            {MONTH_NAMES[selectedMonth - 1]} · {seasonLabel}
          </span>
          <span className="text-[#4a6154] tabular-nums">
            {recommended.length} of 12 crops suitable for sowing
          </span>
        </div>
      </div>

      {/* Recommended Crops */}
      {recommended.length === 0 ? (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-6 text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#123724]">
            Peak Monsoon / Frost Caution Window
          </p>
          <p className="text-sm text-[#4a6154] max-w-xl mx-auto">
            No open-field vegetables from the 12 tracked crops are broadly recommended for {MONTH_NAMES[selectedMonth - 1]} in {selectedZone}. Consult your local Nilgiris Horticulture extension block before planting.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {recommended.map((entry) => {
            const harvestWindow = computeExpectedHarvestWindow(
              selectedMonth,
              entry.durationDaysMin,
              entry.durationDaysMax,
            );

            return (
              <article
                key={entry.crop}
                className="bg-white border border-[#e2dfd2] rounded-2xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <VegetableVisual
                      name={entry.crop}
                      className="w-full h-44 sm:h-full min-h-[176px]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-5 space-y-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#123724]">
                        {entry.crop}
                      </h3>
                      <p className="text-xs font-medium text-[#246642] mt-0.5">
                        Recommended for {MONTH_NAMES[selectedMonth - 1]} sowing
                      </p>
                    </div>

                    <dl className="space-y-2 text-xs text-[#394f43]">
                      <div className="flex items-start gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#246642] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="font-semibold text-[#13221a]">Sowing Window</dt>
                          <dd>{entry.sowingLabel}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#246642] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="font-semibold text-[#13221a]">Estimated Duration</dt>
                          <dd>{entry.durationLabel}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#246642] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="font-semibold text-[#13221a]">Expected Harvesting</dt>
                          <dd>{harvestWindow}</dd>
                        </div>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-4 border-t border-[#ece9dd] space-y-2.5 text-xs text-[#394f43] bg-[#faf9f4]/60 flex-1">
                  <div className="flex items-start gap-2">
                    <Layers className="w-3.5 h-3.5 text-[#246642] shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong className="text-[#13221a]">Soil Suitability:</strong> {entry.soilSuitability}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CloudSun className="w-3.5 h-3.5 text-[#246642] shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong className="text-[#13221a]">Weather Suitability:</strong> {entry.weatherSuitability}
                    </p>
                  </div>
                  <p className="leading-relaxed">
                    <strong className="text-[#13221a]">Why Recommended:</strong> {entry.reasonForRecommendation}
                  </p>

                  {entry.needsLocalVerification && entry.verificationNote && (
                    <div className="p-2.5 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#92400e] flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#d97706]" aria-hidden="true" />
                      <span>{entry.verificationNote}</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Crops Not Advised in Selected Month / Zone */}
      {notRecommended.length > 0 && (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#123724]">
            Not Recommended in {MONTH_NAMES[selectedMonth - 1]} ({selectedZone.split('(')[0].trim()})
          </h3>
          <p className="text-xs text-[#4a6154] mt-1 mb-4">
            Avoided in this month/elevation due to frost, monsoon waterlogging, or temperature constraints.
          </p>
          <div className="divide-y divide-[#ece9dd]">
            {notRecommended.map((entry) => (
              <div
                key={entry.crop}
                className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
              >
                <span className="font-semibold text-[#13221a]">{entry.crop}</span>
                <span className="text-[#4a6154] sm:text-right max-w-xl">
                  {!entry.suitableZones.includes(selectedZone)
                    ? `Suited to ${entry.suitableZones.join(' / ')}. ${entry.notRecommendedReason}`
                    : `${entry.notRecommendedReason} (Best: ${entry.sowingLabel})`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Transparency Box */}
      <aside className="bg-[#f3f1e8] border border-[#e2dfd2] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#394f43]">
        <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[#246642]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#123724]">Data Transparency — Agronomic Guidance</p>
          <p>
            References: Tamil Nadu Agricultural University (TNAU) High-Altitude Cropping Pattern, Tamil Nadu Lateritic Hill Soil Classification, and The Nilgiris Horticulture Department elevation advisories. Growing durations are estimates and depend on seed variety and local micro-climate.
          </p>
        </div>
      </aside>
    </section>
  );
};
