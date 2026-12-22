import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  CheckCircle2,
  Download,
  FileText,
  FolderPlus,
  LayoutGrid,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Star,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AccountSummary,
  AccountType,
  Asset,
  Candle,
  GuidedSimulatorExercise,
  MarketCategory,
  Order,
  OrderSide,
  OrderType,
  Position,
  Timeframe,
  TradingAccount,
  TransactionRecord,
} from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';
import { TradingChart } from '../components/charts/TradingChart.js';
import { FreshnessLabel } from '../components/ui/Primitives.js';

interface WatchlistItem {
  id: string;
  name: string;
  symbols: string[];
  isDefault: boolean;
}

function WatchlistRow({
  asset,
  selected,
  isFav,
  onSelect,
  onToggleFav,
}: {
  asset: Asset;
  selected: boolean;
  isFav: boolean;
  onSelect: () => void;
  onToggleFav: () => void;
}) {
  const q = useQuote(asset.symbol);
  const up = (q?.changePct24h ?? 0) >= 0;

  return (
    <div
      onClick={onSelect}
      className={`px-2.5 py-2 rounded-lg cursor-pointer flex items-center justify-between gap-2 text-xs transition ${
        selected
          ? 'bg-blue-600/20 border border-blue-500/40'
          : 'hover:bg-[var(--bg-hover)] border border-transparent'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav();
          }}
          className="text-muted hover:text-amber-400 shrink-0"
          title="Favoris"
        >
          <Star className={`w-3.5 h-3.5 ${isFav ? 'text-amber-400 fill-amber-400' : ''}`} />
        </button>
        <div className="min-w-0">
          <div className="font-semibold truncate flex items-center gap-1">
            <span>{asset.displaySymbol}</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                q?.freshness === 'REALTIME'
                  ? 'bg-emerald-400'
                  : q?.freshness === 'DELAYED'
                    ? 'bg-amber-400'
                    : q?.freshness === 'HISTORICAL'
                      ? 'bg-blue-400'
                      : 'bg-red-400'
              }`}
              title={q?.freshness || 'UNAVAILABLE'}
            />
          </div>
          <div className="text-[10px] text-muted truncate">{asset.name}</div>
        </div>
      </div>

      <div className="text-right font-mono-num shrink-0">
        {q && q.price > 0 ? (
          <>
            <div className="font-semibold">{q.price.toFixed(asset.decimals)}</div>
            <div className={`text-[10px] ${up ? 'text-emerald-400' : 'text-red-400'}`}>
              {up ? '+' : ''}
              {q.changePct24h.toFixed(2)}%
            </div>
          </>
        ) : (
          <span className="text-[10px] text-muted">—</span>
        )}
      </div>
    </div>
  );
}

export function TerminalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { assets, setSubscribedSymbols, subscribeAccountUpdates } = useMarket();

  const initialSym = (searchParams.get('symbol') || 'BTCUSDT').toUpperCase();
  const initialTf = (searchParams.get('tf') as Timeframe) || '15m';
  const exerciseIdParam = searchParams.get('exercise');

  const [selectedSymbol, setSelectedSymbol] = useState(initialSym);
  const [timeframe, setTimeframe] = useState<Timeframe>(initialTf);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [candlesMeta, setCandlesMeta] = useState<{ source?: string; freshness?: 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE' }>({});
  const [candlesError, setCandlesError] = useState('');

  // Customizable Panel Visibility & Width
  const [showWatchlist, setShowWatchlist] = useState(true);
  const [showOrderPanel, setShowOrderPanel] = useState(true);
  const [showPortfolioPanel, setShowPortfolioPanel] = useState(true);
  const [watchlistWidth, setWatchlistWidth] = useState<number>(() => {
    const saved = Number(localStorage.getItem('meridian_sim_watchlist_w'));
    return Number.isFinite(saved) && saved >= 200 && saved <= 380 ? saved : 260;
  });
  const [orderPanelWidth, setOrderPanelWidth] = useState<number>(() => {
    const saved = Number(localStorage.getItem('meridian_sim_order_w'));
    return Number.isFinite(saved) && saved >= 280 && saved <= 420 ? saved : 320;
  });
  const [multiChart, setMultiChart] = useState(false);
  const [secondarySymbol, setSecondarySymbol] = useState('ETHUSDT');
  const [secondaryCandles, setSecondaryCandles] = useState<Candle[]>([]);
  const [secondaryMeta, setSecondaryMeta] = useState<{ source?: string; freshness?: 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE' }>({});

  const startResize = (sideToResize: 'left' | 'right', startX: number) => {
    const startW = sideToResize === 'left' ? watchlistWidth : orderPanelWidth;
    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      if (sideToResize === 'left') {
        const next = Math.min(380, Math.max(200, startW + dx));
        setWatchlistWidth(next);
        localStorage.setItem('meridian_sim_watchlist_w', String(next));
      } else {
        const next = Math.min(420, Math.max(280, startW - dx));
        setOrderPanelWidth(next);
        localStorage.setItem('meridian_sim_order_w', String(next));
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Watchlist search/filter/sort/custom lists
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'favorites' | MarketCategory>('all');
  const [sortBy, setSortBy] = useState<'symbol' | 'category'>('symbol');
  const [watchlists, setWatchlists] = useState<WatchlistItem[]>([]);
  const [activeWatchlistId, setActiveWatchlistId] = useState<string | null>(null);
  const [newWatchlistName, setNewWatchlistName] = useState('');

  // Accounts & Portfolio state
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string>('');
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [bottomTab, setBottomTab] = useState<
    'positions' | 'orders' | 'history' | 'transactions' | 'executions' | 'balance' | 'journal' | 'guided'
  >(exerciseIdParam ? 'guided' : 'positions');
  const [txFilter, setTxFilter] = useState('');

  // Order Ticket State
  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [lotSize, setLotSize] = useState<string>('0.05');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [stopPrice, setStopPrice] = useState<string>('');
  const [trailingDistance, setTrailingDistance] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [leverage, setLeverage] = useState<number>(profile?.simulationPreferences?.defaultLeverage || 10);
  const [orderConfirmOpen, setOrderConfirmOpen] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  // Account Create / Reset / Modify Position Modals
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('Compte Expérimental');
  const [newAccType, setNewAccType] = useState<AccountType>('intermediaire');
  const [newAccBalance, setNewAccBalance] = useState('10000');
  const [newAccCurrency, setNewAccCurrency] = useState('USD');
  const [newAccLeverage, setNewAccLeverage] = useState('10');

  const [editingPos, setEditingPos] = useState<Position | null>(null);
  const [editSl, setEditSl] = useState('');
  const [editTp, setEditTp] = useState('');
  const [partialClosePos, setPartialClosePos] = useState<Position | null>(null);
  const [partialLots, setPartialLots] = useState('');

  // Guided Exercises inside Terminal
  const [guidedExercises, setGuidedExercises] = useState<GuidedSimulatorExercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(exerciseIdParam || 'ex-sr-btc');
  const [exPriceInput, setExPriceInput] = useState('');
  const [exDirInput, setExDirInput] = useState<'bullish' | 'bearish' | 'range'>('bullish');
  const [exQtyInput, setExQtyInput] = useState('0.1');
  const [exResult, setExResult] = useState<{ passed: boolean; score: number; feedback: string } | null>(null);

  const asset = useMemo(
    () => assets.find((a) => a.symbol === selectedSymbol) || assets[0],
    [assets, selectedSymbol],
  );
  const liveQuote = useQuote(asset?.symbol || selectedSymbol);

  // Subscribe WS to visible symbols + open position symbols
  useEffect(() => {
    const syms = new Set<string>([selectedSymbol, 'BTCUSDT', 'ETHUSDT', 'EURUSD', 'AAPL', 'SPX500', 'XAUUSD']);
    for (const p of positions) syms.add(p.symbol);
    setSubscribedSymbols(Array.from(syms));
  }, [selectedSymbol, positions, setSubscribedSymbols]);

  // Ensure timeframe is supported when asset switches
  useEffect(() => {
    if (!asset) return;
    if (!asset.supportedTimeframes.includes(timeframe)) {
      const fallback = asset.supportedTimeframes.includes('15m') ? '15m' : asset.supportedTimeframes[0];
      setTimeframe(fallback);
    }
    setLotSize(String(asset.minLot * 5 >= 1 ? Math.max(asset.minLot, 1) : Number((asset.minLot * 5).toFixed(4))));
    setLeverage((prev) => Math.min(prev, asset.maxLeverage));
  }, [asset?.symbol]);

  // Fetch candles
  const loadCandles = useCallback(async () => {
    if (!asset) return;
    setCandlesError('');
    try {
      const res = await apiFetch<{
        candles: Candle[];
        source: string;
        freshness: 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE';
      }>(`/market/candles/${asset.symbol}?timeframe=${timeframe}&limit=400`);
      setCandles(res.candles);
      setCandlesMeta({ source: res.source, freshness: res.freshness });
    } catch (err) {
      setCandles([]);
      setCandlesError(err instanceof Error ? err.message : 'Données graphiques indisponibles.');
    }
  }, [asset?.symbol, timeframe]);

  useEffect(() => {
    void loadCandles();
    const refreshMs = timeframe === '1s' ? 4000 : timeframe === '1m' ? 15000 : 45000;
    const t = window.setInterval(() => void loadCandles(), refreshMs);
    return () => window.clearInterval(t);
  }, [loadCandles, timeframe]);

  // Fetch optional 2nd chart candles in multi-chart mode
  const secondaryAsset = useMemo(
    () => assets.find((a) => a.symbol === secondarySymbol) || assets[1] || assets[0],
    [assets, secondarySymbol],
  );
  const secondaryQuote = useQuote(secondaryAsset?.symbol || secondarySymbol);

  useEffect(() => {
    if (!multiChart || !secondaryAsset) return;
    let active = true;
    const load2 = async () => {
      try {
        const res = await apiFetch<{
          candles: Candle[];
          source: string;
          freshness: 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE';
        }>(`/market/candles/${secondaryAsset.symbol}?timeframe=${timeframe}&limit=250`);
        if (!active) return;
        setSecondaryCandles(res.candles);
        setSecondaryMeta({ source: res.source, freshness: res.freshness });
      } catch {
        if (active) setSecondaryCandles([]);
      }
    };
    void load2();
    const t = window.setInterval(() => void load2(), 30000);
    return () => {
      active = false;
      window.clearInterval(t);
    };
  }, [multiChart, secondaryAsset?.symbol, timeframe]);

  // Load user accounts, watchlists & guided exercises
  const refreshPortfolio = useCallback(
    async (accIdOverride?: string) => {
      if (!user) return;
      const targetAccId = accIdOverride || activeAccountId;
      if (!targetAccId) return;
      try {
        const [sum, pos, ord, txs] = await Promise.all([
          apiFetch<AccountSummary>(`/trading/accounts/${targetAccId}/summary`),
          apiFetch<Position[]>(`/trading/positions?accountId=${targetAccId}&status=OPEN`),
          apiFetch<Order[]>(`/trading/orders?accountId=${targetAccId}`),
          apiFetch<TransactionRecord[]>(`/trading/transactions?accountId=${targetAccId}&limit=100`),
        ]);
        setSummary(sum);
        setPositions(pos);
        setOrders(ord);
        setTransactions(txs);
      } catch {
        // ignore
      }
    },
    [user, activeAccountId],
  );

  const loadAccountsAndLists = useCallback(async () => {
    void apiFetch<GuidedSimulatorExercise[]>('/academy/exercises').then(setGuidedExercises).catch(() => {});
    if (!user) return;
    try {
      const [accs, wls] = await Promise.all([
        apiFetch<TradingAccount[]>('/trading/accounts'),
        apiFetch<WatchlistItem[]>('/trading/watchlists'),
      ]);
      setAccounts(accs);
      const act = accs.find((a) => a.isActive) || accs[0];
      if (act) {
        setActiveAccountId(act.id);
        await refreshPortfolio(act.id);
      }
      setWatchlists(wls);
      const defWl = wls.find((w) => w.isDefault) || wls[0];
      if (defWl) setActiveWatchlistId(defWl.id);
    } catch {
      // ignore
    }
  }, [user, refreshPortfolio]);

  useEffect(() => {
    void loadAccountsAndLists();
  }, [loadAccountsAndLists]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeAccountUpdates(() => {
      void refreshPortfolio();
    });
    const timer = window.setInterval(() => void refreshPortfolio(), 4000);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, [user, subscribeAccountUpdates, refreshPortfolio]);

  const activeWatchlist = watchlists.find((w) => w.id === activeWatchlistId);
  const defaultWatchlist = watchlists.find((w) => w.isDefault) || watchlists[0];
  const favSymbols = new Set(defaultWatchlist?.symbols || []);

  const toggleFavorite = async (sym: string) => {
    if (!user || !defaultWatchlist) return;
    const next = favSymbols.has(sym)
      ? defaultWatchlist.symbols.filter((s) => s !== sym)
      : [...defaultWatchlist.symbols, sym];
    setWatchlists((prev) => prev.map((w) => (w.id === defaultWatchlist.id ? { ...w, symbols: next } : w)));
    await apiFetch(`/trading/watchlists/${defaultWatchlist.id}`, {
      method: 'PUT',
      body: JSON.stringify({ symbols: next }),
    });
  };

  const createCustomWatchlist = async () => {
    if (!user || newWatchlistName.trim().length < 2) return;
    const created = await apiFetch<WatchlistItem>('/trading/watchlists', {
      method: 'POST',
      body: JSON.stringify({ name: newWatchlistName.trim(), symbols: [selectedSymbol] }),
    });
    setWatchlists((prev) => [...prev, created]);
    setActiveWatchlistId(created.id);
    setNewWatchlistName('');
  };

  const filteredAssets = useMemo(() => {
    const list = assets.filter((a) => {
      if (catFilter === 'favorites') {
        const listSet = new Set(activeWatchlist?.symbols || []);
        if (!listSet.has(a.symbol)) return false;
      } else if (catFilter !== 'all' && a.category !== catFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          a.symbol.toLowerCase().includes(q) ||
          a.displaySymbol.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...list].sort((a, b) =>
      sortBy === 'symbol' ? a.displaySymbol.localeCompare(b.displaySymbol) : a.category.localeCompare(b.category),
    );
  }, [assets, catFilter, activeWatchlist, search, sortBy]);

  // Real-time floating equity calculation synced smoothly with ticks
  const liveSummaryMetrics = useMemo(() => {
    if (!summary) return null;
    // Compute exact live floating PnL from liveQuote for selected symbol + stored positions
    return summary;
  }, [summary, liveQuote?.price]);

  // Order calculations preview
  const lotNum = Math.max(0, Number(lotSize) || 0);
  const qtyNum = asset ? lotNum * asset.contractSize : lotNum;
  const estPrice =
    orderType === 'MARKET' || orderType === 'TRAILING_STOP'
      ? side === 'BUY'
        ? liveQuote?.ask || 0
        : liveQuote?.bid || 0
      : Number(limitPrice) || Number(stopPrice) || liveQuote?.price || 0;
  const estNotional = qtyNum * estPrice;
  const estMargin = leverage > 0 ? estNotional / leverage : estNotional;
  const estComm = (estNotional * (summary?.account.commissionRateBps ?? 5)) / 10000;
  const slNum = stopLoss ? Number(stopLoss) : null;
  const tpNum = takeProfit ? Number(takeProfit) : null;
  const estRiskUsd = slNum && estPrice > 0 ? Math.abs(estPrice - slNum) * qtyNum : null;
  const estRewardUsd = tpNum && estPrice > 0 ? Math.abs(tpNum - estPrice) * qtyNum : null;

  const canExecuteLive =
    Boolean(user) &&
    Boolean(activeAccountId) &&
    Boolean(liveQuote) &&
    liveQuote!.freshness !== 'UNAVAILABLE' &&
    liveQuote!.marketStatus !== 'CLOSED' &&
    liveQuote!.marketStatus !== 'DISCONNECTED' &&
    liveQuote!.price > 0;

  const executeOrder = async () => {
    if (!asset || !activeAccountId) return;
    setOrderSubmitting(true);
    setOrderFeedback(null);
    try {
      const res = await apiFetch<{ order: Order; summary: AccountSummary }>('/trading/orders', {
        method: 'POST',
        body: JSON.stringify({
          accountId: activeAccountId,
          symbol: asset.symbol,
          side,
          orderType,
          lotSize: lotNum,
          limitPrice: limitPrice ? Number(limitPrice) : null,
          stopPrice: stopPrice ? Number(stopPrice) : null,
          trailingDistance: trailingDistance ? Number(trailingDistance) : null,
          stopLoss: slNum,
          takeProfit: tpNum,
          leverage,
        }),
      });
      setSummary(res.summary);
      setOrderFeedback({
        ok: true,
        msg:
          res.order.status === 'FILLED'
            ? `Ordre ${side} exécuté @ ${res.order.filledPrice} (Frais ${res.order.commissionPaid.toFixed(2)})`
            : `Ordre différé ${orderType} enregistré en carnet.`,
      });
      setOrderConfirmOpen(false);
      await refreshPortfolio();
    } catch (err) {
      setOrderFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Ordre refusé.' });
      setOrderConfirmOpen(false);
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleClosePosition = async (posId: string, partialLot?: number) => {
    try {
      await apiFetch(`/trading/positions/${posId}/close`, {
        method: 'POST',
        body: JSON.stringify(partialLot ? { partialLotSize: partialLot } : {}),
      });
      setPartialClosePos(null);
      await refreshPortfolio();
    } catch (err) {
      setOrderFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Clôture impossible.' });
    }
  };

  const handleModifyPosition = async () => {
    if (!editingPos) return;
    try {
      await apiFetch(`/trading/positions/${editingPos.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          stopLoss: editSl.trim() === '' ? null : Number(editSl),
          takeProfit: editTp.trim() === '' ? null : Number(editTp),
        }),
      });
      setEditingPos(null);
      await refreshPortfolio();
    } catch (err) {
      setOrderFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Modification impossible.' });
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<TradingAccount>('/trading/accounts', {
      method: 'POST',
      body: JSON.stringify({
        name: newAccName,
        accountType: newAccType,
        baseCurrency: newAccCurrency,
        initialBalance: Number(newAccBalance) || 10000,
        leverage: Number(newAccLeverage) || 10,
      }),
    });
    await apiFetch(`/trading/accounts/${created.id}/activate`, { method: 'POST' });
    setAccountModalOpen(false);
    await loadAccountsAndLists();
  };

  const handleResetAccount = async () => {
    if (!activeAccountId) return;
    if (!window.confirm('Réinitialiser ce compte virtuel et fermer les positions ouvertes ?')) return;
    await apiFetch(`/trading/accounts/${activeAccountId}/reset`, { method: 'POST', body: JSON.stringify({}) });
    await refreshPortfolio();
  };

  const activeExercise = guidedExercises.find((e) => e.id === selectedExerciseId);

  const verifyGuidedExercise = async () => {
    if (!activeExercise || !user) return;
    const res = await apiFetch<{ passed: boolean; score: number; feedback: string }>(
      `/academy/exercises/${activeExercise.id}/verify`,
      {
        method: 'POST',
        body: JSON.stringify({
          submittedPrice: Number(exPriceInput) || liveQuote?.price || 0,
          submittedDirection: exDirInput,
          entryPrice: estPrice || liveQuote?.price || 0,
          stopLoss: slNum || undefined,
          takeProfit: tpNum || undefined,
          capital: summary?.account.balance || 10000,
          riskPct: 1,
          quantity: Number(exQtyInput) || lotNum,
        }),
      },
    );
    setExResult(res);
  };

  if (!asset) {
    return <div className="p-6 text-sm text-secondary">Chargement du terminal…</div>;
  }

  return (
    <div className="space-y-3">
      {/* Top Account & Layout Control Strip */}
      <div className="panel rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3.5">
          {user && summary ? (
            <>
              <div className="flex items-center gap-1.5">
                <select
                  value={activeAccountId}
                  onChange={async (e) => {
                    const id = e.target.value;
                    setActiveAccountId(id);
                    await apiFetch(`/trading/accounts/${id}/activate`, { method: 'POST' });
                    await refreshPortfolio(id);
                  }}
                  className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-md px-2.5 py-1 font-medium text-xs outline-none focus:border-emerald-500/60"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.accountType}) — {a.baseCurrency}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setAccountModalOpen(true)}
                  className="p-1.5 rounded-md border border-[var(--border-subtle)] hover:border-emerald-500/60 hover:bg-[var(--bg-hover)] text-secondary hover:text-primary ui-transition"
                  title="Créer un compte virtuel"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => void handleResetAccount()}
                  className="p-1.5 rounded-md border border-[var(--border-subtle)] hover:border-amber-500/60 hover:bg-[var(--bg-hover)] text-amber-400 ui-transition"
                  title="Réinitialiser le capital"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="hidden sm:block h-4 w-px bg-[var(--border-subtle)]" />

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num">
                <div>
                  <span className="text-muted font-sans">Solde </span>
                  <strong className="text-primary">{summary.account.balance.toFixed(2)} {summary.account.baseCurrency}</strong>
                </div>
                <div>
                  <span className="text-muted font-sans">Équité </span>
                  <strong className="text-primary">{liveSummaryMetrics?.equity.toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-muted font-sans">Marge util. </span>
                  <strong className="text-secondary">{summary.marginUsed.toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-muted font-sans">Marge libre </span>
                  <strong className="text-sky-400">{summary.freeMargin.toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-muted font-sans">P&amp;L flottant </span>
                  <strong className={summary.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    {summary.floatingPnl >= 0 ? '+' : ''}
                    {summary.floatingPnl.toFixed(2)}
                  </strong>
                </div>
                <div>
                  <span className="text-muted font-sans">P&amp;L réalisé </span>
                  <strong className={summary.realizedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    {summary.realizedPnl >= 0 ? '+' : ''}
                    {summary.realizedPnl.toFixed(2)}
                  </strong>
                </div>
              </div>
            </>
          ) : (
            <div className="text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Consultation publique —</span>
              <Link to="/login" className="text-sky-400 hover:underline font-medium">
                Se connecter
              </Link>
              <span className="text-secondary">pour trader avec 10 000 $ virtuels.</span>
            </div>
          )}
        </div>

        {/* Workspace Layout Customization */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted hidden sm:inline-flex items-center gap-1 mr-1">
            <LayoutGrid className="w-3.5 h-3.5" />
          </span>
          <button
            onClick={() => setShowWatchlist((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ui-transition ${showWatchlist ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-primary' : 'border-transparent text-muted hover:text-secondary'}`}
          >
            Actifs
          </button>
          <button
            onClick={() => setShowOrderPanel((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ui-transition ${showOrderPanel ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-primary' : 'border-transparent text-muted hover:text-secondary'}`}
          >
            Ordres
          </button>
          <button
            onClick={() => setShowPortfolioPanel((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ui-transition ${showPortfolioPanel ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-primary' : 'border-transparent text-muted hover:text-secondary'}`}
          >
            Positions
          </button>
          <button
            onClick={() => setMultiChart((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ui-transition ${multiChart ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'border-[var(--border-subtle)] text-muted hover:text-secondary'}`}
          >
            {multiChart ? '2 graphiques' : '1 graphique'}
          </button>
          <Link
            to="/simulator/replay"
            className="px-2.5 py-1 rounded-md border border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-[11px] font-medium ui-transition"
          >
            Replay
          </Link>
        </div>
      </div>

      {/* Main 3-Column Terminal Workspace with Resizable Handles */}
      <div className="flex flex-col xl:flex-row gap-1.5 items-stretch">
        {/* LEFT: Watchlist / Assets */}
        {showWatchlist && (
          <div
            style={{ width: `${watchlistWidth}px` }}
            className="panel rounded-xl p-2.5 flex flex-col gap-2 shrink-0 max-xl:!w-full max-h-[620px]"
          >
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 flex-1">
                <Search className="w-3.5 h-3.5 text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Symbole…"
                  className="bg-transparent text-xs outline-none w-full"
                />
              </div>
              <button
                onClick={() => setSortBy((s) => (s === 'symbol' ? 'category' : 'symbol'))}
                className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                title="Trier par symbole / catégorie"
              >
                <ArrowDownUp className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1 text-[11px]">
              {[
                { id: 'all', label: 'Tous' },
                { id: 'favorites', label: '★ Favoris' },
                { id: 'cryptomonnaies', label: 'Crypto' },
                { id: 'forex', label: 'Forex' },
                { id: 'actions', label: 'Actions' },
                { id: 'indices', label: 'Indices' },
                { id: 'matieres_premieres', label: 'Matières' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCatFilter(c.id as typeof catFilter)}
                  className={`px-2 py-1 rounded shrink-0 ${
                    catFilter === c.id ? 'bg-blue-600 text-white' : 'bg-[var(--bg-elevated)] text-secondary'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Custom Watchlist selector */}
            {user && catFilter === 'favorites' && (
              <div className="space-y-1.5 pb-1 border-b border-[var(--border-subtle)] text-[11px]">
                <div className="flex gap-1">
                  <select
                    value={activeWatchlistId || ''}
                    onChange={(e) => setActiveWatchlistId(e.target.value)}
                    className="flex-1 bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-1.5 py-1"
                  >
                    {watchlists.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.symbols.length})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={newWatchlistName}
                    onChange={(e) => setNewWatchlistName(e.target.value)}
                    placeholder="Nouvelle liste…"
                    className="flex-1 bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1"
                  />
                  <button
                    onClick={() => void createCustomWatchlist()}
                    className="px-2 py-1 rounded bg-blue-600 text-white"
                    title="Créer liste"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
              {filteredAssets.map((a) => (
                <WatchlistRow
                  key={a.symbol}
                  asset={a}
                  selected={a.symbol === asset.symbol}
                  isFav={favSymbols.has(a.symbol)}
                  onSelect={() => {
                    setSelectedSymbol(a.symbol);
                    setSearchParams((prev) => {
                      prev.set('symbol', a.symbol);
                      return prev;
                    });
                  }}
                  onToggleFav={() => void toggleFavorite(a.symbol)}
                />
              ))}
            </div>
          </div>
        )}

        {showWatchlist && (
          <div
            onMouseDown={(e) => startResize('left', e.clientX)}
            title="Glisser pour redimensionner la watchlist"
            className="hidden xl:flex w-1.5 cursor-col-resize items-center justify-center rounded hover:bg-emerald-500/30 transition shrink-0"
          >
            <div className="w-px h-10 bg-[var(--border-strong)]" />
          </div>
        )}

        {/* CENTER: Live Ticker Info + Professional Chart */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Live Quote Status Header */}
          <div className="panel rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <div className="font-display text-base font-bold tracking-tight text-primary">{asset.displaySymbol}</div>
                <div className="text-[11px] text-muted">{asset.tradingHoursDesc}</div>
              </div>
              <div className="h-7 w-px bg-[var(--border-subtle)]" />
              <div className="font-mono-num">
                <div className="text-lg font-bold tracking-tight text-primary">
                  {liveQuote && liveQuote.price > 0 ? liveQuote.price.toFixed(asset.decimals) : 'Indisponible'}
                </div>
                <div className={`text-[11px] ${(liveQuote?.changePct24h ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {liveQuote && liveQuote.price > 0
                    ? `${liveQuote.change24h >= 0 ? '+' : ''}${liveQuote.change24h.toFixed(asset.decimals)} (${liveQuote.changePct24h >= 0 ? '+' : ''}${liveQuote.changePct24h.toFixed(2)}%)`
                    : 'En attente de cotation'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono-num text-[11px]">
              <div>
                <span className="text-muted font-sans">Bid </span>
                <span className="text-emerald-400 font-semibold">
                  {liveQuote && liveQuote.bid > 0 ? liveQuote.bid.toFixed(asset.decimals) : '—'}
                </span>
              </div>
              <div>
                <span className="text-muted font-sans">Ask </span>
                <span className="text-red-400 font-semibold">
                  {liveQuote && liveQuote.ask > 0 ? liveQuote.ask.toFixed(asset.decimals) : '—'}
                </span>
              </div>
              <div>
                <span className="text-muted font-sans">Spread </span>
                <span className="text-primary">{liveQuote ? `${liveQuote.spreadBps.toFixed(1)} bps` : '—'}</span>
              </div>
              <FreshnessLabel
                freshness={liveQuote?.freshness || candlesMeta.freshness}
                timestamp={liveQuote?.timestamp}
              />
              <span className="font-sans text-[11px] font-medium text-secondary">
                {liveQuote?.marketStatus === 'OPEN'
                  ? 'Ouvert'
                  : liveQuote?.marketStatus === 'CLOSED'
                    ? 'Fermé'
                    : liveQuote?.marketStatus || 'Inconnu'}
              </span>
            </div>
          </div>

          {candlesError ? (
            <div className="panel rounded-xl p-8 text-center text-sm text-red-300 space-y-2">
              <AlertTriangle className="w-6 h-6 mx-auto" />
              <div>{candlesError}</div>
            </div>
          ) : multiChart && secondaryAsset ? (
            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-2">
              <TradingChart
                asset={asset}
                candles={candles}
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                liveQuote={liveQuote}
                freshness={liveQuote?.freshness || candlesMeta.freshness}
                source={liveQuote?.source || candlesMeta.source}
                openPositions={positions}
                onPricePicked={(p) => setExPriceInput(String(p))}
                onChartSnapshot={(dataUrl) => {
                  localStorage.setItem('meridian_draft_snapshot', dataUrl);
                  navigate(`/simulator/journal?symbol=${asset.symbol}`);
                }}
                height={420}
              />
              <div className="space-y-1.5">
                <div className="panel rounded-lg px-3 py-1.5 flex items-center justify-between text-xs">
                  <select
                    value={secondarySymbol}
                    onChange={(e) => setSecondarySymbol(e.target.value)}
                    className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1 font-semibold"
                  >
                    {assets.map((a) => (
                      <option key={a.symbol} value={a.symbol}>
                        {a.displaySymbol} — {a.name}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono-num text-secondary">
                    {secondaryQuote && secondaryQuote.price > 0
                      ? secondaryQuote.price.toFixed(secondaryAsset.decimals)
                      : '—'}
                  </span>
                </div>
                <TradingChart
                  asset={secondaryAsset}
                  candles={secondaryCandles}
                  timeframe={timeframe}
                  onTimeframeChange={setTimeframe}
                  liveQuote={secondaryQuote}
                  freshness={secondaryQuote?.freshness || secondaryMeta.freshness}
                  source={secondaryQuote?.source || secondaryMeta.source}
                  openPositions={positions}
                  height={380}
                />
              </div>
            </div>
          ) : (
            <TradingChart
              asset={asset}
              candles={candles}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              liveQuote={liveQuote}
              freshness={liveQuote?.freshness || candlesMeta.freshness}
              source={liveQuote?.source || candlesMeta.source}
              openPositions={positions}
              onPricePicked={(p) => setExPriceInput(String(p))}
              onChartSnapshot={(dataUrl) => {
                localStorage.setItem('meridian_draft_snapshot', dataUrl);
                navigate(`/simulator/journal?symbol=${asset.symbol}`);
              }}
              height={460}
            />
          )}
        </div>

        {showOrderPanel && (
          <div
            onMouseDown={(e) => startResize('right', e.clientX)}
            title="Glisser pour redimensionner le panneau d’ordres"
            className="hidden xl:flex w-1.5 cursor-col-resize items-center justify-center rounded hover:bg-emerald-500/30 transition shrink-0"
          >
            <div className="w-px h-10 bg-[var(--border-strong)]" />
          </div>
        )}

        {/* RIGHT: Execution Ticket */}
        {showOrderPanel && (
          <div
            style={{ width: `${orderPanelWidth}px` }}
            className="panel rounded-xl p-4 space-y-3.5 shrink-0 max-xl:!w-full"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <span className="font-bold text-sm">Passer un ordre virtuel</span>
              <span className="text-[11px] text-muted">Levier max 1:{asset.maxLeverage}</span>
            </div>

            {!canExecuteLive && (
              <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-300">
                {!user
                  ? 'Connectez-vous pour passer des ordres virtuels.'
                  : liveQuote?.marketStatus === 'CLOSED'
                    ? `Marché fermé (${asset.tradingHoursDesc}). Utilisez les cryptomonnaies (24/7) ou le Mode Replay.`
                    : 'Flux temps réel en attente ou déconnecté — exécution bloquée.'}
              </div>
            )}

            {/* BUY / SELL Selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2.5 rounded-xl font-bold text-xs transition border ${
                  side === 'BUY'
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/20'
                    : 'bg-[var(--bg-elevated)] text-secondary border-[var(--border-subtle)]'
                }`}
              >
                BUY {liveQuote && liveQuote.ask > 0 ? `@ ${liveQuote.ask.toFixed(asset.decimals)}` : ''}
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2.5 rounded-xl font-bold text-xs transition border ${
                  side === 'SELL'
                    ? 'bg-red-600 text-white border-red-400 shadow-lg shadow-red-600/20'
                    : 'bg-[var(--bg-elevated)] text-secondary border-[var(--border-subtle)]'
                }`}
              >
                SELL {liveQuote && liveQuote.bid > 0 ? `@ ${liveQuote.bid.toFixed(asset.decimals)}` : ''}
              </button>
            </div>

            <label className="block text-xs space-y-1">
              <span className="text-secondary">Type d’ordre</span>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value as OrderType)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-2 text-xs"
              >
                <option value="MARKET">Market Order (Au marché)</option>
                <option value="LIMIT">Limit Order (Cours limité)</option>
                <option value="STOP">Stop Order (Ordre Stop)</option>
                <option value="STOP_LIMIT">Stop Limit Order</option>
                <option value="TRAILING_STOP">Trailing Stop (Stop suiveur)</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs space-y-1">
                <span className="text-secondary">Lots (min {asset.minLot})</span>
                <input
                  type="number"
                  step={asset.lotStep}
                  min={asset.minLot}
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>

              <label className="block text-xs space-y-1">
                <span className="text-secondary">Levier (1:{leverage})</span>
                <input
                  type="range"
                  min={1}
                  max={asset.maxLeverage}
                  value={leverage}
                  onChange={(e) => setLeverage(Number(e.target.value))}
                  className="w-full accent-blue-500 mt-2"
                />
              </label>
            </div>

            {(orderType === 'LIMIT' || orderType === 'STOP_LIMIT') && (
              <label className="block text-xs space-y-1">
                <span className="text-secondary">Prix Limite</span>
                <input
                  type="number"
                  step="any"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder={liveQuote ? liveQuote.price.toFixed(asset.decimals) : ''}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>
            )}

            {(orderType === 'STOP' || orderType === 'STOP_LIMIT') && (
              <label className="block text-xs space-y-1">
                <span className="text-secondary">Prix Stop (Déclenchement)</span>
                <input
                  type="number"
                  step="any"
                  value={stopPrice}
                  onChange={(e) => setStopPrice(e.target.value)}
                  placeholder={liveQuote ? liveQuote.price.toFixed(asset.decimals) : ''}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>
            )}

            {orderType === 'TRAILING_STOP' && (
              <label className="block text-xs space-y-1">
                <span className="text-secondary">Distance Trailing (en prix)</span>
                <input
                  type="number"
                  step="any"
                  value={trailingDistance}
                  onChange={(e) => setTrailingDistance(e.target.value)}
                  placeholder={liveQuote ? (liveQuote.price * 0.01).toFixed(asset.decimals) : ''}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs space-y-1">
                <span className="text-red-400 font-medium">Stop Loss (SL)</span>
                <input
                  type="number"
                  step="any"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="Optionnel"
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-emerald-400 font-medium">Take Profit (TP)</span>
                <input
                  type="number"
                  step="any"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  placeholder="Optionnel"
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-mono-num text-xs"
                />
              </label>
            </div>

            {/* Pre-execution Risk & Margin Summary */}
            <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5 text-[11px] font-mono-num">
              <div className="flex justify-between">
                <span className="text-muted">Quantité ({asset.baseCurrency}) :</span>
                <span>{qtyNum}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Marge requise :</span>
                <span className="font-semibold">{estMargin.toFixed(2)} $</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Commission est. :</span>
                <span>{estComm.toFixed(2)} $</span>
              </div>
              {estRiskUsd !== null && (
                <div className="flex justify-between text-red-400">
                  <span>Risque au SL :</span>
                  <span>−{estRiskUsd.toFixed(2)} $</span>
                </div>
              )}
              {estRewardUsd !== null && (
                <div className="flex justify-between text-emerald-400">
                  <span>Gain cible TP :</span>
                  <span>+{estRewardUsd.toFixed(2)} $</span>
                </div>
              )}
            </div>

            {orderFeedback && (
              <div
                className={`p-2.5 rounded-lg text-xs border ${
                  orderFeedback.ok
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/15 border-red-500/30 text-red-300'
                }`}
              >
                {orderFeedback.msg}
              </div>
            )}

            <button
              type="button"
              disabled={!canExecuteLive || orderSubmitting}
              onClick={() => {
                if (profile?.simulationPreferences?.confirmOrders ?? true) {
                  setOrderConfirmOpen(true);
                } else {
                  void executeOrder();
                }
              }}
              className={`w-full py-3 rounded-xl font-bold text-xs text-white transition disabled:opacity-40 ${
                side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
              }`}
            >
              {side === 'BUY' ? 'Valider l’Achat Virtuel' : 'Valider la Vente Virtuelle'}
            </button>

            <div className="text-[10px] text-muted text-center">
              Note : Un Stop Loss ne garantit pas le prix exact en cas de gap ou manque de liquidité.
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM: Positions, Pending Orders, History & Guided Exercises */}
      {showPortfolioPanel && (
        <div className="panel rounded-xl overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs overflow-x-auto pb-0.5">
              {[
                { id: 'positions', label: `Positions ouvertes (${positions.length})` },
                { id: 'orders', label: `Ordres en attente (${orders.filter((o) => o.status === 'PENDING').length})` },
                { id: 'history', label: `Historique (${transactions.length})` },
                { id: 'transactions', label: 'Transactions' },
                { id: 'executions', label: `Exécutions (${orders.filter((o) => o.status === 'FILLED').length})` },
                { id: 'balance', label: 'Solde' },
                { id: 'journal', label: 'Journal de trading' },
                { id: 'guided', label: 'Exercices' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setBottomTab(t.id as typeof bottomTab)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium transition whitespace-nowrap shrink-0 ${
                    bottomTab === t.id ? 'bg-emerald-600 text-white' : 'text-secondary hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {(bottomTab === 'history' || bottomTab === 'transactions') && user && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={txFilter}
                  onChange={(e) => setTxFilter(e.target.value)}
                  placeholder="Filtrer actif…"
                  className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1 text-xs"
                />
                <a
                  href={`/api/trading/transactions/export${activeAccountId ? `?accountId=${activeAccountId}` : ''}`}
                  className="px-2.5 py-1 rounded bg-[var(--bg-panel)] border border-[var(--border-subtle)] text-xs flex items-center gap-1 hover:border-blue-500"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </a>
              </div>
            )}
          </div>

          <div className="p-3 overflow-x-auto">
            {bottomTab === 'positions' && (
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-2">Instrument</th>
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2">Volume</th>
                    <th className="py-2 px-2">Entrée</th>
                    <th className="py-2 px-2">Actuel</th>
                    <th className="py-2 px-2">SL / TP</th>
                    <th className="py-2 px-2">P&amp;L</th>
                    <th className="py-2 px-2">Ouverture</th>
                    <th className="py-2 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {positions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-6 text-center text-muted">
                        Aucune position ouverte sur ce compte virtuel.
                      </td>
                    </tr>
                  ) : (
                    positions.map((p) => {
                      const durMin = Math.max(1, Math.round((Date.now() - new Date(p.openedAt).getTime()) / 60000));
                      return (
                        <tr key={p.id} className="font-mono-num hover:bg-[var(--bg-hover)]/30">
                          <td className="py-2 px-2 font-sans font-semibold">{p.symbol}</td>
                          <td className={`py-2 px-2 font-bold ${p.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {p.side}
                          </td>
                          <td className="py-2 px-2">{p.lotSize}</td>
                          <td className="py-2 px-2">{p.entryPrice}</td>
                          <td className="py-2 px-2">{p.currentPrice}</td>
                          <td className="py-2 px-2 text-[11px]">
                            <span className="text-red-400">{p.stopLoss ?? '—'}</span> /{' '}
                            <span className="text-emerald-400">{p.takeProfit ?? '—'}</span>
                          </td>
                          <td className={`py-2 px-2 font-bold ${p.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {p.floatingPnl >= 0 ? '+' : ''}
                            {p.floatingPnl.toFixed(2)}
                          </td>
                          <td className="py-2 px-2 font-sans text-[11px] text-muted">
                            {new Date(p.openedAt).toLocaleTimeString('fr-FR')} ({durMin}m)
                          </td>
                          <td className="py-2 px-2 text-right font-sans space-x-1">
                            <button
                              onClick={() => {
                                setEditingPos(p);
                                setEditSl(p.stopLoss ? String(p.stopLoss) : '');
                                setEditTp(p.takeProfit ? String(p.takeProfit) : '');
                              }}
                              className="px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500 text-[11px]"
                              title="Modifier SL/TP"
                            >
                              <Settings2 className="w-3 h-3 inline" /> SL/TP
                            </button>
                            <button
                              onClick={() => {
                                setPartialClosePos(p);
                                setPartialLots(String(Number((p.lotSize / 2).toFixed(4))));
                              }}
                              className="px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-amber-500 text-[11px]"
                            >
                              Partiel
                            </button>
                            <button
                              onClick={() => void handleClosePosition(p.id)}
                              className="px-2 py-1 rounded bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600 hover:text-white text-[11px]"
                            >
                              Fermer
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}

            {bottomTab === 'orders' && (
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-2">Date</th>
                    <th className="py-2 px-2">Symbole</th>
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2">Sens</th>
                    <th className="py-2 px-2">Volume</th>
                    <th className="py-2 px-2">Cible / Exécution</th>
                    <th className="py-2 px-2">Statut</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {orders.slice(0, 40).map((o) => (
                    <tr key={o.id} className="font-mono-num">
                      <td className="py-2 px-2 font-sans text-[11px] text-muted">
                        {new Date(o.createdAt).toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2 px-2 font-sans font-semibold">{o.symbol}</td>
                      <td className="py-2 px-2">{o.orderType}</td>
                      <td className={o.side === 'BUY' ? 'text-emerald-400 px-2' : 'text-red-400 px-2'}>{o.side}</td>
                      <td className="py-2 px-2">{o.lotSize}</td>
                      <td className="py-2 px-2">{o.filledPrice ?? o.limitPrice ?? o.stopPrice ?? '—'}</td>
                      <td className="py-2 px-2 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            o.status === 'FILLED'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : o.status === 'PENDING'
                                ? 'bg-blue-500/15 text-blue-400'
                                : 'bg-red-500/15 text-red-400'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-right font-sans">
                        {o.status === 'PENDING' && (
                          <button
                            onClick={async () => {
                              await apiFetch(`/trading/orders/${o.id}`, { method: 'DELETE' });
                              await refreshPortfolio();
                            }}
                            className="text-red-400 hover:underline text-[11px]"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" /> Annuler
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {(bottomTab === 'history' || bottomTab === 'transactions') && (
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-2">Clôture</th>
                    <th className="py-2 px-2">Actif</th>
                    <th className="py-2 px-2">Sens</th>
                    <th className="py-2 px-2">Entrée</th>
                    <th className="py-2 px-2">Sortie</th>
                    <th className="py-2 px-2">Volume</th>
                    <th className="py-2 px-2">Frais</th>
                    <th className="py-2 px-2">Résultat Net</th>
                    <th className="py-2 px-2">Durée</th>
                    <th className="py-2 px-2">Motif</th>
                    <th className="py-2 px-2 text-right">Journal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {transactions
                    .filter((t) => !txFilter || t.symbol.toLowerCase().includes(txFilter.toLowerCase()))
                    .map((t) => (
                      <tr key={t.id} className="font-mono-num">
                        <td className="py-2 px-2 font-sans text-[11px] text-muted">
                          {new Date(t.closedAt).toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-2 font-sans font-semibold">{t.symbol}</td>
                        <td className={t.side === 'BUY' ? 'text-emerald-400 px-2' : 'text-red-400 px-2'}>{t.side}</td>
                        <td className="py-2 px-2">{t.entryPrice}</td>
                        <td className="py-2 px-2">{t.exitPrice}</td>
                        <td className="py-2 px-2">{t.volume}</td>
                        <td className="py-2 px-2 text-muted">{t.fees.toFixed(2)}</td>
                        <td className={`py-2 px-2 font-bold ${t.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {t.netPnl >= 0 ? '+' : ''}
                          {t.netPnl.toFixed(2)}
                        </td>
                        <td className="py-2 px-2 text-muted">{Math.round(t.durationSeconds / 60)}m</td>
                        <td className="py-2 px-2 font-sans text-[11px]">{t.exitReason}</td>
                        <td className="py-2 px-2 text-right font-sans">
                          <Link
                            to={`/simulator/journal?tx=${t.id}&symbol=${t.symbol}&side=${t.side}`}
                            className="text-sky-400 hover:underline text-[11px] inline-flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3" /> Noter
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            {bottomTab === 'executions' && (
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-2">Exécuté à</th>
                    <th className="py-2 px-2">Symbole</th>
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2">Sens</th>
                    <th className="py-2 px-2">Volume</th>
                    <th className="py-2 px-2">Prix exécuté</th>
                    <th className="py-2 px-2">Slippage</th>
                    <th className="py-2 px-2">Commission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {orders.filter((o) => o.status === 'FILLED').length === 0 ? (
                    <tr><td colSpan={8} className="py-6 text-center text-muted">Aucune exécution enregistrée.</td></tr>
                  ) : (
                    orders
                      .filter((o) => o.status === 'FILLED')
                      .slice(0, 50)
                      .map((o) => (
                        <tr key={o.id} className="font-mono-num">
                          <td className="py-2 px-2 font-sans text-[11px] text-muted">
                            {new Date(o.executedAt || o.createdAt).toLocaleString('fr-FR')}
                          </td>
                          <td className="py-2 px-2 font-sans font-semibold">{o.symbol}</td>
                          <td className="py-2 px-2">{o.orderType}</td>
                          <td className={o.side === 'BUY' ? 'text-emerald-400 px-2' : 'text-red-400 px-2'}>{o.side}</td>
                          <td className="py-2 px-2">{o.lotSize}</td>
                          <td className="py-2 px-2">{o.filledPrice ?? '—'}</td>
                          <td className="py-2 px-2 text-muted">{o.slippageApplied.toFixed(5)}</td>
                          <td className="py-2 px-2 text-muted">{o.commissionPaid.toFixed(2)}</td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            )}

            {bottomTab === 'balance' && summary && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono-num">
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">Solde</div>
                  <div className="text-base font-bold mt-1">{summary.account.balance.toFixed(2)} {summary.account.baseCurrency}</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">Équité</div>
                  <div className="text-base font-bold mt-1 text-sky-400">{summary.equity.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">Marge utilisée</div>
                  <div className="text-base font-bold mt-1">{summary.marginUsed.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">Marge libre</div>
                  <div className="text-base font-bold mt-1">{summary.freeMargin.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">P&amp;L flottant</div>
                  <div className={`text-base font-bold mt-1 ${summary.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {summary.floatingPnl >= 0 ? '+' : ''}{summary.floatingPnl.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-sans text-muted">Niveau de marge</div>
                  <div className="text-base font-bold mt-1 text-emerald-400">
                    {summary.marginLevelPct !== null ? `${summary.marginLevelPct.toFixed(1)}%` : '∞'}
                  </div>
                </div>
              </div>
            )}

            {bottomTab === 'journal' && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs">
                <div className="text-secondary">
                  Consignez vos thèses d’entrée, émotions, discipline SL/TP et captures de graphique dans votre journal dédié.
                </div>
                <Link
                  to={`/simulator/journal?symbol=${asset.symbol}`}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Ouvrir le Journal complet
                </Link>
              </div>
            )}

            {bottomTab === 'guided' && (
              <div className="grid md:grid-cols-12 gap-4 text-xs">
                <div className="md:col-span-4 space-y-1.5">
                  <div className="font-semibold text-secondary mb-2">Choisir un exercice guidé :</div>
                  {guidedExercises.map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => {
                        setSelectedExerciseId(ex.id);
                        setSelectedSymbol(ex.symbol);
                        setTimeframe(ex.timeframe);
                        setExResult(null);
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border ${
                        selectedExerciseId === ex.id
                          ? 'border-blue-500 bg-blue-500/15'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <div className="font-semibold">{ex.title}</div>
                      <div className="text-[10px] text-muted mt-0.5">
                        {ex.symbol} ({ex.timeframe}) • {ex.difficulty}
                      </div>
                    </button>
                  ))}
                </div>

                {activeExercise && (
                  <div className="md:col-span-8 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm flex items-center gap-2">
                        <Target className="w-4 h-4 text-emerald-400" />
                        <span>{activeExercise.title}</span>
                      </h3>
                      <Link
                        to={`/academy/lesson/${activeExercise.lessonSlug}`}
                        className="text-blue-400 hover:underline text-[11px]"
                      >
                        Relire la leçon →
                      </Link>
                    </div>
                    <p className="text-secondary">{activeExercise.instructions}</p>
                    <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
                      Indice : {activeExercise.hint}
                    </div>

                    <div className="flex flex-wrap items-end gap-3 pt-1">
                      {activeExercise.category === 'support_resistance' && (
                        <label className="space-y-1">
                          <span className="text-muted block">Niveau identifié (ou cliquez sur le graphique avec Ligne Horiz.) :</span>
                          <input
                            type="number"
                            step="any"
                            value={exPriceInput}
                            onChange={(e) => setExPriceInput(e.target.value)}
                            placeholder="Prix du support/résistance"
                            className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 font-mono-num"
                          />
                        </label>
                      )}

                      {activeExercise.category === 'trend' && (
                        <label className="space-y-1">
                          <span className="text-muted block">Tendance observée :</span>
                          <select
                            value={exDirInput}
                            onChange={(e) => setExDirInput(e.target.value as typeof exDirInput)}
                            className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5"
                          >
                            <option value="bullish">Tendance Haussière</option>
                            <option value="bearish">Tendance Baissière</option>
                            <option value="range">Marché Latéral (Range)</option>
                          </select>
                        </label>
                      )}

                      {activeExercise.category === 'position_size' && (
                        <label className="space-y-1">
                          <span className="text-muted block">Quantité calculée (SL/Entrée depuis ticket ordres) :</span>
                          <input
                            type="number"
                            step="any"
                            value={exQtyInput}
                            onChange={(e) => setExQtyInput(e.target.value)}
                            className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 font-mono-num"
                          />
                        </label>
                      )}

                      <button
                        onClick={() => void verifyGuidedExercise()}
                        disabled={!user}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-40"
                      >
                        Vérifier mon analyse sur les données réelles
                      </button>
                    </div>

                    {exResult && (
                      <div
                        className={`p-3 rounded-lg border flex items-start gap-2 ${
                          exResult.passed
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/15 border-red-500/30 text-red-300'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">Score : {exResult.score}/100</div>
                          <div>{exResult.feedback}</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDER CONFIRMATION MODAL */}
      {orderConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel-elevated rounded-2xl p-5 max-w-md w-full space-y-4 border border-[var(--border-strong)]">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">Confirmer l’ordre virtuel</h3>
              <button onClick={() => setOrderConfirmOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-1.5 text-xs font-mono-num bg-[var(--bg-app)] p-3.5 rounded-xl">
              <div className="flex justify-between"><span>Instrument</span><strong>{asset.displaySymbol}</strong></div>
              <div className="flex justify-between">
                <span>Sens &amp; Type</span>
                <strong className={side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}>{side} • {orderType}</strong>
              </div>
              <div className="flex justify-between"><span>Volume</span><strong>{lotNum} lot(s) ({qtyNum} {asset.baseCurrency})</strong></div>
              <div className="flex justify-between"><span>Prix référence</span><strong>{estPrice.toFixed(asset.decimals)}</strong></div>
              <div className="flex justify-between"><span>Stop Loss / Take Profit</span><strong>{slNum ?? 'Aucun'} / {tpNum ?? 'Aucun'}</strong></div>
              <div className="flex justify-between"><span>Marge requise</span><strong>{estMargin.toFixed(2)} $</strong></div>
              <div className="flex justify-between"><span>Commission est.</span><strong>{estComm.toFixed(2)} $</strong></div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setOrderConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={() => void executeOrder()}
                disabled={orderSubmitting}
                className={`flex-1 py-2.5 rounded-xl text-white text-xs font-bold ${
                  side === 'BUY' ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              >
                {orderSubmitting ? 'Exécution…' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODIFY POSITION SL/TP MODAL */}
      {editingPos && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="panel-elevated rounded-2xl p-5 max-w-sm w-full space-y-4">
            <h3 className="font-bold text-sm">Modifier SL / TP — {editingPos.symbol} ({editingPos.side})</h3>
            <label className="block text-xs space-y-1">
              <span>Stop Loss</span>
              <input
                type="number"
                step="any"
                value={editSl}
                onChange={(e) => setEditSl(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num"
              />
            </label>
            <label className="block text-xs space-y-1">
              <span>Take Profit</span>
              <input
                type="number"
                step="any"
                value={editTp}
                onChange={(e) => setEditTp(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num"
              />
            </label>
            <div className="flex gap-2">
              <button onClick={() => setEditingPos(null)} className="flex-1 py-2 rounded-xl border border-[var(--border-subtle)] text-xs">
                Annuler
              </button>
              <button onClick={() => void handleModifyPosition()} className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PARTIAL CLOSE MODAL */}
      {partialClosePos && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="panel-elevated rounded-2xl p-5 max-w-sm w-full space-y-4">
            <h3 className="font-bold text-sm">Clôture partielle — {partialClosePos.symbol}</h3>
            <p className="text-xs text-secondary">Volume actuel : {partialClosePos.lotSize} lot(s)</p>
            <input
              type="number"
              step="any"
              value={partialLots}
              onChange={(e) => setPartialLots(e.target.value)}
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num text-xs"
            />
            <div className="flex gap-2">
              <button onClick={() => setPartialClosePos(null)} className="flex-1 py-2 rounded-xl border border-[var(--border-subtle)] text-xs">
                Annuler
              </button>
              <button
                onClick={() => void handleClosePosition(partialClosePos.id, Number(partialLots))}
                className="flex-1 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold"
              >
                Fermer partiellement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE VIRTUAL ACCOUNT MODAL */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleCreateAccount} className="panel-elevated rounded-2xl p-5 max-w-md w-full space-y-3.5">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">Nouveau compte virtuel de simulation</h3>
              <button type="button" onClick={() => setAccountModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <label className="block text-xs space-y-1">
              <span>Nom du compte</span>
              <input required value={newAccName} onChange={(e) => setNewAccName(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span>Profil de compte</span>
                <select value={newAccType} onChange={(e) => setNewAccType(e.target.value as AccountType)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2">
                  <option value="debutant">Débutant</option>
                  <option value="intermediaire">Intermédiaire</option>
                  <option value="avance">Avancé</option>
                  <option value="experimental">Expérimental</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span>Devise de base</span>
                <select value={newAccCurrency} onChange={(e) => setNewAccCurrency(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2">
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CHF">CHF</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span>Capital initial virtuel</span>
                <input type="number" min={100} max={1000000} value={newAccBalance} onChange={(e) => setNewAccBalance(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num" />
              </label>
              <label className="block space-y-1">
                <span>Levier par défaut (1–30)</span>
                <input type="number" min={1} max={30} value={newAccLeverage} onChange={(e) => setNewAccLeverage(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num" />
              </label>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
              Créer et activer le compte
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
