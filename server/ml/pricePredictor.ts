import type { MarketPriceRecord, TrackedVegetable } from '../services/marketDataService.ts';
import type { NilgirisWeatherResponse } from '../services/weatherService.ts';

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

const MIN_REQUIRED_OBSERVATIONS = 21;

interface FeatureRow {
  date: string;
  target: number;
  features: number[]; // [1, lag1, lag7Mean, lag30Mean, momentum7, sinMonth, cosMonth, rain7d, tempMean]
}

function buildFeatureRows(
  series: Array<{ date: string; pricePerKg: number }>,
  weather: NilgirisWeatherResponse | null,
): FeatureRow[] {
  const weatherByDate = new Map<string, { tempMeanC: number; rainfallMm: number }>();
  if (weather) {
    for (const w of weather.historicalDaily) {
      weatherByDate.set(w.date, { tempMeanC: w.tempMeanC, rainfallMm: w.rainfallMm });
    }
    for (const f of weather.forecast7Days) {
      weatherByDate.set(f.date, {
        tempMeanC: Number(((f.tempMaxC + f.tempMinC) / 2).toFixed(1)),
        rainfallMm: f.rainfallMm,
      });
    }
  }

  const rows: FeatureRow[] = [];
  for (let i = 7; i < series.length; i += 1) {
    const current = series[i];
    const lag1 = series[i - 1].pricePerKg;
    const window7 = series.slice(Math.max(0, i - 7), i);
    const lag7Mean = window7.reduce((s, r) => s + r.pricePerKg, 0) / window7.length;

    const window30 = series.slice(Math.max(0, i - 30), i);
    const lag30Mean = window30.reduce((s, r) => s + r.pricePerKg, 0) / window30.length;

    const momentum7 = lag1 - series[Math.max(0, i - 7)].pricePerKg;
    const month = Number(current.date.slice(5, 7)) || 1;
    const angle = (2 * Math.PI * month) / 12;

    const wInfo = weatherByDate.get(current.date);
    const tempMean = wInfo ? wInfo.tempMeanC : 16.5;
    const rainVal = wInfo ? wInfo.rainfallMm : 2.0;

    rows.push({
      date: current.date,
      target: current.pricePerKg,
      features: [
        1,
        lag1,
        lag7Mean,
        lag30Mean,
        momentum7,
        Math.sin(angle),
        Math.cos(angle),
        rainVal,
        tempMean,
      ],
    });
  }
  return rows;
}

// 1. Ridge-regularized Linear Regression solved with Gaussian elimination
function trainLinearRegression(train: FeatureRow[]): (x: number[]) => number {
  const d = train[0].features.length;
  const xtx: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const xty: number[] = Array(d).fill(0);

  for (const row of train) {
    for (let i = 0; i < d; i += 1) {
      xty[i] += row.features[i] * row.target;
      for (let j = 0; j < d; j += 1) {
        xtx[i][j] += row.features[i] * row.features[j];
      }
    }
  }

  // L2 regularization on non-intercept terms for numerical stability
  for (let i = 1; i < d; i += 1) {
    xtx[i][i] += 0.5;
  }

  // Gaussian elimination with partial pivoting
  const aug = xtx.map((row, idx) => [...row, xty[idx]]);
  for (let col = 0; col < d; col += 1) {
    let pivotRow = col;
    for (let r = col + 1; r < d; r += 1) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivotRow][col])) {
        pivotRow = r;
      }
    }
    const temp = aug[col];
    aug[col] = aug[pivotRow];
    aug[pivotRow] = temp;

    const pivot = Math.abs(aug[col][col]) < 1e-9 ? 1e-9 : aug[col][col];
    for (let j = col; j <= d; j += 1) {
      aug[col][j] /= pivot;
    }

    for (let r = 0; r < d; r += 1) {
      if (r === col) continue;
      const factor = aug[r][col];
      for (let j = col; j <= d; j += 1) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }

  const weights = aug.map((row) => row[d]);
  return (x: number[]) => {
    let pred = 0;
    for (let i = 0; i < d; i += 1) {
      pred += weights[i] * x[i];
    }
    return Math.max(1, pred);
  };
}

interface DecisionStump {
  featureIdx: number;
  threshold: number;
  leftVal: number;
  rightVal: number;
}

function fitBestStump(rows: Array<{ features: number[]; target: number }>): DecisionStump {
  let bestFeature = 1;
  let bestThreshold = 0;
  let bestLeft = 0;
  let bestRight = 0;
  let bestSse = Infinity;

  const numFeatures = rows[0].features.length;
  for (let f = 1; f < numFeatures; f += 1) {
    const vals = Array.from(new Set(rows.map((r) => r.features[f]))).sort((a, b) => a - b);
    const step = Math.max(1, Math.floor(vals.length / 12));
    for (let vIdx = 0; vIdx < vals.length; vIdx += step) {
      const thresh = vals[vIdx];
      let leftSum = 0;
      let leftCount = 0;
      let rightSum = 0;
      let rightCount = 0;

      for (const r of rows) {
        if (r.features[f] <= thresh) {
          leftSum += r.target;
          leftCount += 1;
        } else {
          rightSum += r.target;
          rightCount += 1;
        }
      }
      if (leftCount === 0 || rightCount === 0) continue;

      const leftMean = leftSum / leftCount;
      const rightMean = rightSum / rightCount;

      let sse = 0;
      for (const r of rows) {
        const pred = r.features[f] <= thresh ? leftMean : rightMean;
        const diff = r.target - pred;
        sse += diff * diff;
      }

      if (sse < bestSse) {
        bestSse = sse;
        bestFeature = f;
        bestThreshold = thresh;
        bestLeft = leftMean;
        bestRight = rightMean;
      }
    }
  }

  return {
    featureIdx: bestFeature,
    threshold: bestThreshold,
    leftVal: bestLeft,
    rightVal: bestRight,
  };
}

// 2. Random Forest (Bagged Ensemble of 15 Bootstrapped Regression Stumps)
function trainRandomForest(train: FeatureRow[]): (x: number[]) => number {
  const numTrees = 15;
  const stumps: DecisionStump[] = [];

  for (let t = 0; t < numTrees; t += 1) {
    // Deterministic stratified sub-sample per tree for reproducibility
    const sample: FeatureRow[] = [];
    for (let i = 0; i < train.length; i += 1) {
      const idx = (i * 7 + t * 13) % train.length;
      sample.push(train[idx]);
    }
    stumps.push(fitBestStump(sample));
  }

  return (x: number[]) => {
    let total = 0;
    for (const s of stumps) {
      total += x[s.featureIdx] <= s.threshold ? s.leftVal : s.rightVal;
    }
    return Math.max(1, total / stumps.length);
  };
}

// 3. Gradient Boosted Trees (XGBoost-style sequential residual boosting)
function trainGradientBoosting(train: FeatureRow[]): (x: number[]) => number {
  const baseMean = train.reduce((s, r) => s + r.target, 0) / train.length;
  const learningRate = 0.25;
  const rounds = 12;
  const stumps: DecisionStump[] = [];

  const currentPreds = train.map(() => baseMean);
  for (let r = 0; r < rounds; r += 1) {
    const residualRows = train.map((row, idx) => ({
      features: row.features,
      target: row.target - currentPreds[idx],
    }));
    const stump = fitBestStump(residualRows);
    stumps.push(stump);
    for (let i = 0; i < train.length; i += 1) {
      const step =
        train[i].features[stump.featureIdx] <= stump.threshold
          ? stump.leftVal
          : stump.rightVal;
      currentPreds[i] += learningRate * step;
    }
  }

  return (x: number[]) => {
    let pred = baseMean;
    for (const s of stumps) {
      pred += learningRate * (x[s.featureIdx] <= s.threshold ? s.leftVal : s.rightVal);
    }
    return Math.max(1, pred);
  };
}

// 4. Seasonal Exponential Moving Average / AR(1) Baseline
function trainSeasonalArBaseline(): (x: number[]) => number {
  return (x: number[]) => {
    const lag1 = x[1];
    const lag7 = x[2];
    const lag30 = x[3];
    return Math.max(1, 0.55 * lag1 + 0.30 * lag7 + 0.15 * lag30);
  };
}

function evaluateModel(
  modelName: string,
  test: FeatureRow[],
  predictFn: (x: number[]) => number,
): ModelEvaluationMetrics {
  let absSum = 0;
  let sqSum = 0;
  let pctSum = 0;

  for (const row of test) {
    const pred = predictFn(row.features);
    const err = row.target - pred;
    absSum += Math.abs(err);
    sqSum += err * err;
    pctSum += row.target > 0 ? Math.abs(err / row.target) * 100 : 0;
  }

  const n = test.length;
  return {
    modelName,
    mae: Number((absSum / n).toFixed(2)),
    rmse: Number(Math.sqrt(sqSum / n).toFixed(2)),
    mape: Number((pctSum / n).toFixed(1)),
  };
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

export function runCommodityPrediction(
  commodity: TrackedVegetable,
  allRecords: MarketPriceRecord[],
  weather: NilgirisWeatherResponse | null,
): CommodityPredictionResult {
  const matching = allRecords.filter((r) => r.commodity === commodity);
  const nilgirisOnly = matching.filter((r) => r.isNilgirisMarket);

  const isOotyModel = nilgirisOnly.length >= MIN_REQUIRED_OBSERVATIONS;
  const activePool = isOotyModel ? nilgirisOnly : matching;
  const dataScope: CommodityPredictionResult['dataScope'] = isOotyModel
    ? 'Ooty / The Nilgiris Market'
    : matching.length > 0
    ? 'Supplementary Tamil Nadu Market'
    : 'Unavailable';

  // Aggregate daily modal average across chosen pool in chronological order
  const dailyMap = new Map<string, { sum: number; count: number }>();
  for (const rec of activePool) {
    const prev = dailyMap.get(rec.date) ?? { sum: 0, count: 0 };
    dailyMap.set(rec.date, { sum: prev.sum + rec.pricePerKg, count: prev.count + 1 });
  }

  const chronologicalSeries = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, agg]) => ({
      date,
      pricePerKg: Number((agg.sum / agg.count).toFixed(2)),
    }));

  const weatherSummary = weather
    ? `Open-Meteo Nilgiris forecast: ${weather.current.temperatureC}°C, ${weather.current.humidityPct}% humidity, ${weather.forecast7Days.reduce((s, d) => s + d.rainfallMm, 0).toFixed(1)} mm rainfall expected over next 7 days.`
    : 'Open-Meteo weather context unavailable during this request.';

  if (chronologicalSeries.length < MIN_REQUIRED_OBSERVATIONS) {
    const latest = chronologicalSeries[chronologicalSeries.length - 1] ?? null;
    return {
      commodity,
      status: 'insufficient_data',
      message: 'Insufficient data for a reliable prediction',
      dataScope,
      sampleCount: chronologicalSeries.length,
      trainSampleCount: 0,
      testSampleCount: 0,
      currentPricePerKg: latest ? latest.pricePerKg : null,
      lastUpdatedDate: latest ? latest.date : null,
      selectedModel: null,
      modelComparison: [],
      validationMetrics: null,
      historicalSeries: chronologicalSeries,
      forecasts: { day3: null, day5: null, day7: null, allDays: [] },
      weatherFactorSummary: weatherSummary,
      disclaimer:
        `At least ${MIN_REQUIRED_OBSERVATIONS} chronological daily market records are required for out-of-sample time-series validation. Import an AGMARKNET / Kaggle CSV or configure DATA_GOV_API_KEY.`,
    };
  }

  const featureRows = buildFeatureRows(chronologicalSeries, weather);
  const splitIdx = Math.max(8, Math.floor(featureRows.length * 0.8));
  const trainRows = featureRows.slice(0, splitIdx);
  const testRows = featureRows.slice(splitIdx);

  const candidates = [
    { name: 'Linear Regression (Ridge)', fn: trainLinearRegression(trainRows) },
    { name: 'Random Forest Regression', fn: trainRandomForest(trainRows) },
    { name: 'Gradient Boosted Trees', fn: trainGradientBoosting(trainRows) },
    { name: 'Seasonal AR Baseline', fn: trainSeasonalArBaseline() },
  ];

  const evalResults = candidates.map((c) => ({
    metrics: evaluateModel(c.name, testRows, c.fn),
    fn: c.fn,
  }));

  evalResults.sort((a, b) => a.metrics.rmse - b.metrics.rmse);
  const winner = evalResults[0];

  // Retrain winning model on full chronological history for forward 7-day forecast
  let finalPredictFn = winner.fn;
  if (winner.metrics.modelName === 'Linear Regression (Ridge)') {
    finalPredictFn = trainLinearRegression(featureRows);
  } else if (winner.metrics.modelName === 'Random Forest Regression') {
    finalPredictFn = trainRandomForest(featureRows);
  } else if (winner.metrics.modelName === 'Gradient Boosted Trees') {
    finalPredictFn = trainGradientBoosting(featureRows);
  }

  // Recursive 7-day forecast using Open-Meteo 7-day weather forecast
  const workingPrices = chronologicalSeries.map((s) => s.pricePerKg);
  const lastDate = chronologicalSeries[chronologicalSeries.length - 1].date;
  const currentPricePerKg = workingPrices[workingPrices.length - 1];
  const allDays: ForecastPoint[] = [];

  for (let h = 1; h <= 7; h += 1) {
    const forecastDate = addDaysIso(lastDate, h);
    const lag1 = workingPrices[workingPrices.length - 1];
    const last7 = workingPrices.slice(-7);
    const lag7Mean = last7.reduce((s, p) => s + p, 0) / last7.length;
    const last30 = workingPrices.slice(-30);
    const lag30Mean = last30.reduce((s, p) => s + p, 0) / last30.length;
    const momentum7 = lag1 - (workingPrices[workingPrices.length - 7] ?? lag1);

    const month = Number(forecastDate.slice(5, 7)) || 1;
    const angle = (2 * Math.PI * month) / 12;
    const wDay = weather?.forecast7Days[h - 1];
    const rainVal = wDay ? wDay.rainfallMm : 2.0;
    const tempMean = wDay ? (wDay.tempMaxC + wDay.tempMinC) / 2 : 16.5;

    const rawPred = finalPredictFn([
      1,
      lag1,
      lag7Mean,
      lag30Mean,
      momentum7,
      Math.sin(angle),
      Math.cos(angle),
      rainVal,
      tempMean,
    ]);
    const predicted = Number(rawPred.toFixed(2));
    workingPrices.push(predicted);

    const margin = Number((1.64 * Math.max(0.8, winner.metrics.rmse) * Math.sqrt(h / 2)).toFixed(2));
    allDays.push({
      date: forecastDate,
      horizonDay: h,
      predictedPricePerKg: predicted,
      lowerBoundPerKg: Number(Math.max(1, predicted - margin).toFixed(2)),
      upperBoundPerKg: Number((predicted + margin).toFixed(2)),
    });
  }

  return {
    commodity,
    status: 'ready',
    message: isOotyModel
      ? 'Model validated on Ooty / The Nilgiris historical mandi data.'
      : 'Ooty records insufficient; trained using supplementary Tamil Nadu mandi records.',
    dataScope,
    sampleCount: chronologicalSeries.length,
    trainSampleCount: trainRows.length,
    testSampleCount: testRows.length,
    currentPricePerKg,
    lastUpdatedDate: lastDate,
    selectedModel: winner.metrics.modelName,
    modelComparison: evalResults.map((e) => e.metrics),
    validationMetrics: winner.metrics,
    historicalSeries: chronologicalSeries.slice(-30),
    forecasts: {
      day3: allDays[2] ?? null,
      day5: allDays[4] ?? null,
      day7: allDays[6] ?? null,
      allDays,
    },
    weatherFactorSummary: weatherSummary,
    disclaimer:
      'Forecasts are statistical estimates based on historical mandi records and weather patterns, not guaranteed future market prices.',
  };
}
