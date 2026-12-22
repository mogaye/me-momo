import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  GraduationCap,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.js';
import { simulatorHref } from '../lib/appUrls.js';

interface AcademyDashboardData {
  summary: {
    totalModules: number;
    completedModules: number;
    totalLessons: number;
    completedLessons: number;
    remainingLessons: number;
    learningMinutes: number;
    avgQuizScore: number | null;
    lessonExercisesPassed: number;
    guidedExercisesPassed: number;
    guidedExercisesAttempts: number;
    examsPassed: number;
    examsAttempted: number;
  };
  moduleProgress: Array<{
    id: string;
    moduleNumber: number;
    slug: string;
    title: string;
    trackLevelLabel: string;
    estimatedMinutes: number;
    lessonsCount: number;
    completedCount: number;
    examScore: number | null;
    examPassed: boolean;
  }>;
  inProgressLessons: Array<{
    slug: string;
    title: string;
    moduleNumber: number;
    moduleTitle: string;
    readingPct: number;
    quizScore: number | null;
    updatedAt: string;
  }>;
  recentLessons: Array<{
    slug: string;
    title: string;
    moduleNumber: number;
    chapterTitle: string;
    readingPct: number;
    completed: boolean;
    updatedAt: string;
  }>;
  certificates: Array<{
    score: number;
    passed: boolean;
    title: string;
    slug: string;
    moduleNumber: number;
    date: string;
  }>;
  recommended: Array<{
    slug: string;
    title: string;
    moduleNumber: number;
    moduleTitle: string;
    chapterTitle: string;
    estimatedMinutes: number;
  }>;
  recentExams: Array<{
    moduleNumber: number;
    moduleSlug: string;
    moduleTitle: string;
    score: number;
    passed: boolean;
    createdAt: string;
  }>;
}

const GOAL_STORAGE_KEY = 'meridian_academy_learning_goal';

interface LearningGoal {
  weeklyLessons: number;
  dailyMinutes: number;
  focusTrack: string;
}

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [data, setData] = useState<AcademyDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goal, setGoal] = useState<LearningGoal>(() => {
    try {
      const raw = localStorage.getItem(GOAL_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as LearningGoal;
    } catch {
      // ignore
    }
    return { weeklyLessons: 4, dailyMinutes: 30, focusTrack: 'Progression complète' };
  });

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    void apiFetch<AcademyDashboardData>('/analytics/academy-dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const lastLocalLesson = useMemo(() => {
    try {
      const raw = localStorage.getItem('meridian_last_lesson');
      if (raw) return JSON.parse(raw) as { slug: string; title?: string; moduleNumber?: number };
    } catch {
      // ignore
    }
    return null;
  }, []);

  const saveGoal = (next: LearningGoal) => {
    setGoal(next);
    try {
      localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setEditingGoal(false);
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto panel rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto">
          <GraduationCap className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold">Votre espace pédagogique personnel</h1>
        <p className="text-xs text-secondary leading-relaxed">
          Connectez-vous pour suivre vos formations, votre progression par module, vos exercices, vos examens et vos certificats internes.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link to="/login" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">
            Se connecter
          </Link>
          <Link to="/academy" className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-hover)]">
            Explorer le catalogue
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return <div className="p-6 text-sm text-secondary">Chargement de votre tableau de bord d’apprentissage…</div>;
  }

  const { summary, moduleProgress, inProgressLessons, recentLessons, certificates, recommended, recentExams } = data;
  const globalPct = summary.totalLessons > 0 ? Math.round((summary.completedLessons / summary.totalLessons) * 100) : 0;
  const simUrl = simulatorHref('');

  const primaryResume = inProgressLessons[0]
    ? { slug: inProgressLessons[0].slug, title: inProgressLessons[0].title, label: 'Reprendre le cours en cours' }
    : lastLocalLesson?.slug
      ? { slug: lastLocalLesson.slug, title: lastLocalLesson.title || 'Dernière leçon ouverte', label: 'Reprendre ma dernière lecture' }
      : recommended[0]
        ? { slug: recommended[0].slug, title: recommended[0].title, label: 'Commencer la prochaine leçon' }
        : null;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      {/* Header Banner — 100% Pedagogical */}
      <div className="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Bonjour {user.firstName} — Tableau de bord pédagogique
          </h1>
          <p className="text-xs text-secondary">
            Suivez uniquement vos formations, exercices, examens et certificats. L’entraînement en marché s’effectue dans le simulateur indépendant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!profile?.onboardingCompleted && (
            <Link to="/onboarding" className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">
              Questionnaire de niveau
            </Link>
          )}
          {primaryResume && (
            <Link
              to={`/academy/lesson/${primaryResume.slug}`}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{primaryResume.label}</span>
            </Link>
          )}
          <a
            href={simUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>OUVRIR LE SIMULATEUR</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>

      {/* 1. Ma progression globale & résultats pédagogiques */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Progression globale</div>
          <div className="text-2xl font-bold font-mono-num mt-1 text-blue-400">{globalPct}%</div>
          <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] mt-2 overflow-hidden">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${globalPct}%` }} />
          </div>
        </div>
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Leçons validées</div>
          <div className="text-xl font-bold font-mono-num mt-1">
            {summary.completedLessons} / {summary.totalLessons}
          </div>
          <div className="text-[11px] text-secondary mt-1">{summary.remainingLessons} restantes</div>
        </div>
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Formations terminées</div>
          <div className="text-xl font-bold font-mono-num mt-1">
            {summary.completedModules} / {summary.totalModules}
          </div>
          <div className="text-[11px] text-secondary mt-1">Modules complets</div>
        </div>
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Temps d’étude</div>
          <div className="text-xl font-bold font-mono-num mt-1">{summary.learningMinutes} min</div>
          <div className="text-[11px] text-secondary mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Lecture suivie
          </div>
        </div>
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Moyenne QCM</div>
          <div className="text-xl font-bold font-mono-num mt-1 text-emerald-400">
            {summary.avgQuizScore !== null ? `${summary.avgQuizScore}%` : '—'}
          </div>
          <div className="text-[11px] text-secondary mt-1">{summary.lessonExercisesPassed} exercices réussis</div>
        </div>
        <div className="panel rounded-xl p-4">
          <div className="text-[11px] text-muted">Examens &amp; certificats</div>
          <div className="text-xl font-bold font-mono-num mt-1 text-amber-400">
            {summary.examsPassed} / {summary.totalModules}
          </div>
          <div className="text-[11px] text-secondary mt-1">{summary.examsAttempted} tentés (seuil 70%)</div>
        </div>
      </section>

      {/* 2. Cours en cours + Objectifs d'apprentissage */}
      <div className="grid lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Mes cours en cours &amp; derniers cours consultés</span>
            </h2>
            <Link to="/academy" className="text-xs text-blue-400 hover:underline">
              Tout le catalogue →
            </Link>
          </div>

          {inProgressLessons.length === 0 && recentLessons.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-secondary space-y-2">
              <p>Vous n’avez pas encore commencé de leçon.</p>
              <Link to="/academy" className="inline-flex items-center gap-1.5 text-blue-400 font-semibold hover:underline">
                Ouvrir le Module 1 — Les fondamentaux des marchés →
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {(inProgressLessons.length > 0 ? inProgressLessons : recentLessons).slice(0, 6).map((l) => (
                <Link
                  key={l.slug}
                  to={`/academy/lesson/${l.slug}`}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/40 transition flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-[10px] text-muted">
                    <span>Module {l.moduleNumber}</span>
                    <span className="font-mono-num">{l.readingPct}% lu</span>
                  </div>
                  <div className="font-semibold text-xs leading-snug text-primary">{l.title}</div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-app)] overflow-hidden">
                    <div
                      className={`h-full ${l.readingPct >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                      style={{ width: `${Math.min(100, Math.max(4, l.readingPct))}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Mes objectifs d'apprentissage */}
        <section className="lg:col-span-4 panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Mes objectifs</span>
            </h2>
            <button
              onClick={() => setEditingGoal((v) => !v)}
              className="text-xs text-blue-400 hover:underline"
            >
              {editingGoal ? 'Fermer' : 'Modifier'}
            </button>
          </div>

          {editingGoal ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                saveGoal({
                  weeklyLessons: Math.max(1, Number(fd.get('weeklyLessons') || 4)),
                  dailyMinutes: Math.max(10, Number(fd.get('dailyMinutes') || 30)),
                  focusTrack: String(fd.get('focusTrack') || 'Progression complète'),
                });
              }}
              className="space-y-3 text-xs"
            >
              <label className="block space-y-1">
                <span className="text-secondary">Leçons par semaine</span>
                <input
                  name="weeklyLessons"
                  type="number"
                  min={1}
                  max={20}
                  defaultValue={goal.weeklyLessons}
                  className="w-full rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2 font-mono-num"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-secondary">Minutes d’étude par jour</span>
                <input
                  name="dailyMinutes"
                  type="number"
                  min={10}
                  max={240}
                  step={5}
                  defaultValue={goal.dailyMinutes}
                  className="w-full rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2 font-mono-num"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-secondary">Cap prioritaire</span>
                <input
                  name="focusTrack"
                  type="text"
                  defaultValue={goal.focusTrack}
                  className="w-full rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2"
                />
              </label>
              <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
                Enregistrer mes objectifs
              </button>
            </form>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-secondary">Rythme hebdomadaire</span>
                <strong className="font-mono-num text-primary">{goal.weeklyLessons} leçons / sem.</strong>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-secondary">Routine quotidienne</span>
                <strong className="font-mono-num text-primary">{goal.dailyMinutes} min / jour</strong>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <span className="text-secondary">Priorité</span>
                <strong className="text-blue-400 text-right">{goal.focusTrack}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-secondary">Exercices pratiques validés</span>
                <strong className="font-mono-num text-emerald-400">
                  {summary.lessonExercisesPassed + summary.guidedExercisesPassed}
                </strong>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 3. Mes formations (10 modules) */}
      <section className="panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-400" />
            <span>Mes formations ({summary.totalModules} modules structurés)</span>
          </h2>
          <Link to="/paths" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> Parcours par niveau
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {moduleProgress.map((m) => {
            const pct = m.lessonsCount > 0 ? Math.round((m.completedCount / m.lessonsCount) * 100) : 0;
            return (
              <Link
                key={m.id}
                to={`/academy/module/${m.slug}`}
                className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/40 transition space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-blue-400 font-semibold uppercase tracking-wide">
                      Module {m.moduleNumber} • {m.trackLevelLabel}
                    </span>
                    {m.examPassed && (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Validé
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm text-primary leading-snug">{m.title}</div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-secondary font-mono-num">
                    <span>{m.completedCount} / {m.lessonsCount} leçons</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-app)] overflow-hidden">
                    <div
                      className={`h-full transition-all ${pct === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-muted pt-0.5">
                    <span>Durée est. ~{Math.round(m.estimatedMinutes / 60 * 10) / 10} h</span>
                    <span>
                      {m.examScore !== null ? `Examen : ${m.examScore}%` : 'Examen non passé'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Examens récents, Certificats internes & Recommandations */}
      <div className="grid lg:grid-cols-3 gap-5">
        <section className="panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Mes certificats internes</span>
          </h2>
          {certificates.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-dashed border-[var(--border-subtle)] text-xs text-secondary leading-relaxed">
              Réussissez l’examen final d’un module (score minimum 70%) pour débloquer son certificat interne nominatif.
            </div>
          ) : (
            <div className="space-y-2.5">
              {certificates.map((c) => (
                <Link
                  key={c.slug}
                  to={`/academy/module/${c.slug}`}
                  className="block p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 hover:border-amber-400/50 transition"
                >
                  <div className="flex items-center justify-between text-[10px] text-amber-300 font-semibold">
                    <span>Certificat Module {c.moduleNumber}</span>
                    <span className="font-mono-num">{c.score}%</span>
                  </div>
                  <div className="text-xs font-semibold text-primary mt-1">{c.title}</div>
                  <div className="text-[10px] text-muted mt-0.5">
                    Délivré le {new Date(c.date).toLocaleDateString('fr-FR')}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Mes derniers examens</span>
          </h2>
          {recentExams.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-dashed border-[var(--border-subtle)] text-xs text-secondary">
              Aucun examen final tenté pour l’instant.
            </div>
          ) : (
            <div className="space-y-2">
              {recentExams.map((e, idx) => (
                <Link
                  key={`${e.moduleSlug}-${idx}`}
                  to={`/academy/module/${e.moduleSlug}`}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs hover:border-blue-500/40"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">Mod. {e.moduleNumber} — {e.moduleTitle}</div>
                    <div className="text-[10px] text-muted">{new Date(e.createdAt).toLocaleDateString('fr-FR')}</div>
                  </div>
                  <span
                    className={`font-mono-num font-bold px-2 py-0.5 rounded shrink-0 ${
                      e.passed ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                    }`}
                  >
                    {e.score}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Recommandations pour vous</span>
          </h2>
          <div className="space-y-2">
            {recommended.map((r) => (
              <Link
                key={r.slug}
                to={`/academy/lesson/${r.slug}`}
                className="block p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/40 transition"
              >
                <div className="flex items-center justify-between text-[10px] text-muted">
                  <span>Module {r.moduleNumber}</span>
                  <span className="font-mono-num">{r.estimatedMinutes} min</span>
                </div>
                <div className="text-xs font-semibold text-primary mt-0.5 leading-snug">{r.title}</div>
                {r.chapterTitle && <div className="text-[10px] text-secondary mt-0.5 truncate">{r.chapterTitle}</div>}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
