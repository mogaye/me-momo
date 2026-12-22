import { useEffect, useMemo, useState } from 'react';
import { History, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { AccountSummary, Candle, Position, Quote, Timeframe, TradingAccount } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';
import { TradingChart } from '../components/charts/TradingChart.js';

export function ReplayPage() {
  const { user } = useAuth();
  const { assets } = useMarket();

  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [accountId, setAccountId] = useState('');
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(Date.now() - 14 * 24 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  });

  const [visibleCandles, setVisibleCandles] = useState<Candle[]>([]);
  const [replayQuote, setReplayQuote] = useState<Quote | null>(null);
  const [curIndex, setCurIndex] = useState(0);
  const [totalCandles, setTotalCandles] = useState(0);
  const [source, setSource] = useState('');
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1200);

  const [lotSize, setLotSize] = useState('0.1');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [positions, setPositions] = useState<Position[]>([]);
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const asset = useMemo(() => assets.find((a) => a.symbol === symbol) || assets[0], [assets, symbol]);

  const refreshReplayPortfolio = async (accId = accountId) => {
    if (!user || !accId) return;
    try {
      const [sum, pos] = await Promise.all([
        apiFetch<AccountSummary>(`/trading/accounts/${accId}/summary?replay=true`),
        apiFetch<Position[]>(`/trading/positions?accountId=${accId}&status=OPEN&replay=true`),
      ]);
      setSummary(sum);
      setPositions(pos);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!user) return;
    void apiFetch<TradingAccount[]>('/trading/accounts').then((accs) => {
      setAccounts(accs);
      const act = accs.find((a) => a.isActive) || accs[0];
      if (act) {
        setAccountId(act.id);
        void refreshReplayPortfolio(act.id);
      }
    });
  }, [user]);

  const startSession = async () => {
    if (!user || !accountId) {
      setError('Connectez-vous pour lancer une session Replay.');
      return;
    }
    setError('');
    setPlaying(false);
    try {
      const res = await apiFetch<{
        symbol: string;
        timeframe: Timeframe;
        currentIndex: number;
        totalCandles: number;
        visibleCandles: Candle[];
        quote: Quote;
        source: string;
      }>('/trading/replay/start', {
        method: 'POST',
        body: JSON.stringify({ accountId, symbol, timeframe, startDate }),
      });
      setVisibleCandles(res.visibleCandles);
      setReplayQuote(res.quote);
      setCurIndex(res.currentIndex);
      setTotalCandles(res.totalCandles);
      setSource(res.source);
      setStatusMsg('Données historiques réelles chargées — Prêt pour le Replay.');
      await refreshReplayPortfolio();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec du chargement Replay.');
    }
  };

  const stepReplay = async (delta: number) => {
    try {
      const res = await apiFetch<{
        currentIndex: number;
        totalCandles: number;
        visibleCandles: Candle[];
        quote: Quote;
      }>('/trading/replay/step', {
        method: 'POST',
        body: JSON.stringify({ delta }),
      });
      setVisibleCandles(res.visibleCandles);
      setReplayQuote(res.quote);
      setCurIndex(res.currentIndex);
      setTotalCandles(res.totalCandles);
      if (res.currentIndex >= res.totalCandles - 1) setPlaying(false);
      await refreshReplayPortfolio();
    } catch {
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      void stepReplay(1);
    }, speedMs);
    return () => window.clearInterval(t);
  }, [playing, speedMs]);

  const placeReplayOrder = async (side: 'BUY' | 'SELL') => {
    if (!accountId) return;
    setError('');
    try {
      await apiFetch('/trading/replay/order', {
        method: 'POST',
        body: JSON.stringify({
          accountId,
          symbol,
          side,
          orderType: 'MARKET',
          lotSize: Number(lotSize) || 0.1,
          stopLoss: stopLoss ? Number(stopLoss) : null,
          takeProfit: takeProfit ? Number(takeProfit) : null,
        }),
      });
      setStatusMsg(`Ordre Replay ${side} exécuté au cours historique.`);
      await refreshReplayPortfolio();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ordre refusé.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="panel rounded-2xl p-4 border-purple-500/40 bg-purple-500/5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-purple-600 text-white text-[10px] font-bold uppercase">
              MODE REPLAY HISTORIQUE
            </span>
            <h1 className="text-lg font-bold">Rejouer les marchés historiques bougie par bougie</h1>
          </div>
          <p className="text-xs text-secondary mt-0.5">
            Totalement isolé du mode Temps Réel : utilisez de vraies données historiques passées pour vous entraîner à toute heure.
          </p>
        </div>
        {replayQuote && (
          <div className="text-xs font-mono-num bg-[var(--bg-app)] px-3 py-1.5 rounded-lg border border-purple-500/30">
            Horloge Replay : <strong>{new Date(replayQuote.timestamp).toLocaleString('fr-FR')}</strong>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="panel rounded-xl p-3 flex flex-wrap items-end gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-muted block">Instrument</span>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5">
            {assets.map((a) => (
              <option key={a.symbol} value={a.symbol}>{a.displaySymbol}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-muted block">Unité</span>
          <select value={timeframe} onChange={(e) => setTimeframe(e.target.value as Timeframe)} className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5">
            {['5m', '15m', '30m', '1h', '4h', '1d'].map((tf) => (
              <option key={tf} value={tf}>{tf}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-muted block">Date de début historique</span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
        </label>

        {user && (
          <label className="space-y-1">
            <span className="text-muted block">Compte Replay</span>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5">
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
        )}

        <button onClick={() => void startSession()} className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-1.5">
          <History className="w-4 h-4" /> Charger période
        </button>

        {visibleCandles.length > 0 && (
          <div className="flex items-center gap-1.5 ml-auto">
            <button onClick={() => void stepReplay(-1)} className="p-2 rounded-lg panel-elevated hover:bg-[var(--bg-hover)]" title="Reculer d'une bougie">
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="px-3 py-2 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-1"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{playing ? 'Pause' : 'Lecture'}</span>
            </button>
            <button onClick={() => void stepReplay(1)} className="p-2 rounded-lg panel-elevated hover:bg-[var(--bg-hover)]" title="Bougie suivante">
              <SkipForward className="w-4 h-4" />
            </button>
            <select value={speedMs} onChange={(e) => setSpeedMs(Number(e.target.value))} className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5">
              <option value={2000}>0.5x</option>
              <option value={1200}>1x</option>
              <option value={600}>2x</option>
              <option value={250}>5x</option>
            </select>
            <span className="font-mono-num text-muted pl-1">
              {curIndex + 1}/{totalCandles}
            </span>
          </div>
        )}
      </div>

      {error && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">{error}</div>}
      {statusMsg && !error && <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">{statusMsg}</div>}

      <div className="grid xl:grid-cols-12 gap-4">
        <div className="xl:col-span-9">
          {asset && visibleCandles.length > 0 ? (
            <TradingChart
              asset={asset}
              candles={visibleCandles}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              liveQuote={replayQuote || undefined}
              freshness="HISTORICAL"
              source={source}
              openPositions={positions}
              isReplayMode
              height={460}
            />
          ) : (
            <div className="panel rounded-xl p-12 text-center text-sm text-secondary">
              Sélectionnez un instrument et une date passée puis cliquez sur « Charger période » pour démarrer le Replay historique.
            </div>
          )}
        </div>

        <div className="xl:col-span-3 panel rounded-xl p-4 space-y-3 text-xs">
          <h2 className="font-bold text-sm">Ordres en Mode Replay</h2>
          {summary && (
            <div className="p-2.5 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
              <div className="flex justify-between"><span className="text-muted">Solde :</span><span>{summary.account.balance.toFixed(2)} $</span></div>
              <div className="flex justify-between"><span className="text-muted">P&amp;L Replay :</span><span className={summary.realizedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>{summary.realizedPnl.toFixed(2)} $</span></div>
            </div>
          )}
          <label className="block space-y-1">
            <span>Volume (lots)</span>
            <input type="number" step="any" value={lotSize} onChange={(e) => setLotSize(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-red-400">Stop Loss</span>
              <input type="number" step="any" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span className="text-emerald-400">Take Profit</span>
              <input type="number" step="any" value={takeProfit} onChange={(e) => setTakeProfit(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 font-mono-num" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button disabled={!replayQuote} onClick={() => void placeReplayOrder('BUY')} className="py-2.5 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-40">
              BUY Replay
            </button>
            <button disabled={!replayQuote} onClick={() => void placeReplayOrder('SELL')} className="py-2.5 rounded-xl bg-red-600 text-white font-bold disabled:opacity-40">
              SELL Replay
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
            <div className="font-semibold">Positions Replay ouvertes ({positions.length})</div>
            {positions.map((p) => {
              const mark = replayQuote?.price || p.currentPrice;
              const pnl = (p.side === 'BUY' ? mark - p.entryPrice : p.entryPrice - mark) * p.quantity;
              return (
                <div key={p.id} className="p-2 rounded-lg bg-[var(--bg-elevated)] space-y-1 font-mono-num">
                  <div className="flex justify-between font-semibold">
                    <span>{p.side} {p.lotSize}</span>
                    <span className={pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)} $
                    </span>
                  </div>
                  <button
                    onClick={async () => {
                      await apiFetch(`/trading/replay/positions/${p.id}/close`, { method: 'POST', body: '{}' });
                      await refreshReplayPortfolio();
                    }}
                    className="w-full py-1 rounded bg-red-600/20 text-red-300 font-sans"
                  >
                    Clôturer au cours Replay
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
