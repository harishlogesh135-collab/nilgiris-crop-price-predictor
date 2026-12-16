export const TRACKED_VEGETABLES = [
  'Potato',
  'Tomato',
  'Cabbage',
  'Broccoli',
  'Carrot',
  'Beans',
  'Beetroot',
  'Chow Chow',
  'Garlic',
  'Peas',
  'Cucumber',
  'Radish',
] as const;

export type TrackedVegetable = (typeof TRACKED_VEGETABLES)[number];

export interface MarketPriceRecord {
  commodity: TrackedVegetable;
  rawCommodity: string;
  date: string; // YYYY-MM-DD
  market: string;
  district: string;
  state: string;
  pricePerKg: number;
  minPricePerKg: number | null;
  maxPricePerKg: number | null;
  priceType: 'Wholesale Mandi';
  originalUnit: 'INR/Quintal' | 'INR/Kg';
  arrivalsTonnes: number | null;
  source: string;
  isNilgirisMarket: boolean;
}

export interface VegetableCurrentPriceItem {
  commodity: TrackedVegetable;
  available: boolean;
  pricePerKg: number | null;
  previousPricePerKg: number | null;
  priceChangePerKg: number | null;
  movement: 'increased' | 'decreased' | 'stable' | 'unavailable';
  market: string | null;
  district: string | null;
  priceType: 'Wholesale Mandi' | null;
  lastUpdatedDate: string | null;
  source: string | null;
  isNilgirisMarket: boolean;
  note: string;
}

export interface MarketPricesResponse {
  hasApiKey: boolean;
  importedRecordCount: number;
  lastCheckedAt: string;
  sourceSummary: string;
  items: VegetableCurrentPriceItem[];
}

const COMMODITY_ALIASES: Record<TrackedVegetable, string[]> = {
  Potato: ['potato'],
  Tomato: ['tomato'],
  Cabbage: ['cabbage'],
  Broccoli: ['broccoli', 'brocoli'],
  Carrot: ['carrot'],
  Beans: ['beans', 'french beans', 'french beans (frasbean)', 'cluster beans', 'cowpea(veg)'],
  Beetroot: ['beetroot', 'beet root'],
  'Chow Chow': ['chow chow', 'chow-chow', 'chowchow', 'chayote'],
  Garlic: ['garlic'],
  Peas: ['peas', 'green peas', 'peas wet', 'peas(dry)', 'peas cod'],
  Cucumber: ['cucumber', 'cucumbar', 'cucumbar(kheera)', 'cucumber(kheera)'],
  Radish: ['radish', 'raddish'],
};

function matchTrackedVegetable(rawName: string): TrackedVegetable | null {
  const cleaned = rawName.trim().toLowerCase();
  for (const veg of TRACKED_VEGETABLES) {
    const aliases = COMMODITY_ALIASES[veg];
    if (aliases.some((alias) => cleaned === alias || cleaned.includes(alias))) {
      return veg;
    }
  }
  return null;
}

function normalizeDateString(rawDate: string): string | null {
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  // DD/MM/YYYY or DD-MM-YYYY (common in AGMARKNET & data.gov.in)
  const dmy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const day = dmy[1].padStart(2, '0');
    const month = dmy[2].padStart(2, '0');
    const year = dmy[3];
    return `${year}-${month}-${day}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

function isNilgirisLocation(market: string, district: string): boolean {
  const combined = `${market} ${district}`.toLowerCase();
  return (
    combined.includes('nilgiri') ||
    combined.includes('ooty') ||
    combined.includes('udhagamandalam') ||
    combined.includes('coonoor') ||
    combined.includes('kotagiri') ||
    combined.includes('gudalur')
  );
}

// In-memory store for imported AGMARKNET / Kaggle CSV records and fetched API records
let importedHistoricalRecords: MarketPriceRecord[] = [];
let cachedApiRecords: { records: MarketPriceRecord[]; fetchedAtMs: number } | null = null;
const API_CACHE_TTL_MS = 15 * 60 * 1000;

interface DataGovRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

export async function fetchDataGovRecords(forceRefresh = false): Promise<{
  hasApiKey: boolean;
  records: MarketPriceRecord[];
  error?: string;
}> {
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) {
    return { hasApiKey: false, records: [] };
  }

  if (
    !forceRefresh &&
    cachedApiRecords &&
    Date.now() - cachedApiRecords.fetchedAtMs < API_CACHE_TTL_MS
  ) {
    return { hasApiKey: true, records: cachedApiRecords.records };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const url = new URL(
      'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070',
    );
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '500');
    url.searchParams.set('filters[state]', 'Tamil Nadu');

    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) {
      return {
        hasApiKey: true,
        records: [],
        error: `data.gov.in returned HTTP ${res.status}`,
      };
    }

    const payload = (await res.json()) as { records?: DataGovRecord[] };
    const rawRecords = Array.isArray(payload.records) ? payload.records : [];
    const parsed: MarketPriceRecord[] = [];

    for (const row of rawRecords) {
      const veg = matchTrackedVegetable(String(row.commodity ?? ''));
      if (!veg) continue;
      const modalQuintal = Number(row.modal_price);
      if (!Number.isFinite(modalQuintal) || modalQuintal <= 0) continue;

      const dateStr = normalizeDateString(String(row.arrival_date ?? ''));
      if (!dateStr) continue;

      const minQ = Number(row.min_price);
      const maxQ = Number(row.max_price);
      const market = String(row.market ?? 'Unknown Market').trim();
      const district = String(row.district ?? 'Tamil Nadu').trim();

      parsed.push({
        commodity: veg,
        rawCommodity: String(row.commodity ?? veg),
        date: dateStr,
        market,
        district,
        state: String(row.state ?? 'Tamil Nadu').trim(),
        pricePerKg: Number((modalQuintal / 100).toFixed(2)),
        minPricePerKg: Number.isFinite(minQ) && minQ > 0 ? Number((minQ / 100).toFixed(2)) : null,
        maxPricePerKg: Number.isFinite(maxQ) && maxQ > 0 ? Number((maxQ / 100).toFixed(2)) : null,
        priceType: 'Wholesale Mandi',
        originalUnit: 'INR/Quintal',
        arrivalsTonnes: null,
        source: 'AGMARKNET / data.gov.in',
        isNilgirisMarket: isNilgirisLocation(market, district),
      });
    }

    cachedApiRecords = { records: parsed, fetchedAtMs: Date.now() };
    return { hasApiKey: true, records: parsed };
  } catch (err) {
    return {
      hasApiKey: true,
      records: [],
      error: err instanceof Error ? err.message : 'Unable to reach data.gov.in',
    };
  } finally {
    clearTimeout(timer);
  }
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function importMarketCsv(
  csvText: string,
  unitMode: 'auto' | 'quintal' | 'kg' = 'auto',
  sourceLabel = 'Imported AGMARKNET / Kaggle CSV',
): { importedCount: number; matchedCommodities: string[] } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one data row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9_]/g, '_'));

  const findCol = (candidates: string[]): number =>
    headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

  const commodityCol = findCol(['commodity', 'crop', 'vegetable', 'item']);
  const dateCol = findCol(['arrival_date', 'price_date', 'date']);
  const modalCol = findCol(['modal_price', 'modal_x0020_price', 'price', 'avg_price', 'modal']);
  const minCol = findCol(['min_price', 'min_x0020_price', 'min']);
  const maxCol = findCol(['max_price', 'max_x0020_price', 'max']);
  const marketCol = findCol(['market', 'mandi', 'center']);
  const districtCol = findCol(['district']);
  const stateCol = findCol(['state']);
  const arrivalsCol = findCol(['arrivals', 'arrival_qty', 'quantity']);

  if (commodityCol === -1 || dateCol === -1 || modalCol === -1) {
    throw new Error(
      'CSV header must contain Commodity, Date (or Arrival_Date), and Modal_Price (or Price) columns.',
    );
  }

  const newRecords: MarketPriceRecord[] = [];
  const matchedSet = new Set<string>();

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length <= Math.max(commodityCol, dateCol, modalCol)) continue;

    const rawCommodity = cols[commodityCol] ?? '';
    const veg = matchTrackedVegetable(rawCommodity);
    if (!veg) continue;

    const dateStr = normalizeDateString(cols[dateCol] ?? '');
    if (!dateStr) continue;

    const rawModal = Number(String(cols[modalCol] ?? '').replace(/[^0-9.\-]/g, ''));
    if (!Number.isFinite(rawModal) || rawModal <= 0) continue;

    const rawMin = minCol >= 0 ? Number(String(cols[minCol] ?? '').replace(/[^0-9.\-]/g, '')) : NaN;
    const rawMax = maxCol >= 0 ? Number(String(cols[maxCol] ?? '').replace(/[^0-9.\-]/g, '')) : NaN;
    const arrivals =
      arrivalsCol >= 0 ? Number(String(cols[arrivalsCol] ?? '').replace(/[^0-9.\-]/g, '')) : NaN;

    const isQuintal =
      unitMode === 'quintal' ||
      (unitMode === 'auto' && rawModal > 350); // AGMARKNET modal prices > ₹350 are ₹/quintal

    const divisor = isQuintal ? 100 : 1;
    const market = marketCol >= 0 && cols[marketCol] ? cols[marketCol] : 'Ooty';
    const district = districtCol >= 0 && cols[districtCol] ? cols[districtCol] : 'The Nilgiris';
    const state = stateCol >= 0 && cols[stateCol] ? cols[stateCol] : 'Tamil Nadu';

    newRecords.push({
      commodity: veg,
      rawCommodity,
      date: dateStr,
      market,
      district,
      state,
      pricePerKg: Number((rawModal / divisor).toFixed(2)),
      minPricePerKg: Number.isFinite(rawMin) && rawMin > 0 ? Number((rawMin / divisor).toFixed(2)) : null,
      maxPricePerKg: Number.isFinite(rawMax) && rawMax > 0 ? Number((rawMax / divisor).toFixed(2)) : null,
      priceType: 'Wholesale Mandi',
      originalUnit: isQuintal ? 'INR/Quintal' : 'INR/Kg',
      arrivalsTonnes: Number.isFinite(arrivals) && arrivals >= 0 ? arrivals : null,
      source: sourceLabel,
      isNilgirisMarket: isNilgirisLocation(market, district),
    });
    matchedSet.add(veg);
  }

  if (newRecords.length === 0) {
    throw new Error(
      'No valid rows matched the 12 tracked Nilgiris vegetables. Check commodity names and date/price values.',
    );
  }

  // Merge and deduplicate by commodity+date+market
  const mergedMap = new Map<string, MarketPriceRecord>();
  for (const rec of [...importedHistoricalRecords, ...newRecords]) {
    const key = `${rec.commodity}|${rec.date}|${rec.market.toLowerCase()}`;
    mergedMap.set(key, rec);
  }
  importedHistoricalRecords = Array.from(mergedMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  return {
    importedCount: newRecords.length,
    matchedCommodities: Array.from(matchedSet),
  };
}

export function clearImportedMarketData(): void {
  importedHistoricalRecords = [];
}

export async function getAllMarketRecords(forceRefresh = false): Promise<{
  hasApiKey: boolean;
  records: MarketPriceRecord[];
  apiError?: string;
}> {
  const apiResult = await fetchDataGovRecords(forceRefresh);
  const combined = [...apiResult.records, ...importedHistoricalRecords].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  return {
    hasApiKey: apiResult.hasApiKey,
    records: combined,
    apiError: apiResult.error,
  };
}

export async function getCurrentPricesSummary(
  forceRefresh = false,
): Promise<MarketPricesResponse> {
  const { hasApiKey, records, apiError } = await getAllMarketRecords(forceRefresh);

  const items: VegetableCurrentPriceItem[] = TRACKED_VEGETABLES.map((commodity) => {
    const matching = records.filter((r) => r.commodity === commodity);
    if (matching.length === 0) {
      return {
        commodity,
        available: false,
        pricePerKg: null,
        previousPricePerKg: null,
        priceChangePerKg: null,
        movement: 'unavailable',
        market: null,
        district: null,
        priceType: null,
        lastUpdatedDate: null,
        source: null,
        isNilgirisMarket: false,
        note: hasApiKey
          ? 'No recent AGMARKNET record found for this commodity.'
          : 'Data unavailable — connect DATA_GOV_API_KEY or import an AGMARKNET/Kaggle CSV.',
      };
    }

    // Prioritize Nilgiris / Ooty market records when available
    const nilgirisRecords = matching.filter((r) => r.isNilgirisMarket);
    const pool = nilgirisRecords.length > 0 ? nilgirisRecords : matching;
    const sorted = [...pool].sort((a, b) => b.date.localeCompare(a.date));

    const latest = sorted[0];
    const prior = sorted.find((r) => r.date < latest.date) ?? null;

    let movement: 'increased' | 'decreased' | 'stable' | 'unavailable' = 'stable';
    let priceChangePerKg: number | null = null;

    if (prior) {
      const diff = Number((latest.pricePerKg - prior.pricePerKg).toFixed(2));
      priceChangePerKg = diff;
      if (diff > 0.25) {
        movement = 'increased';
      } else if (diff < -0.25) {
        movement = 'decreased';
      } else {
        movement = 'stable';
      }
    }

    return {
      commodity,
      available: true,
      pricePerKg: latest.pricePerKg,
      previousPricePerKg: prior ? prior.pricePerKg : null,
      priceChangePerKg,
      movement,
      market: latest.market,
      district: latest.district,
      priceType: latest.priceType,
      lastUpdatedDate: latest.date,
      source: latest.source,
      isNilgirisMarket: latest.isNilgirisMarket,
      note: latest.isNilgirisMarket
        ? `Recorded wholesale mandi rate (${latest.originalUnit} converted to ₹/kg).`
        : `Supplementary ${latest.district} wholesale mandi record (Ooty record unavailable).`,
    };
  });

  let sourceSummary = 'AGMARKNET / data.gov.in & Kaggle CSV Import';
  if (!hasApiKey && importedHistoricalRecords.length === 0) {
    sourceSummary = 'Awaiting DATA_GOV_API_KEY or AGMARKNET/Kaggle CSV dataset import';
  } else if (apiError) {
    sourceSummary = `AGMARKNET warning: ${apiError}`;
  }

  return {
    hasApiKey,
    importedRecordCount: importedHistoricalRecords.length,
    lastCheckedAt: new Date().toISOString(),
    sourceSummary,
    items,
  };
}
