import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import type { NotificationItem, User } from '@meridian/shared';

export interface AuthenticatedRequest extends Request {
  user?: User;
  sessionId?: string;
}

const SESSION_COOKIE_NAME = 'meridian_sid';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(token: string): string {
  return crypto.createHmac('sha256', config.sessionSecret).update(token).digest('hex');
}

export function createSession(userId: string, req: Request) {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const id = crypto.randomUUID();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 300);

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_address, created_at, last_seen_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, tokenHash, ua, ip, now.toISOString(), now.toISOString(), expires.toISOString());

  return { sessionId: id, rawToken, expiresAt: expires };
}

export function setSessionCookie(res: Response, rawToken: string, expiresAt: Date) {
  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    expires: expiresAt,
    path: '/',
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
}

export function extractSessionToken(req: Request): string | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

export function resolveSession(rawToken: string): { user: User; sessionId: string } | null {
  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT s.id as session_id, s.expires_at, s.revoked_at,
              u.id, u.email, u.first_name, u.last_name, u.role, u.status, u.email_verified, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash) as Record<string, unknown> | undefined;

  if (!row) return null;
  if (row.revoked_at) return null;
  if (new Date(String(row.expires_at)).getTime() <= Date.now()) return null;
  if (row.status !== 'active') return null;

  db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    String(row.session_id),
  );

  return {
    sessionId: String(row.session_id),
    user: {
      id: String(row.id),
      email: String(row.email),
      firstName: String(row.first_name),
      lastName: String(row.last_name),
      role: row.role as 'student' | 'admin',
      status: row.status as 'active' | 'suspended',
      emailVerified: Boolean(row.email_verified),
      createdAt: String(row.created_at),
    },
  };
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const token = extractSessionToken(req);
  if (token) {
    const resolved = resolveSession(token);
    if (resolved) {
      req.user = resolved.user;
      req.sessionId = resolved.sessionId;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }
  const resolved = resolveSession(token);
  if (!resolved) {
    res.status(401).json({ error: 'Session invalide, expirée ou compte suspendu.' });
    return;
  }
  req.user = resolved.user;
  req.sessionId = resolved.sessionId;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Accès réservé aux administrateurs.' });
      return;
    }
    next();
  });
}

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || '127.0.0.1';
}

export function logAudit(params: {
  userId?: string | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    const db = getDb();
    db.prepare(`
      INSERT INTO audit_logs (id, user_id, actor_email, action, resource_type, resource_id, details_json, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      params.userId ?? null,
      params.actorEmail ?? null,
      params.action,
      params.resourceType,
      params.resourceId ?? null,
      JSON.stringify(params.details ?? {}),
      params.ipAddress ?? '',
      new Date().toISOString(),
    );
  } catch {
    // avoid crashing business transaction if audit fails
  }
}

type NotificationSink = (userId: string, notification: NotificationItem) => void;
let notificationSink: NotificationSink | null = null;

export function registerNotificationSink(sink: NotificationSink) {
  notificationSink = sink;
}

export function createNotification(params: {
  userId: string;
  type: string;
  title: string;
  message: string;
  severity?: 'info' | 'success' | 'warning' | 'error';
  metadata?: Record<string, unknown>;
}): NotificationItem {
  const db = getDb();
  const item: NotificationItem = {
    id: crypto.randomUUID(),
    userId: params.userId,
    type: params.type,
    title: params.title,
    message: params.message,
    severity: params.severity ?? 'info',
    read: false,
    metadata: params.metadata ?? null,
    createdAt: new Date().toISOString(),
  };

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, message, severity, read, metadata_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    item.id,
    item.userId,
    item.type,
    item.title,
    item.message,
    item.severity,
    item.metadata ? JSON.stringify(item.metadata) : null,
    item.createdAt,
  );

  if (notificationSink) {
    notificationSink(item.userId, item);
  }

  return item;
}

export function createRateLimiter(windowMs: number, maxRequests: number) {
  const buckets = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = getClientIp(req);
    const now = Date.now();
    const list = buckets.get(key) ?? [];
    const recent = list.filter((ts) => now - ts < windowMs);
    recent.push(now);
    buckets.set(key, recent);
    if (recent.length > maxRequests) {
      res.status(429).json({ error: 'Trop de requêtes. Veuillez patienter quelques instants.' });
      return;
    }
    next();
  };
}
