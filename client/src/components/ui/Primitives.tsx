import React from 'react';
import { AlertCircle, Clock, Database, Radio, WifiOff } from 'lucide-react';
import type { DataFreshness } from '@meridian/shared';

/** Minimal geometric SVG wordmark shared across Academy and Simulator */
export function BrandMark({ variant }: { variant: 'academy' | 'simulator' }) {
  const accent = variant === 'simulator' ? '#10b981' : '#3b82f6';
  const secondary = variant === 'simulator' ? '#38bdf8' : '#14b8a6';
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" stroke={accent} strokeOpacity="0.45" strokeWidth="1.25" />
      <path d="M6.5 16V10.5L10 13.5L14 8.5L17.5 12V16" stroke={accent} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="8.5" r="1.5" fill={secondary} />
    </svg>
  );
}

/** Quiet editorial page header — zero boxed card clutter */
export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
      <div className="space-y-1.5 min-w-0">
        {kicker && (
          <div className="text-xs font-medium text-[var(--accent)] tracking-wide">
            {kicker}
          </div>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary tracking-tight balance-text">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-secondary max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

/** Explicit non-hue-only data freshness label */
export function FreshnessLabel({
  freshness,
  timestamp,
}: {
  freshness?: DataFreshness;
  timestamp?: number | string | null;
}) {
  const timeStr = timestamp
    ? new Date(timestamp).toLocaleTimeString('fr-FR', { hour12: false })
    : null;

  if (freshness === 'REALTIME') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 whitespace-nowrap">
        <Radio className="w-3.5 h-3.5 shrink-0" />
        <span>Temps réel</span>
        {timeStr && <span className="text-muted font-mono-num">· {timeStr}</span>}
      </span>
    );
  }
  if (freshness === 'DELAYED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-amber-400 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Différée</span>
        {timeStr && <span className="text-muted font-mono-num">· {timeStr}</span>}
      </span>
    );
  }
  if (freshness === 'HISTORICAL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-sky-400 whitespace-nowrap">
        <Database className="w-3.5 h-3.5 shrink-0" />
        <span>Historique</span>
        {timeStr && <span className="text-muted font-mono-num">· {timeStr}</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-red-400 whitespace-nowrap">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Indisponible</span>
    </span>
  );
}

/** Clean, consistent empty state */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-6 text-center flex flex-col items-center justify-center gap-2.5">
      <div className="text-muted">
        {icon || <AlertCircle className="w-6 h-6" />}
      </div>
      <div className="font-display font-semibold text-sm text-primary">{title}</div>
      <p className="text-xs text-secondary max-w-md leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

/** Loading skeleton row matching table/list geometry */
export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      className={`rounded bg-[var(--bg-hover)]/70 animate-pulse ${className}`}
      aria-hidden="true"
    />
  );
}
