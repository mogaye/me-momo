import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calculator,
  Calendar,
  CandlestickChart,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  History,
  Home,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  Settings,
  Shield,
  Sun,
  Trophy,
  User as UserIcon,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.js';
import { useMarket } from '../../contexts/MarketContext.js';
import { getTranslator } from '../../i18n/translations.js';
import { apiFetch } from '../../lib/api.js';
import type { NotificationItem } from '@meridian/shared';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, unreadNotifications, setUnreadNotifications, logout, updateProfile } = useAuth();
  const { clock, connectionState } = useMarket();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const lang = profile?.language || 'fr';
  const t = getTranslator(lang);
  const isDark = (profile?.theme || 'dark') === 'dark';

  const userTz = profile?.timezone || 'Europe/Paris';
  const userLocalClock = clock
    ? new Date(clock.serverEpochMs).toLocaleTimeString('fr-FR', { timeZone: userTz, hour12: false })
    : '--:--:--';
  const utcClock = clock
    ? new Date(clock.serverEpochMs).toLocaleTimeString('fr-FR', { timeZone: 'UTC', hour12: false })
    : '--:--:--';
  const realDateStr = clock
    ? new Date(clock.serverEpochMs).toLocaleDateString('fr-FR', {
        timeZone: userTz,
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  const openNotifications = async () => {
    setNotifOpen((o) => !o);
    if (!notifOpen && user) {
      try {
        const list = await apiFetch<NotificationItem[]>('/analytics/notifications');
        setNotifications(list);
      } catch {
        // ignore
      }
    }
  };

  const markAllRead = async () => {
    try {
      await apiFetch('/analytics/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotifications(0);
    } catch {
      // ignore
    }
  };

  const toggleTheme = async () => {
    const nextTheme = isDark ? 'light' : 'dark';
    if (user) {
      await updateProfile({ theme: nextTheme });
    } else {
      document.documentElement.classList.remove('dark', 'light');
      document.documentElement.classList.add(nextTheme);
      localStorage.setItem('meridian_theme', nextTheme);
    }
  };

  const navGroups = [
    {
      label: 'Essentiel',
      items: [
        { to: '/', label: t.nav.home, icon: Home },
        { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/markets', label: t.nav.markets, icon: Globe },
      ],
    },
    {
      label: 'Académie',
      items: [
        { to: '/academy', label: t.nav.academy, icon: GraduationCap },
        { to: '/paths', label: t.nav.paths, icon: Compass },
        { to: '/strategies', label: t.nav.strategies, icon: BookOpen },
      ],
    },
    {
      label: 'Trading & Analyse',
      items: [
        { to: '/terminal', label: t.nav.terminal, icon: CandlestickChart },
        { to: '/replay', label: t.nav.replay, icon: History },
        { to: '/analysis', label: t.nav.analysis, icon: LineChart },
        { to: '/backtesting', label: t.nav.backtesting, icon: Activity },
        { to: '/calculators', label: t.nav.calculators, icon: Calculator },
      ],
    },
    {
      label: 'Suivi & Macro',
      items: [
        { to: '/journal', label: t.nav.journal, icon: FileText },
        { to: '/calendar', label: t.nav.calendar, icon: Calendar },
        { to: '/news', label: t.nav.news, icon: Newspaper },
        { to: '/challenges', label: t.nav.challenges, icon: Award },
        { to: '/leaderboard', label: t.nav.leaderboard, icon: Trophy },
      ],
    },
    {
      label: 'Espace Personnel',
      items: [
        { to: '/profile', label: t.nav.profile, icon: UserIcon },
        { to: '/settings', label: t.nav.settings, icon: Settings },
        { to: '/support', label: t.nav.support, icon: HelpCircle },
        ...(user?.role === 'admin' ? [{ to: '/admin', label: t.nav.admin, icon: Shield }] : []),
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-primary">
      {/* Top Institutional Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 backdrop-blur px-3 lg:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--bg-hover)]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-sm flex items-center gap-1.5">
                <span>MERIDIAN</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold">
                  SIMULATEUR RÉEL
                </span>
              </div>
              <div className="text-[11px] text-muted hidden sm:block">{t.brandSubtitle}</div>
            </div>
          </Link>
        </div>

        {/* Synchronized Server Clock & World Sessions */}
        <div className="hidden xl:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono-num">
            <span className="text-muted capitalize">{realDateStr}</span>
            <span className="text-primary font-semibold">{userLocalClock}</span>
            <span className="text-[10px] text-muted">({userTz.split('/')[1] || userTz})</span>
            <span className="text-[var(--border-strong)]">|</span>
            <span className="text-blue-400 font-semibold">{utcClock} UTC</span>
          </div>

          <div className="flex items-center gap-1.5">
            {clock?.sessions.slice(1, 6).map((s) => (
              <span
                key={s.id}
                title={`${s.name} (${s.hoursLabel}) — Heure locale : ${s.localTime}`}
                className={`px-2 py-0.5 rounded text-[11px] border flex items-center gap-1 ${
                  s.isOpen
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                    : 'bg-[var(--bg-elevated)] text-muted border-[var(--border-subtle)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.isOpen ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                {s.city}
              </span>
            ))}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 relative">
          {/* Feed connection badge */}
          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${
              connectionState === 'CONNECTED'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : connectionState === 'POLLING'
                  ? 'bg-blue-500/10 text-blue-300 border-blue-500/25'
                  : 'bg-red-500/10 text-red-400 border-red-500/25'
            }`}
          >
            {connectionState === 'CONNECTED' || connectionState === 'POLLING' ? (
              <Wifi className="w-3.5 h-3.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" />
            )}
            <span>
              {connectionState === 'CONNECTED'
                ? 'Flux Live'
                : connectionState === 'POLLING'
                  ? 'Flux REST'
                  : 'Reconnexion…'}
            </span>
          </div>

          <button
            onClick={() => void toggleTheme()}
            className="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-secondary"
            title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <button
                onClick={() => void openNotifications()}
                className="relative p-2 rounded-lg hover:bg-[var(--bg-hover)] text-secondary"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <Link
                to="/profile"
                className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/50 text-xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-medium">
                  {user.firstName} {user.lastName}
                </span>
              </Link>

              <button
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                className="p-2 rounded-lg hover:bg-red-500/10 text-secondary hover:text-red-400"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[var(--bg-hover)]">
                Connexion
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                S’inscrire
              </Link>
            </div>
          )}

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-11 z-50 w-80 sm:w-96 panel-elevated rounded-xl shadow-2xl border border-[var(--border-strong)] overflow-hidden">
              <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs font-semibold">Notifications</span>
                <button onClick={() => void markAllRead()} className="text-xs text-blue-400 hover:underline">
                  Tout marquer comme lu
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-xs text-muted text-center">Aucune notification pour le moment.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-3 text-xs ${n.read ? 'opacity-70' : 'bg-blue-500/5'}`}>
                      <div className="font-semibold flex items-center justify-between">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-muted">
                          {new Date(n.createdAt).toLocaleTimeString('fr-FR')}
                        </span>
                      </div>
                      <p className="text-secondary mt-1">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Body with Sidebar Navigation + Main Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-40 block' : 'hidden'
          } lg:block w-60 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-y-auto p-3`}
        >
          <div className="mb-3 px-2.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 leading-snug">
            {t.common.virtualOnly}
          </div>

          <nav className="space-y-4">
            {navGroups.map((grp) => (
              <div key={grp.label}>
                <div className="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {grp.label}
                </div>
                <div className="space-y-0.5">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                            isActive
                              ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                              : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary border border-transparent'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-6">
          {connectionState === 'DISCONNECTED' && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center justify-between">
              <span>
                Connexion WebSocket au flux de marché perdue. Les exécutions en direct nécessitant des cotations temps réel sont bloquées par sécurité.
              </span>
              <span className="font-mono-num font-semibold">Reconnexion auto…</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
