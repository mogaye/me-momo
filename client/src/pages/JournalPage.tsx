import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Plus, Trash2 } from 'lucide-react';
import type { JournalEntry, OrderSide } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { useMarket } from '../contexts/MarketContext.js';
import { apiFetch } from '../lib/api.js';

export function JournalPage() {
  const { user } = useAuth();
  const { assets } = useMarket();
  const [searchParams] = useSearchParams();

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [stats, setStats] = useState<{
    totalEntries: number;
    byEmotion: Record<string, { count: number; totalPnl: number; losses: number }>;
    topMistakes: Array<{ mistake: string; count: number }>;
  } | null>(null);

  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'BTCUSDT');
  const [side, setSide] = useState<OrderSide>((searchParams.get('side') as OrderSide) || 'BUY');
  const [entryReason, setEntryReason] = useState('');
  const [strategyUsed, setStrategyUsed] = useState('Pullback trading');
  const [signalIdentified, setSignalIdentified] = useState('');
  const [plannedRisk, setPlannedRisk] = useState('1% du capital');
  const [targetGoal, setTargetGoal] = useState('Ratio R/R 2:1');
  const [emotionalState, setEmotionalState] = useState<JournalEntry['emotionalState']>('calme');
  const [whatWentWell, setWhatWentWell] = useState('');
  const [whatToAvoid, setWhatToAvoid] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');
  const [snapshot, setSnapshot] = useState<string | null>(() => localStorage.getItem('meridian_draft_snapshot'));

  const load = async () => {
    if (!user) return;
    const [list, st] = await Promise.all([
      apiFetch<JournalEntry[]>('/analytics/journal'),
      apiFetch<typeof stats>('/analytics/journal/stats'),
    ]);
    setEntries(list);
    setStats(st);
  };

  useEffect(() => {
    void load();
  }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/analytics/journal', {
      method: 'POST',
      body: JSON.stringify({
        transactionId: searchParams.get('tx'),
        symbol,
        side,
        entryReason,
        strategyUsed,
        signalIdentified,
        plannedRisk,
        targetGoal,
        emotionalState,
        whatWentWell,
        whatToAvoid,
        personalNotes,
        chartSnapshotData: snapshot,
      }),
    });
    localStorage.removeItem('meridian_draft_snapshot');
    setSnapshot(null);
    setEntryReason('');
    setSignalIdentified('');
    setWhatWentWell('');
    setWhatToAvoid('');
    setPersonalNotes('');
    await load();
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto panel rounded-2xl p-8 text-center space-y-3">
        <h1 className="text-xl font-bold">Journal de Trading Psychologique</h1>
        <p className="text-xs text-secondary">Connectez-vous pour enregistrer vos analyses et détecter vos biais récurrents.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-400" />
          <span>Journal de Trading &amp; Psychologie</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Documentez vos raisons d’entrée, votre stratégie, votre état émotionnel et identifiez vos erreurs répétitives.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={submit} className="lg:col-span-5 panel rounded-xl p-5 space-y-3 text-xs">
          <h2 className="font-bold text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-400" /> Nouvelle fiche de journal
          </h2>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>Actif</span>
              <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5">
                {assets.map((a) => (
                  <option key={a.symbol} value={a.symbol}>{a.displaySymbol}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span>Sens</span>
              <select value={side} onChange={(e) => setSide(e.target.value as OrderSide)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5">
                <option value="BUY">BUY (Achat)</option>
                <option value="SELL">SELL (Vente)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>Stratégie utilisée</span>
              <input value={strategyUsed} onChange={(e) => setStrategyUsed(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span>État émotionnel</span>
              <select value={emotionalState} onChange={(e) => setEmotionalState(e.target.value as JournalEntry['emotionalState'])} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5">
                <option value="calme">Calme &amp; Discipliné</option>
                <option value="confiant">Confiant</option>
                <option value="hesitant">Hésitant</option>
                <option value="anxieux">Anxieux / Stressé</option>
                <option value="fomo">FOMO (Peur de rater)</option>
                <option value="revenge">Revenge trading</option>
                <option value="euphorique">Euphorique (Excès confiance)</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span>Pourquoi j’ai pris cette position</span>
            <input required value={entryReason} onChange={(e) => setEntryReason(e.target.value)} placeholder="Ex : Retest du support H4 + confluence EMA20" className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
          </label>

          <label className="block space-y-1">
            <span>Signal identifié</span>
            <input value={signalIdentified} onChange={(e) => setSignalIdentified(e.target.value)} placeholder="Ex : Marteau haussier + divergence RSI" className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>Risque prévu</span>
              <input value={plannedRisk} onChange={(e) => setPlannedRisk(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span>Objectif visé</span>
              <input value={targetGoal} onChange={(e) => setTargetGoal(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
            </label>
          </div>

          <label className="block space-y-1">
            <span>Ce que j’ai bien fait</span>
            <input value={whatWentWell} onChange={(e) => setWhatWentWell(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
          </label>

          <label className="block space-y-1">
            <span>Ce que j’aurais dû éviter</span>
            <input value={whatToAvoid} onChange={(e) => setWhatToAvoid(e.target.value)} placeholder="Ex : Entré avant clôture bougie" className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5" />
          </label>

          <label className="block space-y-1">
            <span>Notes personnelles</span>
            <textarea rows={2} value={personalNotes} onChange={(e) => setPersonalNotes(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg p-2" />
          </label>

          {snapshot && (
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400">Capture graphique attachée :</span>
                <button type="button" onClick={() => setSnapshot(null)} className="text-red-400">Retirer</button>
              </div>
              <img src={snapshot} alt="Capture graphique" className="rounded-lg border border-[var(--border-subtle)] max-h-36 object-cover" />
            </div>
          )}

          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold">
            Enregistrer dans le Journal
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {stats && stats.totalEntries > 0 && (
            <div className="panel rounded-xl p-4 space-y-3 text-xs">
              <h2 className="font-bold text-sm">Analyse des biais &amp; erreurs répétitives ({stats.totalEntries} fiches)</h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(stats.byEmotion).map(([em, d]) => (
                  <div key={em} className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="capitalize font-semibold">{em}</span> : {d.count} trade(s)
                  </div>
                ))}
              </div>
              {stats.topMistakes.length > 0 && (
                <div className="space-y-1">
                  <div className="text-amber-400 font-semibold">Erreurs récurrentes identifiées :</div>
                  {stats.topMistakes.map((m) => (
                    <div key={m.mistake} className="text-secondary">• {m.mistake} ({m.count}×)</div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {entries.length === 0 ? (
              <div className="panel rounded-xl p-8 text-center text-xs text-muted">
                Votre journal est vide. Prenez l’habitude de consigner chaque décision importante !
              </div>
            ) : (
              entries.map((e) => (
                <div key={e.id} className="panel rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{e.symbol}</span>
                      {e.side && (
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${e.side === 'BUY' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                          {e.side}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 capitalize">{e.emotionalState}</span>
                      <span className="text-muted">{e.strategyUsed}</span>
                    </div>
                    <button
                      onClick={async () => {
                        await apiFetch(`/analytics/journal/${e.id}`, { method: 'DELETE' });
                        await load();
                      }}
                      className="text-muted hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p><strong>Raison :</strong> {e.entryReason}</p>
                  {e.signalIdentified && <p className="text-secondary"><strong>Signal :</strong> {e.signalIdentified}</p>}
                  <div className="grid sm:grid-cols-2 gap-2 text-[11px] text-secondary">
                    {e.whatWentWell && <div className="p-2 rounded bg-emerald-500/10">✓ {e.whatWentWell}</div>}
                    {e.whatToAvoid && <div className="p-2 rounded bg-red-500/10">✕ {e.whatToAvoid}</div>}
                  </div>
                  {e.chartSnapshotData && (
                    <img src={e.chartSnapshotData} alt="Graphique journal" className="rounded-lg max-h-48 border border-[var(--border-subtle)]" />
                  )}
                  <div className="text-[10px] text-muted">{new Date(e.createdAt).toLocaleString('fr-FR')}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
