import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { runBacktest } from '../simulation/backtestEngine.js';
import { evaluateUserChallenges, getLeaderboard } from '../simulation/challengesService.js';
import type { BacktestRequest } from '@meridian/shared';

export const analyticsRouter = Router();

// --- PERSONAL DASHBOARD (Separates Simulation Results from Pedagogical Exercises) ---
analyticsRouter.get('/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;

  // 1. Pedagogical progress
  const totalLessons = Number(
    (db.prepare('SELECT COUNT(*) as cnt FROM lessons WHERE published = 1').get() as { cnt: number }).cnt,
  );
  const progressRows = db
    .prepare('SELECT completed, time_spent_seconds, quiz_score FROM progress WHERE user_id = ?')
    .all(userId) as Array<{ completed: number; time_spent_seconds: number; quiz_score: number | null }>;
  const completedLessons = progressRows.filter((p) => Boolean(p.completed)).length;
  const learningSeconds = progressRows.reduce((s, p) => s + Number(p.time_spent_seconds || 0), 0);

  const totalModules = Number(
    (db.prepare('SELECT COUNT(*) as cnt FROM modules WHERE published = 1').get() as { cnt: number }).cnt,
  );
  const completedModules = Number(
    (
      db
        .prepare(`
          SELECT COUNT(*) as cnt FROM modules m
          WHERE m.published = 1
          AND (SELECT COUNT(*) FROM lessons l WHERE l.module_id = m.id AND l.published = 1) > 0
          AND (SELECT COUNT(*) FROM lessons l WHERE l.module_id = m.id AND l.published = 1) =
              (SELECT COUNT(*) FROM progress p JOIN lessons l2 ON l2.id = p.lesson_id WHERE p.user_id = ? AND l2.module_id = m.id AND p.completed = 1)
        `)
        .get(userId) as { cnt: number }
    ).cnt,
  );

  const guidedAttempts = db
    .prepare('SELECT exercise_id, passed, score FROM guided_exercise_attempts WHERE user_id = ?')
    .all(userId) as Array<{ exercise_id: string; passed: number; score: number }>;
  const guidedPassedDistinct = new Set(guidedAttempts.filter((a) => Boolean(a.passed)).map((a) => a.exercise_id)).size;

  const examAttempts = db
    .prepare('SELECT module_id, score, passed FROM exam_attempts WHERE user_id = ?')
    .all(userId) as Array<{ module_id: string; score: number; passed: number }>;
  const examsPassed = new Set(examAttempts.filter((e) => Boolean(e.passed)).map((e) => e.module_id)).size;

  // 2. Virtual Trading Simulation Stats (non-replay live simulation trades)
  const txs = db
    .prepare('SELECT * FROM transactions WHERE user_id = ? AND is_replay = 0 ORDER BY closed_at ASC')
    .all(userId) as Array<Record<string, unknown>>;

  const totalTrades = txs.length;
  const wins = txs.filter((t) => Number(t.net_pnl) > 0);
  const losses = txs.filter((t) => Number(t.net_pnl) <= 0);
  const grossProfit = wins.reduce((s, t) => s + Number(t.net_pnl), 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.net_pnl), 0));
  const netProfit = grossProfit - grossLoss;
  const winRatePct = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
  const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? 99 : 0) : grossProfit / grossLoss;

  const pnls = txs.map((t) => Number(t.net_pnl));
  const bestTrade = pnls.length > 0 ? Math.max(...pnls) : 0;
  const worstTrade = pnls.length > 0 ? Math.min(...pnls) : 0;
  const avgDurationSec =
    totalTrades > 0 ? txs.reduce((s, t) => s + Number(t.duration_seconds), 0) / totalTrades : 0;

  // Equity & Drawdown curve from closed simulation trades
  const activeAcc = db
    .prepare('SELECT initial_balance FROM accounts WHERE user_id = ? ORDER BY is_active DESC LIMIT 1')
    .get(userId) as { initial_balance: number } | undefined;
  const baseline = Number(activeAcc?.initial_balance || 10000);
  let running = baseline;
  let peak = baseline;
  let maxDrawdownPct = 0;
  const equityHistory: Array<{ date: string; equity: number; pnl: number }> = [];

  for (const t of txs) {
    const p = Number(t.net_pnl);
    running += p;
    if (running > peak) peak = running;
    const dd = peak > 0 ? ((peak - running) / peak) * 100 : 0;
    if (dd > maxDrawdownPct) maxDrawdownPct = dd;
    equityHistory.push({
      date: String(t.closed_at),
      equity: Number(running.toFixed(2)),
      pnl: Number(p.toFixed(2)),
    });
  }

  // Average planned Risk/Reward across positions with SL and TP
  const rrRows = db
    .prepare('SELECT side, entry_price, stop_loss, take_profit FROM positions WHERE user_id = ? AND is_replay = 0 AND stop_loss IS NOT NULL AND take_profit IS NOT NULL')
    .all(userId) as Array<{ side: string; entry_price: number; stop_loss: number; take_profit: number }>;
  let avgPlannedRR = 0;
  if (rrRows.length > 0) {
    const sumRr = rrRows.reduce((s, r) => {
      const risk = Math.abs(r.entry_price - r.stop_loss);
      const reward = Math.abs(r.take_profit - r.entry_price);
      return s + (risk > 0 ? reward / risk : 0);
    }, 0);
    avgPlannedRR = sumRr / rrRows.length;
  }

  res.json({
    academy: {
      totalModules,
      completedModules,
      totalLessons,
      completedLessons,
      remainingLessons: Math.max(0, totalLessons - completedLessons),
      learningMinutes: Math.round(learningSeconds / 60),
      examsPassed,
      guidedExercisesPassed: guidedPassedDistinct,
      guidedExercisesAttempts: guidedAttempts.length,
    },
    simulation: {
      totalTrades,
      winningTrades: wins.length,
      losingTrades: losses.length,
      winRatePct: Number(winRatePct.toFixed(2)),
      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netProfit: Number(netProfit.toFixed(2)),
      profitFactor: Number(profitFactor.toFixed(2)),
      maxDrawdownPct: Number(maxDrawdownPct.toFixed(2)),
      avgRiskReward: Number(avgPlannedRR.toFixed(2)),
      avgDurationSeconds: Math.round(avgDurationSec),
      bestTrade: Number(bestTrade.toFixed(2)),
      worstTrade: Number(worstTrade.toFixed(2)),
      equityHistory,
    },
  });
});

// --- PURE PEDAGOGICAL ACADEMY DASHBOARD (Zero trading/simulation data) ---
analyticsRouter.get('/academy-dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;

  const modules = db
    .prepare('SELECT id, module_number, slug, title, level, estimated_minutes, meta_json FROM modules WHERE published = 1 ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const lessons = db
    .prepare(`
      SELECT l.id, l.module_id, l.slug, l.title, l.chapter_title, l.estimated_minutes, m.module_number, m.title as module_title
      FROM lessons l
      JOIN modules m ON m.id = l.module_id
      WHERE l.published = 1 AND m.published = 1
      ORDER BY m.sort_order ASC, l.sort_order ASC
    `)
    .all() as Array<Record<string, unknown>>;

  const progressRows = db
    .prepare('SELECT * FROM progress WHERE user_id = ?')
    .all(userId) as Array<Record<string, unknown>>;
  const pMap = new Map(progressRows.map((p) => [String(p.lesson_id), p]));

  const examAttempts = db
    .prepare(`
      SELECT ea.module_id, ea.score, ea.passed, ea.created_at, m.title as module_title, m.slug as module_slug, m.module_number
      FROM exam_attempts ea
      JOIN modules m ON m.id = ea.module_id
      WHERE ea.user_id = ?
      ORDER BY ea.created_at DESC
    `)
    .all(userId) as Array<Record<string, unknown>>;

  const guidedAttempts = db
    .prepare('SELECT exercise_id, passed, score, created_at FROM guided_exercise_attempts WHERE user_id = ?')
    .all(userId) as Array<{ exercise_id: string; passed: number; score: number; created_at: string }>;

  const totalLessons = lessons.length;
  let completedLessons = 0;
  let learningSeconds = 0;
  let exercisesPassedTotal = 0;
  const quizScores: number[] = [];

  const inProgressLessons: Array<{
    slug: string;
    title: string;
    moduleNumber: number;
    moduleTitle: string;
    readingPct: number;
    quizScore: number | null;
    updatedAt: string;
  }> = [];

  const recentLessons: Array<{
    slug: string;
    title: string;
    moduleNumber: number;
    chapterTitle: string;
    readingPct: number;
    completed: boolean;
    updatedAt: string;
  }> = [];

  for (const l of lessons) {
    const p = pMap.get(String(l.id));
    if (!p) continue;
    const completed = Boolean(p.completed);
    const readingPct = Number(p.reading_pct ?? 0);
    const quizScore = p.quiz_score !== null && p.quiz_score !== undefined ? Number(p.quiz_score) : null;
    learningSeconds += Number(p.time_spent_seconds || 0);
    if (completed) completedLessons += 1;
    if (quizScore !== null) quizScores.push(quizScore);

    try {
      const exObj = JSON.parse(String(p.exercises_passed_json || '{}')) as Record<string, boolean>;
      exercisesPassedTotal += Object.values(exObj).filter(Boolean).length;
    } catch {
      // ignore
    }

    recentLessons.push({
      slug: String(l.slug),
      title: String(l.title),
      moduleNumber: Number(l.module_number),
      chapterTitle: String(l.chapter_title || ''),
      readingPct,
      completed,
      updatedAt: String(p.updated_at),
    });

    if (!completed && (readingPct > 0 || quizScore !== null)) {
      inProgressLessons.push({
        slug: String(l.slug),
        title: String(l.title),
        moduleNumber: Number(l.module_number),
        moduleTitle: String(l.module_title),
        readingPct,
        quizScore,
        updatedAt: String(p.updated_at),
      });
    }
  }

  recentLessons.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  inProgressLessons.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  // Best exam per module -> internal certificates
  const bestExamByModule = new Map<string, { score: number; passed: boolean; title: string; slug: string; moduleNumber: number; date: string }>();
  for (const e of examAttempts) {
    const mid = String(e.module_id);
    const score = Number(e.score);
    const cur = bestExamByModule.get(mid);
    if (!cur || score > cur.score) {
      bestExamByModule.set(mid, {
        score,
        passed: Boolean(e.passed),
        title: String(e.module_title),
        slug: String(e.module_slug),
        moduleNumber: Number(e.module_number),
        date: String(e.created_at),
      });
    }
  }

  const certificates = Array.from(bestExamByModule.values())
    .filter((e) => e.passed)
    .sort((a, b) => a.moduleNumber - b.moduleNumber);

  const moduleProgress = modules.map((m) => {
    const mid = String(m.id);
    const mLessons = lessons.filter((l) => String(l.module_id) === mid);
    const mDone = mLessons.filter((l) => Boolean(pMap.get(String(l.id))?.completed)).length;
    const exam = bestExamByModule.get(mid);
    let trackLevelLabel = String(m.level);
    try {
      const meta = JSON.parse(String(m.meta_json || '{}')) as { trackLevelLabel?: string };
      if (meta.trackLevelLabel) trackLevelLabel = meta.trackLevelLabel;
    } catch {
      // ignore
    }
    return {
      id: mid,
      moduleNumber: Number(m.module_number),
      slug: String(m.slug),
      title: String(m.title),
      trackLevelLabel,
      estimatedMinutes: Number(m.estimated_minutes),
      lessonsCount: mLessons.length,
      completedCount: mDone,
      examScore: exam?.score ?? null,
      examPassed: exam?.passed ?? false,
    };
  });

  const recommended = lessons
    .filter((l) => !pMap.get(String(l.id))?.completed)
    .slice(0, 4)
    .map((l) => ({
      slug: String(l.slug),
      title: String(l.title),
      moduleNumber: Number(l.module_number),
      moduleTitle: String(l.module_title),
      chapterTitle: String(l.chapter_title || ''),
      estimatedMinutes: Number(l.estimated_minutes),
    }));

  const completedModules = moduleProgress.filter((m) => m.lessonsCount > 0 && m.completedCount === m.lessonsCount).length;
  const avgQuizScore = quizScores.length > 0 ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : null;
  const guidedPassedDistinct = new Set(guidedAttempts.filter((a) => Boolean(a.passed)).map((a) => a.exercise_id)).size;

  res.json({
    summary: {
      totalModules: modules.length,
      completedModules,
      totalLessons,
      completedLessons,
      remainingLessons: Math.max(0, totalLessons - completedLessons),
      learningMinutes: Math.round(learningSeconds / 60),
      avgQuizScore,
      lessonExercisesPassed: exercisesPassedTotal,
      guidedExercisesPassed: guidedPassedDistinct,
      guidedExercisesAttempts: guidedAttempts.length,
      examsPassed: certificates.length,
      examsAttempted: bestExamByModule.size,
    },
    moduleProgress,
    inProgressLessons: inProgressLessons.slice(0, 6),
    recentLessons: recentLessons.slice(0, 6),
    certificates,
    recommended,
    recentExams: examAttempts.slice(0, 8).map((e) => ({
      moduleNumber: Number(e.module_number),
      moduleSlug: String(e.module_slug),
      moduleTitle: String(e.module_title),
      score: Number(e.score),
      passed: Boolean(e.passed),
      createdAt: String(e.created_at),
    })),
  });
});

// --- DEDICATED SIMULATOR ANALYTICS & PORTFOLIO DASHBOARD (Zero school data) ---
analyticsRouter.get('/simulator-dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;
  const requestedAccId = req.query.accountId ? String(req.query.accountId) : null;

  const account = requestedAccId
    ? (db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(requestedAccId, userId) as Record<string, unknown> | undefined)
    : (db.prepare('SELECT * FROM accounts WHERE user_id = ? ORDER BY is_active DESC, created_at ASC LIMIT 1').get(userId) as Record<string, unknown> | undefined);

  const accountId = account ? String(account.id) : null;
  const initialBalance = account ? Number(account.initial_balance) : 10000;
  const balance = account ? Number(account.balance) : 10000;

  const txs = accountId
    ? (db
        .prepare('SELECT * FROM transactions WHERE user_id = ? AND account_id = ? AND is_replay = 0 ORDER BY closed_at ASC')
        .all(userId, accountId) as Array<Record<string, unknown>>)
    : [];

  const totalTrades = txs.length;
  const wins = txs.filter((t) => Number(t.net_pnl) > 0);
  const losses = txs.filter((t) => Number(t.net_pnl) <= 0);
  const grossProfit = wins.reduce((s, t) => s + Number(t.net_pnl), 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.net_pnl), 0));
  const netProfit = grossProfit - grossLoss;
  const winRatePct = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
  const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
  const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
  const expectancy = totalTrades > 0 ? netProfit / totalTrades : 0;
  const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? 99 : 0) : grossProfit / grossLoss;
  const totalReturnPct = initialBalance > 0 ? (netProfit / initialBalance) * 100 : 0;

  // Streaks & equity curve
  let running = initialBalance;
  let peak = initialBalance;
  let maxDrawdownPct = 0;
  let curWinStreak = 0;
  let maxWinStreak = 0;
  let curLossStreak = 0;
  let maxLossStreak = 0;
  const equityHistory: Array<{ date: string; equity: number; pnl: number; drawdownPct: number }> = [];

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const monthKey = now.toISOString().slice(0, 7);
  const yearKey = now.toISOString().slice(0, 4);
  let dailyPnl = 0;
  let monthlyPnl = 0;
  let annualPnl = 0;

  const byAssetMap = new Map<string, { symbol: string; trades: number; wins: number; netPnl: number; fees: number }>();

  for (const t of txs) {
    const p = Number(t.net_pnl);
    const closedAt = String(t.closed_at);
    const sym = String(t.symbol);
    const fees = Number(t.fees || 0);

    running += p;
    if (running > peak) peak = running;
    const dd = peak > 0 ? ((peak - running) / peak) * 100 : 0;
    if (dd > maxDrawdownPct) maxDrawdownPct = dd;
    equityHistory.push({
      date: closedAt,
      equity: Number(running.toFixed(2)),
      pnl: Number(p.toFixed(2)),
      drawdownPct: Number(dd.toFixed(2)),
    });

    if (p > 0) {
      curWinStreak += 1;
      curLossStreak = 0;
      if (curWinStreak > maxWinStreak) maxWinStreak = curWinStreak;
    } else {
      curLossStreak += 1;
      curWinStreak = 0;
      if (curLossStreak > maxLossStreak) maxLossStreak = curLossStreak;
    }

    if (closedAt.startsWith(todayKey)) dailyPnl += p;
    if (closedAt.startsWith(monthKey)) monthlyPnl += p;
    if (closedAt.startsWith(yearKey)) annualPnl += p;

    const existing = byAssetMap.get(sym) ?? { symbol: sym, trades: 0, wins: 0, netPnl: 0, fees: 0 };
    existing.trades += 1;
    if (p > 0) existing.wins += 1;
    existing.netPnl += p;
    existing.fees += fees;
    byAssetMap.set(sym, existing);
  }

  // Performance by strategy from journal links
  const stratRows = db
    .prepare(`
      SELECT COALESCE(NULLIF(TRIM(j.strategy_used), ''), 'Non spécifiée') as strategy,
             COUNT(*) as trades,
             SUM(CASE WHEN t.net_pnl > 0 THEN 1 ELSE 0 END) as wins,
             COALESCE(SUM(t.net_pnl), 0) as net_pnl
      FROM trading_journal j
      LEFT JOIN transactions t ON t.id = j.transaction_id
      WHERE j.user_id = ?
      GROUP BY strategy
      ORDER BY net_pnl DESC
    `)
    .all(userId) as Array<{ strategy: string; trades: number; wins: number; net_pnl: number }>;

  const rrRows = accountId
    ? (db
        .prepare('SELECT entry_price, stop_loss, take_profit FROM positions WHERE user_id = ? AND account_id = ? AND is_replay = 0 AND stop_loss IS NOT NULL AND take_profit IS NOT NULL')
        .all(userId, accountId) as Array<{ entry_price: number; stop_loss: number; take_profit: number }>)
    : [];
  let avgRiskReward = 0;
  if (rrRows.length > 0) {
    avgRiskReward =
      rrRows.reduce((s, r) => {
        const risk = Math.abs(r.entry_price - r.stop_loss);
        const reward = Math.abs(r.take_profit - r.entry_price);
        return s + (risk > 0 ? reward / risk : 0);
      }, 0) / rrRows.length;
  }

  const pnls = txs.map((t) => Number(t.net_pnl));

  res.json({
    account: account
      ? {
          id: accountId,
          name: String(account.name),
          baseCurrency: String(account.base_currency),
          initialBalance,
          balance,
          leverage: Number(account.leverage),
        }
      : null,
    metrics: {
      totalTrades,
      winningTrades: wins.length,
      losingTrades: losses.length,
      winRatePct: Number(winRatePct.toFixed(2)),
      profitFactor: Number(profitFactor.toFixed(2)),
      expectancy: Number(expectancy.toFixed(2)),
      avgWin: Number(avgWin.toFixed(2)),
      avgLoss: Number(avgLoss.toFixed(2)),
      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netProfit: Number(netProfit.toFixed(2)),
      totalReturnPct: Number(totalReturnPct.toFixed(2)),
      maxDrawdownPct: Number(maxDrawdownPct.toFixed(2)),
      avgRiskReward: Number(avgRiskReward.toFixed(2)),
      bestTrade: pnls.length > 0 ? Number(Math.max(...pnls).toFixed(2)) : 0,
      worstTrade: pnls.length > 0 ? Number(Math.min(...pnls).toFixed(2)) : 0,
      maxWinStreak,
      maxLossStreak,
      dailyPnl: Number(dailyPnl.toFixed(2)),
      monthlyPnl: Number(monthlyPnl.toFixed(2)),
      annualPnl: Number(annualPnl.toFixed(2)),
    },
    equityHistory,
    byAsset: Array.from(byAssetMap.values())
      .map((a) => ({
        ...a,
        winRatePct: a.trades > 0 ? Number(((a.wins / a.trades) * 100).toFixed(1)) : 0,
        netPnl: Number(a.netPnl.toFixed(2)),
        fees: Number(a.fees.toFixed(2)),
      }))
      .sort((a, b) => b.netPnl - a.netPnl),
    byStrategy: stratRows.map((s) => ({
      strategy: s.strategy,
      trades: Number(s.trades),
      wins: Number(s.wins || 0),
      winRatePct: Number(s.trades) > 0 ? Number(((Number(s.wins || 0) / Number(s.trades)) * 100).toFixed(1)) : 0,
      netPnl: Number(Number(s.net_pnl || 0).toFixed(2)),
    })),
  });
});

// --- PORTFOLIO STRESS TEST (Synthetic shocks applied to real virtual positions) ---
analyticsRouter.post('/stress-test', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;
  const body = req.body as { accountId?: string; priceShockPct?: number; spreadMultiplier?: number };
  const shockPct = Math.max(-60, Math.min(60, Number(body.priceShockPct ?? -10)));
  const spreadMult = Math.max(1, Math.min(20, Number(body.spreadMultiplier ?? 3)));

  const account = body.accountId
    ? (db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(String(body.accountId), userId) as Record<string, unknown> | undefined)
    : (db.prepare('SELECT * FROM accounts WHERE user_id = ? ORDER BY is_active DESC LIMIT 1').get(userId) as Record<string, unknown> | undefined);

  if (!account) {
    res.status(404).json({ error: 'Compte virtuel introuvable.' });
    return;
  }

  const balance = Number(account.balance);
  const openPositions = db
    .prepare("SELECT * FROM positions WHERE user_id = ? AND account_id = ? AND status = 'OPEN' AND is_replay = 0")
    .all(userId, String(account.id)) as Array<Record<string, unknown>>;

  let totalMarginUsed = 0;
  let stressedFloatingPnl = 0;
  let extraSpreadCost = 0;

  const details = openPositions.map((p) => {
    const qty = Number(p.quantity);
    const entry = Number(p.entry_price);
    const cur = Number(p.current_price || entry);
    const side = String(p.side);
    const margin = Number(p.margin_used || 0);
    const stressedPrice = cur * (1 + shockPct / 100);
    const pnl = side === 'BUY' ? (stressedPrice - entry) * qty : (entry - stressedPrice) * qty;
    const baseSpreadCost = cur * qty * 0.0004;
    const addedSpread = baseSpreadCost * (spreadMult - 1);

    totalMarginUsed += margin;
    stressedFloatingPnl += pnl;
    extraSpreadCost += addedSpread;

    return {
      id: String(p.id),
      symbol: String(p.symbol),
      side,
      entryPrice: entry,
      currentPrice: cur,
      stressedPrice: Number(stressedPrice.toFixed(4)),
      stressedPnl: Number((pnl - addedSpread).toFixed(2)),
    };
  });

  const projectedEquity = balance + stressedFloatingPnl - extraSpreadCost;
  const projectedMarginLevel = totalMarginUsed > 0 ? (projectedEquity / totalMarginUsed) * 100 : null;
  const riskStatus =
    projectedMarginLevel === null
      ? 'NO_EXPOSURE'
      : projectedMarginLevel <= 50
        ? 'LIQUIDATION'
        : projectedMarginLevel <= 100
          ? 'MARGIN_CALL'
          : projectedMarginLevel <= 200
            ? 'WATCH'
            : 'SAFE';

  res.json({
    syntheticDisclaimer: 'Simulation synthétique de choc de marché appliquée à vos positions virtuelles actuelles.',
    priceShockPct: shockPct,
    spreadMultiplier: spreadMult,
    currentBalance: Number(balance.toFixed(2)),
    totalMarginUsed: Number(totalMarginUsed.toFixed(2)),
    stressedFloatingPnl: Number(stressedFloatingPnl.toFixed(2)),
    extraSpreadCost: Number(extraSpreadCost.toFixed(2)),
    projectedEquity: Number(projectedEquity.toFixed(2)),
    projectedMarginLevelPct: projectedMarginLevel !== null ? Number(projectedMarginLevel.toFixed(1)) : null,
    riskStatus,
    positions: details,
  });
});

// --- TRADING JOURNAL ---
analyticsRouter.get('/journal', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT j.*, t.net_pnl as tx_pnl
      FROM trading_journal j
      LEFT JOIN transactions t ON t.id = j.transaction_id
      WHERE j.user_id = ?
      ORDER BY j.created_at DESC
      LIMIT 200
    `)
    .all(req.user!.id) as Array<Record<string, unknown>>;

  res.json(
    rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      accountId: r.account_id ? String(r.account_id) : null,
      transactionId: r.transaction_id ? String(r.transaction_id) : null,
      positionId: r.position_id ? String(r.position_id) : null,
      symbol: String(r.symbol),
      side: r.side,
      entryReason: String(r.entry_reason || ''),
      strategyUsed: String(r.strategy_used || ''),
      signalIdentified: String(r.signal_identified || ''),
      plannedRisk: String(r.planned_risk || ''),
      targetGoal: String(r.target_goal || ''),
      emotionalState: String(r.emotional_state || 'calme'),
      whatWentWell: String(r.what_went_well || ''),
      whatToAvoid: String(r.what_to_avoid || ''),
      personalNotes: String(r.personal_notes || ''),
      chartSnapshotData: r.chart_snapshot_data ? String(r.chart_snapshot_data) : null,
      tags: JSON.parse(String(r.tags_json || '[]')),
      pnlResult: r.tx_pnl !== null && r.tx_pnl !== undefined ? Number(r.tx_pnl) : null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    })),
  );
});

analyticsRouter.post('/journal', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const b = req.body as Record<string, unknown>;
  db.prepare(`
    INSERT INTO trading_journal (
      id, user_id, account_id, transaction_id, position_id, symbol, side,
      entry_reason, strategy_used, signal_identified, planned_risk, target_goal,
      emotional_state, what_went_well, what_to_avoid, personal_notes,
      chart_snapshot_data, tags_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user!.id,
    b.accountId ? String(b.accountId) : null,
    b.transactionId ? String(b.transactionId) : null,
    b.positionId ? String(b.positionId) : null,
    String(b.symbol || 'BTCUSDT').toUpperCase(),
    b.side ? String(b.side) : null,
    String(b.entryReason || ''),
    String(b.strategyUsed || ''),
    String(b.signalIdentified || ''),
    String(b.plannedRisk || ''),
    String(b.targetGoal || ''),
    String(b.emotionalState || 'calme'),
    String(b.whatWentWell || ''),
    String(b.whatToAvoid || ''),
    String(b.personalNotes || ''),
    b.chartSnapshotData ? String(b.chartSnapshotData).slice(0, 400_000) : null,
    JSON.stringify(Array.isArray(b.tags) ? b.tags : []),
    now,
    now,
  );
  evaluateUserChallenges(req.user!.id);
  res.status(201).json({ id, createdAt: now });
});

analyticsRouter.delete('/journal/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  getDb()
    .prepare('DELETE FROM trading_journal WHERE id = ? AND user_id = ?')
    .run(String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

analyticsRouter.get('/journal/stats', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT j.emotional_state, j.strategy_used, j.what_to_avoid, t.net_pnl
      FROM trading_journal j
      LEFT JOIN transactions t ON t.id = j.transaction_id
      WHERE j.user_id = ?
    `)
    .all(req.user!.id) as Array<{
    emotional_state: string;
    strategy_used: string;
    what_to_avoid: string;
    net_pnl: number | null;
  }>;

  const byEmotion: Record<string, { count: number; totalPnl: number; losses: number }> = {};
  const byStrategy: Record<string, { count: number; totalPnl: number; wins: number }> = {};
  const recurringMistakes: Record<string, number> = {};

  for (const r of rows) {
    const em = r.emotional_state || 'calme';
    byEmotion[em] ??= { count: 0, totalPnl: 0, losses: 0 };
    byEmotion[em].count += 1;
    if (r.net_pnl !== null) {
      byEmotion[em].totalPnl += Number(r.net_pnl);
      if (Number(r.net_pnl) < 0) byEmotion[em].losses += 1;
    }

    const st = r.strategy_used || 'Non spécifiée';
    byStrategy[st] ??= { count: 0, totalPnl: 0, wins: 0 };
    byStrategy[st].count += 1;
    if (r.net_pnl !== null) {
      byStrategy[st].totalPnl += Number(r.net_pnl);
      if (Number(r.net_pnl) > 0) byStrategy[st].wins += 1;
    }

    const avoid = (r.what_to_avoid || '').trim();
    if (avoid.length >= 4) {
      recurringMistakes[avoid] = (recurringMistakes[avoid] || 0) + 1;
    }
  }

  res.json({
    totalEntries: rows.length,
    byEmotion,
    byStrategy,
    topMistakes: Object.entries(recurringMistakes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([mistake, count]) => ({ mistake, count })),
  });
});

// --- BACKTESTING ---
const backtestSchema = z.object({
  symbol: z.string().min(1),
  timeframe: z.enum(['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '1d', '1w', '1M']),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  strategyId: z.enum(['sma_cross', 'ema_cross', 'rsi_reversion', 'macd_momentum', 'bollinger_breakout', 'sr_breakout']),
  params: z.record(z.number()),
  initialCapital: z.number().min(100).max(10_000_000),
  commissionBps: z.number().min(0).max(200),
  slippageBps: z.number().min(0).max(200),
  stopLossPct: z.number().min(0.1).max(50),
  takeProfitPct: z.number().min(0.1).max(200),
  riskPerTradePct: z.number().min(0.1).max(20),
});

analyticsRouter.post('/backtest', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = backtestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Paramètres de backtest invalides.' });
    return;
  }
  try {
    const result = await runBacktest(req.user!.id, parsed.data as BacktestRequest);
    evaluateUserChallenges(req.user!.id);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Échec du backtest.' });
  }
});

analyticsRouter.get('/backtest', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = getDb()
    .prepare('SELECT id, symbol, timeframe, start_date, end_date, strategy_id, total_trades, win_rate, profit_factor, net_profit, max_drawdown_pct, expectancy, walk_forward_json, created_at FROM backtests WHERE user_id = ? ORDER BY created_at DESC LIMIT 25')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      symbol: String(r.symbol),
      timeframe: String(r.timeframe),
      startDate: String(r.start_date),
      endDate: String(r.end_date),
      strategyId: String(r.strategy_id),
      totalTrades: Number(r.total_trades),
      winRatePct: Number(r.win_rate),
      profitFactor: Number(r.profit_factor),
      netProfit: Number(r.net_profit),
      maxDrawdownPct: Number(r.max_drawdown_pct),
      expectancy: Number(r.expectancy),
      walkForward: JSON.parse(String(r.walk_forward_json)),
      createdAt: String(r.created_at),
    })),
  );
});

// --- CHALLENGES & LEADERBOARD ---
analyticsRouter.get('/challenges', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json(evaluateUserChallenges(req.user!.id));
});

analyticsRouter.get('/leaderboard', optionalAuth, (_req, res) => {
  res.json(getLeaderboard());
});

// --- NOTIFICATIONS ---
analyticsRouter.get('/notifications', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      type: String(r.type),
      title: String(r.title),
      message: String(r.message),
      severity: r.severity,
      read: Boolean(r.read),
      metadata: r.metadata_json ? JSON.parse(String(r.metadata_json)) : null,
      createdAt: String(r.created_at),
    })),
  );
});

analyticsRouter.post('/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  getDb()
    .prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?')
    .run(String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

analyticsRouter.post('/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
  getDb().prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

// --- SUPPORT ---
analyticsRouter.post('/support/tickets', optionalAuth, (req: AuthenticatedRequest, res) => {
  const email = String(req.body?.email || req.user?.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const category = String(req.body?.category || 'technique').trim();
  const message = String(req.body?.message || '').trim();
  if (!email || subject.length < 3 || message.length < 10) {
    res.status(400).json({ error: 'Veuillez renseigner votre email, un sujet et un message détaillé.' });
    return;
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare('INSERT INTO support_tickets (id, user_id, email, subject, category, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.user?.id ?? null, email, subject, category, message, 'open', now);
  res.status(201).json({ id, status: 'open', createdAt: now });
});

analyticsRouter.get('/support/tickets', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user!.id);
  res.json(rows);
});
