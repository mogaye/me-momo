import React, { useEffect, useState } from 'react';
import { RefreshCw, Shield, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import type { AuditLogItem } from '@meridian/shared';

export function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'overview' | 'users' | 'academy' | 'simulator' | 'audit'>('overview');

  const [overview, setOverview] = useState<{
    stats: Record<string, number>;
    providers: Array<{ name: string; connected: boolean; lastError: string | null; latencyMs: number | null; reconnectCount: number }>;
    providerLogs: Array<{ timestamp: string; provider: string; level: string; message: string }>;
  } | null>(null);

  const [usersList, setUsersList] = useState<Array<Record<string, unknown>>>([]);
  const [userSearch, setUserSearch] = useState('');
  const [academyMods, setAcademyMods] = useState<Array<{ id: string; moduleNumber: number; title: string; published: boolean; lessons: Array<{ id: string; title: string; published: number }> }>>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [simConfig, setSimConfig] = useState<Record<string, unknown>>({});

  // Create lesson CMS form
  const [newLessonMod, setNewLessonMod] = useState('mod-1');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonSummary, setNewLessonSummary] = useState('');

  const loadAll = async () => {
    if (user?.role !== 'admin') return;
    const [ov, us, ac, au, sc] = await Promise.all([
      apiFetch<typeof overview>('/admin/overview'),
      apiFetch<Array<Record<string, unknown>>>(`/admin/users?q=${encodeURIComponent(userSearch)}`),
      apiFetch<typeof academyMods>('/admin/academy'),
      apiFetch<AuditLogItem[]>('/admin/audit-logs'),
      apiFetch<{ config: Record<string, unknown> }>('/admin/simulator/config'),
    ]);
    setOverview(ov);
    setUsersList(us);
    setAcademyMods(ac);
    setAuditLogs(au);
    setSimConfig(sc.config);
  };

  useEffect(() => {
    void loadAll();
  }, [user?.role, userSearch]);

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto panel rounded-2xl p-8 text-center text-sm text-red-300">
        Accès réservé aux administrateurs Meridian.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-400" />
            <span>Administration Globale Meridian</span>
          </h1>
          <p className="text-xs text-secondary mt-1">Supervision utilisateurs, CMS pédagogique, sources de marché et journaux d’audit.</p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'overview', label: 'Vue générale & Flux' },
            { id: 'users', label: 'Utilisateurs' },
            { id: 'academy', label: 'CMS Pédagogique' },
            { id: 'simulator', label: 'Paramètres Simulateur' },
            { id: 'audit', label: 'Journaux d’audit' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg border font-medium ${
                tab === t.id ? 'bg-blue-600 text-white border-blue-500' : 'panel text-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && overview && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(overview.stats).map(([k, v]) => (
              <div key={k} className="panel rounded-xl p-4">
                <div className="text-[11px] text-muted uppercase">{k}</div>
                <div className="text-xl font-bold font-mono-num mt-1">{v}</div>
              </div>
            ))}
          </div>

          <div className="panel rounded-xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm">État des fournisseurs de données financières</h2>
              <button
                onClick={async () => {
                  await apiFetch('/admin/simulator/providers/restart', { method: 'POST' });
                  await loadAll();
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Redémarrer les flux
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              {overview.providers.map((p) => (
                <div key={p.name} className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1">
                  <div className="font-bold flex items-center justify-between">
                    <span>{p.name}</span>
                    <span className={p.connected ? 'text-emerald-400' : 'text-red-400'}>
                      {p.connected ? 'Connecté' : 'Déconnecté'}
                    </span>
                  </div>
                  <div className="text-muted font-mono-num">
                    Latence : {p.latencyMs ?? '—'} ms • Reconnexions : {p.reconnectCount}
                  </div>
                  {p.lastError && <div className="text-red-400">{p.lastError}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="panel rounded-xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-sm flex items-center gap-1.5"><Users className="w-4 h-4" /> Gestion des membres ({usersList.length})</h2>
            <input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Rechercher email ou nom…"
              className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2">Membre</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Trades</th>
                  <th>Leçons</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {usersList.map((u) => {
                  const id = String(u.id);
                  const active = u.status === 'active';
                  return (
                    <tr key={id}>
                      <td className="py-2 font-semibold">{String(u.first_name)} {String(u.last_name)}</td>
                      <td>{String(u.email)}</td>
                      <td>{String(u.role)}</td>
                      <td className={active ? 'text-emerald-400' : 'text-red-400'}>{String(u.status)}</td>
                      <td className="font-mono-num">{Number(u.trades_count)}</td>
                      <td className="font-mono-num">{Number(u.lessons_completed)}</td>
                      <td className="text-right space-x-2">
                        <button
                          onClick={async () => {
                            await apiFetch(`/admin/users/${id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: active ? 'suspended' : 'active' }),
                            });
                            await loadAll();
                          }}
                          className="text-amber-400 hover:underline"
                        >
                          {active ? 'Suspendre' : 'Réactiver'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'academy' && (
        <div className="grid lg:grid-cols-12 gap-5 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiFetch('/admin/academy/lessons', {
                method: 'POST',
                body: JSON.stringify({
                  moduleId: newLessonMod,
                  title: newLessonTitle,
                  summary: newLessonSummary,
                  definition: newLessonSummary,
                  deepDiveText: newLessonSummary,
                }),
              });
              setNewLessonTitle('');
              setNewLessonSummary('');
              await loadAll();
            }}
            className="lg:col-span-4 panel rounded-xl p-5 space-y-3"
          >
            <h2 className="font-bold text-sm">Ajouter une leçon</h2>
            <select value={newLessonMod} onChange={(e) => setNewLessonMod(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-2">
              {academyMods.map((m) => (
                <option key={m.id} value={m.id}>Module {m.moduleNumber} : {m.title}</option>
              ))}
            </select>
            <input required placeholder="Titre de la leçon" value={newLessonTitle} onChange={(e) => setNewLessonTitle(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
            <textarea required rows={3} placeholder="Résumé / Contenu" value={newLessonSummary} onChange={(e) => setNewLessonSummary(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg p-2" />
            <button type="submit" className="w-full py-2 rounded-xl bg-blue-600 text-white font-semibold">Publier la leçon</button>
          </form>

          <div className="lg:col-span-8 panel rounded-xl p-5 space-y-3">
            <h2 className="font-bold text-sm">Modules &amp; Leçons publiés</h2>
            {academyMods.map((m) => (
              <div key={m.id} className="p-3 rounded-lg bg-[var(--bg-elevated)] space-y-2">
                <div className="flex items-center justify-between font-semibold">
                  <span>Module {m.moduleNumber} — {m.title}</span>
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/academy/modules/${m.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ published: !m.published }),
                      });
                      await loadAll();
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] ${m.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600 text-slate-200'}`}
                  >
                    {m.published ? 'Publié' : 'Dépublié'}
                  </button>
                </div>
                <div className="pl-3 space-y-1 text-secondary">
                  {m.lessons.map((l) => (
                    <div key={l.id} className="flex justify-between">
                      <span>• {l.title}</span>
                      <span>{l.published ? 'Actif' : 'Masqué'}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'simulator' && (
        <div className="panel rounded-xl p-5 space-y-4 text-xs">
          <h2 className="font-bold text-sm">Paramètres globaux du moteur de simulation</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {['default_initial_balance', 'default_commission_bps', 'default_slippage_bps', 'margin_call_level_pct', 'stop_out_level_pct'].map((k) => (
              <label key={k} className="space-y-1">
                <span className="text-muted block">{k}</span>
                <input
                  type="number"
                  value={Number(simConfig[k] ?? 0)}
                  onChange={(e) => setSimConfig((p) => ({ ...p, [k]: Number(e.target.value) }))}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num"
                />
              </label>
            ))}
          </div>
          <button
            onClick={async () => {
              await apiFetch('/admin/simulator/config', { method: 'PUT', body: JSON.stringify(simConfig) });
              await loadAll();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold"
          >
            Sauvegarder configuration
          </button>
        </div>
      )}

      {tab === 'audit' && (
        <div className="panel rounded-xl p-5 space-y-2 text-xs">
          <h2 className="font-bold text-sm">Journaux d’audit et sécurité</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="py-2">Horodatage</th>
                  <th>Acteur</th>
                  <th>Action</th>
                  <th>Ressource</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono-num">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-1.5 text-[11px]">{new Date(log.createdAt).toLocaleString('fr-FR')}</td>
                    <td className="font-sans">{log.actorEmail || log.userId || 'Système'}</td>
                    <td className="text-blue-400">{log.action}</td>
                    <td>{log.resourceType}</td>
                    <td>{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
