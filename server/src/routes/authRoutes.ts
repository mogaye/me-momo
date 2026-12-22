import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, withTx } from '../db/database.js';
import {
  clearSessionCookie,
  createNotification,
  createSession,
  getClientIp,
  hashPassword,
  logAudit,
  requireAuth,
  setSessionCookie,
  verifyPassword,
  type AuthenticatedRequest,
} from '../middleware/auth.js';

export const authRouter = Router();

function formatProfileRow(row: Record<string, unknown>) {
  return {
    userId: String(row.user_id),
    tradingLevel: row.trading_level as 'debutant' | 'intermediaire' | 'avance' | null,
    hasTradedBefore: row.has_traded_before !== null ? Boolean(row.has_traded_before) : null,
    preferredMarkets: JSON.parse(String(row.preferred_markets_json || '[]')),
    learningGoal: row.learning_goal ? String(row.learning_goal) : null,
    weeklyTimeCommitment: row.weekly_time_commitment ? String(row.weekly_time_commitment) : null,
    recommendedTrack: row.recommended_track as 'debutant' | 'intermediaire' | 'avance' | null,
    onboardingCompleted: Boolean(row.onboarding_completed),
    theme: (row.theme as 'dark' | 'light') || 'dark',
    language: (row.language as 'fr' | 'en') || 'fr',
    timezone: String(row.timezone || 'Europe/Paris'),
    displayCurrency: String(row.display_currency || 'USD'),
    textSize: (row.text_size as 'sm' | 'md' | 'lg') || 'md',
    terminalLayout: JSON.parse(String(row.terminal_layout_json || '{}')),
    chartPreferences: JSON.parse(String(row.chart_preferences_json || '{}')),
    simulationPreferences: JSON.parse(String(row.simulation_preferences_json || '{}')),
    notificationPreferences: JSON.parse(String(row.notification_preferences_json || '{}')),
  };
}

const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'Prénom requis (min 2 caractères)').max(60),
  lastName: z.string().trim().min(2, 'Nom requis (min 2 caractères)').max(60),
  email: z.string().trim().email('Adresse email invalide').toLowerCase(),
  password: z.string().min(8, 'Mot de passe de 8 caractères minimum').max(128),
});

authRouter.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Données invalides.' });
    return;
  }

  const db = getDb();
  const { firstName, lastName, email, password } = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'Un compte existe déjà avec cette adresse email.' });
    return;
  }

  const userId = crypto.randomUUID();
  const verifyToken = crypto.randomBytes(24).toString('hex');
  const now = new Date().toISOString();

  withTx(() => {
    db.prepare(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, status, email_verified, email_verification_token, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'student', 'active', 0, ?, ?, ?)
    `).run(userId, email, hashPassword(password), firstName, lastName, verifyToken, now, now);

    db.prepare('INSERT INTO profiles (user_id, updated_at) VALUES (?, ?)').run(userId, now);

    // Default initial 10,000 USD Débutant virtual simulation account
    db.prepare(`
      INSERT INTO accounts (id, user_id, name, account_type, base_currency, initial_balance, balance, leverage, commission_rate_bps, slippage_bps, is_active, created_at, updated_at)
      VALUES (?, ?, 'Compte Principal Débutant', 'debutant', 'USD', 10000, 10000, 10, 5.0, 2.0, 1, ?, ?)
    `).run(crypto.randomUUID(), userId, now, now);

    // Default Watchlist
    db.prepare(`
      INSERT INTO user_watchlists (id, user_id, name, symbols_json, is_default, created_at)
      VALUES (?, ?, 'Favoris Marchés', ?, 1, ?)
    `).run(
      crypto.randomUUID(),
      userId,
      JSON.stringify(['BTCUSDT', 'ETHUSDT', 'EURUSD', 'AAPL', 'SPX500', 'CAC40', 'XAUUSD']),
      now,
    );
  });

  const session = createSession(userId, req);
  setSessionCookie(res, session.rawToken, session.expiresAt);

  createNotification({
    userId,
    type: 'WELCOME',
    title: 'Bienvenue sur Meridian',
    message: 'Votre compte de simulation doté de 10 000 $ virtuels est prêt. Complétez votre questionnaire de positionnement !',
    severity: 'info',
  });
  logAudit({ userId, actorEmail: email, action: 'USER_REGISTERED', resourceType: 'user', resourceId: userId, ipAddress: getClientIp(req) });

  const userRow = db.prepare('SELECT id, email, first_name, last_name, role, status, email_verified, created_at FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as Record<string, unknown>;

  res.status(201).json({
    token: session.rawToken,
    emailVerificationToken: verifyToken,
    user: {
      id: String(userRow.id),
      email: String(userRow.email),
      firstName: String(userRow.first_name),
      lastName: String(userRow.last_name),
      role: userRow.role,
      status: userRow.status,
      emailVerified: Boolean(userRow.email_verified),
      createdAt: String(userRow.created_at),
    },
    profile: formatProfileRow(profileRow),
  });
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email et mot de passe requis.' });
    return;
  }

  const db = getDb();
  const { email, password } = parsed.data;
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 300);
  const now = new Date().toISOString();

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as Record<string, unknown> | undefined;
  if (!row || !verifyPassword(password, String(row.password_hash))) {
    db.prepare('INSERT INTO login_history (id, user_id, email, success, ip_address, user_agent, reason, created_at) VALUES (?, ?, ?, 0, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      row ? String(row.id) : null,
      email,
      ip,
      ua,
      'Identifiants invalides',
      now,
    );
    res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    return;
  }

  if (row.status !== 'active') {
    db.prepare('INSERT INTO login_history (id, user_id, email, success, ip_address, user_agent, reason, created_at) VALUES (?, ?, ?, 0, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      String(row.id),
      email,
      ip,
      ua,
      'Compte suspendu',
      now,
    );
    res.status(403).json({ error: 'Ce compte a été suspendu par un administrateur.' });
    return;
  }

  const userId = String(row.id);
  db.prepare('INSERT INTO login_history (id, user_id, email, success, ip_address, user_agent, reason, created_at) VALUES (?, ?, ?, 1, ?, ?, NULL, ?)').run(
    crypto.randomUUID(),
    userId,
    email,
    ip,
    ua,
    now,
  );

  const session = createSession(userId, req);
  setSessionCookie(res, session.rawToken, session.expiresAt);
  logAudit({ userId, actorEmail: email, action: 'USER_LOGIN', resourceType: 'session', resourceId: session.sessionId, ipAddress: ip });

  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as Record<string, unknown>;
  res.json({
    token: session.rawToken,
    user: {
      id: userId,
      email: String(row.email),
      firstName: String(row.first_name),
      lastName: String(row.last_name),
      role: row.role,
      status: row.status,
      emailVerified: Boolean(row.email_verified),
      createdAt: String(row.created_at),
    },
    profile: formatProfileRow(profileRow),
  });
});

authRouter.post('/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  if (req.sessionId) {
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(new Date().toISOString(), req.sessionId);
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user!.id) as Record<string, unknown>;
  const unreadRow = db.prepare('SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ? AND read = 0').get(req.user!.id) as { cnt: number };
  res.json({
    user: req.user,
    profile: formatProfileRow(profileRow),
    unreadNotifications: Number(unreadRow.cnt || 0),
  });
});

authRouter.post('/verify-email', (req, res) => {
  const token = String(req.body?.token || '').trim();
  if (!token) {
    res.status(400).json({ error: 'Jeton de vérification requis.' });
    return;
  }
  const db = getDb();
  const user = db.prepare('SELECT id, email FROM users WHERE email_verification_token = ?').get(token) as
    | { id: string; email: string }
    | undefined;
  if (!user) {
    res.status(400).json({ error: 'Jeton de vérification invalide ou déjà utilisé.' });
    return;
  }
  db.prepare('UPDATE users SET email_verified = 1, email_verification_token = NULL, updated_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    user.id,
  );
  res.json({ ok: true, email: user.email });
});

authRouter.post('/resend-verification', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const token = crypto.randomBytes(24).toString('hex');
  db.prepare('UPDATE users SET email_verification_token = ?, updated_at = ? WHERE id = ?').run(
    token,
    new Date().toISOString(),
    req.user!.id,
  );
  res.json({ ok: true, verificationToken: token });
});

authRouter.post('/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) {
    res.status(400).json({ error: 'Email requis.' });
    return;
  }
  const db = getDb();
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
  let devResetToken: string | undefined;
  if (user) {
    const token = crypto.randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    db.prepare('UPDATE users SET reset_token = ?, reset_token_expires_at = ? WHERE id = ?').run(token, expires, user.id);
    if (process.env.NODE_ENV !== 'production') devResetToken = token;
  }
  res.json({
    ok: true,
    message: 'Si cette adresse existe, les instructions de réinitialisation ont été générées.',
    ...(devResetToken ? { devResetToken } : {}),
  });
});

authRouter.post('/reset-password', (req, res) => {
  const token = String(req.body?.token || '').trim();
  const newPassword = String(req.body?.newPassword || '');
  if (!token || newPassword.length < 8) {
    res.status(400).json({ error: 'Jeton valide et nouveau mot de passe (min 8 caractères) requis.' });
    return;
  }
  const db = getDb();
  const user = db
    .prepare('SELECT id, reset_token_expires_at FROM users WHERE reset_token = ?')
    .get(token) as { id: string; reset_token_expires_at: string } | undefined;
  if (!user || new Date(user.reset_token_expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'Jeton de réinitialisation invalide ou expiré.' });
    return;
  }
  const now = new Date().toISOString();
  withTx(() => {
    db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires_at = NULL, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      now,
      user.id,
    );
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ?').run(now, user.id);
  });
  res.json({ ok: true });
});

authRouter.put('/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const uId = req.user!.id;
  const now = new Date().toISOString();
  const body = req.body as Record<string, unknown>;

  if (typeof body.firstName === 'string' && typeof body.lastName === 'string') {
    db.prepare('UPDATE users SET first_name = ?, last_name = ?, updated_at = ? WHERE id = ?').run(
      body.firstName.trim(),
      body.lastName.trim(),
      now,
      uId,
    );
  }

  const cur = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(uId) as Record<string, unknown>;

  const tradingLevel = (body.tradingLevel ?? cur.trading_level) as 'debutant' | 'intermediaire' | 'avance' | null;
  const hasTradedBefore =
    body.hasTradedBefore !== undefined
      ? body.hasTradedBefore
        ? 1
        : 0
      : cur.has_traded_before;

  // Determine recommended track from positioning questionnaire
  let recommendedTrack = cur.recommended_track as string | null;
  if (body.onboardingCompleted || body.tradingLevel) {
    if (tradingLevel === 'avance' && hasTradedBefore) recommendedTrack = 'avance';
    else if (tradingLevel === 'intermediaire') recommendedTrack = 'intermediaire';
    else recommendedTrack = 'debutant';
  }

  db.prepare(`
    UPDATE profiles SET
      trading_level = ?,
      has_traded_before = ?,
      preferred_markets_json = ?,
      learning_goal = ?,
      weekly_time_commitment = ?,
      recommended_track = ?,
      onboarding_completed = ?,
      theme = ?,
      language = ?,
      timezone = ?,
      display_currency = ?,
      text_size = ?,
      terminal_layout_json = ?,
      chart_preferences_json = ?,
      simulation_preferences_json = ?,
      notification_preferences_json = ?,
      updated_at = ?
    WHERE user_id = ?
  `).run(
    tradingLevel ?? null,
    hasTradedBefore !== null && hasTradedBefore !== undefined ? Number(hasTradedBefore) : null,
    body.preferredMarkets !== undefined ? JSON.stringify(body.preferredMarkets) : String(cur.preferred_markets_json),
    body.learningGoal !== undefined ? String(body.learningGoal) : cur.learning_goal ? String(cur.learning_goal) : null,
    body.weeklyTimeCommitment !== undefined
      ? String(body.weeklyTimeCommitment)
      : cur.weekly_time_commitment
        ? String(cur.weekly_time_commitment)
        : null,
    recommendedTrack ?? 'debutant',
    body.onboardingCompleted !== undefined ? (body.onboardingCompleted ? 1 : 0) : Number(cur.onboarding_completed),
    body.theme ? String(body.theme) : String(cur.theme),
    body.language ? String(body.language) : String(cur.language),
    body.timezone ? String(body.timezone) : String(cur.timezone),
    body.displayCurrency ? String(body.displayCurrency) : String(cur.display_currency),
    body.textSize ? String(body.textSize) : String(cur.text_size),
    body.terminalLayout !== undefined ? JSON.stringify(body.terminalLayout) : String(cur.terminal_layout_json),
    body.chartPreferences !== undefined ? JSON.stringify(body.chartPreferences) : String(cur.chart_preferences_json),
    body.simulationPreferences !== undefined
      ? JSON.stringify(body.simulationPreferences)
      : String(cur.simulation_preferences_json),
    body.notificationPreferences !== undefined
      ? JSON.stringify(body.notificationPreferences)
      : String(cur.notification_preferences_json),
    now,
    uId,
  );

  const userRow = db.prepare('SELECT id, email, first_name, last_name, role, status, email_verified, created_at FROM users WHERE id = ?').get(uId) as Record<string, unknown>;
  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(uId) as Record<string, unknown>;

  res.json({
    user: {
      id: String(userRow.id),
      email: String(userRow.email),
      firstName: String(userRow.first_name),
      lastName: String(userRow.last_name),
      role: userRow.role,
      status: userRow.status,
      emailVerified: Boolean(userRow.email_verified),
      createdAt: String(userRow.created_at),
    },
    profile: formatProfileRow(profileRow),
  });
});

authRouter.post('/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
    return;
  }
  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as { password_hash: string };
  if (!verifyPassword(currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Mot de passe actuel incorrect.' });
    return;
  }
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    hashPassword(newPassword),
    new Date().toISOString(),
    req.user!.id,
  );
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'PASSWORD_CHANGED', resourceType: 'user', resourceId: req.user!.id, ipAddress: getClientIp(req) });
  res.json({ ok: true });
});

authRouter.get('/sessions', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT id, user_agent, ip_address, created_at, last_seen_at, expires_at FROM sessions WHERE user_id = ? AND revoked_at IS NULL ORDER BY last_seen_at DESC')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      userAgent: String(r.user_agent),
      ipAddress: String(r.ip_address),
      createdAt: String(r.created_at),
      lastSeenAt: String(r.last_seen_at),
      expiresAt: String(r.expires_at),
      isCurrent: String(r.id) === req.sessionId,
    })),
  );
});

authRouter.delete('/sessions/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ? AND user_id = ?').run(
    new Date().toISOString(),
    String(req.params.id),
    req.user!.id,
  );
  res.json({ ok: true });
});

authRouter.get('/login-history', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT id, email, success, ip_address, user_agent, reason, created_at FROM login_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      success: Boolean(r.success),
      ipAddress: String(r.ip_address),
      userAgent: String(r.user_agent),
      reason: r.reason ? String(r.reason) : null,
      createdAt: String(r.created_at),
    })),
  );
});

authRouter.delete('/account', requireAuth, (req: AuthenticatedRequest, res) => {
  const password = String(req.body?.password || '');
  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as { password_hash: string };
  if (!verifyPassword(password, row.password_hash)) {
    res.status(400).json({ error: 'Mot de passe requis pour confirmer la suppression du compte.' });
    return;
  }
  logAudit({ userId: req.user!.id, actorEmail: req.user!.email, action: 'ACCOUNT_SELF_DELETED', resourceType: 'user', resourceId: req.user!.id, ipAddress: getClientIp(req) });
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user!.id);
  clearSessionCookie(res);
  res.json({ ok: true });
});
