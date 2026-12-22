import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { marketManager } from '../market/marketManager.js';
import { simulationEngine } from '../simulation/engine.js';
import { replayManager } from '../simulation/replayEngine.js';
import { evaluateUserChallenges } from '../simulation/challengesService.js';
import type { AccountType, OrderSide, OrderType, Timeframe } from '@meridian/shared';

export const tradingRouter = Router();
tradingRouter.use(requireAuth);

// --- ACCOUNTS ---
tradingRouter.get('/accounts', (req: AuthenticatedRequest, res) => {
  res.json(simulationEngine.getUserAccounts(req.user!.id));
});

const createAccSchema = z.object({
  name: z.string().trim().min(2).max(60),
  accountType: z.enum(['debutant', 'intermediaire', 'avance', 'experimental']),
  baseCurrency: z.enum(['USD', 'EUR', 'GBP', 'CHF']).optional(),
  initialBalance: z.number().min(100).max(1_000_000).optional(),
  leverage: z.number().min(1).max(30).optional(),
});

tradingRouter.post('/accounts', (req: AuthenticatedRequest, res) => {
  const parsed = createAccSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Paramètres de compte invalides.' });
    return;
  }
  const acc = simulationEngine.createAccount({
    userId: req.user!.id,
    name: parsed.data.name,
    accountType: parsed.data.accountType as AccountType,
    baseCurrency: parsed.data.baseCurrency,
    initialBalance: parsed.data.initialBalance,
    leverage: parsed.data.leverage,
  });
  res.status(201).json(acc);
});

tradingRouter.post('/accounts/:id/activate', (req: AuthenticatedRequest, res) => {
  try {
    simulationEngine.switchActiveAccount(req.user!.id, String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Compte introuvable.' });
  }
});

tradingRouter.post('/accounts/:id/reset', (req: AuthenticatedRequest, res) => {
  try {
    const newBal = req.body?.initialBalance ? Number(req.body.initialBalance) : undefined;
    simulationEngine.resetAccount(req.user!.id, String(req.params.id), newBal);
    res.json(simulationEngine.getAccountSummary(req.user!.id, String(req.params.id)));
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur réinitialisation.' });
  }
});

tradingRouter.patch('/accounts/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const accId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(accId, req.user!.id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Compte introuvable.' });
    return;
  }
  const name = typeof req.body?.name === 'string' && req.body.name.trim().length >= 2 ? req.body.name.trim() : String(existing.name);
  const leverage = req.body?.leverage ? Math.min(30, Math.max(1, Number(req.body.leverage))) : Number(existing.leverage);
  const baseCurrency = ['USD', 'EUR', 'GBP', 'CHF'].includes(String(req.body?.baseCurrency))
    ? String(req.body.baseCurrency)
    : String(existing.base_currency);

  db.prepare('UPDATE accounts SET name = ?, leverage = ?, base_currency = ?, updated_at = ? WHERE id = ?').run(
    name,
    leverage,
    baseCurrency,
    new Date().toISOString(),
    accId,
  );
  res.json(simulationEngine.getAccountSummary(req.user!.id, accId));
});

tradingRouter.get('/accounts/:id/summary', (req: AuthenticatedRequest, res) => {
  try {
    const isReplay = req.query.replay === 'true';
    res.json(simulationEngine.getAccountSummary(req.user!.id, String(req.params.id), isReplay));
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Compte introuvable.' });
  }
});

// --- ORDERS & POSITIONS ---
const orderSchema = z.object({
  accountId: z.string().min(1),
  symbol: z.string().min(1),
  side: z.enum(['BUY', 'SELL']),
  orderType: z.enum(['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT', 'TRAILING_STOP']),
  lotSize: z.number().positive(),
  limitPrice: z.number().positive().nullable().optional(),
  stopPrice: z.number().positive().nullable().optional(),
  trailingDistance: z.number().positive().nullable().optional(),
  stopLoss: z.number().positive().nullable().optional(),
  takeProfit: z.number().positive().nullable().optional(),
  leverage: z.number().min(1).max(30).nullable().optional(),
});

tradingRouter.post('/orders', async (req: AuthenticatedRequest, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Ordre invalide.' });
    return;
  }
  try {
    if (!marketManager.isRunning()) {
      await marketManager.ensureFreshQuote(parsed.data.symbol.toUpperCase());
    }
    const result = simulationEngine.placeOrder({
      userId: req.user!.id,
      accountId: parsed.data.accountId,
      symbol: parsed.data.symbol.toUpperCase(),
      side: parsed.data.side as OrderSide,
      orderType: parsed.data.orderType as OrderType,
      lotSize: parsed.data.lotSize,
      limitPrice: parsed.data.limitPrice ?? null,
      stopPrice: parsed.data.stopPrice ?? null,
      trailingDistance: parsed.data.trailingDistance ?? null,
      stopLoss: parsed.data.stopLoss ?? null,
      takeProfit: parsed.data.takeProfit ?? null,
      leverage: parsed.data.leverage ?? null,
      isReplay: false,
    });
    evaluateUserChallenges(req.user!.id);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Exécution refusée.' });
  }
});

tradingRouter.get('/orders', (req: AuthenticatedRequest, res) => {
  const accountId = String(req.query.accountId || '');
  if (!accountId) {
    res.status(400).json({ error: 'accountId requis.' });
    return;
  }
  const status = req.query.status ? String(req.query.status) : undefined;
  const isReplay = req.query.replay === 'true';
  res.json(simulationEngine.getOrders(req.user!.id, accountId, status, isReplay));
});

tradingRouter.delete('/orders/:id', (req: AuthenticatedRequest, res) => {
  try {
    simulationEngine.cancelPendingOrder(req.user!.id, String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Ordre introuvable.' });
  }
});

tradingRouter.get('/positions', (req: AuthenticatedRequest, res) => {
  const accountId = String(req.query.accountId || '');
  if (!accountId) {
    res.status(400).json({ error: 'accountId requis.' });
    return;
  }
  const status = (req.query.status as 'OPEN' | 'CLOSED' | 'ALL') || 'OPEN';
  const isReplay = req.query.replay === 'true';
  res.json(simulationEngine.getPositions(req.user!.id, accountId, status, isReplay));
});

tradingRouter.patch('/positions/:id', (req: AuthenticatedRequest, res) => {
  try {
    const pos = simulationEngine.modifyPosition({
      userId: req.user!.id,
      positionId: String(req.params.id),
      stopLoss: req.body?.stopLoss,
      takeProfit: req.body?.takeProfit,
      trailingStopDistance: req.body?.trailingStopDistance,
    });
    res.json(pos);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Modification refusée.' });
  }
});

tradingRouter.post('/positions/:id/close', async (req: AuthenticatedRequest, res) => {
  try {
    if (!marketManager.isRunning()) {
      const posRow = getDb()
        .prepare("SELECT symbol FROM positions WHERE id = ? AND user_id = ? AND status = 'OPEN'")
        .get(String(req.params.id), req.user!.id) as { symbol: string } | undefined;
      if (posRow) await marketManager.ensureFreshQuote(posRow.symbol);
    }
    const partialLotSize = req.body?.partialLotSize ? Number(req.body.partialLotSize) : undefined;
    const out = simulationEngine.closePosition({
      userId: req.user!.id,
      positionId: String(req.params.id),
      partialLotSize,
    });
    evaluateUserChallenges(req.user!.id);
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Clôture impossible.' });
  }
});

// --- TRANSACTION HISTORY & EXPORT ---
tradingRouter.get('/transactions', (req: AuthenticatedRequest, res) => {
  const accountId = req.query.accountId ? String(req.query.accountId) : undefined;
  const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
  const offset = Math.max(0, Number(req.query.offset || 0));
  const isReplay = req.query.replay === 'true' ? true : req.query.replay === 'false' ? false : undefined;
  res.json(simulationEngine.getTransactions(req.user!.id, accountId, limit, offset, isReplay));
});

tradingRouter.get('/transactions/export', (req: AuthenticatedRequest, res) => {
  const accountId = req.query.accountId ? String(req.query.accountId) : undefined;
  const txs = simulationEngine.getTransactions(req.user!.id, accountId, 500, 0, false);
  const header = 'ID,Symbole,Sens,Type,PrixEntree,PrixSortie,Volume,Frais,ResultatNet,DureeSec,Motif,Ouverture,Cloture\n';
  const rows = txs
    .map((t) =>
      [
        t.id,
        t.symbol,
        t.side,
        t.orderType,
        t.entryPrice,
        t.exitPrice,
        t.volume,
        t.fees.toFixed(4),
        t.netPnl.toFixed(2),
        t.durationSeconds,
        t.exitReason,
        t.openedAt,
        t.closedAt,
      ].join(','),
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="meridian-historique-transactions.csv"');
  res.send('\uFEFF' + header + rows);
});

// --- WATCHLISTS ---
tradingRouter.get('/watchlists', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM user_watchlists WHERE user_id = ? ORDER BY is_default DESC, created_at ASC')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      symbols: JSON.parse(String(r.symbols_json)),
      isDefault: Boolean(r.is_default),
    })),
  );
});

tradingRouter.post('/watchlists', (req: AuthenticatedRequest, res) => {
  const name = String(req.body?.name || '').trim();
  const symbols = Array.isArray(req.body?.symbols) ? req.body.symbols.map(String) : [];
  if (name.length < 2) {
    res.status(400).json({ error: 'Nom de liste requis.' });
    return;
  }
  const id = crypto.randomUUID();
  getDb()
    .prepare('INSERT INTO user_watchlists (id, user_id, name, symbols_json, is_default, created_at) VALUES (?, ?, ?, ?, 0, ?)')
    .run(id, req.user!.id, name, JSON.stringify(symbols), new Date().toISOString());
  res.status(201).json({ id, name, symbols, isDefault: false });
});

tradingRouter.put('/watchlists/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const id = String(req.params.id);
  const symbols = Array.isArray(req.body?.symbols) ? req.body.symbols.map(String) : [];
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined;
  if (name) {
    db.prepare('UPDATE user_watchlists SET name = ?, symbols_json = ? WHERE id = ? AND user_id = ?').run(
      name,
      JSON.stringify(symbols),
      id,
      req.user!.id,
    );
  } else {
    db.prepare('UPDATE user_watchlists SET symbols_json = ? WHERE id = ? AND user_id = ?').run(
      JSON.stringify(symbols),
      id,
      req.user!.id,
    );
  }
  res.json({ ok: true });
});

tradingRouter.delete('/watchlists/:id', (req: AuthenticatedRequest, res) => {
  getDb()
    .prepare('DELETE FROM user_watchlists WHERE id = ? AND user_id = ? AND is_default = 0')
    .run(String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

// --- CHART DRAWINGS ---
tradingRouter.get('/drawings', (req: AuthenticatedRequest, res) => {
  const symbol = String(req.query.symbol || '').toUpperCase();
  const timeframe = String(req.query.timeframe || '');
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM chart_drawings WHERE user_id = ? AND symbol = ? AND timeframe = ? ORDER BY created_at ASC')
    .all(req.user!.id, symbol, timeframe) as Array<Record<string, unknown>>;
  res.json(
    rows.map((r) => ({
      id: String(r.id),
      symbol: String(r.symbol),
      timeframe: String(r.timeframe),
      toolType: String(r.tool_type),
      data: JSON.parse(String(r.data_json)),
      createdAt: String(r.created_at),
    })),
  );
});

tradingRouter.post('/drawings', (req: AuthenticatedRequest, res) => {
  const { symbol, timeframe, toolType, data } = req.body as {
    symbol: string;
    timeframe: string;
    toolType: string;
    data: unknown;
  };
  if (!symbol || !timeframe || !toolType || !data) {
    res.status(400).json({ error: 'Paramètres de dessin requis.' });
    return;
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare(
      'INSERT INTO chart_drawings (id, user_id, symbol, timeframe, tool_type, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(id, req.user!.id, symbol.toUpperCase(), timeframe, toolType, JSON.stringify(data), now, now);
  res.status(201).json({ id, symbol: symbol.toUpperCase(), timeframe, toolType, data, createdAt: now });
});

tradingRouter.put('/drawings/:id', (req: AuthenticatedRequest, res) => {
  getDb()
    .prepare('UPDATE chart_drawings SET data_json = ?, updated_at = ? WHERE id = ? AND user_id = ?')
    .run(JSON.stringify(req.body?.data || {}), new Date().toISOString(), String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

tradingRouter.delete('/drawings/:id', (req: AuthenticatedRequest, res) => {
  getDb()
    .prepare('DELETE FROM chart_drawings WHERE id = ? AND user_id = ?')
    .run(String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

// --- HISTORICAL REPLAY MODE (ISOLATED FROM LIVE) ---
tradingRouter.post('/replay/start', async (req: AuthenticatedRequest, res) => {
  try {
    const { accountId, symbol, timeframe, startDate } = req.body as {
      accountId: string;
      symbol: string;
      timeframe: Timeframe;
      startDate: string;
    };
    const session = await replayManager.initSession({
      userId: req.user!.id,
      accountId,
      symbol,
      timeframe,
      startDate,
    });
    const quote = replayManager.buildReplayQuote(session);
    res.json({
      symbol: session.symbol,
      timeframe: session.timeframe,
      currentIndex: session.currentIndex,
      totalCandles: session.candles.length,
      visibleCandles: session.candles.slice(0, session.currentIndex + 1),
      quote,
      source: session.source,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur Replay historique.' });
  }
});

tradingRouter.get('/replay/state', (req: AuthenticatedRequest, res) => {
  const session = replayManager.getSession(req.user!.id);
  if (!session) {
    res.json({ active: false });
    return;
  }
  res.json({
    active: true,
    symbol: session.symbol,
    timeframe: session.timeframe,
    currentIndex: session.currentIndex,
    totalCandles: session.candles.length,
    visibleCandles: session.candles.slice(0, session.currentIndex + 1),
    quote: replayManager.buildReplayQuote(session),
    source: session.source,
  });
});

tradingRouter.post('/replay/step', (req: AuthenticatedRequest, res) => {
  try {
    const delta = Number(req.body?.delta ?? 1);
    const { session, quote } = replayManager.step(req.user!.id, delta);
    res.json({
      currentIndex: session.currentIndex,
      totalCandles: session.candles.length,
      visibleCandles: session.candles.slice(0, session.currentIndex + 1),
      quote,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Impossible d’avancer le Replay.' });
  }
});

tradingRouter.post('/replay/order', (req: AuthenticatedRequest, res) => {
  const session = replayManager.getSession(req.user!.id);
  if (!session) {
    res.status(400).json({ error: 'Démarrez d’abord une session Replay.' });
    return;
  }
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Paramètres ordre Replay invalides.' });
    return;
  }
  try {
    const replayQuote = replayManager.buildReplayQuote(session);
    const curCandle = session.candles[session.currentIndex];
    const result = simulationEngine.placeOrder({
      userId: req.user!.id,
      accountId: parsed.data.accountId,
      symbol: session.symbol,
      side: parsed.data.side as OrderSide,
      orderType: parsed.data.orderType as OrderType,
      lotSize: parsed.data.lotSize,
      limitPrice: parsed.data.limitPrice ?? null,
      stopPrice: parsed.data.stopPrice ?? null,
      trailingDistance: parsed.data.trailingDistance ?? null,
      stopLoss: parsed.data.stopLoss ?? null,
      takeProfit: parsed.data.takeProfit ?? null,
      leverage: parsed.data.leverage ?? null,
      isReplay: true,
      replayQuote,
      replayTs: curCandle.time,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Ordre Replay refusé.' });
  }
});

tradingRouter.post('/replay/positions/:id/close', (req: AuthenticatedRequest, res) => {
  const session = replayManager.getSession(req.user!.id);
  if (!session) {
    res.status(400).json({ error: 'Aucune session Replay active.' });
    return;
  }
  try {
    const replayQuote = replayManager.buildReplayQuote(session);
    const curCandle = session.candles[session.currentIndex];
    const out = simulationEngine.closePosition({
      userId: req.user!.id,
      positionId: String(req.params.id),
      partialLotSize: req.body?.partialLotSize ? Number(req.body.partialLotSize) : undefined,
      overrideExitQuote: replayQuote,
      overrideTimestampIso: new Date(curCandle.time * 1000).toISOString(),
    });
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Clôture Replay impossible.' });
  }
});
