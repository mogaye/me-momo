import type { Candle, Quote, Timeframe } from '@meridian/shared';
import { marketManager } from '../market/marketManager.js';
import { simulationEngine } from './engine.js';

export interface ReplaySessionState {
  id: string;
  userId: string;
  accountId: string;
  symbol: string;
  timeframe: Timeframe;
  startDate: string;
  candles: Candle[];
  currentIndex: number;
  source: string;
}

class ReplayManager {
  private sessions = new Map<string, ReplaySessionState>(); // key: userId

  async initSession(params: {
    userId: string;
    accountId: string;
    symbol: string;
    timeframe: Timeframe;
    startDate: string;
  }): Promise<ReplaySessionState> {
    const asset = marketManager.getAsset(params.symbol);
    if (!asset) throw new Error(`Instrument inconnu : ${params.symbol}`);

    const startMs = new Date(params.startDate).getTime();
    if (Number.isNaN(startMs)) throw new Error('Date de début invalide.');
    const endMs = Math.min(Date.now(), startMs + 30 * 24 * 3600 * 1000);

    const data = await marketManager.getCandles({
      symbol: asset.symbol,
      timeframe: params.timeframe,
      limit: 500,
      startTimeMs: startMs,
      endTimeMs: endMs > startMs ? endMs : undefined,
    });

    if (data.candles.length < 25) {
      throw new Error(
        `Pas assez de bougies historiques réelles trouvées pour ${asset.displaySymbol} (${params.timeframe}) à partir de cette date.`,
      );
    }

    const initialIdx = Math.min(data.candles.length - 1, 30);
    const session: ReplaySessionState = {
      id: `${params.userId}:${asset.symbol}:${params.timeframe}`,
      userId: params.userId,
      accountId: params.accountId,
      symbol: asset.symbol,
      timeframe: params.timeframe,
      startDate: params.startDate,
      candles: data.candles,
      currentIndex: initialIdx,
      source: data.source,
    };

    this.sessions.set(params.userId, session);
    return session;
  }

  getSession(userId: string): ReplaySessionState | undefined {
    return this.sessions.get(userId);
  }

  step(userId: string, delta: number): { session: ReplaySessionState; quote: Quote } {
    const session = this.sessions.get(userId);
    if (!session) throw new Error('Aucune session Replay active. Veuillez charger une période historique.');
    const nextIdx = Math.max(10, Math.min(session.candles.length - 1, session.currentIndex + delta));
    session.currentIndex = nextIdx;
    const quote = this.buildReplayQuote(session);
    if (delta > 0) {
      simulationEngine.onQuoteTick(quote, true, session.candles[nextIdx].time);
    }
    return { session, quote };
  }

  buildReplayQuote(session: ReplaySessionState): Quote {
    const asset = marketManager.getAsset(session.symbol)!;
    const candle = session.candles[session.currentIndex];
    const first = session.candles[0];
    const price = candle.close;
    const halfSpread = (price * (asset.defaultSpreadBps / 10000)) / 2;
    const bid = Number((price - halfSpread).toFixed(asset.decimals));
    const ask = Number((price + halfSpread).toFixed(asset.decimals));
    const change = price - first.open;
    return {
      symbol: asset.symbol,
      price,
      bid,
      ask,
      spread: Number((ask - bid).toFixed(asset.decimals)),
      spreadBps: asset.defaultSpreadBps,
      change24h: change,
      changePct24h: first.open > 0 ? (change / first.open) * 100 : 0,
      volume24h: candle.volume,
      high24h: candle.high,
      low24h: candle.low,
      timestamp: candle.time * 1000,
      source: `${session.source} (MODE REPLAY HISTORIQUE)`,
      freshness: 'HISTORICAL',
      marketStatus: 'OPEN',
    };
  }
}

export const replayManager = new ReplayManager();
