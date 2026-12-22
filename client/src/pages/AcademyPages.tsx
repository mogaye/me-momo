import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CandlestickChart,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Star,
  Target,
  XCircle,
} from 'lucide-react';
import type { AcademyLesson, AcademyModule, LessonProgress } from '@meridian/shared';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.js';
import { LessonIllustrationChart } from '../components/charts/LessonIllustrationChart.js';

interface ModuleListItem extends AcademyModule {
  lessonsCount: number;
  completedLessonsCount: number;
  examPassed: boolean;
}

export function AcademyPage() {
  const { profile } = useAuth();
  const [modules, setModules] = useState<ModuleListItem[]>([]);
  const [levelFilter, setLevelFilter] = useState<'all' | 'debutant' | 'intermediaire' | 'avance'>('all');

  useEffect(() => {
    void apiFetch<ModuleListItem[]>('/academy/modules').then(setModules).catch(() => {});
  }, []);

  const filtered = modules.filter((m) => levelFilter === 'all' || m.level === levelFilter);
  const totalLessons = modules.reduce((s, m) => s + m.lessonsCount, 0);
  const completedLessons = modules.reduce((s, m) => s + m.completedLessonsCount, 0);
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
            École de Trading Meridian
          </span>
          <h1 className="text-2xl font-bold mt-1">Académie Complète — 10 Modules Progressifs</h1>
          <p className="text-xs text-secondary mt-1">
            Cours illustrés, calculs concrets, quiz de validation, examens de module et application immédiate au simulateur.
          </p>
        </div>

        <div className="panel-elevated rounded-xl px-4 py-3 min-w-56 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-secondary">Progression globale</span>
            <span className="font-mono-num font-bold text-emerald-400">
              {completedLessons}/{totalLessons} leçons ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-app)] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          {profile?.recommendedTrack && (
            <div className="text-[11px] text-blue-300">
              Parcours conseillé : <strong className="capitalize">{profile.recommendedTrack}</strong>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'all', label: 'Tous les modules (10)' },
          { id: 'debutant', label: 'Débutant (Mod 1–3)' },
          { id: 'intermediaire', label: 'Intermédiaire (Mod 4–8)' },
          { id: 'avance', label: 'Avancé (Mod 9–10)' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setLevelFilter(f.id as typeof levelFilter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              levelFilter === f.id
                ? 'bg-blue-600 text-white border-blue-500'
                : 'panel text-secondary hover:text-primary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((m) => {
          const modPct = m.lessonsCount > 0 ? Math.round((m.completedLessonsCount / m.lessonsCount) * 100) : 0;
          const levelBadge =
            m.level === 'debutant'
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : m.level === 'intermediaire'
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-purple-500/15 text-purple-400 border-purple-500/30';
          return (
            <Link
              key={m.id}
              to={`/academy/module/${m.slug}`}
              className="panel rounded-xl p-5 hover:border-blue-500/50 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-num font-bold text-blue-400">MODULE {m.moduleNumber}</span>
                  <div className="flex items-center gap-2">
                    {m.examPassed && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <Award className="w-3 h-3" /> Examen validé
                      </span>
                    )}
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border capitalize ${levelBadge}`}>
                      {m.level}
                    </span>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-primary">{m.title}</h2>
                <p className="text-xs text-blue-300/90 font-medium">{m.subtitle}</p>
                <p className="text-xs text-secondary line-clamp-2">{m.description}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> ~{m.estimatedMinutes} min
                  </span>
                  <span className="font-mono-num">
                    {m.completedLessonsCount}/{m.lessonsCount} leçons ({modPct}%)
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
    </div>
  );
}

export function PathsPage() {
  const { profile } = useAuth();
  const [modules, setModules] = useState<ModuleListItem[]>([]);

  useEffect(() => {
    void apiFetch<ModuleListItem[]>('/academy/modules').then(setModules).catch(() => {});
  }, []);

  const tracks = [
    {
      id: 'debutant',
      title: 'Parcours Débutant — Construire des fondations solides',
      modules: modules.filter((m) => m.level === 'debutant'),
      desc: 'Comprendre les marchés financiers, leurs acteurs, le vocabulaire réel (spread, pip, lot, slippage) et maîtriser la lecture des chandeliers et tendances.',
    },
    {
      id: 'intermediaire',
      title: 'Parcours Intermédiaire — Analyser, gérer le risque et structurer ses stratégies',
      modules: modules.filter((m) => m.level === 'intermediaire'),
      desc: 'Devenir autonome sur supports/résistances, figures chartistes, 13 indicateurs, macroéconomie, Money Management, 15 stratégies et psychologie.',
    },
    {
      id: 'avance',
      title: 'Parcours Avancé — Validation statistique & microstructure',
      modules: modules.filter((m) => m.level === 'avance'),
      desc: 'Maîtriser le backtesting scientifique sans curve fitting, la validation Walk-Forward, le carnet d’ordres et l’allocation par risque.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6 text-blue-400" />
            <span>Parcours d’apprentissage structurés</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Suivez l’ordre recommandé selon votre profil ou refaites le questionnaire de positionnement à tout moment.
          </p>
        </div>
        <Link
          to="/onboarding"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0"
        >
          Refaire le questionnaire
        </Link>
      </div>

      {tracks.map((tr) => {
        const isRecommended = profile?.recommendedTrack === tr.id;
        return (
          <div
            key={tr.id}
            className={`panel rounded-xl p-5 space-y-4 ${isRecommended ? 'border-blue-500/60 ring-1 ring-blue-500/30' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{tr.title}</h2>
              {isRecommended && (
                <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 text-xs font-semibold">
                  Recommandé pour votre profil
                </span>
              )}
            </div>
            <p className="text-xs text-secondary">{tr.desc}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tr.modules.map((m) => (
                <Link
                  key={m.id}
                  to={`/academy/module/${m.slug}`}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/40 text-xs space-y-1.5"
                >
                  <div className="font-mono-num text-blue-400 font-bold">Module {m.moduleNumber}</div>
                  <div className="font-semibold text-primary">{m.title}</div>
                  <div className="text-muted">
                    {m.completedLessonsCount}/{m.lessonsCount} leçons terminées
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

export function ModuleDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<{
    module: AcademyModule;
    lessons: Array<{
      id: string;
      lessonNumber: number;
      slug: string;
      title: string;
      summary: string;
      estimatedMinutes: number;
      completed: boolean;
      isFavorite: boolean;
      quizScore: number | null;
    }>;
    exam: { id: string; title: string; passScore: number } | null;
  } | null>(null);

  const [examData, setExamData] = useState<{
    id: string;
    title: string;
    passScore: number;
    questions: Array<{
      id: string;
      prompt: string;
      answers: Array<{ id: string; label: string }>;
    }>;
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
    void apiFetch<typeof data>(`/academy/modules/${slug}`).then((d) => {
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

  const done = data.lessons.filter((l) => l.completed).length;
  const pct = data.lessons.length > 0 ? Math.round((done / data.lessons.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/academy" className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Retour à l’Académie
      </Link>

      <div className="panel rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono-num font-bold text-blue-400">MODULE {data.module.moduleNumber}</span>
          <span className="text-xs text-secondary font-mono-num">
            {done}/{data.lessons.length} leçons ({pct}%)
          </span>
        </div>
        <h1 className="text-2xl font-bold">{data.module.title}</h1>
        <p className="text-sm text-blue-300">{data.module.subtitle}</p>
        <p className="text-xs text-secondary leading-relaxed">{data.module.description}</p>
        <div className="h-2 rounded-full bg-[var(--bg-app)] overflow-hidden">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-bold">Leçons du module</h2>
        {data.lessons.map((l) => (
          <Link
            key={l.id}
            to={`/academy/lesson/${l.slug}`}
            className="panel rounded-xl p-4 hover:border-blue-500/50 transition flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                  l.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/15 text-blue-400'
                }`}
              >
                {l.completed ? <CheckCircle2 className="w-4 h-4" /> : l.lessonNumber}
              </div>
              <div>
                <div className="font-semibold text-sm flex items-center gap-2">
                  <span>{l.title}</span>
                  {l.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                </div>
                <p className="text-xs text-secondary mt-0.5">{l.summary}</p>
                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted">
                  <span>~{l.estimatedMinutes} min</span>
                  {l.quizScore !== null && <span className="text-emerald-400">Quiz : {l.quizScore}%</span>}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted shrink-0" />
          </Link>
        ))}
      </div>

      {/* Module Final Exam */}
      {examData && (
        <div className="panel rounded-2xl p-6 space-y-4 border-blue-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>{examData.title}</span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Score requis : {examData.passScore}% — Les réponses incorrectes affichent une correction détaillée.
              </p>
            </div>
            <button
              onClick={() => setShowExam((v) => !v)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              {showExam ? 'Masquer l’examen' : examData.bestAttempt?.passed ? 'Repasser l’examen' : 'Passer l’examen'}
            </button>
          </div>

          {showExam && (
            <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
              {!user && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                  Connectez-vous pour enregistrer votre réussite à l’examen et débloquer les badges.
                </div>
              )}
              {examData.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-[var(--bg-elevated)] space-y-2.5">
                  <div className="text-sm font-semibold">
                    {idx + 1}. {q.prompt}
                  </div>
                  <div className="space-y-1.5">
                    {q.answers.map((a) => (
                      <label
                        key={a.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                          answers[q.id] === a.id
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]'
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
                      <div className="font-semibold flex items-center gap-2">
                        {c.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400" />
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

export function LessonReaderPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [payload, setPayload] = useState<{
    lesson: AcademyLesson;
    module: { id: string; moduleNumber: number; slug: string; title: string };
    navigation: {
      prev: { slug: string; title: string } | null;
      next: { slug: string; title: string } | null;
      totalInModule: number;
      currentIndex: number;
    };
    progress: LessonProgress | null;
  } | null>(null);

  const [notes, setNotes] = useState('');
  const [notesSavedMsg, setNotesSavedMsg] = useState('');
  const [exerciseInputs, setExerciseInputs] = useState<Record<string, string>>({});
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setQuizSubmitted(false);
    setQuizChoices({});
    setExerciseFeedback({});
    void apiFetch<typeof payload>(`/academy/lessons/${slug}`).then((d) => {
      setPayload(d);
      setNotes(d?.progress?.notes || '');
    });
  }, [slug]);

  // Auto-track reading time every 30s if logged in
  useEffect(() => {
    if (!user || !payload?.lesson?.id) return;
    const timer = window.setInterval(() => {
      void apiFetch(`/academy/lessons/${payload.lesson.id}/progress`, {
        method: 'PUT',
        body: JSON.stringify({ addSeconds: 30 }),
      }).catch(() => {});
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [user, payload?.lesson?.id]);

  const saveProgress = async (patch: Record<string, unknown>) => {
    if (!user || !payload?.lesson?.id) return;
    const updated = await apiFetch<LessonProgress>(`/academy/lessons/${payload.lesson.id}/progress`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setPayload((prev) => (prev ? { ...prev, progress: updated } : prev));
  };

  const handleSaveNotes = async () => {
    await saveProgress({ notes });
    setNotesSavedMsg('Notes sauvegardées');
    setTimeout(() => setNotesSavedMsg(''), 2500);
  };

  if (!payload) return <div className="p-6 text-sm text-secondary">Chargement du cours…</div>;

  const { lesson, module, navigation, progress } = payload;
  const c = lesson.content;
  const modPct = Math.round((navigation.currentIndex / Math.max(1, navigation.totalInModule)) * 100);

  const submitLessonQuiz = async () => {
    setQuizSubmitted(true);
    if (c.quiz.length > 0 && user) {
      const okCount = c.quiz.filter((q) => quizChoices[q.id] === q.correctIndex).length;
      const score = Math.round((okCount / c.quiz.length) * 100);
      await saveProgress({ quizScore: score, completed: score >= 70 ? true : undefined });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header & Module Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={`/academy/module/${module.slug}`} className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Module {module.moduleNumber} : {module.title}
        </Link>

        <div className="flex items-center gap-2">
          {user && (
            <>
              <button
                onClick={() => void saveProgress({ isFavorite: !progress?.isFavorite })}
                className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${
                  progress?.isFavorite
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'panel text-secondary hover:text-primary'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${progress?.isFavorite ? 'fill-amber-400' : ''}`} />
                <span>{progress?.isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}</span>
              </button>

              <button
                onClick={() => void saveProgress({ completed: true })}
                disabled={progress?.completed}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  progress?.completed
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{progress?.completed ? 'Leçon terminée ✓' : 'Marquer comme terminée'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="panel rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between text-xs text-secondary">
          <span className="font-mono-num font-bold text-blue-400">
            MODULE {module.moduleNumber} • LEÇON {lesson.lessonNumber}
          </span>
          <span>
            Étape {navigation.currentIndex} / {navigation.totalInModule} (~{lesson.estimatedMinutes} min)
          </span>
        </div>
        <h1 className="text-2xl font-bold">{lesson.title}</h1>
        <p className="text-sm text-secondary">{lesson.summary}</p>
        <div className="h-1.5 rounded-full bg-[var(--bg-app)] overflow-hidden">
          <div className="h-full bg-blue-500" style={{ width: `${modPct}%` }} />
        </div>
      </div>

      {/* 1. Définition */}
      <section className="panel rounded-xl p-6 space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">1. Définition</h2>
        <p className="text-sm leading-relaxed">{c.definition}</p>
      </section>

      {/* 2. Explication approfondie */}
      <section className="panel rounded-xl p-6 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">2. Explication approfondie</h2>
        <div className="space-y-3 text-sm text-secondary leading-relaxed">
          {c.deepDive.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </section>

      {/* 3. Illustration graphique */}
      <LessonIllustrationChart illustration={lesson.illustration} />

      {/* 4. Exemple concret */}
      <section className="panel rounded-xl p-6 space-y-3 border-emerald-500/25">
        <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
          3. Exemple concret — {c.concreteExample.title}
        </h2>
        <p className="text-sm text-secondary">{c.concreteExample.scenario}</p>
        <ul className="space-y-1.5 text-xs font-mono-num bg-[var(--bg-app)] p-4 rounded-xl border border-[var(--border-subtle)]">
          {c.concreteExample.calculations.map((line, i) => (
            <li key={i}>• {line}</li>
          ))}
        </ul>
        <p className="text-xs font-medium text-emerald-300">{c.concreteExample.outcome}</p>
      </section>

      {/* 5. Situation pratique & Erreurs fréquentes */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className="panel rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">4. Situation pratique</h2>
          <p className="text-xs text-secondary leading-relaxed">{c.practicalSituation}</p>
        </section>

        <section className="panel rounded-xl p-5 space-y-2 border-red-500/25">
          <h2 className="text-sm font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> 5. Erreurs fréquentes à éviter
          </h2>
          <ul className="space-y-1.5 text-xs text-secondary">
            {c.commonMistakes.map((err, i) => (
              <li key={i}>• {err}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* 6. Exercices interactifs */}
      {c.exercises.length > 0 && (
        <section className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400">6. Exercice interactif</h2>
          {c.exercises.map((ex) => (
            <div key={ex.id} className="p-4 rounded-xl bg-[var(--bg-elevated)] space-y-3">
              <div className="font-semibold text-sm">{ex.title}</div>
              <p className="text-xs text-secondary">{ex.prompt}</p>

              {ex.type === 'calculation' && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    value={exerciseInputs[ex.id] ?? ''}
                    onChange={(e) => setExerciseInputs((p) => ({ ...p, [ex.id]: e.target.value }))}
                    placeholder={`Réponse (${ex.unit || 'valeur'})`}
                    className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-sm font-mono-num w-44"
                  />
                  <button
                    onClick={() => {
                      const val = Number(exerciseInputs[ex.id]);
                      const target = ex.expectedNumber ?? 0;
                      const tol = Math.max(0.01, (Math.abs(target) * (ex.tolerancePct ?? 5)) / 100);
                      const ok = Number.isFinite(val) && Math.abs(val - target) <= tol;
                      setExerciseFeedback((p) => ({
                        ...p,
                        [ex.id]: {
                          ok,
                          msg: ok ? `Exact ! ${ex.explanation}` : `Résultat attendu autour de ${target} ${ex.unit || ''}. ${ex.explanation}`,
                        },
                      }));
                    }}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                  >
                    Vérifier
                  </button>
                </div>
              )}

              {ex.type === 'scenario_choice' && ex.options && (
                <div className="space-y-2">
                  {ex.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() =>
                        setExerciseFeedback((p) => ({
                          ...p,
                          [ex.id]: { ok: opt.isCorrect, msg: opt.explanation },
                        }))
                      }
                      className="w-full text-left p-2.5 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-blue-500/50 text-xs"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {exerciseFeedback[ex.id] && (
                <div
                  className={`p-3 rounded-lg text-xs border ${
                    exerciseFeedback[ex.id].ok
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {exerciseFeedback[ex.id].msg}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* 7. Quiz de validation */}
      {c.quiz.length > 0 && (
        <section className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-purple-400">7. Quiz de validation</h2>
          {c.quiz.map((q) => (
            <div key={q.id} className="space-y-2">
              <div className="text-sm font-semibold">{q.question}</div>
              <div className="space-y-1.5">
                {q.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                      quizChoices[q.id] === idx
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={quizChoices[q.id] === idx}
                      onChange={() => setQuizChoices((p) => ({ ...p, [q.id]: idx }))}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {quizSubmitted && (
                <div
                  className={`p-3 rounded-lg text-xs border ${
                    quizChoices[q.id] === q.correctIndex
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {quizChoices[q.id] === q.correctIndex ? 'Bonne réponse ! ' : `Incorrect. Réponse correcte : « ${q.options[q.correctIndex]} ». `}
                  {q.explanation}
                </div>
              )}
            </div>
          ))}
          <button
            onClick={() => void submitLessonQuiz()}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
          >
            Valider le quiz de leçon
          </button>
        </section>
      )}

      {/* 8. Résumé & 9. Application directe dans le simulateur */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className="panel rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">8. À retenir (Résumé)</h2>
          <ul className="space-y-1.5 text-xs text-secondary">
            {c.summary.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel rounded-xl p-5 space-y-3 border-emerald-500/30 bg-emerald-500/5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Target className="w-4 h-4" /> 9. Application dans le simulateur
          </h2>
          <p className="text-xs text-secondary">{c.simulatorApplication.objective}</p>
          <ul className="space-y-1 text-xs text-secondary">
            {c.simulatorApplication.checklist.map((item, i) => (
              <li key={i}>• {item}</li>
            ))}
          </ul>
          <button
            onClick={() => {
              const ex = c.simulatorApplication.guidedExerciseId || lesson.simulatorExerciseId;
              navigate(
                `/terminal?symbol=${c.simulatorApplication.symbol}&tf=${c.simulatorApplication.timeframe}${
                  ex ? `&exercise=${ex}` : ''
                }`,
              );
            }}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <CandlestickChart className="w-4 h-4" />
            <span>Ouvrir le Simulateur sur {c.simulatorApplication.symbol}</span>
          </button>
        </section>
      </div>

      {/* Personal Notes */}
      {user && (
        <section className="panel rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-400" /> Mes notes personnelles sur ce cours
            </h2>
            {notesSavedMsg && <span className="text-xs text-emerald-400">{notesSavedMsg}</span>}
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notez vos observations, règles ou points à revoir…"
            className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs outline-none focus:border-blue-500"
          />
          <button
            onClick={() => void handleSaveNotes()}
            className="px-4 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500 text-xs font-medium"
          >
            Enregistrer mes notes
          </button>
        </section>
      )}

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between pt-2">
        {navigation.prev ? (
          <Link
            to={`/academy/lesson/${navigation.prev.slug}`}
            className="px-4 py-2 rounded-xl panel hover:border-blue-500 text-xs font-semibold flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Précédent : {navigation.prev.title.slice(0, 35)}…</span>
          </Link>
        ) : (
          <div />
        )}

        {navigation.next ? (
          <Link
            to={`/academy/lesson/${navigation.next.slug}`}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2"
          >
            <span>Suivant : {navigation.next.title.slice(0, 35)}…</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            to={`/academy/module/${module.slug}`}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>Passer l’examen du module</span>
          </Link>
        )}
      </div>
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
            Fiches de référence des 13 indicateurs intégrés au terminal et accès direct aux cours du Module 4.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/academy/module/module-4-analyse-technique" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
            Cours Module 4
          </Link>
          <Link to="/terminal" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
            Tester sur le Terminal
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {indicatorsRef.map((ind) => (
          <div key={ind.name} className="panel rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">{ind.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/15 text-blue-300">{ind.cat}</span>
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
    { name: 'Moyennes mobiles (SMA/EMA)', horizon: 'Swing / Intraday', market: 'Tendance directionnelle', lesson: 'breakout-trading', bt: 'sma_cross' },
    { name: 'Stratégie RSI', horizon: 'Range / Divergences', market: 'Excès <30 / >70 ou médiane 50', lesson: 'strategies-range-retournement-sr-rsi-actualites', bt: 'rsi_reversion' },
    { name: 'Stratégie MACD', horizon: 'Momentum tendanciel', market: 'Croisements + histogramme', lesson: 'breakout-trading', bt: 'macd_momentum' },
    { name: 'Trading sur cassures', horizon: 'Intraday / Swing', market: 'Clôture hors zone avec volume', lesson: 'breakout-trading', bt: 'sr_breakout' },
    { name: 'Trading sur actualités', horizon: 'Événementiel (CPI/Fed/NFP)', market: 'Post-publication après stabilisation', lesson: 'strategies-range-retournement-sr-rsi-actualites' },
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
        <Link to="/backtesting" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          Ouvrir le Backtester
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {strategies.map((s) => (
          <div key={s.name} className="panel rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="font-bold text-sm">{s.name}</div>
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
