import { Router } from 'express';
import type { Timeframe } from '@meridian/shared';
import { getServerClockInfo } from '../market/clock.js';
import { marketManager } from '../market/marketManager.js';
import { getEconomicCalendar, getFinancialNews } from '../market/macroService.js';

export const marketRouter = Router();

marketRouter.get('/clock', (_req, res) => {
  res.json(getServerClockInfo());
});

marketRouter.get('/assets', (_req, res) => {
  res.json(marketManager.getAssets());
});

marketRouter.get('/quotes', async (_req, res) => {
  if (!marketManager.isRunning()) {
    await marketManager.ensureFreshQuotes();
  }
  res.json(marketManager.getQuotes());
});

marketRouter.get('/quotes/:symbol', async (req, res) => {
  if (!marketManager.isRunning()) {
    await marketManager.ensureFreshQuote(req.params.symbol);
  }
  const q = marketManager.getQuote(req.params.symbol);
  if (!q) {
    res.status(404).json({ error: 'Cotation indisponible pour cet instrument.' });
    return;
  }
  res.json(q);
});

marketRouter.get('/candles/:symbol', async (req, res) => {
  try {
    const symbol = String(req.params.symbol).toUpperCase();
    const timeframe = (req.query.timeframe as Timeframe) || '15m';
    const limit = req.query.limit ? Number(req.query.limit) : 400;
    const startTimeMs = req.query.start ? Number(req.query.start) : undefined;
    const endTimeMs = req.query.end ? Number(req.query.end) : undefined;

    const data = await marketManager.getCandles({
      symbol,
      timeframe,
      limit,
      startTimeMs,
      endTimeMs,
    });
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur chargement bougies.' });
  }
});

marketRouter.get('/ecb', async (_req, res) => {
  res.json((await marketManager.ensureEcbRates()) ?? { available: false });
});

marketRouter.get('/calendar', async (_req, res) => {
  res.json(await getEconomicCalendar());
});

marketRouter.get('/news', async (_req, res) => {
  res.json(await getFinancialNews());
});
