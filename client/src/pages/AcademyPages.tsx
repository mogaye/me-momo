import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Search,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AcademyModule,
  AcademyTrackLevel,
  LessonMasteryStatus,
} from '@meridian/shared';
import { apiFetch } from '../lib/api.js';
import { simulatorHref } from '../lib/appUrls.js';
import { useAuth } from '../contexts/AuthContext.js';
import { MASTERY_META, TRACK_LEVEL_ORDER } from '../components/academy/LessonReaderSections.js';

export { LessonReaderPage } from '../components/academy/LessonReaderView.js';

interface ModuleListItem extends AcademyModule {
  chaptersCount?: number;
  lessonsCount: number;
  completedLessonsCount: number;
  masteredLessonsCount?: number;
  examPassed: boolean;
  bestExamScore?: number | null;
}

interface SearchResults {
  modules: Array<{
    id: string;
    moduleNumber: number;
    slug: string;
    title: string;
    subtitle: string;
    trackLevel: AcademyTrackLevel;
    trackLevelLabel: string;
  }>;
  lessons: Array<{
    id: string;
    moduleNumber: number;
    moduleSlug: string;
    moduleTitle: string;
    chapterNumber: number;
    chapterTitle: string;
    slug: string;
    title: string;
    summary: string;
    estimatedMinutes: number;
  }>;
}

interface CompetenciesData {
  authenticated: boolean;
  masteredCount: number;
  totalLessons: number;
  levels: Array<{
    key: AcademyTrackLevel;
    label: string;
    order: number;
    totalLessons: number;
    startedLessons: number;
    masteredLessons: number;
    needsReviewLessons: number;
    avgQuizScore: number | null;
  }>;
  mastered: Array<{ slug: string; title: string; moduleNumber: number; quizScore: number | null }>;
  toReview: Array<{ slug: string; title: string; moduleNumber: number; reason: string; quizScore: number | null }>;
  recommendedNext: Array<{ slug: string; title: string; moduleNumber: number; chapterTitle: string }>;
  recentQuizAttempts: Array<{ id: string; lessonSlug: string; lessonTitle: string; score: number; passed: boolean; createdAt: string }>;
  recentExamAttempts: Array<{ id: string; moduleSlug: string; moduleTitle: string; score: number; passed: boolean; createdAt: string }>;
}

interface LastLessonLocal {
  slug: string;
  title: string;
  moduleNumber: number;
  moduleTitle: string;
  chapterTitle: string;
  readingPct: number;
}

export function AcademyPage() {
  const { user, profile } = useAuth();
  const [modules, setModules] = useState<ModuleListItem[]>([]);
  const [levelFilter, setLevelFilter] = useState<'all' | AcademyTrackLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [competencies, setCompetencies] = useState<CompetenciesData | null>(null);
  const [lastLesson, setLastLesson] = useState<LastLessonLocal | null>(null);

  useEffect(() => {
    void apiFetch<ModuleListItem[]>('/academy/modules').then(setModules).catch(() => {});
    void apiFetch<CompetenciesData>('/academy/competencies').then(setCompetencies).catch(() => {});
    try {
      const raw = window.localStorage.getItem('meridian_last_lesson');
      if (raw) setLastLesson(JSON.parse(raw) as LastLessonLocal);
    } catch {
      // ignore
    }
  }, [user?.id]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void apiFetch<SearchResults>(`/academy/search?q=${encodeURIComponent(q)}`)
        .then(setSearchResults)
        .catch(() => {});
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const filtered = modules.filter(
    (m) => levelFilter === 'all' || m.meta?.trackLevel === levelFilter,
  );
  const totalLessons = modules.reduce((s, m) => s + m.lessonsCount, 0);
  const masteredLessons = modules.reduce((s, m) => s + (m.masteredLessonsCount ?? m.completedLessonsCount), 0);
  const pct = totalLessons > 0 ? Math.round((masteredLessons / totalLessons) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Editorial Header */}
      <div className="pb-6 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-blue-400 tracking-wide">
            Académie Meridian
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary balance-text">
            Formation complète en 6 niveaux et 10 modules
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Des manuels de cours structurés en chapitres, illustrés et chiffrés — avec exercices corrigés, études de cas, examens finaux et mise en pratique sur le simulateur.
          </p>
        </div>

        <div className="min-w-64 space-y-2 shrink-0 lg:text-right">
          <div className="flex lg:justify-end items-baseline gap-3 text-xs">
            <span className="text-secondary">Compétences maîtrisées</span>
            <span className="font-mono-num font-semibold text-teal-400">
              {masteredLessons}/{totalLessons} ({pct} %)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-teal-400 ui-transition" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-[11px] text-muted">
            {profile?.recommendedTrack
              ? `Parcours suggéré : ${profile.recommendedTrack}`
              : 'La maîtrise valide lecture, exercices et QCM (≥ 70 %).'}
          </div>
        </div>
      </div>

      {/* Auto-resume row */}
      {lastLesson && (
        <div className="pb-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-blue-400">
              Reprendre votre lecture
            </div>
            <div className="font-display text-base font-semibold text-primary truncate mt-0.5">
              Module {lastLesson.moduleNumber} · {lastLesson.title}
            </div>
            <div className="text-xs text-muted mt-0.5">
              {lastLesson.chapterTitle || lastLesson.moduleTitle} · {lastLesson.readingPct} % lu
            </div>
          </div>
          <Link
            to={`/academy/lesson/${lastLesson.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium whitespace-nowrap shrink-0 ui-transition"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Continuer la leçon</span>
          </Link>
        </div>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un concept, module ou leçon (ex : BRVM, Ichimoku, taille de position, Kelly, Order Flow…)"
          className="w-full panel rounded-xl pl-11 pr-10 py-3 text-sm text-primary outline-none focus:border-blue-500"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
            aria-label="Effacer la recherche"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {searchResults && (
          <div className="mt-2 panel rounded-xl p-4 space-y-3 border-blue-500/30">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                {searchResults.modules.length} module(s) · {searchResults.lessons.length} leçon(s) trouvé(s)
              </span>
            </div>
            {searchResults.modules.length === 0 && searchResults.lessons.length === 0 ? (
              <p className="text-xs text-secondary">Aucun résultat pour « {searchQuery} ».</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-2.5">
                {searchResults.lessons.map((l) => (
                  <Link
                    key={l.id}
                    to={`/academy/lesson/${l.slug}`}
                    className="p-3 rounded-lg bg-[var(--bg-elevated)] hover:border-blue-500/40 border border-[var(--border-subtle)] space-y-0.5"
                  >
                    <div className="text-[11px] text-blue-400 font-mono-num">
                      Mod {l.moduleNumber} · Ch {l.chapterNumber} · ~{l.estimatedMinutes} min
                    </div>
                    <div className="text-xs font-semibold text-primary">{l.title}</div>
                    <div className="text-[11px] text-muted line-clamp-1">{l.summary}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 6 Progressive Level Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setLevelFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 ${
            levelFilter === 'all'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'panel text-secondary hover:text-primary'
          }`}
        >
          Tous ({modules.length})
        </button>
        {TRACK_LEVEL_ORDER.map((lv) => (
          <button
            key={lv.key}
            onClick={() => setLevelFilter(lv.key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 ${
              levelFilter === lv.key
                ? 'bg-blue-600 text-white border-blue-500'
                : 'panel text-secondary hover:text-primary'
            }`}
          >
            {lv.label}
          </button>
        ))}
      </div>

      {/* Module Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((m) => {
          const mastered = m.masteredLessonsCount ?? m.completedLessonsCount;
          const modPct = m.lessonsCount > 0 ? Math.round((mastered / m.lessonsCount) * 100) : 0;
          return (
            <Link
              key={m.id}
              to={`/academy/module/${m.slug}`}
              className="panel rounded-xl p-5 hover:border-blue-500/50 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-bold text-blue-400">
                    MODULE {m.moduleNumber}
                  </span>
                  <span className="text-muted">
                    {m.meta?.trackLevelLabel || m.level}
                    {m.examPassed ? ' · Examen validé' : ''}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-primary leading-snug">{m.title}</h2>
                <p className="text-xs text-secondary line-clamp-2 leading-relaxed">{m.description}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {m.chaptersCount ?? 1} chap. · {m.lessonsCount} leçons · ~{m.estimatedMinutes} min
                  </span>
                  <span className="font-mono-num text-secondary">
                    {mastered}/{m.lessonsCount} maîtrisé ({modPct}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-app)] overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${modPct}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Knowledge Validation & Revision Panel */}
      {competencies && (
        <section className="panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-primary">Suivi des compétences & révisions</h2>
              <p className="text-xs text-secondary mt-0.5">
                Progression par niveau fondée sur la lecture, les exercices pratiques et les scores de QCM.
              </p>
            </div>
            <Link to="/academy/paths" className="text-xs text-blue-400 hover:underline font-medium">
              Voir les 6 niveaux en détail →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {competencies.levels.map((lv) => {
              const lvPct = lv.totalLessons > 0 ? Math.round((lv.masteredLessons / lv.totalLessons) * 100) : 0;
              return (
                <div key={lv.key} className="panel-elevated rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">{lv.order}. {lv.label}</span>
                    <span className="font-mono-num text-muted">{lv.masteredLessons}/{lv.totalLessons}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-app)] overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all" style={{ width: `${lvPct}%` }} />
                  </div>
                  <div className="text-[11px] text-muted flex justify-between">
                    <span>{lv.needsReviewLessons > 0 ? `${lv.needsReviewLessons} à revoir` : 'À jour'}</span>
                    <span className="font-mono-num">
                      {lv.avgQuizScore !== null ? `Moy. QCM ${lv.avgQuizScore}%` : '—'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {competencies.authenticated && (competencies.toReview.length > 0 || competencies.recentQuizAttempts.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Suggestions de révision
                </div>
                {competencies.toReview.length === 0 ? (
                  <p className="text-xs text-muted">Aucune notion faible détectée pour le moment.</p>
                ) : (
                  <div className="space-y-1.5">
                    {competencies.toReview.slice(0, 4).map((item) => (
                      <Link
                        key={item.slug}
                        to={`/academy/lesson/${item.slug}`}
                        className="block p-2.5 rounded-lg bg-[var(--bg-elevated)] hover:border-amber-500/40 border border-[var(--border-subtle)] text-xs"
                      >
                        <div className="font-semibold text-primary">Mod {item.moduleNumber} · {item.title}</div>
                        <div className="text-[11px] text-amber-400">{item.reason}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Derniers QCM & examens
                </div>
                <div className="space-y-1.5">
                  {competencies.recentQuizAttempts.slice(0, 4).map((a) => (
                    <Link
                      key={a.id}
                      to={`/academy/lesson/${a.lessonSlug}`}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
                    >
                      <span className="text-primary truncate pr-2">{a.lessonTitle}</span>
                      <span className={`font-mono-num font-semibold shrink-0 ${a.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                        {a.score}%
                      </span>
                    </Link>
                  ))}
                  {competencies.recentExamAttempts.slice(0, 2).map((e) => (
                    <Link
                      key={e.id}
                      to={`/academy/module/${e.moduleSlug}`}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
                    >
                      <span className="text-primary truncate pr-2">Examen · {e.moduleTitle}</span>
                      <span className={`font-mono-num font-semibold shrink-0 ${e.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                        {e.score}%
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function PathsPage() {
  const [modules, setModules] = useState<ModuleListItem[]>([]);

  useEffect(() => {
    void apiFetch<ModuleListItem[]>('/academy/modules').then(setModules).catch(() => {});
  }, []);

  const descriptions: Record<AcademyTrackLevel, string> = {
    debutant_absolu: 'Bases indispensables, mécanismes d’exécution, spread, ordres et découverte de tous les marchés (Forex, actions, BRVM/UEMOA, matières premières, crypto).',
    debutant_confirme: 'Lecture fluide des graphiques OHLC, chandeliers japonais, multi-timeframe, tendances et confirmation par les volumes.',
    intermediaire: 'Analyse technique complète (Ichimoku, VWAP, Fibonacci, Price Action), macroéconomie et maîtrise mathématique du Money Management.',
    intermediaire_avance: 'Stratégies directionnelles et de retour à la moyenne, séances mondiales, SMC critique, psychologie et plan de trading.',
    avance: 'Backtesting scientifique, métriques ajustées au risque (Sharpe, Sortino, Calmar), Walk-Forward, Monte Carlo et lutte contre le curve fitting.',
    expert: 'Microstructure électronique, Order Flow, Volume/Market Profile, algorithmique, arbitrage, market making et portefeuille quantitatif.',
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6 text-blue-400" />
            <span>Progression en 6 niveaux</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Chaque notion est introduite avant d’être réutilisée dans les niveaux supérieurs.
          </p>
        </div>
        <Link
          to="/onboarding"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 whitespace-nowrap"
        >
          Refaire le positionnement
        </Link>
      </div>

      {TRACK_LEVEL_ORDER.map((lv) => {
        const mods = modules.filter((m) => m.meta?.trackLevel === lv.key);
        return (
          <div key={lv.key} className="panel rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">Niveau {lv.label}</h2>
              <p className="text-xs text-secondary mt-1 leading-relaxed">{descriptions[lv.key]}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {mods.map((m) => (
                <Link
                  key={m.id}
                  to={`/academy/module/${m.slug}`}
                  className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/40 text-xs space-y-1.5"
                >
                  <div className="font-mono-num text-blue-400 font-bold">
                    Module {m.moduleNumber} · {m.chaptersCount ?? 1} chapitres
                  </div>
                  <div className="font-semibold text-sm text-primary">{m.title}</div>
                  <div className="text-muted">
                    {m.masteredLessonsCount ?? m.completedLessonsCount}/{m.lessonsCount} leçons maîtrisées · ~{m.estimatedMinutes} min
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ModuleDetailResponse {
  module: AcademyModule;
  lessons: Array<{
    id: string;
    lessonNumber: number;
    chapterNumber: number;
    chapterTitle: string;
    slug: string;
    title: string;
    summary: string;
    estimatedMinutes: number;
    exercisesCount: number;
    quizCount: number;
    completed: boolean;
    readingPct: number;
    isFavorite: boolean;
    quizScore: number | null;
    exercisesPassedCount: number;
    masteryStatus: LessonMasteryStatus;
  }>;
  exam: { id: string; title: string; passScore: number } | null;
}

export function ModuleDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<ModuleDetailResponse | null>(null);
  const [examData, setExamData] = useState<{
    id: string;
    title: string;
    passScore: number;
    questions: Array<{ id: string; prompt: string; answers: Array<{ id: string; label: string }> }>;
    bestAttempt?: { score: number; passed: number } | null;
  } | null>(null);
  const [showExam, setShowExam] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [examResult, setExamResult] = useState<{
    score: number;
    passed: boolean;
    passScore: number;
    corrections: Array<{
      questionId: string;
      prompt: string;
      isCorrect: boolean;
      correctAnswerLabel: string;
      explanation: string;
    }>;
  } | null>(null);

  useEffect(() => {
    if (!slug) return;
    void apiFetch<ModuleDetailResponse>(`/academy/modules/${slug}`).then((d) => {
      setData(d);
      if (d?.module?.id) {
        void apiFetch<typeof examData>(`/academy/modules/${d.module.id}/exam`).then(setExamData).catch(() => {});
      }
    });
  }, [slug]);

  const submitExam = async () => {
    if (!data?.module?.id) return;
    const res = await apiFetch<NonNullable<typeof examResult>>(`/academy/modules/${data.module.id}/exam`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    setExamResult(res);
  };

  if (!data) return <div className="p-6 text-sm text-secondary">Chargement du module…</div>;

  const meta = data.module.meta;
  const masteredCount = data.lessons.filter((l) => l.masteryStatus === 'maitrise').length;
  const pct = data.lessons.length > 0 ? Math.round((masteredCount / data.lessons.length) * 100) : 0;

  const chapters = data.lessons.reduce<Array<{ number: number; title: string; description: string; items: ModuleDetailResponse['lessons'] }>>(
    (acc, les) => {
      const chNum = les.chapterNumber || 1;
      let group = acc.find((g) => g.number === chNum);
      if (!group) {
        const metaCh = meta?.chapters?.find((c) => c.number === chNum);
        group = {
          number: chNum,
          title: metaCh?.title || les.chapterTitle || `Chapitre ${chNum}`,
          description: metaCh?.description || '',
          items: [],
        };
        acc.push(group);
      }
      group.items.push(les);
      return acc;
    },
    [],
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <Link to="/academy" className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Retour à l’Académie
      </Link>

      {/* Module presentation */}
      <div className="panel rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono-num font-bold text-blue-400">
            MODULE {data.module.moduleNumber} · {meta?.trackLevelLabel || data.module.level}
          </span>
          <span className="text-secondary font-mono-num">
            {masteredCount}/{data.lessons.length} maîtrisées ({pct}%) · ~{data.module.estimatedMinutes} min
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary">{data.module.title}</h1>
        <p className="text-sm text-blue-400 font-medium">{data.module.subtitle}</p>
        <p className="text-sm text-secondary leading-relaxed">{data.module.description}</p>
        <div className="h-2 rounded-full bg-[var(--bg-app)] overflow-hidden">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
        </div>

        {meta?.introduction && meta.introduction.length > 0 && (
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-sm text-secondary leading-relaxed">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Introduction du manuel</div>
            {meta.introduction.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        {(meta?.objectives?.length || meta?.prerequisites?.length) && (
          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-subtle)] text-xs">
            {meta?.objectives && meta.objectives.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-semibold text-primary">Objectifs pédagogiques</div>
                <ul className="space-y-1 text-secondary">
                  {meta.objectives.map((o, i) => <li key={i}>• {o}</li>)}
                </ul>
              </div>
            )}
            {meta?.prerequisites && meta.prerequisites.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-semibold text-primary">Prérequis</div>
                <ul className="space-y-1 text-secondary">
                  {meta.prerequisites.map((p, i) => <li key={i}>• {p}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chapters & Lessons Table of Contents */}
      <div className="space-y-5">
        <h2 className="text-lg font-bold text-primary">Sommaire complet par chapitres</h2>
        {chapters.map((ch) => (
          <div key={ch.number} className="panel rounded-xl p-5 space-y-3">
            <div>
              <div className="text-xs font-mono-num font-bold text-blue-400">CHAPITRE {ch.number}</div>
              <h3 className="text-base font-bold text-primary">{ch.title}</h3>
              {ch.description && <p className="text-xs text-secondary mt-0.5">{ch.description}</p>}
            </div>

            <div className="space-y-2">
              {ch.items.map((l) => {
                const status = MASTERY_META[l.masteryStatus ?? 'non_commence'];
                return (
                  <Link
                    key={l.id}
                    to={`/academy/lesson/${l.slug}`}
                    className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/50 transition flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          l.masteryStatus === 'maitrise'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-blue-500/15 text-blue-400'
                        }`}
                      >
                        {l.masteryStatus === 'maitrise' ? <CheckCircle2 className="w-4 h-4" /> : l.lessonNumber}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-primary flex items-center gap-2">
                          <span className="truncate">{l.title}</span>
                          {l.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-secondary mt-0.5 line-clamp-1">{l.summary}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-muted">
                          <span>~{l.estimatedMinutes} min</span>
                          <span>·</span>
                          <span className={status.colorClass}>{status.label}</span>
                          {l.quizScore !== null && (
                            <>
                              <span>·</span>
                              <span className="font-mono-num">QCM {l.quizScore}%</span>
                            </>
                          )}
                          {l.exercisesCount > 0 && (
                            <>
                              <span>·</span>
                              <span className="font-mono-num">Ex. {l.exercisesPassedCount}/{l.exercisesCount}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Module Case Studies */}
      {meta?.caseStudies && meta.caseStudies.length > 0 && (
        <section className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-primary">Études de cas du module</h2>
          {meta.caseStudies.map((cs, i) => (
            <div key={i} className="panel-elevated rounded-xl p-4 space-y-2 text-xs">
              <div className="text-sm font-bold text-primary">{cs.title}</div>
              <p className="text-secondary leading-relaxed">{cs.context}</p>
              <ul className="space-y-0.5 font-mono-num text-muted">
                {cs.data.map((d, di) => <li key={di}>• {d}</li>)}
              </ul>
              <p className="text-secondary leading-relaxed">
                <strong className="text-primary">Analyse :</strong> {cs.analysis}
              </p>
              <p className="text-emerald-400 font-medium">À retenir : {cs.takeaway}</p>
            </div>
          ))}
        </section>
      )}

      {/* General Summary & Resources */}
      {(meta?.generalSummary?.length || meta?.resources?.length) && (
        <div className="grid md:grid-cols-2 gap-4">
          {meta?.generalSummary && meta.generalSummary.length > 0 && (
            <section className="panel rounded-xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-primary">Résumé général du module</h2>
              <ul className="space-y-1.5 text-xs text-secondary leading-relaxed">
                {meta.generalSummary.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {meta?.resources && meta.resources.length > 0 && (
            <section className="panel rounded-xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-primary flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-400" /> Ressources complémentaires
              </h2>
              <ul className="space-y-2 text-xs">
                {meta.resources.map((r, i) => (
                  <li key={i} className="space-y-0.5">
                    <div className="font-semibold text-primary">
                      {r.title} {r.author ? `— ${r.author}` : ''} <span className="text-muted font-normal">({r.type})</span>
                    </div>
                    <div className="text-secondary">{r.description}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Module Final Exam */}
      {examData && (
        <div className="panel rounded-2xl p-6 space-y-4 border-blue-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-primary">
                <Award className="w-5 h-5 text-amber-400" />
                <span>{examData.title}</span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Score requis : {examData.passScore}% · Correction détaillée pour chaque question.
                {examData.bestAttempt ? ` · Meilleur score : ${examData.bestAttempt.score}%` : ''}
              </p>
            </div>
            <button
              onClick={() => setShowExam((v) => !v)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
            >
              {showExam ? 'Masquer l’examen' : examData.bestAttempt?.passed ? 'Repasser l’examen' : 'Passer l’examen'}
            </button>
          </div>

          {showExam && (
            <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
              {!user && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                  Connectez-vous pour enregistrer votre réussite à l’examen.
                </div>
              )}
              {examData.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-[var(--bg-elevated)] space-y-2.5">
                  <div className="text-sm font-semibold text-primary">
                    {idx + 1}. {q.prompt}
                  </div>
                  <div className="space-y-1.5">
                    {q.answers.map((a) => (
                      <label
                        key={a.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                          answers[q.id] === a.id
                            ? 'border-blue-500 bg-blue-500/10 text-primary'
                            : 'border-[var(--border-subtle)] text-secondary'
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === a.id}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: a.id }))}
                        />
                        <span>{a.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={() => void submitExam()}
                disabled={!user}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                Valider et corriger l’examen
              </button>

              {examResult && (
                <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                  <div
                    className={`p-4 rounded-xl border text-sm font-semibold ${
                      examResult.passed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-red-500/15 border-red-500/40 text-red-300'
                    }`}
                  >
                    Résultat : {examResult.score}% — {examResult.passed ? 'Examen réussi !' : `Non validé (seuil ${examResult.passScore}%)`}
                  </div>
                  {examResult.corrections.map((c) => (
                    <div key={c.questionId} className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs space-y-1">
                      <div className="font-semibold flex items-center gap-2 text-primary">
                        {c.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                        <span>{c.prompt}</span>
                      </div>
                      {!c.isCorrect && (
                        <div className="text-emerald-400">Bonne réponse : {c.correctAnswerLabel}</div>
                      )}
                      <p className="text-secondary">{c.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TechnicalAnalysisPage() {
  const indicatorsRef = [
    { name: 'RSI (14)', cat: 'Momentum', desc: 'Mesure la vitesse et l’amplitude des variations haussières vs baissières (0–100). Idéal pour divergences et zones d’excès en range.' },
    { name: 'MACD (12, 26, 9)', cat: 'Tendance / Momentum', desc: 'Convergence/divergence entre EMA12 et EMA26 avec ligne Signal et histogramme.' },
    { name: 'Moyennes Mobiles (EMA / SMA)', cat: 'Tendance', desc: 'Lissent le prix pour identifier la direction dynamique (EMA réactive, SMA institutionnelle 50/200).' },
    { name: 'Bandes de Bollinger (20, 2)', cat: 'Volatilité', desc: 'Enveloppes à ±2 écarts-types autour d’une SMA20 ; repèrent les compressions (squeeze) et excès.' },
    { name: 'Stochastique (14, 3)', cat: 'Momentum', desc: 'Situe le cours de clôture dans le range Haut–Bas récent (>80 / <20).' },
    { name: 'ATR (14)', cat: 'Volatilité', desc: 'Amplitude vraie moyenne par bougie ; référence absolue pour dimensionner Stop Loss et taille de position.' },
    { name: 'ADX & DMI (14)', cat: 'Force de tendance', desc: 'ADX > 25 indique une tendance affirmée ; +DI vs -DI donne le camp dominant.' },
    { name: 'CCI (20)', cat: 'Cycle / Momentum', desc: 'Évalue l’écart du prix typique par rapport à sa moyenne statistique (±100).' },
    { name: 'Ichimoku Kinko Hyo', cat: 'Système complet', desc: 'Tenkan, Kijun et Nuage (Senkou A/B) visualisant équilibre, tendance et supports dynamiques.' },
    { name: 'Parabolic SAR', cat: 'Stop suiveur', desc: 'Points paraboliques suivant la tendance pour gérer les sorties traînantes.' },
    { name: 'VWAP', cat: 'Volume institutionnel', desc: 'Prix moyen pondéré par le volume utilisé par les algorithmes institutionnels.' },
    { name: 'Fibonacci', cat: 'Structure / Pullback', desc: 'Ratios clés (38,2 %, 50 %, 61,8 % et extensions 127,2 %, 161,8 %) mesurant les corrections.' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Centre d’Analyse Technique</h1>
          <p className="text-xs text-secondary mt-1">
            Fiches de référence des indicateurs intégrés au terminal et accès direct aux cours du Module 4.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/academy/module/module-4-analyse-technique" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold whitespace-nowrap">
            Cours Module 4
          </Link>
          <a
            href={simulatorHref('/terminal')}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
          >
            Ouvrir le Simulateur
          </a>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {indicatorsRef.map((ind) => (
          <div key={ind.name} className="panel rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-primary">{ind.name}</span>
              <span className="text-[11px] text-blue-400 shrink-0">{ind.cat}</span>
            </div>
            <p className="text-xs text-secondary leading-relaxed">{ind.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StrategiesPage() {
  const strategies = [
    { name: 'Scalping', horizon: 'Secondes — Minutes', market: 'Liquidité élevée, spreads serrés', lesson: 'styles-scalping-day-swing-position' },
    { name: 'Day trading', horizon: 'Intrajournalier (clôture soir)', market: 'Sessions actives sans gap nocturne', lesson: 'styles-scalping-day-swing-position' },
    { name: 'Swing trading', horizon: 'Jours — Semaines', market: 'Tendances H4 / 1J propres', lesson: 'styles-scalping-day-swing-position' },
    { name: 'Position trading', horizon: 'Semaines — Mois', market: 'Cycles macro & hebdomadaire', lesson: 'styles-scalping-day-swing-position' },
    { name: 'Trend following', horizon: 'Moyen / Long terme', market: 'ADX > 25, HH/HL marqués', lesson: 'breakout-trading', bt: 'ema_cross' },
    { name: 'Breakout trading', horizon: 'Court / Moyen terme', market: 'Sortie de compression / squeeze', lesson: 'breakout-trading', bt: 'bollinger_breakout' },
    { name: 'Pullback trading', horizon: 'Court / Moyen terme', market: 'Repli sur EMA20 ou S&R en tendance', lesson: 'breakout-trading' },
    { name: 'Trading de retournement', horizon: 'Moyen terme', market: 'Double sommet/creux + divergence', lesson: 'strategies-range-retournement-sr-rsi-actualites' },
    { name: 'Trading de range', horizon: 'Court / Moyen terme', market: 'ADX < 20, bornes horizontales nettes', lesson: 'strategies-range-retournement-sr-rsi-actualites', bt: 'rsi_reversion' },
    { name: 'Supports et résistances', horizon: 'Tous horizons', market: 'Zones institutionnelles majeures', lesson: 'supports-et-resistances', bt: 'sr_breakout' },
    { name: 'Momentum', horizon: 'Intraday / Swing', market: 'Catalyse macro ou cassure franche', lesson: 'strategies-range-retournement-sr-rsi-actualites', bt: 'macd_momentum' },
    { name: 'Mean reversion', horizon: 'Range / Calme', market: 'Écarts extrêmes vers moyenne médiane', lesson: 'strategies-range-retournement-sr-rsi-actualites', bt: 'rsi_reversion' },
    { name: 'Trading de sessions', horizon: 'Intraday', market: 'Londres & chevauchement NY', lesson: 'trading-de-sessions-et-volatilite' },
    { name: 'Volatilité (Squeeze)', horizon: 'Swing / Intraday', market: 'Transition compression → expansion', lesson: 'trading-de-sessions-et-volatilite', bt: 'bollinger_breakout' },
    { name: 'Smart Money Concepts (SMC)', horizon: 'Intraday / Swing', market: 'Liquidité, BOS, CHoCH, FVG (critique)', lesson: 'smart-money-concepts-et-limites' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Bibliothèque des 15 Stratégies de Trading</h1>
          <p className="text-xs text-secondary mt-1">
            Chaque approche est étudiée dans le Module 7 et testable scientifiquement dans le module Backtesting.
          </p>
        </div>
        <Link to="/backtesting" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold whitespace-nowrap">
          Ouvrir le Backtester
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {strategies.map((s) => (
          <div key={s.name} className="panel rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="font-bold text-sm text-primary">{s.name}</div>
              <div className="text-[11px] text-blue-400">Horizon : {s.horizon}</div>
              <p className="text-xs text-secondary">Conditions optimales : {s.market}</p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
              <Link to={`/academy/lesson/${s.lesson}`} className="text-blue-400 hover:underline font-medium">
                Lire le cours →
              </Link>
              {s.bt && (
                <Link to={`/backtesting?strategy=${s.bt}`} className="ml-auto text-emerald-400 hover:underline font-medium">
                  Backtester
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
