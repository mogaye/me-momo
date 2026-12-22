export type MarketCategory =
  | 'forex'
  | 'actions'
  | 'indices'
  | 'matieres_premieres'
  | 'cryptomonnaies';

export type DataFreshness = 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE';

export type MarketStatus = 'OPEN' | 'CLOSED' | 'PRE_MARKET' | 'AFTER_HOURS' | 'DISCONNECTED';

export type Timeframe =
  | '1s'
  | '1m'
  | '3m'
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '2h'
  | '4h'
  | '1d'
  | '1w'
  | '1M';

export interface Asset {
  symbol: string;
  displaySymbol: string;
  name: string;
  category: MarketCategory;
  provider: 'binance' | 'yahoo' | 'frankfurter';
  providerSymbol: string;
  baseCurrency: string;
  quoteCurrency: string;
  tickSize: number;
  decimals: number;
  minLot: number;
  lotStep: number;
  contractSize: number;
  pipSize: number;
  defaultSpreadBps: number;
  maxLeverage: number;
  supportedTimeframes: Timeframe[];
  tradingHoursDesc: string;
  active: boolean;
}

export interface Quote {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  spread: number;
  spreadBps: number;
  change24h: number;
  changePct24h: number;
  volume24h: number | null;
  high24h: number | null;
  low24h: number | null;
  timestamp: number; // Unix ms
  source: string;
  freshness: DataFreshness;
  marketStatus: MarketStatus;
  delayedBySeconds?: number;
  errorMessage?: string;
}

export interface Candle {
  time: number; // Unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface FinancialSessionStatus {
  id: string;
  name: string;
  city: string;
  timezone: string;
  isOpen: boolean;
  hoursLabel: string;
  localTime: string;
}

export interface ServerClockInfo {
  serverTimeIso: string;
  serverEpochMs: number;
  sessions: FinancialSessionStatus[];
}

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT' | 'TRAILING_STOP';
export type OrderStatus = 'PENDING' | 'FILLED' | 'REJECTED' | 'CANCELLED';
export type AccountType = 'debutant' | 'intermediaire' | 'avance' | 'experimental';

export interface TradingAccount {
  id: string;
  userId: string;
  name: string;
  accountType: AccountType;
  baseCurrency: string;
  initialBalance: number;
  balance: number;
  leverage: number;
  commissionRateBps: number;
  slippageBps: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountSummary {
  account: TradingAccount;
  equity: number;
  marginUsed: number;
  freeMargin: number;
  marginLevelPct: number | null;
  floatingPnl: number;
  realizedPnl: number;
  openPositionsCount: number;
  pendingOrdersCount: number;
}

export interface Position {
  id: string;
  accountId: string;
  userId: string;
  symbol: string;
  side: OrderSide;
  status: 'OPEN' | 'CLOSED';
  quantity: number;
  lotSize: number;
  entryPrice: number;
  currentPrice: number;
  floatingPnl: number;
  stopLoss: number | null;
  takeProfit: number | null;
  trailingStopDistance: number | null;
  trailingPeakPrice: number | null;
  leverage: number;
  marginUsed: number;
  commissionEntry: number;
  commissionExit: number;
  swapFees: number;
  realizedPnl: number;
  closePrice: number | null;
  closeReason: string | null;
  openedAt: string;
  closedAt: string | null;
  isReplay: boolean;
}

export interface Order {
  id: string;
  accountId: string;
  userId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  status: OrderStatus;
  quantity: number;
  lotSize: number;
  requestedPrice: number | null;
  limitPrice: number | null;
  stopPrice: number | null;
  trailingDistance: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  leverage: number;
  filledPrice: number | null;
  slippageApplied: number;
  commissionPaid: number;
  marginRequired: number;
  rejectReason: string | null;
  positionId: string | null;
  isReplay: boolean;
  replayTs: number | null;
  createdAt: string;
  executedAt: string | null;
}

export interface TransactionRecord {
  id: string;
  accountId: string;
  userId: string;
  positionId: string;
  orderId: string | null;
  symbol: string;
  side: OrderSide;
  orderType: string;
  entryPrice: number;
  exitPrice: number;
  volume: number;
  fees: number;
  netPnl: number;
  durationSeconds: number;
  exitReason: string;
  openedAt: string;
  closedAt: string;
  isReplay: boolean;
}

export type AcademyTrackLevel =
  | 'debutant_absolu'
  | 'debutant_confirme'
  | 'intermediaire'
  | 'intermediaire_avance'
  | 'avance'
  | 'expert';

export type LessonMasteryStatus =
  | 'non_commence'
  | 'en_cours'
  | 'a_revoir'
  | 'en_bonne_voie'
  | 'maitrise';

export interface LessonIllustration {
  type:
    | 'candlestick_pattern'
    | 'support_resistance'
    | 'trend_channel'
    | 'indicator_overlay'
    | 'risk_reward'
    | 'orderbook'
    | 'macro_cycle'
    | 'flow_diagram'
    | 'distribution'
    | 'profile';
  title: string;
  caption: string;
  candles: Array<{ label: string; o: number; h: number; l: number; c: number }>;
  levels?: Array<{ price: number; label: string; color: string; style?: 'solid' | 'dashed' }>;
  annotations?: Array<{ index: number; text: string; position: 'above' | 'below' }>;
  steps?: Array<{ label: string; sublabel?: string; value?: string; tone?: 'neutral' | 'bull' | 'bear' | 'accent' | 'warn' }>;
  bars?: Array<{ label: string; value: number; display?: string; tone?: 'neutral' | 'bull' | 'bear' | 'accent' | 'warn' }>;
  bids?: Array<{ price: string; size: number }>;
  asks?: Array<{ price: string; size: number }>;
  series?: Array<{ label: string; values: number[]; color: string }>;
  explanation?: string[];
}

export interface LessonFormula {
  title: string;
  expression: string;
  variables: Array<{ symbol: string; meaning: string; unit?: string }>;
  workedExample: string[];
  interpretation: string;
  pitfalls: string[];
}

export interface LessonTable {
  title: string;
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LessonWorkedExample {
  title: string;
  isFictional: boolean;
  context: string;
  steps: string[];
  calculations?: string[];
  conclusion: string;
}

export interface LessonMistakeItem {
  mistake: string;
  why: string;
  consequence: string;
  solution: string;
}

export interface LessonCaseStudy {
  title: string;
  isFictional: boolean;
  context: string;
  data: string[];
  question: string;
  options: string[];
  expectedReasoning: string[];
}

export interface LessonComprehensionQuestion {
  id: string;
  question: string;
  modelAnswer: string;
}

export interface LessonInteractiveExercise {
  id: string;
  title: string;
  prompt: string;
  type: 'calculation' | 'scenario_choice' | 'chart_identification';
  inputs?: Record<string, string | number>;
  options?: Array<{ id: string; label: string; isCorrect: boolean; explanation: string }>;
  expectedNumber?: number;
  tolerancePct?: number;
  unit?: string;
  explanation: string;
  simulatorExerciseId?: string;
}

export interface LessonQuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonHighlight {
  id: string;
  text: string;
  color: 'amber' | 'emerald' | 'blue';
  note?: string;
  createdAt: string;
}

export interface LessonContent {
  // Structured textbook metadata (Section A)
  chapterNumber?: number;
  chapterTitle?: string;
  difficultyLabel?: string;
  objectives?: string[];
  prerequisites?: string[];
  // Section B — Introduction approfondie
  introduction?: string[];
  // Section C — Définition et explication fondamentale
  definition: string;
  fundamentalExplanation?: {
    whatIsIt: string;
    whyItExists: string;
    howItWorks: string;
    whenItApplies: string;
    marketRole: string;
  };
  // Section D — Fonctionnement détaillé
  deepDive: string[];
  detailedMechanism?: Array<{
    step: number;
    title: string;
    explanation: string;
    actors?: string;
    consequence?: string;
  }>;
  // Section E — Illustrations & tableaux supplémentaires
  additionalIllustrations?: LessonIllustration[];
  tables?: LessonTable[];
  // Section F — Exemples concrets
  concreteExample: {
    title: string;
    scenario: string;
    calculations: string[];
    outcome: string;
    isFictional?: boolean;
  };
  examples?: LessonWorkedExample[];
  // Section G — Démonstration étape par étape
  stepByStepDemo?: Array<{
    step: number;
    title: string;
    detail: string;
    decision: string;
  }>;
  // Section H — Calculs et formules
  formulas?: LessonFormula[];
  // Section I — Erreurs fréquentes
  commonMistakes: string[];
  commonMistakesDetailed?: LessonMistakeItem[];
  // Section J — Applications pratiques
  practicalSituation: string;
  practicalApplications?: string[];
  // Section K — Étude de cas complète
  caseStudy?: LessonCaseStudy;
  // Section L — Résumé
  summary: string[];
  // Section M — Évaluation
  comprehensionQuestions?: LessonComprehensionQuestion[];
  exercises: LessonInteractiveExercise[];
  quiz: LessonQuizItem[];
  // Simulator link & reliable sources
  simulatorApplication: {
    symbol: string;
    timeframe: Timeframe;
    objective: string;
    checklist: string[];
    guidedExerciseId?: string;
    targetRoute?: string;
    buttonLabel?: string;
  };
  sources?: string[];
}

export interface AcademyLesson {
  id: string;
  moduleId: string;
  lessonNumber: number;
  chapterNumber?: number;
  chapterTitle?: string;
  difficultyLevel?: AcademyTrackLevel;
  slug: string;
  title: string;
  summary: string;
  content: LessonContent;
  illustration: LessonIllustration;
  videoUrl: string | null;
  simulatorExerciseId: string | null;
  estimatedMinutes: number;
  sortOrder: number;
  published: boolean;
}

export interface AcademyModuleChapter {
  number: number;
  title: string;
  description: string;
  lessonSlugs: string[];
}

export interface AcademyModuleMeta {
  trackLevel: AcademyTrackLevel;
  trackLevelLabel: string;
  introduction: string[];
  objectives: string[];
  prerequisites: string[];
  chapters: AcademyModuleChapter[];
  generalSummary: string[];
  caseStudies: Array<{
    title: string;
    context: string;
    data: string[];
    analysis: string;
    takeaway: string;
  }>;
  resources: Array<{
    title: string;
    type: 'livre' | 'institution' | 'documentation' | 'outil';
    author?: string;
    description: string;
  }>;
}

export interface AcademyModule {
  id: string;
  courseId: string;
  moduleNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: 'debutant' | 'intermediaire' | 'avance';
  estimatedMinutes: number;
  sortOrder: number;
  published: boolean;
  meta?: AcademyModuleMeta;
  lessonsCount?: number;
  completedLessonsCount?: number;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  prompt: string;
  questionType: 'single' | 'true_false';
  explanation: string;
  sortOrder: number;
  answers: Array<{
    id: string;
    label: string;
    isCorrect?: boolean;
    sortOrder: number;
  }>;
}

export interface ModuleQuiz {
  id: string;
  moduleId: string;
  lessonId: string | null;
  title: string;
  passScore: number;
  isModuleExam: boolean;
  published: boolean;
  questions: QuizQuestion[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt: string | null;
  isFavorite: boolean;
  notes: string;
  timeSpentSeconds: number;
  readingPct: number;
  quizScore: number | null;
  quizAttempts: number;
  highlights: LessonHighlight[];
  exercisesPassed: Record<string, boolean>;
  openAnswers: Record<string, string>;
  masteryStatus?: LessonMasteryStatus;
  updatedAt: string;
}

export interface GuidedSimulatorExercise {
  id: string;
  title: string;
  category: 'support_resistance' | 'trend' | 'pattern' | 'candlestick' | 'stop_loss' | 'position_size' | 'entry_point' | 'risk_reward' | 'strategy';
  difficulty: 'debutant' | 'intermediaire' | 'avance';
  symbol: string;
  timeframe: Timeframe;
  instructions: string;
  hint: string;
  expectedTarget: {
    kind: 'price_zone' | 'price_range' | 'direction_and_sl_tp' | 'risk_reward_min' | 'position_size_range';
    minPrice?: number;
    maxPrice?: number;
    expectedSide?: OrderSide;
    minRiskReward?: number;
    expectedDirection?: 'bullish' | 'bearish' | 'range';
    tolerancePct?: number;
  };
  lessonSlug: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  accountId: string | null;
  transactionId: string | null;
  positionId: string | null;
  symbol: string;
  side: OrderSide | null;
  entryReason: string;
  strategyUsed: string;
  signalIdentified: string;
  plannedRisk: string;
  targetGoal: string;
  emotionalState: 'calme' | 'confiant' | 'anxieux' | 'fomo' | 'revenge' | 'euphorique' | 'hesitant';
  whatWentWell: string;
  whatToAvoid: string;
  personalNotes: string;
  chartSnapshotData: string | null;
  tags: string[];
  pnlResult?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BacktestStrategyId {
  id: 'sma_cross' | 'ema_cross' | 'rsi_reversion' | 'macd_momentum' | 'bollinger_breakout' | 'sr_breakout';
}

export interface BacktestRequest {
  symbol: string;
  timeframe: Timeframe;
  startDate: string;
  endDate: string;
  strategyId: BacktestStrategyId['id'];
  params: Record<string, number>;
  initialCapital: number;
  commissionBps: number;
  slippageBps: number;
  stopLossPct: number;
  takeProfitPct: number;
  riskPerTradePct: number;
}

export interface BacktestTrade {
  entryTime: number;
  exitTime: number;
  side: OrderSide;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  fees: number;
  netPnl: number;
  returnPct: number;
  exitReason: 'SIGNAL' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'END_OF_DATA';
}

export interface BacktestResult {
  id?: string;
  request: BacktestRequest;
  candlesUsed: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRatePct: number;
  profitFactor: number;
  netProfit: number;
  netProfitPct: number;
  maxDrawdownPct: number;
  expectancy: number;
  equityCurve: Array<{ time: number; equity: number; drawdownPct: number }>;
  monthlyReturns: Array<{ period: string; pnl: number; trades: number }>;
  walkForward: {
    inSampleTrades: number;
    inSampleReturnPct: number;
    inSampleWinRate: number;
    outOfSampleTrades: number;
    outOfSampleReturnPct: number;
    outOfSampleWinRate: number;
    overfittingRisk: 'LOW' | 'MODERATE' | 'HIGH';
  };
  trades: BacktestTrade[];
  disclaimer: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: 'discipline' | 'risque' | 'analyse' | 'academie' | 'backtest';
  targetMetric: string;
  targetValue: number;
  points: number;
  badgeIcon: string;
  badgeName: string;
  progressValue?: number;
  completed?: boolean;
  completedAt?: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  points: number;
  badgesCount: number;
  completedChallenges: number;
  disciplineScore: number;
  winRatePct: number;
  maxDrawdownPct: number;
  totalTrades: number;
  completedLessons: number;
}

export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  currency: string;
  dateIso: string;
  impact: 'Low' | 'Medium' | 'High';
  forecast: string;
  previous: string;
  actual: string;
  source: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  category: 'Forex' | 'Actions' | 'Indices' | 'Matières premières' | 'Cryptomonnaies' | 'Économie mondiale' | 'Banques centrales' | 'Géopolitique';
  url: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'student' | 'admin';
  status: 'active' | 'suspended';
  emailVerified: boolean;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  tradingLevel: 'debutant' | 'intermediaire' | 'avance' | null;
  hasTradedBefore: boolean | null;
  preferredMarkets: MarketCategory[];
  learningGoal: string | null;
  weeklyTimeCommitment: string | null;
  recommendedTrack: 'debutant' | 'intermediaire' | 'avance' | null;
  onboardingCompleted: boolean;
  theme: 'dark' | 'light';
  language: 'fr' | 'en';
  timezone: string;
  displayCurrency: string;
  textSize: 'sm' | 'md' | 'lg';
  terminalLayout: Record<string, unknown>;
  chartPreferences: {
    upColor: string;
    downColor: string;
    showGrid: boolean;
    showVolume: boolean;
    chartType: 'candles' | 'line' | 'bars' | 'heikin_ashi';
  };
  simulationPreferences: {
    confirmOrders: boolean;
    defaultLeverage: number;
    defaultRiskPct: number;
  };
  notificationPreferences: {
    inApp: boolean;
    emailDigest: boolean;
    orderAlerts: boolean;
    marketAlerts: boolean;
  };
}

export interface SessionInfo {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface LoginHistoryItem {
  id: string;
  email: string;
  success: boolean;
  ipAddress: string;
  userAgent: string;
  reason: string | null;
  createdAt: string;
}

export interface ChartDrawing {
  id: string;
  symbol: string;
  timeframe: Timeframe;
  toolType:
    | 'hline'
    | 'vline'
    | 'trendline'
    | 'ray'
    | 'channel'
    | 'rectangle'
    | 'circle'
    | 'arrow'
    | 'fib_retracement'
    | 'fib_extension'
    | 'text'
    | 'support_zone'
    | 'resistance_zone';
  data: {
    points: Array<{ time: number; price: number }>;
    color?: string;
    text?: string;
    lineWidth?: number;
  };
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  userId: string | null;
  actorEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: Record<string, unknown>;
  ipAddress: string;
  createdAt: string;
}
