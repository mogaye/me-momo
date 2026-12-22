import WebSocket from 'ws';
import type { Asset, Candle, Quote, Timeframe } from '@meridian/shared';

const BINANCE_REST = 'https://api.binance.com/api/v3';
const BINANCE_WS = 'wss://stream.binance.com:9443/stream';

export interface ProviderHealth {
  name: string;
  connected: boolean;
  lastSuccessAt: number | null;
  lastError: string | null;
  reconnectCount: number;
  latencyMs: number | null;
}

export class BinanceAdapter {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private stopped = false;
  private assetsByProviderSymbol = new Map<string, Asset>();
  private lastTickUpdateId = new Map<string, number>();
  private quotes = new Map<string, Quote>();
  private onQuote: (quote: Quote) => void;
  public health: ProviderHealth = {
    name: 'Binance (Crypto Temps Réel)',
    connected: false,
    lastSuccessAt: null,
    lastError: null,
    reconnectCount: 0,
    latencyMs: null,
  };

  constructor(assets: Asset[], onQuote: (quote: Quote) => void) {
    this.onQuote = onQuote;
    for (const a of assets) {
      if (a.provider === 'binance' && a.active) {
        this.assetsByProviderSymbol.set(a.providerSymbol.toUpperCase(), a);
      }
    }
  }

  async start() {
    this.stopped = false;
    await this.bootstrapRestTickers();
    this.connectWs();
  }

  stop() {
    this.stopped = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.health.connected = false;
  }

  async bootstrapRestTickers() {
    const symbols = Array.from(this.assetsByProviderSymbol.keys());
    if (symbols.length === 0) return;
    const t0 = Date.now();
    try {
      const encoded = encodeURIComponent(JSON.stringify(symbols));
      const res = await fetch(`${BINANCE_REST}/ticker/24hr?symbols=${encoded}`, {
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as Array<Record<string, string>>;
      this.health.latencyMs = Date.now() - t0;
      this.health.lastSuccessAt = Date.now();
      this.health.lastError = null;

      for (const r of rows) {
        const asset = this.assetsByProviderSymbol.get(String(r.symbol).toUpperCase());
        if (!asset) continue;
        const price = Number(r.lastPrice);
        const bid = Number(r.bidPrice) || price;
        const ask = Number(r.askPrice) || price;
        const spread = Math.max(0, ask - bid);
        const quote: Quote = {
          symbol: asset.symbol,
          price,
          bid,
          ask,
          spread,
          spreadBps: price > 0 ? (spread / price) * 10000 : 0,
          change24h: Number(r.priceChange) || 0,
          changePct24h: Number(r.priceChangePercent) || 0,
          volume24h: Number(r.quoteVolume) || Number(r.volume) || 0,
          high24h: Number(r.highPrice) || null,
          low24h: Number(r.lowPrice) || null,
          timestamp: Date.now(),
          source: 'Binance Spot REST',
          freshness: 'REALTIME',
          marketStatus: 'OPEN',
        };
        this.quotes.set(asset.symbol, quote);
        this.onQuote(quote);
      }
    } catch (err) {
      this.health.lastError = err instanceof Error ? err.message : 'Erreur REST Binance';
    }
  }

  private connectWs() {
    if (this.stopped) return;
    const streams: string[] = [];
    for (const sym of this.assetsByProviderSymbol.keys()) {
      const low = sym.toLowerCase();
      streams.push(`${low}@bookTicker`, `${low}@ticker`);
    }
    if (streams.length === 0) return;

    const url = `${BINANCE_WS}?streams=${streams.join('/')}`;
    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.on('open', () => {
        this.health.connected = true;
        this.health.lastError = null;
        this.health.lastSuccessAt = Date.now();
      });

      ws.on('message', (raw) => {
        try {
          const parsed = JSON.parse(raw.toString()) as { stream?: string; data?: Record<string, unknown> };
          const data = parsed.data;
          if (!data || !data.s) return;
          const pSym = String(data.s).toUpperCase();
          const asset = this.assetsByProviderSymbol.get(pSym);
          if (!asset) return;

          const existing = this.quotes.get(asset.symbol);
          const now = Date.now();

          if (parsed.stream?.endsWith('@bookTicker')) {
            const u = Number(data.u || 0);
            const prevU = this.lastTickUpdateId.get(asset.symbol) || 0;
            if (u > 0 && u <= prevU) return; // deduplicate out-of-order ticks
            if (u > 0) this.lastTickUpdateId.set(asset.symbol, u);

            const bid = Number(data.b);
            const ask = Number(data.a);
            if (!Number.isFinite(bid) || !Number.isFinite(ask) || bid <= 0 || ask <= 0) return;
            const mid = (bid + ask) / 2;
            const spread = Math.max(0, ask - bid);

            const quote: Quote = {
              symbol: asset.symbol,
              price: existing ? existing.price : mid,
              bid,
              ask,
              spread,
              spreadBps: mid > 0 ? (spread / mid) * 10000 : 0,
              change24h: existing?.change24h ?? 0,
              changePct24h: existing?.changePct24h ?? 0,
              volume24h: existing?.volume24h ?? null,
              high24h: existing?.high24h ?? null,
              low24h: existing?.low24h ?? null,
              timestamp: now,
              source: 'Binance WebSocket',
              freshness: 'REALTIME',
              marketStatus: 'OPEN',
            };
            this.quotes.set(asset.symbol, quote);
            this.health.lastSuccessAt = now;
            this.onQuote(quote);
          } else if (parsed.stream?.endsWith('@ticker')) {
            const price = Number(data.c);
            if (!Number.isFinite(price) || price <= 0) return;
            const bid = existing?.bid ?? price;
            const ask = existing?.ask ?? price;
            const spread = Math.max(0, ask - bid);
            const quote: Quote = {
              symbol: asset.symbol,
              price,
              bid,
              ask,
              spread,
              spreadBps: price > 0 ? (spread / price) * 10000 : 0,
              change24h: Number(data.p) || 0,
              changePct24h: Number(data.P) || 0,
              volume24h: Number(data.q) || Number(data.v) || null,
              high24h: Number(data.h) || null,
              low24h: Number(data.l) || null,
              timestamp: now,
              source: 'Binance WebSocket',
              freshness: 'REALTIME',
              marketStatus: 'OPEN',
            };
            this.quotes.set(asset.symbol, quote);
            this.health.lastSuccessAt = now;
            this.onQuote(quote);
          }
        } catch {
          // ignore malformed tick
        }
      });

      ws.on('close', () => {
        this.health.connected = false;
        this.scheduleReconnect();
      });

      ws.on('error', (err) => {
        this.health.connected = false;
        this.health.lastError = err.message;
        try {
          ws.close();
        } catch {
          // ignore
        }
      });
    } catch (err) {
      this.health.connected = false;
      this.health.lastError = err instanceof Error ? err.message : 'Erreur WebSocket Binance';
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.stopped || this.reconnectTimer) return;
    this.health.reconnectCount += 1;
    const delayMs = Math.min(30_000, 1500 * Math.pow(1.5, Math.min(this.health.reconnectCount, 6)));
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connectWs();
    }, delayMs);
  }

  async fetchCandles(params: {
    providerSymbol: string;
    timeframe: Timeframe;
    limit?: number;
    startTimeMs?: number;
    endTimeMs?: number;
  }): Promise<Candle[]> {
    const qs = new URLSearchParams({
      symbol: params.providerSymbol.toUpperCase(),
      interval: params.timeframe,
      limit: String(Math.min(1000, params.limit ?? 500)),
    });
    if (params.startTimeMs) qs.set('startTime', String(params.startTimeMs));
    if (params.endTimeMs) qs.set('endTime', String(params.endTimeMs));

    const res = await fetch(`${BINANCE_REST}/klines?${qs.toString()}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Binance klines HTTP ${res.status}`);
    }
    const raw = (await res.json()) as Array<[number, string, string, string, string, string]>;
    return raw.map((k) => ({
      time: Math.floor(k[0] / 1000),
      open: Number(k[1]),
      high: Number(k[2]),
      low: Number(k[3]),
      close: Number(k[4]),
      volume: Number(k[5]),
    }));
  }
}
