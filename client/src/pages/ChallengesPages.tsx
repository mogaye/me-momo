import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, ShieldCheck, Trophy } from 'lucide-react';
import type { Challenge, LeaderboardEntry } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';

export function ChallengesPage() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    if (!user) return;
    void apiFetch<Challenge[]>('/analytics/challenges').then(setChallenges).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto panel rounded-2xl p-8 text-center space-y-3">
        <h1 className="text-xl font-bold">Challenges Pédagogiques &amp; Discipline</h1>
        <p className="text-xs text-secondary">Connectez-vous pour suivre votre progression et débloquer vos badges.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  const totalPoints = challenges.filter((c) => c.completed).reduce((s, c) => s + c.points, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-400" />
            <span>Challenges Pédagogiques &amp; Badges</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Ici, la gestion du risque (Stop Loss systématique, journalisation, formation et backtesting) est autant valorisée que les gains.
          </p>
        </div>
        <div className="panel-elevated rounded-xl px-4 py-2.5 text-xs font-mono-num">
          Points Challenges : <strong className="text-amber-400 text-base">{totalPoints} pts</strong>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {challenges.map((c) => {
          const pct = Math.min(100, Math.round(((c.progressValue || 0) / Math.max(1, c.targetValue)) * 100));
          return (
            <div
              key={c.id}
              className={`panel rounded-xl p-5 space-y-3 ${
                c.completed ? 'border-emerald-500/50 bg-emerald-500/5' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase font-semibold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300">
                  {c.category}
                </span>
                <span className="font-mono-num text-xs font-bold text-amber-400">+{c.points} pts</span>
              </div>
              <h2 className="font-bold text-sm">{c.title}</h2>
              <p className="text-xs text-secondary">{c.description}</p>
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs font-mono-num">
                  <span>Badge : {c.badgeName}</span>
                  <span>
                    {c.progressValue || 0} / {c.targetValue}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-app)] overflow-hidden">
                  <div
                    className={`h-full transition-all ${c.completed ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              {c.completed && (
                <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Challenge complété !
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    void apiFetch<LeaderboardEntry[]>('/analytics/leaderboard').then(setRows).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-400" />
          <span>Classement Pédagogique &amp; Discipline</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Classement combinant points d’académie, badges, usage du Stop Loss, journalisation et maîtrise du drawdown.
        </p>
      </div>

      <div className="panel rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] text-[11px] uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Rang</th>
              <th className="px-3 py-3">Membre</th>
              <th className="px-3 py-3">Points Totaux</th>
              <th className="px-3 py-3">Score Discipline</th>
              <th className="px-3 py-3">Leçons</th>
              <th className="px-3 py-3">Badges</th>
              <th className="px-3 py-3">Win Rate</th>
              <th className="px-4 py-3">Drawdown Max</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] font-mono-num">
            {rows.map((r) => (
              <tr key={r.userId} className="hover:bg-[var(--bg-hover)]/30">
                <td className="px-4 py-3 font-bold">#{r.rank}</td>
                <td className="px-3 py-3 font-sans font-semibold">{r.displayName}</td>
                <td className="px-3 py-3 text-amber-400 font-bold">{r.points} pts</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> {r.disciplineScore}/100
                  </span>
                </td>
                <td className="px-3 py-3">{r.completedLessons}</td>
                <td className="px-3 py-3">{r.badgesCount}</td>
                <td className="px-3 py-3">{r.winRatePct}% ({r.totalTrades} tr.)</td>
                <td className="px-4 py-3 text-red-400">{r.maxDrawdownPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
