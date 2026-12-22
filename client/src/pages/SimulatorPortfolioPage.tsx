import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FolderPlus, Plus, Star, Trash2, X } from 'lucide-react';
import type { AccountSummary, Order, Position, TradingAccount, TransactionRecord } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';
import { PageHeader } from '../components/ui/Primitives.js';

interface WatchlistItem {
  id: string;
  name: string;
  symbols: string[];
  isDefault: boolean;
}

interface SimMetrics {
  metrics: {
    dailyPnl: number;
    monthlyPnl: number;
    annualPnl: number;
    totalReturnPct: number;
    maxDrawdownPct: number;
  };
}

function WatchlistSymbolRow({ symbol, onRemove }: { symbol: string; onRemove: () => void }) {
  const { assets } = useMarket();
  const q = useQuote(symbol);
  const asset = assets.find((a) => a.symbol === symbol);
  const up = (q?.changePct24h ?? 0) >= 0;

  return (
    <tr className="font-mono-num hover:bg-[var(--bg-hover)]/40">
      <td className="py-2.5 px-3 font-sans">
        <Link to={`/simulator/terminal?symbol=${symbol}`} className="font-semibold text-primary hover:text-emerald-400">
          {asset?.displaySymbol || symbol}
        </Link>
        <div className="text-[10px] text-muted">{asset?.name || symbol}</div>
      </td>
      <td className="py-2.5 px-3">{q && q.price > 0 ? q.price.toFixed(asset?.decimals ?? 2) : '—'}</td>
      <td className="py-2.5 px-3 text-emerald-400">{q && q.bid > 0 ? q.bid.toFixed(asset?.decimals ?? 2) : '—'}</td>
      <td className="py-2.5 px-3 text-red-400">{q && q.ask > 0 ? q.ask.toFixed(asset?.decimals ?? 2) : '—'}</td>
      <td className={`py-2.5 px-3 font-semibold ${up ? 'text-emerald-400' : 'text-red-400'}`}>
        {q ? `${up ? '+' : ''}${q.changePct24h.toFixed(2)}%` : '—'}
      </td>
      <td className="py-2.5 px-3 text-right font-sans space-x-2">
        <Link to={`/simulator/terminal?symbol=${symbol}`} className="text-sky-400 hover:underline text-[11px]">
          Ouvrir
        </Link>
        <button onClick={onRemove} className="text-muted hover:text-red-400" title="Retirer">
          <X className="w-3.5 h-3.5 inline" />
        </button>
      </td>
    </tr>
  );
}

export function SimulatorPortfolioPage({
  section,
}: {
  section: 'portfolio' | 'positions' | 'orders' | 'history' | 'watchlist';
}) {
  const { user } = useAuth();
  const { assets } = useMarket();

  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [simMetrics, setSimMetrics] = useState<SimMetrics | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [txs, setTxs] = useState<TransactionRecord[]>([]);
  const [watchlists, setWatchlists] = useState<WatchlistItem[]>([]);
  const [activeWlId, setActiveWlId] = useState<string>('');
  const [newWlName, setNewWlName] = useState('');
  const [addSymbol, setAddSymbol] = useState('BTCUSDT');
  const [txFilter, setTxFilter] = useState('');

  const loadData = useCallback(
    async (accIdOverride?: string) => {
      if (!user) return;
      const accs = await apiFetch<TradingAccount[]>('/trading/accounts');
      setAccounts(accs);
      const chosen = accs.find((a) => a.id === (accIdOverride || activeId)) || accs.find((a) => a.isActive) || accs[0];
      if (!chosen) return;
      setActiveId(chosen.id);

      const [sum, pos, ord, tr, wls, stats] = await Promise.all([
        apiFetch<AccountSummary>(`/trading/accounts/${chosen.id}/summary`),
        apiFetch<Position[]>(`/trading/positions?accountId=${chosen.id}&status=OPEN`),
        apiFetch<Order[]>(`/trading/orders?accountId=${chosen.id}`),
        apiFetch<TransactionRecord[]>(`/trading/transactions?accountId=${chosen.id}&limit=150&replay=false`),
        apiFetch<WatchlistItem[]>('/trading/watchlists'),
        apiFetch<SimMetrics>(`/analytics/simulator-dashboard?accountId=${chosen.id}`),
      ]);
      setSummary(sum);
      setPositions(pos);
      setOrders(ord);
      setTxs(tr);
      setWatchlists(wls);
      setSimMetrics(stats);
      if (wls.length > 0 && !wls.some((w) => w.id === activeWlId)) {
        setActiveWlId(wls[0].id);
      }
    },
    [user, activeId, activeWlId],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto panel rounded-xl p-8 text-center space-y-3">
        <h1 className="text-lg font-bold">Connexion requise</h1>
        <p className="text-xs text-secondary">
          Connectez-vous pour gérer votre portefeuille virtuel, vos positions, vos ordres et vos watchlists.
        </p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  const activeWl = watchlists.find((w) => w.id === activeWlId) || watchlists[0];
  const titles: Record<typeof section, string> = {
    portfolio: 'Portefeuille & Marge',
    positions: `Positions ouvertes (${positions.length})`,
    orders: `Ordres (${orders.filter((o) => o.status === 'PENDING').length} en attente)`,
    history: `Historique des transactions (${txs.length})`,
    watchlist: 'Gestion des Watchlists',
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      <PageHeader
        kicker="Portefeuille virtuel"
        title={titles[section]}
        description="Données synchronisées sur votre compte virtuel sélectionné."
        actions={
          <>
            <select
              value={activeId}
              onChange={(e) => void loadData(e.target.value)}
              className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs text-primary outline-none focus:border-emerald-500/60"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.baseCurrency})
                </option>
              ))}
            </select>

            <Link
              to="/simulator/terminal"
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium ui-transition"
            >
              Ouvrir Terminal
            </Link>
          </>
        }
      />

      {section === 'portfolio' && summary && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--border-subtle)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
            <div className="py-4 px-1 lg:pr-5">
              <div className="text-[11px] text-muted">Solde</div>
              <div className="text-xl font-display font-bold font-mono-num mt-1 text-primary">
                {summary.account.balance.toFixed(2)} {summary.account.baseCurrency}
              </div>
              <div className="text-[11px] text-secondary mt-1">Initial : {summary.account.initialBalance.toFixed(2)}</div>
            </div>
            <div className="py-4 px-1 lg:px-5">
              <div className="text-[11px] text-muted">Équité</div>
              <div className="text-xl font-display font-bold font-mono-num mt-1 text-sky-400">
                {summary.equity.toFixed(2)} {summary.account.baseCurrency}
              </div>
              <div className={`text-[11px] font-mono-num mt-1 ${summary.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                Flottant : {summary.floatingPnl >= 0 ? '+' : ''}{summary.floatingPnl.toFixed(2)}
              </div>
            </div>
            <div className="py-4 px-1 lg:px-5">
              <div className="text-[11px] text-muted">Marge utilisée</div>
              <div className="text-xl font-display font-bold font-mono-num mt-1 text-primary">{summary.marginUsed.toFixed(2)}</div>
              <div className="text-[11px] text-secondary mt-1">Disponible : {summary.freeMargin.toFixed(2)}</div>
            </div>
            <div className="py-4 px-1 lg:pl-5">
              <div className="text-[11px] text-muted">Niveau de marge</div>
              <div className="text-xl font-display font-bold font-mono-num mt-1 text-emerald-400">
                {summary.marginLevelPct !== null ? `${summary.marginLevelPct.toFixed(1)}%` : '∞'}
              </div>
              <div className="text-[11px] text-secondary mt-1">Appel 100 % · Liq. 50 %</div>
            </div>
          </div>

          {simMetrics && (
            <div className="grid grid-cols-2 md:grid-cols-5 border-b border-[var(--border-subtle)] pb-5 gap-y-4 md:divide-x divide-[var(--border-subtle)]">
              {[
                { label: 'Perf. Jour', val: `${simMetrics.metrics.dailyPnl >= 0 ? '+' : ''}${simMetrics.metrics.dailyPnl.toFixed(2)}`, pos: simMetrics.metrics.dailyPnl >= 0 },
                { label: 'Perf. Mois', val: `${simMetrics.metrics.monthlyPnl >= 0 ? '+' : ''}${simMetrics.metrics.monthlyPnl.toFixed(2)}`, pos: simMetrics.metrics.monthlyPnl >= 0 },
                { label: 'Perf. Année', val: `${simMetrics.metrics.annualPnl >= 0 ? '+' : ''}${simMetrics.metrics.annualPnl.toFixed(2)}`, pos: simMetrics.metrics.annualPnl >= 0 },
                { label: 'Rendement Total', val: `${simMetrics.metrics.totalReturnPct >= 0 ? '+' : ''}${simMetrics.metrics.totalReturnPct.toFixed(2)}%`, pos: simMetrics.metrics.totalReturnPct >= 0 },
                { label: 'Drawdown Max', val: `-${simMetrics.metrics.maxDrawdownPct.toFixed(2)}%`, pos: false },
              ].map((k, idx) => (
                <div key={k.label} className={idx === 0 ? 'md:pr-4' : 'md:px-4'}>
                  <div className="text-[11px] text-muted">{k.label}</div>
                  <div className={`text-lg font-mono-num font-semibold mt-1 ${k.pos ? 'text-emerald-400' : 'text-red-400'}`}>
                    {k.val}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(section === 'positions' || section === 'portfolio') && (
        <div className="panel rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold">
            Positions ouvertes ({positions.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Actif</th>
                  <th className="py-2 px-3">Sens</th>
                  <th className="py-2 px-3">Lots</th>
                  <th className="py-2 px-3">Entrée</th>
                  <th className="py-2 px-3">Actuel</th>
                  <th className="py-2 px-3">SL / TP</th>
                  <th className="py-2 px-3">Marge</th>
                  <th className="py-2 px-3">P&amp;L</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {positions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 text-center text-muted">
                      Aucune position ouverte.
                    </td>
                  </tr>
                ) : (
                  positions.map((p) => (
                    <tr key={p.id} className="font-mono-num hover:bg-[var(--bg-hover)]/30">
                      <td className="py-2.5 px-3 font-sans font-semibold">{p.symbol}</td>
                      <td className={`py-2.5 px-3 font-bold ${p.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>{p.side}</td>
                      <td className="py-2.5 px-3">{p.lotSize}</td>
                      <td className="py-2.5 px-3">{p.entryPrice}</td>
                      <td className="py-2.5 px-3">{p.currentPrice}</td>
                      <td className="py-2.5 px-3 text-[11px]">
                        <span className="text-red-400">{p.stopLoss ?? '—'}</span> / <span className="text-emerald-400">{p.takeProfit ?? '—'}</span>
                      </td>
                      <td className="py-2.5 px-3">{p.marginUsed.toFixed(2)}</td>
                      <td className={`py-2.5 px-3 font-bold ${p.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {p.floatingPnl >= 0 ? '+' : ''}{p.floatingPnl.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-sans">
                        <button
                          onClick={async () => {
                            await apiFetch(`/trading/positions/${p.id}/close`, { method: 'POST' });
                            await loadData();
                          }}
                          className="px-2.5 py-1 rounded bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600 hover:text-white text-[11px]"
                        >
                          Clôturer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'orders' && (
        <div className="panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <tr>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Symbole</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Sens</th>
                  <th className="py-2 px-3">Lots</th>
                  <th className="py-2 px-3">Prix</th>
                  <th className="py-2 px-3">Statut</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {orders.length === 0 ? (
                  <tr><td colSpan={8} className="py-6 text-center text-muted">Aucun ordre enregistré.</td></tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="font-mono-num">
                      <td className="py-2.5 px-3 font-sans text-[11px] text-muted">{new Date(o.createdAt).toLocaleString('fr-FR')}</td>
                      <td className="py-2.5 px-3 font-sans font-semibold">{o.symbol}</td>
                      <td className="py-2.5 px-3">{o.orderType}</td>
                      <td className={`py-2.5 px-3 ${o.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>{o.side}</td>
                      <td className="py-2.5 px-3">{o.lotSize}</td>
                      <td className="py-2.5 px-3">{o.filledPrice ?? o.limitPrice ?? o.stopPrice ?? '—'}</td>
                      <td className="py-2.5 px-3 font-sans">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          o.status === 'FILLED' ? 'bg-emerald-500/15 text-emerald-400' :
                          o.status === 'PENDING' ? 'bg-sky-500/15 text-sky-400' :
                          'bg-red-500/15 text-red-400'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-sans">
                        {o.status === 'PENDING' && (
                          <button
                            onClick={async () => {
                              await apiFetch(`/trading/orders/${o.id}`, { method: 'DELETE' });
                              await loadData();
                            }}
                            className="text-red-400 hover:underline text-[11px]"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" /> Annuler
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'history' && (
        <div className="panel rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={txFilter}
              onChange={(e) => setTxFilter(e.target.value)}
              placeholder="Filtrer par symbole…"
              className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2.5 py-1 text-xs"
            />
            <a
              href={`/api/trading/transactions/export${activeId ? `?accountId=${activeId}` : ''}`}
              className="px-3 py-1 rounded bg-[var(--bg-panel)] border border-[var(--border-strong)] text-xs flex items-center gap-1.5 hover:border-emerald-500"
            >
              <Download className="w-3.5 h-3.5" /> Exporter CSV
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Clôture</th>
                  <th className="py-2 px-3">Symbole</th>
                  <th className="py-2 px-3">Sens</th>
                  <th className="py-2 px-3">Entrée</th>
                  <th className="py-2 px-3">Sortie</th>
                  <th className="py-2 px-3">Volume</th>
                  <th className="py-2 px-3">Frais</th>
                  <th className="py-2 px-3">P&amp;L Net</th>
                  <th className="py-2 px-3">Motif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {txs
                  .filter((t) => !txFilter || t.symbol.toLowerCase().includes(txFilter.toLowerCase()))
                  .map((t) => (
                    <tr key={t.id} className="font-mono-num">
                      <td className="py-2.5 px-3 font-sans text-[11px] text-muted">{new Date(t.closedAt).toLocaleString('fr-FR')}</td>
                      <td className="py-2.5 px-3 font-sans font-semibold">{t.symbol}</td>
                      <td className={`py-2.5 px-3 ${t.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>{t.side}</td>
                      <td className="py-2.5 px-3">{t.entryPrice}</td>
                      <td className="py-2.5 px-3">{t.exitPrice}</td>
                      <td className="py-2.5 px-3">{t.volume}</td>
                      <td className="py-2.5 px-3 text-muted">{t.fees.toFixed(2)}</td>
                      <td className={`py-2.5 px-3 font-bold ${t.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {t.netPnl >= 0 ? '+' : ''}{t.netPnl.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[11px]">{t.exitReason}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'watchlist' && (
        <div className="space-y-4">
          <div className="panel rounded-xl p-4 flex flex-wrap items-center gap-2.5 text-xs">
            <select
              value={activeWl?.id || ''}
              onChange={(e) => setActiveWlId(e.target.value)}
              className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5"
            >
              {watchlists.map((w) => (
                <option key={w.id} value={w.id}>{w.name} ({w.symbols.length})</option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <select
                value={addSymbol}
                onChange={(e) => setAddSymbol(e.target.value)}
                className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5"
              >
                {assets.map((a) => (
                  <option key={a.symbol} value={a.symbol}>{a.displaySymbol} — {a.name}</option>
                ))}
              </select>
              <button
                onClick={async () => {
                  if (!activeWl || activeWl.symbols.includes(addSymbol)) return;
                  const nextSymbols = [...activeWl.symbols, addSymbol];
                  await apiFetch(`/trading/watchlists/${activeWl.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({ symbols: nextSymbols }),
                  });
                  await loadData();
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              <input
                type="text"
                value={newWlName}
                onChange={(e) => setNewWlName(e.target.value)}
                placeholder="Nouvelle liste…"
                className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5"
              />
              <button
                onClick={async () => {
                  if (newWlName.trim().length < 2) return;
                  await apiFetch('/trading/watchlists', {
                    method: 'POST',
                    body: JSON.stringify({ name: newWlName.trim(), symbols: [] }),
                  });
                  setNewWlName('');
                  await loadData();
                }}
                className="px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold flex items-center gap-1"
              >
                <FolderPlus className="w-3.5 h-3.5" /> Créer
              </button>
            </div>
          </div>

          <div className="panel rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400" /> {activeWl?.name || 'Watchlist'}
              </span>
              {activeWl && !activeWl.isDefault && (
                <button
                  onClick={async () => {
                    await apiFetch(`/trading/watchlists/${activeWl.id}`, { method: 'DELETE' });
                    await loadData();
                  }}
                  className="text-red-400 hover:underline text-[11px]"
                >
                  Supprimer cette liste
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-3">Actif</th>
                    <th className="py-2 px-3">Prix</th>
                    <th className="py-2 px-3">Bid</th>
                    <th className="py-2 px-3">Ask</th>
                    <th className="py-2 px-3">24h</th>
                    <th className="py-2 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {(activeWl?.symbols ?? []).length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-muted">Aucun symbole dans cette watchlist.</td></tr>
                  ) : (
                    (activeWl?.symbols ?? []).map((sym) => (
                      <WatchlistSymbolRow
                        key={sym}
                        symbol={sym}
                        onRemove={async () => {
                          if (!activeWl) return;
                          await apiFetch(`/trading/watchlists/${activeWl.id}`, {
                            method: 'PUT',
                            body: JSON.stringify({ symbols: activeWl.symbols.filter((s) => s !== sym) }),
                          });
                          await loadData();
                        }}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
