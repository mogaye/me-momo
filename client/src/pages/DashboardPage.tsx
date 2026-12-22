import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Play,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.js';
import { simulatorHref } from '../lib/appUrls.js';
import { EmptyState, PageHeader, SkeletonBlock } from '../components/ui/Primitives.js';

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
      <div className="max-w-lg mx-auto py-16">
        <EmptyState
          icon={<GraduationCap className="w-8 h-8 text-[var(--accent)]" />}
          title="Votre espace pédagogique personnel"
          description="Connectez-vous pour suivre votre avancement par module, reprendre vos cours, consulter vos résultats aux exercices et retrouver vos certificats internes."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/login" className="px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold ui-transition">
                Se connecter
              </Link>
              <Link to="/academy" className="px-5 py-2.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-xs font-medium ui-transition">
                Parcourir le catalogue
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="max-w-[1240px] mx-auto space-y-8">
        <div className="space-y-2 pb-5 border-b border-[var(--border-subtle)]">
          <SkeletonBlock className="h-3 w-36" />
          <SkeletonBlock className="h-8 w-72" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-14" />
          ))}
        </div>
        <SkeletonBlock className="h-64" />
      </div>
    );
  }

  const { summary, moduleProgress, inProgressLessons, recentLessons, certificates, recommended, recentExams } = data;
  const globalPct = summary.totalLessons > 0 ? Math.round((summary.completedLessons / summary.totalLessons) * 100) : 0;
  const simUrl = simulatorHref('');

  const primaryResume = inProgressLessons[0]
    ? { slug: inProgressLessons[0].slug, title: inProgressLessons[0].title, label: 'Reprendre le cours' }
    : lastLocalLesson?.slug
      ? { slug: lastLocalLesson.slug, title: lastLocalLesson.title || 'Dernière leçon', label: 'Reprendre la lecture' }
      : recommended[0]
        ? { slug: recommended[0].slug, title: recommended[0].title, label: 'Prochaine leçon' }
        : null;

  const activeList = inProgressLessons.length > 0 ? inProgressLessons : recentLessons;

  return (
    <div className="max-w-[1240px] mx-auto space-y-10 pb-10">
      <PageHeader
        kicker="Espace d’apprentissage"
        title={`Bonjour, ${user.firstName}`}
        description="Votre progression académique, vos exercices et vos certificats internes — séparés de vos statistiques de simulation."
        actions={
          <>
            {!profile?.onboardingCompleted && (
              <Link
                to="/onboarding"
                className="px-3.5 py-2 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-xs font-medium text-primary whitespace-nowrap ui-transition"
              >
                Évaluer mon niveau
              </Link>
            )}
            {primaryResume && (
              <Link
                to={`/academy/lesson/${primaryResume.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold whitespace-nowrap ui-transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{primaryResume.label}</span>
              </Link>
            )}
            <a
              href={simUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-secondary hover:text-primary border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] whitespace-nowrap ui-transition"
            >
              <span>Simulateur</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </>
        }
      />

      {/* Single flat horizontal KPI ribbon divided by hairlines */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-6 gap-x-6 pb-8 border-b border-[var(--border-subtle)]">
        <div className="space-y-1">
          <div className="text-xs text-muted">Progression</div>
          <div className="font-mono-num text-2xl font-semibold text-primary">{globalPct}%</div>
          <div className="h-1 rounded-full bg-[var(--bg-hover)] overflow-hidden mt-2">
            <div className="h-full bg-[var(--accent)]" style={{ width: `${globalPct}%` }} />
          </div>
        </div>
        <div className="space-y-1 lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
          <div className="text-xs text-muted">Leçons validées</div>
          <div className="font-mono-num text-2xl font-semibold text-primary">
            {summary.completedLessons}<span className="text-muted text-base font-normal">/{summary.totalLessons}</span>
          </div>
          <div className="text-[11px] text-secondary">{summary.remainingLessons} restantes</div>
        </div>
        <div className="space-y-1 lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
          <div className="text-xs text-muted">Modules complets</div>
          <div className="font-mono-num text-2xl font-semibold text-primary">
            {summary.completedModules}<span className="text-muted text-base font-normal">/{summary.totalModules}</span>
          </div>
          <div className="text-[11px] text-secondary">Cursus structuré</div>
        </div>
        <div className="space-y-1 lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
          <div className="text-xs text-muted">Temps d’étude</div>
          <div className="font-mono-num text-2xl font-semibold text-primary">{summary.learningMinutes} min</div>
          <div className="text-[11px] text-secondary">Lecture active</div>
        </div>
        <div className="space-y-1 lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
          <div className="text-xs text-muted">Moyenne QCM</div>
          <div className="font-mono-num text-2xl font-semibold text-emerald-400">
            {summary.avgQuizScore !== null ? `${summary.avgQuizScore}%` : '—'}
          </div>
          <div className="text-[11px] text-secondary">{summary.lessonExercisesPassed} exercices réussis</div>
        </div>
        <div className="space-y-1 lg:pl-6 lg:border-l lg:border-[var(--border-subtle)]">
          <div className="text-xs text-muted">Certificats</div>
          <div className="font-mono-num text-2xl font-semibold text-primary">
            {summary.examsPassed}<span className="text-muted text-base font-normal">/{summary.totalModules}</span>
          </div>
          <div className="text-[11px] text-secondary">Seuil examen 70%</div>
        </div>
      </section>

      {/* Main split: Recent / Active lessons + Personal Learning Goal */}
      <div className="grid lg:grid-cols-12 gap-10">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-primary">
              Cours en cours &amp; lectures récentes
            </h2>
            <Link to="/academy" className="text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1">
              <span>Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeList.length === 0 ? (
            <div className="py-10 px-6 rounded-xl bg-[var(--bg-subtle)] text-center space-y-2">
              <p className="text-sm text-secondary">Vous n’avez pas encore ouvert de leçon.</p>
              <Link to="/academy" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline">
                Ouvrir le Module 1 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {activeList.slice(0, 6).map((l) => (
                <Link
                  key={l.slug}
                  to={`/academy/lesson/${l.slug}`}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-subtle)] px-2 -mx-2 rounded-lg ui-transition group"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted">Module {l.moduleNumber}</div>
                    <div className="text-sm font-medium text-primary group-hover:text-[var(--accent)] truncate ui-transition">
                      {l.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden sm:block w-24 h-1 rounded-full bg-[var(--bg-hover)] overflow-hidden">
                      <div
                        className={`h-full ${l.readingPct >= 100 ? 'bg-emerald-500' : 'bg-[var(--accent)]'}`}
                        style={{ width: `${Math.min(100, Math.max(4, l.readingPct))}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs text-secondary w-9 text-right">{l.readingPct}%</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Personal Learning Goals */}
        <section className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-primary">Objectifs personnels</h2>
            <button
              onClick={() => setEditingGoal((v) => !v)}
              className="text-xs font-medium text-[var(--accent)] hover:underline"
            >
              {editingGoal ? 'Annuler' : 'Modifier'}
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
              className="space-y-3 text-xs pt-2 border-t border-[var(--border-subtle)]"
            >
              <label className="block space-y-1">
                <span className="text-secondary">Leçons par semaine</span>
                <input
                  name="weeklyLessons"
                  type="number"
                  min={1}
                  max={20}
                  defaultValue={goal.weeklyLessons}
                  className="w-full rounded-lg bg-[var(--bg-panel)] border border-[var(--border-strong)] px-3 py-2 font-mono-num"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-secondary">Minutes par jour</span>
                <input
                  name="dailyMinutes"
                  type="number"
                  min={10}
                  max={240}
                  step={5}
                  defaultValue={goal.dailyMinutes}
                  className="w-full rounded-lg bg-[var(--bg-panel)] border border-[var(--border-strong)] px-3 py-2 font-mono-num"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-secondary">Priorité</span>
                <input
                  name="focusTrack"
                  type="text"
                  defaultValue={goal.focusTrack}
                  className="w-full rounded-lg bg-[var(--bg-panel)] border border-[var(--border-strong)] px-3 py-2"
                />
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold ui-transition"
              >
                Enregistrer
              </button>
            </form>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
              <div className="py-3.5 flex items-center justify-between gap-2">
                <span className="text-secondary">Rythme hebdomadaire</span>
                <span className="font-mono-num font-medium text-primary">{goal.weeklyLessons} leçons</span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-2">
                <span className="text-secondary">Routine quotidienne</span>
                <span className="font-mono-num font-medium text-primary">{goal.dailyMinutes} min</span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-2">
                <span className="text-secondary">Cap prioritaire</span>
                <span className="font-medium text-[var(--accent)] text-right">{goal.focusTrack}</span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-2">
                <span className="text-secondary">Exercices réussis</span>
                <span className="font-mono-num font-medium text-emerald-400">
                  {summary.lessonExercisesPassed + summary.guidedExercisesPassed}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Curriculum Progress Ledger */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-primary">
            Mes formations ({summary.totalModules} modules)
          </h2>
          <Link to="/paths" className="text-xs font-medium text-[var(--accent)] hover:underline">
            Voir les parcours
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {moduleProgress.map((m) => {
            const pct = m.lessonsCount > 0 ? Math.round((m.completedCount / m.lessonsCount) * 100) : 0;
            return (
              <Link
                key={m.id}
                to={`/academy/module/${m.slug}`}
                className="py-3.5 px-2 -mx-2 rounded-lg hover:bg-[var(--bg-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 group ui-transition"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono-num text-xs text-muted w-6 shrink-0">
                    {String(m.moduleNumber).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-primary group-hover:text-[var(--accent)] truncate ui-transition">
                      {m.title}
                    </div>
                    <div className="text-[11px] text-muted mt-0.5">
                      {m.trackLevelLabel} · ~{Math.round((m.estimatedMinutes / 60) * 10) / 10} h
                      {m.examScore !== null ? ` · Examen ${m.examScore}%` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pl-10 sm:pl-0 shrink-0">
                  {m.examPassed && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Validé
                    </span>
                  )}
                  <div className="w-24 h-1 rounded-full bg-[var(--bg-hover)] overflow-hidden">
                    <div
                      className={`h-full ${pct === 100 ? 'bg-emerald-500' : 'bg-[var(--accent)]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-xs text-secondary w-12 text-right">
                    {m.completedCount}/{m.lessonsCount}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom 3-column open layout: Certificates, Recent Exams, Recommendations */}
      <div className="grid lg:grid-cols-3 gap-10">
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-primary flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Certificats internes</span>
          </h2>
          {certificates.length === 0 ? (
            <p className="text-xs text-secondary leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
              Validez l’examen final d’un module (score minimum 70%) pour obtenir votre attestation interne.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {certificates.map((c) => (
                <Link key={c.slug} to={`/academy/module/${c.slug}`} className="block py-3 hover:text-[var(--accent)] ui-transition">
                  <div className="flex items-center justify-between text-xs text-amber-400 font-medium">
                    <span>Module {c.moduleNumber}</span>
                    <span className="font-mono-num">{c.score}%</span>
                  </div>
                  <div className="text-sm font-medium text-primary mt-0.5">{c.title}</div>
                  <div className="text-[11px] text-muted mt-0.5">{new Date(c.date).toLocaleDateString('fr-FR')}</div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-primary">Examens récents</h2>
          {recentExams.length === 0 ? (
            <p className="text-xs text-secondary leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
              Aucun examen final tenté pour le moment.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {recentExams.map((e, i) => (
                <Link key={`${e.moduleSlug}-${i}`} to={`/academy/module/${e.moduleSlug}`} className="py-3 flex items-center justify-between gap-3 group">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-primary truncate group-hover:text-[var(--accent)] ui-transition">
                      Mod. {e.moduleNumber} — {e.moduleTitle}
                    </div>
                    <div className="text-[11px] text-muted">{new Date(e.createdAt).toLocaleDateString('fr-FR')}</div>
                  </div>
                  <span className={`font-mono-num text-xs font-semibold shrink-0 ${e.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                    {e.score}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-primary">À étudier ensuite</h2>
          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {recommended.map((r) => (
              <Link key={r.slug} to={`/academy/lesson/${r.slug}`} className="block py-3 group">
                <div className="text-[11px] text-muted flex items-center justify-between">
                  <span>Module {r.moduleNumber}</span>
                  <span className="font-mono-num">{r.estimatedMinutes} min</span>
                </div>
                <div className="text-sm font-medium text-primary group-hover:text-[var(--accent)] mt-0.5 leading-snug ui-transition">
                  {r.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
