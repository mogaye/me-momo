import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CandlestickChart,
  History,
  Server,
} from 'lucide-react';
import type { AccountSummary, TradingAccount, TransactionRecord } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';
import { FreshnessLabel } from '../components/ui/Primitives.js';

interface HealthPayload {
  status: string;
  providers?: Array<{ name: string; connected: boolean; latencyMs?: number }>;
}

function WatchTableRow({ symbol, name, decimals }: { symbol: string; name: string; decimals: number }) {
  const q = useQuote(symbol);
  const up = (q?.changePct24h ?? 0) >= 0;
  return (
    <tr className="hover:bg-[var(--bg-hover)]/45 ui-transition">
      <td className="py-2.5 px-3">
        <Link to={`/simulator/terminal?symbol=${symbol}`} className="font-semibold text-primary hover:text-emerald-400 ui-transition">
          {symbol}
        </Link>
        <div className="text-[11px] text-muted truncate max-w-[160px]">{name}</div>
      </td>
      <td className="py-2.5 px-3 text-right font-mono-num text-primary">
        {q && q.price > 0 ? q.price.toFixed(decimals) : '—'}
      </td>
      <td className={`py-2.5 px-3 text-right font-mono-num font-medium ${up ? 'text-emerald-400' : 'text-red-400'}`}>
        {q && q.price > 0 ? `${up ? '+' : ''}${q.changePct24h.toFixed(2)}%` : '—'}
      </td>
      <td className="py-2.5 px-3 text-right hidden sm:table-cell">
        <FreshnessLabel freshness={q?.freshness} />
      </td>
      <td className="py-2.5 px-3 text-right">
        <Link
          to={`/simulator/terminal?symbol=${symbol}`}
          className="text-xs font-medium text-sky-400 hover:underline whitespace-nowrap"
        >
          Ouvrir
        </Link>
      </td>
    </tr>
  );
}

export function SimulatorHomePage() {
  const { user } = useAuth();
  const { assets, clock, connectionState } = useMarket();

  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [recentTx, setRecentTx] = useState<TransactionRecord[]>([]);
  const [favSymbols, setFavSymbols] = useState<string[]>(['BTCUSDT', 'ETHUSDT', 'EURUSD', 'AAPL', 'SPX500', 'XAUUSD']);
  const [health, setHealth] = useState<HealthPayload | null>(null);

  useEffect(() => {
    void apiFetch<HealthPayload>('/health').then(setHealth).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      try {
        const accounts = await apiFetch<TradingAccount[]>('/trading/accounts');
        const active = accounts.find((a) => a.isActive) || accounts[0];
        if (active) {
          const [sum, txs, lists] = await Promise.all([
            apiFetch<AccountSummary>(`/trading/accounts/${active.id}/summary`),
            apiFetch<TransactionRecord[]>(`/trading/transactions?accountId=${active.id}&limit=8&replay=false`),
            apiFetch<Array<{ symbols: string[]; isDefault: boolean }>>('/trading/watchlists'),
          ]);
          setSummary(sum);
          setRecentTx(txs);
          const def = lists.find((w) => w.isDefault) || lists[0];
          if (def && def.symbols.length > 0) setFavSymbols(def.symbols.slice(0, 6));
        }
      } catch {
        // ignore
      }
    })();
  }, [user]);

  const watchAssets = favSymbols
    .map((s) => assets.find((a) => a.symbol === s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const exposureRatio =
    summary && summary.equity > 0 ? (summary.marginUsed / summary.equity) * 100 : 0;

  return (
    <div className="max-w-[1360px] mx-auto space-y-6 pb-8">
      {/* Editorial obsidian command banner with bespoke backdrop */}
      <section className="relative rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-panel)]">
        <img
          src="/images/simulator-backdrop.jpg"
          alt="Surface sombre institutionnelle"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#05070a]/95 via-[#05070a]/82 to-[#05070a]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 px-6 py-7 lg:px-8 lg:py-9 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-emerald-400">
              Capital virtuel · Flux de marché en direct
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white balance-text">
              {user ? `Session de ${user.firstName}` : 'Trading Simulator'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Environnement d’exécution virtuel indépendant relié aux cotations réelles, au replay historique et au suivi de risque.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/simulator/terminal"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap ui-transition"
            >
              <CandlestickChart className="w-4 h-4" />
              <span>Ouvrir le terminal</span>
            </Link>
            <Link
              to="/simulator/replay"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-medium whitespace-nowrap ui-transition"
            >
              <History className="w-3.5 h-3.5 text-sky-400" />
              <span>Replay historique</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Single flat account equity ribbon (zero repetitive KPI boxes) */}
      {user && summary ? (
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-panel)]/50 px-5 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6">
          <div>
            <div className="text-[11px] text-muted">Solde</div>
            <div className="font-mono-num text-lg font-semibold text-primary mt-0.5">
              {summary.account.balance.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-muted">{summary.account.baseCurrency} · {summary.account.name}</div>
          </div>
          <div className="lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
            <div className="text-[11px] text-muted">Équité</div>
            <div className="font-mono-num text-lg font-semibold text-sky-400 mt-0.5">
              {summary.equity.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-muted">Levier 1:{summary.account.leverage}</div>
          </div>
          <div className="lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
            <div className="text-[11px] text-muted">Marge libre</div>
            <div className="font-mono-num text-lg font-semibold text-primary mt-0.5">
              {summary.freeMargin.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-muted">Utilisée {summary.marginUsed.toFixed(2)}</div>
          </div>
          <div className="lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
            <div className="text-[11px] text-muted">Exposition marge</div>
            <div className="font-mono-num text-lg font-semibold text-primary mt-0.5">{exposureRatio.toFixed(1)}%</div>
            <div className="text-[10px] text-muted">{summary.openPositionsCount} pos. · {summary.pendingOrdersCount} ord.</div>
          </div>
          <div className="lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
            <div className="text-[11px] text-muted">P&amp;L flottant</div>
            <div className={`font-mono-num text-lg font-semibold mt-0.5 ${summary.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {summary.floatingPnl >= 0 ? '+' : ''}
              {summary.floatingPnl.toFixed(2)}
            </div>
            <div className="text-[10px] text-muted">Positions ouvertes</div>
          </div>
          <div className="lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
            <div className="text-[11px] text-muted">P&amp;L réalisé</div>
            <div className={`font-mono-num text-lg font-semibold mt-0.5 ${summary.realizedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {summary.realizedPnl >= 0 ? '+' : ''}
              {summary.realizedPnl.toFixed(2)}
            </div>
            <div className="text-[10px] text-muted">Hors replay</div>
          </div>
        </section>
      ) : (
        <section className="border-y border-[var(--border-subtle)] py-4 px-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-secondary">
            Connectez-vous avec votre compte unique pour retrouver votre capital virtuel, vos positions et vos statistiques.
          </p>
          <div className="flex gap-2">
            <Link to="/login" className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold ui-transition">
              Connexion
            </Link>
            <Link to="/register" className="px-4 py-1.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-xs font-medium ui-transition">
              Créer un compte
            </Link>
          </div>
        </section>
      )}

      {/* Primary Data Grid: Live Watchlist Table + Recent Transactions Ledger */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 panel rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-primary">Marchés favoris</h2>
            <Link to="/simulator/markets" className="text-xs text-sky-400 hover:underline inline-flex items-center gap-1">
              <span>Tous les marchés</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2 px-3 font-medium">Instrument</th>
                  <th className="py-2 px-3 text-right font-medium">Dernier</th>
                  <th className="py-2 px-3 text-right font-medium">24h</th>
                  <th className="py-2 px-3 text-right font-medium hidden sm:table-cell">Flux</th>
                  <th className="py-2 px-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {watchAssets.length > 0 ? (
                  watchAssets.map((a) => (
                    <WatchTableRow key={a.symbol} symbol={a.symbol} name={a.name} decimals={a.decimals} />
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted">
                      Chargement des cotations de marché…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 panel rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-primary">Dernières clôtures</h2>
            <Link to="/simulator/history" className="text-xs text-sky-400 hover:underline">
              Historique
            </Link>
          </div>

          {recentTx.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-muted">
              {user ? 'Aucune transaction clôturée sur ce compte.' : 'Connectez-vous pour consulter vos exécutions.'}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentTx.map((t) => (
                <div key={t.id} className="px-4 py-2.5 flex items-center justify-between text-xs hover:bg-[var(--bg-hover)]/35 ui-transition">
                  <div>
                    <span className="font-semibold text-primary">{t.symbol}</span>{' '}
                    <span className={`text-[11px] font-medium ${t.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.side}
                    </span>
                    <div className="text-[10px] text-muted font-mono-num">
                      {new Date(t.closedAt).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  <div className={`font-mono-num font-semibold ${t.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.netPnl >= 0 ? '+' : ''}
                    {t.netPnl.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom split: Real Market Sessions & Data Providers + Simulation Modes Index */}
      <div className="grid lg:grid-cols-12 gap-6 pt-4 border-t border-[var(--border-subtle)]">
        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-sm font-semibold text-primary flex items-center gap-2">
            <Server className="w-4 h-4 text-sky-400" />
            <span>Fournisseurs &amp; sessions de marché</span>
          </h2>
          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-xs">
            {(health?.providers ?? []).map((p) => (
              <div key={p.name} className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-secondary truncate">{p.name}</span>
                <span className={`font-medium whitespace-nowrap ${p.connected ? 'text-emerald-400' : 'text-red-400'}`}>
                  {p.connected ? 'Connecté' : 'Indisponible'}
                </span>
              </div>
            ))}
            <div className="py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
              {(clock?.sessions ?? []).slice(0, 6).map((s) => (
                <span key={s.id} className={s.isOpen ? 'text-emerald-400 font-medium' : 'text-muted'}>
                  {s.city} ({s.isOpen ? 'Ouvert' : 'Fermé'})
                </span>
              ))}
            </div>
            <div className="py-2 text-[11px] text-muted">
              État du flux client : <span className="text-primary font-medium">{connectionState}</span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-sm font-semibold text-primary">Outils &amp; modes de simulation</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1 gap-x-4 border-t border-[var(--border-subtle)] pt-2 text-xs">
            {[
              { to: '/simulator/replay', title: 'Replay historique', sub: 'Bougie par bougie' },
              { to: '/simulator/scenarios', title: 'Scénarios', sub: 'Synthétiques' },
              { to: '/simulator/stress-test', title: 'Stress Test', sub: 'Chocs de marge' },
              { to: '/simulator/statistics', title: 'Statistiques', sub: 'Drawdown & PF' },
              { to: '/simulator/backtesting', title: 'Backtesting', sub: 'Validation' },
              { to: '/simulator/portfolio', title: 'Portefeuille', sub: 'Marge & exports' },
            ].map((m) => (
              <Link
                key={m.to}
                to={m.to}
                className="py-2.5 border-b border-[var(--border-subtle)] group"
              >
                <div className="font-medium text-primary group-hover:text-emerald-400 ui-transition">{m.title}</div>
                <div className="text-[11px] text-muted">{m.sub}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
