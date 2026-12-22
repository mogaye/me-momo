import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { config, projectRoot } from './config.js';
import { getDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import {
  createRateLimiter,
  registerNotificationSink,
  resolveSession,
} from './middleware/auth.js';
import { getServerClockInfo } from './market/clock.js';
import { marketManager } from './market/marketManager.js';
import { simulationEngine } from './simulation/engine.js';
import { authRouter } from './routes/authRoutes.js';
import { marketRouter } from './routes/marketRoutes.js';
import { academyRouter } from './routes/academyRoutes.js';
import { tradingRouter } from './routes/tradingRoutes.js';
import { analyticsRouter } from './routes/analyticsRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';

interface ClientSocketMeta {
  ws: WebSocket;
  userId: string | null;
  subscribedSymbols: Set<string>;
}

export function createApp() {
  getDb();
  seedDatabase();

  const app = express();
  app.use(
    cors({
      origin: config.clientUrl || true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', createRateLimiter(config.rateLimitWindowMs, config.rateLimitMaxRequests));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      serverTime: new Date().toISOString(),
      providers: marketManager.getProvidersHealth(),
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/market', marketRouter);
  app.use('/api/academy', academyRouter);
  app.use('/api/trading', tradingRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/admin', adminRouter);

  // Serve frontend static bundle if built
  const clientDist = path.join(projectRoot, 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api|\/ws).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  return app;
}

export async function startServer() {
  const app = createApp();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });
  const clients = new Set<ClientSocketMeta>();

  wss.on('connection', (ws, req) => {
    // Parse optional session token from cookie or query ?token=
    let userId: string | null = null;
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const qToken = url.searchParams.get('token');
      const cookieHeader = req.headers.cookie || '';
      const cookieMatch = cookieHeader.match(/(?:^|;\s*)meridian_sid=([^;]+)/);
      const token = qToken || (cookieMatch ? decodeURIComponent(cookieMatch[1]) : null);
      if (token) {
        const resolved = resolveSession(token);
        if (resolved) userId = resolved.user.id;
      }
    } catch {
      // anonymous market viewer allowed
    }

    const meta: ClientSocketMeta = {
      ws,
      userId,
      subscribedSymbols: new Set(['BTCUSDT', 'ETHUSDT', 'EURUSD', 'AAPL', 'SPX500', 'XAUUSD']),
    };
    clients.add(meta);

    // Send initial snapshot immediately (clock + current quotes)
    try {
      ws.send(
        JSON.stringify({
          type: 'snapshot',
          clock: getServerClockInfo(),
          quotes: marketManager.getQuotes(),
        }),
      );
    } catch {
      // ignore
    }

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type?: string; symbols?: string[]; token?: string };
        if (msg.type === 'subscribe' && Array.isArray(msg.symbols)) {
          meta.subscribedSymbols = new Set(msg.symbols.map((s) => String(s).toUpperCase()));
        } else if (msg.type === 'auth' && msg.token) {
          const resolved = resolveSession(msg.token);
          if (resolved) meta.userId = resolved.user.id;
        }
      } catch {
        // ignore invalid WS JSON
      }
    });

    ws.on('close', () => {
      clients.delete(meta);
    });
    ws.on('error', () => {
      clients.delete(meta);
    });
  });

  // Broadcast quote ticks selectively (throttled per-symbol burst via direct JSON fanout)
  const unsubMarket = marketManager.onQuote((quote) => {
    const payload = JSON.stringify({ type: 'quote', quote });
    for (const client of clients) {
      if (client.ws.readyState !== WebSocket.OPEN) continue;
      if (client.subscribedSymbols.size === 0 || client.subscribedSymbols.has(quote.symbol)) {
        client.ws.send(payload);
      }
    }
  });

  // Real-time server clock heartbeat every 1s
  const clockInterval = setInterval(() => {
    if (clients.size === 0) return;
    const payload = JSON.stringify({ type: 'clock', clock: getServerClockInfo() });
    for (const client of clients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  }, 1000);

  // Push notifications & account updates directly to authenticated user sockets
  registerNotificationSink((userId, notification) => {
    const payload = JSON.stringify({ type: 'notification', notification });
    for (const client of clients) {
      if (client.ws.readyState === WebSocket.OPEN && client.userId === userId) {
        client.ws.send(payload);
      }
    }
  });

  const unsubAccount = simulationEngine.onAccountChange((userId, accountId) => {
    const payload = JSON.stringify({ type: 'account_update', accountId });
    for (const client of clients) {
      if (client.ws.readyState === WebSocket.OPEN && client.userId === userId) {
        client.ws.send(payload);
      }
    }
  });

  await marketManager.start();
  simulationEngine.start();

  await new Promise<void>((resolve) => {
    server.listen(config.port, '0.0.0.0', () => {
      console.log(`[Meridian API] Serveur démarré sur http://0.0.0.0:${config.port}`);
      resolve();
    });
  });

  const shutdown = () => {
    clearInterval(clockInterval);
    unsubMarket();
    unsubAccount();
    marketManager.stop();
    wss.close();
    server.close();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return { server, shutdown };
}

// Start when executed directly
if (
  process.argv[1] &&
  (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` ||
    process.argv[1].endsWith('index.ts') ||
    process.argv[1].endsWith('index.js'))
) {
  void startServer();
}
