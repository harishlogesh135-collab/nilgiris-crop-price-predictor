export type DashboardTab =
  | 'current-price'
  | 'crop-suggestion'
  | 'prediction'
  | 'weather'
  | 'profile';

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

export interface ModelEvaluationMetrics {
  modelName: string;
  mae: number;
  rmse: number;
  mape: number;
}

export interface ForecastPoint {
  date: string;
  horizonDay: number;
  predictedPricePerKg: number;
  lowerBoundPerKg: number;
  upperBoundPerKg: number;
}

export interface CommodityPredictionResult {
  commodity: TrackedVegetable;
  status: 'ready' | 'insufficient_data';
  message: string;
  dataScope: 'Ooty / The Nilgiris Market' | 'Supplementary Tamil Nadu Market' | 'Unavailable';
  sampleCount: number;
  trainSampleCount: number;
  testSampleCount: number;
  currentPricePerKg: number | null;
  lastUpdatedDate: string | null;
  selectedModel: string | null;
  modelComparison: ModelEvaluationMetrics[];
  validationMetrics: ModelEvaluationMetrics | null;
  historicalSeries: Array<{ date: string; pricePerKg: number }>;
  forecasts: {
    day3: ForecastPoint | null;
    day5: ForecastPoint | null;
    day7: ForecastPoint | null;
    allDays: ForecastPoint[];
  };
  weatherFactorSummary: string;
  disclaimer: string;
}

export interface CurrentWeatherData {
  temperatureC: number;
  humidityPct: number;
  rainfallMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  condition: string;
  conditionCategory: 'sunny' | 'cloudy' | 'rainy';
  observedAt: string;
}

export interface DailyForecastItem {
  date: string;
  dayName: string;
  weatherCode: number;
  condition: string;
  conditionCategory: 'sunny' | 'cloudy' | 'rainy';
  tempMaxC: number;
  tempMinC: number;
  rainfallMm: number;
  humidityMeanPct: number;
}

export interface NilgirisWeatherResponse {
  location: string;
  latitude: number;
  longitude: number;
  elevationM: number;
  timezone: string;
  source: string;
  lastUpdated: string;
  current: CurrentWeatherData;
  forecast7Days: DailyForecastItem[];
}
