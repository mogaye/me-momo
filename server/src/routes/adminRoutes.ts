import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb, withTx } from '../db/database.js';
import { logAudit, requireAdmin, type AuthenticatedRequest } from '../middleware/auth.js';
import { marketManager } from '../market/marketManager.js';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get('/overview', (_req, res) => {
  const db = getDb();
  const usersTotal = Number((db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c);
  const activeUsers = Number((db.prepare("SELECT COUNT(*) as c FROM users WHERE status = 'active'").get() as { c: number }).c);
  const totalTx = Number((db.prepare('SELECT COUNT(*) as c FROM transactions').get() as { c: number }).c);
  const openPos = Number((db.prepare("SELECT COUNT(*) as c FROM positions WHERE status = 'OPEN'").get() as { c: number }).c);
  const lessonsCount = Number((db.prepare('SELECT COUNT(*) as c FROM lessons').get() as { c: number }).c);
  const completedLessonsTotal = Number(
    (db.prepare('SELECT COUNT(*) as c FROM progress WHERE completed = 1').get() as { c: number }).c,
  );

  res.json({
    stats: {
      usersTotal,
      activeUsers,
      totalTransactions: totalTx,
      openPositions: openPos,
      lessonsCount,
      completedLessonsTotal,
    },
    providers: marketManager.getProvidersHealth(),
    providerLogs: marketManager.getLogs().slice(0, 50),
  });
});

// --- USERS MANAGEMENT ---
adminRouter.get('/users', (req, res) => {
  const search = String(req.query.q || '').trim().toLowerCase();
  const status = String(req.query.status || '');
  const db = getDb();
  let sql = `
    SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.status, u.email_verified, u.created_at,
           (SELECT COUNT(*) FROM transactions t WHERE t.user_id = u.id) as trades_count,
           (SELECT COUNT(*) FROM progress p WHERE p.user_id = u.id AND p.completed = 1) as lessons_completed
    FROM users u WHERE 1=1
  `;
  const args: string[] = [];
  if (search) {
    sql += ' AND (LOWER(u.email) LIKE ? OR LOWER(u.first_name) LIKE ? OR LOWER(u.last_name) LIKE ?)';
    args.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status === 'active' || status === 'suspended') {
    sql += ' AND u.status = ?';
    args.push(status);
  }
  sql += ' ORDER BY u.created_at DESC LIMIT 200';
  res.json(db.prepare(sql).all(...args));
});

adminRouter.patch('/users/:id', (req: AuthenticatedRequest, res) => {
  const targetId = String(req.params.id);
  const status = req.body?.status;
  const role = req.body?.role;
  const db = getDb();
  const target = db.prepare('SELECT id, email, role, status FROM users WHERE id = ?').get(targetId) as
    | { id: string; email: string; role: string; status: string }
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'Utilisateur introuvable.' });
    return;
  }
  if (target.id === req.user!.id && status === 'suspended') {
    res.status(400).json({ error: 'Impossible de suspendre votre propre compte administrateur.' });
    return;
  }
  const nextStatus = status === 'active' || status === 'suspended' ? status : target.status;
  const nextRole = role === 'student' || role === 'admin' ? role : target.role;
  db.prepare('UPDATE users SET status = ?, role = ?, updated_at = ? WHERE id = ?').run(
    nextStatus,
    nextRole,
    new Date().toISOString(),
    targetId,
  );
  if (nextStatus === 'suspended') {
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ?').run(new Date().toISOString(), targetId);
  }
  logAudit({
    userId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'ADMIN_USER_UPDATED',
    resourceType: 'user',
    resourceId: targetId,
    details: { nextStatus, nextRole },
  });
  res.json({ ok: true, status: nextStatus, role: nextRole });
});

adminRouter.delete('/users/:id', (req: AuthenticatedRequest, res) => {
  const targetId = String(req.params.id);
  if (targetId === req.user!.id) {
    res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte ici.' });
    return;
  }
  getDb().prepare('DELETE FROM users WHERE id = ?').run(targetId);
  logAudit({
    userId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'ADMIN_USER_DELETED',
    resourceType: 'user',
    resourceId: targetId,
  });
  res.json({ ok: true });
});

// --- PEDAGOGICAL CMS ---
adminRouter.get('/academy', (_req, res) => {
  const db = getDb();
  const modules = db.prepare('SELECT * FROM modules ORDER BY sort_order ASC, module_number ASC').all() as Array<
    Record<string, unknown>
  >;
  const data = modules.map((m) => ({
    id: String(m.id),
    moduleNumber: Number(m.module_number),
    slug: String(m.slug),
    title: String(m.title),
    subtitle: String(m.subtitle),
    level: m.level,
    published: Boolean(m.published),
    lessons: db
      .prepare('SELECT id, lesson_number, slug, title, summary, estimated_minutes, published, video_url FROM lessons WHERE module_id = ? ORDER BY sort_order ASC')
      .all(String(m.id)),
  }));
  res.json(data);
});

adminRouter.patch('/academy/modules/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const id = String(req.params.id);
  const mod = db.prepare('SELECT * FROM modules WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!mod) {
    res.status(404).json({ error: 'Module introuvable.' });
    return;
  }
  db.prepare('UPDATE modules SET title = ?, subtitle = ?, published = ? WHERE id = ?').run(
    req.body?.title ? String(req.body.title) : String(mod.title),
    req.body?.subtitle ? String(req.body.subtitle) : String(mod.subtitle),
    req.body?.published !== undefined ? (req.body.published ? 1 : 0) : Number(mod.published),
    id,
  );
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ADMIN_MODULE_UPDATED', resourceType: 'module', resourceId: id });
  res.json({ ok: true });
});

adminRouter.post('/academy/lessons', (req: AuthenticatedRequest, res) => {
  const { moduleId, title, summary, definition, deepDiveText, videoUrl } = req.body as {
    moduleId: string;
    title: string;
    summary: string;
    definition: string;
    deepDiveText: string;
    videoUrl?: string;
  };
  if (!moduleId || !title || !summary) {
    res.status(400).json({ error: 'moduleId, titre et résumé requis.' });
    return;
  }
  const db = getDb();
  const countRow = db.prepare('SELECT COUNT(*) as c FROM lessons WHERE module_id = ?').get(moduleId) as { c: number };
  const num = Number(countRow.c) + 1;
  const id = `les-custom-${crypto.randomUUID().slice(0, 8)}`;
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id.slice(-4)}`;

  const content = {
    definition: definition || summary,
    deepDive: [deepDiveText || summary],
    concreteExample: {
      title: 'Exemple d’application',
      scenario: summary,
      calculations: ['Analyser la tendance avant toute exécution', 'Limiter le risque à 1% maximum'],
      outcome: 'Application rigoureuse sur le terminal de simulation.',
    },
    practicalSituation: 'Appliquez cette leçon sur le simulateur avec un Stop Loss défini.',
    commonMistakes: ['Agir sans validation de la clôture ou sans gestion du risque.'],
    exercises: [],
    quiz: [],
    summary: [definition || summary],
    simulatorApplication: {
      symbol: 'BTCUSDT',
      timeframe: '15m',
      objective: 'Mettre en pratique cette leçon sur le terminal.',
      checklist: ['Ouvrir le terminal et vérifier le spread.'],
    },
  };
  const illustration = {
    type: 'trend_channel',
    title,
    caption: summary,
    candles: [
      { label: '1', o: 100, h: 102, l: 99, c: 101.5 },
      { label: '2', o: 101.5, h: 104, l: 101, c: 103.5 },
      { label: '3', o: 103.5, h: 105, l: 102.5, c: 104.5 },
    ],
  };

  db.prepare(`
    INSERT INTO lessons (id, module_id, lesson_number, slug, title, summary, content_json, illustration_json, video_url, estimated_minutes, sort_order, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 20, ?, 1)
  `).run(id, moduleId, num, slug, title, summary, JSON.stringify(content), JSON.stringify(illustration), videoUrl || null, num);

  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ADMIN_LESSON_CREATED', resourceType: 'lesson', resourceId: id });
  res.status(201).json({ id, slug, title });
});

adminRouter.patch('/academy/lessons/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const id = String(req.params.id);
  const les = db.prepare('SELECT * FROM lessons WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!les) {
    res.status(404).json({ error: 'Leçon introuvable.' });
    return;
  }
  db.prepare('UPDATE lessons SET title = ?, summary = ?, video_url = ?, published = ? WHERE id = ?').run(
    req.body?.title ? String(req.body.title) : String(les.title),
    req.body?.summary ? String(req.body.summary) : String(les.summary),
    req.body?.videoUrl !== undefined ? req.body.videoUrl : les.video_url,
    req.body?.published !== undefined ? (req.body.published ? 1 : 0) : Number(les.published),
    id,
  );
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ADMIN_LESSON_UPDATED', resourceType: 'lesson', resourceId: id });
  res.json({ ok: true });
});

// --- SIMULATOR CONFIG & DATA SOURCES ---
adminRouter.get('/simulator/config', (_req, res) => {
  const rows = getDb().prepare('SELECT key, value_json, updated_at FROM simulator_config').all() as Array<{
    key: string;
    value_json: string;
    updated_at: string;
  }>;
  const map: Record<string, unknown> = {};
  for (const r of rows) map[r.key] = JSON.parse(r.value_json);
  res.json({ config: map, providers: marketManager.getProvidersHealth(), logs: marketManager.getLogs().slice(0, 60) });
});

adminRouter.put('/simulator/config', (req: AuthenticatedRequest, res) => {
  const updates = req.body as Record<string, unknown>;
  const now = new Date().toISOString();
  withTx((db) => {
    const stmt = db.prepare(`
      INSERT INTO simulator_config (key, value_json, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `);
    for (const [k, v] of Object.entries(updates)) {
      stmt.run(k, JSON.stringify(v), now);
    }
  });
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ADMIN_SIM_CONFIG_UPDATED', resourceType: 'config', details: updates });
  res.json({ ok: true });
});

adminRouter.post('/simulator/providers/restart', async (req: AuthenticatedRequest, res) => {
  await marketManager.restartProviders();
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ADMIN_PROVIDERS_RESTARTED', resourceType: 'market' });
  res.json({ ok: true, providers: marketManager.getProvidersHealth() });
});

adminRouter.get('/simulator/transactions', (_req, res) => {
  const rows = getDb()
    .prepare(`
      SELECT t.*, u.email as user_email
      FROM transactions t
      JOIN users u ON u.id = t.user_id
      ORDER BY t.closed_at DESC LIMIT 150
    `)
    .all();
  res.json(rows);
});

adminRouter.get('/audit-logs', (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 150').all() as Array<
    Record<string, unknown>
  >;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      userId: r.user_id ? String(r.user_id) : null,
      actorEmail: r.actor_email ? String(r.actor_email) : null,
      action: String(r.action),
      resourceType: String(r.resource_type),
      resourceId: r.resource_id ? String(r.resource_id) : null,
      details: JSON.parse(String(r.details_json || '{}')),
      ipAddress: String(r.ip_address || ''),
      createdAt: String(r.created_at),
    })),
  );
});

adminRouter.get('/support-tickets', (_req, res) => {
  res.json(getDb().prepare('SELECT * FROM support_tickets ORDER BY created_at DESC LIMIT 100').all());
});

adminRouter.patch('/support-tickets/:id', (req, res) => {
  const status = String(req.body?.status || 'resolved');
  getDb().prepare('UPDATE support_tickets SET status = ? WHERE id = ?').run(status, String(req.params.id));
  res.json({ ok: true });
});
