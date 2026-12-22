import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const projectRoot = path.resolve(__dirname, '..', '..');
const defaultDataDir = process.env.VERCEL ? '/tmp/meridian-data' : path.join(projectRoot, 'data');

function loadOrCreateDevSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const secretFile = path.join(defaultDataDir, '.session-secret');
  try {
    fs.mkdirSync(path.dirname(secretFile), { recursive: true });
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const created = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, created, { encoding: 'utf8', mode: 0o600 });
    return created;
  } catch {
    return crypto.randomBytes(48).toString('hex');
  }
}

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  sessionSecret: loadOrCreateDevSecret(),
  dbPath: process.env.DB_PATH ? path.resolve(projectRoot, process.env.DB_PATH) : path.join(defaultDataDir, 'meridian.db'),
  finnhubApiKey: process.env.FINNHUB_API_KEY || '',
  twelveDataApiKey: process.env.TWELVEDATA_API_KEY || '',
  alphaVantageApiKey: process.env.ALPHAVANTAGE_API_KEY || '',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 400),
};
