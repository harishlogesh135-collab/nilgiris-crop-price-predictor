import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchNilgirisWeather } from './server/services/weatherService.ts';
import {
  clearImportedMarketData,
  getAllMarketRecords,
  getCurrentPricesSummary,
  importMarketCsv,
  TRACKED_VEGETABLES,
  type TrackedVegetable,
} from './server/services/marketDataService.ts';
import { runCommodityPrediction } from './server/ml/pricePredictor.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '6mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'nilgiris-crop-price-predictor' });
});

// Section 4: Live Weather & 7-Day Forecast from Open-Meteo API
app.get('/api/weather', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const data = await fetchNilgirisWeather(forceRefresh);
    res.json(data);
  } catch (error) {
    res.status(502).json({
      error:
        error instanceof Error
          ? error.message
          : 'Unable to fetch live Nilgiris weather data from Open-Meteo.',
    });
  }
});

// Section 1: Current Vegetable Market Prices (AGMARKNET / data.gov.in + imported CSV)
app.get('/api/market-prices', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const summary = await getCurrentPricesSummary(forceRefresh);
    res.json(summary);
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to retrieve market prices.',
    });
  }
});

// Import genuine AGMARKNET / Kaggle CSV dataset
app.post('/api/market-data/import', (req, res) => {
  try {
    const { csvText, unitMode, sourceLabel } = req.body as {
      csvText?: string;
      unitMode?: 'auto' | 'quintal' | 'kg';
      sourceLabel?: string;
    };
    if (!csvText || typeof csvText !== 'string') {
      res.status(400).json({ error: 'CSV content is required.' });
      return;
    }
    const result = importMarketCsv(
      csvText,
      unitMode ?? 'auto',
      sourceLabel?.trim() || 'Imported AGMARKNET / Kaggle CSV',
    );
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Unable to parse CSV file.',
    });
  }
});

app.delete('/api/market-data/import', (_req, res) => {
  clearImportedMarketData();
  res.json({ cleared: true });
});

// Section 3: ML Crop Price Prediction
app.get('/api/predictions', async (req, res) => {
  try {
    const commodityParam = String(req.query.commodity ?? 'Potato').trim();
    const matched = TRACKED_VEGETABLES.find(
      (v) => v.toLowerCase() === commodityParam.toLowerCase(),
    ) as TrackedVegetable | undefined;

    if (!matched) {
      res.status(400).json({ error: `Unsupported commodity: ${commodityParam}` });
      return;
    }

    const [{ records }, weather] = await Promise.all([
      getAllMarketRecords(false),
      fetchNilgirisWeather(false).catch(() => null),
    ]);

    const prediction = runCommodityPrediction(matched, records, weather);
    res.json(prediction);
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to generate crop price prediction.',
    });
  }
});

// Section 5: Profile Contact Us submission
const contactSubmissions: Array<{
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}> = [];

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }

  const entry = {
    id: crypto.randomUUID(),
    name: name.trim().slice(0, 100),
    email: email.trim().slice(0, 120),
    subject: (subject?.trim() || 'Farmer Inquiry').slice(0, 140),
    message: message.trim().slice(0, 1500),
    submittedAt: new Date().toISOString(),
  };
  contactSubmissions.push(entry);

  res.json({
    ok: true,
    referenceId: entry.id.slice(0, 8).toUpperCase(),
    submittedAt: entry.submittedAt,
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nilgiris Crop Price Predictor server listening on port ${PORT}`);
  });
}

startServer();
