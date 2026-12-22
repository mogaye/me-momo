import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.js';
import { MarketProvider } from './contexts/MarketContext.js';
import { AppShell } from './components/layout/AppShell.js';
import { SimulatorShell } from './components/layout/SimulatorShell.js';
import { LandingPage } from './pages/LandingPage.js';
import { ForgotPasswordPage, LoginPage, OnboardingPage, RegisterPage } from './pages/AuthPages.js';

// Academy lazy pages
const AcademyPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.AcademyPage })));
const PathsPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.PathsPage })));
const ModuleDetailPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.ModuleDetailPage })));
const LessonReaderPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.LessonReaderPage })));
const TechnicalAnalysisPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.TechnicalAnalysisPage })));
const StrategiesPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.StrategiesPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })));
const CalculatorsPage = lazy(() => import('./pages/CalculatorsPage.js').then((m) => ({ default: m.CalculatorsPage })));
const CalendarPage = lazy(() => import('./pages/MacroPages.js').then((m) => ({ default: m.CalendarPage })));
const NewsPage = lazy(() => import('./pages/MacroPages.js').then((m) => ({ default: m.NewsPage })));
const ProfileSettingsPage = lazy(() => import('./pages/AccountPages.js').then((m) => ({ default: m.ProfileSettingsPage })));
const SupportPage = lazy(() => import('./pages/AccountPages.js').then((m) => ({ default: m.SupportPage })));
const AdminPage = lazy(() => import('./pages/AdminPage.js').then((m) => ({ default: m.AdminPage })));

// Independent Simulator lazy pages
const SimulatorHomePage = lazy(() => import('./pages/SimulatorHomePage.js').then((m) => ({ default: m.SimulatorHomePage })));
const SimulatorPortfolioPage = lazy(() => import('./pages/SimulatorPortfolioPage.js').then((m) => ({ default: m.SimulatorPortfolioPage })));
const SimulatorStatsPage = lazy(() => import('./pages/SimulatorStatsPage.js').then((m) => ({ default: m.SimulatorStatsPage })));
const ScenarioSimulatorPage = lazy(() => import('./pages/SimulatorModesPages.js').then((m) => ({ default: m.ScenarioSimulatorPage })));
const StressTestPage = lazy(() => import('./pages/SimulatorModesPages.js').then((m) => ({ default: m.StressTestPage })));
const MarketsPage = lazy(() => import('./pages/MarketsPage.js').then((m) => ({ default: m.MarketsPage })));
const TerminalPage = lazy(() => import('./pages/TerminalPage.js').then((m) => ({ default: m.TerminalPage })));
const ReplayPage = lazy(() => import('./pages/ReplayPage.js').then((m) => ({ default: m.ReplayPage })));
const BacktestingPage = lazy(() => import('./pages/BacktestingPage.js').then((m) => ({ default: m.BacktestingPage })));
const JournalPage = lazy(() => import('./pages/JournalPage.js').then((m) => ({ default: m.JournalPage })));
const ChallengesPage = lazy(() => import('./pages/ChallengesPages.js').then((m) => ({ default: m.ChallengesPage })));
const LeaderboardPage = lazy(() => import('./pages/ChallengesPages.js').then((m) => ({ default: m.LeaderboardPage })));

function PageLoader() {
  return (
    <div className="panel rounded-xl p-8 text-center text-xs text-secondary">
      Chargement du module…
    </div>
  );
}

function AcademyRoute({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </AppShell>
  );
}

function SimRoute({ children }: { children: React.ReactNode }) {
  return (
    <SimulatorShell>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </SimulatorShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MarketProvider>
          <Routes>
            {/* === APPLICATION 1: MERIDIAN ACADÉMIE === */}
            <Route path="/" element={<AcademyRoute><LandingPage /></AcademyRoute>} />
            <Route path="/login" element={<AcademyRoute><LoginPage /></AcademyRoute>} />
            <Route path="/register" element={<AcademyRoute><RegisterPage /></AcademyRoute>} />
            <Route path="/forgot-password" element={<AcademyRoute><ForgotPasswordPage /></AcademyRoute>} />
            <Route path="/onboarding" element={<AcademyRoute><OnboardingPage /></AcademyRoute>} />

            <Route path="/dashboard" element={<AcademyRoute><DashboardPage /></AcademyRoute>} />
            <Route path="/academy" element={<AcademyRoute><AcademyPage /></AcademyRoute>} />
            <Route path="/paths" element={<AcademyRoute><PathsPage /></AcademyRoute>} />
            <Route path="/academy/module/:slug" element={<AcademyRoute><ModuleDetailPage /></AcademyRoute>} />
            <Route path="/academy/lesson/:slug" element={<AcademyRoute><LessonReaderPage /></AcademyRoute>} />
            <Route path="/analysis" element={<AcademyRoute><TechnicalAnalysisPage /></AcademyRoute>} />
            <Route path="/strategies" element={<AcademyRoute><StrategiesPage /></AcademyRoute>} />
            <Route path="/calculators" element={<AcademyRoute><CalculatorsPage /></AcademyRoute>} />
            <Route path="/calendar" element={<AcademyRoute><CalendarPage /></AcademyRoute>} />
            <Route path="/news" element={<AcademyRoute><NewsPage /></AcademyRoute>} />
            <Route path="/profile" element={<AcademyRoute><ProfileSettingsPage initialTab="profile" /></AcademyRoute>} />
            <Route path="/settings" element={<AcademyRoute><ProfileSettingsPage initialTab="settings" /></AcademyRoute>} />
            <Route path="/support" element={<AcademyRoute><SupportPage /></AcademyRoute>} />
            <Route path="/admin" element={<AcademyRoute><AdminPage /></AcademyRoute>} />

            {/* === APPLICATION 2: TRADING SIMULATOR (Independent Shell & Theme) === */}
            <Route path="/simulator" element={<SimRoute><SimulatorHomePage /></SimRoute>} />
            <Route path="/simulator/terminal" element={<SimRoute><TerminalPage /></SimRoute>} />
            <Route path="/simulator/markets" element={<SimRoute><MarketsPage /></SimRoute>} />
            <Route path="/simulator/watchlist" element={<SimRoute><SimulatorPortfolioPage section="watchlist" /></SimRoute>} />
            <Route path="/simulator/portfolio" element={<SimRoute><SimulatorPortfolioPage section="portfolio" /></SimRoute>} />
            <Route path="/simulator/positions" element={<SimRoute><SimulatorPortfolioPage section="positions" /></SimRoute>} />
            <Route path="/simulator/orders" element={<SimRoute><SimulatorPortfolioPage section="orders" /></SimRoute>} />
            <Route path="/simulator/history" element={<SimRoute><SimulatorPortfolioPage section="history" /></SimRoute>} />
            <Route path="/simulator/statistics" element={<SimRoute><SimulatorStatsPage /></SimRoute>} />
            <Route path="/simulator/journal" element={<SimRoute><JournalPage /></SimRoute>} />
            <Route path="/simulator/settings" element={<SimRoute><ProfileSettingsPage initialTab="settings" /></SimRoute>} />
            <Route path="/simulator/replay" element={<SimRoute><ReplayPage /></SimRoute>} />
            <Route path="/simulator/scenarios" element={<SimRoute><ScenarioSimulatorPage /></SimRoute>} />
            <Route path="/simulator/stress-test" element={<SimRoute><StressTestPage /></SimRoute>} />
            <Route path="/simulator/backtesting" element={<SimRoute><BacktestingPage /></SimRoute>} />
            <Route path="/simulator/competition" element={<SimRoute><div className="space-y-6"><ChallengesPage /><LeaderboardPage /></div></SimRoute>} />

            {/* Clean redirects from legacy routes */}
            <Route path="/terminal" element={<Navigate to="/simulator/terminal" replace />} />
            <Route path="/replay" element={<Navigate to="/simulator/replay" replace />} />
            <Route path="/markets" element={<Navigate to="/simulator/markets" replace />} />
            <Route path="/backtesting" element={<Navigate to="/simulator/backtesting" replace />} />
            <Route path="/journal" element={<Navigate to="/simulator/journal" replace />} />
            <Route path="/challenges" element={<Navigate to="/simulator/competition" replace />} />
            <Route path="/leaderboard" element={<Navigate to="/simulator/competition" replace />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MarketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
