import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FlaskConical, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';

interface ScenarioDef {
  id: string;
  title: string;
  description: string;
  tag: string;
  prices: number[];
  hint: string;
}

const SYNTHETIC_SCENARIOS: ScenarioDef[] = [
  {
    id: 'flash-crash',
    title: 'Flash Crash & Rebond en V',
    description: 'Chute brutale de volatilité suivie d’une chasse aux stops puis d’une réintégration rapide.',
    tag: 'Volatilité extrême',
    prices: [100, 100.8, 101.2, 100.5, 98.4, 94.1, 89.5, 86.2, 91.4, 94.8, 97.2, 99.6, 101.5, 102.3, 101.8, 103.1],
    hint: 'Observez l’importance du dimensionnement de position et de ne pas placer un levier excessif face aux mèches de liquidation.',
  },
  {
    id: 'fakeout-range',
    title: 'Range Compression & Faux Breakout',
    description: 'Accumulation étroite suivie d’une fausse cassure haussière piège (bull trap) et retournement baissier.',
    tag: 'Piège de liquidité',
    prices: [100, 101.5, 99.2, 101.1, 99.5, 101.4, 102.9, 103.6, 101.2, 98.9, 96.4, 95.1, 94.2, 93.5, 94.8, 92.6],
    hint: 'Attendre la confirmation de clôture et définir un Stop Loss sous la réintégration évite d’être piégé.',
  },
  {
    id: 'news-spike',
    title: 'Annonce Macro (Spike Bidirectionnel)',
    description: 'Élargissement soudain du spread avec balayage haut/bas avant le vrai mouvement directionnel.',
    tag: 'Événement macro',
    prices: [100, 100.2, 100.1, 103.8, 96.7, 101.9, 104.2, 105.6, 106.9, 107.4, 106.5, 108.1, 109.7, 110.2, 111.5, 112.4],
    hint: 'Durant une publication majeure, les stops serrés sont fréquemment déclenchés par le bruit initial.',
  },
];

export function ScenarioSimulatorPage() {
  const [selectedId, setSelectedId] = useState(SYNTHETIC_SCENARIOS[0].id);
  const [step, setStep] = useState(4);
  const [decision, setDecision] = useState<'NONE' | 'BUY' | 'SELL'>('NONE');
  const [entryPrice, setEntryPrice] = useState<number | null>(null);

  const scenario = SYNTHETIC_SCENARIOS.find((s) => s.id === selectedId) || SYNTHETIC_SCENARIOS[0];
  const visible = scenario.prices.slice(0, step);
  const currentPrice = visible[visible.length - 1];
  const pnlPct = useMemo(() => {
    if (decision === 'NONE' || entryPrice === null) return 0;
    return decision === 'BUY' ? ((currentPrice - entryPrice) / entryPrice) * 100 : ((entryPrice - currentPrice) / entryPrice) * 100;
  }, [decision, entryPrice, currentPrice]);

  const resetScenario = (id: string) => {
    setSelectedId(id);
    setStep(4);
    setDecision('NONE');
    setEntryPrice(null);
  };

  // Render SVG path
  const w = 680;
  const h = 210;
  const pad = 24;
  const minP = Math.min(...scenario.prices) - 1;
  const maxP = Math.max(...scenario.prices) + 1;
  const span = Math.max(1, maxP - minP);
  const coords = visible
    .map((p, i) => {
      const x = pad + (i / (scenario.prices.length - 1)) * (w - pad * 2);
      const y = h - pad - ((p - minP) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-8">
      <div className="panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1.5">
            <AlertTriangle className="w-3 h-3" /> Données synthétiques — Entraînement uniquement
          </div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-sky-400" />
            <span>Scenario Simulator</span>
          </h1>
          <p className="text-xs text-secondary mt-0.5">
            Testez vos réflexes sur des séquences de marché construites à des fins pédagogiques (clairement distinctes du flux Live Market).
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {SYNTHETIC_SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => resetScenario(s.id)}
            className={`text-left p-4 rounded-xl border transition ${
              s.id === selectedId
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'panel hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold">{s.tag}</div>
            <div className="font-bold text-sm mt-1">{s.title}</div>
            <div className="text-xs text-secondary mt-1">{s.description}</div>
          </button>
        ))}
      </div>

      <div className="panel rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono-num text-xs">
            Prix synthétique : <strong className="text-lg text-primary">{currentPrice.toFixed(2)}</strong>
            <span className="text-muted ml-3">Bougie {step} / {scenario.prices.length}</span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => {
                setDecision('BUY');
                setEntryPrice(currentPrice);
              }}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
            >
              Simuler ACHAT
            </button>
            <button
              onClick={() => {
                setDecision('SELL');
                setEntryPrice(currentPrice);
              }}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold"
            >
              Simuler VENTE
            </button>
            <button
              onClick={() => setStep((s) => Math.min(scenario.prices.length, s + 1))}
              disabled={step >= scenario.prices.length}
              className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center gap-1.5 disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5" /> Bougie suivante
            </button>
            <button
              onClick={() => resetScenario(selectedId)}
              className="px-3 py-2 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-hover)] flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56 bg-[var(--bg-app)] rounded-lg border border-[var(--border-subtle)]">
          <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={coords} />
        </svg>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="text-muted">Position simulée</div>
            <div className="font-mono-num font-bold text-sm mt-1">
              {decision === 'NONE' ? 'Aucune' : `${decision} @ ${entryPrice?.toFixed(2)}`}
              {decision !== 'NONE' && (
                <span className={`ml-3 ${pnlPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%)
                </span>
              )}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200">
            <strong>Leçon clé :</strong> {scenario.hint}
          </div>
        </div>
      </div>
    </div>
  );
}

interface StressTestResult {
  syntheticDisclaimer: string;
  priceShockPct: number;
  spreadMultiplier: number;
  currentBalance: number;
  totalMarginUsed: number;
  stressedFloatingPnl: number;
  extraSpreadCost: number;
  projectedEquity: number;
  projectedMarginLevelPct: number | null;
  riskStatus: 'NO_EXPOSURE' | 'SAFE' | 'WATCH' | 'MARGIN_CALL' | 'LIQUIDATION';
  positions: Array<{
    id: string;
    symbol: string;
    side: string;
    entryPrice: number;
    currentPrice: number;
    stressedPrice: number;
    stressedPnl: number;
  }>;
}

export function StressTestPage() {
  const { user } = useAuth();
  const [shockPct, setShockPct] = useState(-10);
  const [spreadMult, setSpreadMult] = useState(3);
  const [result, setResult] = useState<StressTestResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runStress = async (shock = shockPct, spread = spreadMult) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch<StressTestResult>('/analytics/stress-test', {
        method: 'POST',
        body: JSON.stringify({ priceShockPct: shock, spreadMultiplier: spread }),
      });
      setResult(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) void runStress(shockPct, spreadMult);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto panel rounded-xl p-8 text-center space-y-3">
        <h1 className="text-lg font-bold">Stress Test de Portefeuille</h1>
        <p className="text-xs text-secondary">Connectez-vous pour tester la résistance de vos positions virtuelles.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  const statusColors: Record<StressTestResult['riskStatus'], string> = {
    NO_EXPOSURE: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    SAFE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    WATCH: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    MARGIN_CALL: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    LIQUIDATION: 'bg-red-500/15 text-red-400 border-red-500/30',
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-8">
      <div className="panel rounded-xl p-5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1.5">
          <AlertTriangle className="w-3 h-3" /> Choc synthétique appliqué à vos positions virtuelles réelles
        </div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-400" />
          <span>Stress Test &amp; Résilience de Marge</span>
        </h1>
        <p className="text-xs text-secondary mt-0.5">
          Mesurez l’impact d’un mouvement violent et d’un élargissement de spread sur votre équité et votre niveau de marge.
        </p>
      </div>

      <div className="panel rounded-xl p-5 grid md:grid-cols-3 gap-4 items-end text-xs">
        <label className="space-y-1.5">
          <span className="text-secondary flex justify-between">
            <span>Choc de prix (%)</span>
            <strong className="font-mono-num text-primary">{shockPct > 0 ? `+${shockPct}%` : `${shockPct}%`}</strong>
          </span>
          <input
            type="range"
            min={-40}
            max={40}
            step={1}
            value={shockPct}
            onChange={(e) => setShockPct(Number(e.target.value))}
            className="w-full accent-red-500"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-secondary flex justify-between">
            <span>Multiplicateur de spread</span>
            <strong className="font-mono-num text-primary">{spreadMult}×</strong>
          </span>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={spreadMult}
            onChange={(e) => setSpreadMult(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>

        <button
          onClick={() => void runStress(shockPct, spreadMult)}
          disabled={loading}
          className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
        >
          {loading ? 'Calcul…' : 'Lancer le Stress Test'}
        </button>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="panel rounded-xl p-4">
              <div className="text-[10px] uppercase text-muted">Solde actuel</div>
              <div className="text-lg font-bold font-mono-num mt-1">{result.currentBalance.toFixed(2)}</div>
            </div>
            <div className="panel rounded-xl p-4">
              <div className="text-[10px] uppercase text-muted">P&amp;L sous choc</div>
              <div className={`text-lg font-bold font-mono-num mt-1 ${result.stressedFloatingPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {result.stressedFloatingPnl >= 0 ? '+' : ''}{result.stressedFloatingPnl.toFixed(2)}
              </div>
            </div>
            <div className="panel rounded-xl p-4">
              <div className="text-[10px] uppercase text-muted">Surcoût spread</div>
              <div className="text-lg font-bold font-mono-num mt-1 text-amber-400">-{result.extraSpreadCost.toFixed(2)}</div>
            </div>
            <div className="panel rounded-xl p-4">
              <div className="text-[10px] uppercase text-muted">Équité projetée</div>
              <div className="text-lg font-bold font-mono-num mt-1 text-sky-400">{result.projectedEquity.toFixed(2)}</div>
            </div>
            <div className={`rounded-xl p-4 border ${statusColors[result.riskStatus]}`}>
              <div className="text-[10px] uppercase opacity-80">Statut marge</div>
              <div className="text-base font-bold mt-1">{result.riskStatus}</div>
              <div className="text-[10px] font-mono-num">
                {result.projectedMarginLevelPct !== null ? `${result.projectedMarginLevelPct}%` : 'Aucune exposition'}
              </div>
            </div>
          </div>

          <div className="panel rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold">
              Détail par position ouverte ({result.positions.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] text-muted border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-2 px-3">Actif</th>
                    <th className="py-2 px-3">Sens</th>
                    <th className="py-2 px-3">Entrée</th>
                    <th className="py-2 px-3">Actuel</th>
                    <th className="py-2 px-3">Prix stressé</th>
                    <th className="py-2 px-3 text-right">P&amp;L stressé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {result.positions.length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-muted">Ouvrez une position dans le Terminal pour simuler un choc dessus.</td></tr>
                  ) : (
                    result.positions.map((p) => (
                      <tr key={p.id} className="font-mono-num">
                        <td className="py-2.5 px-3 font-sans font-semibold">{p.symbol}</td>
                        <td className={`py-2.5 px-3 ${p.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>{p.side}</td>
                        <td className="py-2.5 px-3">{p.entryPrice}</td>
                        <td className="py-2.5 px-3">{p.currentPrice}</td>
                        <td className="py-2.5 px-3">{p.stressedPrice}</td>
                        <td className={`py-2.5 px-3 text-right font-bold ${p.stressedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {p.stressedPnl >= 0 ? '+' : ''}{p.stressedPnl.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
