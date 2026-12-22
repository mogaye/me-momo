import type { Asset, Candle, Quote, Timeframe } from '@meridian/shared';
import { getDb } from '../db/database.js';
import { BinanceAdapter, type ProviderHealth } from './adapters/binanceAdapter.js';
import { YahooAdapter } from './adapters/yahooAdapter.js';
import { FrankfurterAdapter } from './adapters/frankfurterAdapter.js';

export interface ProviderLogEntry {
  timestamp: string;
  provider: string;
  level: 'info' | 'warn' | 'error';
  message: string;
}

class MarketManager {
  private assets = new Map<string, Asset>();
  private quotes = new Map<string, Quote>();
  private listeners = new Set<(quote: Quote) => void>();
  private binance: BinanceAdapter | null = null;
  private yahoo: YahooAdapter | null = null;
  private frankfurter = new FrankfurterAdapter();
  private started = false;
  private logs: ProviderLogEntry[] = [];
  private candleCache = new Map<string, { fetchedAt: number; candles: Candle[] }>();
  private lastRestQuotesFetchAt = 0;
  private refreshingQuotesPromise: Promise<void> | null = null;

  private handleIncomingQuote = (quote: Quote) => {
    this.quotes.set(quote.symbol, quote);
    for (const fn of this.listeners) {
      try {
        fn(quote);
      } catch {
        // isolate subscriber failures
      }
    }
  };

  isRunning(): boolean {
    return this.started;
  }

  ensureAdapters() {
    if (this.assets.size === 0) this.loadAssetsFromDb();
    const assets = Array.from(this.assets.values());
    if (!this.binance) {
      this.binance = new BinanceAdapter(assets, this.handleIncomingQuote);
    }
    if (!this.yahoo) {
      this.yahoo = new YahooAdapter(assets, this.handleIncomingQuote);
    }
  }

  async ensureFreshQuotes() {
    this.ensureAdapters();
    if (this.started && this.quotes.size > 0) return;
    if (Date.now() - this.lastRestQuotesFetchAt < 12_000 && this.quotes.size > 0) return;
    if (!this.refreshingQuotesPromise) {
      this.refreshingQuotesPromise = (async () => {
        try {
          await Promise.allSettled([
            this.binance?.bootstrapRestTickers(),
            this.yahoo?.pollAllQuotes(),
          ]);
          this.lastRestQuotesFetchAt = Date.now();
        } finally {
          this.refreshingQuotesPromise = null;
        }
      })();
    }
    await this.refreshingQuotesPromise;
  }

  async ensureFreshQuote(symbol: string) {
    this.ensureAdapters();
    const asset = this.getAsset(symbol);
    if (!asset) return;
    const existing = this.quotes.get(asset.symbol);
    if (existing && Date.now() - existing.timestamp < 10_000 && existing.freshness !== 'UNAVAILABLE') return;
    if (asset.provider === 'binance' && this.binance) {
      await this.binance.bootstrapRestTickers();
    } else if (asset.provider === 'yahoo' && this.yahoo) {
      try {
        const q = await this.yahoo.fetchSingleQuote(asset);
        if (q) this.handleIncomingQuote(q);
      } catch {
        // leave unavailable so execution fails safely
      }
    }
  }

  async ensureEcbRates() {
    if (!this.frankfurter.latest || Date.now() - this.frankfurter.latest.fetchedAt > 30 * 60_000) {
      await this.frankfurter.fetchLatest();
    }
    return this.frankfurter.latest;
  }

  loadAssetsFromDb(): Asset[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM assets WHERE active = 1 ORDER BY category, symbol').all() as Array<
      Record<string, unknown>
    >;
    this.assets.clear();
    const list: Asset[] = rows.map((r) => {
      const asset: Asset = {
        symbol: String(r.symbol),
        displaySymbol: String(r.display_symbol),
        name: String(r.name),
        category: r.category as Asset['category'],
        provider: r.provider as Asset['provider'],
        providerSymbol: String(r.provider_symbol),
        baseCurrency: String(r.base_currency),
        quoteCurrency: String(r.quote_currency),
        tickSize: Number(r.tick_size),
        decimals: Number(r.decimals),
        minLot: Number(r.min_lot),
        lotStep: Number(r.lot_step),
        contractSize: Number(r.contract_size),
        pipSize: Number(r.pip_size),
        defaultSpreadBps: Number(r.default_spread_bps),
        maxLeverage: Number(r.max_leverage),
        supportedTimeframes: JSON.parse(String(r.supported_timeframes_json)) as Timeframe[],
        tradingHoursDesc: String(r.trading_hours_desc),
        active: Boolean(r.active),
      };
      this.assets.set(asset.symbol, asset);
      return asset;
    });
    return list;
  }

  async start() {
    if (this.started) return;
    this.started = true;
    const assets = this.loadAssetsFromDb();

    this.binance = new BinanceAdapter(assets, this.handleIncomingQuote);
    this.yahoo = new YahooAdapter(assets, this.handleIncomingQuote);

    this.addLog('MarketManager', 'info', `Démarrage flux marché (${assets.length} instruments actifs)`);
    await Promise.allSettled([
      this.binance.start(),
      this.yahoo.start(15_000),
      this.frankfurter.fetchLatest(),
    ]);
  }

  stop() {
    this.started = false;
    this.binance?.stop();
    this.yahoo?.stop();
  }

  async restartProviders() {
    this.stop();
    this.candleCache.clear();
    await this.start();
  }

  onQuote(fn: (quote: Quote) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getAssets(): Asset[] {
    if (this.assets.size === 0) this.loadAssetsFromDb();
    return Array.from(this.assets.values());
  }

  getAsset(symbol: string): Asset | undefined {
    if (this.assets.size === 0) this.loadAssetsFromDb();
    return this.assets.get(symbol.toUpperCase());
  }

  getQuotes(): Quote[] {
    return Array.from(this.quotes.values());
  }

  getQuote(symbol: string): Quote | undefined {
    return this.quotes.get(symbol.toUpperCase());
  }

  setQuoteForTesting(quote: Quote) {
    this.quotes.set(quote.symbol, quote);
    for (const fn of this.listeners) fn(quote);
  }

  validateLiveExecution(symbol: string): { ok: true; quote: Quote; asset: Asset } | { ok: false; reason: string } {
    const asset = this.getAsset(symbol);
    if (!asset) return { ok: false, reason: `Instrument inconnu : ${symbol}` };

    const quote = this.quotes.get(asset.symbol);
    if (!quote || quote.freshness === 'UNAVAILABLE' || quote.price <= 0) {
      return {
        ok: false,
        reason: `Source de données indisponible pour ${asset.displaySymbol}. Exécution en direct bloquée par sécurité.`,
      };
    }

    if (quote.marketStatus === 'DISCONNECTED') {
      return {
        ok: false,
        reason: `Connexion au fournisseur perdue pour ${asset.displaySymbol}. Reconnexion en cours...`,
      };
    }

    if (quote.marketStatus === 'CLOSED') {
      return {
        ok: false,
        reason: `Le marché ${asset.displaySymbol} est actuellement fermé (${asset.tradingHoursDesc}). Utilisez le Mode Replay pour vous entraîner hors séance ou tradez les cryptomonnaies ouvertes 24/7.`,
      };
    }

    const db = getDb();
    const cfgRow = db.prepare("SELECT value_json FROM simulator_config WHERE key = 'max_quote_staleness_ms'").get() as
      | { value_json: string }
      | undefined;
    const maxStaleMs = cfgRow ? Number(JSON.parse(cfgRow.value_json)) : 180_000;

    if (quote.freshness === 'REALTIME' && Date.now() - quote.timestamp > maxStaleMs && asset.provider === 'binance') {
      return {
        ok: false,
        reason: `Flux temps réel obsolète pour ${asset.displaySymbol} (dernière mise à jour trop ancienne).`,
      };
    }

    return { ok: true, quote, asset };
  }

  async getCandles(params: {
    symbol: string;
    timeframe: Timeframe;
    limit?: number;
    startTimeMs?: number;
    endTimeMs?: number;
  }): Promise<{ candles: Candle[]; source: string; freshness: Quote['freshness'] | 'HISTORICAL' }> {
    const asset = this.getAsset(params.symbol);
    if (!asset) throw new Error(`Instrument inconnu: ${params.symbol}`);
    this.ensureAdapters();

    if (!asset.supportedTimeframes.includes(params.timeframe)) {
      throw new Error(`Unité de temps ${params.timeframe} non disponible pour ${asset.displaySymbol}`);
    }

    const cacheKey = `${asset.symbol}:${params.timeframe}:${params.startTimeMs || ''}:${params.endTimeMs || ''}:${params.limit || ''}`;
    const cached = this.candleCache.get(cacheKey);
    const cacheTtl = params.timeframe === '1s' ? 1500 : params.timeframe === '1m' ? 8000 : 25_000;
    if (cached && Date.now() - cached.fetchedAt < cacheTtl) {
      return {
        candles: cached.candles,
        source: asset.provider === 'binance' ? 'Binance Spot' : 'Yahoo Finance',
        freshness: params.startTimeMs ? 'HISTORICAL' : this.quotes.get(asset.symbol)?.freshness ?? 'REALTIME',
      };
    }

    let candles: Candle[] = [];
    let sourceName = asset.provider === 'binance' ? 'Binance Spot' : 'Yahoo Finance';

    try {
      if (asset.provider === 'binance' && this.binance) {
        candles = await this.binance.fetchCandles({
          providerSymbol: asset.providerSymbol,
          timeframe: params.timeframe,
          limit: params.limit ?? 400,
          startTimeMs: params.startTimeMs,
          endTimeMs: params.endTimeMs,
        });
      } else if (asset.provider === 'yahoo' && this.yahoo) {
        candles = await this.yahoo.fetchCandles({
          providerSymbol: asset.providerSymbol,
          timeframe: params.timeframe,
          startTimeMs: params.startTimeMs,
          endTimeMs: params.endTimeMs,
        });
        if (params.limit && candles.length > params.limit) {
          candles = candles.slice(-params.limit);
        }
      }

      if (candles.length > 0) {
        this.persistCandles(asset.symbol, params.timeframe, candles, sourceName);
        this.candleCache.set(cacheKey, { fetchedAt: Date.now(), candles });
      }
      return {
        candles,
        source: sourceName,
        freshness: params.startTimeMs ? 'HISTORICAL' : this.quotes.get(asset.symbol)?.freshness ?? 'REALTIME',
      };
    } catch (err) {
      this.addLog(
        sourceName,
        'error',
        `Échec chargement bougies ${asset.symbol} (${params.timeframe}): ${err instanceof Error ? err.message : 'Erreur'}`,
      );
      // Try persisted historical SQLite cache clearly tagged HISTORICAL
      const dbCandles = this.loadCandlesFromDb(asset.symbol, params.timeframe, params.limit ?? 400);
      if (dbCandles.length > 0) {
        return { candles: dbCandles, source: `${sourceName} (Cache Historique Local)`, freshness: 'HISTORICAL' };
      }
      throw err;
    }
  }

  private persistCandles(symbol: string, timeframe: Timeframe, candles: Candle[], source: string) {
    try {
      const db = getDb();
      const now = new Date().toISOString();
      const stmt = db.prepare(`
        INSERT INTO market_data (symbol, timeframe, ts, open, high, low, close, volume, source, freshness, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'HISTORICAL', ?)
        ON CONFLICT(symbol, timeframe, ts) DO UPDATE SET
          open = excluded.open,
          high = excluded.high,
          low = excluded.low,
          close = excluded.close,
          volume = excluded.volume,
          updated_at = excluded.updated_at
      `);
      db.exec('BEGIN');
      for (const c of candles.slice(-300)) {
        stmt.run(symbol, timeframe, c.time, c.open, c.high, c.low, c.close, c.volume, source, now);
      }
      db.exec('COMMIT');
    } catch {
      try {
        getDb().exec('ROLLBACK');
      } catch {
        // ignore
      }
    }
  }

  private loadCandlesFromDb(symbol: string, timeframe: Timeframe, limit: number): Candle[] {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT ts as time, open, high, low, close, volume
         FROM market_data WHERE symbol = ? AND timeframe = ?
         ORDER BY ts DESC LIMIT ?`,
      )
      .all(symbol, timeframe, limit) as unknown as Candle[];
    return rows.reverse();
  }

  getProvidersHealth(): ProviderHealth[] {
    return [
      this.binance?.health ?? {
        name: 'Binance',
        connected: false,
        lastSuccessAt: null,
        lastError: 'Non démarré',
        reconnectCount: 0,
        latencyMs: null,
      },
      this.yahoo?.health ?? {
        name: 'Yahoo Finance',
        connected: false,
        lastSuccessAt: null,
        lastError: 'Non démarré',
        reconnectCount: 0,
        latencyMs: null,
      },
      this.frankfurter.health,
    ];
  }

  getEcbRates() {
    return this.frankfurter.latest;
  }

  addLog(provider: string, level: 'info' | 'warn' | 'error', message: string) {
    this.logs.unshift({
      timestamp: new Date().toISOString(),
      provider,
      level,
      message,
    });
    if (this.logs.length > 200) this.logs.length = 200;
  }

  getLogs(): ProviderLogEntry[] {
    return this.logs;
  }
}

export const marketManager = new MarketManager();
