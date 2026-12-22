import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Calculator,
  Calendar,
  Compass,
  ExternalLink,
  GraduationCap,
  HelpCircle,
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
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.js';
import { getTranslator } from '../../i18n/translations.js';
import { apiFetch } from '../../lib/api.js';
import { simulatorHref } from '../../lib/appUrls.js';
import type { NotificationItem } from '@meridian/shared';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, unreadNotifications, setUnreadNotifications, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const lang = profile?.language || 'fr';
  const t = getTranslator(lang);
  const isDark = (profile?.theme || 'dark') === 'dark';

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

  const navGroups: Array<{
    label: string;
    items: Array<{
      to: string;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      end?: boolean;
    }>;
  }> = [
    {
      label: 'Apprentissage',
      items: [
        { to: '/', label: t.nav.home, icon: Home, end: true },
        { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/academy', label: t.nav.academy, icon: GraduationCap },
        { to: '/paths', label: t.nav.paths, icon: Compass },
        { to: '/strategies', label: t.nav.strategies, icon: BookOpen },
      ],
    },
    {
      label: 'Ressources & Outils',
      items: [
        { to: '/analysis', label: t.nav.analysis, icon: LineChart },
        { to: '/calculators', label: t.nav.calculators, icon: Calculator },
        { to: '/calendar', label: t.nav.calendar, icon: Calendar },
        { to: '/news', label: t.nav.news, icon: Newspaper },
      ],
    },
    {
      label: 'Espace Élève',
      items: [
        { to: '/profile', label: t.nav.profile, icon: UserIcon },
        { to: '/settings', label: t.nav.settings, icon: Settings },
        { to: '/support', label: t.nav.support, icon: HelpCircle },
        ...(user?.role === 'admin' ? [{ to: '/admin', label: t.nav.admin, icon: Shield }] : []),
      ],
    },
  ];

  const simUrl = simulatorHref('');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-primary">
      {/* Clean Pedagogical Header — Zero trading terminal clutter */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 backdrop-blur px-3 lg:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--bg-hover)] shrink-0"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 flex items-center justify-center shadow">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-sm flex items-center gap-2">
                <span>MERIDIAN ACADÉMIE</span>
              </div>
              <div className="text-[11px] text-muted hidden sm:block">
                École de trading structurée du débutant à l’expert
              </div>
            </div>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 relative shrink-0">
          <a
            href={simUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm whitespace-nowrap shrink-0 transition"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">OUVRIR LE SIMULATEUR</span>
            <span className="sm:hidden">Simulateur</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </a>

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
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <Link
                to="/profile"
                className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-blue-500/50 text-xs whitespace-nowrap shrink-0"
              >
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
            <div className="flex items-center gap-1.5">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white whitespace-nowrap shrink-0"
              >
                S’inscrire
              </Link>
            </div>
          )}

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

      {/* Body with Pure Pedagogical Sidebar */}
      <div className="flex-1 flex min-h-0">
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-40 block' : 'hidden'
          } lg:block w-60 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-y-auto p-3 flex flex-col`}
        >
          <nav className="space-y-4 flex-1">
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
                        end={item.end}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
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

          {/* Dedicated External Launch Card for Independent Simulator */}
          <div className="mt-5 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
            <div className="text-[11px] font-semibold text-primary">Espace de pratique indépendant</div>
            <p className="text-[11px] text-secondary leading-snug">
              Entraînez-vous avec votre même compte dans l’application de simulation séparée.
            </p>
            <a
              href={simUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition"
            >
              <span>OUVRIR LE SIMULATEUR</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
