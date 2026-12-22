import crypto from 'node:crypto';
import type {
  AccountSummary,
  AccountType,
  Asset,
  Order,
  OrderSide,
  OrderType,
  Position,
  Quote,
  TradingAccount,
  TransactionRecord,
} from '@meridian/shared';
import { getDb, withTx } from '../db/database.js';
import { marketManager } from '../market/marketManager.js';
import { createNotification, logAudit } from '../middleware/auth.js';

export interface PlaceOrderInput {
  userId: string;
  accountId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  lotSize: number;
  limitPrice?: number | null;
  stopPrice?: number | null;
  trailingDistance?: number | null;
  stopLoss?: number | null;
  takeProfit?: number | null;
  leverage?: number | null;
  isReplay?: boolean;
  replayQuote?: Quote | null;
  replayTs?: number | null;
}

function mapAccountRow(r: Record<string, unknown>): TradingAccount {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    name: String(r.name),
    accountType: r.account_type as AccountType,
    baseCurrency: String(r.base_currency),
    initialBalance: Number(r.initial_balance),
    balance: Number(r.balance),
    leverage: Number(r.leverage),
    commissionRateBps: Number(r.commission_rate_bps),
    slippageBps: Number(r.slippage_bps),
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapPositionRow(r: Record<string, unknown>, asset?: Asset, liveQuote?: Quote): Position {
  const side = r.side as OrderSide;
  const entryPrice = Number(r.entry_price);
  const quantity = Number(r.quantity);
  const storedCur = Number(r.current_price);
  const markPrice =
    r.status === 'OPEN' && liveQuote && liveQuote.price > 0
      ? side === 'BUY'
        ? liveQuote.bid
        : liveQuote.ask
      : storedCur;
  const contractSize = asset?.contractSize ?? 1;
  const diff = side === 'BUY' ? markPrice - entryPrice : entryPrice - markPrice;
  const floatingPnl = r.status === 'OPEN' ? diff * quantity * contractSize : 0;

  return {
    id: String(r.id),
    accountId: String(r.account_id),
    userId: String(r.user_id),
    symbol: String(r.symbol),
    side,
    status: r.status as 'OPEN' | 'CLOSED',
    quantity,
    lotSize: Number(r.lot_size),
    entryPrice,
    currentPrice: markPrice,
    floatingPnl,
    stopLoss: r.stop_loss !== null ? Number(r.stop_loss) : null,
    takeProfit: r.take_profit !== null ? Number(r.take_profit) : null,
    trailingStopDistance: r.trailing_stop_distance !== null ? Number(r.trailing_stop_distance) : null,
    trailingPeakPrice: r.trailing_peak_price !== null ? Number(r.trailing_peak_price) : null,
    leverage: Number(r.leverage),
    marginUsed: Number(r.margin_used),
    commissionEntry: Number(r.commission_entry),
    commissionExit: Number(r.commission_exit),
    swapFees: Number(r.swap_fees),
    realizedPnl: Number(r.realized_pnl),
    closePrice: r.close_price !== null ? Number(r.close_price) : null,
    closeReason: r.close_reason ? String(r.close_reason) : null,
    openedAt: String(r.opened_at),
    closedAt: r.closed_at ? String(r.closed_at) : null,
    isReplay: Boolean(r.is_replay),
  };
}

function mapOrderRow(r: Record<string, unknown>): Order {
  return {
    id: String(r.id),
    accountId: String(r.account_id),
    userId: String(r.user_id),
    symbol: String(r.symbol),
    side: r.side as OrderSide,
    orderType: r.order_type as OrderType,
    status: r.status as Order['status'],
    quantity: Number(r.quantity),
    lotSize: Number(r.lot_size),
    requestedPrice: r.requested_price !== null ? Number(r.requested_price) : null,
    limitPrice: r.limit_price !== null ? Number(r.limit_price) : null,
    stopPrice: r.stop_price !== null ? Number(r.stop_price) : null,
    trailingDistance: r.trailing_distance !== null ? Number(r.trailing_distance) : null,
    stopLoss: r.stop_loss !== null ? Number(r.stop_loss) : null,
    takeProfit: r.take_profit !== null ? Number(r.take_profit) : null,
    leverage: Number(r.leverage),
    filledPrice: r.filled_price !== null ? Number(r.filled_price) : null,
    slippageApplied: Number(r.slippage_applied),
    commissionPaid: Number(r.commission_paid),
    marginRequired: Number(r.margin_required),
    rejectReason: r.reject_reason ? String(r.reject_reason) : null,
    positionId: r.position_id ? String(r.position_id) : null,
    isReplay: Boolean(r.is_replay),
    replayTs: r.replay_ts !== null ? Number(r.replay_ts) : null,
    createdAt: String(r.created_at),
    executedAt: r.executed_at ? String(r.executed_at) : null,
  };
}

class SimulationEngine {
  private processingTick = false;
  private marginCallAlertedAccounts = new Set<string>();
  private accountSubscribers = new Set<(userId: string, accountId: string) => void>();

  start() {
    marketManager.onQuote((quote) => {
      void this.onQuoteTick(quote);
    });
  }

  onAccountChange(fn: (userId: string, accountId: string) => void): () => void {
    this.accountSubscribers.add(fn);
    return () => this.accountSubscribers.delete(fn);
  }

  private emitAccountChange(userId: string, accountId: string) {
    for (const fn of this.accountSubscribers) {
      try {
        fn(userId, accountId);
      } catch {
        // ignore
      }
    }
  }

  getUserAccounts(userId: string): TradingAccount[] {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM accounts WHERE user_id = ? ORDER BY is_active DESC, created_at ASC')
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map(mapAccountRow);
  }

  getAccountSummary(userId: string, accountId: string, isReplay = false): AccountSummary {
    const db = getDb();
    const accRow = db
      .prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?')
      .get(accountId, userId) as Record<string, unknown> | undefined;
    if (!accRow) throw new Error('Compte virtuel introuvable.');
    const account = mapAccountRow(accRow);

    const openRows = db
      .prepare('SELECT * FROM positions WHERE account_id = ? AND status = ? AND is_replay = ?')
      .all(accountId, 'OPEN', isReplay ? 1 : 0) as Array<Record<string, unknown>>;

    let marginUsed = 0;
    let floatingPnl = 0;
    for (const row of openRows) {
      const asset = marketManager.getAsset(String(row.symbol));
      const quote = isReplay ? undefined : marketManager.getQuote(String(row.symbol));
      const pos = mapPositionRow(row, asset, quote);
      marginUsed += pos.marginUsed;
      floatingPnl += pos.floatingPnl;
    }

    const realizedRow = db
      .prepare(
        'SELECT COALESCE(SUM(net_pnl), 0) as total_realized FROM transactions WHERE account_id = ? AND is_replay = ?',
      )
      .get(accountId, isReplay ? 1 : 0) as { total_realized: number };

    const pendingRow = db
      .prepare('SELECT COUNT(*) as cnt FROM orders WHERE account_id = ? AND status = ? AND is_replay = ?')
      .get(accountId, 'PENDING', isReplay ? 1 : 0) as { cnt: number };

    const equity = account.balance + floatingPnl;
    const freeMargin = equity - marginUsed;
    const marginLevelPct = marginUsed > 0 ? (equity / marginUsed) * 100 : null;

    return {
      account,
      equity,
      marginUsed,
      freeMargin,
      marginLevelPct,
      floatingPnl,
      realizedPnl: Number(realizedRow.total_realized || 0),
      openPositionsCount: openRows.length,
      pendingOrdersCount: Number(pendingRow.cnt || 0),
    };
  }

  getPositions(userId: string, accountId: string, status: 'OPEN' | 'CLOSED' | 'ALL' = 'OPEN', isReplay = false): Position[] {
    const db = getDb();
    let sql = 'SELECT * FROM positions WHERE account_id = ? AND user_id = ? AND is_replay = ?';
    const args: Array<string | number> = [accountId, userId, isReplay ? 1 : 0];
    if (status !== 'ALL') {
      sql += ' AND status = ?';
      args.push(status);
    }
    sql += ' ORDER BY opened_at DESC LIMIT 200';
    const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>;
    return rows.map((r) => {
      const sym = String(r.symbol);
      return mapPositionRow(r, marketManager.getAsset(sym), isReplay ? undefined : marketManager.getQuote(sym));
    });
  }

  getOrders(userId: string, accountId: string, status?: string, isReplay = false): Order[] {
    const db = getDb();
    let sql = 'SELECT * FROM orders WHERE account_id = ? AND user_id = ? AND is_replay = ?';
    const args: Array<string | number> = [accountId, userId, isReplay ? 1 : 0];
    if (status) {
      sql += ' AND status = ?';
      args.push(status);
    }
    sql += ' ORDER BY created_at DESC LIMIT 200';
    const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>;
    return rows.map(mapOrderRow);
  }

  getTransactions(userId: string, accountId?: string, limit = 100, offset = 0, isReplay?: boolean): TransactionRecord[] {
    const db = getDb();
    let sql = 'SELECT * FROM transactions WHERE user_id = ?';
    const args: Array<string | number> = [userId];
    if (accountId) {
      sql += ' AND account_id = ?';
      args.push(accountId);
    }
    if (typeof isReplay === 'boolean') {
      sql += ' AND is_replay = ?';
      args.push(isReplay ? 1 : 0);
    }
    sql += ' ORDER BY closed_at DESC LIMIT ? OFFSET ?';
    args.push(limit, offset);
    const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      accountId: String(r.account_id),
      userId: String(r.user_id),
      positionId: String(r.position_id),
      orderId: r.order_id ? String(r.order_id) : null,
      symbol: String(r.symbol),
      side: r.side as OrderSide,
      orderType: String(r.order_type),
      entryPrice: Number(r.entry_price),
      exitPrice: Number(r.exit_price),
      volume: Number(r.volume),
      fees: Number(r.fees),
      netPnl: Number(r.net_pnl),
      durationSeconds: Number(r.duration_seconds),
      exitReason: String(r.exit_reason),
      openedAt: String(r.opened_at),
      closedAt: String(r.closed_at),
      isReplay: Boolean(r.is_replay),
    }));
  }

  createAccount(params: {
    userId: string;
    name: string;
    accountType: AccountType;
    baseCurrency?: string;
    initialBalance?: number;
    leverage?: number;
  }): TradingAccount {
    const db = getDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const initialBalance = Math.min(1_000_000, Math.max(100, params.initialBalance ?? 10_000));
    const leverage = Math.min(30, Math.max(1, params.leverage ?? 10));
    const baseCurrency = params.baseCurrency || 'USD';

    db.prepare(`
      INSERT INTO accounts (
        id, user_id, name, account_type, base_currency, initial_balance, balance,
        leverage, commission_rate_bps, slippage_bps, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 5.0, 2.0, 0, ?, ?)
    `).run(id, params.userId, params.name, params.accountType, baseCurrency, initialBalance, initialBalance, leverage, now, now);

    const row = db.prepare('SELECT * FROM accounts WHERE id = ?').get(id) as Record<string, unknown>;
    return mapAccountRow(row);
  }

  switchActiveAccount(userId: string, accountId: string) {
    withTx((db) => {
      const target = db.prepare('SELECT id FROM accounts WHERE id = ? AND user_id = ?').get(accountId, userId);
      if (!target) throw new Error('Compte virtuel introuvable.');
      db.prepare('UPDATE accounts SET is_active = 0 WHERE user_id = ?').run(userId);
      db.prepare('UPDATE accounts SET is_active = 1, updated_at = ? WHERE id = ?').run(
        new Date().toISOString(),
        accountId,
      );
    });
  }

  resetAccount(userId: string, accountId: string, newBalance?: number) {
    withTx((db) => {
      const row = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(accountId, userId) as
        | Record<string, unknown>
        | undefined;
      if (!row) throw new Error('Compte introuvable.');
      const resetAmt =
        newBalance && newBalance >= 100 && newBalance <= 1_000_000 ? newBalance : Number(row.initial_balance);
      const now = new Date().toISOString();
      db.prepare("UPDATE positions SET status = 'CLOSED', close_reason = 'RESET_COMPTE', closed_at = ? WHERE account_id = ? AND status = 'OPEN'").run(
        now,
        accountId,
      );
      db.prepare("UPDATE orders SET status = 'CANCELLED' WHERE account_id = ? AND status = 'PENDING'").run(accountId);
      db.prepare('UPDATE accounts SET balance = ?, initial_balance = ?, updated_at = ? WHERE id = ?').run(
        resetAmt,
        resetAmt,
        now,
        accountId,
      );
      this.marginCallAlertedAccounts.delete(accountId);
    });
    this.emitAccountChange(userId, accountId);
  }

  placeOrder(input: PlaceOrderInput): { order: Order; position?: Position; summary: AccountSummary } {
    const isReplay = Boolean(input.isReplay);
    let asset: Asset;
    let quote: Quote;

    if (isReplay) {
      const found = marketManager.getAsset(input.symbol);
      if (!found) throw new Error(`Instrument inconnu : ${input.symbol}`);
      if (!input.replayQuote || input.replayQuote.price <= 0) {
        throw new Error('Donnée historique indisponible à cet instant du Replay.');
      }
      asset = found;
      quote = input.replayQuote;
    } else {
      const check = marketManager.validateLiveExecution(input.symbol);
      if (!check.ok) {
        throw new Error(check.reason);
      }
      asset = check.asset;
      quote = check.quote;
    }

    if (!Number.isFinite(input.lotSize) || input.lotSize < asset.minLot) {
      throw new Error(`Taille minimale pour ${asset.displaySymbol} : ${asset.minLot} lot(s).`);
    }

    const res = withTx((db) => {
      const accRow = db
        .prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?')
        .get(input.accountId, input.userId) as Record<string, unknown> | undefined;
      if (!accRow) throw new Error('Compte de simulation introuvable.');
      const account = mapAccountRow(accRow);

      const leverage = Math.min(asset.maxLeverage, Math.max(1, input.leverage ?? account.leverage));
      const quantity = Number((input.lotSize * asset.contractSize).toFixed(6));
      const now = input.replayTs ? new Date(input.replayTs * 1000).toISOString() : new Date().toISOString();

      // Validate SL & TP geometry relative to side and reference price
      const refPrice =
        input.orderType === 'MARKET' || input.orderType === 'TRAILING_STOP'
          ? input.side === 'BUY'
            ? quote.ask
            : quote.bid
          : input.limitPrice ?? input.stopPrice ?? quote.price;

      if (input.stopLoss != null) {
        if (input.side === 'BUY' && input.stopLoss >= refPrice) {
          throw new Error('Pour un achat (BUY), le Stop Loss doit être strictement inférieur au prix d’entrée.');
        }
        if (input.side === 'SELL' && input.stopLoss <= refPrice) {
          throw new Error('Pour une vente (SELL), le Stop Loss doit être strictement supérieur au prix d’entrée.');
        }
      }
      if (input.takeProfit != null) {
        if (input.side === 'BUY' && input.takeProfit <= refPrice) {
          throw new Error('Pour un achat (BUY), le Take Profit doit être strictement supérieur au prix d’entrée.');
        }
        if (input.side === 'SELL' && input.takeProfit >= refPrice) {
          throw new Error('Pour une vente (SELL), le Take Profit doit être strictement inférieur au prix d’entrée.');
        }
      }

      // Compute current account free margin
      const openRows = db
        .prepare('SELECT * FROM positions WHERE account_id = ? AND status = ? AND is_replay = ?')
        .all(account.id, 'OPEN', isReplay ? 1 : 0) as Array<Record<string, unknown>>;
      let usedMargin = 0;
      let floatingPnl = 0;
      for (const r of openRows) {
        const a = marketManager.getAsset(String(r.symbol));
        const q = isReplay ? (String(r.symbol) === asset.symbol ? quote : undefined) : marketManager.getQuote(String(r.symbol));
        const p = mapPositionRow(r, a, q);
        usedMargin += p.marginUsed;
        floatingPnl += p.floatingPnl;
      }
      const equity = account.balance + floatingPnl;
      const freeMargin = equity - usedMargin;

      const estimatedNotional = quantity * refPrice;
      const marginRequired = estimatedNotional / leverage;
      const estimatedCommission = (estimatedNotional * account.commissionRateBps) / 10000;

      // Reject if margin insufficient
      if (freeMargin < marginRequired + estimatedCommission) {
        const rejId = crypto.randomUUID();
        const reason = `Marge disponible insuffisante (${freeMargin.toFixed(2)} ${account.baseCurrency} dispo vs ${(marginRequired + estimatedCommission).toFixed(2)} requis).`;
        db.prepare(`
          INSERT INTO orders (
            id, account_id, user_id, symbol, side, order_type, status, quantity, lot_size,
            requested_price, limit_price, stop_price, trailing_distance, stop_loss, take_profit,
            leverage, filled_price, slippage_applied, commission_paid, margin_required, reject_reason,
            position_id, is_replay, replay_ts, created_at, executed_at
          ) VALUES (?, ?, ?, ?, ?, ?, 'REJECTED', ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, 0, ?, ?, NULL, ?, ?, ?, NULL)
        `).run(
          rejId,
          account.id,
          input.userId,
          asset.symbol,
          input.side,
          input.orderType,
          quantity,
          input.lotSize,
          refPrice,
          input.limitPrice ?? null,
          input.stopPrice ?? null,
          input.trailingDistance ?? null,
          input.stopLoss ?? null,
          input.takeProfit ?? null,
          leverage,
          marginRequired,
          reason,
          isReplay ? 1 : 0,
          input.replayTs ?? null,
          now,
        );
        createNotification({
          userId: input.userId,
          type: 'ORDER_REJECTED',
          title: 'Ordre refusé — Marge insuffisante',
          message: `${asset.displaySymbol} (${input.side}) : ${reason}`,
          severity: 'warning',
        });
        throw new Error(reason);
      }

      // Check immediate execution vs pending
      const shouldExecuteNow =
        input.orderType === 'MARKET' ||
        input.orderType === 'TRAILING_STOP' ||
        (input.orderType === 'LIMIT' &&
          input.limitPrice != null &&
          ((input.side === 'BUY' && quote.ask <= input.limitPrice) ||
            (input.side === 'SELL' && quote.bid >= input.limitPrice))) ||
        (input.orderType === 'STOP' &&
          input.stopPrice != null &&
          ((input.side === 'BUY' && quote.ask >= input.stopPrice) ||
            (input.side === 'SELL' && quote.bid <= input.stopPrice)));

      if (!shouldExecuteNow) {
        if (input.orderType === 'LIMIT' && input.limitPrice == null) {
          throw new Error('Prix limite requis pour un ordre Limit.');
        }
        if ((input.orderType === 'STOP' || input.orderType === 'STOP_LIMIT') && input.stopPrice == null) {
          throw new Error('Prix Stop requis pour cet ordre.');
        }
        const pendingId = crypto.randomUUID();
        db.prepare(`
          INSERT INTO orders (
            id, account_id, user_id, symbol, side, order_type, status, quantity, lot_size,
            requested_price, limit_price, stop_price, trailing_distance, stop_loss, take_profit,
            leverage, filled_price, slippage_applied, commission_paid, margin_required, reject_reason,
            position_id, is_replay, replay_ts, created_at, executed_at
          ) VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, 0, ?, NULL, NULL, ?, ?, ?, NULL)
        `).run(
          pendingId,
          account.id,
          input.userId,
          asset.symbol,
          input.side,
          input.orderType,
          quantity,
          input.lotSize,
          refPrice,
          input.limitPrice ?? null,
          input.stopPrice ?? null,
          input.trailingDistance ?? null,
          input.stopLoss ?? null,
          input.takeProfit ?? null,
          leverage,
          marginRequired,
          isReplay ? 1 : 0,
          input.replayTs ?? null,
          now,
        );
        const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(pendingId) as Record<string, unknown>;
        return { order: mapOrderRow(orderRow), position: undefined };
      }

      // Execute immediately at Ask/Bid + realistic slippage
      const baseExec = input.side === 'BUY' ? quote.ask : quote.bid;
      const slipFactor = account.slippageBps / 10000;
      const slipDelta = input.orderType === 'LIMIT' ? 0 : baseExec * slipFactor;
      const filledPrice = Number(
        (input.side === 'BUY' ? baseExec + slipDelta : baseExec - slipDelta).toFixed(asset.decimals),
      );
      const actualNotional = quantity * filledPrice;
      const finalMargin = actualNotional / leverage;
      const commission = Number(((actualNotional * account.commissionRateBps) / 10000).toFixed(4));

      const posId = crypto.randomUUID();
      const orderId = crypto.randomUUID();

      let initialSl = input.stopLoss ?? null;
      const trailingDist =
        input.orderType === 'TRAILING_STOP'
          ? Math.max(asset.tickSize, input.trailingDistance ?? filledPrice * 0.01)
          : input.trailingDistance ?? null;
      if (input.orderType === 'TRAILING_STOP' && initialSl == null && trailingDist) {
        initialSl = Number(
          (input.side === 'BUY' ? filledPrice - trailingDist : filledPrice + trailingDist).toFixed(asset.decimals),
        );
      }

      db.prepare(`
        INSERT INTO positions (
          id, account_id, user_id, symbol, side, status, quantity, lot_size, entry_price,
          current_price, stop_loss, take_profit, trailing_stop_distance, trailing_peak_price,
          leverage, margin_used, commission_entry, commission_exit, swap_fees, realized_pnl,
          opened_at, is_replay
        ) VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?)
      `).run(
        posId,
        account.id,
        input.userId,
        asset.symbol,
        input.side,
        quantity,
        input.lotSize,
        filledPrice,
        filledPrice,
        initialSl,
        input.takeProfit ?? null,
        trailingDist,
        filledPrice,
        leverage,
        finalMargin,
        commission,
        now,
        isReplay ? 1 : 0,
      );

      db.prepare(`
        INSERT INTO orders (
          id, account_id, user_id, symbol, side, order_type, status, quantity, lot_size,
          requested_price, limit_price, stop_price, trailing_distance, stop_loss, take_profit,
          leverage, filled_price, slippage_applied, commission_paid, margin_required, reject_reason,
          position_id, is_replay, replay_ts, created_at, executed_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'FILLED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?)
      `).run(
        orderId,
        account.id,
        input.userId,
        asset.symbol,
        input.side,
        input.orderType,
        quantity,
        input.lotSize,
        refPrice,
        input.limitPrice ?? null,
        input.stopPrice ?? null,
        trailingDist,
        initialSl,
        input.takeProfit ?? null,
        leverage,
        filledPrice,
        slipDelta,
        commission,
        finalMargin,
        posId,
        isReplay ? 1 : 0,
        input.replayTs ?? null,
        now,
        now,
      );

      // Deduct entry commission from account balance
      db.prepare('UPDATE accounts SET balance = balance - ?, updated_at = ? WHERE id = ?').run(
        commission,
        now,
        account.id,
      );

      const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
      const posRow = db.prepare('SELECT * FROM positions WHERE id = ?').get(posId) as Record<string, unknown>;

      createNotification({
        userId: input.userId,
        type: 'ORDER_FILLED',
        title: `Ordre ${input.side} exécuté`,
        message: `${asset.displaySymbol} — ${input.lotSize} lot(s) @ ${filledPrice} (Frais: ${commission.toFixed(2)} ${account.baseCurrency})`,
        severity: 'success',
      });
      logAudit({
        userId: input.userId,
        action: 'ORDER_FILLED',
        resourceType: 'position',
        resourceId: posId,
        details: { symbol: asset.symbol, side: input.side, lotSize: input.lotSize, filledPrice, isReplay },
      });

      return {
        order: mapOrderRow(orderRow),
        position: mapPositionRow(posRow, asset, quote),
      };
    });

    this.emitAccountChange(input.userId, input.accountId);
    const summary = this.getAccountSummary(input.userId, input.accountId, isReplay);
    return { ...res, summary };
  }

  cancelPendingOrder(userId: string, orderId: string) {
    withTx((db) => {
      const row = db
        .prepare("SELECT id, account_id FROM orders WHERE id = ? AND user_id = ? AND status = 'PENDING'")
        .get(orderId, userId) as { id: string; account_id: string } | undefined;
      if (!row) throw new Error('Ordre en attente introuvable.');
      db.prepare("UPDATE orders SET status = 'CANCELLED' WHERE id = ?").run(orderId);
      this.emitAccountChange(userId, row.account_id);
    });
  }

  modifyPosition(params: {
    userId: string;
    positionId: string;
    stopLoss?: number | null;
    takeProfit?: number | null;
    trailingStopDistance?: number | null;
  }): Position {
    const updated = withTx((db) => {
      const row = db
        .prepare("SELECT * FROM positions WHERE id = ? AND user_id = ? AND status = 'OPEN'")
        .get(params.positionId, params.userId) as Record<string, unknown> | undefined;
      if (!row) throw new Error('Position ouverte introuvable.');
      const side = row.side as OrderSide;
      const curPrice = Number(row.current_price);
      if (params.stopLoss !== undefined && params.stopLoss !== null) {
        if (side === 'BUY' && params.stopLoss >= curPrice) {
          throw new Error('Le Stop Loss d’un achat doit être inférieur au prix actuel.');
        }
        if (side === 'SELL' && params.stopLoss <= curPrice) {
          throw new Error('Le Stop Loss d’une vente doit être supérieur au prix actuel.');
        }
      }
      if (params.takeProfit !== undefined && params.takeProfit !== null) {
        if (side === 'BUY' && params.takeProfit <= curPrice) {
          throw new Error('Le Take Profit d’un achat doit être supérieur au prix actuel.');
        }
        if (side === 'SELL' && params.takeProfit >= curPrice) {
          throw new Error('Le Take Profit d’une vente doit être inférieur au prix actuel.');
        }
      }
      db.prepare(`
        UPDATE positions
        SET stop_loss = COALESCE(?, stop_loss),
            take_profit = COALESCE(?, take_profit),
            trailing_stop_distance = ?
        WHERE id = ?
      `).run(
        params.stopLoss === undefined ? Number(row.stop_loss) : params.stopLoss,
        params.takeProfit === undefined ? Number(row.take_profit) : params.takeProfit,
        params.trailingStopDistance === undefined
          ? row.trailing_stop_distance !== null
            ? Number(row.trailing_stop_distance)
            : null
          : params.trailingStopDistance,
        params.positionId,
      );
      if (params.stopLoss === null) {
        db.prepare('UPDATE positions SET stop_loss = NULL WHERE id = ?').run(params.positionId);
      }
      if (params.takeProfit === null) {
        db.prepare('UPDATE positions SET take_profit = NULL WHERE id = ?').run(params.positionId);
      }
      const after = db.prepare('SELECT * FROM positions WHERE id = ?').get(params.positionId) as Record<string, unknown>;
      return mapPositionRow(
        after,
        marketManager.getAsset(String(after.symbol)),
        marketManager.getQuote(String(after.symbol)),
      );
    });
    this.emitAccountChange(params.userId, updated.accountId);
    return updated;
  }

  closePosition(params: {
    userId: string;
    positionId: string;
    partialLotSize?: number;
    reason?: string;
    overrideExitQuote?: Quote;
    overrideTimestampIso?: string;
  }): { closedTransaction: TransactionRecord; remainingPosition: Position | null; summary: AccountSummary } {
    let accId = '';
    let isReplayFlag = false;

    const result = withTx((db) => {
      const row = db
        .prepare("SELECT * FROM positions WHERE id = ? AND user_id = ? AND status = 'OPEN'")
        .get(params.positionId, params.userId) as Record<string, unknown> | undefined;
      if (!row) throw new Error('Position ouverte introuvable.');

      const isReplay = Boolean(row.is_replay);
      isReplayFlag = isReplay;
      accId = String(row.account_id);
      const symbol = String(row.symbol);
      const asset = marketManager.getAsset(symbol);
      if (!asset) throw new Error(`Instrument inconnu : ${symbol}`);

      let quote: Quote;
      if (params.overrideExitQuote) {
        quote = params.overrideExitQuote;
      } else {
        const check = marketManager.validateLiveExecution(symbol);
        if (!check.ok) throw new Error(check.reason);
        quote = check.quote;
      }

      const accRow = db.prepare('SELECT * FROM accounts WHERE id = ?').get(accId) as Record<string, unknown>;
      const account = mapAccountRow(accRow);

      const fullLot = Number(row.lot_size);
      const closeLot =
        params.partialLotSize && params.partialLotSize > 0 && params.partialLotSize < fullLot
          ? Number(params.partialLotSize.toFixed(6))
          : fullLot;
      const ratio = closeLot / fullLot;
      const closeQty = Number((Number(row.quantity) * ratio).toFixed(6));

      const side = row.side as OrderSide;
      const entryPrice = Number(row.entry_price);
      const baseClose = side === 'BUY' ? quote.bid : quote.ask;
      const slipDelta = baseClose * (account.slippageBps / 10000);
      const exitPrice = Number((side === 'BUY' ? baseClose - slipDelta : baseClose + slipDelta).toFixed(asset.decimals));

      const priceDiff = side === 'BUY' ? exitPrice - entryPrice : entryPrice - exitPrice;
      const grossPnl = priceDiff * closeQty;
      const exitCommission = Number(((closeQty * exitPrice * account.commissionRateBps) / 10000).toFixed(4));
      const entryCommPortion = Number(row.commission_entry) * ratio;
      const netPnlAfterAllFees = grossPnl - exitCommission;
      const totalFeesDisplayed = entryCommPortion + exitCommission;

      const closedAt = params.overrideTimestampIso || new Date().toISOString();
      const openedAt = String(row.opened_at);
      const durationSeconds = Math.max(
        1,
        Math.round((new Date(closedAt).getTime() - new Date(openedAt).getTime()) / 1000),
      );
      const exitReason = params.reason || (ratio < 1 ? 'FERMETURE_PARTIELLE' : 'FERMETURE_MANUELLE');

      const txId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO transactions (
          id, account_id, user_id, position_id, order_id, symbol, side, order_type,
          entry_price, exit_price, volume, fees, net_pnl, duration_seconds, exit_reason,
          opened_at, closed_at, is_replay
        ) VALUES (?, ?, ?, ?, NULL, ?, ?, 'MARKET', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        txId,
        account.id,
        params.userId,
        params.positionId,
        symbol,
        side,
        entryPrice,
        exitPrice,
        closeLot,
        totalFeesDisplayed,
        grossPnl - totalFeesDisplayed,
        durationSeconds,
        exitReason,
        openedAt,
        closedAt,
        isReplay ? 1 : 0,
      );

      // Update balance (entry commission was already subtracted at open, so add grossPnl - exitCommission)
      db.prepare('UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?').run(
        netPnlAfterAllFees,
        closedAt,
        account.id,
      );

      let remainingPosition: Position | null = null;
      if (ratio >= 0.9999) {
        db.prepare(`
          UPDATE positions
          SET status = 'CLOSED', current_price = ?, close_price = ?, close_reason = ?,
              commission_exit = commission_exit + ?, realized_pnl = realized_pnl + ?, closed_at = ?
          WHERE id = ?
        `).run(exitPrice, exitPrice, exitReason, exitCommission, grossPnl - totalFeesDisplayed, closedAt, params.positionId);
      } else {
        const remLot = Number((fullLot - closeLot).toFixed(6));
        const remQty = Number((Number(row.quantity) - closeQty).toFixed(6));
        const remMargin = Number(row.margin_used) * (1 - ratio);
        const remEntryComm = Number(row.commission_entry) * (1 - ratio);
        db.prepare(`
          UPDATE positions
          SET lot_size = ?, quantity = ?, margin_used = ?, commission_entry = ?,
              commission_exit = commission_exit + ?, realized_pnl = realized_pnl + ?, current_price = ?
          WHERE id = ?
        `).run(
          remLot,
          remQty,
          remMargin,
          remEntryComm,
          exitCommission,
          grossPnl - totalFeesDisplayed,
          exitPrice,
          params.positionId,
        );
        const remRow = db.prepare('SELECT * FROM positions WHERE id = ?').get(params.positionId) as Record<string, unknown>;
        remainingPosition = mapPositionRow(remRow, asset, quote);
      }

      const netDisplay = grossPnl - totalFeesDisplayed;
      createNotification({
        userId: params.userId,
        type:
          exitReason === 'STOP_LOSS'
            ? 'STOP_LOSS_HIT'
            : exitReason === 'TAKE_PROFIT'
              ? 'TAKE_PROFIT_HIT'
              : exitReason === 'LIQUIDATION_STOP_OUT'
                ? 'MARGIN_LIQUIDATION'
                : 'POSITION_CLOSED',
        title: `Position clôturée (${exitReason})`,
        message: `${asset.displaySymbol} ${side} ${closeLot} lot(s) @ ${exitPrice} → Résultat net : ${netDisplay >= 0 ? '+' : ''}${netDisplay.toFixed(2)} ${account.baseCurrency}`,
        severity: exitReason === 'LIQUIDATION_STOP_OUT' ? 'error' : netDisplay >= 0 ? 'success' : 'warning',
      });

      const txRow = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txId) as Record<string, unknown>;
      return {
        closedTransaction: {
          id: String(txRow.id),
          accountId: String(txRow.account_id),
          userId: String(txRow.user_id),
          positionId: String(txRow.position_id),
          orderId: null,
          symbol: String(txRow.symbol),
          side: txRow.side as OrderSide,
          orderType: String(txRow.order_type),
          entryPrice: Number(txRow.entry_price),
          exitPrice: Number(txRow.exit_price),
          volume: Number(txRow.volume),
          fees: Number(txRow.fees),
          netPnl: Number(txRow.net_pnl),
          durationSeconds: Number(txRow.duration_seconds),
          exitReason: String(txRow.exit_reason),
          openedAt: String(txRow.opened_at),
          closedAt: String(txRow.closed_at),
          isReplay,
        },
        remainingPosition,
      };
    });

    this.emitAccountChange(params.userId, accId);
    const summary = this.getAccountSummary(params.userId, accId, isReplayFlag);
    return { ...result, summary };
  }

  /**
   * Authoritative tick processor: checks pending orders, trailing stops, SL/TP triggers, and Margin Stop-Out!
   */
  public onQuoteTick(quote: Quote, isReplay = false, replayTs?: number) {
    if (this.processingTick && !isReplay) return;
    if (quote.freshness === 'UNAVAILABLE' || quote.price <= 0) return;

    this.processingTick = true;
    try {
      const db = getDb();
      const asset = marketManager.getAsset(quote.symbol);
      if (!asset) return;

      // 1. Trigger PENDING orders for this symbol
      const pendingOrders = db
        .prepare("SELECT * FROM orders WHERE symbol = ? AND status = 'PENDING' AND is_replay = ?")
        .all(quote.symbol, isReplay ? 1 : 0) as Array<Record<string, unknown>>;

      for (const ord of pendingOrders) {
        const side = ord.side as OrderSide;
        const type = ord.order_type as OrderType;
        const limitPrice = ord.limit_price !== null ? Number(ord.limit_price) : null;
        const stopPrice = ord.stop_price !== null ? Number(ord.stop_price) : null;

        let triggered = false;
        if (type === 'LIMIT' && limitPrice != null) {
          triggered = side === 'BUY' ? quote.ask <= limitPrice : quote.bid >= limitPrice;
        } else if (type === 'STOP' && stopPrice != null) {
          triggered = side === 'BUY' ? quote.ask >= stopPrice : quote.bid <= stopPrice;
        } else if (type === 'STOP_LIMIT' && stopPrice != null && limitPrice != null) {
          const stopHit = side === 'BUY' ? quote.ask >= stopPrice : quote.bid <= stopPrice;
          if (stopHit) {
            triggered = side === 'BUY' ? quote.ask <= limitPrice : quote.bid >= limitPrice;
          }
        }

        if (triggered) {
          try {
            this.fillPendingOrder(String(ord.id), quote, asset, replayTs);
          } catch {
            // handled inside fillPendingOrder
          }
        }
      }

      // 2. Monitor OPEN positions for SL, TP, Trailing Stop & current_price
      const openPositions = db
        .prepare("SELECT * FROM positions WHERE symbol = ? AND status = 'OPEN' AND is_replay = ?")
        .all(quote.symbol, isReplay ? 1 : 0) as Array<Record<string, unknown>>;

      const affectedAccounts = new Map<string, string>(); // accountId -> userId

      for (const p of openPositions) {
        const posId = String(p.id);
        const userId = String(p.user_id);
        const accountId = String(p.account_id);
        affectedAccounts.set(accountId, userId);

        const side = p.side as OrderSide;
        const markPrice = side === 'BUY' ? quote.bid : quote.ask;
        let stopLoss = p.stop_loss !== null ? Number(p.stop_loss) : null;
        const takeProfit = p.take_profit !== null ? Number(p.take_profit) : null;
        const trailDist = p.trailing_stop_distance !== null ? Number(p.trailing_stop_distance) : null;
        let peakPrice = p.trailing_peak_price !== null ? Number(p.trailing_peak_price) : Number(p.entry_price);

        // Update trailing stop dynamically when price reaches new favorable peak
        if (trailDist && trailDist > 0) {
          if (side === 'BUY' && markPrice > peakPrice) {
            peakPrice = markPrice;
            const candidateSl = Number((peakPrice - trailDist).toFixed(asset.decimals));
            if (stopLoss === null || candidateSl > stopLoss) stopLoss = candidateSl;
          } else if (side === 'SELL' && markPrice < peakPrice) {
            peakPrice = markPrice;
            const candidateSl = Number((peakPrice + trailDist).toFixed(asset.decimals));
            if (stopLoss === null || candidateSl < stopLoss) stopLoss = candidateSl;
          }
        }

        db.prepare(
          'UPDATE positions SET current_price = ?, stop_loss = ?, trailing_peak_price = ? WHERE id = ?',
        ).run(markPrice, stopLoss, peakPrice, posId);

        // Check Stop Loss & Take Profit (realistic execution at actual market Bid/Ask — NOT guaranteed SL price on gap!)
        const slHit = stopLoss !== null && (side === 'BUY' ? markPrice <= stopLoss : markPrice >= stopLoss);
        const tpHit = takeProfit !== null && (side === 'BUY' ? markPrice >= takeProfit : markPrice <= takeProfit);

        if (slHit) {
          this.closePosition({
            userId,
            positionId: posId,
            reason: 'STOP_LOSS',
            overrideExitQuote: quote,
            overrideTimestampIso: replayTs ? new Date(replayTs * 1000).toISOString() : undefined,
          });
        } else if (tpHit) {
          this.closePosition({
            userId,
            positionId: posId,
            reason: 'TAKE_PROFIT',
            overrideExitQuote: quote,
            overrideTimestampIso: replayTs ? new Date(replayTs * 1000).toISOString() : undefined,
          });
        }
      }

      // 3. Check Margin Call & Liquidation Stop-Out on affected accounts
      for (const [accountId, userId] of affectedAccounts.entries()) {
        this.checkMarginHealth(userId, accountId, isReplay, quote, replayTs);
      }
    } finally {
      this.processingTick = false;
    }
  }

  private fillPendingOrder(orderId: string, quote: Quote, asset: Asset, replayTs?: number) {
    withTx((db) => {
      const ord = db.prepare("SELECT * FROM orders WHERE id = ? AND status = 'PENDING'").get(orderId) as
        | Record<string, unknown>
        | undefined;
      if (!ord) return;
      const account = mapAccountRow(
        db.prepare('SELECT * FROM accounts WHERE id = ?').get(String(ord.account_id)) as Record<string, unknown>,
      );
      const side = ord.side as OrderSide;
      const isReplay = Boolean(ord.is_replay);
      const quantity = Number(ord.quantity);
      const leverage = Number(ord.leverage);
      const baseExec = side === 'BUY' ? quote.ask : quote.bid;
      const slipDelta = ord.order_type === 'LIMIT' ? 0 : baseExec * (account.slippageBps / 10000);
      const filledPrice = Number((side === 'BUY' ? baseExec + slipDelta : baseExec - slipDelta).toFixed(asset.decimals));
      const notional = quantity * filledPrice;
      const marginReq = notional / leverage;
      const commission = Number(((notional * account.commissionRateBps) / 10000).toFixed(4));
      const now = replayTs ? new Date(replayTs * 1000).toISOString() : new Date().toISOString();

      const summary = this.getAccountSummary(String(ord.user_id), account.id, isReplay);
      if (summary.freeMargin < marginReq + commission) {
        db.prepare("UPDATE orders SET status = 'REJECTED', reject_reason = ? WHERE id = ?").run(
          'Marge insuffisante au déclenchement de l’ordre différé',
          orderId,
        );
        createNotification({
          userId: String(ord.user_id),
          type: 'ORDER_REJECTED',
          title: 'Ordre différé rejeté',
          message: `${asset.displaySymbol} : marge insuffisante au moment du déclenchement.`,
          severity: 'warning',
        });
        return;
      }

      const posId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO positions (
          id, account_id, user_id, symbol, side, status, quantity, lot_size, entry_price,
          current_price, stop_loss, take_profit, trailing_stop_distance, trailing_peak_price,
          leverage, margin_used, commission_entry, commission_exit, swap_fees, realized_pnl,
          opened_at, is_replay
        ) VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?)
      `).run(
        posId,
        account.id,
        String(ord.user_id),
        asset.symbol,
        side,
        quantity,
        Number(ord.lot_size),
        filledPrice,
        filledPrice,
        ord.stop_loss !== null ? Number(ord.stop_loss) : null,
        ord.take_profit !== null ? Number(ord.take_profit) : null,
        ord.trailing_distance !== null ? Number(ord.trailing_distance) : null,
        filledPrice,
        leverage,
        marginReq,
        commission,
        now,
        isReplay ? 1 : 0,
      );

      db.prepare(`
        UPDATE orders
        SET status = 'FILLED', filled_price = ?, slippage_applied = ?, commission_paid = ?,
            margin_required = ?, position_id = ?, executed_at = ?
        WHERE id = ?
      `).run(filledPrice, slipDelta, commission, marginReq, posId, now, orderId);

      db.prepare('UPDATE accounts SET balance = balance - ?, updated_at = ? WHERE id = ?').run(
        commission,
        now,
        account.id,
      );

      createNotification({
        userId: String(ord.user_id),
        type: 'ORDER_FILLED',
        title: `Ordre ${ord.order_type} déclenché`,
        message: `${asset.displaySymbol} ${side} exécuté @ ${filledPrice}`,
        severity: 'success',
      });
    });
  }

  private checkMarginHealth(
    userId: string,
    accountId: string,
    isReplay: boolean,
    triggerQuote: Quote,
    replayTs?: number,
  ) {
    const db = getDb();
    const summary = this.getAccountSummary(userId, accountId, isReplay);
    if (summary.marginLevelPct === null) return;

    const mcRow = db.prepare("SELECT value_json FROM simulator_config WHERE key = 'margin_call_level_pct'").get() as
      | { value_json: string }
      | undefined;
    const soRow = db.prepare("SELECT value_json FROM simulator_config WHERE key = 'stop_out_level_pct'").get() as
      | { value_json: string }
      | undefined;
    const marginCallLevel = mcRow ? Number(JSON.parse(mcRow.value_json)) : 100;
    const stopOutLevel = soRow ? Number(JSON.parse(soRow.value_json)) : 50;

    if (summary.marginLevelPct <= stopOutLevel) {
      const positions = this.getPositions(userId, accountId, 'OPEN', isReplay);
      // Close worst position first until margin recovers or all closed
      positions.sort((a, b) => a.floatingPnl - b.floatingPnl);
      if (positions.length > 0) {
        const worst = positions[0];
        const q = worst.symbol === triggerQuote.symbol ? triggerQuote : marketManager.getQuote(worst.symbol);
        if (q) {
          this.closePosition({
            userId,
            positionId: worst.id,
            reason: 'LIQUIDATION_STOP_OUT',
            overrideExitQuote: q,
            overrideTimestampIso: replayTs ? new Date(replayTs * 1000).toISOString() : undefined,
          });
        }
      }
    } else if (summary.marginLevelPct <= marginCallLevel && !this.marginCallAlertedAccounts.has(accountId)) {
      this.marginCallAlertedAccounts.add(accountId);
      createNotification({
        userId,
        type: 'MARGIN_CALL',
        title: 'Appel de marge critique',
        message: `Niveau de marge à ${summary.marginLevelPct.toFixed(1)} % (seuil ${marginCallLevel} %). Liquidation automatique à ${stopOutLevel} %.`,
        severity: 'error',
      });
    } else if (summary.marginLevelPct > marginCallLevel + 15) {
      this.marginCallAlertedAccounts.delete(accountId);
    }
  }
}

export const simulationEngine = new SimulationEngine();
