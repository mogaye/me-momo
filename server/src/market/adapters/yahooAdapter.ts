import type { Asset, Candle, DataFreshness, MarketStatus, Quote, Timeframe } from '@meridian/shared';
import type { ProviderHealth } from './binanceAdapter.js';

const YAHOO_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart';

function mapTimeframeToYahoo(tf: Timeframe): { interval: string; defaultRange: string; resampleHours?: number } {
  switch (tf) {
    case '1m':
      return { interval: '1m', defaultRange: '1d' };
    case '3m':
    case '5m':
      return { interval: '5m', defaultRange: '5d' };
    case '15m':
      return { interval: '15m', defaultRange: '1mo' };
    case '30m':
      return { interval: '30m', defaultRange: '1mo' };
    case '1h':
    case '2h':
      return { interval: '1h', defaultRange: '3mo' };
    case '4h':
      return { interval: '1h', defaultRange: '6mo', resampleHours: 4 };
    case '1d':
      return { interval: '1d', defaultRange: '2y' };
    case '1w':
      return { interval: '1wk', defaultRange: '5y' };
    case '1M':
      return { interval: '1mo', defaultRange: '10y' };
    default:
      return { interval: '15m', defaultRange: '1mo' };
  }
}

function resampleCandles(candles: Candle[], bucketSeconds: number): Candle[] {
  if (candles.length === 0) return [];
  const buckets = new Map<number, Candle>();
  for (const c of candles) {
    const bTime = Math.floor(c.time / bucketSeconds) * bucketSeconds;
    const existing = buckets.get(bTime);
    if (!existing) {
      buckets.set(bTime, { ...c, time: bTime });
    } else {
      existing.high = Math.max(existing.high, c.high);
      existing.low = Math.min(existing.low, c.low);
      existing.close = c.close;
      existing.volume += c.volume;
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

export class YahooAdapter {
  private assets: Asset[];
  private onQuote: (quote: Quote) => void;
  private pollTimer: NodeJS.Timeout | null = null;
  private stopped = false;
  public health: ProviderHealth = {
    name: 'Yahoo Finance (Actions / Indices / Forex / Commodités)',
    connected: false,
    lastSuccessAt: null,
    lastError: null,
    reconnectCount: 0,
    latencyMs: null,
  };

  constructor(assets: Asset[], onQuote: (quote: Quote) => void) {
    this.assets = assets.filter((a) => a.provider === 'yahoo' && a.active);
    this.onQuote = onQuote;
  }

  async start(pollIntervalMs = 15_000) {
    this.stopped = false;
    await this.pollAllQuotes();
    this.pollTimer = setInterval(() => {
      if (!this.stopped) void this.pollAllQuotes();
    }, pollIntervalMs);
  }

  stop() {
    this.stopped = true;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.health.connected = false;
  }

  async pollAllQuotes() {
    const t0 = Date.now();
    let successCount = 0;
    // Batch gently in groups of 6 to stay respectful & fast
    for (let i = 0; i < this.assets.length; i += 6) {
      const batch = this.assets.slice(i, i + 6);
      await Promise.all(
        batch.map(async (asset) => {
          try {
            const q = await this.fetchSingleQuote(asset);
            if (q) {
              successCount += 1;
              this.onQuote(q);
            }
          } catch (err) {
            this.health.lastError = `${asset.symbol}: ${err instanceof Error ? err.message : 'Erreur'}`;
            this.onQuote({
              symbol: asset.symbol,
              price: 0,
              bid: 0,
              ask: 0,
              spread: 0,
              spreadBps: 0,
              change24h: 0,
              changePct24h: 0,
              volume24h: null,
              high24h: null,
              low24h: null,
              timestamp: Date.now(),
              source: 'Yahoo Finance',
              freshness: 'UNAVAILABLE',
              marketStatus: 'DISCONNECTED',
              errorMessage: err instanceof Error ? err.message : 'Source indisponible',
            });
          }
        }),
      );
    }
    if (successCount > 0) {
      this.health.connected = true;
      this.health.lastSuccessAt = Date.now();
      this.health.latencyMs = Date.now() - t0;
      this.health.lastError = null;
    } else {
      this.health.connected = false;
    }
  }

  async fetchSingleQuote(asset: Asset): Promise<Quote | null> {
    const url = `${YAHOO_BASE}/${encodeURIComponent(asset.providerSymbol)}?interval=1m&range=1d`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6500),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      chart?: {
        result?: Array<{
          meta?: Record<string, unknown>;
          indicators?: { quote?: Array<{ volume?: Array<number | null> }> };
        }>;
      };
    };

    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') {
      throw new Error('Donnée absente');
    }

    const price = Number(meta.regularMarketPrice);
    const prevClose = Number(meta.chartPreviousClose ?? meta.previousClose ?? price);
    const change = price - prevClose;
    const changePct = prevClose > 0 ? (change / prevClose) * 100 : 0;

    const regTimeSec = Number(meta.regularMarketTime || 0);
    const nowSec = Math.floor(Date.now() / 1000);
    const ageSec = regTimeSec > 0 ? Math.max(0, nowSec - regTimeSec) : 0;

    const rawState = String(meta.marketState || '').toUpperCase();
    let marketStatus: MarketStatus = 'OPEN';
    let freshness: DataFreshness = 'REALTIME';

    if (rawState === 'CLOSED' || rawState === 'POSTPOST' || rawState === 'PREPRE') {
      marketStatus = 'CLOSED';
      freshness = 'HISTORICAL';
    } else if (rawState === 'PRE') {
      marketStatus = 'PRE_MARKET';
      freshness = ageSec <= 120 ? 'REALTIME' : 'DELAYED';
    } else if (rawState === 'POST') {
      marketStatus = 'AFTER_HOURS';
      freshness = ageSec <= 120 ? 'REALTIME' : 'DELAYED';
    } else {
      marketStatus = ageSec > 1800 && asset.category !== 'forex' ? 'CLOSED' : 'OPEN';
      freshness = ageSec <= 90 ? 'REALTIME' : ageSec <= 1800 ? 'DELAYED' : 'HISTORICAL';
    }

    const halfSpread = (price * (asset.defaultSpreadBps / 10000)) / 2;
    const rawBid = typeof meta.bid === 'number' && meta.bid > 0 ? meta.bid : price - halfSpread;
    const rawAsk = typeof meta.ask === 'number' && meta.ask > 0 ? meta.ask : price + halfSpread;
    const bid = Number(rawBid.toFixed(asset.decimals));
    const ask = Number(Math.max(rawAsk, bid + asset.tickSize).toFixed(asset.decimals));
    const spread = Number((ask - bid).toFixed(asset.decimals));

    return {
      symbol: asset.symbol,
      price,
      bid,
      ask,
      spread,
      spreadBps: price > 0 ? (spread / price) * 10000 : asset.defaultSpreadBps,
      change24h: change,
      changePct24h: changePct,
      volume24h: typeof meta.regularMarketVolume === 'number' ? meta.regularMarketVolume : null,
      high24h: typeof meta.regularMarketDayHigh === 'number' ? meta.regularMarketDayHigh : null,
      low24h: typeof meta.regularMarketDayLow === 'number' ? meta.regularMarketDayLow : null,
      timestamp: regTimeSec > 0 ? regTimeSec * 1000 : Date.now(),
      source: 'Yahoo Finance',
      freshness,
      marketStatus,
      delayedBySeconds: ageSec,
    };
  }

  async fetchCandles(params: {
    providerSymbol: string;
    timeframe: Timeframe;
    startTimeMs?: number;
    endTimeMs?: number;
  }): Promise<Candle[]> {
    const mapped = mapTimeframeToYahoo(params.timeframe);
    const qs = new URLSearchParams({ interval: mapped.interval });
    if (params.startTimeMs && params.endTimeMs) {
      qs.set('period1', String(Math.floor(params.startTimeMs / 1000)));
      qs.set('period2', String(Math.floor(params.endTimeMs / 1000)));
    } else {
      qs.set('range', mapped.defaultRange);
    }

    const url = `${YAHOO_BASE}/${encodeURIComponent(params.providerSymbol)}?${qs.toString()}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8500),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) throw new Error(`Yahoo chart HTTP ${res.status}`);

    const json = (await res.json()) as {
      chart?: {
        result?: Array<{
          timestamp?: number[];
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
      };
    };

    const r = json?.chart?.result?.[0];
    const tsList = r?.timestamp || [];
    const q = r?.indicators?.quote?.[0];
    if (!q || tsList.length === 0) return [];

    const candles: Candle[] = [];
    for (let i = 0; i < tsList.length; i++) {
      const o = q.open?.[i];
      const h = q.high?.[i];
      const l = q.low?.[i];
      const c = q.close?.[i];
      if (o == null || h == null || l == null || c == null) continue;
      candles.push({
        time: tsList[i],
        open: Number(o),
        high: Number(h),
        low: Number(l),
        close: Number(c),
        volume: Number(q.volume?.[i] ?? 0),
      });
    }

    if (mapped.resampleHours) {
      return resampleCandles(candles, mapped.resampleHours * 3600);
    }
    return candles;
  }
}
