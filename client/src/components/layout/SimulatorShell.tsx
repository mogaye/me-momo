import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Briefcase,
  CandlestickChart,
  Clock,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe,
  History,
  Home,
  Layers,
  ListChecks,
  LogOut,
  Menu,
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
import type { NotificationItem } from '@meridian/shared';

export function SimulatorShell({ children }: { children: React.ReactNode }) {
  const { user, profile, unreadNotifications, setUnreadNotifications, logout } = useAuth();
  const { clock, connectionState } = useMarket();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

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

  const navGroups = [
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
      label: 'Compte & Portefeuille',
      items: [
        { to: '/simulator/portfolio', label: 'Portefeuille', icon: Briefcase },
        { to: '/simulator/positions', label: 'Positions', icon: Layers },
        { to: '/simulator/orders', label: 'Ordres', icon: ListChecks },
        { to: '/simulator/history', label: 'Historique', icon: Clock },
      ],
    },
    {
      label: 'Analyse & Journal',
      items: [
        { to: '/simulator/statistics', label: 'Statistiques', icon: BarChart3 },
        { to: '/simulator/journal', label: 'Journal', icon: FileText },
        { to: '/simulator/settings', label: 'Paramètres', icon: Settings },
      ],
    },
    {
      label: 'Modes de Simulation',
      items: [
        { to: '/simulator/replay', label: 'Replay Historique', icon: History },
        { to: '/simulator/scenarios', label: 'Scénarios', icon: FlaskConical },
        { to: '/simulator/stress-test', label: 'Stress Test', icon: ShieldAlert },
        { to: '/simulator/backtesting', label: 'Backtesting', icon: Activity },
        { to: '/simulator/competition', label: 'Compétition', icon: Trophy },
      ],
    },
  ];

  return (
    <div className="simulator-theme min-h-screen flex flex-col bg-[var(--bg-app)] text-primary">
      {/* Institutional Dark Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 backdrop-blur px-3 lg:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--bg-hover)] shrink-0"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/simulator" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center shadow shadow-emerald-500/20">
              <CandlestickChart className="w-4 h-4 text-[#04070d]" />
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-wider text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap">
                <span>TRADING SIMULATOR</span>
              </div>
              <div className="text-[10px] text-muted uppercase tracking-widest hidden sm:block">
                Environnement virtuel professionnel
              </div>
            </div>
          </Link>
        </div>

        {/* Synchronized Server Clock & World Sessions */}
        <div className="hidden xl:flex items-center gap-3 text-xs min-w-0">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono-num whitespace-nowrap shrink-0">
            <span className="text-muted capitalize">{realDateStr}</span>
            <span className="text-primary font-semibold">{userLocalClock}</span>
            <span className="text-[10px] text-muted">({userTz.split('/')[1] || userTz})</span>
            <span className="text-[var(--border-strong)]">|</span>
            <span className="text-sky-400 font-semibold">{utcClock} UTC</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {clock?.sessions.slice(1, 6).map((s) => (
              <span
                key={s.id}
                title={`${s.name} (${s.hoursLabel}) — Heure locale : ${s.localTime}`}
                className={`px-2 py-0.5 rounded text-[10px] border flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  s.isOpen
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                    : 'bg-[var(--bg-elevated)] text-muted border-[var(--border-subtle)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.isOpen ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                {s.city}
              </span>
            ))}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 relative shrink-0">
          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border whitespace-nowrap shrink-0 ${
              connectionState === 'CONNECTED'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : connectionState === 'POLLING'
                  ? 'bg-sky-500/10 text-sky-300 border-sky-500/25'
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
                ? 'Live'
                : connectionState === 'POLLING'
                  ? 'REST'
                  : 'Hors ligne'}
            </span>
          </div>

          <a
            href={academyHref('/dashboard')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[11px] font-medium text-secondary hover:text-primary whitespace-nowrap shrink-0 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Académie</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          {user ? (
            <>
              <button
                onClick={() => void openNotifications()}
                className="relative p-2 rounded-md hover:bg-[var(--bg-hover)] text-secondary"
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
                to="/simulator/settings"
                className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-sky-500/50 text-xs whitespace-nowrap shrink-0"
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
                className="p-2 rounded-md hover:bg-red-500/10 text-secondary hover:text-red-400"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-md text-xs font-medium border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap shrink-0"
              >
                Compte
              </Link>
            </div>
          )}

          {notifOpen && (
            <div className="absolute right-0 top-11 z-50 w-80 sm:w-96 panel-elevated rounded-xl shadow-2xl border border-[var(--border-strong)] overflow-hidden">
              <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs font-semibold">Alertes &amp; Exécutions</span>
                <button onClick={() => void markAllRead()} className="text-xs text-sky-400 hover:underline">
                  Tout marquer comme lu
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-xs text-muted text-center">Aucune alerte pour le moment.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-3 text-xs ${n.read ? 'opacity-70' : 'bg-sky-500/5'}`}>
                      <div className="font-semibold flex items-center justify-between gap-2">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-muted font-mono-num">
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

      {/* Body with Independent Simulator Sidebar */}
      <div className="flex-1 flex min-h-0">
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-40 block' : 'hidden'
          } lg:block w-56 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-y-auto p-2.5`}
        >
          <div className="mb-3 px-2.5 py-2 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[10px] leading-snug text-secondary">
            <div className="font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">
              Capital 100 % virtuel
            </div>
            Comptes et ordres strictement simulés à des fins d’entraînement.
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
                        end={item.end}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition whitespace-nowrap ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary border border-transparent'
                          }`
                        }
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-5 pt-3 border-t border-[var(--border-subtle)]">
            <a
              href={academyHref('/dashboard')}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs text-secondary hover:text-primary hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition"
            >
              <span className="truncate">Retour à l’Académie</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
            </a>
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-y-auto p-3 lg:p-5 bg-[var(--bg-app)]">
          {connectionState === 'DISCONNECTED' && (
            <div className="mb-3 px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center justify-between gap-3">
              <span>
                Flux de marché temps réel interrompu. Les exécutions au marché nécessitant une cotation fraîche sont temporairement suspendues.
              </span>
              <span className="font-mono-num font-semibold whitespace-nowrap shrink-0">Reconnexion…</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
