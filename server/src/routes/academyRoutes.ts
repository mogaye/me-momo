import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb } from '../db/database.js';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { evaluateUserChallenges } from '../simulation/challengesService.js';
import { createNotification } from '../middleware/auth.js';
import { marketManager } from '../market/marketManager.js';
import type { Timeframe } from '@meridian/shared';

export const academyRouter = Router();

academyRouter.get('/modules', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM modules WHERE published = 1 ORDER BY sort_order ASC, module_number ASC')
    .all() as Array<Record<string, unknown>>;

  const userId = req.user?.id;
  const result = rows.map((m) => {
    const lessons = db
      .prepare('SELECT id FROM lessons WHERE module_id = ? AND published = 1')
      .all(String(m.id)) as Array<{ id: string }>;
    let completedCount = 0;
    let examPassed = false;
    if (userId) {
      completedCount = Number(
        (
          db
            .prepare(`
              SELECT COUNT(*) as cnt FROM progress p
              JOIN lessons l ON l.id = p.lesson_id
              WHERE p.user_id = ? AND l.module_id = ? AND p.completed = 1
            `)
            .get(userId, String(m.id)) as { cnt: number }
        ).cnt,
      );
      const exRow = db
        .prepare('SELECT id FROM exam_attempts WHERE user_id = ? AND module_id = ? AND passed = 1 LIMIT 1')
        .get(userId, String(m.id));
      examPassed = Boolean(exRow);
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
      lessonsCount: lessons.length,
      completedLessonsCount: completedCount,
      examPassed,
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
    },
    lessons: lessons.map((l) => {
      const p = progressMap.get(String(l.id));
      return {
        id: String(l.id),
        moduleId: String(l.module_id),
        lessonNumber: Number(l.lesson_number),
        slug: String(l.slug),
        title: String(l.title),
        summary: String(l.summary),
        estimatedMinutes: Number(l.estimated_minutes),
        simulatorExerciseId: l.simulator_exercise_id ? String(l.simulator_exercise_id) : null,
        completed: Boolean(p?.completed),
        isFavorite: Boolean(p?.is_favorite),
        quizScore: p?.quiz_score !== undefined && p?.quiz_score !== null ? Number(p.quiz_score) : null,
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

  const mod = db.prepare('SELECT id, module_number, slug, title FROM modules WHERE id = ?').get(String(l.module_id)) as Record<string, unknown>;
  const moduleLessons = db
    .prepare('SELECT id, slug, title, lesson_number FROM lessons WHERE module_id = ? AND published = 1 ORDER BY sort_order ASC, lesson_number ASC')
    .all(String(l.module_id)) as Array<{ id: string; slug: string; title: string; lesson_number: number }>;

  const idx = moduleLessons.findIndex((x) => x.id === String(l.id));
  const prevLesson = idx > 0 ? moduleLessons[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < moduleLessons.length - 1 ? moduleLessons[idx + 1] : null;

  let progress = null;
  if (req.user) {
    const p = db
      .prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?')
      .get(req.user.id, String(l.id)) as Record<string, unknown> | undefined;
    if (p) {
      progress = {
        lessonId: String(p.lesson_id),
        completed: Boolean(p.completed),
        completedAt: p.completed_at ? String(p.completed_at) : null,
        isFavorite: Boolean(p.is_favorite),
        notes: String(p.notes || ''),
        timeSpentSeconds: Number(p.time_spent_seconds || 0),
        quizScore: p.quiz_score !== null ? Number(p.quiz_score) : null,
        quizAttempts: Number(p.quiz_attempts || 0),
        updatedAt: String(p.updated_at),
      };
    }
  }

  res.json({
    lesson: {
      id: String(l.id),
      moduleId: String(l.module_id),
      lessonNumber: Number(l.lesson_number),
      slug: String(l.slug),
      title: String(l.title),
      summary: String(l.summary),
      content: JSON.parse(String(l.content_json)),
      illustration: JSON.parse(String(l.illustration_json)),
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
    },
    navigation: {
      prev: prevLesson,
      next: nextLesson,
      totalInModule: moduleLessons.length,
      currentIndex: idx + 1,
    },
    progress,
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
    quizScore?: number;
  };

  const existing = db
    .prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId) as Record<string, unknown> | undefined;

  if (!existing) {
    const completed = Boolean(body.completed);
    db.prepare(`
      INSERT INTO progress (id, user_id, lesson_id, completed, completed_at, is_favorite, notes, time_spent_seconds, quiz_score, quiz_attempts, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      userId,
      lessonId,
      completed ? 1 : 0,
      completed ? now : null,
      body.isFavorite ? 1 : 0,
      body.notes ?? '',
      Math.max(0, body.addSeconds ?? 0),
      body.quizScore ?? null,
      body.quizScore !== undefined ? 1 : 0,
      now,
    );
  } else {
    // Rule: never force a user to redo a completed lesson; completed stays 1 unless explicitly un-marked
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

    db.prepare(`
      UPDATE progress
      SET completed = ?, completed_at = ?, is_favorite = ?, notes = ?, time_spent_seconds = ?, quiz_score = ?, quiz_attempts = ?, updated_at = ?
      WHERE id = ?
    `).run(completed ? 1 : 0, completedAt, isFav ? 1 : 0, notes, timeSpent, quizScore, attempts, now, String(existing.id));
  }

  evaluateUserChallenges(userId);
  const after = db.prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId) as Record<string, unknown>;
  res.json({
    lessonId,
    completed: Boolean(after.completed),
    completedAt: after.completed_at ? String(after.completed_at) : null,
    isFavorite: Boolean(after.is_favorite),
    notes: String(after.notes || ''),
    timeSpentSeconds: Number(after.time_spent_seconds || 0),
    quizScore: after.quiz_score !== null ? Number(after.quiz_score) : null,
    quizAttempts: Number(after.quiz_attempts || 0),
    updatedAt: String(after.updated_at),
  });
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
