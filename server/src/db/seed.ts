import crypto from 'node:crypto';
import { getDb, withTx } from './database.js';
import { ASSETS_CATALOG, CHALLENGES_CATALOG, GUIDED_EXERCISES } from './assetsCatalog.js';
import { ALL_ACADEMY_MODULES } from './academyCurriculum/index.js';
import { hashPassword } from '../middleware/auth.js';

export function seedDatabase() {
  const db = getDb();
  const now = new Date().toISOString();

  withTx(() => {
    // 1. Assets catalog
    const upsertAsset = db.prepare(`
      INSERT INTO assets (
        symbol, display_symbol, name, category, provider, provider_symbol,
        base_currency, quote_currency, tick_size, decimals, min_lot, lot_step,
        contract_size, pip_size, default_spread_bps, max_leverage,
        supported_timeframes_json, trading_hours_desc, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(symbol) DO UPDATE SET
        display_symbol = excluded.display_symbol,
        name = excluded.name,
        category = excluded.category,
        provider = excluded.provider,
        provider_symbol = excluded.provider_symbol,
        tick_size = excluded.tick_size,
        decimals = excluded.decimals,
        min_lot = excluded.min_lot,
        lot_step = excluded.lot_step,
        contract_size = excluded.contract_size,
        pip_size = excluded.pip_size,
        default_spread_bps = excluded.default_spread_bps,
        max_leverage = excluded.max_leverage,
        supported_timeframes_json = excluded.supported_timeframes_json,
        trading_hours_desc = excluded.trading_hours_desc
    `);

    for (const a of ASSETS_CATALOG) {
      upsertAsset.run(
        a.symbol,
        a.displaySymbol,
        a.name,
        a.category,
        a.provider,
        a.providerSymbol,
        a.baseCurrency,
        a.quoteCurrency,
        a.tickSize,
        a.decimals,
        a.minLot,
        a.lotStep,
        a.contractSize,
        a.pipSize,
        a.defaultSpreadBps,
        a.maxLeverage,
        JSON.stringify(a.supportedTimeframes),
        a.tradingHoursDesc,
        a.active ? 1 : 0,
      );
    }

    // 2. Main Academy Course
    const courseId = 'course-meridian-complete';
    db.prepare(`
      INSERT INTO courses (id, slug, title, description, level, sort_order, published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(slug) DO UPDATE SET title = excluded.title, description = excluded.description
    `).run(
      courseId,
      'formation-complete-trading-meridian',
      'Cursus Complet Meridian — De Zéro au Trading Institutionnel',
      'Une académie professionnelle en 6 niveaux et 10 modules progressifs reliant cours approfondis, illustrations pédagogiques, exercices chiffrés, études de cas et simulateur temps réel.',
      'debutant',
      1,
      now,
    );

    const allModules = ALL_ACADEMY_MODULES;

    for (const mod of allModules) {
      const modId = `mod-${mod.moduleNumber}`;
      db.prepare(`
        INSERT INTO modules (id, course_id, module_number, slug, title, subtitle, description, level, estimated_minutes, sort_order, published, meta_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(id) DO UPDATE SET
          slug = excluded.slug,
          title = excluded.title,
          subtitle = excluded.subtitle,
          description = excluded.description,
          level = excluded.level,
          estimated_minutes = excluded.estimated_minutes,
          sort_order = excluded.sort_order,
          meta_json = excluded.meta_json
      `).run(
        modId,
        courseId,
        mod.moduleNumber,
        mod.slug,
        mod.title,
        mod.subtitle,
        mod.description,
        mod.level,
        mod.estimatedMinutes,
        mod.moduleNumber,
        JSON.stringify(mod.meta ?? {}),
      );

      // Build keep-list of lesson IDs for this module and avoid slug collisions when upgrading existing DBs
      const keepLessonIds = new Set<string>();
      for (const les of mod.lessons) {
        const lesId = `les-${mod.moduleNumber}-${les.lessonNumber}`;
        keepLessonIds.add(lesId);
        // If an older row with a different id holds this slug, move it aside to avoid UNIQUE error
        db.prepare('UPDATE lessons SET slug = ? WHERE slug = ? AND id != ?').run(
          `legacy-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${les.slug}`,
          les.slug,
          lesId,
        );
      }

      for (const les of mod.lessons) {
        const lesId = `les-${mod.moduleNumber}-${les.lessonNumber}`;
        db.prepare(`
          INSERT INTO lessons (
            id, module_id, lesson_number, chapter_number, chapter_title, difficulty_level,
            slug, title, summary, content_json, illustration_json, video_url,
            simulator_exercise_id, estimated_minutes, sort_order, published
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 1)
          ON CONFLICT(id) DO UPDATE SET
            module_id = excluded.module_id,
            lesson_number = excluded.lesson_number,
            chapter_number = excluded.chapter_number,
            chapter_title = excluded.chapter_title,
            difficulty_level = excluded.difficulty_level,
            slug = excluded.slug,
            title = excluded.title,
            summary = excluded.summary,
            content_json = excluded.content_json,
            illustration_json = excluded.illustration_json,
            simulator_exercise_id = excluded.simulator_exercise_id,
            estimated_minutes = excluded.estimated_minutes,
            sort_order = excluded.sort_order,
            published = 1
        `).run(
          lesId,
          modId,
          les.lessonNumber,
          les.chapterNumber ?? les.content.chapterNumber ?? 1,
          les.chapterTitle ?? les.content.chapterTitle ?? '',
          les.difficultyLevel ?? mod.meta?.trackLevel ?? 'debutant_absolu',
          les.slug,
          les.title,
          les.summary,
          JSON.stringify(les.content),
          JSON.stringify(les.illustration),
          les.simulatorExerciseId ?? null,
          les.estimatedMinutes,
          les.lessonNumber,
        );
      }

      // Unpublish obsolete lesson rows no longer in this module's curriculum (preserves user progress FK safely)
      const existingLessonRows = db
        .prepare('SELECT id FROM lessons WHERE module_id = ?')
        .all(modId) as Array<{ id: string }>;
      for (const row of existingLessonRows) {
        if (!keepLessonIds.has(row.id)) {
          db.prepare('UPDATE lessons SET published = 0 WHERE id = ?').run(row.id);
        }
      }

      // Module Exam Quiz — upsert title/passScore and refresh questions if exam question count changed
      const examId = `exam-mod-${mod.moduleNumber}`;
      db.prepare(`
        INSERT INTO quizzes (id, module_id, lesson_id, title, pass_score, is_module_exam, published)
        VALUES (?, ?, NULL, ?, ?, 1, 1)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          pass_score = excluded.pass_score,
          published = 1
      `).run(examId, modId, mod.examTitle, mod.examPassScore);

      const existingQCount = Number(
        (db.prepare('SELECT COUNT(*) as cnt FROM questions WHERE quiz_id = ?').get(examId) as { cnt: number }).cnt,
      );
      if (existingQCount === 0 || existingQCount !== mod.examQuestions.length) {
        db.prepare('DELETE FROM questions WHERE quiz_id = ?').run(examId);
        mod.examQuestions.forEach((q, qIdx) => {
          const qId = `${examId}-q-${qIdx + 1}`;
          db.prepare(`
            INSERT INTO questions (id, quiz_id, prompt, question_type, explanation, sort_order)
            VALUES (?, ?, ?, 'single', ?, ?)
          `).run(qId, examId, q.prompt, q.explanation, qIdx + 1);

          q.answers.forEach((ans, aIdx) => {
            db.prepare(`
              INSERT INTO answers (id, question_id, label, is_correct, sort_order)
              VALUES (?, ?, ?, ?, ?)
            `).run(`${qId}-a-${aIdx + 1}`, qId, ans.label, ans.isCorrect ? 1 : 0, aIdx + 1);
          });
        });
      }
    }

    // 3. Guided Simulator Exercises
    const upsertEx = db.prepare(`
      INSERT INTO guided_exercises (id, title, category, difficulty, symbol, timeframe, instructions, hint, expected_target_json, lesson_slug)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        instructions = excluded.instructions,
        hint = excluded.hint,
        expected_target_json = excluded.expected_target_json
    `);
    for (const ex of GUIDED_EXERCISES) {
      upsertEx.run(
        ex.id,
        ex.title,
        ex.category,
        ex.difficulty,
        ex.symbol,
        ex.timeframe,
        ex.instructions,
        ex.hint,
        JSON.stringify(ex.expectedTarget),
        ex.lessonSlug,
      );
    }

    // 4. Challenges
    const upsertChallenge = db.prepare(`
      INSERT INTO challenges (id, slug, title, description, category, target_metric, target_value, points, badge_icon, badge_name, rules_json, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', 1)
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        target_value = excluded.target_value,
        points = excluded.points
    `);
    for (const ch of CHALLENGES_CATALOG) {
      upsertChallenge.run(
        ch.id,
        ch.slug,
        ch.title,
        ch.description,
        ch.category,
        ch.targetMetric,
        ch.targetValue,
        ch.points,
        ch.badgeIcon,
        ch.badgeName,
      );
    }

    // 5. Default Simulator Configuration
    const defaultConfigs: Array<[string, unknown]> = [
      ['default_initial_balance', 10000],
      ['default_commission_bps', 5],
      ['default_slippage_bps', 2],
      ['margin_call_level_pct', 100],
      ['stop_out_level_pct', 50],
      ['max_quote_staleness_ms', 120000],
      ['allow_delayed_execution', true],
      [
        'data_providers',
        {
          binance: { enabled: true, mode: 'websocket+rest' },
          yahoo: { enabled: true, pollIntervalMs: 12000 },
          frankfurter: { enabled: true },
        },
      ],
    ];
    const upsertCfg = db.prepare(`
      INSERT OR IGNORE INTO simulator_config (key, value_json, updated_at)
      VALUES (?, ?, ?)
    `);
    for (const [k, v] of defaultConfigs) {
      upsertCfg.run(k, JSON.stringify(v), now);
    }

    // 6. Bootstrap initial Admin account if none exists
    const adminExists = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (!adminExists) {
      const adminId = crypto.randomUUID();
      const adminEmail = process.env.MERIDIAN_ADMIN_EMAIL || 'admin@meridian-trading.fr';
      const adminPass = process.env.MERIDIAN_ADMIN_PASSWORD || 'AdminMeridian2026!';
      db.prepare(`
        INSERT INTO users (id, email, password_hash, first_name, last_name, role, status, email_verified, created_at, updated_at)
        VALUES (?, ?, ?, 'Administrateur', 'Meridian', 'admin', 'active', 1, ?, ?)
      `).run(adminId, adminEmail, hashPassword(adminPass), now, now);

      db.prepare(`
        INSERT INTO profiles (user_id, trading_level, has_traded_before, preferred_markets_json, learning_goal, weekly_time_commitment, recommended_track, onboarding_completed, updated_at)
        VALUES (?, 'avance', 1, '["cryptomonnaies","forex","indices"]', 'Administration & supervision', '10h+', 'avance', 1, ?)
      `).run(adminId, now);

      db.prepare(`
        INSERT INTO accounts (id, user_id, name, account_type, base_currency, initial_balance, balance, leverage, commission_rate_bps, slippage_bps, is_active, created_at, updated_at)
        VALUES (?, ?, 'Compte Principal Avancé', 'avance', 'USD', 25000, 25000, 10, 5, 2, 1, ?, ?)
      `).run(crypto.randomUUID(), adminId, now, now);

      db.prepare(`
        INSERT INTO user_watchlists (id, user_id, name, symbols_json, is_default, created_at)
        VALUES (?, ?, 'Favoris Principaux', ?, 1, ?)
      `).run(
        crypto.randomUUID(),
        adminId,
        JSON.stringify(['BTCUSDT', 'ETHUSDT', 'EURUSD', 'AAPL', 'SPX500', 'CAC40', 'XAUUSD']),
        now,
      );
    }
  });
}
