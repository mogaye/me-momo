import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  LineChart,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { simulatorHref } from '../lib/appUrls.js';

export function LandingPage() {
  const { user } = useAuth();
  const simUrl = simulatorHref('');

  const features = [
    {
      icon: GraduationCap,
      title: '6 niveaux progressifs',
      desc: 'Du débutant absolu au niveau expert, chaque notion est enseignée avant d’être réutilisée dans un concept avancé.',
    },
    {
      icon: BookOpen,
      title: '54 leçons rédigées comme des manuels',
      desc: 'Introduction approfondie, mécanismes détaillés, schémas pédagogiques, tableaux comparatifs, formules et cas réels.',
    },
    {
      icon: Layers,
      title: '10 modules & 33 chapitres',
      desc: 'Fondamentaux, BRVM & marchés africains, analyse technique, macroéconomie, gestion du risque, stratégies et psychologie.',
    },
    {
      icon: LineChart,
      title: 'Analyse technique illustrée',
      desc: 'Chandeliers, structures de marché, Ichimoku, VWAP, Fibonacci, Price Action, SMC, Volume Profile et carnet d’ordres.',
    },
    {
      icon: ShieldCheck,
      title: 'Gestion des risques rigoureuse',
      desc: 'Asymétrie du drawdown, taille de position, marge, levier, espérance mathématique et protection du capital.',
    },
    {
      icon: Compass,
      title: 'Exercices & études de cas',
      desc: 'Problèmes chiffrés, scénarios de marché guidés, questions ouvertes et QCM notés avec suivi de maîtrise.',
    },
    {
      icon: Calculator,
      title: 'Outils pédagogiques intégrés',
      desc: 'Calculateurs de lot, ratio risque/rendement, marge, intérêts composés, calendrier macro et revue d’actualités.',
    },
    {
      icon: Award,
      title: 'Examens & certificats internes',
      desc: 'Validez chaque module avec un examen final chronométré (70% minimum) pour obtenir votre attestation interne.',
    },
  ];

  const faqs = [
    {
      q: 'Quelle est la différence entre l’Académie et le Simulateur ?',
      a: 'Meridian Académie est exclusivement dédié à l’apprentissage structuré (cours, exercices, examens, certificats). Trading Simulator est une application indépendante, sombre et professionnelle, dédiée à la pratique sur données de marché.',
    },
    {
      q: 'Dois-je créer deux comptes différents ?',
      a: 'Non. Votre compte utilisateur unique vous permet d’accéder à l’Académie et au Simulateur indépendant sans jamais recréer de compte. Vos statistiques scolaires et de simulation restent strictement séparées.',
    },
    {
      q: 'Utilise-t-on de l’argent réel sur la plateforme ?',
      a: 'Jamais. Le contenu est strictement éducatif et le simulateur indépendant fonctionne exclusivement avec du capital virtuel à des fins d’entraînement.',
    },
    {
      q: 'Par où commencer si je n’ai aucune base en finance ?',
      a: 'Démarrez par le Parcours Débutant absolu (Module 1). Chaque leçon explique les termes techniques étape par étape, avec des exemples simples et des exercices guidés.',
    },
  ];

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-10">
      {/* HERO SECTION — Exclusively focused on the Trading Academy */}
      <section className="panel rounded-2xl p-6 lg:p-10 bg-gradient-to-br from-[#0d1526] via-[#0b111c] to-[#0f172a] border border-[var(--border-strong)]">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-medium">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Académie Professionnelle de Trading &amp; Finance de Marché</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
              Maîtrisez les marchés financiers avec une véritable formation structurée.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Des cours longs, rigoureux et illustrés — comparables à de véritables manuels pédagogiques — pour progresser du niveau débutant absolu au niveau expert avant de pratiquer dans le simulateur indépendant.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/academy"
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Commencer à apprendre</span>
              </Link>
              <a
                href={simUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <TrendingUp className="w-4 h-4" />
                <span>OUVRIR LE SIMULATEUR</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
              <Link
                to="/paths"
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 flex items-center gap-2"
              >
                <span>Voir les parcours</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {!user && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                <Link to="/register" className="text-blue-400 hover:underline font-medium">
                  Créer mon compte élève gratuit →
                </Link>
                <Link to="/login" className="hover:text-white">
                  Déjà inscrit ? Connexion
                </Link>
              </div>
            )}
          </div>

          {/* CURRICULUM OVERVIEW CARD (Zero trading order tickets / fake widgets) */}
          <div className="lg:col-span-5 panel-elevated rounded-2xl p-5 border border-[var(--border-strong)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-400 font-semibold">
                  Programme officiel
                </div>
                <div className="font-bold text-base text-primary mt-0.5">
                  Architecture du cursus complet
                </div>
              </div>
              <GraduationCap className="w-6 h-6 text-blue-400" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-2xl font-bold font-mono-num text-blue-400">6</div>
                <div className="text-[11px] text-secondary">Niveaux progressifs</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-2xl font-bold font-mono-num text-primary">10</div>
                <div className="text-[11px] text-secondary">Modules complets</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-2xl font-bold font-mono-num text-primary">33</div>
                <div className="text-[11px] text-secondary">Chapitres détaillés</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                <div className="text-2xl font-bold font-mono-num text-emerald-400">54</div>
                <div className="text-[11px] text-secondary">Leçons illustrées</div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-secondary pt-1">
              {[
                'Marchés mondiaux, Forex, Actions, Indices, Crypto & BRVM / UEMOA',
                'Mode lecture concentrée, surlignages et notes personnelles',
                'Suivi automatique de progression, QCM et certificats internes',
              ].map((line) => (
                <div key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold">Une école conçue pour la compréhension en profondeur</h2>
          <p className="text-sm text-secondary mt-1">
            Fini les résumés superficiels : chaque concept est décomposé, démontré et mis en pratique.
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

      {/* SEPARATION BETWEEN ACADEMY AND INDEPENDENT SIMULATOR */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">1. Espace Académie (vous y êtes)</h2>
          <p className="text-sm text-secondary leading-relaxed">
            Un environnement calme et épuré dédié exclusivement à la lecture, à la prise de notes, aux exercices corrigés, aux examens finaux et au suivi de vos certificats internes.
          </p>
          <ul className="space-y-2 text-xs text-secondary">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Tableau de bord 100 % pédagogique</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Lecteur de manuel avec sommaire interactif et mode focus</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Reprise automatique de la dernière leçon consultée</li>
          </ul>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:underline">
            Ouvrir mon tableau de bord pédagogique <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="panel rounded-xl p-6 space-y-4 border-emerald-500/25 bg-gradient-to-br from-[#070d16] to-[#081512]">
          <h2 className="text-xl font-bold text-white">2. Trading Simulator (application indépendante)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Un espace sombre de qualité institutionnelle pour passer de la théorie à l’entraînement : terminal multi-graphiques, portefeuille virtuel, replay historique, scénarios synthétiques et stress test.
          </p>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Interface sombre dédiée avec panneaux redimensionnables</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Statistiques trader complètes (Expectancy, Drawdown, Profit Factor)</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Connexion transparente avec votre compte existant</li>
          </ul>
          <a
            href={simUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <span>OUVRIR LE SIMULATEUR</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* RISK EDUCATION */}
      <section className="panel rounded-xl p-6 space-y-3">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-400" />
          <span>Pourquoi se former rigoureusement avant d’exposer du capital réel ?</span>
        </h2>
        <p className="text-sm text-secondary leading-relaxed">
          La majorité des pertes chez les particuliers provient d’une mauvaise compréhension du levier, des coûts d’exécution (spread, slippage, financement), de l’asymétrie mathématique du drawdown et des biais émotionnels (FOMO, revenge trading). Apprendre d’abord dans une académie structurée puis s’exercer en capital virtuel permet de bâtir une méthode mesurable avant toute décision financière.
        </p>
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

      {/* DISCLAIMER */}
      <footer className="panel rounded-xl p-5 border border-amber-500/25 bg-amber-500/5 space-y-2 text-xs text-secondary">
        <div className="font-bold text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Avertissement sur les risques financiers &amp; Mentions légales</span>
        </div>
        <p>
          Le trading d’actions, devises, CFD, contrats à terme et cryptomonnaies comporte un risque élevé de perte en capital. Meridian Académie est exclusivement une plateforme éducative ; aucun contenu ne constitue un conseil en investissement personnalisé.
        </p>
      </footer>
    </div>
  );
}
