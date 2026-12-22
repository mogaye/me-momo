import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';

interface SimAnalytics {
  account: {
    id: string | null;
    name: string;
    baseCurrency: string;
    initialBalance: number;
    balance: number;
    leverage: number;
  } | null;
  metrics: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRatePct: number;
    profitFactor: number;
    expectancy: number;
    avgWin: number;
    avgLoss: number;
    grossProfit: number;
    grossLoss: number;
    netProfit: number;
    totalReturnPct: number;
    maxDrawdownPct: number;
    avgRiskReward: number;
    bestTrade: number;
    worstTrade: number;
    maxWinStreak: number;
    maxLossStreak: number;
    dailyPnl: number;
    monthlyPnl: number;
    annualPnl: number;
  };
  equityHistory: Array<{ date: string; equity: number; pnl: number; drawdownPct: number }>;
  byAsset: Array<{ symbol: string; trades: number; wins: number; winRatePct: number; netPnl: number; fees: number }>;
  byStrategy: Array<{ strategy: string; trades: number; wins: number; winRatePct: number; netPnl: number }>;
}

function CurveChart({
  values,
  color,
  emptyText,
}: {
  values: number[];
  color: string;
  emptyText: string;
}) {
  if (values.length < 2) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-muted border border-dashed border-[var(--border-subtle)] rounded-lg">
        {emptyText}
      </div>
    );
  }
  const w = 720;
  const h = 180;
  const pad = 20;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.01, max - min);
  const coords = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 bg-[var(--bg-app)] rounded-lg border border-[var(--border-subtle)]">
      <polyline fill="none" stroke={color} strokeWidth="2.5" points={coords} />
    </svg>
  );
}

export function SimulatorStatsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<SimAnalytics | null>(null);

  useEffect(() => {
    if (!user) return;
    void apiFetch<SimAnalytics>('/analytics/simulator-dashboard').then(setData).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto panel rounded-xl p-8 text-center space-y-3">
        <h1 className="text-lg font-bold">Statistiques Trader</h1>
        <p className="text-xs text-secondary">Connectez-vous pour analyser vos performances de simulation.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  if (!data) return <div className="p-6 text-xs text-secondary">Chargement des métriques…</div>;
  const { metrics, equityHistory, byAsset, byStrategy } = data;

  return (
    <div className="max-w-[1320px] mx-auto space-y-7 pb-8">
      <div className="pb-4 border-b border-[var(--border-subtle)] flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-emerald-400">Performance virtuelle</div>
          <h1 className="font-display text-2xl font-bold text-primary flex items-center gap-2 mt-0.5">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <span>Statistiques &amp; Analytics</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Calculées exclusivement sur vos transactions virtuelles clôturées (hors replay historique).
          </p>
        </div>
        {data.account && (
          <div className="text-xs text-secondary font-mono-num">
            {data.account.name} · {data.account.baseCurrency}
          </div>
        )}
      </div>

      {/* Primary KPI Grid — Flat hairline layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-6 pb-6 border-b border-[var(--border-subtle)]">
        {[
          { label: 'Win Rate', val: `${metrics.winRatePct.toFixed(1)}%`, sub: `${metrics.winningTrades}G / ${metrics.losingTrades}P` },
          { label: 'Profit Factor', val: metrics.profitFactor.toFixed(2), sub: `+${metrics.grossProfit.toFixed(0)} / -${metrics.grossLoss.toFixed(0)}` },
          { label: 'Expectancy', val: `${metrics.expectancy >= 0 ? '+' : ''}${metrics.expectancy.toFixed(2)}`, sub: 'Par transaction', color: metrics.expectancy >= 0 ? 'text-emerald-400' : 'text-red-400' },
          { label: 'Drawdown Max', val: `-${metrics.maxDrawdownPct.toFixed(2)}%`, sub: 'Pic à creux', color: 'text-red-400' },
          { label: 'Profit Net', val: `${metrics.netProfit >= 0 ? '+' : ''}${metrics.netProfit.toFixed(2)}`, sub: `${metrics.totalReturnPct >= 0 ? '+' : ''}${metrics.totalReturnPct.toFixed(2)}%`, color: metrics.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400' },
          { label: 'Gain moyen', val: `+${metrics.avgWin.toFixed(2)}`, sub: 'Trade gagnant', color: 'text-emerald-400' },
          { label: 'Perte moyenne', val: `-${metrics.avgLoss.toFixed(2)}`, sub: 'Trade perdant', color: 'text-red-400' },
          { label: 'Transactions', val: String(metrics.totalTrades), sub: `R/R moy. ${metrics.avgRiskReward.toFixed(2)}:1` },
          { label: 'Série gagnante max', val: String(metrics.maxWinStreak), sub: `Max +${metrics.bestTrade.toFixed(2)}` },
          { label: 'Série perdante max', val: String(metrics.maxLossStreak), sub: `Min ${metrics.worstTrade.toFixed(2)}` },
        ].map((k) => (
          <div key={k.label} className="space-y-1">
            <div className="text-[11px] text-muted">{k.label}</div>
            <div className={`text-xl font-semibold font-mono-num ${k.color || 'text-primary'}`}>{k.val}</div>
            <div className="text-[11px] text-muted font-mono-num">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Equity & Drawdown Curves */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Courbe de capital virtuel
          </h2>
          <CurveChart
            values={equityHistory.map((p) => p.equity)}
            color={metrics.netProfit >= 0 ? '#10b981' : '#ef4444'}
            emptyText="Clôturez au moins 2 positions virtuelles pour afficher la courbe d’équité."
          />
        </div>
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
            <TrendingDown className="w-4 h-4" /> Courbe de Drawdown (%)
          </h2>
          <CurveChart
            values={equityHistory.map((p) => -p.drawdownPct)}
            color="#ef4444"
            emptyText="Clôturez au moins 2 positions virtuelles pour afficher le drawdown."
          />
        </div>
      </div>

      {/* Breakdown Tables */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold">
            Performance par actif
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Symbole</th>
                  <th className="py-2 px-3">Trades</th>
                  <th className="py-2 px-3">Win Rate</th>
                  <th className="py-2 px-3">Frais</th>
                  <th className="py-2 px-3 text-right">P&amp;L Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {byAsset.length === 0 ? (
                  <tr><td colSpan={5} className="py-6 text-center text-muted">Aucune donnée par actif.</td></tr>
                ) : (
                  byAsset.map((a) => (
                    <tr key={a.symbol} className="font-mono-num">
                      <td className="py-2 px-3 font-sans font-semibold">{a.symbol}</td>
                      <td className="py-2 px-3">{a.trades}</td>
                      <td className="py-2 px-3">{a.winRatePct}%</td>
                      <td className="py-2 px-3 text-muted">{a.fees.toFixed(2)}</td>
                      <td className={`py-2 px-3 text-right font-bold ${a.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {a.netPnl >= 0 ? '+' : ''}{a.netPnl.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold">
            Performance par stratégie (Journal)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Stratégie</th>
                  <th className="py-2 px-3">Entrées</th>
                  <th className="py-2 px-3">Win Rate</th>
                  <th className="py-2 px-3 text-right">P&amp;L Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {byStrategy.length === 0 ? (
                  <tr><td colSpan={4} className="py-6 text-center text-muted">Documentez vos trades dans le Journal pour comparer vos stratégies.</td></tr>
                ) : (
                  byStrategy.map((s) => (
                    <tr key={s.strategy} className="font-mono-num">
                      <td className="py-2 px-3 font-sans font-semibold">{s.strategy}</td>
                      <td className="py-2 px-3">{s.trades}</td>
                      <td className="py-2 px-3">{s.winRatePct}%</td>
                      <td className={`py-2 px-3 text-right font-bold ${s.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {s.netPnl >= 0 ? '+' : ''}{s.netPnl.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel rounded-xl p-4 border-amber-500/20 bg-amber-500/5 text-xs text-amber-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          Les statistiques de simulation virtuelle ne préjugent pas des résultats en argent réel (slippage de liquidité, fiscalité et impact émotionnel réel non modélisables).
        </span>
      </div>
    </div>
  );
}
