import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import { simulatorHref } from '../lib/appUrls.js';
import { BrandMark } from '../components/ui/Primitives.js';

interface ModuleIndexRow {
  id: string;
  moduleNumber: number;
  slug: string;
  title: string;
  trackLevelLabel?: string;
  level: string;
  estimatedMinutes: number;
  lessonsCount: number;
}

const LEVELS = [
  { num: '01', name: 'Débutant absolu', desc: 'Vocabulaire, acteurs, ordres et mécanique des marchés mondiaux.' },
  { num: '02', name: 'Débutant confirmé', desc: 'Chandeliers, structures de tendance, supports et lecture multi-unités.' },
  { num: '03', name: 'Intermédiaire', desc: 'Indicateurs, Price Action, Ichimoku, VWAP, Fibonacci et macroéconomie.' },
  { num: '04', name: 'Intermédiaire avancé', desc: 'Dimensionnement, gestion du risque, asymétrie du drawdown et stratégies.' },
  { num: '05', name: 'Avancé', desc: 'Psychologie de décision, biais cognitifs, journalisation et discipline.' },
  { num: '06', name: 'Expert', desc: 'Validation statistique, Walk-Forward, carnet d’ordres et portefeuille quantitatif.' },
];

const FAQS = [
  {
    q: 'Quelle est la différence entre Meridian Académie et Trading Simulator ?',
    a: 'Meridian Académie est une école structurée consacrée exclusivement à l’étude (cours détaillés, schémas, exercices et examens). Trading Simulator est une application sombre indépendante, conçue comme un terminal professionnel pour pratiquer sans risquer de capital réel.',
  },
  {
    q: 'Faut-il créer deux comptes différents ?',
    a: 'Non. Un seul compte vous donne accès aux deux espaces. Votre progression pédagogique et vos statistiques de simulation restent strictement séparées afin de garantir une évaluation honnête.',
  },
  {
    q: 'De l’argent réel est-il engagé sur la plateforme ?',
    a: 'Jamais. Le contenu est purement éducatif et le simulateur fonctionne exclusivement avec des comptes virtuels destinés à l’entraînement et à la compréhension des risques.',
  },
  {
    q: 'Le site fonctionne-t-il sans connaissances financières préalables ?',
    a: 'Oui. Chaque notion fondamentale est introduite étape par étape avant d’être utilisée dans des chapitres plus techniques, avec des exemples chiffrés et des cas pratiques.',
  },
  {
    q: 'Les marchés africains sont-ils couverts dans la formation ?',
    a: 'Oui. Un module spécifique traite de la BRVM, de la zone UEMOA, de la liquidité régionale et de la diversification entre marchés locaux et internationaux.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const simUrl = simulatorHref('');
  const [modules, setModules] = useState<ModuleIndexRow[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    void apiFetch<ModuleIndexRow[]>('/academy/modules')
      .then((rows) => {
        if (Array.isArray(rows)) setModules(rows);
      })
      .catch(() => {});
  }, []);

  const totalLessons = modules.reduce((acc, m) => acc + (m.lessonsCount || 0), 0) || 54;
  const totalHours = Math.round(modules.reduce((acc, m) => acc + (m.estimatedMinutes || 0), 0) / 60);

  return (
    <div className="bg-[var(--bg-app)] text-primary">
      {/* 1. HERO — Asymmetric editorial composition with bespoke photograph */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 py-14 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="text-xs font-medium text-[var(--accent-secondary)] tracking-wide">
                École numérique de finance de marché
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.06] text-primary balance-text">
                Apprenez les marchés avec la rigueur d’un manuel.
              </h1>

              <p className="text-base sm:text-[17px] text-secondary leading-relaxed max-w-xl">
                Des formations longues, illustrées et progressives pour bâtir une compréhension solide — du premier ordre boursier à l’analyse quantitative — avant de vous exercer dans un simulateur indépendant.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/academy"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold whitespace-nowrap ui-transition"
                >
                  <span>Commencer l’apprentissage</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={simUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-secondary hover:text-primary whitespace-nowrap ui-transition"
                >
                  <span>Ouvrir le simulateur</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                </a>
              </div>

              {!user && (
                <div className="pt-2 text-xs text-muted flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link to="/register" className="text-secondary hover:text-primary underline underline-offset-4">
                    Créer un compte élève
                  </Link>
                  <span aria-hidden="true">·</span>
                  <span>Accès libre au catalogue et aux exercices</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <img
                  src="/images/academy-hero.jpg"
                  alt="Salle d’étude moderne dédiée à l’apprentissage de la finance de marché"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#060b16]/85 via-[#060b16]/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-medium text-slate-300">
                      Cursus complet francophone
                    </div>
                    <div className="font-display text-lg font-semibold text-white">
                      6 niveaux · {modules.length || 10} modules · {totalLessons} leçons
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRÉSENTATION DE L'ACADÉMIE — Editorial two-column manifesto + hairline figures */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)]">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-[var(--accent)] mb-3">À propos de l’Académie</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-primary balance-text">
              Une véritable école, pas un recueil de résumés.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="editorial-prose text-base">
              La plupart des ressources en ligne survolent les notions techniques en quelques paragraphes. Meridian adopte l’approche inverse : chaque leçon est structurée comme un chapitre de manuel — introduction contextualisée, définition rigoureuse, mécanismes étape par étape, formules commentées, erreurs fréquentes et cas réel d’application.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[var(--border-subtle)]">
              <div>
                <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-primary">6</div>
                <div className="text-xs text-muted mt-1">Niveaux progressifs</div>
              </div>
              <div>
                <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-primary">{modules.length || 10}</div>
                <div className="text-xs text-muted mt-1">Modules complets</div>
              </div>
              <div>
                <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-primary">{totalLessons}</div>
                <div className="text-xs text-muted mt-1">Leçons illustrées</div>
              </div>
              <div>
                <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-primary">
                  {totalHours > 0 ? `${totalHours} h+` : '45 h+'}
                </div>
                <div className="text-xs text-muted mt-1">D’étude guidée</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PARCOURS & NIVEAUX — Horizontal progression ribbon (zero box clutter) */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-medium text-[var(--accent)]">Parcours d’apprentissage</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-primary balance-text">
              Six étapes ordonnées pour progresser sans lacune.
            </h2>
          </div>
          <Link
            to="/paths"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explorer les parcours</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {LEVELS.map((lvl) => (
            <div key={lvl.num} className="pt-5 border-t border-[var(--border-strong)]/60 space-y-2">
              <div className="font-mono-num text-xs text-[var(--accent-secondary)]">{lvl.num}</div>
              <h3 className="font-display text-lg font-semibold text-primary">{lvl.name}</h3>
              <p className="text-sm text-secondary leading-relaxed">{lvl.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. MODULES DISPONIBLES — Clean institutional ledger */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--accent)]">Programme détaillé</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-primary">
              Les modules de l’Académie
            </h2>
          </div>
          <Link
            to="/academy"
            className="text-sm font-medium text-secondary hover:text-primary inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Ouvrir le catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {modules.length === 0 ? (
            <div className="py-10 text-sm text-muted text-center">Chargement du programme officiel…</div>
          ) : (
            modules.map((m) => (
              <Link
                key={m.id}
                to={`/academy/module/${m.slug}`}
                className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--bg-subtle)] px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-lg ui-transition"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono-num text-xs text-muted w-6 shrink-0">
                    {String(m.moduleNumber).padStart(2, '0')}
                  </span>
                  <span className="font-display text-[15px] sm:text-base font-semibold text-primary group-hover:text-[var(--accent)] ui-transition truncate">
                    {m.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted sm:shrink-0 pl-10 sm:pl-0">
                  <span>{m.trackLevelLabel || m.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{m.lessonsCount} leçons</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{Math.round(m.estimatedMinutes / 60 * 10) / 10} h</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted group-hover:text-[var(--accent)] group-hover:translate-x-0.5 ui-transition hidden sm:inline" />
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* 5. MÉTHODE PÉDAGOGIQUE — Split photography showcase */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)]">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <img
                src="/images/academy-method.jpg"
                alt="Bureau d’étude avec carnet de notes financières et graphiques"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="text-xs font-medium text-[var(--accent-secondary)]">Méthode pédagogique</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-primary balance-text">
              Comprendre le mécanisme avant de retenir le signal.
            </h2>
            <p className="text-sm sm:text-[15px] text-secondary leading-relaxed">
              Chaque chapitre suit un cycle conçu pour ancrer la compréhension durablement et éviter les automatismes fragiles face à la volatilité.
            </p>
            <ol className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-1">
              {[
                ['01. Fondamentaux', 'Origine économique, rôle des acteurs institutionnels et conditions d’utilisation.'],
                ['02. Illustration graphique', 'Schémas commentés, carnets d’ordres, profils de volume et cycles macroéconomiques.'],
                ['03. Vérification active', 'Exercices de calcul, questions de compréhension et QCM avec historique des tentatives.'],
                ['04. Mise en pratique', 'Passage guidé vers le simulateur indépendant pour observer la notion sur le marché.'],
              ].map(([t, d]) => (
                <li key={t} className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5">
                  <span className="font-display text-sm font-semibold text-primary sm:w-44 shrink-0">{t}</span>
                  <span className="text-sm text-secondary">{d}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 6 & 7. ANALYSE TECHNIQUE + EXERCICES & EXAMENS */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)] space-y-20">
        {/* Analyse technique */}
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-medium text-[var(--accent)]">Analyse technique &amp; lecture de prix</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-primary balance-text">
              De la bougie japonaise au profil de volume.
            </h2>
            <p className="text-sm text-secondary leading-relaxed">
              Consultez des fiches de référence claires et des schémas structurés pour chaque outil réellement disponible dans votre terminal d’entraînement.
            </p>
            <div className="pt-2">
              <Link
                to="/analysis"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                <span>Consulter le centre d’analyse</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-x-10 gap-y-6">
            {[
              ['Structure & Price Action', 'Tendances, cassures, liquidité, supports, résistances et canaux.'],
              ['Indicateurs de momentum', 'RSI, MACD, Stochastique, CCI et divergences documentées.'],
              ['Tendances & volatilité', 'Moyennes mobiles, Bandes de Bollinger, ATR, ADX et Parabolic SAR.'],
              ['Outils institutionnels', 'Ichimoku Kinko Hyo, VWAP, Fibonacci, Order Flow et Volume Profile.'],
            ].map(([title, desc]) => (
              <div key={title} className="pb-5 border-b border-[var(--border-subtle)] space-y-1.5">
                <h3 className="font-display text-base font-semibold text-primary">{title}</h3>
                <p className="text-sm text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Exercices, examens et suivi */}
        <div className="grid md:grid-cols-3 gap-10 pt-10 border-t border-[var(--border-subtle)]">
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[var(--accent-secondary)]">Exercices &amp; cas réels</div>
            <h3 className="font-display text-xl font-semibold text-primary">Calculs &amp; mises en situation</h3>
            <p className="text-sm text-secondary leading-relaxed">
              Taille de position, ratio risque/rendement, marge requise, gestion de drawdown et scénarios guidés pas à pas.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[var(--accent-secondary)]">Examens finaux</div>
            <h3 className="font-display text-xl font-semibold text-primary">Validation par module (70%)</h3>
            <p className="text-sm text-secondary leading-relaxed">
              Chaque module se conclut par une évaluation structurée qui délivre un certificat interne dès la note minimale atteinte.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[var(--accent-secondary)]">Suivi de progression</div>
            <h3 className="font-display text-xl font-semibold text-primary">Tableau de bord 100 % scolaire</h3>
            <p className="text-sm text-secondary leading-relaxed">
              Reprise automatique du dernier cours consulté, surlignages, notes personnelles, temps d’étude et objectifs hebdomadaires.
            </p>
          </div>
        </div>
      </section>

      {/* 8. POURQUOI SE FORMER — Architectural risk visual band */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24">
          <div className="relative rounded-2xl overflow-hidden bg-[var(--bg-panel)] border border-[var(--border-subtle)] min-h-[340px] flex items-end">
            <img
              src="/images/academy-risk.jpg"
              alt="Architecture en verre et métal symbolisant la discipline et la protection du capital"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#060b16]/95 via-[#060b16]/80 to-[#060b16]/35"
              aria-hidden="true"
            />
            <div className="relative z-10 p-8 sm:p-12 lg:p-14 max-w-2xl space-y-4">
              <div className="text-xs font-medium text-sky-300">Discipline &amp; gestion du risque</div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight balance-text">
                Se former avant d’exposer un seul euro de capital réel.
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                L’absence de maîtrise du levier, des coûts d’exécution et de l’asymétrie mathématique du drawdown explique l’essentiel des pertes chez les particuliers. Apprendre puis s’exercer en capital virtuel permet de commettre ses premières erreurs sans conséquence financière.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. SÉPARATION ACADÉMIE / SIMULATEUR */}
      <section className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20 lg:py-24 border-b border-[var(--border-subtle)]">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          <div className="space-y-4">
            <div className="text-xs font-medium text-[var(--accent)]">Espace actuel</div>
            <h3 className="font-display text-2xl font-bold text-primary">Meridian Académie</h3>
            <p className="text-sm text-secondary leading-relaxed">
              Un environnement calme, lisible et concentré dédié à l’apprentissage : manuels détaillés, mode lecture sans distraction, calculatrices pédagogiques, calendrier économique et suivi des certificats.
            </p>
            <div className="pt-2">
              <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline">
                <span>Ouvrir le tableau de bord</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-4 md:pl-12 md:border-l md:border-[var(--border-subtle)]">
            <div className="text-xs font-medium text-emerald-400">Application indépendante</div>
            <h3 className="font-display text-2xl font-bold text-primary">Trading Simulator</h3>
            <p className="text-sm text-secondary leading-relaxed">
              Un terminal sombre de type institutionnel connecté aux flux de marché en direct : graphiques redimensionnables, replay historique bougie par bougie, scénarios synthétiques, stress test et statistiques avancées.
            </p>
            <div className="pt-2">
              <a
                href={simUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold ui-transition"
              >
                <span>Ouvrir le simulateur</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 10. QUESTIONS FRÉQUENTES — Clean hairline accordion */}
      <section className="max-w-[920px] mx-auto px-5 lg:px-10 py-20 lg:py-24">
        <div className="mb-10 space-y-2">
          <div className="text-xs font-medium text-[var(--accent)]">Questions fréquentes</div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-primary">
            Ce qu’il faut savoir avant de commencer
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {FAQS.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-6 text-left group"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-base font-medium text-primary group-hover:text-[var(--accent)] ui-transition">
                    {f.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted shrink-0 ui-transition ${isOpen ? 'rotate-180 text-[var(--accent)]' : ''}`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-secondary leading-relaxed max-w-2xl">
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11 & 12. AVERTISSEMENT RISQUES & PIED DE PAGE */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-panel)]">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 py-12 space-y-8">
          <p className="text-xs text-muted leading-relaxed max-w-4xl">
            <strong className="text-secondary font-medium">Avertissement sur les risques :</strong>{' '}
            Le trading d’actions, devises, contrats à terme, CFD et cryptomonnaies présente un risque élevé de perte en capital. Meridian est exclusivement une plateforme éducative accompagnée d’un environnement de simulation à capital virtuel. Aucun contenu ne constitue un conseil en investissement personnalisé.
          </p>

          <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <BrandMark variant="academy" />
              <span className="font-display font-semibold text-sm text-primary">Meridian</span>
              <span className="text-xs text-muted">· Académie &amp; Simulation</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-secondary">
              <Link to="/academy" className="hover:text-primary ui-transition">Académie</Link>
              <Link to="/paths" className="hover:text-primary ui-transition">Parcours</Link>
              <Link to="/strategies" className="hover:text-primary ui-transition">Stratégies</Link>
              <Link to="/calculators" className="hover:text-primary ui-transition">Calculateurs</Link>
              <Link to="/calendar" className="hover:text-primary ui-transition">Calendrier</Link>
              <a
                href={simUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Simulateur</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
