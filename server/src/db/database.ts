import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
  const db = new DatabaseSync(config.dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA synchronous = NORMAL;
  `);
  initSchema(db);
  dbInstance = db;
  return db;
}

export function setDbForTesting(db: DatabaseSync) {
  initSchema(db);
  dbInstance = db;
}

export function withTx<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback failure if already rolled back
    }
    throw err;
  }
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      email_verified INTEGER NOT NULL DEFAULT 0,
      email_verification_token TEXT,
      reset_token TEXT,
      reset_token_expires_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      trading_level TEXT,
      has_traded_before INTEGER,
      preferred_markets_json TEXT NOT NULL DEFAULT '[]',
      learning_goal TEXT,
      weekly_time_commitment TEXT,
      recommended_track TEXT,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      theme TEXT NOT NULL DEFAULT 'dark',
      language TEXT NOT NULL DEFAULT 'fr',
      timezone TEXT NOT NULL DEFAULT 'Europe/Paris',
      display_currency TEXT NOT NULL DEFAULT 'USD',
      text_size TEXT NOT NULL DEFAULT 'md',
      terminal_layout_json TEXT NOT NULL DEFAULT '{}',
      chart_preferences_json TEXT NOT NULL DEFAULT '{"upColor":"#10b981","downColor":"#ef4444","showGrid":true,"showVolume":true,"chartType":"candles"}',
      simulation_preferences_json TEXT NOT NULL DEFAULT '{"confirmOrders":true,"defaultLeverage":10,"defaultRiskPct":1}',
      notification_preferences_json TEXT NOT NULL DEFAULT '{"inApp":true,"emailDigest":false,"orderAlerts":true,"marketAlerts":true}',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      user_agent TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS login_history (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      email TEXT NOT NULL,
      success INTEGER NOT NULL,
      ip_address TEXT NOT NULL,
      user_agent TEXT NOT NULL,
      reason TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_login_history_user ON login_history(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      level TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      module_number INTEGER NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      level TEXT NOT NULL,
      estimated_minutes INTEGER NOT NULL DEFAULT 45,
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      lesson_number INTEGER NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content_json TEXT NOT NULL,
      illustration_json TEXT NOT NULL,
      video_url TEXT,
      simulator_exercise_id TEXT,
      estimated_minutes INTEGER NOT NULL DEFAULT 15,
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id, sort_order);

    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      pass_score INTEGER NOT NULL DEFAULT 70,
      is_module_exam INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      prompt TEXT NOT NULL,
      question_type TEXT NOT NULL DEFAULT 'single',
      explanation TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      quiz_score INTEGER,
      quiz_attempts INTEGER NOT NULL DEFAULT 0,
      last_answers_json TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS exam_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      module_id TEXT NOT NULL,
      score INTEGER NOT NULL,
      passed INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guided_exercises (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      symbol TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      instructions TEXT NOT NULL,
      hint TEXT NOT NULL,
      expected_target_json TEXT NOT NULL,
      lesson_slug TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guided_exercise_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES guided_exercises(id) ON DELETE CASCADE,
      passed INTEGER NOT NULL,
      score INTEGER NOT NULL,
      feedback TEXT NOT NULL,
      submission_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      account_type TEXT NOT NULL DEFAULT 'debutant',
      base_currency TEXT NOT NULL DEFAULT 'USD',
      initial_balance REAL NOT NULL,
      balance REAL NOT NULL,
      leverage INTEGER NOT NULL DEFAULT 10,
      commission_rate_bps REAL NOT NULL DEFAULT 5.0,
      slippage_bps REAL NOT NULL DEFAULT 2.0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);

    CREATE TABLE IF NOT EXISTS assets (
      symbol TEXT PRIMARY KEY,
      display_symbol TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      provider TEXT NOT NULL,
      provider_symbol TEXT NOT NULL,
      base_currency TEXT NOT NULL,
      quote_currency TEXT NOT NULL,
      tick_size REAL NOT NULL,
      decimals INTEGER NOT NULL,
      min_lot REAL NOT NULL,
      lot_step REAL NOT NULL,
      contract_size REAL NOT NULL,
      pip_size REAL NOT NULL,
      default_spread_bps REAL NOT NULL,
      max_leverage INTEGER NOT NULL,
      supported_timeframes_json TEXT NOT NULL,
      trading_hours_desc TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS market_data (
      symbol TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      ts INTEGER NOT NULL,
      open REAL NOT NULL,
      high REAL NOT NULL,
      low REAL NOT NULL,
      close REAL NOT NULL,
      volume REAL NOT NULL,
      source TEXT NOT NULL,
      freshness TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (symbol, timeframe, ts)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol TEXT NOT NULL,
      side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
      order_type TEXT NOT NULL CHECK (order_type IN ('MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT', 'TRAILING_STOP')),
      status TEXT NOT NULL CHECK (status IN ('PENDING', 'FILLED', 'REJECTED', 'CANCELLED')),
      quantity REAL NOT NULL,
      lot_size REAL NOT NULL,
      requested_price REAL,
      limit_price REAL,
      stop_price REAL,
      trailing_distance REAL,
      stop_loss REAL,
      take_profit REAL,
      leverage INTEGER NOT NULL,
      filled_price REAL,
      slippage_applied REAL NOT NULL DEFAULT 0,
      commission_paid REAL NOT NULL DEFAULT 0,
      margin_required REAL NOT NULL DEFAULT 0,
      reject_reason TEXT,
      position_id TEXT,
      is_replay INTEGER NOT NULL DEFAULT 0,
      replay_ts INTEGER,
      created_at TEXT NOT NULL,
      executed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_orders_account_status ON orders(account_id, status);

    CREATE TABLE IF NOT EXISTS positions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol TEXT NOT NULL,
      side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
      status TEXT NOT NULL CHECK (status IN ('OPEN', 'CLOSED')),
      quantity REAL NOT NULL,
      lot_size REAL NOT NULL,
      entry_price REAL NOT NULL,
      current_price REAL NOT NULL,
      stop_loss REAL,
      take_profit REAL,
      trailing_stop_distance REAL,
      trailing_peak_price REAL,
      leverage INTEGER NOT NULL,
      margin_used REAL NOT NULL,
      commission_entry REAL NOT NULL DEFAULT 0,
      commission_exit REAL NOT NULL DEFAULT 0,
      swap_fees REAL NOT NULL DEFAULT 0,
      realized_pnl REAL NOT NULL DEFAULT 0,
      close_price REAL,
      close_reason TEXT,
      opened_at TEXT NOT NULL,
      closed_at TEXT,
      is_replay INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_positions_account_status ON positions(account_id, status);

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      position_id TEXT NOT NULL,
      order_id TEXT,
      symbol TEXT NOT NULL,
      side TEXT NOT NULL,
      order_type TEXT NOT NULL,
      entry_price REAL NOT NULL,
      exit_price REAL NOT NULL,
      volume REAL NOT NULL,
      fees REAL NOT NULL,
      net_pnl REAL NOT NULL,
      duration_seconds INTEGER NOT NULL,
      exit_reason TEXT NOT NULL,
      opened_at TEXT NOT NULL,
      closed_at TEXT NOT NULL,
      is_replay INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_transactions_user_closed ON transactions(user_id, closed_at DESC);

    CREATE TABLE IF NOT EXISTS trading_journal (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      account_id TEXT,
      transaction_id TEXT,
      position_id TEXT,
      symbol TEXT NOT NULL,
      side TEXT,
      entry_reason TEXT NOT NULL DEFAULT '',
      strategy_used TEXT NOT NULL DEFAULT '',
      signal_identified TEXT NOT NULL DEFAULT '',
      planned_risk TEXT NOT NULL DEFAULT '',
      target_goal TEXT NOT NULL DEFAULT '',
      emotional_state TEXT NOT NULL DEFAULT 'calme',
      what_went_well TEXT NOT NULL DEFAULT '',
      what_to_avoid TEXT NOT NULL DEFAULT '',
      personal_notes TEXT NOT NULL DEFAULT '',
      chart_snapshot_data TEXT,
      tags_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chart_drawings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      tool_type TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_watchlists (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      symbols_json TEXT NOT NULL DEFAULT '[]',
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS backtests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      strategy_id TEXT NOT NULL,
      params_json TEXT NOT NULL,
      initial_capital REAL NOT NULL,
      commission_bps REAL NOT NULL,
      slippage_bps REAL NOT NULL,
      stop_loss_pct REAL NOT NULL,
      take_profit_pct REAL NOT NULL,
      total_trades INTEGER NOT NULL,
      win_rate REAL NOT NULL,
      profit_factor REAL NOT NULL,
      net_profit REAL NOT NULL,
      max_drawdown_pct REAL NOT NULL,
      expectancy REAL NOT NULL,
      equity_curve_json TEXT NOT NULL,
      trades_json TEXT NOT NULL,
      walk_forward_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      target_metric TEXT NOT NULL,
      target_value REAL NOT NULL,
      points INTEGER NOT NULL,
      badge_icon TEXT NOT NULL,
      badge_name TEXT NOT NULL,
      rules_json TEXT NOT NULL DEFAULT '{}',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS user_challenges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
      progress_value REAL NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      UNIQUE(user_id, challenge_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'info',
      read INTEGER NOT NULL DEFAULT 0,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      actor_email TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS simulator_config (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_quiz_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      score INTEGER NOT NULL,
      passed INTEGER NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_lesson_quiz_attempts_user ON lesson_quiz_attempts(user_id, created_at DESC);
  `);

  // Idempotent column migrations for upgraded Academy textbook structure
  const migrations = [
    "ALTER TABLE modules ADD COLUMN meta_json TEXT NOT NULL DEFAULT '{}'",
    'ALTER TABLE lessons ADD COLUMN chapter_number INTEGER NOT NULL DEFAULT 1',
    "ALTER TABLE lessons ADD COLUMN chapter_title TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE lessons ADD COLUMN difficulty_level TEXT NOT NULL DEFAULT 'debutant_absolu'",
    'ALTER TABLE progress ADD COLUMN reading_pct INTEGER NOT NULL DEFAULT 0',
    "ALTER TABLE progress ADD COLUMN highlights_json TEXT NOT NULL DEFAULT '[]'",
    "ALTER TABLE progress ADD COLUMN exercises_passed_json TEXT NOT NULL DEFAULT '{}'",
    "ALTER TABLE progress ADD COLUMN open_answers_json TEXT NOT NULL DEFAULT '{}'",
  ];
  for (const sql of migrations) {
    try {
      db.exec(sql);
    } catch {
      // column already exists
    }
  }
}
