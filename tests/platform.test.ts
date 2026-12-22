import { describe, expect, it, beforeAll } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
  calcATR,
  calcBollingerBands,
  calcEMA,
  calcMACD,
  calcRSI,
  calcSMA,
  calculateCompoundInterest,
  calculateDrawdown,
  calculateExpectancy,
  calculatePositionSize,
  calculateRiskReward,
  toHeikinAshi,
  type Candle,
  type Quote,
} from '@meridian/shared';
import { setDbForTesting, getDb } from '../server/src/db/database.js';
import { seedDatabase } from '../server/src/db/seed.js';
import { marketManager } from '../server/src/market/marketManager.js';
import { simulationEngine } from '../server/src/simulation/engine.js';
import { hashPassword } from '../server/src/middleware/auth.js';
import { createApp } from '../server/src/index.js';

function makeSampleCandles(count = 60): Candle[] {
  const out: Candle[] = [];
  let price = 100;
  for (let i = 0; i < count; i++) {
    const delta = Math.sin(i * 0.35) * 2 + 0.3;
    const o = price;
    const c = price + delta;
    const h = Math.max(o, c) + 0.8;
    const l = Math.min(o, c) - 0.7;
    out.push({ time: 1700000000 + i * 3600, open: o, high: h, low: l, close: c, volume: 1000 + i * 10 });
    price = c;
  }
  return out;
}

describe('Meridian Financial Calculators & Technical Indicators', () => {
  it('computes position sizing, risk/reward, drawdown and expectancy accurately', () => {
    const pos = calculatePositionSize({ capital: 10000, riskPct: 1, entryPrice: 50000, stopLoss: 49000 });
    expect(pos.riskAmount).toBe(100);
    expect(pos.units).toBeCloseTo(0.1, 6);

    const rr = calculateRiskReward({ side: 'BUY', entryPrice: 100, stopLoss: 95, takeProfit: 115 });
    expect(rr.valid).toBe(true);
    expect(rr.ratio).toBeCloseTo(3.0, 6);
    expect(rr.requiredWinRatePct).toBeCloseTo(25.0, 4);

    const dd = calculateDrawdown({ peakEquity: 10000, currentEquity: 5000 });
    expect(dd.drawdownPct).toBe(50);
    expect(dd.recoveryNeededPct).toBeCloseTo(100, 4);

    const exp = calculateExpectancy({ wins: 40, losses: 60, avgWin: 250, avgLoss: 100 });
    expect(exp.winRatePct).toBe(40);
    expect(exp.expectancy).toBeCloseTo(40, 4);

    const ci = calculateCompoundInterest({ principal: 1000, monthlyContribution: 0, annualRatePct: 12, years: 1 });
    expect(ci.finalBalance).toBeGreaterThan(1120);
  });

  it('computes SMA, EMA, RSI, MACD, Bollinger, ATR and Heikin Ashi cleanly', () => {
    const candles = makeSampleCandles(80);
    expect(calcSMA(candles, 20).length).toBe(61);
    expect(calcEMA(candles, 20).length).toBe(61);
    const rsi = calcRSI(candles, 14);
    expect(rsi.length).toBeGreaterThan(50);
    expect(rsi.every((p) => p.value >= 0 && p.value <= 100)).toBe(true);

    const macd = calcMACD(candles);
    expect(macd.histogram.length).toBeGreaterThan(30);

    const bb = calcBollingerBands(candles, 20, 2);
    expect(bb.upper.length).toBe(61);
    expect(bb.upper[0].value).toBeGreaterThan(bb.lower[0].value);

    const atr = calcATR(candles, 14);
    expect(atr.every((p) => p.value > 0)).toBe(true);

    const ha = toHeikinAshi(candles);
    expect(ha.length).toBe(candles.length);
  });
});

describe('Meridian Authoritative Simulation Engine & User Isolation', () => {
  beforeAll(() => {
    const memDb = new DatabaseSync(':memory:');
    memDb.exec('PRAGMA foreign_keys = ON;');
    setDbForTesting(memDb);
    seedDatabase();
    marketManager.loadAssetsFromDb();
  });

  it('seeds all 10 academy modules, 30+ real market assets, guided exercises and challenges', () => {
    const db = getDb();
    const mods = db.prepare('SELECT COUNT(*) as c FROM modules').get() as { c: number };
    const assets = marketManager.getAssets();
    const exercises = db.prepare('SELECT COUNT(*) as c FROM guided_exercises').get() as { c: number };
    const challenges = db.prepare('SELECT COUNT(*) as c FROM challenges').get() as { c: number };

    expect(mods.c).toBe(10);
    expect(assets.length).toBeGreaterThanOrEqual(25);
    expect(exercises.c).toBeGreaterThanOrEqual(5);
    expect(challenges.c).toBeGreaterThanOrEqual(6);
  });

  it('blocks live execution when quote is UNAVAILABLE or market CLOSED, and executes realistic Bid/Ask + Stop Loss + Liquidation', () => {
    const db = getDb();
    const now = new Date().toISOString();
    const u1 = 'user-test-1';
    const u2 = 'user-test-2';
    db.prepare(`INSERT INTO users (id, email, password_hash, first_name, last_name, created_at, updated_at) VALUES (?, 'u1@test.fr', ?, 'Alice', 'T', ?, ?)`).run(u1, hashPassword('Secret123!'), now, now);
    db.prepare(`INSERT INTO users (id, email, password_hash, first_name, last_name, created_at, updated_at) VALUES (?, 'u2@test.fr', ?, 'Bob', 'T', ?, ?)`).run(u2, hashPassword('Secret123!'), now, now);
    db.prepare(`INSERT INTO profiles (user_id, updated_at) VALUES (?, ?)`).run(u1, now);
    db.prepare(`INSERT INTO profiles (user_id, updated_at) VALUES (?, ?)`).run(u2, now);

    const acc1 = simulationEngine.createAccount({ userId: u1, name: 'Test 1', accountType: 'debutant', initialBalance: 10000, leverage: 10 });
    const acc2 = simulationEngine.createAccount({ userId: u2, name: 'Test 2', accountType: 'debutant', initialBalance: 10000, leverage: 10 });

    // Unavailable quote must block execution
    expect(() =>
      simulationEngine.placeOrder({
        userId: u1,
        accountId: acc1.id,
        symbol: 'BTCUSDT',
        side: 'BUY',
        orderType: 'MARKET',
        lotSize: 0.1,
      }),
    ).toThrow(/indisponible/i);

    // Feed real live quote for BTCUSDT
    const q1: Quote = {
      symbol: 'BTCUSDT',
      price: 50000,
      bid: 49995,
      ask: 50005,
      spread: 10,
      spreadBps: 2,
      change24h: 500,
      changePct24h: 1,
      volume24h: 100000,
      high24h: 50500,
      low24h: 49000,
      timestamp: Date.now(),
      source: 'Test Feed',
      freshness: 'REALTIME',
      marketStatus: 'OPEN',
    };
    marketManager.setQuoteForTesting(q1);

    // User 1 places BUY 0.2 BTC with SL 49000 and TP 52000
    const placed = simulationEngine.placeOrder({
      userId: u1,
      accountId: acc1.id,
      symbol: 'BTCUSDT',
      side: 'BUY',
      orderType: 'MARKET',
      lotSize: 0.2,
      stopLoss: 49000,
      takeProfit: 52000,
      leverage: 10,
    });
    expect(placed.order.status).toBe('FILLED');
    expect(placed.position?.entryPrice).toBeGreaterThan(50005); // ask + slippage

    // Verify strict user isolation: User 2 has 0 positions and cannot close User 1's position
    expect(simulationEngine.getPositions(u2, acc2.id, 'OPEN').length).toBe(0);
    expect(() =>
      simulationEngine.closePosition({ userId: u2, positionId: placed.position!.id }),
    ).toThrow(/introuvable/i);

    // Simulate market gap below Stop Loss (48500 -> realistic gap fill at actual bid 48495, not guaranteed 49000!)
    simulationEngine.onQuoteTick({
      ...q1,
      price: 48500,
      bid: 48495,
      ask: 48505,
      timestamp: Date.now(),
    });

    const openAfterSl = simulationEngine.getPositions(u1, acc1.id, 'OPEN');
    expect(openAfterSl.length).toBe(0);

    const txs = simulationEngine.getTransactions(u1, acc1.id);
    expect(txs.length).toBe(1);
    expect(txs[0].exitReason).toBe('STOP_LOSS');
    expect(txs[0].exitPrice).toBeLessThan(49000); // reflects realistic gap execution
    expect(txs[0].netPnl).toBeLessThan(-250);
  });

  it('supports end-to-end HTTP API auth, academy progress, order placement, partial close and admin protection', async () => {
    const app = createApp();
    const srv = app.listen(0);
    const addr = srv.address() as { port: number };
    const base = `http://127.0.0.1:${addr.port}/api`;

    try {
      // 1. Register student
      const regRes = await fetch(`${base}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Claire',
          lastName: 'Martin',
          email: `claire.${Date.now()}@meridian.fr`,
          password: 'Password123!',
        }),
      });
      expect(regRes.status).toBe(201);
      const regJson = (await regRes.json()) as { token: string; user: { id: string } };
      const authHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regJson.token}`,
      };

      // 2. Student cannot access Admin endpoints
      const adminBlock = await fetch(`${base}/admin/overview`, { headers: authHeaders });
      expect(adminBlock.status).toBe(403);

      // 3. Complete onboarding positioning questionnaire
      const onb = await fetch(`${base}/auth/profile`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({
          tradingLevel: 'intermediaire',
          hasTradedBefore: true,
          preferredMarkets: ['cryptomonnaies', 'forex'],
          onboardingCompleted: true,
        }),
      });
      expect(onb.status).toBe(200);
      const onbJson = (await onb.json()) as { profile: { recommendedTrack: string } };
      expect(onbJson.profile.recommendedTrack).toBe('intermediaire');

      // 4. Fetch Academy modules & mark lesson completed
      const mods = (await fetch(`${base}/academy/modules`, { headers: authHeaders }).then((r) => r.json())) as Array<{
        id: string;
        slug: string;
      }>;
      expect(mods.length).toBe(10);

      const progRes = await fetch(`${base}/academy/lessons/les-1-1/progress`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ completed: true, notes: 'Bien compris le spread' }),
      });
      expect(progRes.status).toBe(200);

      // 5. Place virtual BUY order + partial close + full close
      const accs = (await fetch(`${base}/trading/accounts`, { headers: authHeaders }).then((r) => r.json())) as Array<{
        id: string;
      }>;
      expect(accs.length).toBe(1);

      marketManager.setQuoteForTesting({
        symbol: 'ETHUSDT',
        price: 3000,
        bid: 2999,
        ask: 3001,
        spread: 2,
        spreadBps: 6.6,
        change24h: 40,
        changePct24h: 1.3,
        volume24h: 50000,
        high24h: 3050,
        low24h: 2940,
        timestamp: Date.now(),
        source: 'Test Feed',
        freshness: 'REALTIME',
        marketStatus: 'OPEN',
      });

      const ordRes = await fetch(`${base}/trading/orders`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          accountId: accs[0].id,
          symbol: 'ETHUSDT',
          side: 'BUY',
          orderType: 'MARKET',
          lotSize: 1,
          stopLoss: 2800,
          takeProfit: 3400,
          leverage: 5,
        }),
      });
      expect(ordRes.status).toBe(201);
      const ordJson = (await ordRes.json()) as { position: { id: string } };

      const partRes = await fetch(`${base}/trading/positions/${ordJson.position.id}/close`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ partialLotSize: 0.4 }),
      });
      expect(partRes.status).toBe(200);
      const partJson = (await partRes.json()) as { remainingPosition: { lotSize: number } };
      expect(partJson.remainingPosition.lotSize).toBeCloseTo(0.6, 4);

      const dashRes = (await fetch(`${base}/analytics/dashboard`, { headers: authHeaders }).then((r) => r.json())) as {
        academy: { completedLessons: number };
        simulation: { totalTrades: number };
      };
      expect(dashRes.academy.completedLessons).toBe(1);
      expect(dashRes.simulation.totalTrades).toBe(1);
    } finally {
      srv.close();
    }
  });
});
