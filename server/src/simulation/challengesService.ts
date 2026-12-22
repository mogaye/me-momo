import crypto from 'node:crypto';
import type { Challenge, LeaderboardEntry } from '@meridian/shared';
import { getDb } from '../db/database.js';
import { createNotification } from '../middleware/auth.js';

export function evaluateUserChallenges(userId: string): Challenge[] {
  const db = getDb();
  const challenges = db.prepare('SELECT * FROM challenges WHERE active = 1').all() as Array<Record<string, unknown>>;

  const tradesWithSl = Number(
    (
      db
        .prepare(
          'SELECT COUNT(*) as cnt FROM positions WHERE user_id = ? AND stop_loss IS NOT NULL AND is_replay = 0',
        )
        .get(userId) as { cnt: number }
    ).cnt,
  );
  const completedLessons = Number(
    (db.prepare('SELECT COUNT(*) as cnt FROM progress WHERE user_id = ? AND completed = 1').get(userId) as { cnt: number })
      .cnt,
  );
  const passedExams = Number(
    (
      db
        .prepare('SELECT COUNT(DISTINCT module_id) as cnt FROM exam_attempts WHERE user_id = ? AND passed = 1')
        .get(userId) as { cnt: number }
    ).cnt,
  );
  const journalEntries = Number(
    (db.prepare('SELECT COUNT(*) as cnt FROM trading_journal WHERE user_id = ?').get(userId) as { cnt: number }).cnt,
  );
  const backtestsRun = Number(
    (db.prepare('SELECT COUNT(*) as cnt FROM backtests WHERE user_id = ?').get(userId) as { cnt: number }).cnt,
  );
  const guidedPassed = Number(
    (
      db
        .prepare('SELECT COUNT(DISTINCT exercise_id) as cnt FROM guided_exercise_attempts WHERE user_id = ? AND passed = 1')
        .get(userId) as { cnt: number }
    ).cnt,
  );

  const metricMap: Record<string, number> = {
    trades_with_sl: tradesWithSl,
    completed_lessons: completedLessons,
    passed_exams: passedExams,
    journal_entries: journalEntries,
    backtests_run: backtestsRun,
    guided_exercises_passed: guidedPassed,
  };

  const out: Challenge[] = [];
  const now = new Date().toISOString();

  for (const c of challenges) {
    const challengeId = String(c.id);
    const targetValue = Number(c.target_value);
    const metric = String(c.target_metric);
    const progressValue = Math.min(targetValue, metricMap[metric] ?? 0);
    const completed = progressValue >= targetValue;

    const existing = db
      .prepare('SELECT * FROM user_challenges WHERE user_id = ? AND challenge_id = ?')
      .get(userId, challengeId) as Record<string, unknown> | undefined;

    if (!existing) {
      db.prepare(`
        INSERT INTO user_challenges (id, user_id, challenge_id, progress_value, completed, completed_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(crypto.randomUUID(), userId, challengeId, progressValue, completed ? 1 : 0, completed ? now : null);
      if (completed) {
        createNotification({
          userId,
          type: 'CHALLENGE_COMPLETED',
          title: `Challenge réussi : ${String(c.title)}`,
          message: `Vous avez débloqué le badge « ${String(c.badge_name)} » (+${Number(c.points)} pts pédagogiques).`,
          severity: 'success',
        });
      }
    } else {
      const wasCompleted = Boolean(existing.completed);
      const nextCompleted = wasCompleted || completed;
      const completedAt = wasCompleted ? String(existing.completed_at) : completed ? now : null;
      db.prepare(
        'UPDATE user_challenges SET progress_value = ?, completed = ?, completed_at = ? WHERE id = ?',
      ).run(progressValue, nextCompleted ? 1 : 0, completedAt, String(existing.id));

      if (!wasCompleted && completed) {
        createNotification({
          userId,
          type: 'CHALLENGE_COMPLETED',
          title: `Challenge réussi : ${String(c.title)}`,
          message: `Badge « ${String(c.badge_name)} » débloqué (+${Number(c.points)} pts pédagogiques) !`,
          severity: 'success',
        });
      }
    }

    const rowAfter = db
      .prepare('SELECT * FROM user_challenges WHERE user_id = ? AND challenge_id = ?')
      .get(userId, challengeId) as Record<string, unknown>;

    out.push({
      id: challengeId,
      slug: String(c.slug),
      title: String(c.title),
      description: String(c.description),
      category: c.category as Challenge['category'],
      targetMetric: metric,
      targetValue,
      points: Number(c.points),
      badgeIcon: String(c.badge_icon),
      badgeName: String(c.badge_name),
      progressValue: Number(rowAfter.progress_value),
      completed: Boolean(rowAfter.completed),
      completedAt: rowAfter.completed_at ? String(rowAfter.completed_at) : null,
    });
  }

  return out;
}

export function getLeaderboard(): LeaderboardEntry[] {
  const db = getDb();
  const users = db
    .prepare("SELECT id, first_name, last_name FROM users WHERE status = 'active' ORDER BY created_at ASC LIMIT 100")
    .all() as Array<{ id: string; first_name: string; last_name: string }>;

  const entries: LeaderboardEntry[] = [];

  for (const u of users) {
    const chRows = db
      .prepare(`
        SELECT uc.completed, c.points
        FROM user_challenges uc
        JOIN challenges c ON c.id = uc.challenge_id
        WHERE uc.user_id = ? AND uc.completed = 1
      `)
      .all(u.id) as Array<{ completed: number; points: number }>;

    const challengePts = chRows.reduce((s, r) => s + Number(r.points), 0);
    const completedLessons = Number(
      (db.prepare('SELECT COUNT(*) as cnt FROM progress WHERE user_id = ? AND completed = 1').get(u.id) as { cnt: number })
        .cnt,
    );
    const txRows = db
      .prepare('SELECT net_pnl FROM transactions WHERE user_id = ? AND is_replay = 0 ORDER BY closed_at ASC')
      .all(u.id) as Array<{ net_pnl: number }>;

    const slRateRow = db
      .prepare(`
        SELECT COUNT(*) as total, SUM(CASE WHEN stop_loss IS NOT NULL THEN 1 ELSE 0 END) as with_sl
        FROM positions WHERE user_id = ? AND is_replay = 0
      `)
      .get(u.id) as { total: number; with_sl: number | null };

    const totalPos = Number(slRateRow.total || 0);
    const withSl = Number(slRateRow.with_sl || 0);
    const slPct = totalPos > 0 ? (withSl / totalPos) * 100 : 100;

    const totalTrades = txRows.length;
    const wins = txRows.filter((t) => Number(t.net_pnl) > 0).length;
    const winRatePct = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

    // Calculate max drawdown on cumulative realized equity relative to 10000 baseline
    let eq = 10000;
    let peak = 10000;
    let maxDd = 0;
    for (const t of txRows) {
      eq += Number(t.net_pnl);
      if (eq > peak) peak = eq;
      const dd = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
      if (dd > maxDd) maxDd = dd;
    }

    const journalCount = Number(
      (db.prepare('SELECT COUNT(*) as cnt FROM trading_journal WHERE user_id = ?').get(u.id) as { cnt: number }).cnt,
    );

    // Discipline score (0-100) values SL usage, low drawdown, journaling, and academy progress
    const disciplineScore = Math.round(
      Math.min(100, slPct * 0.45 + Math.max(0, 100 - maxDd * 2) * 0.25 + Math.min(100, journalCount * 15) * 0.15 + Math.min(100, completedLessons * 5) * 0.15),
    );
    const totalPoints = challengePts + completedLessons * 25 + Math.round(disciplineScore * 0.5);

    entries.push({
      rank: 0,
      userId: u.id,
      displayName: `${u.first_name} ${u.last_name.slice(0, 1)}.`,
      points: totalPoints,
      badgesCount: chRows.length,
      completedChallenges: chRows.length,
      disciplineScore,
      winRatePct: Number(winRatePct.toFixed(1)),
      maxDrawdownPct: Number(maxDd.toFixed(1)),
      totalTrades,
      completedLessons,
    });
  }

  entries.sort((a, b) => b.points - a.points || b.disciplineScore - a.disciplineScore);
  entries.forEach((e, i) => {
    e.rank = i + 1;
  });
  return entries;
}
