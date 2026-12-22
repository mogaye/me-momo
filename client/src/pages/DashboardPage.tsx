import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, CandlestickChart, GraduationCap, ShieldAlert, TrendingUp } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.js';

interface DashboardData {
  academy: {
    totalModules: number;
    completedModules: number;
    totalLessons: number;
    completedLessons: number;
    remainingLessons: number;
    learningMinutes: number;
    examsPassed: number;
    guidedExercisesPassed: number;
    guidedExercisesAttempts: number;
  };
  simulation: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRatePct: number;
    grossProfit: number;
    grossLoss: number;
    netProfit: number;
    profitFactor: number;
    maxDrawdownPct: number;
    avgRiskReward: number;
    avgDurationSeconds: number;
    bestTrade: number;
    worstTrade: number;
    equityHistory: Array<{ date: string; equity: number; pnl: number }>;
  };
}

function SimpleEquitySvg({ points }: { points: Array<{ date: string; equity: number }> }) {
  if (points.length < 2) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-muted border border-dashed border-[var(--border-subtle)] rounded-xl">
        Effectuez au moins 2 transactions simulées clôturées pour tracer votre courbe de capital réelle.
      </div>
    );
  }
  const w = 700;
  const h = 180;
  const pad = 24;
  const vals = points.map((p) => p.equity);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(1, max - min);
  const coords = points
    .map((p, i) => {
      const x = pad + (i / (points.length - 1)) * (w - pad * 2);
      const y = h - pad - ((p.equity - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const positive = vals[vals.length - 1] >= vals[0];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)]">
      <polyline fill="none" stroke={positive ? '#10b981' : '#ef4444'} strokeWidth="2.5" points={coords} />
    </svg>
  );
}

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    if (!user) return;
    void apiFetch<DashboardData>('/analytics/dashboard').then(setData).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto panel rounded-2xl p-8 text-center space-y-3">
        <h1 className="text-xl font-bold">Tableau de bord personnel</h1>
        <p className="text-xs text-secondary">
          Connectez-vous pour suivre vos statistiques réelles de simulation et votre progression pédagogique.
        </p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  if (!data) return <div className="p-6 text-sm text-secondary">Chargement des statistiques…</div>;

  const { academy, simulation } = data;
  const lessonPct = academy.totalLessons > 0 ? Math.round((academy.completedLessons / academy.totalLessons) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Bonjour {user.firstName} — Tableau de Bord &amp; Statistiques
          </h1>
          <p className="text-xs text-secondary mt-1">
            Statistiques authentiques calculées sur votre compte : progrès académiques et résultats de simulation sont strictement séparés.
          </p>
        </div>
        <div className="flex gap-2">
          {!profile?.onboardingCompleted && (
            <Link to="/onboarding" className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">
              Questionnaire de positionnement
            </Link>
          )}
          <Link to="/terminal" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5">
            <CandlestickChart className="w-4 h-4" /> Ouvrir Terminal
          </Link>
        </div>
      </div>

      {/* SECTION 1: PEDAGOGICAL PROGRESS */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400 flex items-center gap-2">
          <GraduationCap className="w-4 h-4" /> Progression Pédagogique &amp; Exercices
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="panel rounded-xl p-4">
            <div className="text-[11px] text-muted">Leçons terminées</div>
            <div className="text-xl font-bold font-mono-num mt-1">
              {academy.completedLessons} / {academy.totalLessons}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">{lessonPct}% complété</div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[11px] text-muted">Modules terminés</div>
            <div className="text-xl font-bold font-mono-num mt-1">
              {academy.completedModules} / {academy.totalModules}
            </div>
            <div className="text-[11px] text-secondary mt-1">{academy.remainingLessons} leçons restantes</div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[11px] text-muted">Temps d’apprentissage</div>
            <div className="text-xl font-bold font-mono-num mt-1">{academy.learningMinutes} min</div>
            <div className="text-[11px] text-secondary mt-1">Suivi actif automatique</div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[11px] text-muted">Examens validés</div>
            <div className="text-xl font-bold font-mono-num mt-1 text-blue-400">
              {academy.examsPassed} / {academy.totalModules}
            </div>
            <div className="text-[11px] text-secondary mt-1">Score min 70%</div>
          </div>
          <div className="panel rounded-xl p-4">
            <div className="text-[11px] text-muted">Exercices guidés réussis</div>
            <div className="text-xl font-bold font-mono-num mt-1 text-amber-400">
              {academy.guidedExercisesPassed}
            </div>
            <div className="text-[11px] text-secondary mt-1">{academy.guidedExercisesAttempts} tentatives</div>
          </div>
        </div>
      </section>

      {/* SECTION 2: VIRTUAL SIMULATION PERFORMANCE */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <BarChart3 className="w-4 h-4" /> Résultats de Simulation Virtuelle (Hors Replay)
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Transactions', val: String(simulation.totalTrades), sub: `${simulation.winningTrades}G / ${simulation.losingTrades}P` },
            { label: 'Taux de réussite', val: `${simulation.winRatePct}%`, sub: 'Win rate réel' },
            {
              label: 'Profit Net Virtuel',
              val: `${simulation.netProfit >= 0 ? '+' : ''}${simulation.netProfit.toFixed(2)} $`,
              color: simulation.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400',
              sub: `Brut +${simulation.grossProfit.toFixed(0)} / −${simulation.grossLoss.toFixed(0)}`,
            },
            { label: 'Profit Factor', val: simulation.profitFactor.toFixed(2), sub: 'Gains / Pertes' },
            { label: 'Drawdown Max', val: `${simulation.maxDrawdownPct.toFixed(2)}%`, color: 'text-red-400', sub: 'Pic à creux' },
            { label: 'Ratio R/R Moyen', val: `${simulation.avgRiskReward.toFixed(2)}:1`, sub: `Durée moy. ${Math.round(simulation.avgDurationSeconds / 60)}m` },
          ].map((k) => (
            <div key={k.label} className="panel rounded-xl p-4">
              <div className="text-[11px] text-muted">{k.label}</div>
              <div className={`text-lg font-bold font-mono-num mt-1 ${k.color || ''}`}>{k.val}</div>
              <div className="text-[10px] text-secondary mt-1">{k.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 panel rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Courbe de capital virtuel
              </h3>
              <span className="text-[11px] text-muted">Basée uniquement sur vos transactions clôturées</span>
            </div>
            <SimpleEquitySvg points={simulation.equityHistory} />
          </div>

          <div className="lg:col-span-4 panel rounded-xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Extrêmes &amp; Rappel
            </h3>
            <div className="p-3 rounded-lg bg-[var(--bg-elevated)] flex justify-between font-mono-num">
              <span className="text-secondary">Meilleure transaction :</span>
              <strong className="text-emerald-400">+{simulation.bestTrade.toFixed(2)} $</strong>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-elevated)] flex justify-between font-mono-num">
              <span className="text-secondary">Pire transaction :</span>
              <strong className="text-red-400">{simulation.worstTrade.toFixed(2)} $</strong>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Les performances réalisées sur simulateur virtuel ne garantissent jamais des résultats identiques en conditions réelles.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
