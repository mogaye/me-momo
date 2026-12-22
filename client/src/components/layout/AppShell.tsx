import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.js';
import { getTranslator } from '../../i18n/translations.js';
import { apiFetch } from '../../lib/api.js';
import { simulatorHref } from '../../lib/appUrls.js';
import { BrandMark } from '../ui/Primitives.js';
import type { NotificationItem } from '@meridian/shared';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, unreadNotifications, setUnreadNotifications, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isLanding = location.pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem('meridian_academy_sidebar') === 'collapsed');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const lang = profile?.language || 'fr';
  const t = getTranslator(lang);
  const isDark = (profile?.theme || 'dark') === 'dark';
  const simUrl = simulatorHref('');

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('meridian_academy_sidebar', next ? 'collapsed' : 'expanded');
      return next;
    });
  };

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
      label: 'Formation',
      items: [
        { to: '/', label: t.nav.home, icon: Home, end: true },
        { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/academy', label: t.nav.academy, icon: GraduationCap },
        { to: '/paths', label: t.nav.paths, icon: Compass },
        { to: '/strategies', label: t.nav.strategies, icon: BookOpen },
      ],
    },
    {
      label: 'Outils & Veille',
      items: [
        { to: '/analysis', label: t.nav.analysis, icon: LineChart },
        { to: '/calculators', label: t.nav.calculators, icon: Calculator },
        { to: '/calendar', label: t.nav.calendar, icon: Calendar },
        { to: '/news', label: t.nav.news, icon: Newspaper },
      ],
    },
    {
      label: 'Espace élève',
      items: [
        { to: '/profile', label: t.nav.profile, icon: UserIcon },
        { to: '/settings', label: t.nav.settings, icon: Settings },
        { to: '/support', label: t.nav.support, icon: HelpCircle },
        ...(user?.role === 'admin' ? [{ to: '/admin', label: t.nav.admin, icon: Shield }] : []),
      ],
    },
  ];

  const topLinks = [
    { to: '/academy', label: 'Académie' },
    { to: '/paths', label: 'Parcours' },
    { to: '/analysis', label: 'Analyse' },
    { to: '/calculators', label: 'Calculateurs' },
    { to: '/dashboard', label: 'Tableau de bord' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-primary">
      {/* Slim, refined 3-zone top bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/90 backdrop-blur-md">
        <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark + mobile menu */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-md text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              aria-label="Ouvrir le menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group">
              <BrandMark variant="academy" />
              <span className="font-display font-bold text-[15px] tracking-tight text-primary">
                Meridian
              </span>
            </Link>
          </div>

          {/* Zone 2: Clean typographic navigation links (desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium">
            {topLinks.map((lnk) => (
              <NavLink
                key={lnk.to}
                to={lnk.to}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 ui-transition ${
                    isActive
                      ? 'text-primary after:absolute after:left-0 after:right-0 after:-bottom-[17px] after:h-[2px] after:bg-[var(--accent)]'
                      : 'text-secondary hover:text-primary'
                  }`
                }
              >
                {lnk.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Balanced action controls */}
          <div className="flex items-center gap-2 relative shrink-0">
            <a
              href={simUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold whitespace-nowrap shrink-0 ui-transition"
            >
              <span className="hidden sm:inline">Ouvrir le simulateur</span>
              <span className="sm:hidden">Simulateur</span>
              <ExternalLink className="w-3 h-3 opacity-85" />
            </a>

            <button
              onClick={() => void toggleTheme()}
              className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              title={isDark ? 'Mode clair' : 'Mode sombre'}
              aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <button
                  onClick={() => void openNotifications()}
                  className="relative p-2 rounded-lg text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1 right-1 min-w-3.5 h-3.5 px-1 rounded-full bg-[var(--accent)] text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                <Link
                  to="/profile"
                  className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-secondary hover:text-primary hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
                >
                  {user.firstName}
                </Link>

                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="p-2 rounded-lg text-secondary hover:text-red-400 hover:bg-red-500/10 ui-transition"
                  title="Déconnexion"
                  aria-label="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-secondary hover:text-primary hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-primary border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
                >
                  S’inscrire
                </Link>
              </div>
            )}

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 panel-elevated rounded-xl shadow-2xl border border-[var(--border-strong)] overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">Notifications</span>
                  <button onClick={() => void markAllRead()} className="text-xs text-[var(--accent)] hover:underline">
                    Tout marquer lu
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-xs text-muted text-center">Aucune notification pour le moment.</div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-3.5 text-xs ${n.read ? 'opacity-65' : 'bg-[var(--accent-soft)]'}`}>
                        <div className="font-semibold flex items-center justify-between gap-2 text-primary">
                          <span>{n.title}</span>
                          <span className="text-[11px] text-muted font-mono-num shrink-0">
                            {new Date(n.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-secondary mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body: Full-width editorial layout on Landing, collapsible sidebar inside Academy workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-14 z-30 bg-black/60 lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sidebar (hidden on desktop landing page for full editorial width) */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-40 flex w-64 shadow-2xl' : 'hidden'
          } ${isLanding ? 'lg:hidden' : 'lg:flex'} ${
            collapsed ? 'lg:w-[68px]' : 'lg:w-60'
          } flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-y-auto ui-transition`}
        >
          <div className={`px-3 pt-4 pb-2 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
            {!collapsed && (
              <span className="text-[11px] font-medium text-muted pl-2">Navigation</span>
            )}
            <button
              onClick={toggleCollapsed}
              className="hidden lg:inline-flex p-1.5 rounded-md text-muted hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              title={collapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
              aria-label={collapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 px-2.5 pb-4 space-y-5">
            {navGroups.map((grp, gi) => (
              <div key={grp.label} className={gi > 0 ? 'pt-3 border-t border-[var(--border-subtle)]' : ''}>
                {!collapsed && (
                  <div className="px-2.5 mb-1.5 text-[11px] font-medium text-muted">
                    {grp.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={collapsed ? item.label : undefined}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'} py-2 rounded-lg text-[13px] font-medium whitespace-nowrap ui-transition ${
                            isActive
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Compact Simulator launch footer */}
          {!collapsed && (
            <div className="m-3 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="text-xs font-semibold text-primary">Simulateur indépendant</div>
              <p className="text-[11px] text-secondary leading-relaxed">
                Pratiquez sur un terminal dédié avec votre compte existant.
              </p>
              <a
                href={simUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-primary text-xs font-medium ui-transition"
              >
                <span>Lancer</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          )}

          {/* Mobile auth links when logged out */}
          {!user && mobileMenuOpen && (
            <div className="p-3 border-t border-[var(--border-subtle)] flex gap-2 lg:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg text-xs font-medium border border-[var(--border-strong)] text-primary"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white"
              >
                S’inscrire
              </Link>
            </div>
          )}
        </aside>

        {/* Main Viewport */}
        <main className={`flex-1 min-w-0 overflow-y-auto ${isLanding ? '' : 'px-4 py-6 lg:px-8 lg:py-8'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
