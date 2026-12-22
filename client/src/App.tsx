import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.js';
import { MarketProvider } from './contexts/MarketContext.js';
import { AppShell } from './components/layout/AppShell.js';
import { LandingPage } from './pages/LandingPage.js';
import { ForgotPasswordPage, LoginPage, OnboardingPage, RegisterPage } from './pages/AuthPages.js';

// Progressive lazy loading of heavy workspaces for optimal initial startup speed
const AcademyPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.AcademyPage })));
const PathsPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.PathsPage })));
const ModuleDetailPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.ModuleDetailPage })));
const LessonReaderPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.LessonReaderPage })));
const TechnicalAnalysisPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.TechnicalAnalysisPage })));
const StrategiesPage = lazy(() => import('./pages/AcademyPages.js').then((m) => ({ default: m.StrategiesPage })));
const MarketsPage = lazy(() => import('./pages/MarketsPage.js').then((m) => ({ default: m.MarketsPage })));
const TerminalPage = lazy(() => import('./pages/TerminalPage.js').then((m) => ({ default: m.TerminalPage })));
const ReplayPage = lazy(() => import('./pages/ReplayPage.js').then((m) => ({ default: m.ReplayPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })));
const BacktestingPage = lazy(() => import('./pages/BacktestingPage.js').then((m) => ({ default: m.BacktestingPage })));
const CalculatorsPage = lazy(() => import('./pages/CalculatorsPage.js').then((m) => ({ default: m.CalculatorsPage })));
const JournalPage = lazy(() => import('./pages/JournalPage.js').then((m) => ({ default: m.JournalPage })));
const CalendarPage = lazy(() => import('./pages/MacroPages.js').then((m) => ({ default: m.CalendarPage })));
const NewsPage = lazy(() => import('./pages/MacroPages.js').then((m) => ({ default: m.NewsPage })));
const ChallengesPage = lazy(() => import('./pages/ChallengesPages.js').then((m) => ({ default: m.ChallengesPage })));
const LeaderboardPage = lazy(() => import('./pages/ChallengesPages.js').then((m) => ({ default: m.LeaderboardPage })));
const ProfileSettingsPage = lazy(() => import('./pages/AccountPages.js').then((m) => ({ default: m.ProfileSettingsPage })));
const SupportPage = lazy(() => import('./pages/AccountPages.js').then((m) => ({ default: m.SupportPage })));
const AdminPage = lazy(() => import('./pages/AdminPage.js').then((m) => ({ default: m.AdminPage })));

function PageLoader() {
  return (
    <div className="panel rounded-xl p-8 text-center text-xs text-secondary">
      Chargement du module…
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MarketProvider>
          <AppShell>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/onboarding" element={<OnboardingPage />} />

                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/academy" element={<AcademyPage />} />
                <Route path="/paths" element={<PathsPage />} />
                <Route path="/academy/module/:slug" element={<ModuleDetailPage />} />
                <Route path="/academy/lesson/:slug" element={<LessonReaderPage />} />

                <Route path="/markets" element={<MarketsPage />} />
                <Route path="/terminal" element={<TerminalPage />} />
                <Route path="/simulator" element={<Navigate to="/terminal" replace />} />
                <Route path="/replay" element={<ReplayPage />} />
                <Route path="/analysis" element={<TechnicalAnalysisPage />} />
                <Route path="/strategies" element={<StrategiesPage />} />
                <Route path="/backtesting" element={<BacktestingPage />} />
                <Route path="/calculators" element={<CalculatorsPage />} />

                <Route path="/journal" element={<JournalPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/challenges" element={<ChallengesPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />

                <Route path="/profile" element={<ProfileSettingsPage initialTab="profile" />} />
                <Route path="/settings" element={<ProfileSettingsPage initialTab="settings" />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AppShell>
        </MarketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
