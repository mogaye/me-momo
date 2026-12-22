import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CandlestickChart,
  CheckCircle2,
  Eye,
  EyeOff,
  Highlighter,
  List,
  Maximize2,
  Minimize2,
  Play,
  Star,
  Target,
  X,
} from 'lucide-react';
import type {
  AcademyLesson,
  LessonHighlight,
  LessonProgress,
} from '@meridian/shared';
import { apiFetch } from '../../lib/api.js';
import { simulatorHref } from '../../lib/appUrls.js';
import { useAuth } from '../../contexts/AuthContext.js';
import { LessonIllustrationChart } from '../charts/LessonIllustrationChart.js';
import {
  CaseStudyCard,
  FormulaCard,
  HighlightsPanel,
  MASTERY_META,
  OpenQuestionsCard,
  TableCard,
} from './LessonReaderSections.js';

interface QuizAttemptRow {
  id: string;
  score: number;
  passed: boolean;
  createdAt: string;
}

interface LessonPayload {
  lesson: AcademyLesson;
  module: { id: string; moduleNumber: number; slug: string; title: string; trackLevelLabel?: string };
  moduleLessons: Array<{
    id: string;
    slug: string;
    title: string;
    lessonNumber: number;
    chapterNumber: number;
    chapterTitle: string;
  }>;
  navigation: {
    prev: { slug: string; title: string } | null;
    next: { slug: string; title: string } | null;
    totalInModule: number;
    currentIndex: number;
  };
  progress: LessonProgress | null;
  quizHistory?: QuizAttemptRow[];
}

const LAST_LESSON_STORAGE_KEY = 'meridian_last_lesson';

export function LessonReaderPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const articleRef = useRef<HTMLDivElement>(null);

  const [payload, setPayload] = useState<LessonPayload | null>(null);
  const [notes, setNotes] = useState('');
  const [notesSavedMsg, setNotesSavedMsg] = useState('');
  const [exerciseInputs, setExerciseInputs] = useState<Record<string, string>>({});
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, string>>({});
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const maxReportedScrollRef = useRef(0);

  useEffect(() => {
    if (!slug) return;
    setQuizSubmitted(false);
    setQuizChoices({});
    setExerciseFeedback({});
    setExerciseInputs({});
    setSelectedText('');
    setScrollPct(0);
    maxReportedScrollRef.current = 0;

    void apiFetch<LessonPayload>(`/academy/lessons/${slug}`).then((d) => {
      setPayload(d);
      setNotes(d?.progress?.notes || '');
      setOpenAnswers(d?.progress?.openAnswers || {});
      maxReportedScrollRef.current = d?.progress?.readingPct ?? 0;

      if (d?.lesson) {
        try {
          window.localStorage.setItem(
            LAST_LESSON_STORAGE_KEY,
            JSON.stringify({
              slug: d.lesson.slug,
              title: d.lesson.title,
              moduleNumber: d.module.moduleNumber,
              moduleTitle: d.module.title,
              chapterTitle: d.lesson.chapterTitle || d.lesson.content.chapterTitle || '',
              readingPct: d.progress?.readingPct ?? 0,
              updatedAt: new Date().toISOString(),
            }),
          );
        } catch {
          // ignore storage quota errors
        }
      }
    });
  }, [slug]);

  const saveProgress = async (patch: Record<string, unknown>) => {
    if (!user || !payload?.lesson?.id) return;
    const updated = await apiFetch<LessonProgress>(`/academy/lessons/${payload.lesson.id}/progress`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setPayload((prev) => (prev ? { ...prev, progress: updated } : prev));
    try {
      const raw = window.localStorage.getItem(LAST_LESSON_STORAGE_KEY);
      if (raw) {
        const cur = JSON.parse(raw) as Record<string, unknown>;
        if (cur.slug === payload.lesson.slug) {
          window.localStorage.setItem(
            LAST_LESSON_STORAGE_KEY,
            JSON.stringify({ ...cur, readingPct: updated.readingPct, updatedAt: new Date().toISOString() }),
          );
        }
      }
    } catch {
      // ignore
    }
  };

  // Track reading scroll progress
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollPct(pct);

      if (user && payload?.lesson?.id && pct >= maxReportedScrollRef.current + 15) {
        maxReportedScrollRef.current = pct;
        void apiFetch<LessonProgress>(`/academy/lessons/${payload.lesson.id}/progress`, {
          method: 'PUT',
          body: JSON.stringify({ readingPct: pct }),
        })
          .then((updated) => {
            setPayload((prev) => (prev ? { ...prev, progress: updated } : prev));
          })
          .catch(() => {});
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [user, payload?.lesson?.id]);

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

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && articleRef.current) {
        await articleRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setFocusMode((v) => !v);
    }
  };

  // Detect text selection for highlighting
  const handleTextMouseUp = () => {
    if (!user) return;
    const sel = window.getSelection()?.toString().trim() ?? '';
    if (sel.length >= 8 && sel.length <= 280) {
      setSelectedText(sel);
    } else if (sel.length === 0) {
      setSelectedText('');
    }
  };

  const addHighlight = async (color: LessonHighlight['color']) => {
    if (!selectedText || !payload) return;
    const next: LessonHighlight[] = [
      ...(payload.progress?.highlights ?? []),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: selectedText,
        color,
        createdAt: new Date().toISOString(),
      },
    ];
    setSelectedText('');
    window.getSelection()?.removeAllRanges();
    await saveProgress({ highlights: next });
  };

  const removeHighlight = async (id: string) => {
    if (!payload) return;
    const next = (payload.progress?.highlights ?? []).filter((h) => h.id !== id);
    await saveProgress({ highlights: next });
  };

  const handleSaveNotes = async () => {
    await saveProgress({ notes, openAnswers });
    setNotesSavedMsg('Notes enregistrées');
    setTimeout(() => setNotesSavedMsg(''), 2500);
  };

  const tocSections = useMemo(() => {
    if (!payload) return [];
    const c = payload.lesson.content;
    const list: Array<{ id: string; label: string }> = [
      { id: 'sec-intro', label: 'A. Présentation & Introduction' },
      { id: 'sec-def', label: 'C. Définition fondamentale' },
      { id: 'sec-deep', label: 'D. Fonctionnement détaillé' },
      { id: 'sec-illus', label: 'E. Illustrations & tableaux' },
      { id: 'sec-ex', label: 'F. Exemples concrets' },
    ];
    if (c.stepByStepDemo?.length) list.push({ id: 'sec-demo', label: 'G. Démonstration pas à pas' });
    if (c.formulas?.length) list.push({ id: 'sec-calc', label: 'H. Calculs & formules' });
    list.push({ id: 'sec-mistakes', label: 'I. Erreurs fréquentes' });
    list.push({ id: 'sec-practice', label: 'J. Applications pratiques' });
    if (c.caseStudy) list.push({ id: 'sec-case', label: 'K. Étude de cas' });
    list.push({ id: 'sec-summary', label: 'L. Résumé' });
    list.push({ id: 'sec-eval', label: 'M. Évaluation & quiz' });
    return list;
  }, [payload]);

  if (!payload) return <div className="p-6 text-sm text-secondary">Chargement du cours…</div>;

  const { lesson, module, moduleLessons, navigation, progress, quizHistory } = payload;
  const c = lesson.content;
  const masteryKey = progress?.masteryStatus ?? 'non_commence';
  const mastery = MASTERY_META[masteryKey];
  const displayReadingPct = Math.max(scrollPct, progress?.readingPct ?? 0);

  const chapterGroups = moduleLessons.reduce<Array<{ number: number; title: string; items: typeof moduleLessons }>>(
    (acc, item) => {
      const chNum = item.chapterNumber || 1;
      let group = acc.find((g) => g.number === chNum);
      if (!group) {
        group = { number: chNum, title: item.chapterTitle || `Chapitre ${chNum}`, items: [] };
        acc.push(group);
      }
      group.items.push(item);
      return acc;
    },
    [],
  );

  const submitLessonQuiz = async () => {
    setQuizSubmitted(true);
    if (c.quiz.length > 0 && user) {
      const okCount = c.quiz.filter((q) => quizChoices[q.id] === q.correctIndex).length;
      const score = Math.round((okCount / c.quiz.length) * 100);
      await saveProgress({
        quizScore: score,
        quizAnswers: quizChoices,
        readingPct: Math.max(85, displayReadingPct),
      });
      // Refresh quiz history
      const refreshed = await apiFetch<LessonPayload>(`/academy/lessons/${lesson.slug}`);
      setPayload(refreshed);
    }
  };

  const simulatorTargetUrl = (() => {
    if (c.simulatorApplication.targetRoute) {
      if (c.simulatorApplication.targetRoute.startsWith('/terminal')) {
        return simulatorHref(c.simulatorApplication.targetRoute);
      }
      return c.simulatorApplication.targetRoute;
    }
    const ex = c.simulatorApplication.guidedExerciseId || lesson.simulatorExerciseId;
    return simulatorHref(
      `/terminal?symbol=${c.simulatorApplication.symbol}&tf=${c.simulatorApplication.timeframe}${
        ex ? `&exercise=${ex}` : ''
      }`,
    );
  })();

  const sidebarContent = (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Plan de la leçon
        </div>
        <nav className="space-y-0.5">
          {tocSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={() => setTocOpenMobile(false)}
              className="block px-2.5 py-1.5 rounded-lg text-xs text-secondary hover:text-primary hover:bg-[var(--bg-elevated)] transition"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Chapitres du module {module.moduleNumber}
        </div>
        {chapterGroups.map((ch) => (
          <div key={ch.number} className="space-y-1">
            <div className="text-[11px] font-semibold text-primary">
              Ch. {ch.number} · {ch.title}
            </div>
            <div className="space-y-0.5 pl-2 border-l border-[var(--border-subtle)]">
              {ch.items.map((ml) => {
                const active = ml.slug === lesson.slug;
                return (
                  <Link
                    key={ml.id}
                    to={`/academy/lesson/${ml.slug}`}
                    onClick={() => setTocOpenMobile(false)}
                    className={`block px-2 py-1 rounded text-[11px] transition leading-snug ${
                      active
                        ? 'bg-blue-500/15 text-blue-400 font-semibold'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {ml.lessonNumber}. {ml.title}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      ref={articleRef}
      className={`mx-auto pb-16 ${isFullscreen ? 'bg-[var(--bg-app)] p-6 overflow-y-auto h-screen' : ''} ${focusMode ? 'max-w-3xl' : 'max-w-7xl'}`}
    >
      {/* Top sticky reading progress bar */}
      <div className="sticky top-0 z-20 -mx-2 px-2 py-2.5 bg-[var(--bg-app)]/95 backdrop-blur border-b border-[var(--border-subtle)] mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/academy/module/${module.slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Module {module.moduleNumber}
            </Link>
            <span className="text-xs text-muted hidden sm:inline truncate">
              {c.chapterTitle || lesson.chapterTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!focusMode && (
              <button
                onClick={() => setTocOpenMobile(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg panel text-xs text-secondary whitespace-nowrap"
              >
                <List className="w-3.5 h-3.5" /> Sommaire
              </button>
            )}

            <button
              onClick={() => setFocusMode((v) => !v)}
              title="Mode lecture sans distraction"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap transition ${
                focusMode
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-400'
                  : 'panel text-secondary hover:text-primary'
              }`}
            >
              {focusMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{focusMode ? 'Vue complète' : 'Lecture zen'}</span>
            </button>

            <button
              onClick={() => void toggleFullscreen()}
              title="Plein écran"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg panel text-xs text-secondary hover:text-primary whitespace-nowrap"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            {user && (
              <button
                onClick={() => void saveProgress({ isFavorite: !progress?.isFavorite })}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap ${
                  progress?.isFavorite
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'panel text-secondary hover:text-primary'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${progress?.isFavorite ? 'fill-amber-400' : ''}`} />
                <span className="hidden sm:inline">{progress?.isFavorite ? 'Favori' : 'Sauvegarder'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <div className="flex-1 h-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${displayReadingPct}%` }} />
          </div>
          <span className="text-[11px] font-mono-num text-muted whitespace-nowrap">
            Lecture {displayReadingPct}%
          </span>
        </div>
      </div>

      {/* Mobile TOC Drawer */}
      {tocOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setTocOpenMobile(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-[var(--bg-panel)] border-r border-[var(--border-subtle)] p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold">Navigation du cours</span>
              <button onClick={() => setTocOpenMobile(false)} className="text-muted hover:text-primary">
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Highlight floating action bar when user selects text */}
      {selectedText && user && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 panel-elevated rounded-xl px-4 py-2.5 shadow-xl flex items-center gap-3 border border-blue-500/40">
          <Highlighter className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs text-secondary hidden sm:inline max-w-[200px] truncate">
            « {selectedText} »
          </span>
          <div className="flex items-center gap-1.5">
            <button onClick={() => void addHighlight('amber')} className="w-5 h-5 rounded-full bg-amber-400 hover:scale-110 transition" title="Surligner en ambre" />
            <button onClick={() => void addHighlight('emerald')} className="w-5 h-5 rounded-full bg-emerald-400 hover:scale-110 transition" title="Surligner en vert" />
            <button onClick={() => void addHighlight('blue')} className="w-5 h-5 rounded-full bg-blue-400 hover:scale-110 transition" title="Surligner en bleu" />
          </div>
          <button onClick={() => setSelectedText('')} className="text-muted hover:text-primary ml-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className={`grid gap-8 ${focusMode ? 'grid-cols-1' : 'lg:grid-cols-[260px_minmax(0,1fr)]'}`}>
        {/* Desktop Interactive Sidebar */}
        {!focusMode && (
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 space-y-6">
              {sidebarContent}
              <HighlightsPanel highlights={progress?.highlights ?? []} onRemove={(id) => void removeHighlight(id)} />
            </div>
          </aside>
        )}

        {/* Main Textbook Article */}
        <article
          onMouseUp={handleTextMouseUp}
          className="space-y-8 min-w-0 max-w-[78ch]"
        >
          {/* Section A — Présentation de la leçon */}
          <header id="sec-intro" className="pb-8 border-b border-[var(--border-subtle)] space-y-5 scroll-mt-24">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
              <span className="font-medium text-[var(--accent)]">
                Module {module.moduleNumber} · Chapitre {c.chapterNumber ?? lesson.chapterNumber ?? 1} · Leçon {lesson.lessonNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{c.difficultyLabel || module.trackLevelLabel || 'Formation complète'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">~{lesson.estimatedMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${mastery.colorClass}`}>{mastery.label}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-primary leading-[1.12] balance-text">
              {lesson.title}
            </h1>
            <p className="text-base text-secondary leading-relaxed max-w-[68ch]">{lesson.summary}</p>

            {(c.objectives?.length || c.prerequisites?.length) && (
              <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t border-[var(--border-subtle)] text-sm">
                {c.objectives && c.objectives.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-primary">Objectifs pédagogiques</div>
                    <ul className="space-y-1.5 text-xs text-secondary leading-relaxed">
                      {c.objectives.map((o, i) => (
                        <li key={i}>— {o}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {c.prerequisites && c.prerequisites.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-primary">Prérequis recommandés</div>
                    <ul className="space-y-1.5 text-xs text-secondary leading-relaxed">
                      {c.prerequisites.map((p, i) => (
                        <li key={i}>— {p}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </header>

          {/* Section B — Introduction approfondie */}
          {c.introduction && c.introduction.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-primary">B. Introduction approfondie</h2>
              <div className="space-y-3 text-sm sm:text-[15px] text-secondary leading-[1.75]">
                {c.introduction.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {/* Section C — Définition & explication fondamentale */}
          <section id="sec-def" className="panel rounded-xl p-6 space-y-4 scroll-mt-24">
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">
              C. Définition et explication fondamentale
            </h2>
            <p className="text-sm sm:text-[15px] text-primary leading-[1.75] font-medium">
              {c.definition}
            </p>
            {c.fundamentalExplanation && (
              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-subtle)] text-xs leading-relaxed">
                <div>
                  <div className="font-semibold text-primary mb-1">Ce que signifie la notion</div>
                  <p className="text-secondary">{c.fundamentalExplanation.whatIsIt}</p>
                </div>
                <div>
                  <div className="font-semibold text-primary mb-1">Pourquoi elle existe</div>
                  <p className="text-secondary">{c.fundamentalExplanation.whyItExists}</p>
                </div>
                <div>
                  <div className="font-semibold text-primary mb-1">Comment elle fonctionne</div>
                  <p className="text-secondary">{c.fundamentalExplanation.howItWorks}</p>
                </div>
                <div>
                  <div className="font-semibold text-primary mb-1">Situations d’intervention</div>
                  <p className="text-secondary">{c.fundamentalExplanation.whenItApplies}</p>
                </div>
                <div className="sm:col-span-2">
                  <div className="font-semibold text-primary mb-1">Rôle dans les marchés financiers</div>
                  <p className="text-secondary">{c.fundamentalExplanation.marketRole}</p>
                </div>
              </div>
            )}
          </section>

          {/* Section D — Fonctionnement détaillé */}
          <section id="sec-deep" className="space-y-4 scroll-mt-24">
            <h2 className="text-lg font-bold text-primary">D. Explication détaillée du fonctionnement</h2>
            <div className="space-y-3 text-sm sm:text-[15px] text-secondary leading-[1.75]">
              {c.deepDive.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {c.detailedMechanism && c.detailedMechanism.length > 0 && (
              <div className="space-y-3 pt-2">
                {c.detailedMechanism.map((m) => (
                  <div key={m.step} className="panel-elevated rounded-xl p-4 space-y-1.5">
                    <div className="text-sm font-semibold text-primary">
                      <span className="font-mono-num text-blue-400 mr-2">Étape {m.step}</span>
                      {m.title}
                    </div>
                    <p className="text-xs sm:text-sm text-secondary leading-relaxed">{m.explanation}</p>
                    {(m.actors || m.consequence) && (
                      <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-[11px] text-muted">
                        {m.actors && <span>Acteurs : <strong className="text-secondary">{m.actors}</strong></span>}
                        {m.consequence && <span>Conséquence : <strong className="text-secondary">{m.consequence}</strong></span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section E — Illustrations pédagogiques & tableaux */}
          <section id="sec-illus" className="space-y-4 scroll-mt-24">
            <h2 className="text-lg font-bold text-primary">E. Illustrations pédagogiques et tableaux</h2>
            <LessonIllustrationChart illustration={lesson.illustration} />
            {c.additionalIllustrations?.map((ill, idx) => (
              <LessonIllustrationChart key={idx} illustration={ill} />
            ))}
            {c.tables?.map((tbl, idx) => (
              <TableCard key={idx} table={tbl} />
            ))}
          </section>

          {/* Section F — Exemples concrets */}
          <section id="sec-ex" className="space-y-4 scroll-mt-24">
            <h2 className="text-lg font-bold text-primary">F. Exemples concrets</h2>
            <div className="panel rounded-xl p-6 space-y-3 border-emerald-500/25">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-primary">{c.concreteExample.title}</h3>
                {c.concreteExample.isFictional && (
                  <span className="text-[11px] text-amber-400">Exemple chiffré fictif à but pédagogique</span>
                )}
              </div>
              <p className="text-sm text-secondary leading-relaxed">{c.concreteExample.scenario}</p>
              <ul className="space-y-1.5 text-xs font-mono-num bg-[var(--bg-app)] p-4 rounded-xl border border-[var(--border-subtle)] text-secondary">
                {c.concreteExample.calculations.map((line, i) => (
                  <li key={i} className="leading-relaxed">• {line}</li>
                ))}
              </ul>
              <p className="text-xs sm:text-sm font-medium text-emerald-400 leading-relaxed">
                {c.concreteExample.outcome}
              </p>
            </div>

            {c.examples?.map((ex, idx) => (
              <div key={idx} className="panel-elevated rounded-xl p-5 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-primary">{ex.title}</h3>
                  {ex.isFictional && <span className="text-[11px] text-amber-400">Données fictives</span>}
                </div>
                <p className="text-xs sm:text-sm text-secondary leading-relaxed">{ex.context}</p>
                <ol className="space-y-1 text-xs text-secondary list-decimal list-inside">
                  {ex.steps.map((s, si) => (
                    <li key={si} className="leading-relaxed">{s}</li>
                  ))}
                </ol>
                {ex.calculations && ex.calculations.length > 0 && (
                  <div className="rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3 text-xs font-mono-num text-secondary space-y-0.5">
                    {ex.calculations.map((line, ci) => <div key={ci}>{line}</div>)}
                  </div>
                )}
                <p className="text-xs font-medium text-emerald-400">{ex.conclusion}</p>
              </div>
            ))}
          </section>

          {/* Section G — Démonstration étape par étape */}
          {c.stepByStepDemo && c.stepByStepDemo.length > 0 && (
            <section id="sec-demo" className="space-y-3 scroll-mt-24">
              <h2 className="text-lg font-bold text-primary">G. Démonstration étape par étape</h2>
              <div className="space-y-2.5">
                {c.stepByStepDemo.map((st) => (
                  <div key={st.step} className="panel rounded-xl p-4 flex gap-4">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-400 font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
                      {st.step}
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-semibold text-primary">{st.title}</div>
                      <p className="text-secondary leading-relaxed">{st.detail}</p>
                      <p className="text-emerald-400 text-xs font-medium">Décision : {st.decision}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section H — Calculs et formules */}
          {c.formulas && c.formulas.length > 0 && (
            <section id="sec-calc" className="space-y-4 scroll-mt-24">
              <h2 className="text-lg font-bold text-primary">H. Calculs et formules mathématiques</h2>
              {c.formulas.map((f, idx) => (
                <FormulaCard key={idx} formula={f} />
              ))}
            </section>
          )}

          {/* Section I — Erreurs fréquentes */}
          <section id="sec-mistakes" className="space-y-4 scroll-mt-24">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              I. Erreurs fréquentes à éviter
            </h2>
            {c.commonMistakesDetailed && c.commonMistakesDetailed.length > 0 ? (
              <div className="space-y-3">
                {c.commonMistakesDetailed.map((err, i) => (
                  <div key={i} className="panel rounded-xl p-4 space-y-2 border-red-500/20 text-xs">
                    <div className="text-sm font-semibold text-red-400">{err.mistake}</div>
                    <div className="grid sm:grid-cols-3 gap-3 text-secondary leading-relaxed">
                      <div>
                        <span className="font-semibold text-primary block mb-0.5">Pourquoi elle arrive</span>
                        {err.why}
                      </div>
                      <div>
                        <span className="font-semibold text-primary block mb-0.5">Conséquence</span>
                        {err.consequence}
                      </div>
                      <div>
                        <span className="font-semibold text-emerald-400 block mb-0.5">Comment l’éviter</span>
                        {err.solution}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="panel rounded-xl p-5 border-red-500/20">
                <ul className="space-y-2 text-sm text-secondary">
                  {c.commonMistakes.map((err, i) => (
                    <li key={i} className="leading-relaxed">• {err}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Section J — Applications pratiques & simulateur */}
          <section id="sec-practice" className="panel rounded-xl p-6 space-y-4 border-emerald-500/30 scroll-mt-24">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> J. Applications pratiques & Simulateur
            </h2>
            <p className="text-sm text-secondary leading-relaxed">{c.practicalSituation}</p>
            {c.practicalApplications && c.practicalApplications.length > 0 && (
              <ul className="space-y-1 text-xs sm:text-sm text-secondary">
                {c.practicalApplications.map((app, i) => (
                  <li key={i}>• {app}</li>
                ))}
              </ul>
            )}
            <div className="panel-elevated rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-primary">
                Mise en pratique : {c.simulatorApplication.objective}
              </div>
              <ul className="space-y-1 text-xs text-secondary">
                {c.simulatorApplication.checklist.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
              <a
                href={simulatorTargetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
              >
                <CandlestickChart className="w-4 h-4" />
                <span>
                  {c.simulatorApplication.buttonLabel || `Ouvrir le simulateur sur ${c.simulatorApplication.symbol}`}
                </span>
              </a>
            </div>
          </section>

          {/* Section K — Étude de cas complète */}
          {c.caseStudy && (
            <section id="sec-case" className="space-y-3 scroll-mt-24">
              <h2 className="text-lg font-bold text-primary">K. Étude de cas complète</h2>
              <CaseStudyCard caseStudy={c.caseStudy} />
            </section>
          )}

          {/* Section L — Résumé */}
          <section id="sec-summary" className="panel rounded-xl p-6 space-y-3 scroll-mt-24">
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400">L. Résumé — Ce qu’il faut retenir</h2>
            <ul className="space-y-2 text-sm text-secondary">
              {c.summary.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Section M — Évaluation complète */}
          <section id="sec-eval" className="space-y-6 scroll-mt-24">
            <h2 className="text-lg font-bold text-primary">M. Évaluation et validation des acquis</h2>

            {!user && (
              <div className="panel-elevated rounded-xl p-4 text-xs text-amber-300">
                Connectez-vous pour enregistrer vos résultats d’exercices, votre historique de QCM, vos surlignages et vos notes.
              </div>
            )}

            {/* Open comprehension questions */}
            {c.comprehensionQuestions && c.comprehensionQuestions.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-primary">Questions de compréhension</h3>
                <OpenQuestionsCard
                  questions={c.comprehensionQuestions}
                  answers={openAnswers}
                  onChangeAnswer={(qId, val) => setOpenAnswers((prev) => ({ ...prev, [qId]: val }))}
                />
              </div>
            )}

            {/* Interactive calculation / scenario exercises */}
            {c.exercises.length > 0 && (
              <div className="panel rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                  Exercices pratiques ({Object.values(progress?.exercisesPassed ?? {}).filter(Boolean).length}/{c.exercises.length} réussis)
                </h3>
                {c.exercises.map((ex) => {
                  const alreadyPassed = Boolean(progress?.exercisesPassed?.[ex.id]);
                  return (
                    <div key={ex.id} className="p-4 rounded-xl bg-[var(--bg-elevated)] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-sm text-primary">{ex.title}</div>
                        {alreadyPassed && (
                          <span className="text-[11px] font-semibold text-emerald-400">Validé</span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-secondary leading-relaxed">{ex.prompt}</p>

                      {ex.type === 'calculation' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            step="any"
                            value={exerciseInputs[ex.id] ?? ''}
                            onChange={(e) => setExerciseInputs((p) => ({ ...p, [ex.id]: e.target.value }))}
                            placeholder={`Réponse (${ex.unit || 'valeur'})`}
                            className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-sm font-mono-num w-48"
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
                                  msg: ok
                                    ? `Exact ! ${ex.explanation}`
                                    : `Résultat attendu autour de ${target} ${ex.unit || ''}. ${ex.explanation}`,
                                },
                              }));
                              if (user && ok) {
                                void saveProgress({ exercisesPassed: { [ex.id]: true } });
                              }
                            }}
                            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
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
                              onClick={() => {
                                setExerciseFeedback((p) => ({
                                  ...p,
                                  [ex.id]: { ok: opt.isCorrect, msg: opt.explanation },
                                }));
                                if (user && opt.isCorrect) {
                                  void saveProgress({ exercisesPassed: { [ex.id]: true } });
                                }
                              }}
                              className="w-full text-left p-2.5 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-blue-500/50 text-xs text-primary"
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
                  );
                })}
              </div>
            )}

            {/* Lesson QCM */}
            {c.quiz.length > 0 && (
              <div className="panel rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400">
                    QCM de validation de la leçon
                  </h3>
                  {progress?.quizScore !== null && progress?.quizScore !== undefined && (
                    <span className={`text-xs font-mono-num font-semibold ${progress.quizScore >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                      Meilleur score : {progress.quizScore}% ({progress.quizAttempts} essai{progress.quizAttempts > 1 ? 's' : ''})
                    </span>
                  )}
                </div>

                {c.quiz.map((q, qIdx) => (
                  <div key={q.id} className="space-y-2">
                    <div className="text-sm font-semibold text-primary">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, idx) => (
                        <label
                          key={idx}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                            quizChoices[q.id] === idx
                              ? 'border-blue-500 bg-blue-500/10 text-primary'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-secondary'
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
                        className={`p-3 rounded-lg text-xs border leading-relaxed ${
                          quizChoices[q.id] === q.correctIndex
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/15 border-red-500/30 text-red-300'
                        }`}
                      >
                        {quizChoices[q.id] === q.correctIndex
                          ? 'Bonne réponse ! '
                          : `Incorrect. Réponse attendue : « ${q.options[q.correctIndex]} ». `}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => void submitLessonQuiz()}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                  >
                    Valider mes réponses
                  </button>
                  {quizSubmitted && (
                    <span className="text-xs font-mono-num text-secondary">
                      Score de cet essai :{' '}
                      <strong className="text-primary">
                        {Math.round((c.quiz.filter((q) => quizChoices[q.id] === q.correctIndex).length / c.quiz.length) * 100)}%
                      </strong>
                    </span>
                  )}
                </div>

                {quizHistory && quizHistory.length > 0 && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] text-xs space-y-1">
                    <div className="text-muted font-medium">Historique des tentatives :</div>
                    <div className="flex flex-wrap gap-3 font-mono-num">
                      {quizHistory.slice(0, 5).map((h) => (
                        <span key={h.id} className={h.passed ? 'text-emerald-400' : 'text-red-400'}>
                          {h.score}% ({new Date(h.createdAt).toLocaleDateString('fr-FR')})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Personal Notes */}
          {user && (
            <section className="panel rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-1.5 text-primary">
                  <BookOpen className="w-4 h-4 text-blue-400" /> Mes notes personnelles
                </h2>
                {notesSavedMsg && <span className="text-xs text-emerald-400">{notesSavedMsg}</span>}
              </div>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notez vos règles, définitions personnelles ou questions à revoir…"
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-primary outline-none focus:border-blue-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => void handleSaveNotes()}
                  className="px-4 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500 text-xs font-medium text-primary"
                >
                  Enregistrer mes notes & réponses
                </button>
                <button
                  onClick={() => void saveProgress({ completed: true, readingPct: 100 })}
                  disabled={progress?.completed}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                    progress?.completed
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{progress?.completed ? 'Lecture terminée' : 'Marquer la lecture terminée'}</span>
                </button>
              </div>
            </section>
          )}

          {/* Sources */}
          {c.sources && c.sources.length > 0 && (
            <footer className="text-[11px] text-muted border-t border-[var(--border-subtle)] pt-4 space-y-1">
              <div className="font-semibold text-secondary">Sources & références pédagogiques</div>
              <ul className="space-y-0.5">
                {c.sources.map((src, i) => (
                  <li key={i}>• {src}</li>
                ))}
              </ul>
            </footer>
          )}

          {/* Prev / Next Navigation */}
          <nav className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {navigation.prev ? (
              <Link
                to={`/academy/lesson/${navigation.prev.slug}`}
                className="px-4 py-2.5 rounded-xl panel hover:border-blue-500 text-xs font-semibold inline-flex items-center gap-2 text-primary"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[220px]">{navigation.prev.title}</span>
              </Link>
            ) : (
              <div />
            )}

            {navigation.next ? (
              <Link
                to={`/academy/lesson/${navigation.next.slug}`}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <span className="truncate max-w-[220px]">{navigation.next.title}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            ) : (
              <Link
                to={`/academy/module/${module.slug}`}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 shrink-0" />
                <span>Passer l’examen du module</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
