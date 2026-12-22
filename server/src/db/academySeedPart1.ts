import type { SeedModule } from './academySeedTypes.js';

export const ACADEMY_MODULES_PART1: SeedModule[] = [
  // =========================================================================
  // MODULE 1 — INTRODUCTION AU TRADING
  // =========================================================================
  {
    moduleNumber: 1,
    slug: 'module-1-introduction-au-trading',
    title: 'Introduction au trading',
    subtitle: 'Fondamentaux des marchés financiers, acteurs, mécanismes de cotation et risques réels',
    description:
      'Comprendre ce qu’est le trading, l’histoire et le fonctionnement des places financières, la différence avec l’investissement long terme, les intervenants institutionnels et les notions vitales de liquidité, volatilité, spread et slippage.',
    level: 'debutant',
    estimatedMinutes: 90,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'trading-vs-investissement-et-histoire',
        title: 'Qu’est-ce que le trading ? Histoire, mécanisme et différence avec l’investissement',
        summary:
          'Distinguer l’achat-vente actif de l’investissement patrimonial, retracer l’évolution des bourses et comprendre le cycle complet d’une transaction financière.',
        estimatedMinutes: 25,
        illustration: {
          type: 'orderbook',
          title: 'Cycle d’une transaction et écart Bid / Ask',
          caption: 'Acheter au prix Ask et revendre au prix Bid génère immédiatement le coût du spread.',
          candles: [
            { label: 'T1', o: 100.0, h: 100.6, l: 99.8, c: 100.4 },
            { label: 'T2', o: 100.4, h: 101.2, l: 100.2, c: 101.0 },
            { label: 'T3', o: 101.0, h: 101.4, l: 100.7, c: 100.9 },
            { label: 'T4', o: 100.9, h: 101.8, l: 100.8, c: 101.6 },
            { label: 'T5', o: 101.6, h: 102.2, l: 101.4, c: 102.0 },
          ],
          levels: [
            { price: 101.05, label: 'Prix Ask (Achat immédiat)', color: '#ef4444', style: 'dashed' },
            { price: 101.0, label: 'Prix Bid (Vente immédiate)', color: '#10b981', style: 'dashed' },
          ],
          annotations: [{ index: 1, text: 'Exécution achat au Ask', position: 'above' }],
        },
        content: {
          definition:
            'Le trading consiste à acheter et vendre des actifs financiers (devises, actions, indices, matières premières, cryptomonnaies) sur des horizons courts à moyens afin de tirer parti des variations de prix, à la hausse comme à la baisse.',
          deepDive: [
            'Histoire des marchés financiers : des bourses de marchandises d’Anvers (XVIe siècle) et de la Compagnie néerlandaise des Indes orientales à Amsterdam (1602, première action cotée) jusqu’aux bourses électroniques modernes (NASDAQ 1971, carnets d’ordres haute fréquence actuels), la mission première d’un marché est de confronter l’offre et la demande pour former un prix juste et transférer le risque.',
            'Différence entre trading et investissement : l’investisseur vise la création de valeur à long terme (plusieurs années ou décennies) via les dividendes, les flux de trésorerie et la croissance économique ; le trader exploite des déséquilibres de prix sur quelques minutes (scalping), heures (day trading) ou jours/semaines (swing trading), avec une gestion stricte du risque et du timing.',
            'Comment fonctionne une transaction : lorsque vous passez un ordre d’achat ou de vente via un courtier (broker), celui-ci transmet votre ordre vers une bourse réglementée (carnet d’ordres centralisé) ou un fournisseur de liquidité (marché OTC/gré à gré). Une transaction nécessite toujours une contrepartie : un acheteur face à un vendeur à un instant T.',
          ],
          concreteExample: {
            title: 'Achat et revente d’une action AAPL avec coût du spread',
            scenario:
              'Un trader observe Apple (AAPL) cotée Bid 240,00 $ / Ask 240,06 $. Il achète 10 actions au marché.',
            calculations: [
              'Prix d’entrée effectif (Ask) : 240,06 $ × 10 = 2 400,60 $',
              'Valeur immédiate à la revente (Bid) : 240,00 $ × 10 = 2 400,00 $',
              'Coût implicite du spread à l’ouverture : −0,60 $ (soit 0,06 $ par action)',
              'Si AAPL monte à Bid 243,06 $ : gain brut = (243,06 − 240,06) × 10 = +30,00 $ hors commission.',
            ],
            outcome:
              'Même si le cours n’a pas bougé, la position démarre légèrement négative à cause du spread. Le prix doit dépasser le coût des frais pour devenir rentable.',
          },
          practicalSituation:
            'Avant de cliquer sur BUY ou SELL, demandez-vous toujours : « Quel est mon horizon de temps, quel coût de spread/commission dois-je absorber et où se situe mon niveau d’invalidation ? »',
          commonMistakes: [
            'Confondre trading actif et investissement passif : conserver une position perdante de court terme « en espérant que ça remonte sur 5 ans ».',
            'Ignorer le spread et les commissions : multiplier les petits ordres sur des actifs peu liquides détruit mathématiquement l’espérance de gain.',
            'Croire que l’on peut battre le marché sans plan écrit ni gestion du risque.',
          ],
          exercises: [
            {
              id: 'ex-m1-spread',
              title: 'Calcul du coût initial d’un spread',
              prompt:
                'EUR/USD cote Bid 1.0848 / Ask 1.0850. Vous achetez 10 000 unités (0.10 lot). Quelle est votre perte latente immédiate en USD au moment exact de l’exécution (hors commission) ?',
              type: 'calculation',
              expectedNumber: 2,
              tolerancePct: 5,
              unit: 'USD',
              explanation:
                'Spread = 1.0850 − 1.0848 = 0.0002 (2 pips). Sur 10 000 unités, 10 000 × 0.0002 = 2,00 USD.',
            },
          ],
          quiz: [
            {
              id: 'q-m1-1',
              question: 'À quel prix est exécuté un ordre d’achat au marché (BUY Market) ?',
              options: [
                'Au prix Bid',
                'Au prix Ask',
                'À la moyenne exacte entre Bid et Ask',
                'Au dernier cours de clôture de la veille',
              ],
              correctIndex: 1,
              explanation:
                'L’acheteur immédiat consomme la liquidité offerte par les vendeurs présents au prix Ask (toujours supérieur ou égal au Bid).',
            },
          ],
          summary: [
            'Le trading exploite les mouvements de prix à court/moyen terme avec un risque strictement encadré.',
            'Toute transaction implique un acheteur, un vendeur, un prix Bid (vente) et un prix Ask (achat).',
            'L’écart Bid-Ask (spread) et les commissions constituent un coût réel dès l’entrée en position.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '5m',
            objective: 'Observer le prix Bid, le prix Ask et le spread en direct sur le terminal.',
            checklist: [
              'Ouvrir le terminal sur BTC/USDT en 5m.',
              'Vérifier l’horloge serveur UTC et locale en haut de l’écran.',
              'Comparer le Bid et l’Ask affichés dans le panneau d’ordre avant de simuler.',
            ],
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'acteurs-du-marche-liquidite-volatilite-slippage',
        title: 'Acteurs des marchés, offre et demande, liquidité, volatilité, slippage et horaires',
        summary:
          'Identifier qui déplace réellement les prix (banques, fonds, market makers, particuliers) et maîtriser l’impact de la liquidité, des horaires de session et du slippage.',
        estimatedMinutes: 30,
        illustration: {
          type: 'trend_channel',
          title: 'Impact de la liquidité et de la volatilité selon les sessions',
          caption: 'Le chevauchement Londres / New York (13h00–17h00 UTC) concentre le pic de volume et de volatilité Forex.',
          candles: [
            { label: 'Asie', o: 1.081, h: 1.082, l: 1.0805, c: 1.0815 },
            { label: 'Londres', o: 1.0815, h: 1.085, l: 1.081, c: 1.0842 },
            { label: 'NY Open', o: 1.0842, h: 1.089, l: 1.0825, c: 1.0878 },
            { label: 'NY Close', o: 1.0878, h: 1.0882, l: 1.0865, c: 1.0870 },
          ],
          levels: [
            { price: 1.082, label: 'Range asiatique calme', color: '#64748b', style: 'dashed' },
            { price: 1.0885, label: 'Extension chevauchement Londres/NY', color: '#3b82f6', style: 'solid' },
          ],
        },
        content: {
          definition:
            'Le prix d’un actif résulte à chaque milliseconde de l’équilibre dynamique entre les ordres acheteurs (demande) et vendeurs (offre) émis par un écosystème d’acteurs aux tailles et objectifs très différents.',
          deepDive: [
            'Qui intervient sur les marchés ? 1) Les banques centrales (Fed, BCE, BoJ) influencent les taux et les liquidités macroéconomiques. 2) Les banques d’investissement et teneurs de marché (market makers) assurent la liquidité continue via des cotations Bid/Ask. 3) Les fonds d’investissement, hedge funds et gestionnaires d’actifs déplacent des milliards de dollars. 4) Les entreprises couvrent leurs risques de change ou de matières premières. 5) Les courtiers (brokers) routent les ordres vers les bourses (NYSE, NASDAQ, Euronext, CME) ou plateformes d’exécution. 6) Les traders particuliers représentent une faible part du volume mondial et doivent s’adapter aux flux institutionnels.',
            'Offre, demande et liquidité : un marché est liquide lorsqu’on peut acheter ou vendre un volume important rapidement sans provoquer un fort décalage de prix. Une faible liquidité (nuit, jours fériés, small caps) élargit le spread.',
            'Volatilité, spread et slippage : la volatilité mesure l’amplitude des variations de prix sur une période donnée. Lors d’une annonce majeure (inflation CPI, NFP, décision de taux) ou d’un gap d’ouverture, la liquidité disparaît momentanément : un ordre au marché ou un Stop Loss peut être exécuté à un cours moins favorable que prévu — c’est le slippage (glissement).',
            'Horaires des marchés et risques du trading : les cryptomonnaies cotent 24h/24 et 7j/7 ; le Forex cote en continu du dimanche 22h00 UTC au vendredi 22h00 UTC via les sessions de Sydney, Tokyo, Londres et New York ; les actions et indices suivent les horaires de leur bourse locale (ex : Euronext Paris 09h00–17h30 CET, NYSE/NASDAQ 09h30–16h00 EST). Le trading comporte un risque réel de perte en capital, amplifié par l’effet de levier.',
          ],
          concreteExample: {
            title: 'Slippage lors d’une publication économique',
            scenario:
              'Un trader détient une position longue sur EUR/USD avec un Stop Loss fixé à 1.0850. À 14h30 CET, le rapport NFP américain surprend fortement le marché.',
            calculations: [
              'Prix juste avant l’annonce : 1.0862',
              'Premier prix achetable après le choc de liquidité : 1.0825',
              'Prix espéré du Stop Loss : 1.0850',
              'Prix réel d’exécution (gap/slippage) : 1.0825 → perte supplémentaire de 25 pips non garantie.',
            ],
            outcome:
              'Un Stop Loss standard ne garantit pas le prix d’exécution : il devient un ordre au marché dès que le seuil est franchi.',
          },
          practicalSituation:
            'Consultez toujours le calendrier économique et les horaires d’ouverture de la bourse concernée avant de placer un ordre. Évitez d’exécuter des ordres au marché durant les 2 minutes entourant une annonce rouge.',
          commonMistakes: [
            'Trader les paires européennes à 02h00 du matin quand la liquidité est faible et les spreads élevés.',
            'Penser que le Stop Loss protège systématiquement contre les gaps du week-end sur actions ou Forex.',
            'Confondre volatilité élevée (opportunité mais risque accru) et tendance claire.',
          ],
          exercises: [
            {
              id: 'ex-m1-sessions',
              title: 'Choix de la session la plus liquide',
              prompt:
                'Vous souhaitez trader EUR/USD et GBP/USD avec le spread le plus serré et le volume institutionnel maximal. Quelle plage horaire (UTC) privilégiez-vous ?',
              type: 'scenario_choice',
              options: [
                {
                  id: 'a',
                  label: '01h00 — 04h00 UTC (session asiatique)',
                  isCorrect: false,
                  explanation: 'La session asiatique concerne surtout le JPY, l’AUD et le NZD ; l’EUR et la GBP y sont calmes.',
                },
                {
                  id: 'b',
                  label: '13h00 — 16h30 UTC (chevauchement Londres / New York)',
                  isCorrect: true,
                  explanation: 'Exact ! Les deux plus grands centres financiers mondiaux sont ouverts simultanément.',
                },
                {
                  id: 'c',
                  label: '21h30 — 22h30 UTC (clôture New York / rollover)',
                  isCorrect: false,
                  explanation: 'C’est l’heure du rollover interbancaire : les spreads s’élargissent fortement.',
                },
              ],
              explanation:
                'Le chevauchement Londres / New York concentre plus de la moitié du volume quotidien sur EUR/USD.',
            },
          ],
          quiz: [
            {
              id: 'q-m1-2',
              question: 'Qu’est-ce que le slippage ?',
              options: [
                'Un bonus offert par le courtier',
                'La différence entre le prix demandé/attendu et le prix réel d’exécution',
                'La taxe annuelle sur les dividendes',
                'Le taux d’intérêt de la BCE',
              ],
              correctIndex: 1,
              explanation:
                'Le slippage survient lorsque la liquidité disponible au prix visé est insuffisante ou que le marché saute rapidement.',
            },
          ],
          summary: [
            'La liquidité et le volume institutionnel varient selon les sessions horaires mondiales.',
            'Le spread et le slippage augmentent en période de faible liquidité ou de forte annonce macroéconomique.',
            'Le trading comporte des risques financiers majeurs : la formation et la simulation sans capital réel sont indispensables.',
          ],
          simulatorApplication: {
            symbol: 'EURUSD',
            timeframe: '15m',
            objective: 'Comparer le statut des sessions mondiales et la liquidité de EUR/USD.',
            checklist: [
              'Observer les badges de sessions (Tokyo, Londres, New York, Paris) dans la barre supérieure.',
              'Vérifier la mention Temps réel / Différées / Marché fermé sur EUR/USD et MC.PA.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 1 — Fondamentaux du Trading',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Quelle est la principale différence entre trading actif et investissement long terme ?',
        explanation:
          'Le trading vise des variations de prix à court ou moyen terme avec gestion active du timing et du risque, tandis que l’investissement vise la détention pluriannuelle.',
        answers: [
          { label: 'L’horizon de temps, la fréquence d’exécution et l’exploitation des variations à court/moyen terme', isCorrect: true },
          { label: 'Le trading ne comporte jamais de frais de transaction', isCorrect: false },
          { label: 'L’investissement interdit d’acheter des actions', isCorrect: false },
        ],
      },
      {
        prompt: 'Que se passe-t-il généralement lorsqu’un marché manque de liquidité ?',
        explanation: 'Moins de contreparties signifie un carnet d’ordres creux : le spread s’élargit et le slippage augmente.',
        answers: [
          { label: 'Le spread s’élargit et le risque de slippage augmente', isCorrect: true },
          { label: 'Les prix sont gelés par la banque centrale', isCorrect: false },
          { label: 'Le spread devient négatif pour favoriser les particuliers', isCorrect: false },
        ],
      },
      {
        prompt: 'Un Stop Loss standard garantit-il d’être exécuté exactement au prix saisi en cas de gap ?',
        explanation: 'Non : en cas de gap ou de choc de liquidité, le Stop Loss est exécuté au premier prix disponible sur le marché.',
        answers: [
          { label: 'Non, il s’exécute au premier prix de marché disponible (slippage possible)', isCorrect: true },
          { label: 'Oui, la bourse rembourse toujours la différence', isCorrect: false },
          { label: 'Oui, sauf sur les actions américaines', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 2 — COMPRENDRE LES MARCHÉS FINANCIERS
  // =========================================================================
  {
    moduleNumber: 2,
    slug: 'module-2-comprendre-les-marches-financiers',
    title: 'Comprendre les marchés financiers',
    subtitle: 'Forex, Actions, Indices, Matières premières, Cryptomonnaies et instruments (Spot, CFD, Futures)',
    description:
      'Maîtriser les spécificités techniques, les mécanismes de cotation (pips, lots, dividendes, swaps, contrats à terme) et les risques propres à chaque grande classe d’actifs.',
    level: 'debutant',
    estimatedMinutes: 120,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'marche-du-forex-pips-lots-levier-swap',
        title: 'Le marché du Forex : paires de devises, pips, lots, levier, swap et positions longues/courtes',
        summary:
          'Décrypter la cotation des devises majeures, mineures et exotiques, calculer un pip et un lot, et comprendre les coûts de financement nocturne (swap).',
        estimatedMinutes: 30,
        illustration: {
          type: 'risk_reward',
          title: 'Anatomie d’une cotation Forex (EUR/USD)',
          caption: 'La 4e décimale correspond au pip (0.0001). Un mouvement de 50 pips sur 1 lot standard = 500 USD.',
          candles: [
            { label: '10h', o: 1.08, h: 1.0825, l: 1.0795, c: 1.082 },
            { label: '11h', o: 1.082, h: 1.0845, l: 1.0815, c: 1.084 },
            { label: '12h', o: 1.084, h: 1.086, l: 1.0835, c: 1.085 },
          ],
          levels: [
            { price: 1.085, label: 'Cible +50 pips (+500 $ / lot)', color: '#10b981', style: 'solid' },
            { price: 1.08, label: 'Entrée Long 1.0800', color: '#3b82f6', style: 'dashed' },
          ],
        },
        content: {
          definition:
            'Le Forex (Foreign Exchange) est le marché mondial décentralisé des changes où les devises s’échangent par paires (devise de base / devise de cotation), avec plus de 7 500 milliards de dollars échangés quotidiennement.',
          deepDive: [
            'Catégories de paires : 1) Majeures : associent le USD aux principales devises (EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD) — liquidité maximale et spreads faibles. 2) Mineures (crosses) : sans USD (EUR/GBP, EUR/JPY, GBP/JPY). 3) Exotiques : une devise majeure face à une économie émergente (USD/TRY, EUR/ZAR) — spreads élevés et forte volatilité.',
            'Cotations, pips et lots : sur EUR/USD = 1.0850, l’Euro est la devise de base et le Dollar la devise de cotation. Un pip vaut généralement 0.0001 (0.01 pour les paires en JPY). Un lot standard = 100 000 unités de devise de base (~10 $/pip sur EUR/USD), un mini-lot = 0.10 (10 000 unités, ~1 $/pip), un micro-lot = 0.01 (1 000 unités, ~0.10 $/pip).',
            'Positions longues et courtes, levier et swap : être long (BUY EUR/USD) signifie anticiper une hausse de l’euro face au dollar ; être court (SELL EUR/USD) signifie vendre l’euro pour profiter de sa baisse relative. L’effet de levier (ex. 1:30 max pour les particuliers en Europe) permet d’immobiliser seulement une fraction (marge) du nominal, mais multiplie autant les pertes que les gains. Le swap est l’intérêt débité ou crédité chaque nuit à 22h00 UTC selon le différentiel de taux entre les deux devises.',
          ],
          concreteExample: {
            title: 'Position Short sur GBP/USD avec 0.20 lot',
            scenario: 'Un trader vend à découvert 0.20 lot (20 000 GBP) sur GBP/USD à 1.2750 et clôture à 1.2690.',
            calculations: [
              'Variation en pips : 1.2750 − 1.2690 = +60 pips en faveur du vendeur.',
              'Valeur d’un pip pour 0.20 lot : 20 000 × 0.0001 = 2,00 $ / pip.',
              'Gain brut : 60 × 2,00 $ = +120,00 $.',
              'Avec levier 1:20, marge immobilisée à l’ouverture : (20 000 × 1.2750) ÷ 20 = 1 275,00 $.',
            ],
            outcome: 'Une variation de 0,47 % du cours représente un gain de 9,4 % sur la marge engagée — ou une perte équivalente en cas d’erreur.',
          },
          practicalSituation:
            'Calculez toujours votre risque en euros/dollars avant de choisir votre taille de lot, jamais en fonction du levier maximum autorisé.',
          commonMistakes: [
            'Trader 1 lot standard avec un petit compte de 1 000 $ (un écart de 100 pips vide le compte).',
            'Oublier les frais de swap du mercredi soir (triple swap comptabilisant le week-end).',
            'Confondre la taille de pip entre EUR/USD (0.0001) et USD/JPY (0.01).',
          ],
          exercises: [
            {
              id: 'ex-m2-pip',
              title: 'Calcul de gain sur mini-lot Forex',
              prompt: 'Vous achetez 0.30 lot d’EUR/USD (30 000 €) et le cours progresse de 40 pips. Quel est votre gain brut en USD ?',
              type: 'calculation',
              expectedNumber: 120,
              tolerancePct: 2,
              unit: 'USD',
              explanation: '0.30 lot = 30 000 × 0.0001 = 3 USD/pip. 40 pips × 3 USD = 120 USD.',
            },
          ],
          quiz: [
            {
              id: 'q-m2-1',
              question: 'À combien d’unités de devise de base correspond 0.01 lot (micro-lot) sur le Forex ?',
              options: ['100 unités', '1 000 unités', '10 000 unités', '100 000 unités'],
              correctIndex: 1,
              explanation: '1 lot = 100 000, 0.10 lot = 10 000 et 0.01 lot = 1 000 unités.',
            },
          ],
          summary: [
            'Le Forex cote par paires (majeures, mineures, exotiques) 24h/5j.',
            'Le pip mesure la variation unitaire standard ; la taille de lot contrôle l’exposition réelle.',
            'Le levier réduit la marge requise mais ne réduit jamais le risque : seul le Stop Loss et la taille de lot le contrôlent.',
          ],
          simulatorApplication: {
            symbol: 'EURUSD',
            timeframe: '1h',
            objective: 'Tester le calculateur de pips et simuler un micro-lot 0.01 sur EUR/USD.',
            checklist: [
              'Ouvrir EUR/USD sur le terminal.',
              'Vérifier la marge requise pour 0.01 lot vs 0.10 lot.',
            ],
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'actions-indices-matieres-premieres-crypto-instruments',
        title: 'Actions, Indices, Matières premières, Cryptomonnaies et instruments (Spot, CFD, Futures)',
        summary:
          'Comprendre les bourses d’actions, les 7 grands indices mondiaux, les matières premières, l’écosystème crypto et les différences juridiques et financières entre Spot, CFD et Contrats à terme.',
        estimatedMinutes: 40,
        illustration: {
          type: 'macro_cycle',
          title: 'Comparaison comportementale des classes d’actifs',
          caption: 'Chaque classe possède son profil de volatilité, ses horaires et son carnet d’ordres spécifique.',
          candles: [
            { label: 'Indices', o: 5800, h: 5840, l: 5790, c: 5830 },
            { label: 'Actions', o: 5830, h: 5895, l: 5810, c: 5875 },
            { label: 'Or', o: 5875, h: 5910, l: 5845, c: 5890 },
            { label: 'Crypto', o: 5890, h: 6040, l: 5760, c: 5980 },
          ],
        },
        content: {
          definition:
            'Au-delà des devises, les marchés financiers regroupent les titres de propriété (actions), les paniers représentatifs (indices), les ressources physiques (matières premières) et les actifs numériques (cryptomonnaies), accessibles au comptant ou via des dérivés.',
          deepDive: [
            'Actions : une action ordinaire confère une part du capital, un droit de vote et d’éventuels dividendes ; une action privilégiée donne souvent priorité sur le dividende sans droit de vote. La capitalisation boursière = nombre d’actions × cours. Les entreprises entrent en bourse via une IPO (Introduction en Bourse) sur des places comme NYSE, NASDAQ ou Euronext, où le carnet d’ordres centralise volumes, achats et ventes.',
            'Indices boursiers : mesurent la performance d’un panier d’entreprises. Les 7 incontournables : S&P 500 (500 grandes sociétés US pondérées par capitalisation), Nasdaq 100 (technologie américaine), Dow Jones 30 (30 valeurs industrielles historiques pondérées par prix), DAX 40 (Allemagne), CAC 40 (40 grandes valeurs françaises), FTSE 100 (Londres) et Nikkei 225 (Tokyo).',
            'Matières premières (Commodities) : l’Or et l’Argent (valeurs refuges et industrielles), le Pétrole WTI/Brent et le Gaz naturel (énergie, très sensibles à la géopolitique et aux stocks), le Cuivre (baromètre industriel surnommé « Dr. Copper ») et les produits agricoles (blé, maïs, soja, sensibles à la météo et aux récoltes).',
            'Cryptomonnaies : Bitcoin (réserve de valeur décentralisée pionnière), Ethereum (contrats intelligents) et Altcoins (SOL, XRP, BNB, ADA…). Cotées 24/7 par paires (BTC/USDT, ETH/BTC) sur des plateformes d’échange centralisées ou décentralisées, elles présentent une volatilité très élevée et des écarts de liquidité importants entre actifs majeurs et altcoins.',
            'Instruments financiers : 1) Au comptant (Spot) : vous détenez l’actif réel (action physique, crypto dans un portefeuille), sans échéance ni levier par défaut. 2) CFD (Contract For Difference) : contrat dérivé gré à gré avec un courtier répliquant le prix sans détention physique ; permet levier et vente à découvert faciles, mais comporte un risque de contrepartie, des frais overnight et un taux élevé de perte chez les particuliers. 3) Contrats à terme (Futures) : contrats standardisés négociés sur bourse réglementée (CME, Eurex) avec date d’expiration et chambre de compensation transparente. 4) Options et ETF complètent la boîte à outils.',
          ],
          concreteExample: {
            title: 'Spot vs CFD sur l’indice CAC 40',
            scenario:
              'Un trader dispose de 2 000 € et souhaite prendre une exposition équivalente à 8 000 € sur le CAC 40 à 8 000 points.',
            calculations: [
              'En ETF/Spot sans levier : exposition maximale = 2 000 €.',
              'En CFD (1 € le point, levier 1:20) : 1 contrat coûte 8 000 € de nominal mais demande 400 € de marge.',
              'Si le CAC 40 baisse de 2 % (−160 pts) : perte = −160 €, soit −8 % du capital total.',
              'Si l’indice ouvre avec un gap baissier de 5 % le lundi matin : perte immédiate = −400 €.',
            ],
            outcome:
              'Les dérivés à levier (CFD/Futures) offrent flexibilité et vente à découvert, mais exigent une discipline de taille de position bien supérieure au Spot.',
          },
          practicalSituation:
            'Avant d’ouvrir un graphique, identifiez la nature de l’instrument : un contrat à terme WTI roule à échéance mensuelle, une action peut gaper de 15 % après résultats trimestriels, et le Bitcoin peut bouger de 6 % un dimanche.',
          commonMistakes: [
            'Appliquer la même taille de stop sur le Nasdaq 100, le Gaz naturel et une action stable.',
            'Ignorer les dates de publication de résultats (earnings) sur actions ou d’inventaires pétroliers (mercredi 16h30) sur le WTI.',
            'Confondre capitalisation boursière et prix nominal d’une action.',
          ],
          exercises: [
            {
              id: 'ex-m2-inst',
              title: 'Choix d’instrument adapté',
              prompt: 'Quel instrument est négocié sur une bourse centralisée réglementée avec chambre de compensation et date d’échéance standardisée ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Un contrat CFD gré à gré', isCorrect: false, explanation: 'Un CFD est un contrat bilatéral avec un courtier, sans chambre de compensation boursière.' },
                { id: 'b', label: 'Un contrat à terme (Future)', isCorrect: true, explanation: 'Exact ! Les Futures (CME, Eurex) sont standardisés, compensés et dotés d’échéances précises.' },
                { id: 'c', label: 'Une action au comptant (Spot)', isCorrect: false, explanation: 'Une action au comptant n’a pas de date d’échéance.' },
              ],
              explanation: 'Les contrats à terme (Futures) offrent transparence du carnet centralisé mais nécessitent de gérer les échéances (rollover).',
            },
          ],
          quiz: [
            {
              id: 'q-m2-2',
              question: 'Lequel de ces indices regroupe les 40 principales capitalisations françaises cotées à Paris ?',
              options: ['DAX 40', 'CAC 40', 'FTSE 100', 'S&P 500'],
              correctIndex: 1,
              explanation: 'Le CAC 40 (Euronext Paris) représente les 40 grandes valeurs françaises.',
            },
          ],
          summary: [
            'Chaque marché (Forex, Actions, Indices, Matières premières, Crypto) répond à des moteurs fondamentaux et horaires distincts.',
            'Le Spot convient à la détention sans échéance ; les CFD et Futures permettent le levier et la vente à découvert au prix d’un risque accru.',
          ],
          simulatorApplication: {
            symbol: 'SPX500',
            timeframe: '15m',
            objective: 'Explorer les 5 catégories d’actifs dans la liste Watchlist du terminal.',
            checklist: [
              'Filtrer la watchlist par Forex, Actions, Indices, Matières premières et Cryptomonnaies.',
              'Comparer les horaires et spreads affichés entre BTC/USDT, AAPL, CAC 40 et Or.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 2 — Les Marchés Financiers',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Quelle matière première est réputée comme baromètre avancé de la santé industrielle mondiale ?',
        explanation: 'Le cuivre (« Dr. Copper ») est massivement utilisé dans la construction, l’électrification et l’industrie.',
        answers: [
          { label: 'Le cuivre', isCorrect: true },
          { label: 'Le blé', isCorrect: false },
          { label: 'L’argent', isCorrect: false },
        ],
      },
      {
        prompt: 'Quel risque particulier caractérise les CFD par rapport à l’achat d’actions au comptant (Spot) ?',
        explanation: 'Les CFD intègrent effet de levier, frais de financement nocturne et risque de contrepartie du courtier.',
        answers: [
          { label: 'L’effet de levier amplifiant les pertes, les frais overnight et le risque de contrepartie', isCorrect: true },
          { label: 'L’interdiction de placer un Stop Loss', isCorrect: false },
          { label: 'L’absence de variation de prix pendant la journée', isCorrect: false },
        ],
      },
      {
        prompt: 'À quoi sert principalement le taux de swap sur une position Forex conservée plusieurs jours ?',
        explanation: 'Le swap reflète le différentiel de taux d’intérêt entre les deux devises de la paire pour le portage nocturne.',
        answers: [
          { label: 'Refléter le coût ou gain d’intérêt nocturne lié au différentiel de taux des deux devises', isCorrect: true },
          { label: 'Récompenser uniquement les positions gagnantes', isCorrect: false },
          { label: 'Convertir une action en cryptomonnaie', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 3 — LECTURE DES GRAPHIQUES
  // =========================================================================
  {
    moduleNumber: 3,
    slug: 'module-3-lecture-des-graphiques',
    title: 'Lecture des graphiques',
    subtitle: 'Ligne, barres, anatomie des chandeliers japonais, multi-timeframes et identification des tendances',
    description:
      'Apprendre à lire l’action du prix (Price Action) à travers les différents types de graphiques, décoder les mèches et les corps des bougies, et structurer une analyse multi-unités de temps.',
    level: 'debutant',
    estimatedMinutes: 80,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'anatomie-chandeliers-japonais-et-types-graphiques',
        title: 'Graphiques en ligne, en barres et anatomie complète des chandeliers japonais',
        summary:
          'Comparer les représentations graphiques et lire instantanément la psychologie acheteurs/vendeurs derrière l’ouverture, la clôture, le plus haut, le plus bas, le corps et les mèches.',
        estimatedMinutes: 25,
        illustration: {
          type: 'candlestick_pattern',
          title: 'Anatomie d’une bougie haussière vs baissière',
          caption: 'Le corps mesure l’écart Ouverture–Clôture ; les mèches révèlent les rejets extrêmes (Plus haut / Plus bas).',
          candles: [
            { label: 'Haussière', o: 100, h: 108, l: 98, c: 106 },
            { label: 'Longue mèche haute', o: 106, h: 115, l: 105, c: 107 },
            { label: 'Baissière', o: 107, h: 108, l: 99, c: 101 },
          ],
          annotations: [
            { index: 0, text: 'Corps vert : Clôture > Ouverture', position: 'below' },
            { index: 1, text: 'Rejet vendeur en haut', position: 'above' },
            { index: 2, text: 'Corps rouge : Clôture < Ouverture', position: 'below' },
          ],
        },
        content: {
          definition:
            'Un graphique financier représente l’évolution du prix (axe vertical) en fonction du temps (axe horizontal). Chaque bougie ou barre résume la bataille entre acheteurs et vendeurs durant une unité de temps choisie.',
          deepDive: [
            'Types de graphiques : 1) Graphique en ligne : relie uniquement les prix de clôture — utile pour voir la tendance globale sans bruit, mais masque les mèches intrajournalières. 2) Graphique en barres (OHLC) : affiche Open (tiret gauche), High, Low et Close (tiret droit). 3) Chandeliers japonais : inventés au XVIIIe siècle par Munehisa Homma pour le riz à Osaka, ils mettent en évidence le corps (rectangle entre Ouverture et Clôture) et les mèches/ombres (plus haut et plus bas).',
            'Bougies haussières vs baissières : lorsque Clôture > Ouverture, la bougie est haussière (verte/blanche) — les acheteurs ont gagné la période. Lorsque Clôture < Ouverture, elle est baissière (rouge/noire) — les vendeurs ont dominé. Un grand corps traduit une forte conviction ; de longues mèches traduisent un rejet violent d’un niveau.',
          ],
          concreteExample: {
            title: 'Lecture psychologique d’une bougie 1h sur Or (XAU/USD)',
            scenario:
              'Sur une bougie 1h : Ouverture = 2 640 $, Plus haut = 2 652 $, Plus bas = 2 625 $, Clôture = 2 648 $.',
            calculations: [
              'Corps haussier = 2 648 − 2 640 = +8 $.',
              'Mèche inférieure = 2 640 − 2 625 = 15 $ (rejet puissant des vendeurs en bas).',
              'Mèche supérieure = 2 652 − 2 648 = 4 $.',
            ],
            outcome:
              'Bien que le prix ait chuté jusqu’à 2 625 $, les acheteurs ont absorbé toute l’offre et clôturé près du sommet : pression acheteuse dominante.',
          },
          practicalSituation:
            'Ne jugez jamais une bougie avant sa clôture ! Une bougie verte en cours de formation à 14h20 peut se transformer en énorme bougie rouge de rejet à 14h30.',
          commonMistakes: [
            'Prendre décision sur une bougie encore ouverte qui n’a pas clôturé.',
            'N’utiliser que le graphique en ligne pour placer des Stop Loss en ignorant les mèches.',
          ],
          exercises: [
            {
              id: 'ex-m3-candle',
              title: 'Calcul de la taille du corps et de la mèche',
              prompt: 'Une bougie ouvre à 150 $, monte à 158 $, baisse à 148 $ et clôture à 152 $. Quelle est la taille de sa mèche supérieure ?',
              type: 'calculation',
              expectedNumber: 6,
              tolerancePct: 1,
              unit: '$',
              explanation: 'Pour une bougie haussière (152 > 150), la mèche supérieure = Plus haut (158) − Clôture (152) = 6 $.',
            },
          ],
          quiz: [
            {
              id: 'q-m3-1',
              question: 'Que représente la mèche inférieure d’un chandelier japonais ?',
              options: [
                'Le prix de clôture de la veille',
                'La zone la plus basse visitée puis rejetée à la hausse durant la période',
                'Le volume total des ordres limites',
              ],
              correctIndex: 1,
              explanation: 'La mèche basse s’étend du bas du corps jusqu’au plus bas (Low) de la bougie.',
            },
          ],
          summary: [
            'Le graphique en chandeliers japonais affiche instantanément OHLC et psychologie de marché.',
            'Corps = conviction ; Mèches = rejet ou indécision.',
            'Toujours attendre la clôture de l’unité de temps analysée pour valider un signal.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '15m',
            objective: 'Basculer entre Chandeliers, Barres, Ligne et Heikin Ashi sur le terminal.',
            checklist: [
              'Tester le sélecteur de type de graphique dans la barre du terminal.',
              'Observer au crosshair les valeurs O / H / L / C et le volume de chaque bougie.',
            ],
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'identification-des-tendances',
        title: 'Unités de temps, analyse multi-timeframes et identification des tendances',
        summary:
          'Distinguer tendance haussière, tendance baissière et marché latéral (range), et aligner les unités de temps supérieures et inférieures.',
        estimatedMinutes: 30,
        simulatorExerciseId: 'ex-trend-eurusd',
        illustration: {
          type: 'trend_channel',
          title: 'Structure de tendance haussière (HH / HL)',
          caption: 'Une tendance haussière saine enchaîne des sommets plus hauts (HH) et des creux plus hauts (HL).',
          candles: [
            { label: 'HL1', o: 100, h: 103, l: 99, c: 102 },
            { label: 'HH1', o: 102, h: 107, l: 101, c: 106 },
            { label: 'HL2', o: 106, h: 106.5, l: 103, c: 104 },
            { label: 'HH2', o: 104, h: 111, l: 103.5, c: 110 },
            { label: 'HL3', o: 110, h: 110.5, l: 106.5, c: 108 },
            { label: 'HH3', o: 108, h: 115, l: 107.5, c: 114 },
          ],
          annotations: [
            { index: 1, text: 'HH1', position: 'above' },
            { index: 2, text: 'HL2', position: 'below' },
            { index: 3, text: 'HH2', position: 'above' },
            { index: 4, text: 'HL3', position: 'below' },
          ],
        },
        content: {
          definition:
            'Selon la théorie de Dow, une tendance décrit l’orientation structurelle des sommets (highs) et des creux (lows) successifs. L’analyse multi-timeframes consiste à lire la tendance majeure sur une unité supérieure (ex: Journalier / H4) avant de chronométrer son entrée sur une unité plus fine (H1 / M15).',
          deepDive: [
            'Les trois états d’un marché : 1) Marché haussier (Uptrend) : suite de sommets ascendants (Higher Highs — HH) et de creux ascendants (Higher Lows — HL). 2) Marché baissier (Downtrend) : suite de sommets descendants (Lower Highs — LH) et de creux descendants (Lower Lows — LL). 3) Marché latéral (Range) : le prix oscille horizontalement entre un plancher (support) et un plafond (résistance) sans direction dominante.',
            'Unités de temps et multi-timeframes : les unités disponibles (1s, 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 1j, 1s, 1M) répondent à des besoins différents. Règle d’or du facteur 4 à 6 : si vous intervenez en 15m, vérifiez d’abord la structure en 1h ou 4h. Acheter un repli (pullback) sur M15 dans le sens d’une tendance H4 augmente nettement la probabilité de succès.',
          ],
          concreteExample: {
            title: 'Approche Top-Down sur EUR/USD',
            scenario: 'Le graphique 1J et 4H d’EUR/USD dessine une suite de HH et HL depuis 3 semaines.',
            calculations: [
              'Tendance H4 : haussière claire (dernier creux majeur à 1.0780, dernier sommet à 1.0920).',
              'Unité M15 : correction baissière temporaire vers 1.0840 (zone de pullback).',
              'Décision disciplinée : chercher un signal acheteur en M15 plutôt que de vendre à contre-tendance.',
            ],
            outcome: 'Aligner M15 sur H4 évite de vendre un simple repli dans un marché acheteur.',
          },
          practicalSituation:
            'Avant chaque prise de position, nommez explicitement la phase du marché : « Tendance haussière / Tendance baissière / Range ». Si vous hésitez, c’est probablement un range ou une phase confuse : abstenez-vous.',
          commonMistakes: [
            'Zoomer excessivement sur le graphique 1 minute en oubliant une résistance majeure sur le graphique Journalier.',
            'Utiliser des stratégies de suivi de tendance en plein marché latéral (range), multipliant les faux signaux.',
          ],
          exercises: [
            {
              id: 'ex-m3-trend',
              title: 'Diagnostic de structure',
              prompt: 'Un actif passe de 100 $ à 112 $, corrige à 105 $, monte à 118 $, puis corrige à 109 $. Quelle est la structure actuelle ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Tendance haussière (sommets et creux ascendants)', isCorrect: true, explanation: '112 → 118 (HH) et 105 → 109 (HL) : tendance haussière intacte.' },
                { id: 'b', label: 'Tendance baissière', isCorrect: false, explanation: 'Les creux et sommets montent.' },
                { id: 'c', label: 'Range parfait', isCorrect: false, explanation: 'Le sommet 118 dépasse nettement 112.' },
              ],
              explanation: 'Tant que le dernier creux ascendant (105/109) n’est pas cassé à la baisse, la tendance reste haussière.',
            },
          ],
          quiz: [
            {
              id: 'q-m3-2',
              question: 'Qu’est-ce qui caractérise un marché latéral (range) ?',
              options: [
                'Des sommets de plus en plus hauts sans repli',
                'Une oscillation horizontale entre une borne haute et une borne basse',
                'L’absence totale de volume',
              ],
              correctIndex: 1,
              explanation: 'En range, ni les acheteurs ni les vendeurs ne parviennent à imposer une cassure durable.',
            },
          ],
          summary: [
            'Haussier = HH + HL ; Baissier = LH + LL ; Latéral = oscillations bornées.',
            'Toujours analyser du timeframe supérieur vers le timeframe d’exécution.',
          ],
          simulatorApplication: {
            symbol: 'EURUSD',
            timeframe: '4h',
            objective: 'Réaliser l’exercice guidé d’identification de tendance sur EUR/USD.',
            checklist: [
              'Passer de 4h à 1h puis 15m sur EUR/USD.',
              'Lancer l’exercice guidé « Identifier la direction de tendance » dans le terminal.',
            ],
            guidedExerciseId: 'ex-trend-eurusd',
          },
        },
      },
    ],
    examTitle: 'Examen du Module 3 — Lecture des Graphiques',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Si une bougie 4h ouvre à 50, monte à 58, descend à 49 et clôture à 51, quelle est la domination visible ?',
        explanation: 'La longue mèche haute (de 51 à 58) montre un fort rejet des prix élevés par les vendeurs.',
        answers: [
          { label: 'Un net rejet vendeur en haut de bougie malgré une clôture légèrement positive', isCorrect: true },
          { label: 'Une clôture au plus haut absolu de la séance', isCorrect: false },
          { label: 'Un marché sans aucune volatilité', isCorrect: false },
        ],
      },
      {
        prompt: 'Pourquoi associer plusieurs unités de temps (multi-timeframes) ?',
        explanation: 'L’unité supérieure donne le contexte structurel et les zones clés ; l’unité inférieure affine le timing d’entrée et réduit la taille du Stop Loss.',
        answers: [
          { label: 'Aligner les entrées court terme avec la tendance et les niveaux majeurs de fond', isCorrect: true },
          { label: 'Multiplier le nombre de trades inutiles', isCorrect: false },
          { label: 'Contourner le spread du courtier', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 4 — ANALYSE TECHNIQUE
  // =========================================================================
  {
    moduleNumber: 4,
    slug: 'module-4-analyse-technique',
    title: 'Analyse technique complète',
    subtitle: 'Supports/résistances, figures chartistes, figures en chandeliers et 13 indicateurs techniques',
    description:
      'Maîtriser les zones de liquidité, toutes les figures chartistes classiques, les configurations de chandeliers japonais et le fonctionnement mathématique, le paramétrage et les limites de chaque indicateur.',
    level: 'intermediaire',
    estimatedMinutes: 180,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'supports-et-resistances',
        title: 'Supports et résistances : identification, zones psychologiques, cassures, faux signaux et retests',
        summary:
          'Tracer des zones pertinentes (pas des lignes rigides), exploiter les seuils psychologiques, reconnaître une fausse cassure (fakeout) et entrer sur retest.',
        estimatedMinutes: 30,
        simulatorExerciseId: 'ex-sr-btc',
        illustration: {
          type: 'support_resistance',
          title: 'Cassure d’une résistance et Retest haussier (polarité)',
          caption: 'Une ancienne résistance franchie avec volume devient souvent un support lors du pullback (inversion de polarité).',
          candles: [
            { label: 'C1', o: 96, h: 100, l: 95, c: 99 },
            { label: 'C2', o: 99, h: 100.2, l: 96, c: 97 },
            { label: 'C3', o: 97, h: 100.1, l: 96.5, c: 99.5 },
            { label: 'Break', o: 99.5, h: 104, l: 99, c: 103.5 },
            { label: 'Retest', o: 103.5, h: 103.8, l: 99.9, c: 101.5 },
            { label: 'Suite', o: 101.5, h: 107, l: 101.2, c: 106.5 },
          ],
          levels: [
            { price: 100, label: 'Résistance → Nouveau Support', color: '#f59e0b', style: 'solid' },
            { price: 95.5, label: 'Support initial', color: '#10b981', style: 'dashed' },
          ],
          annotations: [
            { index: 3, text: 'Cassure', position: 'above' },
            { index: 4, text: 'Retest validé', position: 'below' },
          ],
        },
        content: {
          definition:
            'Un support est une zone de prix où la pression acheteuse a historiquement freiné ou inversé une baisse ; une résistance est une zone où l’offre vendeuse a contenu une hausse. Ce sont des zones d’intérêt, rarement des chiffres au centime près.',
          deepDive: [
            'Identification et tracé : privilégiez les niveaux ayant provoqué plusieurs réactions marquées (2 à 3 rebonds clairs) sur les unités de temps supérieures (H4/1J). Tracez des rectangles englobant les mèches et les clôtures plutôt qu’un trait fin rigide.',
            'Zones psychologiques : les nombres ronds (ex : 1.1000 sur EUR/USD, 50 000 $ ou 100 000 $ sur BTC, 8 000 pts sur CAC 40) concentrent d’importants ordres limites et stops institutionnels.',
            'Cassures (Breakouts), faux signaux (Fakeouts) et Retests : une vraie cassure s’accompagne souvent d’une clôture nette hors de la zone et d’un pic de volume. Un faux signal survient quand le prix perce brièvement la borne pour chasser les stops puis réintègre immédiatement le range. Attendre le retest (pullback sur l’ancienne résistance devenue support) améliore le ratio risque/rendement.',
          ],
          concreteExample: {
            title: 'Inversion de polarité sur BTC/USDT',
            scenario: 'BTC bute 3 fois contre 65 000 $ en 4h avant de clôturer à 66 200 $.',
            calculations: [
              'Entrée agressive à la cassure : 66 200 $, SL sous la zone à 64 200 $ (risque 2 000 $).',
              'Entrée patiente sur retest à 65 150 $, SL sous 64 300 $ (risque réduit à 850 $).',
              'Objectif à 68 550 $ : R/R cassure = 1,17 vs R/R retest = 4,00.',
            ],
            outcome: 'Attendre le retest divise le risque par plus de deux tout en évitant beaucoup de fausses cassures.',
          },
          practicalSituation:
            'Tracez d’abord vos 3 zones horizontales majeures sur le graphique Journalier puis descendez sur H1 pour chercher des réactions.',
          commonMistakes: [
            'Surcharger le graphique de 25 lignes mineures invisibles pour les autres acteurs.',
            'Acheter aveuglément une résistance sans attendre de cassure ni de confirmation.',
          ],
          exercises: [
            {
              id: 'ex-m4-sr',
              title: 'Reconnaissance d’une fausse cassure',
              prompt: 'Une bougie perce une résistance en séance puis clôture largement en dessous avec une longue mèche haute. Que cela signale-t-il ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Une probable fausse cassure / piège haussier (bull trap)', isCorrect: true, explanation: 'La clôture sous la résistance montre l’échec des acheteurs à tenir le niveau.' },
                { id: 'b', label: 'Une cassure confirmée exigeant un achat immédiat', isCorrect: false, explanation: 'Une vraie cassure clôture au-delà du niveau, pas en dessous.' },
              ],
              explanation: 'Toujours attendre la clôture de la bougie pour valider une cassure.',
            },
          ],
          quiz: [
            {
              id: 'q-m4-1',
              question: 'Comment appelle-t-on le phénomène où une résistance cassée agit ensuite comme un support ?',
              options: ['Le curve fitting', 'L’inversion de polarité', 'Le double swap'],
              correctIndex: 1,
              explanation: 'L’inversion de polarité traduit le basculement du consensus d’un niveau clé.',
            },
          ],
          summary: [
            'Pensez en zones de liquidité et surveillez les seuils psychologiques ronds.',
            'Validez les cassures par la clôture et le volume ; exploitez les retests.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '1h',
            objective: 'Tracer un support majeur directement sur le graphique du terminal.',
            checklist: [
              'Activer l’outil Ligne horizontale ou Zone de support dans le terminal.',
              'Exécuter l’exercice guidé « Tracer un support et une résistance majeurs ».',
            ],
            guidedExerciseId: 'ex-sr-btc',
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'figures-chartistes-et-chandeliers',
        title: 'Figures chartistes et configurations de chandeliers japonais',
        summary:
          'Maîtriser les figures de retournement et de continuation (Double sommet/creux, Tête & Épaules, Triangles, Drapeaux, Biseaux, Canaux) ainsi que les chandeliers clés (Doji, Marteau, Englobante, Étoiles, Harami, Pin bar).',
        estimatedMinutes: 45,
        illustration: {
          type: 'candlestick_pattern',
          title: 'Figures de chandeliers clés : Marteau, Englobante haussière et Étoile du matin',
          caption: 'Les configurations de chandeliers signalent une inflexion locale mais doivent toujours être lues sur une zone clé.',
          candles: [
            { label: 'Baisse', o: 110, h: 111, l: 103, c: 104 },
            { label: 'Marteau', o: 103.5, h: 104.2, l: 98, c: 103.8 },
            { label: 'Doji', o: 103.8, h: 105, l: 102.5, c: 103.9 },
            { label: 'Englobante', o: 103.2, h: 109.5, l: 103, c: 109 },
          ],
          levels: [{ price: 98.5, label: 'Support majeur', color: '#10b981', style: 'dashed' }],
        },
        content: {
          definition:
            'Les figures chartistes traduisent sur plusieurs dizaines de bougies la psychologie collective d’accumulation, de distribution ou de pause avant reprise de tendance, tandis que les chandeliers japonais capturent ce basculement sur 1 à 3 bougies.',
          deepDive: [
            'Figures de retournement : Double sommet (M) et Double creux (W) avec validation à la cassure de la ligne de cou ; Tête et épaules (E-T-E) et Tête et épaules inversée (signal puissant de fin de tendance quand la ligne de cou cède) ; Biseau ascendant (souvent baissier) et Biseau descendant (souvent haussier) ; Élargissement (mégaphone : volatilité croissante et perte de contrôle).',
            'Figures de continuation : Triangle ascendant (résistance plate + creux ascendants, biais haussier), Triangle descendant (support plat + sommets descendants, biais baissier), Triangle symétrique (compression avant explosion directionnelle), Drapeau (canal incliné à contre-tendance après mât impulsif), Fanion (petit triangle symétrique rapide après forte impulsion) et Canal parallèle.',
            'Chandeliers japonais essentiels : Doji (indécision, ouverture ≈ clôture), Marteau (petit corps en haut + longue mèche basse sur support = signal haussier), Marteau inversé (mèche haute sur support, demande confirmation), Étoile filante (mèche haute sur résistance = rejet baissier), Englobante haussière / baissière (le second corps avale complètement le précédent), Étoile du matin (3 bougies de retournement haussier en creux) / Étoile du soir (retournement baissier en sommet), Harami (bougie contenue dans le corps précédent) et Pin bar (très longue mèche de rejet ≥ 2/3 de la bougie).',
          ],
          concreteExample: {
            title: 'Objectif théorique d’un Double Creux (W) sur CAC 40',
            scenario: 'Le CAC 40 forme deux creux à 7 800 pts séparés par un sommet intermédiaire (ligne de cou) à 8 000 pts.',
            calculations: [
              'Hauteur de la figure = 8 000 − 7 800 = 200 points.',
              'Signal de validation : clôture franche au-dessus de 8 000 pts.',
              'Objectif théorique projeté : 8 000 + 200 = 8 200 points.',
            ],
            outcome: 'La projection de hauteur offre un objectif rationnel sans deviner au hasard.',
          },
          practicalSituation:
            'Un Marteau isolé en plein milieu d’un range n’a aucune valeur statistique. Un Marteau ou une Englobante haussière sur un support H4 majeur en tendance haussière devient un vrai signal.',
          commonMistakes: [
            'Anticiper un Double sommet avant que la ligne de cou ne soit cassée.',
            'Mémoriser les noms des chandeliers sans analyser leur contexte (tendance et zone de support/résistance).',
          ],
          exercises: [
            {
              id: 'ex-m4-pattern',
              title: 'Interprétation d’un triangle ascendant',
              prompt: 'Les creux remontent constamment contre une résistance horizontale plate à 150 $. Quelle pression traduit cette figure ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Les acheteurs deviennent plus agressifs à chaque repli, préparant une cassure haussière', isCorrect: true, explanation: 'La demande absorbe progressivement l’offre à 150 $.' },
                { id: 'b', label: 'Un désintérêt total du marché', isCorrect: false, explanation: 'Les creux ascendants montrent une accumulation active.' },
              ],
              explanation: 'Attendre néanmoins la clôture au-dessus de 150 $ pour valider la cassure.',
            },
          ],
          quiz: [
            {
              id: 'q-m4-2',
              question: 'Quelle figure à 3 bougies annonce un retournement haussier potentiel après une baisse ?',
              options: ['L’étoile du soir', 'L’étoile du matin', 'Le double sommet'],
              correctIndex: 1,
              explanation: 'L’étoile du matin comprend une grande bougie rouge, une petite bougie d’indécision/doji, puis une grande bougie verte.',
            },
          ],
          summary: [
            'Une figure chartiste n’est validée qu’à la cassure de sa borne ou ligne de cou.',
            'Les chandeliers japonais servent de déclencheurs locaux sur des zones déjà identifiées.',
          ],
          simulatorApplication: {
            symbol: 'CAC40',
            timeframe: '1h',
            objective: 'Repérer une figure chartiste ou un canal à l’aide des outils Canal et Tendance.',
            checklist: [
              'Tracer un canal ou deux lignes de tendance sur CAC 40 ou EUR/USD.',
              'Identifier au moins un Doji, Marteau ou Englobante sur le graphique.',
            ],
          },
        },
      },
      {
        lessonNumber: 3,
        slug: 'indicateurs-techniques-complets',
        title: 'Les 13 indicateurs techniques : fonctionnement, paramètres, interprétation, limites et erreurs',
        summary:
          'Maîtriser RSI, MACD, Moyennes mobiles (EMA/SMA), Bandes de Bollinger, Stochastique, ATR, ADX/DMI, CCI, Ichimoku, Parabolic SAR, VWAP et Fibonacci sans tomber dans le piège des indicateurs redondants.',
        estimatedMinutes: 60,
        illustration: {
          type: 'indicator_overlay',
          title: 'Lecture combinée Moyenne Mobile, Bandes de Bollinger et RSI',
          caption: 'Les indicateurs mathématiques dérivent du prix et du volume : ils confirment un scénario, ils ne prédisent pas l’avenir.',
          candles: [
            { label: '1', o: 100, h: 102, l: 99, c: 101 },
            { label: '2', o: 101, h: 104, l: 100.5, c: 103.5 },
            { label: '3', o: 103.5, h: 107, l: 103, c: 106.5 },
            { label: '4', o: 106.5, h: 108, l: 105, c: 106 },
            { label: '5', o: 106, h: 109, l: 105.5, c: 108.5 },
          ],
          levels: [
            { price: 107.8, label: 'Bande de Bollinger supérieure', color: '#8b5cf6', style: 'dashed' },
            { price: 104.2, label: 'EMA 20 (tendance dynamique)', color: '#3b82f6', style: 'solid' },
            { price: 100.5, label: 'Bande de Bollinger inférieure', color: '#8b5cf6', style: 'dashed' },
          ],
        },
        content: {
          definition:
            'Un indicateur technique est une formule mathématique appliquée aux prix passés (OHLC) et/ou aux volumes afin de quantifier la tendance, le momentum, la volatilité ou les zones d’équilibre.',
          deepDive: [
            'Indicateurs de tendance : 1) SMA (Simple Moving Average, ex: 50, 200) donne un poids égal à chaque bougie. 2) EMA (Exponential Moving Average, ex: 9, 20, 50) réagit plus vite aux prix récents. Limite : retard (lagging) et faux croisements en range. 3) MACD (12, 26, 9) mesure l’écart entre deux EMA et sa ligne de signal ; signale élan et divergences. 4) ADX & DMI (+DI / -DI, période 14) : l’ADX > 25 indique une tendance forte (sans donner son sens), +DI > -DI indique une domination haussière. 5) Ichimoku Kinko Hyo (9, 26, 52) offre d’un coup d’œil tendance, momentum et zones de support/résistance (Nuage/Kumo, Tenkan, Kijun, Chikou) — limite : lisible surtout sur marchés tendanciels. 6) Parabolic SAR (0.02, 0.2) place des points suiveurs utiles pour gérer un stop traînant, catastrophique en range.',
            'Oscillateurs de momentum : 7) RSI (14) oscille de 0 à 100 (>70 surachat, <30 survente). Erreur fatale : vendre dès que RSI > 70 en forte tendance haussière — le RSI peut rester suracheté des semaines ! Privilégiez les divergences RSI/Prix et le niveau médian 50. 8) Stochastique (14, 3) compare la clôture au range récent (>80 / <20) — excellent en range, trompeur en forte tendance. 9) CCI (20) mesure l’écart statistique à la moyenne typique (+/-100) pour repérer excès et départs de cycle.',
            'Volatilité, volume et niveaux : 10) Bandes de Bollinger (20, 2 écarts-types) s’écartent avec la volatilité et se resserrent (« squeeze ») avant des mouvements explosifs. 11) ATR (14) mesure la volatilité moyenne réelle par bougie en unités de prix — indispensable pour calibrer un Stop Loss hors bruit du marché (ex: 1.5 × ATR). 12) VWAP (Volume Weighted Average Price) représente le prix moyen pondéré par le volume utilisé par les algorithmes institutionnels en intraday. 13) Fibonacci (Retracements 38.2 %, 50 %, 61.8 % et Extensions 127.2 %, 161.8 %) repère des zones de repli statistiques sur une impulsion claire.',
          ],
          concreteExample: {
            title: 'Calibrage d’un Stop Loss avec l’ATR sur NVIDIA (NVDA)',
            scenario: 'NVDA cote 140,00 $ et son ATR(14) journalier est de 4,20 $.',
            calculations: [
              'Placer un Stop Loss à 1,00 $ serait illusoire : NVDA bouge en moyenne de 4,20 $/jour.',
              'Avec un tampon de 1,5 × ATR : distance SL = 1,5 × 4,20 = 6,30 $.',
              'Stop Loss structuré sous le niveau d’invalidation : 140,00 − 6,30 = 133,70 $.',
            ],
            outcome: 'L’ATR adapte automatiquement la distance du Stop Loss à la volatilité propre de chaque actif.',
          },
          practicalSituation:
            'N’affichez jamais 4 oscillateurs similaires (RSI + Stochastique + CCI + MACD) simultanément : ils mesurent tous le momentum et créent une illusion de confirmation (« biais de multicolinéarité »). Associez au maximum 1 indicateur de tendance + 1 indicateur de momentum ou volatilité.',
          commonMistakes: [
            'Vendre automatiquement dès que le RSI dépasse 70 en plein rallye haussier.',
            'Surcharger l’écran au point de ne plus voir les chandeliers japonais.',
            'Optimiser les paramètres d’un indicateur sur le passé uniquement pour qu’il colle à un graphique (overfitting).',
          ],
          exercises: [
            {
              id: 'ex-m4-ind',
              title: 'Association cohérente d’indicateurs',
              prompt: 'Quel indicateur sert avant tout à mesurer la volatilité moyenne par bougie pour dimensionner un Stop Loss, sans donner de direction haussière ou baissière ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'L’ATR (Average True Range)', isCorrect: true, explanation: 'L’ATR quantifie l’amplitude moyenne vraie sans biais directionnel.' },
                { id: 'b', label: 'Le MACD', isCorrect: false, explanation: 'Le MACD est un indicateur directionnel de tendance/momentum.' },
                { id: 'c', label: 'Le Parabolic SAR', isCorrect: false, explanation: 'Le SAR indique une direction et un seuil suiveur.' },
              ],
              explanation: 'L’ATR est l’outil de référence des traders quantitatifs pour normaliser la volatilité et le sizing.',
            },
          ],
          quiz: [
            {
              id: 'q-m4-3',
              question: 'Que signale un resserrement extrême des Bandes de Bollinger (Squeeze) ?',
              options: [
                'Une phase de très faible volatilité précédant souvent une expansion marquée',
                'La fermeture définitive du marché',
                'Une divergence garantie du VWAP',
              ],
              correctIndex: 0,
              explanation: 'La volatilité alterne cycliquement entre contraction (squeeze) et expansion.',
            },
          ],
          summary: [
            'Chaque indicateur appartient à une famille : Tendance, Momentum, Volatilité ou Volume.',
            'Limitez-vous à 2 ou 3 indicateurs complémentaires maximum et respectez toujours la lecture du prix brut.',
          ],
          simulatorApplication: {
            symbol: 'NVDA',
            timeframe: '1h',
            objective: 'Activer et paramétrer RSI, EMA, Bollinger et ATR sur le graphique du terminal.',
            checklist: [
              'Ouvrir le menu Indicateurs dans le terminal.',
              'Ajouter EMA(20), Bandes de Bollinger(20, 2), RSI(14) et ATR(14) puis modifier un paramètre.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 4 — Analyse Technique',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Pourquoi la combinaison RSI > 70 seule est-elle insuffisante pour vendre à découvert ?',
        explanation: 'En tendance haussière forte, le RSI peut rester au-dessus de 70 longtemps pendant que le prix continue de grimper.',
        answers: [
          { label: 'Parce qu’en tendance forte, un marché peut rester « suracheté » durablement', isCorrect: true },
          { label: 'Parce que le RSI ne dépasse jamais 50', isCorrect: false },
          { label: 'Parce que le RSI mesure uniquement le volume', isCorrect: false },
        ],
      },
      {
        prompt: 'Que mesure principalement l’ADX(14) ?',
        explanation: 'L’ADX mesure la force de la tendance (peu importe qu’elle soit haussière ou baissière), pas sa direction.',
        answers: [
          { label: 'L’intensité/force d’une tendance, sans en indiquer le sens', isCorrect: true },
          { label: 'La distance entre le Bid et l’Ask', isCorrect: false },
          { label: 'Le prix moyen pondéré par le volume', isCorrect: false },
        ],
      },
      {
        prompt: 'À quoi correspond le ratio 61,8 % des retracements de Fibonacci ?',
        explanation: 'C’est le nombre d’or inverse, zone clé de repli profond surveillée sur les impulsions tendancielles.',
        answers: [
          { label: 'À une zone majeure de retracement lors d’une correction dans une tendance', isCorrect: true },
          { label: 'Au taux de commission standard des bourses européennes', isCorrect: false },
          { label: 'Au seuil de liquidation automatique', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 5 — ANALYSE FONDAMENTALE
  // =========================================================================
  {
    moduleNumber: 5,
    slug: 'module-5-analyse-fondamentale',
    title: 'Analyse fondamentale et macroéconomie',
    subtitle: 'Inflation, taux directeurs, PIB, emploi, banques centrales, géopolitique et corrélations',
    description:
      'Comprendre les moteurs profonds qui font bouger les devises, indices, obligations et matières premières : banques centrales (Fed, BCE, BoE, BoJ), indicateurs macro et résultats d’entreprises.',
    level: 'intermediaire',
    estimatedMinutes: 90,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'macroeconomie-et-banques-centrales',
        title: 'Inflation, taux d’intérêt, PIB, emploi, dette publique, balance commerciale et banques centrales',
        summary:
          'Décrypter le calendrier économique et anticiper les réactions des marchés face aux politiques monétaires (Fed, BCE, BoE, BoJ) et budgétaires.',
        estimatedMinutes: 35,
        illustration: {
          type: 'macro_cycle',
          title: 'Chaîne de transmission : Inflation → Taux directeurs → Devises & Indices',
          caption: 'Une inflation supérieure aux attentes pousse les banques centrales vers une posture restrictive (Hawkish), soutenant souvent la devise.',
          candles: [
            { label: 'IPC haut', o: 1.09, h: 1.092, l: 1.08, c: 1.082 },
            { label: 'Taux ↑', o: 1.082, h: 1.083, l: 1.074, c: 1.075 },
            { label: 'Stabilisation', o: 1.075, h: 1.079, l: 1.073, c: 1.077 },
          ],
        },
        content: {
          definition:
            'L’analyse fondamentale évalue la valeur intrinsèque et les forces macroéconomiques d’un actif (croissance, inflation, taux d’intérêt, flux commerciaux, résultats financiers, stabilité géopolitique) pour comprendre la direction de fond du capital.',
          deepDive: [
            'Indicateurs macroéconomiques clés : 1) Inflation (IPC/CPI, PCE) : mesure la hausse des prix ; c’est le thermomètre numéro un des banques centrales. 2) Taux d’intérêt directeurs : prix de l’argent. Des taux plus élevés attirent les capitaux vers la devise concernée mais pèsent sur la valorisation des actions de croissance et de l’immobilier. 3) PIB (Produit Intérieur Brut) : mesure la croissance économique trimestrielle. 4) Emploi et Chômage (NFP aux USA, taux de chômage) : un marché du travail tendu alimente les salaires et l’inflation. 5) Dette publique et Balance commerciale (excédent vs déficit) pèsent sur la soutenabilité budgétaire et les flux de change à long terme.',
            'Banques centrales majeures : Réserve fédérale américaine (Fed / FOMC), Banque centrale européenne (BCE), Banque d’Angleterre (BoE) et Banque du Japon (BoJ). Leurs décisions de taux et leurs conférences de presse (ton « hawkish »/restrictif vs « dovish »/accommodant) déclenchent les plus fortes revalorisations de marché.',
            'Politique monétaire vs budgétaire, résultats d’entreprises, géopolitique et corrélations : la politique monétaire relève de la banque centrale (taux, Quantitative Easing/Tightening), la politique budgétaire relève de l’État (impôts, dépenses publiques). Sur actions, les bénéfices par action (EPS) et prévisions guident le cours. En géopolitique, tensions ou guerres stimulent souvent l’Or, le Pétrole et le Dollar/Franc suisse (valeurs refuges). Corrélations classiques : Or et Dollar évoluent souvent en sens inverse ; rendements obligataires US en hausse pèsent souvent sur le Nasdaq.',
          ],
          concreteExample: {
            title: 'Réaction d’EUR/USD face à un CPI américain supérieur au consensus',
            scenario: 'Le consensus attendait une inflation US annuelle à 2,6 % ; le chiffre publié sort à 3,1 %.',
            calculations: [
              'Surprise haussière de +0,5 % sur l’inflation.',
              'Le marché anticipe que la Fed maintiendra des taux élevés plus longtemps.',
              'Les rendements des bons du Trésor US à 10 ans bondissent → afflux vers le USD → EUR/USD chute.',
            ],
            outcome: 'C’est l’écart entre le chiffre publié et la prévision (la surprise) qui fait bouger les prix, pas le chiffre absolu seul.',
          },
          practicalSituation:
            'Avant chaque session, ouvrez l’onglet Calendrier Économique et repérez tous les événements d’impact Élevé (rouge) affectant les actifs que vous tradez.',
          commonMistakes: [
            'Oublier qu’une bonne nouvelle économique peut faire baisser les actions si elle oblige la Fed à relever les taux (« good news is bad news »).',
            'Ignorer le consensus déjà intégré dans les prix (priced-in) avant l’annonce.',
          ],
          exercises: [
            {
              id: 'ex-m5-cb',
              title: 'Impact d’un ton « Hawkish » de la BCE',
              prompt: 'La BCE surprend avec un discours très ferme (« hawkish ») annonçant de probables hausses de taux pour contenir l’inflation en zone euro. Quel effet théorique immédiat attend-on sur l’Euro ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Une appréciation de l’Euro soutenue par des rendements futurs plus élevés', isCorrect: true, explanation: 'Des taux attendus plus hauts rendent la devise plus attractive pour les capitaux internationaux.' },
                { id: 'b', label: 'Une disparition immédiate du spread sur le CAC 40', isCorrect: false, explanation: 'Le spread dépend de la liquidité, et des taux plus hauts pèsent plutôt sur les actions.' },
              ],
              explanation: 'Le différentiel de taux d’intérêt entre zones monétaires est le moteur principal du Forex moyen terme.',
            },
          ],
          quiz: [
            {
              id: 'q-m5-1',
              question: 'Qu’est-ce qui provoque la plus forte réaction du marché lors d’une publication macroéconomique ?',
              options: [
                'Le niveau exact déjà anticipé depuis un mois',
                'L’écart (la surprise) entre le résultat publié et la prévision du consensus',
                'La couleur du drapeau dans le calendrier',
              ],
              correctIndex: 1,
              explanation: 'Les marchés intègrent les anticipations à l’avance ; seule la surprise par rapport au consensus oblige à réévaluer les prix.',
            },
          ],
          summary: [
            'Inflation, emploi et PIB orientent les décisions de la Fed, BCE, BoE et BoJ.',
            'Comparez toujours Résultat publié vs Prévision du consensus.',
            'Surveillez les corrélations (Taux US / Nasdaq, Dollar / Or, Géopolitique / Énergie).',
          ],
          simulatorApplication: {
            symbol: 'EURUSD',
            timeframe: '1h',
            objective: 'Croiser le Calendrier économique réel et les Actualités financières avec le graphique EUR/USD.',
            checklist: [
              'Consulter le Calendrier économique de la semaine en cours et filtrer sur Impact Élevé.',
              'Lire une actualité récente dans la rubrique Banques centrales.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 5 — Analyse Fondamentale',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Qui décide de la politique monétaire (taux directeurs) de la zone euro ?',
        explanation: 'La Banque centrale européenne (BCE) pilote la politique monétaire pour la stabilité des prix en zone euro.',
        answers: [
          { label: 'La Banque centrale européenne (BCE)', isCorrect: true },
          { label: 'La Réserve fédérale américaine (Fed)', isCorrect: false },
          { label: 'Le NASDAQ', isCorrect: false },
        ],
      },
      {
        prompt: 'Que traduit généralement une politique monétaire « Hawkish » (faucon) ?',
        explanation: 'Un biais restrictif privilégiant la lutte contre l’inflation via des taux élevés ou le resserrement des liquidités.',
        answers: [
          { label: 'Une priorité donnée au freinage de l’inflation via des taux plus élevés', isCorrect: true },
          { label: 'Une baisse agressive des taux à 0 % et des injections de liquidités', isCorrect: false },
          { label: 'L’annulation des cotations boursières', isCorrect: false },
        ],
      },
    ],
  },
];
