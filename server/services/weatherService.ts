// Open-Meteo Weather Service for The Nilgiris District (Ooty / Udhagamandalam)
// Coordinates: 11.4102° N, 76.6950° E, Elevation ~2240m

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
  historicalDaily: Array<{
    date: string;
    tempMeanC: number;
    rainfallMm: number;
    humidityMeanPct: number;
  }>;
}

const NILGIRIS_LAT = 11.4102;
const NILGIRIS_LON = 76.6950;

interface WmoDescription {
  condition: string;
  category: 'sunny' | 'cloudy' | 'rainy';
}

export function interpretWmoCode(code: number): WmoDescription {
  if (code === 0 || code === 1) {
    return { condition: 'Sunny', category: 'sunny' };
  }
  if (code === 2) {
    return { condition: 'Partly Sunny', category: 'sunny' };
  }
  if (code === 3 || code === 45 || code === 48) {
    return { condition: 'Cloudy', category: 'cloudy' };
  }
  if (code >= 51 && code <= 61) {
    return { condition: 'Light Rain', category: 'rainy' };
  }
  if ((code >= 63 && code <= 67) || code === 82 || code >= 95) {
    return { condition: 'Heavy Rain', category: 'rainy' };
  }
  if (code >= 80 && code <= 81) {
    return { condition: 'Likely Rainy', category: 'rainy' };
  }
  return { condition: 'Cloudy', category: 'cloudy' };
}

function getWeekdayName(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return dt.toLocaleDateString('en-IN', {
    weekday: 'long',
    timeZone: 'Asia/Kolkata',
  });
}

let cachedWeather: { data: NilgirisWeatherResponse; fetchedAtMs: number } | null = null;
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export async function fetchNilgirisWeather(forceRefresh = false): Promise<NilgirisWeatherResponse> {
  if (
    !forceRefresh &&
    cachedWeather &&
    Date.now() - cachedWeather.fetchedAtMs < WEATHER_CACHE_TTL_MS
  ) {
    return cachedWeather.data;
  }

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(NILGIRIS_LAT));
  url.searchParams.set('longitude', String(NILGIRIS_LON));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m',
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean',
  );
  url.searchParams.set('past_days', '30');
  url.searchParams.set('forecast_days', '7');
  url.searchParams.set('timezone', 'Asia/Kolkata');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(url.toString(), { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`);
    }

    const raw = (await response.json()) as {
      elevation?: number;
      current?: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        precipitation: number;
        rain?: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_sum: number[];
        relative_humidity_2m_mean?: number[];
      };
    };

    if (!raw.current || !raw.daily || !Array.isArray(raw.daily.time)) {
      throw new Error('Incomplete weather payload received from Open-Meteo.');
    }

    const currentWmo = interpretWmoCode(raw.current.weather_code);
    const currentDate = raw.current.time.slice(0, 10);

    const allDaily = raw.daily.time.map((dateStr, idx) => {
      const code = raw.daily!.weather_code[idx] ?? 3;
      const wmo = interpretWmoCode(code);
      const maxT = raw.daily!.temperature_2m_max[idx] ?? 0;
      const minT = raw.daily!.temperature_2m_min[idx] ?? 0;
      const rainMm = raw.daily!.precipitation_sum[idx] ?? 0;
      const hum = raw.daily!.relative_humidity_2m_mean?.[idx] ?? 75;
      return {
        date: dateStr,
        dayName: getWeekdayName(dateStr),
        weatherCode: code,
        condition: wmo.condition,
        conditionCategory: wmo.category,
        tempMaxC: Number(maxT.toFixed(1)),
        tempMinC: Number(minT.toFixed(1)),
        tempMeanC: Number(((maxT + minT) / 2).toFixed(1)),
        rainfallMm: Number(rainMm.toFixed(1)),
        humidityMeanPct: Math.round(hum),
      };
    });

    const forecastStartIdx = allDaily.findIndex((d) => d.date >= currentDate);
    const forecastSlice =
      forecastStartIdx >= 0
        ? allDaily.slice(forecastStartIdx, forecastStartIdx + 7)
        : allDaily.slice(-7);

    const historicalSlice =
      forecastStartIdx > 0
        ? allDaily.slice(0, forecastStartIdx)
        : allDaily.slice(0, Math.max(0, allDaily.length - 7));

    const result: NilgirisWeatherResponse = {
      location: 'The Nilgiris (Udhagamandalam / Ooty), Tamil Nadu',
      latitude: NILGIRIS_LAT,
      longitude: NILGIRIS_LON,
      elevationM: Math.round(raw.elevation ?? 2240),
      timezone: 'Asia/Kolkata',
      source: 'Open-Meteo Weather API',
      lastUpdated: new Date().toISOString(),
      current: {
        temperatureC: Number(raw.current.temperature_2m.toFixed(1)),
        humidityPct: Math.round(raw.current.relative_humidity_2m),
        rainfallMm: Number((raw.current.rain ?? raw.current.precipitation ?? 0).toFixed(1)),
        windSpeedKmh: Number(raw.current.wind_speed_10m.toFixed(1)),
        weatherCode: raw.current.weather_code,
        condition: currentWmo.condition,
        conditionCategory: currentWmo.category,
        observedAt: raw.current.time,
      },
      forecast7Days: forecastSlice.map((d) => ({
        date: d.date,
        dayName: d.dayName,
        weatherCode: d.weatherCode,
        condition: d.condition,
        conditionCategory: d.conditionCategory,
        tempMaxC: d.tempMaxC,
        tempMinC: d.tempMinC,
        rainfallMm: d.rainfallMm,
        humidityMeanPct: d.humidityMeanPct,
      })),
      historicalDaily: historicalSlice.map((d) => ({
        date: d.date,
        tempMeanC: d.tempMeanC,
        rainfallMm: d.rainfallMm,
        humidityMeanPct: d.humidityMeanPct,
      })),
    };

    cachedWeather = { data: result, fetchedAtMs: Date.now() };
    return result;
  } finally {
    clearTimeout(timer);
  }
}
