import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, AlertTriangle, Play } from 'lucide-react';
import type { BacktestRequest, BacktestResult, Timeframe } from '@meridian/shared';
import { useMarket } from '../contexts/MarketContext.js';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';

export function BacktestingPage() {
  const { assets } = useMarket();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [symbol, setSymbol] = useState('BTCUSDT');
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [startDate, setStartDate] = useState(() => new Date(Date.now() - 45 * 24 * 3600 * 1000).toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [strategyId, setStrategyId] = useState<BacktestRequest['strategyId']>(
    (searchParams.get('strategy') as BacktestRequest['strategyId']) || 'ema_cross',
  );

  const [fastPeriod, setFastPeriod] = useState(12);
  const [slowPeriod, setSlowPeriod] = useState(26);
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [oversold, setOversold] = useState(30);
  const [overbought, setOverbought] = useState(70);
  const [lookback, setLookback] = useState(20);

  const [initialCapital, setInitialCapital] = useState(10000);
  const [riskPerTradePct, setRiskPerTradePct] = useState(1);
  const [stopLossPct, setStopLossPct] = useState(2);
  const [takeProfitPct, setTakeProfitPct] = useState(4);
  const [commissionBps, setCommissionBps] = useState(5);
  const [slippageBps, setSlippageBps] = useState(2);

  const [result, setResult] = useState<BacktestResult | null>(null);
  const [history, setHistory] = useState<Array<{ id: string; symbol: string; strategyId: string; netProfit: number; winRatePct: number; profitFactor: number; createdAt: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    void apiFetch<typeof history>('/analytics/backtest').then(setHistory).catch(() => {});
  }, [user]);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Connectez-vous pour exécuter et sauvegarder des backtests.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const params: Record<string, number> = {
        fastPeriod,
        slowPeriod,
        rsiPeriod,
        oversold,
        overbought,
        lookback,
        period: 20,
        stdDev: 2,
        signalPeriod: 9,
      };
      const res = await apiFetch<BacktestResult>('/analytics/backtest', {
        method: 'POST',
        body: JSON.stringify({
          symbol,
          timeframe,
          startDate,
          endDate,
          strategyId,
          params,
          initialCapital,
          commissionBps,
          slippageBps,
          stopLossPct,
          takeProfitPct,
          riskPerTradePct,
        }),
      });
      setResult(res);
      const h = await apiFetch<typeof history>('/analytics/backtest');
      setHistory(h);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du backtest.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="w-6 h-6 text-blue-400" />
          <span>Backtesting Scientifique &amp; Validation Walk-Forward</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Testez vos stratégies sur données historiques réelles sans biais d’anticipation (exécution à l’ouverture suivante) avec frais, slippage et séparation In-Sample / Out-of-Sample.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Configuration Panel */}
        <form onSubmit={run} className="lg:col-span-4 panel rounded-xl p-5 space-y-3 text-xs">
          <h2 className="font-bold text-sm">Paramètres de simulation historique</h2>

          <label className="block space-y-1">
            <span className="text-secondary">Instrument</span>
            <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-2">
              {assets.map((a) => (
                <option key={a.symbol} value={a.symbol}>{a.displaySymbol} ({a.category})</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className="text-secondary">Unité</span>
              <select value={timeframe} onChange={(e) => setTimeframe(e.target.value as Timeframe)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2">
                {['5m', '15m', '30m', '1h', '4h', '1d'].map((tf) => (
                  <option key={tf} value={tf}>{tf}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-secondary">Début</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2" />
            </label>
            <label className="space-y-1">
              <span className="text-secondary">Fin</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-secondary">Stratégie (Règles d’entrée/sortie)</span>
            <select value={strategyId} onChange={(e) => setStrategyId(e.target.value as BacktestRequest['strategyId'])} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-2">
              <option value="ema_cross">Croisement EMA Rapide / Lente</option>
              <option value="sma_cross">Croisement SMA Rapide / Lente</option>
              <option value="rsi_reversion">Retour à la moyenne RSI</option>
              <option value="macd_momentum">MACD Momentum (Signal Cross)</option>
              <option value="bollinger_breakout">Cassure Bandes de Bollinger</option>
              <option value="sr_breakout">Cassure Support / Résistance (Donchian)</option>
            </select>
          </label>

          {(strategyId === 'ema_cross' || strategyId === 'sma_cross') && (
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Période rapide</span>
                <input type="number" min={2} value={fastPeriod} onChange={(e) => setFastPeriod(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span>Période lente</span>
                <input type="number" min={5} value={slowPeriod} onChange={(e) => setSlowPeriod(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
              </label>
            </div>
          )}

          {strategyId === 'rsi_reversion' && (
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span>RSI</span>
                <input type="number" value={rsiPeriod} onChange={(e) => setRsiPeriod(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span>Survente</span>
                <input type="number" value={oversold} onChange={(e) => setOversold(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span>Surachat</span>
                <input type="number" value={overbought} onChange={(e) => setOverbought(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 font-mono-num" />
              </label>
            </div>
          )}

          {strategyId === 'sr_breakout' && (
            <label className="block space-y-1">
              <span>Fenêtre S&amp;R (bougies)</span>
              <input type="number" value={lookback} onChange={(e) => setLookback(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <label className="space-y-1">
              <span>Capital initial ($)</span>
              <input type="number" value={initialCapital} onChange={(e) => setInitialCapital(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span>Risque / trade (%)</span>
              <input type="number" step="0.1" value={riskPerTradePct} onChange={(e) => setRiskPerTradePct(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span className="text-red-400">Stop Loss (%)</span>
              <input type="number" step="0.1" value={stopLossPct} onChange={(e) => setStopLossPct(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span className="text-emerald-400">Take Profit (%)</span>
              <input type="number" step="0.1" value={takeProfitPct} onChange={(e) => setTakeProfitPct(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span>Commission (bps)</span>
              <input type="number" step="0.5" value={commissionBps} onChange={(e) => setCommissionBps(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span>Slippage (bps)</span>
              <input type="number" step="0.5" value={slippageBps} onChange={(e) => setSlippageBps(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
            </label>
          </div>

          {error && <div className="p-2.5 rounded-lg bg-red-500/15 text-red-300">{error}</div>}

          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2">
            <Play className="w-4 h-4" />
            <span>{loading ? 'Simulation historique…' : 'Exécuter le Backtest'}</span>
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-8 space-y-4">
          {result ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  { label: 'Trades', val: String(result.totalTrades) },
                  { label: 'Win Rate', val: `${result.winRatePct}%` },
                  { label: 'Profit Factor', val: String(result.profitFactor) },
                  {
                    label: 'Gain Net',
                    val: `${result.netProfit >= 0 ? '+' : ''}${result.netProfit.toFixed(2)} $`,
                    cls: result.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400',
                  },
                  { label: 'Max Drawdown', val: `${result.maxDrawdownPct}%`, cls: 'text-red-400' },
                  { label: 'Espérance', val: `${result.expectancy.toFixed(2)} $` },
                ].map((m) => (
                  <div key={m.label} className="panel rounded-xl p-3">
                    <div className="text-[11px] text-muted">{m.label}</div>
                    <div className={`text-base font-bold font-mono-num ${m.cls || ''}`}>{m.val}</div>
                  </div>
                ))}
              </div>

              {/* Equity Curve SVG */}
              <div className="panel rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-bold">Courbe du capital historique ({result.candlesUsed} bougies)</span>
                  <span className="font-mono-num text-muted">{result.netProfitPct >= 0 ? '+' : ''}{result.netProfitPct}%</span>
                </div>
                {result.equityCurve.length > 1 && (
                  <svg viewBox="0 0 700 180" className="w-full h-44 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)]">
                    {(() => {
                      const vals = result.equityCurve.map((p) => p.equity);
                      const min = Math.min(...vals);
                      const max = Math.max(...vals);
                      const span = Math.max(1, max - min);
                      const pts = result.equityCurve
                        .map((p, i) => {
                          const x = 20 + (i / (result.equityCurve.length - 1)) * 660;
                          const y = 160 - ((p.equity - min) / span) * 140;
                          return `${x.toFixed(1)},${y.toFixed(1)}`;
                        })
                        .join(' ');
                      return <polyline fill="none" stroke={result.netProfit >= 0 ? '#10b981' : '#ef4444'} strokeWidth="2.2" points={pts} />;
                    })()}
                  </svg>
                )}
              </div>

              {/* Walk-Forward Anti-Overfitting Report */}
              <div className="panel rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Analyse Walk-Forward (70 % In-Sample / 30 % Out-of-Sample)</span>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      result.walkForward.overfittingRisk === 'LOW'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : result.walkForward.overfittingRisk === 'MODERATE'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-red-500/15 text-red-400'
                    }`}
                  >
                    Risque de surapprentissage : {result.walkForward.overfittingRisk}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 pt-1 font-mono-num">
                  <div className="p-3 rounded-lg bg-[var(--bg-elevated)]">
                    <div className="text-muted font-sans">In-Sample (Calibration)</div>
                    <div>{result.walkForward.inSampleTrades} trades • Rendement {result.walkForward.inSampleReturnPct}% • WinRate {result.walkForward.inSampleWinRate}%</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-elevated)]">
                    <div className="text-muted font-sans">Out-of-Sample (Validation à l’aveugle)</div>
                    <div>{result.walkForward.outOfSampleTrades} trades • Rendement {result.walkForward.outOfSampleReturnPct}% • WinRate {result.walkForward.outOfSampleWinRate}%</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{result.disclaimer}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="panel rounded-xl p-10 text-center text-sm text-secondary">
              Configurez vos règles à gauche et cliquez sur « Exécuter le Backtest » pour analyser la robustesse statistique sur données réelles.
            </div>
          )}

          {history.length > 0 && (
            <div className="panel rounded-xl p-4 space-y-2 text-xs">
              <div className="font-bold">Historique de vos backtests récents</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                    <tr>
                      <th className="py-1.5">Symbole</th>
                      <th>Stratégie</th>
                      <th>Win Rate</th>
                      <th>Profit Factor</th>
                      <th>Gain Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono-num">
                    {history.slice(0, 8).map((h) => (
                      <tr key={h.id}>
                        <td className="py-1.5 font-sans font-semibold">{h.symbol}</td>
                        <td className="font-sans">{h.strategyId}</td>
                        <td>{h.winRatePct}%</td>
                        <td>{h.profitFactor}</td>
                        <td className={h.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {h.netProfit >= 0 ? '+' : ''}{h.netProfit.toFixed(2)} $
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
