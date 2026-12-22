import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart2,
  BookOpen,
  CandlestickChart,
  CheckCircle2,
  Compass,
  GraduationCap,
  LineChart,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useMarket, useQuote } from '../contexts/MarketContext.js';
import { useAuth } from '../contexts/AuthContext.js';

function MiniQuoteRow({ symbol, name }: { symbol: string; name: string }) {
  const q = useQuote(symbol);
  const up = (q?.changePct24h ?? 0) >= 0;
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-[var(--bg-app)]/70 border border-[var(--border-subtle)] text-xs">
      <div>
        <div className="font-semibold text-primary">{symbol}</div>
        <div className="text-[11px] text-muted">{name}</div>
      </div>
      <div className="text-right font-mono-num">
        {q && q.price > 0 ? (
          <>
            <div className="font-semibold text-primary">{q.price.toFixed(symbol === 'EURUSD' ? 5 : 2)}</div>
            <div className={up ? 'text-emerald-400' : 'text-red-400'}>
              {up ? '+' : ''}
              {q.changePct24h.toFixed(2)}%
            </div>
          </>
        ) : (
          <span className="text-muted text-[11px]">Connexion…</span>
        )}
      </div>
    </div>
  );
}

export function LandingPage() {
  const { user } = useAuth();
  const { assets } = useMarket();
  const btcQuote = useQuote('BTCUSDT');

  const features = [
    {
      icon: GraduationCap,
      title: 'Formation complète',
      desc: '10 modules progressifs du débutant à l’institutionnel avec cours illustrés, exemples chiffrés et examens.',
    },
    {
      icon: Activity,
      title: 'Simulation en temps réel',
      desc: 'Horloge serveur réelle, cotations WebSocket et API officielles, exécution réaliste avec Bid/Ask et slippage.',
    },
    {
      icon: CandlestickChart,
      title: 'Graphiques professionnels',
      desc: 'Chandeliers, barres, ligne, Heikin Ashi, multi-timeframes 1s à 1M et 13 outils de dessin sauvegardés.',
    },
    {
      icon: LineChart,
      title: 'Analyse technique',
      desc: '13 indicateurs paramétrables (RSI, MACD, Bollinger, Ichimoku, ATR, ADX, VWAP, Fibonacci) et exercices guidés.',
    },
    {
      icon: ShieldCheck,
      title: 'Gestion des risques',
      desc: 'Calculateurs de taille de position, marge, levier, appel de marge et liquidation automatique simulée.',
    },
    {
      icon: Compass,
      title: 'Stratégies de trading',
      desc: '15 stratégies documentées (Scalping, Swing, Breakout, Pullback, Range, News) avec module de Backtesting.',
    },
    {
      icon: BarChart2,
      title: 'Suivi des performances',
      desc: 'Tableau de bord séparant statistiques de simulation et progrès pédagogiques + Journal psychologique.',
    },
    {
      icon: Award,
      title: 'Challenges pratiques',
      desc: 'Défis valorisant la discipline, l’usage du Stop Loss et le faible drawdown plutôt que la prise de risque aveugle.',
    },
  ];

  const faqs = [
    {
      q: 'Utilise-t-on de l’argent réel sur Meridian ?',
      a: 'Jamais. Tous les comptes (10 000 $ virtuels par défaut, personnalisables) et toutes les transactions sont 100 % virtuels à but exclusivement éducatif.',
    },
    {
      q: 'D’où proviennent les prix affichés sur le terminal ?',
      a: 'Les cotations et historiques proviennent de fournisseurs de données financières réels (Binance WebSocket/REST pour les cryptomonnaies, Yahoo Finance et BCE/Frankfurter pour Forex, Actions, Indices et Matières premières). Chaque flux indique clairement s’il est Temps réel, Différé, Historique ou Indisponible.',
    },
    {
      q: 'Les performances obtenues sur le simulateur garantissent-elles des gains en réel ?',
      a: 'Non. Ni les résultats de simulation ni les backtests historiques ne garantissent des performances futures sur un compte réel, notamment en raison de la psychologie face au risque financier réel et de la liquidité.',
    },
    {
      q: 'Puis-je rejouer le marché le week-end lorsque les bourses sont fermées ?',
      a: 'Oui ! Les cryptomonnaies restent ouvertes 24/7 en temps réel, et le Mode Replay Historique indépendant permet de rejouer bougie par bougie n’importe quelle séance passée sur Actions, Indices ou Forex.',
    },
  ];

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-10">
      {/* HERO SECTION */}
      <section className="panel rounded-2xl p-6 lg:p-10 bg-gradient-to-br from-[#0d1526] via-[#0b111c] to-[#0a191a] border border-[var(--border-strong)] relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>École de Trading &amp; Terminal de Simulation Temps Réel</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
              Apprenez le trading. Comprenez les marchés. Entraînez-vous dans les conditions du réel.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Une académie complète et un simulateur professionnel pour développer vos compétences sur les marchés financiers sans risquer votre capital réel.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/academy"
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Commencer à apprendre</span>
              </Link>
              <Link
                to="/terminal"
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <CandlestickChart className="w-4 h-4" />
                <span>Accéder à la simulation</span>
              </Link>
              <Link
                to="/markets"
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 flex items-center gap-2"
              >
                <span>Découvrir les marchés</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {!user && (
              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                <Link to="/register" className="text-blue-400 hover:underline font-medium">
                  Créer un compte gratuit (10 000 $ virtuels) →
                </Link>
                <Link to="/login" className="hover:text-white">
                  Déjà inscrit ? Connexion
                </Link>
              </div>
            )}
          </div>

          {/* LIVE SIMULATOR PREVIEW */}
          <div className="lg:col-span-5 panel-elevated rounded-xl p-4 border border-[var(--border-strong)] space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <div className="text-xs text-muted">Aperçu du Terminal en direct</div>
                <div className="font-bold text-sm flex items-center gap-2">
                  <span>BTC / USDT</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                    Temps réel
                  </span>
                </div>
              </div>
              <div className="text-right font-mono-num">
                <div className="text-lg font-bold text-primary">
                  {btcQuote && btcQuote.price > 0 ? `$${btcQuote.price.toFixed(2)}` : 'Connexion…'}
                </div>
                <div className={`text-xs ${(btcQuote?.changePct24h ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {btcQuote ? `${btcQuote.changePct24h >= 0 ? '+' : ''}${btcQuote.changePct24h.toFixed(2)}% (24h)` : '—'}
                </div>
              </div>
            </div>

            {/* Clean inline visual preview */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-muted">Solde virtuel</div>
                <div className="font-mono-num font-bold">10 000.00 $</div>
              </div>
              <div className="p-2 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-muted">Bid / Ask</div>
                <div className="font-mono-num font-semibold text-[11px]">
                  {btcQuote ? `${btcQuote.bid.toFixed(1)} / ${btcQuote.ask.toFixed(1)}` : '—'}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-muted">Instruments</div>
                <div className="font-mono-num font-bold text-blue-400">{assets.length || 30} actifs</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <MiniQuoteRow symbol="EURUSD" name="Euro / Dollar US" />
              <MiniQuoteRow symbol="AAPL" name="Apple Inc. (NASDAQ)" />
              <MiniQuoteRow symbol="SPX500" name="Indice S&P 500" />
              <MiniQuoteRow symbol="XAUUSD" name="Or (COMEX Futures)" />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/terminal"
                className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold text-center"
              >
                BUY (Simuler)
              </Link>
              <Link
                to="/terminal"
                className="py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold text-center"
              >
                SELL (Simuler)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold">Une architecture pédagogique et technique complète</h2>
          <p className="text-sm text-secondary mt-1">
            Passez immédiatement de la théorie illustrée à l’exécution dans des conditions de marché réelles.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="panel rounded-xl p-5 hover:border-blue-500/40 transition space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm">{f.title}</h3>
                <p className="text-xs text-secondary leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS & LEARNING PATHS */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">Comment fonctionne la plateforme ?</h2>
          <ol className="space-y-3 text-sm text-secondary">
            {[
              'Créez votre compte et répondez au questionnaire de positionnement pour cibler votre parcours.',
              'Étudiez chaque notion dans l’Académie (définition, schémas, calculs, erreurs fréquentes, quiz).',
              'Ouvrez le Terminal en un clic depuis la leçon pour observer le marché réel et réaliser l’exercice guidé.',
              'Passez des ordres virtuels (Market, Limit, Stop, Trailing) avec calcul serveur du spread, slippage, marge et SL/TP.',
              'Analysez vos décisions dans le Journal psychologique et validez vos stratégies via le Backtester Walk-Forward.',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">Parcours par niveau</h2>
          <div className="space-y-3">
            {[
              {
                lvl: 'Niveau Débutant',
                color: 'border-emerald-500/30 bg-emerald-500/5',
                desc: 'Modules 1 à 3 : Mécanismes des bourses, Forex/Actions/Indices/Crypto, lecture des chandeliers et tendances.',
              },
              {
                lvl: 'Niveau Intermédiaire',
                color: 'border-blue-500/30 bg-blue-500/5',
                desc: 'Modules 4 à 8 : Supports & résistances, figures chartistes, 13 indicateurs, macroéconomie, Money Management, 15 stratégies et psychologie.',
              },
              {
                lvl: 'Niveau Avancé',
                color: 'border-purple-500/30 bg-purple-500/5',
                desc: 'Modules 9 à 10 : Backtesting sans biais, Walk-Forward, microstructure du carnet d’ordres, exécution algo et risque de modèle.',
              },
            ].map((p) => (
              <div key={p.lvl} className={`p-3.5 rounded-xl border ${p.color}`}>
                <div className="font-semibold text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400" />
                  <span>{p.lvl}</span>
                </div>
                <p className="text-xs text-secondary mt-1">{p.desc}</p>
              </div>
            ))}
          </div>
          <Link to="/paths" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:underline">
            <span>Explorer le détail des parcours</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* WHY LEARN BEFORE REAL MONEY + AVAILABLE MARKETS */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Pourquoi apprendre avant de trader avec de l’argent réel ?</span>
          </h2>
          <p className="text-sm text-secondary leading-relaxed">
            Les autorités financières européennes constatent qu’une large majorité des comptes de particuliers sur instruments à effet de levier (CFD) perdent de l’argent. La cause principale n’est pas la malchance, mais l’absence de maîtrise du dimensionnement de position, des coûts cachés (spread, slippage, swap), des biais psychologiques (FOMO, revenge trading) et de l’asymétrie mathématique du drawdown.
          </p>
          <p className="text-sm text-secondary leading-relaxed">
            S’entraîner pendant plusieurs mois sur données réelles sans capital en jeu permet de commettre ses premières erreurs gratuitement, de construire des statistiques fiables et de développer une discipline mécanique.
          </p>
        </div>

        <div className="panel rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-bold">Marchés disponibles sur la plateforme</h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { cat: 'Forex', ex: 'EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, EUR/GBP' },
              { cat: 'Actions', ex: 'Apple, Microsoft, NVIDIA, Tesla, Amazon, LVMH' },
              { cat: 'Indices mondiaux', ex: 'S&P 500, Nasdaq 100, Dow Jones, DAX 40, CAC 40, FTSE 100, Nikkei 225' },
              { cat: 'Matières premières', ex: 'Or, Argent, Pétrole WTI, Gaz Naturel, Cuivre, Blé' },
              { cat: 'Cryptomonnaies', ex: 'Bitcoin, Ethereum, Solana, XRP, BNB, Cardano (Flux WS 24/7)' },
              { cat: 'Données Macro', ex: 'Calendrier économique hebdomadaire & Flux d’actualités RSS vérifiées' },
            ].map((m) => (
              <div key={m.cat} className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="font-semibold text-primary">{m.cat}</div>
                <div className="text-[11px] text-secondary mt-1">{m.ex}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="panel rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-400" />
          <span>Questions fréquentes</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {faqs.map((f) => (
            <div key={f.q} className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
              <h3 className="font-semibold text-sm text-primary">{f.q}</h3>
              <p className="text-xs text-secondary leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* LEGAL & RISK DISCLAIMER */}
      <footer className="panel rounded-xl p-5 border border-amber-500/25 bg-amber-500/5 space-y-2 text-xs text-secondary">
        <div className="font-bold text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Avertissement sur les risques financiers &amp; Mentions légales</span>
        </div>
        <p>
          <strong>Avertissement :</strong> Le trading de devises, actions, CFD, contrats à terme et cryptomonnaies comporte un niveau de risque élevé et peut entraîner la perte totale du capital investi. Meridian est exclusivement une plateforme éducative et un environnement de simulation à capital virtuel. Aucun contenu ne constitue un conseil en investissement personnalisé ni une sollicitation d’achat ou de vente d’instruments financiers réels. Les résultats simulés et historiques ne garantissent jamais les performances futures.
        </p>
        <p className="text-muted">
          Mentions légales — Projet éducatif Meridian Trading Academy. Les témoignages utilisateurs ne sont publiés que lorsqu’ils proviennent de retours authentiques vérifiés ; aucun avis fictif n’est affiché.
        </p>
      </footer>
    </div>
  );
}
