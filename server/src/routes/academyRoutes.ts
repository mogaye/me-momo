import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb } from '../db/database.js';
import { optionalAuth, requireAuth, createNotification, type AuthenticatedRequest } from '../middleware/auth.js';
import { evaluateUserChallenges } from '../simulation/challengesService.js';
import { marketManager } from '../market/marketManager.js';
import type {
  AcademyModuleMeta,
  AcademyTrackLevel,
  LessonContent,
  LessonHighlight,
  LessonMasteryStatus,
  Timeframe,
} from '@meridian/shared';

export const academyRouter = Router();

const TRACK_LEVELS: Array<{ key: AcademyTrackLevel; label: string; order: number }> = [
  { key: 'debutant_absolu', label: 'Débutant absolu', order: 1 },
  { key: 'debutant_confirme', label: 'Débutant confirmé', order: 2 },
  { key: 'intermediaire', label: 'Intermédiaire', order: 3 },
  { key: 'intermediaire_avance', label: 'Intermédiaire avancé', order: 4 },
  { key: 'avance', label: 'Avancé', order: 5 },
  { key: 'expert', label: 'Expert', order: 6 },
];

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function computeMasteryStatus(params: {
  readingPct: number;
  quizScore: number | null;
  quizAttempts: number;
  exercisesCount: number;
  exercisesPassed: Record<string, boolean>;
  hasQuiz: boolean;
  completed: boolean;
}): LessonMasteryStatus {
  const passedCount = Object.values(params.exercisesPassed).filter(Boolean).length;
  const started =
    params.readingPct > 0 ||
    params.quizAttempts > 0 ||
    passedCount > 0 ||
    params.completed;

  if (!started) return 'non_commence';
  if (params.quizAttempts > 0 && params.quizScore !== null && params.quizScore < 70) {
    return 'a_revoir';
  }
  const quizOk = !params.hasQuiz || (params.quizScore !== null && params.quizScore >= 70);
  const exercisesOk = params.exercisesCount === 0 || passedCount >= params.exercisesCount;
  if ((params.readingPct >= 80 || params.completed) && quizOk && exercisesOk) {
    return 'maitrise';
  }
  if (params.readingPct >= 60 || (params.quizScore !== null && params.quizScore >= 70) || passedCount > 0) {
    return 'en_bonne_voie';
  }
  return 'en_cours';
}

function formatProgressRow(
  p: Record<string, unknown>,
  lessonContent?: LessonContent,
) {
  const readingPct = Number(p.reading_pct ?? 0);
  const quizScore = p.quiz_score !== null && p.quiz_score !== undefined ? Number(p.quiz_score) : null;
  const quizAttempts = Number(p.quiz_attempts ?? 0);
  const highlights = safeJsonParse<LessonHighlight[]>(p.highlights_json, []);
  const exercisesPassed = safeJsonParse<Record<string, boolean>>(p.exercises_passed_json, {});
  const openAnswers = safeJsonParse<Record<string, string>>(p.open_answers_json, {});
  const completed = Boolean(p.completed);
  const masteryStatus = computeMasteryStatus({
    readingPct,
    quizScore,
    quizAttempts,
    exercisesCount: lessonContent?.exercises?.length ?? 0,
    exercisesPassed,
    hasQuiz: Boolean(lessonContent?.quiz && lessonContent.quiz.length > 0),
    completed,
  });

  return {
    lessonId: String(p.lesson_id),
    completed,
    completedAt: p.completed_at ? String(p.completed_at) : null,
    isFavorite: Boolean(p.is_favorite),
    notes: String(p.notes || ''),
    timeSpentSeconds: Number(p.time_spent_seconds || 0),
    readingPct,
    quizScore,
    quizAttempts,
    highlights,
    exercisesPassed,
    openAnswers,
    masteryStatus,
    updatedAt: String(p.updated_at),
  };
}

academyRouter.get('/search', optionalAuth, (req: AuthenticatedRequest, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (q.length < 2) {
    res.json({ modules: [], lessons: [] });
    return;
  }

  const db = getDb();
  const mods = db
    .prepare('SELECT id, module_number, slug, title, subtitle, description, level, meta_json FROM modules WHERE published = 1 ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const lessons = db
    .prepare(`
      SELECT l.id, l.module_id, l.lesson_number, l.chapter_number, l.chapter_title, l.difficulty_level,
             l.slug, l.title, l.summary, l.estimated_minutes, l.content_json,
             m.module_number, m.slug as module_slug, m.title as module_title
      FROM lessons l
      JOIN modules m ON m.id = l.module_id
      WHERE l.published = 1 AND m.published = 1
      ORDER BY m.sort_order ASC, l.sort_order ASC
    `)
    .all() as Array<Record<string, unknown>>;

  const matchedModules = mods
    .filter((m) => {
      const hay = `${String(m.title)} ${String(m.subtitle)} ${String(m.description)}`.toLowerCase();
      return hay.includes(q);
    })
    .map((m) => {
      const meta = safeJsonParse<AcademyModuleMeta | undefined>(m.meta_json, undefined);
      return {
        id: String(m.id),
        moduleNumber: Number(m.module_number),
        slug: String(m.slug),
        title: String(m.title),
        subtitle: String(m.subtitle),
        trackLevel: meta?.trackLevel ?? 'debutant_absolu',
        trackLevelLabel: meta?.trackLevelLabel ?? String(m.level),
      };
    });

  const matchedLessons = lessons
    .filter((l) => {
      const content = safeJsonParse<LessonContent>(l.content_json, {
        definition: '',
        deepDive: [],
        concreteExample: { title: '', scenario: '', calculations: [], outcome: '' },
        commonMistakes: [],
        practicalSituation: '',
        exercises: [],
        quiz: [],
        summary: [],
        simulatorApplication: { symbol: 'BTCUSDT', timeframe: '1h', objective: '', checklist: [] },
      });
      const hay = `${String(l.title)} ${String(l.summary)} ${String(l.chapter_title)} ${content.definition || ''}`.toLowerCase();
      return hay.includes(q);
    })
    .slice(0, 24)
    .map((l) => ({
      id: String(l.id),
      moduleId: String(l.module_id),
      moduleNumber: Number(l.module_number),
      moduleSlug: String(l.module_slug),
      moduleTitle: String(l.module_title),
      chapterNumber: Number(l.chapter_number || 1),
      chapterTitle: String(l.chapter_title || ''),
      difficultyLevel: String(l.difficulty_level || 'debutant_absolu'),
      slug: String(l.slug),
      title: String(l.title),
      summary: String(l.summary),
      estimatedMinutes: Number(l.estimated_minutes),
    }));

  res.json({ modules: matchedModules, lessons: matchedLessons });
});

academyRouter.get('/competencies', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user?.id;

  const lessonRows = db
    .prepare(`
      SELECT l.id, l.module_id, l.slug, l.title, l.chapter_title, l.difficulty_level, l.content_json,
             m.module_number, m.title as module_title, m.meta_json
      FROM lessons l
      JOIN modules m ON m.id = l.module_id
      WHERE l.published = 1 AND m.published = 1
      ORDER BY m.sort_order ASC, l.sort_order ASC
    `)
    .all() as Array<Record<string, unknown>>;

  const progressMap = new Map<string, Record<string, unknown>>();
  let recentQuizAttempts: Array<Record<string, unknown>> = [];
  let recentExamAttempts: Array<Record<string, unknown>> = [];

  if (userId) {
    const pRows = db.prepare('SELECT * FROM progress WHERE user_id = ?').all(userId) as Array<Record<string, unknown>>;
    for (const p of pRows) progressMap.set(String(p.lesson_id), p);

    recentQuizAttempts = db
      .prepare(`
        SELECT qa.id, qa.lesson_id, qa.score, qa.passed, qa.created_at, l.slug as lesson_slug, l.title as lesson_title
        FROM lesson_quiz_attempts qa
        JOIN lessons l ON l.id = qa.lesson_id
        WHERE qa.user_id = ?
        ORDER BY qa.created_at DESC
        LIMIT 12
      `)
      .all(userId) as Array<Record<string, unknown>>;

    recentExamAttempts = db
      .prepare(`
        SELECT ea.id, ea.module_id, ea.score, ea.passed, ea.created_at, m.title as module_title, m.slug as module_slug
        FROM exam_attempts ea
        JOIN modules m ON m.id = ea.module_id
        WHERE ea.user_id = ?
        ORDER BY ea.created_at DESC
        LIMIT 10
      `)
      .all(userId) as Array<Record<string, unknown>>;
  }

  const levelBuckets = TRACK_LEVELS.map((lv) => ({
    ...lv,
    totalLessons: 0,
    startedLessons: 0,
    masteredLessons: 0,
    needsReviewLessons: 0,
    avgQuizScore: null as number | null,
    _quizScores: [] as number[],
  }));
  const bucketByKey = new Map(levelBuckets.map((b) => [b.key, b]));

  const mastered: Array<{ slug: string; title: string; moduleNumber: number; quizScore: number | null }> = [];
  const toReview: Array<{ slug: string; title: string; moduleNumber: number; reason: string; quizScore: number | null }> = [];
  const nextSuggested: Array<{ slug: string; title: string; moduleNumber: number; chapterTitle: string }> = [];

  for (const l of lessonRows) {
    const meta = safeJsonParse<AcademyModuleMeta | undefined>(l.meta_json, undefined);
    const trackKey = (String(l.difficulty_level || meta?.trackLevel || 'debutant_absolu')) as AcademyTrackLevel;
    const bucket = bucketByKey.get(trackKey) ?? levelBuckets[0];
    bucket.totalLessons += 1;

    const p = progressMap.get(String(l.id));
    if (!p) {
      if (nextSuggested.length < 4) {
        nextSuggested.push({
          slug: String(l.slug),
          title: String(l.title),
          moduleNumber: Number(l.module_number),
          chapterTitle: String(l.chapter_title || ''),
        });
      }
      continue;
    }

    const content = safeJsonParse<LessonContent>(l.content_json, {
      definition: '',
      deepDive: [],
      concreteExample: { title: '', scenario: '', calculations: [], outcome: '' },
      commonMistakes: [],
      practicalSituation: '',
      exercises: [],
      quiz: [],
      summary: [],
      simulatorApplication: { symbol: 'BTCUSDT', timeframe: '1h', objective: '', checklist: [] },
    });
    const formatted = formatProgressRow(p, content);
    if (formatted.masteryStatus !== 'non_commence') bucket.startedLessons += 1;
    if (formatted.quizScore !== null) bucket._quizScores.push(formatted.quizScore);

    if (formatted.masteryStatus === 'maitrise') {
      bucket.masteredLessons += 1;
      mastered.push({
        slug: String(l.slug),
        title: String(l.title),
        moduleNumber: Number(l.module_number),
        quizScore: formatted.quizScore,
      });
    } else if (formatted.masteryStatus === 'a_revoir') {
      bucket.needsReviewLessons += 1;
      toReview.push({
        slug: String(l.slug),
        title: String(l.title),
        moduleNumber: Number(l.module_number),
        reason: `Score QCM ${formatted.quizScore ?? 0} % (< 70 %)`,
        quizScore: formatted.quizScore,
      });
    } else if (formatted.masteryStatus === 'en_cours' || formatted.masteryStatus === 'en_bonne_voie') {
      const exCount = content.exercises?.length ?? 0;
      const exPassed = Object.values(formatted.exercisesPassed).filter(Boolean).length;
      if (exCount > exPassed && toReview.length < 8) {
        toReview.push({
          slug: String(l.slug),
          title: String(l.title),
          moduleNumber: Number(l.module_number),
          reason: `Exercices restants (${exPassed}/${exCount})`,
          quizScore: formatted.quizScore,
        });
      }
    }
  }

  const levels = levelBuckets.map(({ _quizScores, ...rest }) => ({
    ...rest,
    avgQuizScore: _quizScores.length > 0 ? Math.round(_quizScores.reduce((a, b) => a + b, 0) / _quizScores.length) : null,
  }));

  res.json({
    authenticated: Boolean(userId),
    levels,
    masteredCount: mastered.length,
    totalLessons: lessonRows.length,
    mastered: mastered.slice(0, 12),
    toReview: toReview.slice(0, 8),
    recommendedNext: nextSuggested,
    recentQuizAttempts: recentQuizAttempts.map((a) => ({
      id: String(a.id),
      lessonSlug: String(a.lesson_slug),
      lessonTitle: String(a.lesson_title),
      score: Number(a.score),
      passed: Boolean(a.passed),
      createdAt: String(a.created_at),
    })),
    recentExamAttempts: recentExamAttempts.map((e) => ({
      id: String(e.id),
      moduleSlug: String(e.module_slug),
      moduleTitle: String(e.module_title),
      score: Number(e.score),
      passed: Boolean(e.passed),
      createdAt: String(e.created_at),
    })),
  });
});

academyRouter.get('/modules', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM modules WHERE published = 1 ORDER BY sort_order ASC, module_number ASC')
    .all() as Array<Record<string, unknown>>;

  const userId = req.user?.id;
  const result = rows.map((m) => {
    const lessons = db
      .prepare('SELECT id, content_json FROM lessons WHERE module_id = ? AND published = 1')
      .all(String(m.id)) as Array<{ id: string; content_json: string }>;
    const meta = safeJsonParse<AcademyModuleMeta | undefined>(m.meta_json, undefined);

    let completedCount = 0;
    let masteredCount = 0;
    let examPassed = false;
    let bestExamScore: number | null = null;

    if (userId) {
      const pRows = db
        .prepare(`
          SELECT p.* FROM progress p
          JOIN lessons l ON l.id = p.lesson_id
          WHERE p.user_id = ? AND l.module_id = ? AND l.published = 1
        `)
        .all(userId, String(m.id)) as Array<Record<string, unknown>>;
      const pMap = new Map(pRows.map((p) => [String(p.lesson_id), p]));

      for (const l of lessons) {
        const p = pMap.get(l.id);
        if (!p) continue;
        if (p.completed) completedCount += 1;
        const content = safeJsonParse<LessonContent>(l.content_json, {
          definition: '',
          deepDive: [],
          concreteExample: { title: '', scenario: '', calculations: [], outcome: '' },
          commonMistakes: [],
          practicalSituation: '',
          exercises: [],
          quiz: [],
          summary: [],
          simulatorApplication: { symbol: 'BTCUSDT', timeframe: '1h', objective: '', checklist: [] },
        });
        const formatted = formatProgressRow(p, content);
        if (formatted.masteryStatus === 'maitrise') masteredCount += 1;
      }

      const exRow = db
        .prepare('SELECT MAX(score) as best, MAX(passed) as passed FROM exam_attempts WHERE user_id = ? AND module_id = ?')
        .get(userId, String(m.id)) as { best: number | null; passed: number | null } | undefined;
      if (exRow && exRow.best !== null && exRow.best !== undefined) {
        bestExamScore = Number(exRow.best);
        examPassed = Boolean(exRow.passed);
      }
    }

    return {
      id: String(m.id),
      courseId: String(m.course_id),
      moduleNumber: Number(m.module_number),
      slug: String(m.slug),
      title: String(m.title),
      subtitle: String(m.subtitle),
      description: String(m.description),
      level: m.level,
      estimatedMinutes: Number(m.estimated_minutes),
      sortOrder: Number(m.sort_order),
      published: Boolean(m.published),
      meta,
      chaptersCount: meta?.chapters?.length ?? 1,
      lessonsCount: lessons.length,
      completedLessonsCount: completedCount,
      masteredLessonsCount: masteredCount,
      examPassed,
      bestExamScore,
    };
  });

  res.json(result);
});

academyRouter.get('/modules/:slug', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const mod = db.prepare('SELECT * FROM modules WHERE slug = ? AND published = 1').get(String(req.params.slug)) as
    | Record<string, unknown>
    | undefined;
  if (!mod) {
    res.status(404).json({ error: 'Module introuvable.' });
    return;
  }
  const meta = safeJsonParse<AcademyModuleMeta | undefined>(mod.meta_json, undefined);
  const lessons = db
    .prepare('SELECT * FROM lessons WHERE module_id = ? AND published = 1 ORDER BY sort_order ASC, lesson_number ASC')
    .all(String(mod.id)) as Array<Record<string, unknown>>;

  const progressMap = new Map<string, Record<string, unknown>>();
  if (req.user) {
    const pRows = db.prepare('SELECT * FROM progress WHERE user_id = ?').all(req.user.id) as Array<Record<string, unknown>>;
    for (const p of pRows) progressMap.set(String(p.lesson_id), p);
  }

  const exam = db.prepare('SELECT id, title, pass_score FROM quizzes WHERE module_id = ? AND is_module_exam = 1').get(String(mod.id)) as
    | { id: string; title: string; pass_score: number }
    | undefined;

  res.json({
    module: {
      id: String(mod.id),
      moduleNumber: Number(mod.module_number),
      slug: String(mod.slug),
      title: String(mod.title),
      subtitle: String(mod.subtitle),
      description: String(mod.description),
      level: mod.level,
      estimatedMinutes: Number(mod.estimated_minutes),
      meta,
    },
    lessons: lessons.map((l) => {
      const p = progressMap.get(String(l.id));
      const content = safeJsonParse<LessonContent>(l.content_json, {
        definition: '',
        deepDive: [],
        concreteExample: { title: '', scenario: '', calculations: [], outcome: '' },
        commonMistakes: [],
        practicalSituation: '',
        exercises: [],
        quiz: [],
        summary: [],
        simulatorApplication: { symbol: 'BTCUSDT', timeframe: '1h', objective: '', checklist: [] },
      });
      const formatted = p ? formatProgressRow(p, content) : null;
      return {
        id: String(l.id),
        moduleId: String(l.module_id),
        lessonNumber: Number(l.lesson_number),
        chapterNumber: Number(l.chapter_number || content.chapterNumber || 1),
        chapterTitle: String(l.chapter_title || content.chapterTitle || ''),
        difficultyLevel: String(l.difficulty_level || meta?.trackLevel || 'debutant_absolu'),
        slug: String(l.slug),
        title: String(l.title),
        summary: String(l.summary),
        estimatedMinutes: Number(l.estimated_minutes),
        simulatorExerciseId: l.simulator_exercise_id ? String(l.simulator_exercise_id) : null,
        exercisesCount: content.exercises?.length ?? 0,
        quizCount: content.quiz?.length ?? 0,
        completed: formatted?.completed ?? false,
        readingPct: formatted?.readingPct ?? 0,
        isFavorite: formatted?.isFavorite ?? false,
        quizScore: formatted?.quizScore ?? null,
        exercisesPassedCount: formatted ? Object.values(formatted.exercisesPassed).filter(Boolean).length : 0,
        masteryStatus: formatted?.masteryStatus ?? 'non_commence',
      };
    }),
    exam: exam
      ? { id: exam.id, title: exam.title, passScore: exam.pass_score }
      : null,
  });
});

academyRouter.get('/lessons/:slug', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const l = db.prepare('SELECT * FROM lessons WHERE slug = ? AND published = 1').get(String(req.params.slug)) as
    | Record<string, unknown>
    | undefined;
  if (!l) {
    res.status(404).json({ error: 'Leçon introuvable.' });
    return;
  }

  const mod = db
    .prepare('SELECT id, module_number, slug, title, meta_json FROM modules WHERE id = ?')
    .get(String(l.module_id)) as Record<string, unknown>;
  const meta = safeJsonParse<AcademyModuleMeta | undefined>(mod.meta_json, undefined);
  const moduleLessons = db
    .prepare('SELECT id, slug, title, lesson_number, chapter_number, chapter_title FROM lessons WHERE module_id = ? AND published = 1 ORDER BY sort_order ASC, lesson_number ASC')
    .all(String(l.module_id)) as Array<{
      id: string;
      slug: string;
      title: string;
      lesson_number: number;
      chapter_number: number;
      chapter_title: string;
    }>;

  const idx = moduleLessons.findIndex((x) => x.id === String(l.id));
  const prevLesson = idx > 0 ? moduleLessons[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < moduleLessons.length - 1 ? moduleLessons[idx + 1] : null;
  const content = safeJsonParse<LessonContent>(l.content_json, {
    definition: '',
    deepDive: [],
    concreteExample: { title: '', scenario: '', calculations: [], outcome: '' },
    commonMistakes: [],
    practicalSituation: '',
    exercises: [],
    quiz: [],
    summary: [],
    simulatorApplication: { symbol: 'BTCUSDT', timeframe: '1h', objective: '', checklist: [] },
  });

  let progress = null;
  let quizHistory: Array<Record<string, unknown>> = [];
  if (req.user) {
    const p = db
      .prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?')
      .get(req.user.id, String(l.id)) as Record<string, unknown> | undefined;
    if (p) {
      progress = formatProgressRow(p, content);
    }
    quizHistory = db
      .prepare('SELECT id, score, passed, created_at FROM lesson_quiz_attempts WHERE user_id = ? AND lesson_id = ? ORDER BY created_at DESC LIMIT 8')
      .all(req.user.id, String(l.id)) as Array<Record<string, unknown>>;
  }

  res.json({
    lesson: {
      id: String(l.id),
      moduleId: String(l.module_id),
      lessonNumber: Number(l.lesson_number),
      chapterNumber: Number(l.chapter_number || content.chapterNumber || 1),
      chapterTitle: String(l.chapter_title || content.chapterTitle || ''),
      difficultyLevel: String(l.difficulty_level || meta?.trackLevel || 'debutant_absolu'),
      slug: String(l.slug),
      title: String(l.title),
      summary: String(l.summary),
      content,
      illustration: safeJsonParse(l.illustration_json, { type: 'candlestick_pattern', title: '', caption: '', candles: [] }),
      videoUrl: l.video_url ? String(l.video_url) : null,
      simulatorExerciseId: l.simulator_exercise_id ? String(l.simulator_exercise_id) : null,
      estimatedMinutes: Number(l.estimated_minutes),
      sortOrder: Number(l.sort_order),
      published: Boolean(l.published),
    },
    module: {
      id: String(mod.id),
      moduleNumber: Number(mod.module_number),
      slug: String(mod.slug),
      title: String(mod.title),
      trackLevelLabel: meta?.trackLevelLabel ?? '',
    },
    moduleLessons: moduleLessons.map((ml) => ({
      id: ml.id,
      slug: ml.slug,
      title: ml.title,
      lessonNumber: ml.lesson_number,
      chapterNumber: ml.chapter_number,
      chapterTitle: ml.chapter_title,
    })),
    navigation: {
      prev: prevLesson,
      next: nextLesson,
      totalInModule: moduleLessons.length,
      currentIndex: idx + 1,
    },
    progress,
    quizHistory: quizHistory.map((h) => ({
      id: String(h.id),
      score: Number(h.score),
      passed: Boolean(h.passed),
      createdAt: String(h.created_at),
    })),
  });
});

academyRouter.put('/lessons/:id/progress', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const lessonId = String(req.params.id);
  const userId = req.user!.id;
  const now = new Date().toISOString();
  const body = req.body as {
    completed?: boolean;
    isFavorite?: boolean;
    notes?: string;
    addSeconds?: number;
    readingPct?: number;
    quizScore?: number;
    quizAnswers?: Record<string, number>;
    highlights?: LessonHighlight[];
    exercisesPassed?: Record<string, boolean>;
    openAnswers?: Record<string, string>;
  };

  const lessonRow = db.prepare('SELECT content_json FROM lessons WHERE id = ?').get(lessonId) as
    | { content_json: string }
    | undefined;
  const lessonContent = lessonRow
    ? safeJsonParse<LessonContent>(lessonRow.content_json, undefined as unknown as LessonContent)
    : undefined;

  const existing = db
    .prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId) as Record<string, unknown> | undefined;

  const nextReadingPct = Math.min(
    100,
    Math.max(
      Number(existing?.reading_pct ?? 0),
      Math.max(0, Math.round(Number(body.readingPct ?? 0))),
    ),
  );

  if (!existing) {
    const completed = Boolean(body.completed);
    const highlightsJson = JSON.stringify(Array.isArray(body.highlights) ? body.highlights : []);
    const exercisesJson = JSON.stringify(body.exercisesPassed ?? {});
    const openAnswersJson = JSON.stringify(body.openAnswers ?? {});

    db.prepare(`
      INSERT INTO progress (
        id, user_id, lesson_id, completed, completed_at, is_favorite, notes,
        time_spent_seconds, reading_pct, quiz_score, quiz_attempts,
        last_answers_json, highlights_json, exercises_passed_json, open_answers_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      userId,
      lessonId,
      completed ? 1 : 0,
      completed ? now : null,
      body.isFavorite ? 1 : 0,
      body.notes ?? '',
      Math.max(0, body.addSeconds ?? 0),
      nextReadingPct,
      body.quizScore ?? null,
      body.quizScore !== undefined ? 1 : 0,
      body.quizAnswers ? JSON.stringify(body.quizAnswers) : null,
      highlightsJson,
      exercisesJson,
      openAnswersJson,
      now,
    );
  } else {
    const completed = body.completed !== undefined ? Boolean(body.completed) || Boolean(existing.completed) : Boolean(existing.completed);
    const completedAt = existing.completed_at ? String(existing.completed_at) : completed ? now : null;
    const isFav = body.isFavorite !== undefined ? Boolean(body.isFavorite) : Boolean(existing.is_favorite);
    const notes = body.notes !== undefined ? String(body.notes) : String(existing.notes || '');
    const timeSpent = Number(existing.time_spent_seconds || 0) + Math.max(0, body.addSeconds ?? 0);
    const quizScore =
      body.quizScore !== undefined
        ? Math.max(Number(existing.quiz_score ?? 0), body.quizScore)
        : existing.quiz_score !== null
          ? Number(existing.quiz_score)
          : null;
    const attempts = Number(existing.quiz_attempts || 0) + (body.quizScore !== undefined ? 1 : 0);

    const prevEx = safeJsonParse<Record<string, boolean>>(existing.exercises_passed_json, {});
    const mergedEx = body.exercisesPassed ? { ...prevEx, ...body.exercisesPassed } : prevEx;
    const prevOpen = safeJsonParse<Record<string, string>>(existing.open_answers_json, {});
    const mergedOpen = body.openAnswers ? { ...prevOpen, ...body.openAnswers } : prevOpen;
    const highlightsJson = body.highlights !== undefined
      ? JSON.stringify(Array.isArray(body.highlights) ? body.highlights : [])
      : String(existing.highlights_json || '[]');
    const lastAnswersJson = body.quizAnswers
      ? JSON.stringify(body.quizAnswers)
      : existing.last_answers_json ? String(existing.last_answers_json) : null;

    db.prepare(`
      UPDATE progress
      SET completed = ?, completed_at = ?, is_favorite = ?, notes = ?, time_spent_seconds = ?,
          reading_pct = ?, quiz_score = ?, quiz_attempts = ?, last_answers_json = ?,
          highlights_json = ?, exercises_passed_json = ?, open_answers_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      completed ? 1 : 0,
      completedAt,
      isFav ? 1 : 0,
      notes,
      timeSpent,
      nextReadingPct,
      quizScore,
      attempts,
      lastAnswersJson,
      highlightsJson,
      JSON.stringify(mergedEx),
      JSON.stringify(mergedOpen),
      now,
      String(existing.id),
    );
  }

  // Record every lesson quiz attempt in history for competency analytics
  if (body.quizScore !== undefined) {
    const score = Math.max(0, Math.min(100, Math.round(Number(body.quizScore))));
    db.prepare(`
      INSERT INTO lesson_quiz_attempts (id, user_id, lesson_id, score, passed, answers_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      userId,
      lessonId,
      score,
      score >= 70 ? 1 : 0,
      JSON.stringify(body.quizAnswers ?? {}),
      now,
    );
  }

  evaluateUserChallenges(userId);
  const after = db.prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId) as Record<string, unknown>;
  res.json(formatProgressRow(after, lessonContent));
});

academyRouter.get('/modules/:id/exam', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const exam = db
    .prepare('SELECT * FROM quizzes WHERE module_id = ? AND is_module_exam = 1 AND published = 1')
    .get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!exam) {
    res.status(404).json({ error: 'Examen introuvable pour ce module.' });
    return;
  }
  const questions = db
    .prepare('SELECT * FROM questions WHERE quiz_id = ? ORDER BY sort_order ASC')
    .all(String(exam.id)) as Array<Record<string, unknown>>;

  const formattedQuestions = questions.map((q) => {
    const ans = db
      .prepare('SELECT id, label, sort_order FROM answers WHERE question_id = ? ORDER BY sort_order ASC')
      .all(String(q.id)) as Array<{ id: string; label: string; sort_order: number }>;
    return {
      id: String(q.id),
      prompt: String(q.prompt),
      questionType: q.question_type,
      answers: ans.map((a) => ({ id: a.id, label: a.label, sortOrder: a.sort_order })),
    };
  });

  let bestAttempt = null;
  if (req.user) {
    bestAttempt = db
      .prepare('SELECT score, passed, created_at FROM exam_attempts WHERE user_id = ? AND quiz_id = ? ORDER BY score DESC LIMIT 1')
      .get(req.user.id, String(exam.id));
  }

  res.json({
    id: String(exam.id),
    moduleId: String(exam.module_id),
    title: String(exam.title),
    passScore: Number(exam.pass_score),
    questions: formattedQuestions,
    bestAttempt,
  });
});

academyRouter.post('/modules/:id/exam', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;
  const moduleId = String(req.params.id);
  const submitted = (req.body?.answers || {}) as Record<string, string>; // questionId -> answerId

  const exam = db
    .prepare('SELECT * FROM quizzes WHERE module_id = ? AND is_module_exam = 1')
    .get(moduleId) as Record<string, unknown> | undefined;
  if (!exam) {
    res.status(404).json({ error: 'Examen introuvable.' });
    return;
  }

  const questions = db
    .prepare('SELECT * FROM questions WHERE quiz_id = ? ORDER BY sort_order ASC')
    .all(String(exam.id)) as Array<Record<string, unknown>>;

  let correctCount = 0;
  const corrections = questions.map((q) => {
    const qId = String(q.id);
    const allAns = db.prepare('SELECT * FROM answers WHERE question_id = ?').all(qId) as Array<Record<string, unknown>>;
    const correctAns = allAns.find((a) => Boolean(a.is_correct));
    const chosenId = submitted[qId];
    const isCorrect = Boolean(correctAns && chosenId === String(correctAns.id));
    if (isCorrect) correctCount += 1;
    return {
      questionId: qId,
      prompt: String(q.prompt),
      chosenAnswerId: chosenId || null,
      correctAnswerId: correctAns ? String(correctAns.id) : null,
      correctAnswerLabel: correctAns ? String(correctAns.label) : '',
      isCorrect,
      explanation: String(q.explanation),
    };
  });

  const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const passed = score >= Number(exam.pass_score);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO exam_attempts (id, user_id, quiz_id, module_id, score, passed, answers_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), userId, String(exam.id), moduleId, score, passed ? 1 : 0, JSON.stringify(submitted), now);

  if (passed) {
    createNotification({
      userId,
      type: 'EXAM_PASSED',
      title: `Examen validé (${score} %)`,
      message: `Félicitations ! Vous avez réussi ${String(exam.title)}.`,
      severity: 'success',
    });
  }
  evaluateUserChallenges(userId);

  res.json({
    score,
    passed,
    passScore: Number(exam.pass_score),
    correctCount,
    totalQuestions: questions.length,
    corrections,
  });
});

academyRouter.get('/exercises', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM guided_exercises').all() as Array<Record<string, unknown>>;
  const passedSet = new Set<string>();
  if (req.user) {
    const attempts = db
      .prepare('SELECT DISTINCT exercise_id FROM guided_exercise_attempts WHERE user_id = ? AND passed = 1')
      .all(req.user.id) as Array<{ exercise_id: string }>;
    for (const a of attempts) passedSet.add(a.exercise_id);
  }
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      category: r.category,
      difficulty: r.difficulty,
      symbol: String(r.symbol),
      timeframe: r.timeframe,
      instructions: String(r.instructions),
      hint: String(r.hint),
      expectedTarget: JSON.parse(String(r.expected_target_json)),
      lessonSlug: String(r.lesson_slug),
      completed: passedSet.has(String(r.id)),
    })),
  );
});

academyRouter.post('/exercises/:id/verify', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const exRow = db.prepare('SELECT * FROM guided_exercises WHERE id = ?').get(String(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!exRow) {
    res.status(404).json({ error: 'Exercice introuvable.' });
    return;
  }

  const symbol = String(exRow.symbol);
  const timeframe = String(exRow.timeframe) as Timeframe;
  const category = String(exRow.category);
  const body = req.body as {
    submittedPrice?: number;
    submittedDirection?: 'bullish' | 'bearish' | 'range';
    entryPrice?: number;
    stopLoss?: number;
    takeProfit?: number;
    capital?: number;
    riskPct?: number;
    quantity?: number;
  };

  let passed = false;
  let score = 0;
  let feedback = '';

  try {
    const { candles } = await marketManager.getCandles({ symbol, timeframe, limit: 120 });
    const recent = candles.slice(-80);
    const minLow = Math.min(...recent.map((c) => c.low));
    const maxHigh = Math.max(...recent.map((c) => c.high));

    if (category === 'support_resistance') {
      const p = Number(body.submittedPrice);
      if (!Number.isFinite(p) || p <= 0) {
        feedback = 'Veuillez tracer ou saisir un niveau de prix valide.';
      } else {
        // Verify proximity to actual local swing lows or highs on real candles!
        const swings: number[] = [];
        for (let i = 2; i < recent.length - 2; i++) {
          if (recent[i].low <= recent[i - 1].low && recent[i].low <= recent[i + 1].low) swings.push(recent[i].low);
          if (recent[i].high >= recent[i - 1].high && recent[i].high >= recent[i + 1].high) swings.push(recent[i].high);
        }
        const closestDistPct = Math.min(...swings.map((s) => (Math.abs(p - s) / s) * 100), 100);
        if (closestDistPct <= 1.2) {
          passed = true;
          score = 100;
          feedback = `Excellent ! Votre niveau (${p}) correspond précisément à un pivot structurel réel du marché (écart ${closestDistPct.toFixed(2)} %).`;
        } else if (p >= minLow && p <= maxHigh) {
          passed = false;
          score = 45;
          feedback = `Votre niveau (${p}) se situe dans le range mais à ${closestDistPct.toFixed(2)} % du pivot le plus proche. Visez un creux ou sommet ayant provoqué un rebond net.`;
        } else {
          feedback = `Le niveau ${p} est en dehors des bornes récentes [${minLow.toFixed(2)} — ${maxHigh.toFixed(2)}].`;
        }
      }
    } else if (category === 'trend') {
      const firstThird = recent.slice(0, Math.floor(recent.length / 3));
      const lastThird = recent.slice(-Math.floor(recent.length / 3));
      const avgStart = firstThird.reduce((s, c) => s + c.close, 0) / Math.max(1, firstThird.length);
      const avgEnd = lastThird.reduce((s, c) => s + c.close, 0) / Math.max(1, lastThird.length);
      const pctMove = ((avgEnd - avgStart) / avgStart) * 100;
      const actualTrend: 'bullish' | 'bearish' | 'range' =
        pctMove > 0.6 ? 'bullish' : pctMove < -0.6 ? 'bearish' : 'range';

      if (body.submittedDirection === actualTrend) {
        passed = true;
        score = 100;
        feedback = `Diagnostic exact ! Sur les 80 dernières bougies ${timeframe}, la dérive structurelle est de ${pctMove >= 0 ? '+' : ''}${pctMove.toFixed(2)} % (${actualTrend === 'bullish' ? 'Haussière' : actualTrend === 'bearish' ? 'Baissière' : 'Latérale / Range'}).`;
      } else {
        passed = false;
        score = 20;
        feedback = `Pas tout à fait : la structure réelle des dernières bougies montre une variation de ${pctMove >= 0 ? '+' : ''}${pctMove.toFixed(2)} %, soit une phase ${actualTrend === 'bullish' ? 'haussière' : actualTrend === 'bearish' ? 'baissière' : 'latérale (range)'}.`;
      }
    } else if (category === 'risk_reward' || category === 'strategy') {
      const e = Number(body.entryPrice);
      const sl = Number(body.stopLoss);
      const tp = Number(body.takeProfit);
      const risk = Math.abs(e - sl);
      const reward = Math.abs(tp - e);
      const rr = risk > 0 ? reward / risk : 0;
      const validDirection = (tp > e && sl < e) || (tp < e && sl > e);
      if (!validDirection || risk <= 0) {
        feedback = 'Vérifiez que le Stop Loss et le Take Profit encadrent votre prix d’entrée de part et d’autre.';
      } else if (rr >= 1.8) {
        passed = true;
        score = 100;
        feedback = `Parfait ! Ratio Risque/Rendement validé à ${rr.toFixed(2)}:1 (risque ${risk.toFixed(2)}, objectif ${reward.toFixed(2)}).`;
      } else {
        score = 50;
        feedback = `Ratio insuffisant (${rr.toFixed(2)}:1). Rapprochez votre Stop Loss sous une invalidation logique ou visez un Take Profit plus éloigné pour atteindre ≥ 2:1.`;
      }
    } else if (category === 'position_size') {
      const cap = Number(body.capital || 10000);
      const riskPct = Number(body.riskPct || 1);
      const e = Number(body.entryPrice);
      const sl = Number(body.stopLoss);
      const qty = Number(body.quantity);
      const actualRiskUsd = Math.abs(e - sl) * qty;
      const maxAllowed = cap * (riskPct / 100);
      if (qty > 0 && actualRiskUsd > 0 && actualRiskUsd <= maxAllowed * 1.1) {
        passed = true;
        score = 100;
        feedback = `Taille maîtrisée ! Risque engagé : ${actualRiskUsd.toFixed(2)} $ (plafond ${maxAllowed.toFixed(2)} $, soit ${((actualRiskUsd / cap) * 100).toFixed(2)} % du capital).`;
      } else {
        score = 35;
        feedback = `Risque réel de ${actualRiskUsd.toFixed(2)} $ supérieur à la limite de ${maxAllowed.toFixed(2)} $ (1 %). Réduisez votre quantité à ${((maxAllowed / Math.max(0.0001, Math.abs(e - sl)))).toFixed(4)}.`;
      }
    }
  } catch (err) {
    feedback = err instanceof Error ? err.message : 'Erreur lors de la vérification sur données réelles.';
  }

  db.prepare(`
    INSERT INTO guided_exercise_attempts (id, user_id, exercise_id, passed, score, feedback, submission_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), req.user!.id, String(exRow.id), passed ? 1 : 0, score, feedback, JSON.stringify(body), new Date().toISOString());

  evaluateUserChallenges(req.user!.id);
  res.json({ passed, score, feedback });
});
