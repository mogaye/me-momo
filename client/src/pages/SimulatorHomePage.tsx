import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Briefcase,
  CandlestickChart,
  FlaskConical,
  Globe,
  History,
  Server,
  ShieldAlert,
  Star,
} from 'lucide-react';
import type { AccountSummary, TradingAccount, TransactionRecord } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';

interface HealthPayload {
  status: string;
  providers?: Record<string, string>;
  marketFeed?: Record<string, unknown>;
}

function WatchRow({ symbol, name, decimals }: { symbol: string; name: string; decimals: number }) {
  const q = useQuote(symbol);
  const up = (q?.changePct24h ?? 0) >= 0;
  return (
    <Link
      to={`/simulator/terminal?symbol=${symbol}`}
      className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-emerald-500/40 transition text-xs"
    >
      <div className="min-w-0">
        <div className="font-semibold text-primary flex items-center gap-1.5">
          <span>{symbol}</span>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              q?.freshness === 'REALTIME'
                ? 'bg-emerald-400'
                : q?.freshness === 'DELAYED'
                  ? 'bg-amber-400'
                  : 'bg-slate-600'
            }`}
          />
        </div>
        <div className="text-[10px] text-muted truncate">{name}</div>
      </div>
      <div className="text-right font-mono-num shrink-0">
        {q && q.price > 0 ? (
          <>
            <div className="font-semibold text-primary">{q.price.toFixed(decimals)}</div>
            <div className={`text-[10px] ${up ? 'text-emerald-400' : 'text-red-400'}`}>
              {up ? '+' : ''}
              {q.changePct24h.toFixed(2)}%
            </div>
          </>
        ) : (
          <span className="text-[10px] text-muted">—</span>
        )}
      </div>
    </Link>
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
            apiFetch<TransactionRecord[]>(`/trading/transactions?accountId=${active.id}&limit=6&replay=false`),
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

  const openSessions = clock?.sessions.filter((s) => s.isOpen) ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-8">
      {/* Hero Launch Strip */}
      <section className="panel rounded-xl p-5 lg:p-6 bg-gradient-to-br from-[#070d18] via-[#091220] to-[#061816] border border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            Live Market • Capital 100 % Virtuel
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {user ? `Bonjour ${user.firstName}, prêt pour votre session` : 'Trading Simulator Professionnel'}
          </h1>
          <p className="text-xs sm:text-sm text-secondary">
            Environnement d’exécution virtuel indépendant connecté aux flux de marché en direct, au replay historique et à l’analyse quantitative de vos décisions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/simulator/terminal"
            className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold tracking-wide flex items-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            <CandlestickChart className="w-4 h-4" />
            <span>OUVRIR LE TERMINAL DE TRADING</span>
          </Link>
          <Link
            to="/simulator/replay"
            className="px-4 py-3 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-xs font-semibold flex items-center gap-2"
          >
            <History className="w-4 h-4 text-sky-400" />
            <span>Replay historique</span>
          </Link>
        </div>
      </section>

      {/* Account KPI Strip */}
      {user && summary ? (
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="panel rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted">Solde virtuel</div>
            <div className="text-xl font-bold font-mono-num mt-1">
              {summary.account.balance.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {summary.account.baseCurrency}
            </div>
            <div className="text-[10px] text-secondary mt-1">{summary.account.name}</div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted">Équité</div>
            <div className="text-xl font-bold font-mono-num mt-1 text-sky-400">
              {summary.equity.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {summary.account.baseCurrency}
            </div>
            <div className="text-[10px] text-secondary mt-1">
              Levier 1:{summary.account.leverage}
            </div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted">Marge disponible</div>
            <div className="text-xl font-bold font-mono-num mt-1">
              {summary.freeMargin.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-secondary mt-1">
              Utilisée : {summary.marginUsed.toFixed(2)}
            </div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted">Positions ouvertes</div>
            <div className="text-xl font-bold font-mono-num mt-1">{summary.openPositionsCount}</div>
            <div className="text-[10px] text-secondary mt-1">
              {summary.pendingOrdersCount} ordre(s) en attente
            </div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted">P&amp;L flottant / réalisé</div>
            <div className={`text-xl font-bold font-mono-num mt-1 ${summary.floatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {summary.floatingPnl >= 0 ? '+' : ''}
              {summary.floatingPnl.toFixed(2)}
            </div>
            <div className={`text-[10px] font-mono-num mt-1 ${summary.realizedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              Réalisé : {summary.realizedPnl >= 0 ? '+' : ''}{summary.realizedPnl.toFixed(2)}
            </div>
          </div>
        </section>
      ) : (
        <section className="panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-3 border-sky-500/25">
          <div className="text-xs text-secondary">
            Connectez-vous avec votre compte unique pour accéder à votre solde virtuel, vos positions et votre historique.
          </div>
          <div className="flex gap-2">
            <Link to="/login" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
              Connexion
            </Link>
            <Link to="/register" className="px-4 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-hover)]">
              Créer un compte
            </Link>
          </div>
        </section>
      )}

      {/* Main Grid: Favorite Markets + Latest Transactions */}
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 panel rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>Marchés favoris &amp; Watchlist en direct</span>
            </h2>
            <Link to="/simulator/markets" className="text-xs text-sky-400 hover:underline flex items-center gap-1">
              <span>Explorer tout</span> <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {watchAssets.length > 0 ? (
              watchAssets.map((a) => (
                <WatchRow key={a.symbol} symbol={a.symbol} name={a.name} decimals={a.decimals} />
              ))
            ) : (
              <div className="sm:col-span-2 p-6 text-center text-xs text-muted border border-dashed border-[var(--border-subtle)] rounded-lg">
                Chargement des cotations de marché…
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 panel rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
              <span>Dernières transactions clôturées</span>
            </h2>
            <Link to="/simulator/history" className="text-xs text-sky-400 hover:underline">
              Historique complet
            </Link>
          </div>

          {recentTx.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted border border-dashed border-[var(--border-subtle)] rounded-lg">
              {user ? 'Aucune transaction clôturée sur ce compte.' : 'Connectez-vous pour voir votre historique.'}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentTx.map((t) => (
                <div key={t.id} className="py-2.5 flex items-center justify-between text-xs font-mono-num">
                  <div className="font-sans">
                    <span className="font-semibold text-primary">{t.symbol}</span>{' '}
                    <span className={`text-[10px] font-bold ${t.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.side}
                    </span>
                    <div className="text-[10px] text-muted">{new Date(t.closedAt).toLocaleString('fr-FR')}</div>
                  </div>
                  <div className={`font-bold ${t.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.netPnl >= 0 ? '+' : ''}
                    {t.netPnl.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Market Status & Simulation Modes */}
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 panel rounded-xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span>État des marchés &amp; fournisseurs de données</span>
          </h2>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {(clock?.sessions ?? []).map((s) => (
              <span
                key={s.id}
                className={`px-2.5 py-1 rounded border flex items-center gap-1.5 ${
                  s.isOpen
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                    : 'bg-[var(--bg-app)] text-muted border-[var(--border-subtle)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.isOpen ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                {s.city} ({s.localTime})
              </span>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-secondary">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              Flux serveur : <strong className="text-primary">{connectionState}</strong>
            </span>
            <span className="font-mono-num text-[11px] text-muted">
              {openSessions.length} session(s) ouverte(s) • API {health?.status || '—'}
            </span>
          </div>
        </section>

        <section className="lg:col-span-6 panel rounded-xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-secondary">
            Modes de simulation spécialisés
          </h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { to: '/simulator/replay', title: 'Replay Historique', sub: 'Bougie par bougie', icon: History },
              { to: '/simulator/scenarios', title: 'Scénarios', sub: 'Données synthétiques', icon: FlaskConical },
              { to: '/simulator/stress-test', title: 'Stress Test', sub: 'Chocs de portefeuille', icon: ShieldAlert },
              { to: '/simulator/statistics', title: 'Statistiques', sub: 'Profit Factor & DD', icon: BarChart3 },
              { to: '/simulator/backtesting', title: 'Backtesting', sub: 'Tests systématiques', icon: Activity },
              { to: '/simulator/portfolio', title: 'Portefeuille', sub: 'Marge & historiques', icon: Briefcase },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  className="p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-emerald-500/40 transition flex items-center gap-2.5"
                >
                  <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-primary truncate">{m.title}</div>
                    <div className="text-[10px] text-muted truncate">{m.sub}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
