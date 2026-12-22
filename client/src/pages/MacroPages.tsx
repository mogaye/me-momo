import { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Newspaper } from 'lucide-react';
import type { EconomicEvent, NewsArticle } from '@meridian/shared';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.js';

export function CalendarPage() {
  const { profile } = useAuth();
  const [data, setData] = useState<{
    events: EconomicEvent[];
    source: string;
    available: boolean;
    lastUpdated: string | null;
    error?: string;
  } | null>(null);
  const [impactFilter, setImpactFilter] = useState<'ALL' | 'High' | 'Medium' | 'Low'>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');

  const tz = profile?.timezone || 'Europe/Paris';

  useEffect(() => {
    void apiFetch<typeof data>('/market/calendar').then(setData).catch(() => {});
  }, []);

  const currencies = Array.from(new Set(data?.events.map((e) => e.currency) || [])).sort();
  const filtered = (data?.events || []).filter((e) => {
    if (impactFilter !== 'ALL' && e.impact !== impactFilter) return false;
    if (currencyFilter !== 'ALL' && e.currency !== currencyFilter) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-400" />
            <span>Calendrier Économique Temps Réel</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Fuseau horaire affiché : <strong>{tz}</strong> • Source : {data?.source || 'Chargement…'}
          </p>
        </div>
        {data?.lastUpdated && (
          <div className="text-xs text-muted">
            Actualisé : {new Date(data.lastUpdated).toLocaleTimeString('fr-FR', { timeZone: tz })}
          </div>
        )}
      </div>

      {data?.error && !data.available && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-300">
          {data.error}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center text-xs">
        <div className="flex gap-1.5">
          {[
            { id: 'ALL', label: 'Tous impacts' },
            { id: 'High', label: 'Élevé (Rouge)' },
            { id: 'Medium', label: 'Moyen (Orange)' },
            { id: 'Low', label: 'Faible (Gris)' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setImpactFilter(f.id as typeof impactFilter)}
              className={`px-3 py-1.5 rounded-lg border font-medium ${
                impactFilter === f.id ? 'bg-blue-600 text-white border-blue-500' : 'panel text-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          value={currencyFilter}
          onChange={(e) => setCurrencyFilter(e.target.value)}
          className="panel rounded-lg px-3 py-1.5"
        >
          <option value="ALL">Toutes devises</option>
          {currencies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="panel rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] text-[11px] uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Date &amp; Heure ({tz})</th>
              <th className="px-3 py-3">Pays / Devise</th>
              <th className="px-3 py-3">Événement</th>
              <th className="px-3 py-3">Impact</th>
              <th className="px-3 py-3">Prévision</th>
              <th className="px-3 py-3">Précédent</th>
              <th className="px-4 py-3">Publié</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted">
                  {data ? 'Aucun événement ne correspond à vos filtres.' : 'Chargement du calendrier économique…'}
                </td>
              </tr>
            ) : (
              filtered.map((e) => {
                const dt = new Date(e.dateIso);
                return (
                  <tr key={e.id} className="hover:bg-[var(--bg-hover)]/30">
                    <td className="px-4 py-3 font-mono-num whitespace-nowrap">
                      {dt.toLocaleDateString('fr-FR', { timeZone: tz, day: '2-digit', month: '2-digit' })}{' '}
                      <strong>{dt.toLocaleTimeString('fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit' })}</strong>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-bold">{e.currency}</span>{' '}
                      <span className="text-muted text-[11px]">({e.country})</span>
                    </td>
                    <td className="px-3 py-3 font-medium">{e.title}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          e.impact === 'High'
                            ? 'bg-red-500/20 text-red-400'
                            : e.impact === 'Medium'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-slate-500/20 text-slate-400'
                        }`}
                      >
                        {e.impact === 'High' ? 'Élevé' : e.impact === 'Medium' ? 'Moyen' : 'Faible'}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono-num text-secondary">{e.forecast}</td>
                    <td className="px-3 py-3 font-mono-num text-muted">{e.previous}</td>
                    <td className="px-4 py-3 font-mono-num font-bold text-primary">{e.actual}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function NewsPage() {
  const [data, setData] = useState<{
    articles: NewsArticle[];
    available: boolean;
    lastUpdated: string | null;
    sourcesChecked: string[];
  } | null>(null);
  const [cat, setCat] = useState<string>('Toutes');

  useEffect(() => {
    void apiFetch<typeof data>('/market/news').then(setData).catch(() => {});
  }, []);

  const categories = [
    'Toutes',
    'Forex',
    'Actions',
    'Indices',
    'Matières premières',
    'Cryptomonnaies',
    'Économie mondiale',
    'Banques centrales',
    'Géopolitique',
  ];

  const articles = (data?.articles || []).filter((a) => cat === 'Toutes' || a.category === cat);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-blue-400" />
            <span>Actualités Financières en Direct</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Flux authentiques vérifiés (FXStreet, Cointelegraph, CNBC, MarketWatch, Investing, BCE). Aucune actualité inventée.
          </p>
        </div>
        {data?.lastUpdated && (
          <span className="text-xs text-muted">
            MàJ : {new Date(data.lastUpdated).toLocaleTimeString('fr-FR')}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg border font-medium ${
              cat === c ? 'bg-blue-600 text-white border-blue-500' : 'panel text-secondary hover:text-primary'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {!data ? (
          <div className="col-span-full panel rounded-xl p-8 text-center text-sm text-secondary">
            Chargement des flux d’actualités financières…
          </div>
        ) : articles.length === 0 ? (
          <div className="col-span-full panel rounded-xl p-8 text-center text-sm text-muted">
            Aucun article disponible dans cette catégorie pour le moment.
          </div>
        ) : (
          articles.map((art) => (
            <a
              key={art.id}
              href={art.url}
              target="_blank"
              rel="noreferrer"
              className="panel rounded-xl p-5 hover:border-blue-500/50 transition flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 font-semibold">{art.category}</span>
                  <span className="text-muted">
                    {new Date(art.publishedAt).toLocaleDateString('fr-FR')}{' '}
                    {new Date(art.publishedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h2 className="font-bold text-sm leading-snug text-primary">{art.title}</h2>
                <p className="text-xs text-secondary line-clamp-3">{art.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] text-blue-400">
                <span className="font-medium">{art.source}</span>
                <span className="flex items-center gap-1">
                  Lire l’article original <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
