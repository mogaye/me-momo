import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Briefcase,
  CandlestickChart,
  Clock,
  FileText,
  FlaskConical,
  Globe,
  History,
  Home,
  Layers,
  ListChecks,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  Star,
  Trophy,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.js';
import { useMarket } from '../../contexts/MarketContext.js';
import { apiFetch } from '../../lib/api.js';
import { academyHref } from '../../lib/appUrls.js';
import { BrandMark } from '../ui/Primitives.js';
import type { NotificationItem } from '@meridian/shared';

export function SimulatorShell({ children }: { children: React.ReactNode }) {
  const { user, profile, unreadNotifications, setUnreadNotifications, logout } = useAuth();
  const { clock, connectionState } = useMarket();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem('meridian_sim_sidebar') === 'collapsed');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('meridian_sim_sidebar', next ? 'collapsed' : 'expanded');
      return next;
    });
  };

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
        day: '2-digit',
        month: 'short',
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
      label: 'Exécution',
      items: [
        { to: '/simulator', end: true, label: 'Accueil', icon: Home },
        { to: '/simulator/terminal', label: 'Terminal', icon: CandlestickChart },
        { to: '/simulator/markets', label: 'Marchés', icon: Globe },
        { to: '/simulator/watchlist', label: 'Watchlist', icon: Star },
      ],
    },
    {
      label: 'Portefeuille',
      items: [
        { to: '/simulator/portfolio', label: 'Portefeuille', icon: Briefcase },
        { to: '/simulator/positions', label: 'Positions', icon: Layers },
        { to: '/simulator/orders', label: 'Ordres', icon: ListChecks },
        { to: '/simulator/history', label: 'Historique', icon: Clock },
      ],
    },
    {
      label: 'Analyse',
      items: [
        { to: '/simulator/statistics', label: 'Statistiques', icon: BarChart3 },
        { to: '/simulator/journal', label: 'Journal', icon: FileText },
        { to: '/simulator/settings', label: 'Paramètres', icon: Settings },
      ],
    },
    {
      label: 'Modes',
      items: [
        { to: '/simulator/replay', label: 'Replay historique', icon: History },
        { to: '/simulator/scenarios', label: 'Scénarios', icon: FlaskConical },
        { to: '/simulator/stress-test', label: 'Stress Test', icon: ShieldAlert },
        { to: '/simulator/backtesting', label: 'Backtesting', icon: Activity },
        { to: '/simulator/competition', label: 'Compétition', icon: Trophy },
      ],
    },
  ];

  return (
    <div className="simulator-theme min-h-screen flex flex-col bg-[var(--bg-app)] text-primary">
      {/* Compact Institutional Terminal Top Bar */}
      <header className="sticky top-0 z-40 h-12 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 backdrop-blur-md">
        <div className="h-full px-3 lg:px-4 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link to="/simulator" className="flex items-center gap-2 whitespace-nowrap shrink-0">
              <BrandMark variant="simulator" />
              <span className="font-display font-bold text-sm tracking-tight text-primary">
                Trading Simulator
              </span>
            </Link>
          </div>

          {/* Center: Synchronized Real Clock + Date + Active Sessions */}
          <div className="hidden xl:flex items-center gap-4 text-[11px] font-mono-num text-secondary">
            <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
              <span className="text-muted capitalize">{realDateStr}</span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
              <span className="text-primary font-medium">{userLocalClock}</span>
              <span className="text-muted">{userTz.split('/')[1] || userTz}</span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">/</span>
              <span className="text-sky-400">{utcClock} UTC</span>
            </div>

            {clock?.sessions && (
              <div className="flex items-center gap-3 pl-4 border-l border-[var(--border-subtle)] font-sans whitespace-nowrap shrink-0">
                {clock.sessions.slice(1, 5).map((s) => (
                  <span
                    key={s.id}
                    title={`${s.name} (${s.hoursLabel}) — Local : ${s.localTime}`}
                    className={`text-[11px] ${s.isOpen ? 'text-emerald-400 font-medium' : 'text-muted'}`}
                  >
                    {s.city}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right: Real Feed Status + Academy Link + User */}
          <div className="flex items-center gap-2 relative shrink-0">
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 ${
                connectionState === 'CONNECTED'
                  ? 'text-emerald-400'
                  : connectionState === 'POLLING'
                    ? 'text-sky-400'
                    : 'text-red-400'
              }`}
              title="État réel de la connexion au serveur de marché"
            >
              {connectionState === 'DISCONNECTED' ? (
                <WifiOff className="w-3.5 h-3.5" />
              ) : (
                <Wifi className="w-3.5 h-3.5" />
              )}
              <span>
                {connectionState === 'CONNECTED'
                  ? 'Direct'
                  : connectionState === 'POLLING'
                    ? 'Différé (REST)'
                    : 'Hors ligne'}
              </span>
            </div>

            <a
              href={academyHref('/dashboard')}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-secondary hover:text-primary hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
            >
              <span>Académie</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
            </a>

            {user ? (
              <>
                <button
                  onClick={() => void openNotifications()}
                  className="relative p-1.5 rounded-md text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
                  aria-label="Alertes"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-3.5 h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                <Link
                  to="/simulator/settings"
                  className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium text-primary hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
                >
                  {user.firstName}
                </Link>

                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="p-1.5 rounded-md text-secondary hover:text-red-400 hover:bg-red-500/10 ui-transition"
                  title="Déconnexion"
                  aria-label="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-secondary hover:text-primary hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 ui-transition"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap shrink-0 ui-transition"
                >
                  Compte
                </Link>
              </div>
            )}

            {notifOpen && (
              <div className="absolute right-0 top-10 z-50 w-80 sm:w-96 panel-elevated rounded-xl shadow-2xl border border-[var(--border-strong)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">Alertes &amp; Exécutions</span>
                  <button onClick={() => void markAllRead()} className="text-xs text-sky-400 hover:underline">
                    Tout marquer lu
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-xs text-muted text-center">Aucune alerte pour le moment.</div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-3 text-xs ${n.read ? 'opacity-65' : 'bg-sky-500/5'}`}>
                        <div className="font-semibold flex items-center justify-between gap-2 text-primary">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-muted font-mono-num">
                            {new Date(n.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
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
        </div>
      </header>

      {/* Body with Collapsible Institutional Sidebar */}
      <div className="flex-1 flex min-h-0 relative">
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-12 z-30 bg-black/70 lg:hidden"
            aria-hidden="true"
          />
        )}

        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-12 left-0 z-40 flex w-60 shadow-2xl' : 'hidden'
          } lg:flex ${
            collapsed ? 'lg:w-[58px]' : 'lg:w-52'
          } flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-y-auto ui-transition`}
        >
          <div className={`px-2.5 pt-3 pb-1.5 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
            {!collapsed && (
              <span className="text-[10px] font-medium text-muted pl-2">Capital virtuel</span>
            )}
            <button
              onClick={toggleCollapsed}
              className="hidden lg:inline-flex p-1 rounded text-muted hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              title={collapsed ? 'Déplier la barre latérale' : 'Réduire pour élargir le graphique'}
              aria-label={collapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
            >
              {collapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
            </button>
          </div>

          <nav className="flex-1 px-2 pb-3 space-y-4">
            {navGroups.map((grp, gi) => (
              <div key={grp.label} className={gi > 0 ? 'pt-2.5 border-t border-[var(--border-subtle)]' : ''}>
                {!collapsed && (
                  <div className="px-2 mb-1 text-[10px] font-medium text-muted">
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
                          `flex items-center ${collapsed ? 'justify-center px-1.5' : 'gap-2.5 px-2.5'} py-1.5 rounded-md text-xs font-medium whitespace-nowrap ui-transition ${
                            isActive
                              ? 'bg-emerald-500/12 text-emerald-400'
                              : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary'
                          }`
                        }
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {!collapsed && (
            <div className="p-2.5 border-t border-[var(--border-subtle)]">
              <a
                href={academyHref('/dashboard')}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs text-secondary hover:text-primary hover:bg-[var(--bg-hover)] ui-transition"
              >
                <span className="truncate">Meridian Académie</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-65" />
              </a>
            </div>
          )}
        </aside>

        <main className="flex-1 min-w-0 overflow-y-auto bg-[var(--bg-app)] p-3 lg:p-4">
          {connectionState === 'DISCONNECTED' && (
            <div className="mb-3 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                Connexion au flux de marché interrompue. Les exécutions au marché nécessitant une cotation fraîche sont suspendues.
              </span>
              <span className="font-mono-num text-[11px] font-medium">Reconnexion automatique…</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
