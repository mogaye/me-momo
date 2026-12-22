import { useState } from 'react';
import {
  calculateCompoundInterest,
  calculateDrawdown,
  calculateExpectancy,
  calculateMargin,
  calculatePipValue,
  calculatePnL,
  calculatePositionSize,
  calculateRiskReward,
} from '@meridian/shared';
import { Calculator } from 'lucide-react';

export function CalculatorsPage() {
  // Position Size
  const [cap, setCap] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [entry, setEntry] = useState(50000);
  const [sl, setSl] = useState(49000);
  const posRes = calculatePositionSize({ capital: cap, riskPct, entryPrice: entry, stopLoss: sl });

  // Risk/Reward
  const [rrSide, setRrSide] = useState<'BUY' | 'SELL'>('BUY');
  const [rrEntry, setRrEntry] = useState(100);
  const [rrSl, setRrSl] = useState(96);
  const [rrTp, setRrTp] = useState(110);
  const rrRes = calculateRiskReward({ entryPrice: rrEntry, stopLoss: rrSl, takeProfit: rrTp, side: rrSide });

  // Pips
  const [pipLots, setPipLots] = useState(0.5);
  const [pipSize, setPipSize] = useState(0.0001);
  const [pipCount, setPipCount] = useState(35);
  const pipRes = calculatePipValue({ lots: pipLots, contractSize: 100000, pipSize });

  // Margin
  const [mCap, setMCap] = useState(10000);
  const [mUnits, setMUnits] = useState(10000);
  const [mPrice, setMPrice] = useState(1.08);
  const [mLev, setMLev] = useState(20);
  const marginRes = calculateMargin({ units: mUnits, price: mPrice, leverage: mLev });

  // PnL
  const [pnlSide, setPnlSide] = useState<'BUY' | 'SELL'>('BUY');
  const [pnlBuy, setPnlBuy] = useState(240);
  const [pnlSell, setPnlSell] = useState(258);
  const [pnlQty, setPnlQty] = useState(25);
  const [pnlFees, setPnlFees] = useState(12);
  const pnlRes = calculatePnL({ side: pnlSide, entryPrice: pnlBuy, exitPrice: pnlSell, quantity: pnlQty, fees: pnlFees });

  // Drawdown
  const [peakEq, setPeakEq] = useState(12000);
  const [curEq, setCurEq] = useState(9000);
  const ddRes = calculateDrawdown({ peakEquity: peakEq, currentEquity: curEq });

  // Compound Interest
  const [ciInit, setCiInit] = useState(5000);
  const [ciMonthly, setCiMonthly] = useState(200);
  const [ciRate, setCiRate] = useState(12);
  const [ciYears, setCiYears] = useState(5);
  const ciRes = calculateCompoundInterest({ principal: ciInit, monthlyContribution: ciMonthly, annualRatePct: ciRate, years: ciYears });

  // Expectancy / Win Rate / Profit Factor
  const [wins, setWins] = useState(45);
  const [losses, setLosses] = useState(55);
  const [avgWin, setAvgWin] = useState(260);
  const [avgLoss, setAvgLoss] = useState(100);
  const expRes = calculateExpectancy({ wins, losses, avgWin, avgLoss });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Calculator className="w-6 h-6 text-blue-400" />
          <span>Calculateurs Financiers Professionnels</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Dimensionnez vos positions, validez votre ratio Risque/Rendement, mesurez votre marge et anticipez l’effet mathématique du drawdown.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        {/* 1. Position Size */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-blue-400">1. Calculateur de Taille de Position</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Capital ($)</span><input type="number" value={cap} onChange={(e) => setCap(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Risque (%)</span><input type="number" step="0.1" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Prix d’entrée</span><input type="number" step="any" value={entry} onChange={(e) => setEntry(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Stop Loss</span><input type="number" step="any" value={sl} onChange={(e) => setSl(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Risque max : <strong className="text-red-400">{posRes.riskAmount.toFixed(2)} $</strong></div>
            <div>Taille exacte : <strong className="text-emerald-400">{posRes.units.toFixed(4)} unités</strong></div>
            <div>Valeur nominale : <strong>{posRes.positionValue.toFixed(2)} $</strong></div>
          </div>
        </div>

        {/* 2. Risk/Reward */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-emerald-400">2. Calculateur Risque / Rendement</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Sens</span><select value={rrSide} onChange={(e) => setRrSide(e.target.value as 'BUY' | 'SELL')} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5"><option value="BUY">BUY</option><option value="SELL">SELL</option></select></label>
            <label className="space-y-1"><span>Entrée</span><input type="number" step="any" value={rrEntry} onChange={(e) => setRrEntry(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Stop Loss</span><input type="number" step="any" value={rrSl} onChange={(e) => setRrSl(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Take Profit</span><input type="number" step="any" value={rrTp} onChange={(e) => setRrTp(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            {rrRes.valid ? (
              <>
                <div>Ratio R/R : <strong className="text-emerald-400">1 : {rrRes.ratio.toFixed(2)}</strong></div>
                <div>Win Rate seuil équilibre : <strong>{rrRes.requiredWinRatePct.toFixed(1)}%</strong></div>
              </>
            ) : (
              <div className="text-red-400">Vérifiez le positionnement de SL et TP.</div>
            )}
          </div>
        </div>

        {/* 3. Pips */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-amber-400">3. Calculateur de Pips (Forex)</h2>
          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1"><span>Lots</span><input type="number" step="0.01" value={pipLots} onChange={(e) => setPipLots(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Taille pip</span><select value={pipSize} onChange={(e) => setPipSize(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-1 py-1.5 font-mono-num"><option value={0.0001}>0.0001</option><option value={0.01}>0.01 (JPY)</option></select></label>
            <label className="space-y-1"><span>Nb pips</span><input type="number" value={pipCount} onChange={(e) => setPipCount(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Valeur / pip : <strong>{pipRes.pipValueAccount.toFixed(2)} $</strong></div>
            <div>Pour {pipCount} pips : <strong className="text-emerald-400">{(pipRes.pipValueAccount * pipCount).toFixed(2)} $</strong></div>
          </div>
        </div>

        {/* 4. Margin */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-purple-400">4. Calculateur de Marge &amp; Levier</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Capital ($)</span><input type="number" value={mCap} onChange={(e) => setMCap(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Unités</span><input type="number" value={mUnits} onChange={(e) => setMUnits(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Prix</span><input type="number" step="any" value={mPrice} onChange={(e) => setMPrice(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Levier (1:X)</span><input type="number" min={1} value={mLev} onChange={(e) => setMLev(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Nominal : <strong>{marginRes.notionalValue.toFixed(2)} $</strong></div>
            <div>Marge requise : <strong className="text-blue-400">{marginRes.marginRequired.toFixed(2)} $</strong></div>
            <div>Marge libre restante : <strong>{(mCap - marginRes.marginRequired).toFixed(2)} $</strong></div>
          </div>
        </div>

        {/* 5. PnL */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-cyan-400">5. Calculateur Profit &amp; Perte</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Sens</span><select value={pnlSide} onChange={(e) => setPnlSide(e.target.value as 'BUY' | 'SELL')} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5"><option value="BUY">BUY</option><option value="SELL">SELL</option></select></label>
            <label className="space-y-1"><span>Quantité</span><input type="number" step="any" value={pnlQty} onChange={(e) => setPnlQty(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Prix entrée</span><input type="number" step="any" value={pnlBuy} onChange={(e) => setPnlBuy(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Prix sortie</span><input type="number" step="any" value={pnlSell} onChange={(e) => setPnlSell(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1 col-span-2"><span>Frais totaux ($)</span><input type="number" step="any" value={pnlFees} onChange={(e) => setPnlFees(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Brut : <strong>{pnlRes.grossPnl.toFixed(2)} $</strong></div>
            <div>Résultat Net : <strong className={pnlRes.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>{pnlRes.netPnl.toFixed(2)} $ ({pnlRes.returnPct.toFixed(2)}%)</strong></div>
          </div>
        </div>

        {/* 6. Drawdown */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-red-400">6. Drawdown &amp; Récupération</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Sommet capital ($)</span><input type="number" value={peakEq} onChange={(e) => setPeakEq(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Capital actuel ($)</span><input type="number" value={curEq} onChange={(e) => setCurEq(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Drawdown : <strong className="text-red-400">−{ddRes.drawdownPct.toFixed(2)}% (−{ddRes.drawdownAmount.toFixed(2)} $)</strong></div>
            <div>Gain requis pour récupérer : <strong className="text-amber-400">+{ddRes.recoveryNeededPct.toFixed(2)}%</strong></div>
          </div>
        </div>

        {/* 7. Compound Interest */}
        <div className="panel rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-sm text-emerald-400">7. Intérêts Composés</h2>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span>Capital ($)</span><input type="number" value={ciInit} onChange={(e) => setCiInit(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Ajout / mois ($)</span><input type="number" value={ciMonthly} onChange={(e) => setCiMonthly(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Taux annuel (%)</span><input type="number" step="0.5" value={ciRate} onChange={(e) => setCiRate(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Durée (années)</span><input type="number" min={1} max={40} value={ciYears} onChange={(e) => setCiYears(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num space-y-1">
            <div>Capital final : <strong className="text-emerald-400">{ciRes.finalBalance.toFixed(0)} $</strong></div>
            <div>Dont intérêts : <strong>+{ciRes.totalInterest.toFixed(0)} $</strong></div>
          </div>
        </div>

        {/* 8, 9, 10. Expectancy, Win Rate & Profit Factor */}
        <div className="panel rounded-xl p-5 space-y-3 md:col-span-2">
          <h2 className="font-bold text-sm text-blue-400">8–10. Taux de réussite, Espérance mathématique &amp; Profit Factor</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="space-y-1"><span>Trades gagnants</span><input type="number" value={wins} onChange={(e) => setWins(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Trades perdants</span><input type="number" value={losses} onChange={(e) => setLosses(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Gain moyen ($)</span><input type="number" value={avgWin} onChange={(e) => setAvgWin(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
            <label className="space-y-1"><span>Perte moyenne ($)</span><input type="number" value={avgLoss} onChange={(e) => setAvgLoss(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-2 py-1.5 font-mono-num" /></label>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 p-3 rounded-lg bg-[var(--bg-elevated)] font-mono-num">
            <div>Taux de réussite : <strong>{expRes.winRatePct.toFixed(1)}%</strong></div>
            <div>Espérance / trade : <strong className={expRes.expectancy >= 0 ? 'text-emerald-400' : 'text-red-400'}>{expRes.expectancy.toFixed(2)} $</strong></div>
            <div>Profit Factor : <strong>{Number.isFinite(expRes.profitFactor) ? expRes.profitFactor.toFixed(2) : '∞'}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
