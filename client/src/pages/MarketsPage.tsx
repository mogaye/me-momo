import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CandlestickChart, Search } from 'lucide-react';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import type { Asset, MarketCategory } from '@meridian/shared';
import { apiFetch } from '../lib/api.js';

function MarketRow({ asset }: { asset: Asset }) {
  const q = useQuote(asset.symbol);
  const up = (q?.changePct24h ?? 0) >= 0;

  return (
    <tr className="border-t border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]/40 text-xs">
      <td className="px-4 py-3 font-semibold">
        <div>{asset.displaySymbol}</div>
        <div className="text-[11px] text-muted font-normal">{asset.name}</div>
      </td>
      <td className="px-3 py-3 capitalize text-secondary">{asset.category.replace('_', ' ')}</td>
      <td className="px-3 py-3 font-mono-num font-semibold">
        {q && q.price > 0 ? q.price.toFixed(asset.decimals) : '—'}
      </td>
      <td className="px-3 py-3 font-mono-num text-secondary">
        {q && q.bid > 0 ? q.bid.toFixed(asset.decimals) : '—'}
      </td>
      <td className="px-3 py-3 font-mono-num text-secondary">
        {q && q.ask > 0 ? q.ask.toFixed(asset.decimals) : '—'}
      </td>
      <td className="px-3 py-3 font-mono-num text-muted">
        {q && q.price > 0 ? `${q.spreadBps.toFixed(1)} bps` : '—'}
      </td>
      <td className={`px-3 py-3 font-mono-num font-semibold ${up ? 'text-emerald-400' : 'text-red-400'}`}>
        {q && q.price > 0 ? `${up ? '+' : ''}${q.changePct24h.toFixed(2)}%` : '—'}
      </td>
      <td className="px-3 py-3">
        {q?.freshness === 'REALTIME' ? (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px]">Temps réel</span>
        ) : q?.freshness === 'DELAYED' ? (
          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px]">Différée</span>
        ) : q?.freshness === 'HISTORICAL' ? (
          <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 text-[10px]">Fermé / Hist.</span>
        ) : (
          <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[10px]">Indisponible</span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <Link
          to={`/simulator/terminal?symbol=${asset.symbol}`}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]"
        >
          <CandlestickChart className="w-3.5 h-3.5" />
          <span>Ouvrir Terminal</span>
        </Link>
      </td>
    </tr>
  );
}

export function MarketsPage() {
  const { assets } = useMarket();
  const [cat, setCat] = useState<'all' | MarketCategory>('all');
  const [search, setSearch] = useState('');
  const [ecb, setEcb] = useState<{ date?: string; rates?: Record<string, number> } | null>(null);

  useEffect(() => {
    void apiFetch<typeof ecb>('/market/ecb').then(setEcb).catch(() => {});
  }, []);

  const filtered = assets.filter((a) => {
    if (cat !== 'all' && a.category !== cat) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return a.symbol.toLowerCase().includes(q) || a.displaySymbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Marchés Financiers en Temps Réel</h1>
          <p className="text-xs text-secondary mt-1">
            Cotations authentiques issues de Binance WebSocket, Yahoo Finance et de la Banque Centrale Européenne (BCE).
          </p>
        </div>

        {ecb?.rates && (
          <div className="panel-elevated rounded-xl px-4 py-2.5 text-xs space-y-1">
            <div className="text-[11px] text-blue-400 font-semibold">Taux de référence BCE ({ecb.date}) — Base EUR</div>
            <div className="flex flex-wrap gap-3 font-mono-num">
              {Object.entries(ecb.rates).map(([k, v]) => (
                <span key={k}>
                  {k}: <strong>{v}</strong>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `Tous (${assets.length})` },
            { id: 'cryptomonnaies', label: 'Cryptomonnaies' },
            { id: 'forex', label: 'Forex' },
            { id: 'actions', label: 'Actions' },
            { id: 'indices', label: 'Indices' },
            { id: 'matieres_premieres', label: 'Matières premières' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id as typeof cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                cat === c.id ? 'bg-blue-600 text-white border-blue-500' : 'panel text-secondary hover:text-primary'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 panel rounded-xl px-3 py-1.5 w-full sm:w-64">
          <Search className="w-4 h-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher symbole ou actif…"
            className="bg-transparent text-xs outline-none flex-1"
          />
        </div>
      </div>

      <div className="panel rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[var(--bg-elevated)] text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Instrument</th>
              <th className="px-3 py-3">Marché</th>
              <th className="px-3 py-3">Dernier Prix</th>
              <th className="px-3 py-3">Bid</th>
              <th className="px-3 py-3">Ask</th>
              <th className="px-3 py-3">Spread</th>
              <th className="px-3 py-3">Variation</th>
              <th className="px-3 py-3">Statut Flux</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <MarketRow key={a.symbol} asset={a} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
