import crypto from 'node:crypto';
import {
  calcBollingerBands,
  calcEMA,
  calcMACD,
  calcRSI,
  calcSMA,
  type BacktestRequest,
  type BacktestResult,
  type BacktestTrade,
  type Candle,
  type OrderSide,
} from '@meridian/shared';
import { getDb } from '../db/database.js';
import { marketManager } from '../market/marketManager.js';

function getSignalAtIndex(
  candles: Candle[],
  strategyId: BacktestRequest['strategyId'],
  params: Record<string, number>,
): Map<number, OrderSide> {
  const signals = new Map<number, OrderSide>();

  if (strategyId === 'sma_cross' || strategyId === 'ema_cross') {
    const fastP = Math.max(2, params.fastPeriod ?? 12);
    const slowP = Math.max(fastP + 2, params.slowPeriod ?? 26);
    const fn = strategyId === 'sma_cross' ? calcSMA : calcEMA;
    const fast = new Map(fn(candles, fastP).map((p) => [p.time, p.value]));
    const slow = new Map(fn(candles, slowP).map((p) => [p.time, p.value]));

    for (let i = 1; i < candles.length; i++) {
      const tPrev = candles[i - 1].time;
      const tCur = candles[i].time;
      const f0 = fast.get(tPrev);
      const s0 = slow.get(tPrev);
      const f1 = fast.get(tCur);
      const s1 = slow.get(tCur);
      if (f0 == null || s0 == null || f1 == null || s1 == null) continue;
      if (f0 <= s0 && f1 > s1) signals.set(i, 'BUY');
      else if (f0 >= s0 && f1 < s1) signals.set(i, 'SELL');
    }
  } else if (strategyId === 'rsi_reversion') {
    const period = Math.max(5, params.rsiPeriod ?? 14);
    const oversold = params.oversold ?? 30;
    const overbought = params.overbought ?? 70;
    const rsiMap = new Map(calcRSI(candles, period).map((p) => [p.time, p.value]));

    for (let i = 1; i < candles.length; i++) {
      const r0 = rsiMap.get(candles[i - 1].time);
      const r1 = rsiMap.get(candles[i].time);
      if (r0 == null || r1 == null) continue;
      if (r0 <= oversold && r1 > oversold) signals.set(i, 'BUY');
      else if (r0 >= overbought && r1 < overbought) signals.set(i, 'SELL');
    }
  } else if (strategyId === 'macd_momentum') {
    const fastP = params.fastPeriod ?? 12;
    const slowP = params.slowPeriod ?? 26;
    const sigP = params.signalPeriod ?? 9;
    const m = calcMACD(candles, fastP, slowP, sigP);
    const mMap = new Map(m.macd.map((p) => [p.time, p.value]));
    const sMap = new Map(m.signal.map((p) => [p.time, p.value]));

    for (let i = 1; i < candles.length; i++) {
      const m0 = mMap.get(candles[i - 1].time);
      const s0 = sMap.get(candles[i - 1].time);
      const m1 = mMap.get(candles[i].time);
      const s1 = sMap.get(candles[i].time);
      if (m0 == null || s0 == null || m1 == null || s1 == null) continue;
      if (m0 <= s0 && m1 > s1) signals.set(i, 'BUY');
      else if (m0 >= s0 && m1 < s1) signals.set(i, 'SELL');
    }
  } else if (strategyId === 'bollinger_breakout') {
    const period = params.period ?? 20;
    const mult = params.stdDev ?? 2;
    const bb = calcBollingerBands(candles, period, mult);
    const upMap = new Map(bb.upper.map((p) => [p.time, p.value]));
    const loMap = new Map(bb.lower.map((p) => [p.time, p.value]));

    for (let i = 1; i < candles.length; i++) {
      const cPrev = candles[i - 1];
      const cCur = candles[i];
      const uPrev = upMap.get(cPrev.time);
      const lPrev = loMap.get(cPrev.time);
      const uCur = upMap.get(cCur.time);
      const lCur = loMap.get(cCur.time);
      if (uPrev == null || lPrev == null || uCur == null || lCur == null) continue;
      if (cPrev.close <= uPrev && cCur.close > uCur) signals.set(i, 'BUY');
      else if (cPrev.close >= lPrev && cCur.close < lCur) signals.set(i, 'SELL');
    }
  } else if (strategyId === 'sr_breakout') {
    const lookback = Math.max(5, params.lookback ?? 20);
    for (let i = lookback; i < candles.length; i++) {
      let hi = -Infinity;
      let lo = Infinity;
      for (let j = i - lookback; j < i; j++) {
        if (candles[j].high > hi) hi = candles[j].high;
        if (candles[j].low < lo) lo = candles[j].low;
      }
      if (candles[i].close > hi) signals.set(i, 'BUY');
      else if (candles[i].close < lo) signals.set(i, 'SELL');
    }
  }

  return signals;
}

function simulateSegment(candles: Candle[], req: BacktestRequest, signals: Map<number, OrderSide>) {
  let equity = req.initialCapital;
  let peakEquity = equity;
  let maxDrawdownPct = 0;

  const feeRate = req.commissionBps / 10000;
  const slipRate = req.slippageBps / 10000;
  const slPct = req.stopLossPct / 100;
  const tpPct = req.takeProfitPct / 100;
  const riskFrac = Math.min(0.2, Math.max(0.002, req.riskPerTradePct / 100));

  let activeTrade: {
    side: OrderSide;
    entryTime: number;
    entryPrice: number;
    quantity: number;
    slPrice: number;
    tpPrice: number;
    entryFee: number;
  } | null = null;

  const trades: BacktestTrade[] = [];
  const equityCurve: Array<{ time: number; equity: number; drawdownPct: number }> = [];

  for (let i = 0; i < candles.length; i++) {
    const bar = candles[i];

    // Check exits on open position FIRST (worst-case SL checked before TP if both sit in same candle!)
    if (activeTrade) {
      let exitPrice: number | null = null;
      let exitReason: BacktestTrade['exitReason'] | null = null;

      if (activeTrade.side === 'BUY') {
        if (slPct > 0 && bar.low <= activeTrade.slPrice) {
          exitPrice = Math.min(bar.open, activeTrade.slPrice) * (1 - slipRate);
          exitReason = 'STOP_LOSS';
        } else if (tpPct > 0 && bar.high >= activeTrade.tpPrice) {
          exitPrice = Math.max(bar.open, activeTrade.tpPrice) * (1 - slipRate);
          exitReason = 'TAKE_PROFIT';
        }
      } else {
        if (slPct > 0 && bar.high >= activeTrade.slPrice) {
          exitPrice = Math.max(bar.open, activeTrade.slPrice) * (1 + slipRate);
          exitReason = 'STOP_LOSS';
        } else if (tpPct > 0 && bar.low <= activeTrade.tpPrice) {
          exitPrice = Math.min(bar.open, activeTrade.tpPrice) * (1 + slipRate);
          exitReason = 'TAKE_PROFIT';
        }
      }

      // Or opposite signal at bar close -> close at next bar open (handled here at bar.open if previous bar triggered, or signal on bar i-1)
      const prevSig = signals.get(i - 1);
      if (!exitPrice && prevSig && prevSig !== activeTrade.side) {
        exitPrice = activeTrade.side === 'BUY' ? bar.open * (1 - slipRate) : bar.open * (1 + slipRate);
        exitReason = 'SIGNAL';
      }

      if (exitPrice !== null && exitReason !== null) {
        const diff =
          activeTrade.side === 'BUY' ? exitPrice - activeTrade.entryPrice : activeTrade.entryPrice - exitPrice;
        const gross = diff * activeTrade.quantity;
        const exitFee = activeTrade.quantity * exitPrice * feeRate;
        const totalFees = activeTrade.entryFee + exitFee;
        const netPnl = gross - totalFees;
        const notional = activeTrade.entryPrice * activeTrade.quantity;
        equity += netPnl;
        trades.push({
          entryTime: activeTrade.entryTime,
          exitTime: bar.time,
          side: activeTrade.side,
          entryPrice: activeTrade.entryPrice,
          exitPrice,
          quantity: activeTrade.quantity,
          fees: totalFees,
          netPnl,
          returnPct: notional > 0 ? (netPnl / notional) * 100 : 0,
          exitReason,
        });
        activeTrade = null;
      }
    }

    // Enter ONLY on bar i OPEN from signal confirmed on bar i - 1 CLOSE -> STRICTLY NO LOOK-AHEAD BIAS!
    if (!activeTrade && i > 0) {
      const sig = signals.get(i - 1);
      if (sig && equity > 10) {
        const entryPrice = sig === 'BUY' ? bar.open * (1 + slipRate) : bar.open * (1 - slipRate);
        const riskUsd = equity * riskFrac;
        const effectiveSlPct = slPct > 0 ? slPct : 0.02;
        const positionNotional = Math.min(equity * 5, riskUsd / effectiveSlPct);
        const quantity = positionNotional / entryPrice;
        const entryFee = positionNotional * feeRate;
        activeTrade = {
          side: sig,
          entryTime: bar.time,
          entryPrice,
          quantity,
          slPrice: sig === 'BUY' ? entryPrice * (1 - effectiveSlPct) : entryPrice * (1 + effectiveSlPct),
          tpPrice:
            tpPct > 0
              ? sig === 'BUY'
                ? entryPrice * (1 + tpPct)
                : entryPrice * (1 - tpPct)
              : sig === 'BUY'
                ? entryPrice * 10
                : 0,
          entryFee,
        };
      }
    }

    // Track equity curve & drawdown
    let floating = 0;
    if (activeTrade) {
      floating =
        (activeTrade.side === 'BUY' ? bar.close - activeTrade.entryPrice : activeTrade.entryPrice - bar.close) *
        activeTrade.quantity;
    }
    const curEquity = equity + floating;
    if (curEquity > peakEquity) peakEquity = curEquity;
    const ddPct = peakEquity > 0 ? ((peakEquity - curEquity) / peakEquity) * 100 : 0;
    if (ddPct > maxDrawdownPct) maxDrawdownPct = ddPct;

    equityCurve.push({ time: bar.time, equity: Number(curEquity.toFixed(2)), drawdownPct: Number(ddPct.toFixed(2)) });
  }

  // Close open position cleanly at end of data
  if (activeTrade && candles.length > 0) {
    const last = candles[candles.length - 1];
    const exitPrice = last.close;
    const diff =
      activeTrade.side === 'BUY' ? exitPrice - activeTrade.entryPrice : activeTrade.entryPrice - exitPrice;
    const gross = diff * activeTrade.quantity;
    const totalFees = activeTrade.entryFee + activeTrade.quantity * exitPrice * feeRate;
    const netPnl = gross - totalFees;
    equity += netPnl;
    trades.push({
      entryTime: activeTrade.entryTime,
      exitTime: last.time,
      side: activeTrade.side,
      entryPrice: activeTrade.entryPrice,
      exitPrice,
      quantity: activeTrade.quantity,
      fees: totalFees,
      netPnl,
      returnPct: (netPnl / (activeTrade.entryPrice * activeTrade.quantity)) * 100,
      exitReason: 'END_OF_DATA',
    });
  }

  const wins = trades.filter((t) => t.netPnl > 0);
  const losses = trades.filter((t) => t.netPnl <= 0);
  const grossProfit = wins.reduce((s, t) => s + t.netPnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.netPnl, 0));
  const netProfit = equity - req.initialCapital;
  const winRatePct = trades.length > 0 ? (wins.length / trades.length) * 100 : 0;
  const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
  const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
  const expectancy = trades.length > 0 ? (winRatePct / 100) * avgWin - (1 - winRatePct / 100) * avgLoss : 0;
  const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? 99 : 0) : grossProfit / grossLoss;

  return {
    trades,
    equityCurve,
    totalTrades: trades.length,
    winningTrades: wins.length,
    losingTrades: losses.length,
    winRatePct,
    profitFactor,
    netProfit,
    netProfitPct: (netProfit / req.initialCapital) * 100,
    maxDrawdownPct,
    expectancy,
  };
}

export async function runBacktest(userId: string, req: BacktestRequest): Promise<BacktestResult> {
  const startMs = new Date(req.startDate).getTime();
  const endMs = new Date(req.endDate).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    throw new Error('Période historique invalide pour le backtesting.');
  }

  const { candles } = await marketManager.getCandles({
    symbol: req.symbol,
    timeframe: req.timeframe,
    limit: 1000,
    startTimeMs: startMs,
    endTimeMs: endMs,
  });

  if (candles.length < 40) {
    throw new Error(
      `Données historiques insuffisantes (${candles.length} bougies). Élargissez la plage de dates ou choisissez une unité de temps disponible.`,
    );
  }

  const fullSignals = getSignalAtIndex(candles, req.strategyId, req.params);
  const fullSim = simulateSegment(candles, req, fullSignals);

  // Walk-Forward 70% In-Sample vs 30% Out-of-Sample
  const splitIdx = Math.floor(candles.length * 0.7);
  const inCandles = candles.slice(0, splitIdx);
  const outCandles = candles.slice(splitIdx);
  const inSim = simulateSegment(inCandles, req, getSignalAtIndex(inCandles, req.strategyId, req.params));
  const outSim = simulateSegment(outCandles, req, getSignalAtIndex(outCandles, req.strategyId, req.params));

  const overfittingRisk: 'LOW' | 'MODERATE' | 'HIGH' =
    inSim.netProfitPct > 5 && outSim.netProfitPct < -2
      ? 'HIGH'
      : Math.abs(inSim.winRatePct - outSim.winRatePct) > 20 || outSim.totalTrades < 3
        ? 'MODERATE'
        : 'LOW';

  // Period breakdown (monthly YYYY-MM)
  const monthlyMap = new Map<string, { pnl: number; trades: number }>();
  for (const t of fullSim.trades) {
    const key = new Date(t.exitTime * 1000).toISOString().slice(0, 7);
    const cur = monthlyMap.get(key) ?? { pnl: 0, trades: 0 };
    cur.pnl += t.netPnl;
    cur.trades += 1;
    monthlyMap.set(key, cur);
  }
  const monthlyReturns = Array.from(monthlyMap.entries()).map(([period, v]) => ({
    period,
    pnl: Number(v.pnl.toFixed(2)),
    trades: v.trades,
  }));

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const result: BacktestResult = {
    id,
    request: req,
    candlesUsed: candles.length,
    totalTrades: fullSim.totalTrades,
    winningTrades: fullSim.winningTrades,
    losingTrades: fullSim.losingTrades,
    winRatePct: Number(fullSim.winRatePct.toFixed(2)),
    profitFactor: Number(fullSim.profitFactor.toFixed(2)),
    netProfit: Number(fullSim.netProfit.toFixed(2)),
    netProfitPct: Number(fullSim.netProfitPct.toFixed(2)),
    maxDrawdownPct: Number(fullSim.maxDrawdownPct.toFixed(2)),
    expectancy: Number(fullSim.expectancy.toFixed(2)),
    equityCurve: fullSim.equityCurve,
    monthlyReturns,
    walkForward: {
      inSampleTrades: inSim.totalTrades,
      inSampleReturnPct: Number(inSim.netProfitPct.toFixed(2)),
      inSampleWinRate: Number(inSim.winRatePct.toFixed(2)),
      outOfSampleTrades: outSim.totalTrades,
      outOfSampleReturnPct: Number(outSim.netProfitPct.toFixed(2)),
      outOfSampleWinRate: Number(outSim.winRatePct.toFixed(2)),
      overfittingRisk,
    },
    trades: fullSim.trades.slice(-150),
    disclaimer:
      'Les résultats historiques simulés (avec frais et slippage) ne préjugent jamais des performances futures sur marchés réels.',
    createdAt,
  };

  getDb()
    .prepare(`
      INSERT INTO backtests (
        id, user_id, symbol, timeframe, start_date, end_date, strategy_id, params_json,
        initial_capital, commission_bps, slippage_bps, stop_loss_pct, take_profit_pct,
        total_trades, win_rate, profit_factor, net_profit, max_drawdown_pct, expectancy,
        equity_curve_json, trades_json, walk_forward_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      id,
      userId,
      req.symbol,
      req.timeframe,
      req.startDate,
      req.endDate,
      req.strategyId,
      JSON.stringify(req.params),
      req.initialCapital,
      req.commissionBps,
      req.slippageBps,
      req.stopLossPct,
      req.takeProfitPct,
      result.totalTrades,
      result.winRatePct,
      result.profitFactor,
      result.netProfit,
      result.maxDrawdownPct,
      result.expectancy,
      JSON.stringify(result.equityCurve),
      JSON.stringify(result.trades),
      JSON.stringify(result.walkForward),
      createdAt,
    );

  return result;
}
