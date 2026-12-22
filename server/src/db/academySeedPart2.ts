import type { SeedModule } from './academySeedTypes.js';

export const ACADEMY_MODULES_PART2: SeedModule[] = [
  // =========================================================================
  // MODULE 6 — GESTION DU RISQUE
  // =========================================================================
  {
    moduleNumber: 6,
    slug: 'module-6-gestion-du-risque',
    title: 'Gestion du risque & Money Management',
    subtitle: 'Taille de position, Stop Loss, Take Profit, Ratio R/R, Drawdown, Marge, Appel de marge et Liquidation',
    description:
      'Construire une forteresse mathématique autour du capital virtuel : dimensionner chaque trade précisément, limiter le drawdown, comprendre la marge libre et éviter la liquidation.',
    level: 'intermediaire',
    estimatedMinutes: 110,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'taille-de-position-money-management',
        title: 'Money management, taille de position, Stop Loss, Take Profit et Stop suiveur',
        summary:
          'Maîtriser la formule exacte de taille de position, placer des ordres de protection logiques et gérer les risques par trade et par journée.',
        estimatedMinutes: 35,
        simulatorExerciseId: 'ex-pos-size',
        illustration: {
          type: 'risk_reward',
          title: 'Asymétrie mathématique du Stop Loss et du Take Profit',
          caption: 'Avec un Ratio R/R de 1:2.5, un taux de réussite de seulement 35 % reste mathématiquement rentable.',
          candles: [
            { label: 'Entrée', o: 100, h: 101, l: 98.5, c: 100.5 },
            { label: 'Rebond', o: 100.5, h: 103, l: 99.5, c: 102.5 },
            { label: 'Suite', o: 102.5, h: 105.5, l: 102, c: 105 },
          ],
          levels: [
            { price: 105, label: 'Take Profit (+5,00 $ / +2.5R)', color: '#10b981', style: 'solid' },
            { price: 100, label: 'Entrée (Risque = 1R)', color: '#3b82f6', style: 'dashed' },
            { price: 98, label: 'Stop Loss (-2,00 $ / -1R)', color: '#ef4444', style: 'solid' },
          ],
        },
        content: {
          definition:
            'Le Money Management est l’ensemble des règles quantitatives qui déterminent combien de capital engager sur chaque opération afin de survivre aux séries de pertes inévitables et de préserver la capacité de croissance.',
          deepDive: [
            'Règle du risque par transaction et risque journalier : les professionnels limitent généralement leur perte maximale par trade à 0,5 % – 1,5 % du capital total, et s’imposent un coupe-circuit journalier (ex : −3 % max par jour) pour éviter les spirales émotionnelles.',
            'Formule universelle de taille de position : Quantité d’unités = (Capital × % Risque) ÷ |Prix d’entrée − Prix du Stop Loss|. C’est la distance du Stop Loss technique (invalidation de scénario) qui dicte la taille de position — jamais l’inverse !',
            'Stop Loss, Take Profit et Stop suiveur (Trailing Stop) : le Stop Loss ferme la position si le marché invalide votre scénario ; le Take Profit sécurise les gains sur une zone objective ; le Stop suiveur remonte automatiquement votre seuil de protection à mesure que le prix progresse en votre faveur.',
          ],
          concreteExample: {
            title: 'Calcul exact sur Bitcoin avec un compte de 10 000 $',
            scenario: 'Capital = 10 000 $, Risque autorisé = 1 % (100 $), Entrée Long BTC à 50 000 $, Stop Loss technique sous support à 49 000 $.',
            calculations: [
              'Risque maximal en dollars = 10 000 × 1 % = 100 $.',
              'Distance du Stop Loss = 50 000 − 49 000 = 1 000 $ par BTC.',
              'Taille de position exacte = 100 ÷ 1 000 = 0,10 BTC (valeur nominale = 5 000 $).',
              'Si le prix atteint le Take Profit à 52 500 $ (Ratio R/R = 2,5) : gain brut = 0,10 × 2 500 = +250 $ (+2,5 % du compte).',
            ],
            outcome: 'Si le Stop Loss est touché, la perte reste strictement cantonnée à 100 $ (−1 %), laissant 99 % du capital intact.',
          },
          practicalSituation:
            'Utilisez systématiquement le calculateur intégré dans le panneau d’ordres avant de valider : fixez d’abord votre Stop Loss sur le graphique, puis laissez la formule calculer la quantité.',
          commonMistakes: [
            'Déplacer le Stop Loss plus loin lorsqu’il est sur le point d’être touché (« élargir l’espoir »).',
            'Choisir une taille de lot fixe arbitraire indépendamment de la distance du Stop Loss.',
          ],
          exercises: [
            {
              id: 'ex-m6-possize',
              title: 'Dimensionnement exact de position',
              prompt: 'Capital : 20 000 $. Risque par trade : 1 % (200 $). Entrée : 150 $. Stop Loss : 145 $. Combien d’actions devez-vous acheter ?',
              type: 'calculation',
              expectedNumber: 40,
              tolerancePct: 1,
              unit: 'actions',
              explanation: 'Risque = 200 $. Distance SL = 150 − 145 = 5 $. Quantité = 200 ÷ 5 = 40 actions.',
              simulatorExerciseId: 'ex-pos-size',
            },
          ],
          quiz: [
            {
              id: 'q-m6-1',
              question: 'Si vous élargissez votre Stop Loss (de 2 $ à 4 $) tout en voulant conserver le même risque en dollars, que devez-vous faire sur la taille de position ?',
              options: [
                'La doubler',
                'La diviser par deux',
                'Ne rien changer',
              ],
              correctIndex: 1,
              explanation: 'Risque = Taille × Distance. Si la distance double, la taille doit être réduite de moitié.',
            },
          ],
          summary: [
            'Ne risquez jamais plus de 1 % à 2 % de votre capital par position.',
            'Le Stop Loss est placé selon la structure du graphique ; la taille s’ajuste pour maintenir le risque constant.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '15m',
            objective: 'Pratiquer le dimensionnement à 1% et le Ratio R/R ≥ 2 directement sur le terminal.',
            checklist: [
              'Ouvrir les Calculateurs Financiers et tester différentes distances de Stop Loss.',
              'Compléter l’exercice guidé « Calculer la taille de position adaptée au risque 1% ».',
            ],
            guidedExerciseId: 'ex-pos-size',
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'ratio-risque-rendement',
        title: 'Ratio risque/rendement, Drawdown, Marge, Appel de marge, Levier, Diversification et Protection du capital',
        summary:
          'Comprendre l’asymétrie des pertes (drawdown), calculer la marge utilisée et libre, prévenir l’appel de marge et maîtriser l’exposition globale du portefeuille.',
        estimatedMinutes: 35,
        simulatorExerciseId: 'ex-sl-eth',
        illustration: {
          type: 'risk_reward',
          title: 'Asymétrie mathématique du Drawdown',
          caption: 'Perdre 50 % de son capital oblige à réaliser +100 % de performance juste pour revenir à l’équilibre.',
          candles: [
            { label: '100%', o: 100, h: 102, l: 99, c: 100 },
            { label: '-20%', o: 100, h: 100, l: 79, c: 80 },
            { label: '-50%', o: 80, h: 80, l: 49, c: 50 },
            { label: '+100% req', o: 50, h: 100, l: 50, c: 100 },
          ],
        },
        content: {
          definition:
            'Le drawdown mesure la baisse maximale entre un sommet historique du capital (peak) et un creux ultérieur (trough). La gestion de la marge et de l’exposition protège le compte contre la ruine mathématique et la liquidation forcée.',
          deepDive: [
            'Asymétrie du Drawdown : une perte de −10 % nécessite +11,1 % pour récupérer ; −25 % nécessite +33,3 % ; −50 % nécessite +100 % ; −80 % nécessite +400 % ! La priorité absolue d’un trader est donc de couper les séries perdantes avant qu’elles ne creusent le capital.',
            'Marge, Marge libre, Appel de marge et Risque de liquidation : Équité = Solde + P&L flottant. Marge utilisée = Valeur nominale ÷ Levier. Marge libre = Équité − Marge utilisée. Niveau de marge (%) = (Équité ÷ Marge utilisée) × 100. Lorsque le niveau de marge descend sous le seuil critique (ex : 100 % appel de marge, 50 % stop-out/liquidation), les positions sont clôturées d’office au marché pour stopper le découvert.',
            'Diversification et Exposition corrélée : ouvrir simultanément un achat EUR/USD, un achat GBP/USD et une vente USD/CHF à 1 % chacun revient en réalité à prendre 3 % de risque sur un seul pari baissier sur le Dollar américain ! Mesurez toujours l’exposition nette par devise ou thème.',
          ],
          concreteExample: {
            title: 'Calcul d’Appel de marge avec levier excessif',
            scenario: 'Compte de 1 000 $, levier 1:20, achat de 18 000 $ d’ETH (marge utilisée = 900 $, marge libre = 100 $).',
            calculations: [
              'Niveau de marge initial = (1 000 ÷ 900) × 100 = 111,1 %.',
              'Si ETH baisse de seulement −3,05 % : perte flottante = −550 $.',
              'Équité tombe à 450 $ → Niveau de marge = (450 ÷ 900) × 100 = 50 % → Liquidation forcée déclenchée !',
            ],
            outcome: 'Un levier utilisé à outrance tue le compte sur une minuscule fluctuation normale de 3 %.',
          },
          practicalSituation:
            'Maintenez votre niveau de marge bien au-dessus de 500 % et vérifiez la corrélation entre vos positions ouvertes avant d’en ajouter une nouvelle.',
          commonMistakes: [
            'Confondre levier maximum du compte et levier effectif réellement utilisé.',
            'Empiler 4 positions fortement corrélées (ex : BTC, ETH, SOL, Nasdaq) en croyant diversifier.',
          ],
          exercises: [
            {
              id: 'ex-m6-dd',
              title: 'Gain nécessaire pour effacer un drawdown',
              prompt: 'Un compte passe de 10 000 $ à 7 500 $ (drawdown de −25 %). Quel pourcentage de gain sur les 7 500 $ restants faut-il pour retrouver 10 000 $ ?',
              type: 'calculation',
              expectedNumber: 33.33,
              tolerancePct: 2,
              unit: '%',
              explanation: '(10 000 ÷ 7 500 − 1) × 100 = +33,33 %.',
            },
          ],
          quiz: [
            {
              id: 'q-m6-2',
              question: 'Comment se calcule l’Équité (Equity) d’un compte de trading ?',
              options: [
                'Solde initial moins les dépôts',
                'Solde réalisé + Profits et Pertes flottants des positions ouvertes',
                'Marge utilisée multipliée par le levier',
              ],
              correctIndex: 1,
              explanation: 'L’équité reflète la valeur nette temps réel du compte si toutes les positions étaient clôturées à l’instant.',
            },
          ],
          summary: [
            'Protéger le capital contre les gros drawdowns est mathématiquement prioritaire.',
            'La marge libre et la corrélation d’exposition doivent être surveillées en permanence.',
          ],
          simulatorApplication: {
            symbol: 'ETHUSDT',
            timeframe: '15m',
            objective: 'Observer Équité, Marge utilisée, Marge libre et réaliser l’exercice R/R ≥ 2.',
            checklist: [
              'Placer un ordre simulé sur ETH/USDT avec Stop Loss et Take Profit.',
              'Valider l’exercice guidé « Ratio R/R ≥ 2 ».',
            ],
            guidedExerciseId: 'ex-sl-eth',
          },
        },
      },
    ],
    examTitle: 'Examen du Module 6 — Gestion du Risque',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Pourquoi la perte de −50 % d’un compte est-elle si dangereuse ?',
        explanation: 'Il faut doubler le capital restant (+100 %) pour simplement revenir au point de départ.',
        answers: [
          { label: 'Parce qu’il faut réaliser +100 % sur le capital restant pour revenir à l’équilibre', isCorrect: true },
          { label: 'Parce que les gains sont taxés à 90 %', isCorrect: false },
          { label: 'Parce que le Stop Loss devient illégal', isCorrect: false },
        ],
      },
      {
        prompt: 'Avec un Ratio Risque/Rendement de 1:3, quel taux de réussite minimal assure l’équilibre mathématique (hors frais) ?',
        explanation: 'Seuil = 1 ÷ (1 + 3) = 25 %.',
        answers: [
          { label: '25 %', isCorrect: true },
          { label: '50 %', isCorrect: false },
          { label: '75 %', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 7 — STRATÉGIES DE TRADING (ALL 15 STRATEGIES EXPLICITLY COVERED)
  // =========================================================================
  {
    moduleNumber: 7,
    slug: 'module-7-strategies-de-trading',
    title: 'Stratégies de trading professionnelles',
    subtitle: 'Styles (Scalping, Day, Swing, Position) et 11 approches techniques & fondamentales structurées',
    description:
      'Maîtriser les 15 stratégies majeures demandées : principe, conditions de marché, règles d’entrée et de sortie, Stop Loss, Take Profit, gestion du risque, cas favorables/défavorables et mise en pratique.',
    level: 'intermediaire',
    estimatedMinutes: 160,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'styles-scalping-day-swing-position',
        title: 'Les 4 horizons : Scalping, Day trading, Swing trading et Position trading',
        summary:
          'Choisir le style adapté à son emploi du temps, à son tempérament psychologique et au profil de frais de chaque marché.',
        estimatedMinutes: 35,
        illustration: {
          type: 'trend_channel',
          title: 'Comparatif des 4 styles temporels de trading',
          caption: 'Plus l’unité de temps diminue, plus la pression décisionnelle et l’impact du spread/slippage augmentent.',
          candles: [
            { label: 'Scalp 1m', o: 100, h: 100.4, l: 99.8, c: 100.3 },
            { label: 'Day 15m', o: 100.3, h: 101.8, l: 100.1, c: 101.5 },
            { label: 'Swing 4h', o: 101.5, h: 105.0, l: 101.0, c: 104.2 },
            { label: 'Pos 1W', o: 104.2, h: 112.0, l: 103.5, c: 111.0 },
          ],
        },
        content: {
          definition:
            'Chaque style de trading se distingue par la durée de détention des positions, les unités de temps observées, la fréquence d’exécution et l’impact des frais ou du risque nocturne (overnight).',
          deepDive: [
            '1) Scalping : Principe : capturer de minuscules mouvements (quelques secondes à quelques minutes en 1s/1m/5m) sur actifs hyper-liquides. Conditions de marché : forte liquidité, spreads ultra-serrés (sessions Londres/NY, BTC). Entrée/Sortie : déséquilibre carnet, micro-pullbacks EMA9, sortie rapide sur objectif fixe ou perte d’élan. SL/TP : très serrés (R/R 1:1 à 1:1.5). Risque : frais élevés, épuisement mental, tolérance zéro à l’hésitation. Favorable : volatilité propre et carnet dense. Défavorable : marché erratique ou spread large.',
            '2) Day trading : Principe : ouvrir et clôturer toutes ses positions dans la journée (15m/1h) sans risque de gap nocturne. Conditions : séances actives avec catalyseur clair. Entrée/Sortie : cassures d’ouverture, pullbacks sur VWAP/EMA20, clôture avant fin de séance. SL/TP : basés sur l’ATR intraday ou derniers pivots (R/R ≥ 1.8). Favorable : tendance intraday directionnelle. Défavorable : journée fériée plate.',
            '3) Swing trading : Principe : capter des vagues de plusieurs jours à quelques semaines (4h/1J). Conditions : tendances structurées ou rebonds sur supports hebdomadaires. Entrée/Sortie : pullback Fibonacci / S&R, divergence ou cassure journalière. SL/TP : larges hors bruit (1.5–2 ATR), viser 1:2 à 1:4. Risque : frais de swap et gaps week-end (adapter le levier à ≤ 1:5). Favorable : tendances macro propres et peu de temps disponible en journée. Défavorable : marchés en range nerveux sans direction.',
            '4) Position trading : Principe : tenir des positions plusieurs semaines à plusieurs mois (1J/1S/1M) sur thèse macroéconomique + structure hebdomadaire. Entrée/Sortie : cassures multi-mois, retournements de cycle taux/inflation. SL/TP : très larges sous structure majeure avec levier faible (1:1 à 1:2). Favorable : grands cycles économiques. Défavorable : investisseurs impatients.',
          ],
          concreteExample: {
            title: 'Impact des frais entre Scalping et Swing trading',
            scenario: 'Un trader exécute 100 trades/mois en Scalping vs 8 trades/mois en Swing avec 0,05 % de frais aller-retour.',
            calculations: [
              'Scalping : 100 × 0,05 % = 5 % de frais mensuels sur le volume engagé ; un gain moyen de 0,15 % perd un tiers de sa marge.',
              'Swing : 8 × 0,05 % = 0,40 % ; sur un mouvement moyen capté de +4 %, les frais ne pèsent que 10 % du gain brut.',
            ],
            outcome: 'Pour les débutants ou les actifs à fort spread, le Swing trading ou le Day trading structuré offre un avantage statistique bien supérieur au Scalping.',
          },
          practicalSituation:
            'Si vous travaillez ou étudiez la journée, adoptez le Swing trading (analyse le soir sur 4h/1J) plutôt que de forcer du Scalping sur téléphone.',
          commonMistakes: [
            'Entrer en Scalping avec un SL touché puis transformer la position perdante en « Swing trading involontaire ».',
          ],
          exercises: [
            {
              id: 'ex-m7-style',
              title: 'Adéquation style / disponibilité',
              prompt: 'Vous disposez de 45 minutes par soir après votre journée de travail. Quel style de trading est le plus réaliste et sain ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Le Swing trading (analyse 4h / 1J et ordres limites/SL/TP posés à froid)', isCorrect: true, explanation: 'Parfaitement compatible avec une routine du soir sans stress.' },
                { id: 'b', label: 'Le Scalping haute fréquence en 1 seconde', isCorrect: false, explanation: 'Le scalping exige présence continue devant l’écran aux heures les plus liquides.' },
              ],
              explanation: 'Un style adapté à votre vie réduit drastiquement les erreurs psychologiques.',
            },
          ],
          quiz: [
            {
              id: 'q-m7-1',
              question: 'Quel avantage spécifique distingue le Day trading du Swing trading ?',
              options: [
                'L’absence d’exposition aux gaps nocturnes et frais de swap',
                'L’absence totale de risque de perte',
                'Des Stop Loss de 50 %',
              ],
              correctIndex: 0,
              explanation: 'En clôturant avant la fermeture, le day trader évite les annonces nocturnes et les coûts overnight.',
            },
          ],
          summary: [
            'Scalping (sec–min), Day (intraday), Swing (jours–semaines), Position (semaines–mois).',
            'Choisissez votre style selon votre disponibilité réelle et l’impact des frais.',
          ],
          simulatorApplication: {
            symbol: 'SPX500',
            timeframe: '4h',
            objective: 'Comparer le rythme des bougies 1m vs 4h sur le terminal et préparer un plan Swing.',
            checklist: [
              'Afficher un graphique 4h avec EMA 20 et EMA 50.',
              'Identifier les 3 dernières vagues swing mesurables.',
            ],
          },
        },
      },
      {
        lessonNumber: 2,
        slug: 'breakout-trading',
        title: 'Stratégies directionnelles : Trend following, Pullback, Breakout / Cassures, Moyennes mobiles et MACD',
        summary:
          'Maîtriser les stratégies de tendance et d’impulsion (Trend following, Breakout, Pullback, Cassures, Moyennes mobiles, MACD) avec règles exactes d’entrée, sortie, SL, TP et cas défavorables.',
        estimatedMinutes: 50,
        simulatorExerciseId: 'ex-breakout-spx',
        illustration: {
          type: 'support_resistance',
          title: 'Breakout vs Pullback dans une tendance haussière',
          caption: 'Entrée A sur cassure confirmée (Breakout) ; Entrée B sur repli vers l’EMA20 et ancienne résistance (Pullback).',
          candles: [
            { label: 'Cons1', o: 100, h: 102, l: 99, c: 101 },
            { label: 'Cons2', o: 101, h: 102.2, l: 100, c: 101.8 },
            { label: 'Breakout', o: 101.8, h: 105.5, l: 101.5, c: 105 },
            { label: 'Pullback', o: 105, h: 105.2, l: 102.1, c: 103.5 },
            { label: 'Impulsion', o: 103.5, h: 109, l: 103.2, c: 108.5 },
          ],
          levels: [
            { price: 102.2, label: 'Résistance cassée → Zone de Pullback', color: '#3b82f6', style: 'dashed' },
            { price: 99.5, label: 'Stop Loss structurel', color: '#ef4444', style: 'solid' },
          ],
        },
        content: {
          definition:
            'Les stratégies directionnelles exploitent la persistance statistique d’une tendance ou la libération d’énergie après une compression de volatilité.',
          deepDive: [
            '1) Trend following : Principe : suivre la direction dominante tant qu’elle n’est pas invalidée. Marché : actif en tendance claire (ADX > 25, HH/HL). Entrée : cassure de sommet récent ou croisement de moyennes mobiles alignées. Sortie : cassure du dernier HL ou croisement inverse. SL : sous dernier creux majeur (1.5–2 ATR). TP : stop suiveur pour laisser courir. Favorable : tendances macro durables. Défavorable : longs ranges hachés.',
            '2) Breakout trading & Trading sur cassures : Principe : acheter/vendre la sortie d’une consolidation serrée (rectangle, triangle, Bollinger Squeeze). Marché : compression précédant un catalyseur. Entrée : clôture hors zone avec volume > moyenne 20 bougies. Sortie : objectif = hauteur de la figure ou 2R. SL : à l’intérieur de la zone cassée. Favorable : expansion après squeeze. Défavorable : faux breakouts en faible liquidité.',
            '3) Pullback trading : Principe : entrer lors d’un repli sain au sein d’une tendance établie (sur EMA20, Fibonacci 50 %/61,8 % ou support cassé). Entrée : bougie de rejet (Marteau/Englobante) dans la zone de repli. SL : au-delà du niveau de pullback. TP : sommet précédent ou extension 127,2 %/161,8 %. Favorable : tendances régulières. Défavorable : retournement en V brutal.',
            '4) Trading avec Moyennes Mobiles (ex : EMA 20 / EMA 50 ou SMA 50 / SMA 200) : Entrée : croisement haussier (« Golden Cross ») ou rebond sur EMA dynamique quand la pente est marquée. Sortie : croisement inverse (« Death Cross ») ou clôture sous l’EMA de contrôle. Limite : faux signaux répétés dès que les moyennes s’aplatissent en range.',
            '5) Trading avec MACD : Entrée : croisement de la ligne MACD au-dessus de la ligne Signal près ou au-dessus de 0 dans le sens de la tendance, ou divergence haussière/baissière confirmée par le prix. Sortie : épuisement de l’histogramme ou divergence opposée. SL/TP : structurels (R/R ≥ 2). Défavorable : marchés très plats.',
          ],
          concreteExample: {
            title: 'Plan complet de Breakout sur S&P 500 (1h)',
            scenario: 'Le S&P 500 consolide entre 5 950 et 6 000 pts pendant 18 heures (Bollinger Squeeze).',
            calculations: [
              'Clôture 1h franche au-dessus de 6 000 à 6 008 pts avec volume élevé.',
              'Stop Loss sous la médiane du range à 5 975 pts (risque = 33 pts).',
              'Objectif = hauteur du range (50 pts) + marge → 6 074 pts (R/R = 2,0).',
              'Risque compte 10 000 $ à 1 % = 100 $ → taille = 100 ÷ 33 ≈ 3,0 contrats.',
            ],
            outcome: 'Chaque règle (entrée, invalidation, objectif, taille) est chiffrée avant de cliquer.',
          },
          practicalSituation:
            'Testez chacune de ces stratégies dans l’onglet Backtesting sur 6 mois de données réelles avant de les appliquer en direct.',
          commonMistakes: [
            'Entrer sur un Breakout avant la clôture de la bougie de cassure.',
            'Appliquer une stratégie de croisement de moyennes mobiles sur une paire bloquée en range.',
          ],
          exercises: [
            {
              id: 'ex-m7-dir',
              title: 'Filtre d’un faux Breakout',
              prompt: 'Quel élément augmente le plus la fiabilité d’une cassure de résistance ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Une clôture nette au-delà de la résistance accompagnée d’un volume supérieur à la moyenne', isCorrect: true, explanation: 'Volume + clôture prouvent l’engagement réel des acheteurs.' },
                { id: 'b', label: 'Une mèche qui effleure la résistance durant 3 secondes', isCorrect: false, explanation: 'Une simple mèche est souvent une prise de liquidité / fakeout.' },
              ],
              explanation: 'Volume et clôture sont les deux garde-fous essentiels du Breakout trader.',
            },
          ],
          quiz: [
            {
              id: 'q-m7-2',
              question: 'Quel est le principal avantage du Pullback trading par rapport à l’achat immédiat en sommet de breakout ?',
              options: [
                'Obtenir un prix plus favorable et un Stop Loss plus proche, améliorant le Ratio R/R',
                'Garantir que le marché ne baissera jamais',
                'Supprimer les commissions',
              ],
              correctIndex: 0,
              explanation: 'Le pullback réduit la distance d’invalidation (SL) tout en conservant le potentiel vers l’objectif.',
            },
          ],
          summary: [
            'Trend following, Breakout, Pullback, EMA et MACD performent surtout dans des marchés directionnels.',
            'Le Backtester intégré permet de comparer ces logiques objectivement.',
          ],
          simulatorApplication: {
            symbol: 'SPX500',
            timeframe: '1h',
            objective: 'Réaliser l’exercice de Breakout filtré par ATR/Bollinger et tester le backtest.',
            checklist: [
              'Compléter l’exercice guidé « Analyser une cassure avec filtre ATR ».',
              'Lancer un backtest EMA Cross / Bollinger Breakout dans l’espace Backtesting.',
            ],
            guidedExerciseId: 'ex-breakout-spx',
          },
        },
      },
      {
        lessonNumber: 3,
        slug: 'strategies-range-retournement-sr-rsi-actualites',
        title: 'Stratégies de Range, Supports/Résistances, Retournement, RSI et Actualités économiques',
        summary:
          'Exploiter les marchés sans tendance (Range, Supports & Résistances, RSI, Retournement) et encadrer le trading sur actualités macroéconomiques.',
        estimatedMinutes: 45,
        illustration: {
          type: 'support_resistance',
          title: 'Trading de Range avec confirmation RSI',
          caption: 'Achat sur support horizontal quand le RSI rebondit depuis < 30 ; prise de profit avant la résistance opposée.',
          candles: [
            { label: '1', o: 108, h: 109, l: 101, c: 102 },
            { label: '2', o: 102, h: 103, l: 100, c: 102.8 },
            { label: '3', o: 102.8, h: 108, l: 102.5, c: 107.5 },
            { label: '4', o: 107.5, h: 109.5, l: 106, c: 106.5 },
          ],
          levels: [
            { price: 109, label: 'Résistance du Range (Zone Vente/TP)', color: '#ef4444', style: 'solid' },
            { price: 100, label: 'Support du Range (Zone Achat)', color: '#10b981', style: 'solid' },
          ],
        },
        content: {
          definition:
            'Lorsque le marché manque de direction claire ou atteint un excès statistique sur un niveau majeur, les stratégies de retour à la moyenne, de range, de retournement et de réaction aux news prennent le relais.',
          deepDive: [
            '1) Trading de range & 2) Trading sur supports et résistances : Principe : acheter la borne basse (support) et vendre la borne haute (résistance) tant que ADX < 20–25. Entrée : chandelier de rejet sur la borne. Sortie : 80 % du trajet vers la borne opposée. SL : nettement à l’extérieur du range (pour sortir vite si vraie cassure). Défavorable : début de tendance violente.',
            '3) Trading de retournement (Reversal) : Principe : capter l’inversion d’une tendance essoufflée. Entrée : figure Double sommet/creux ou Tête & Épaules + cassure du dernier pivot structurel + divergence RSI/MACD. SL : au-delà du dernier extrême. Risque : attraper un couteau qui tombe si l’on entre avant confirmation structurelle.',
            '4) Trading avec RSI : Principe : exploiter les divergences RSI/Prix ou la sortie des zones < 30 / > 70 en marché latéral (ou rebond sur la zone médiane 45–55 en tendance). Sortie : retour vers 50 ou zone opposée. Défavorable : tendance parabolique où RSI reste bloqué > 75.',
            '5) Trading sur actualités (News trading) : Principe : exploiter la volatilité post-publication (CPI, NFP, Fed/BCE). Règle professionnelle : éviter d’entrer avant le chiffre (loterie + élargissement brutal du spread). Attendre 5 à 15 minutes après la publication que les premiers à-coups se calment, puis trader la cassure ou le pullback dans le sens imposé par la surprise fondamentale. SL : basé sur la nouvelle volatilité ; taille réduite de moitié !',
          ],
          concreteExample: {
            title: 'Divergence baissière RSI sur EUR/USD sous résistance 1.1000',
            scenario: 'Le prix inscrit un nouveau sommet à 1.1010 (au-dessus de 1.0980) mais le RSI(14) dessine un sommet plus bas (64 vs 74).',
            calculations: [
              'Signal d’essoufflement acheteur + rejet sous le seuil psychologique 1.1000.',
              'Entrée Short après clôture d’Englobante baissière à 1.0975.',
              'Stop Loss au-dessus du sommet à 1.1025 (50 pips) ; Take Profit à 1.0875 (100 pips, R/R = 2:1).',
            ],
            outcome: 'Combiner zone S&R + divergence RSI + bougie de confirmation filtre les entrées précipitées.',
          },
          practicalSituation:
            'Classez chaque stratégie dans votre journal : vous découvrirez rapidement si vous excellez en tendance (Pullback/Breakout) ou en retour à la moyenne (Range/S&R).',
          commonMistakes: [
            'Trader les annonces NFP/CPI avec un gros levier et un Stop Loss ultra-serré qui se fait balayer par le bruit initial.',
            'Confondre un simple repli haussier avec un retournement complet sans cassure structurelle.',
          ],
          exercises: [
            {
              id: 'ex-m7-news',
              title: 'Discipline lors d’une annonce majeure',
              prompt: 'Comment un trader discipliné aborde-t-il une annonce de taux de la Fed ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Il réduit son exposition avant l’annonce, attend la stabilisation post-discours et trade la structure claire qui émerge', isCorrect: true, explanation: 'Évite les élargissements de spread et le slippage aléatoire de la première minute.' },
                { id: 'b', label: 'Il ouvre deux gros ordres contraires 5 secondes avant la publication avec levier maximal', isCorrect: false, explanation: 'Les deux stops peuvent être déclenchés par les mèches et les spreads élargis.' },
              ],
              explanation: 'Le trading sur actualités exige de maîtriser le spread, le slippage et l’attente post-choc.',
            },
          ],
          quiz: [
            {
              id: 'q-m7-3',
              question: 'Dans quel environnement de marché le trading de range (achat support / vente résistance) fonctionne-t-il le mieux ?',
              options: [
                'Dans un marché sans tendance claire (ADX faible, bornes horizontales respectées)',
                'Lors d’une panique boursière verticale',
                'Juste après une surprise majeure de banque centrale',
              ],
              correctIndex: 0,
              explanation: 'Le range exige un équilibre entre acheteurs et vendeurs autour de bornes horizontales stables.',
            },
          ],
          summary: [
            'Range, S&R et RSI performent en marché latéral ou en bout de course ; Breakout et Trend following en expansion.',
            'Ne jamais confondre l’outil (RSI/MACD) et la condition de marché.',
          ],
          simulatorApplication: {
            symbol: 'EURUSD',
            timeframe: '15m',
            objective: 'Tester un scénario RSI Reversion dans le Backtester et sur le terminal.',
            checklist: [
              'Analyser un range récent sur EUR/USD ou GBP/USD.',
              'Lancer un backtest « RSI Reversion » sur 90 jours dans l’espace Backtesting.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 7 — Stratégies de Trading',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Pourquoi ne faut-il pas appliquer une stratégie de croisement de moyennes mobiles durant un range étroit ?',
        explanation: 'Les moyennes s’aplatissent et se croisent sans cesse, générant une série de pertes (whipsaws).',
        answers: [
          { label: 'Parce que les croisements multiples en range génèrent de nombreux faux signaux', isCorrect: true },
          { label: 'Parce que les moyennes mobiles disparaissent le week-end', isCorrect: false },
          { label: 'Parce que le Take Profit devient négatif', isCorrect: false },
        ],
      },
      {
        prompt: 'Quel est le principal piège du trading de retournement (Reversal) ?',
        explanation: 'Entrer contre une tendance forte avant qu’un niveau clé ne soit cassé revient à deviner le sommet ou le creux.',
        answers: [
          { label: 'Intervenir trop tôt contre une tendance toujours intacte sans cassure de structure', isCorrect: true },
          { label: 'Avoir un Ratio R/R trop élevé', isCorrect: false },
          { label: 'Utiliser un journal de trading', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 8 — PSYCHOLOGIE DU TRADING
  // =========================================================================
  {
    moduleNumber: 8,
    slug: 'module-8-psychologie-du-trading',
    title: 'Psychologie du trading & Discipline',
    subtitle: 'Émotions, peur, cupidité, FOMO, Revenge trading, surtrading, excès de confiance, routine et journal',
    description:
      'Maîtriser le facteur humain : identifier les biais cognitifs destructeurs, construire une routine pré-marché répétable et transformer ses erreurs en statistiques exploitables grâce au journal de trading.',
    level: 'intermediaire',
    estimatedMinutes: 80,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'biais-emotionnels-routine-et-journal',
        title: 'Discipline, patience, gestion des émotions (Peur, Cupidité, FOMO, Revenge trading) et routine',
        summary:
          'Désamorcer les pièges psychologiques majeurs du trader et instaurer un protocole strict de décision avant, pendant et après chaque transaction.',
        estimatedMinutes: 40,
        illustration: {
          type: 'macro_cycle',
          title: 'Cycle émotionnel vs Courbe d’équité disciplinée',
          caption: 'Le Revenge trading et le FOMO expliquent la majorité des pertes brutales après une série positive ou négative.',
          candles: [
            { label: 'Plan OK', o: 100, h: 103, l: 99, c: 102 },
            { label: 'Euphorie', o: 102, h: 106, l: 101, c: 105 },
            { label: 'Revenge', o: 105, h: 105.5, l: 94, c: 95 },
            { label: 'Routine', o: 95, h: 99, l: 94.5, c: 98.5 },
          ],
        },
        content: {
          definition:
            'La psychologie du trading désigne la capacité à exécuter un plan probabiliste de manière cohérente malgré l’incertitude financière et la pression émotionnelle immédiate.',
          deepDive: [
            'Les 6 ennemis intérieurs du trader : 1) Peur : fait hésiter à entrer sur un signal valide ou couper ses gains trop tôt par crainte de les perdre. 2) Cupidité : pousse à retirer son Take Profit ou à doubler la taille de position sans raison. 3) FOMO (Fear Of Missing Out) : entrer en retard sur une bougie déjà partie de 4 % par peur de rater le train. 4) Revenge trading : vouloir « se refaire » immédiatement après une perte en augmentant le levier et en ignorant les règles. 5) Surtrading (Overtrading) : cliquer par ennui pour ressentir de l’adrénaline. 6) Excès de confiance : après 5 gains d’affilée, se croire infaillible et relâcher la gestion du risque.',
            'Gestion des pertes, respect du plan, journal de trading et routine : une perte respectant le Stop Loss et le plan est un « bon trade perdant » (coût opérationnel normal d’une entreprise de trading). La routine comprend : 1) Bilan physique/mental et lecture du calendrier avant ouverture ; 2) Sélection de 2–3 scénarios précis avec niveaux d’alerte ; 3) Exécution mécanique avec SL/TP pré-calculés ; 4) Consignation dans le Journal de trading (signal, risque, état émotionnel, capture graphique, leçon apprise).',
          ],
          concreteExample: {
            title: 'Spirale du Revenge Trading chiffrée',
            scenario: 'Un trader perd −100 $ (−1 %) sur un trade légitime à 10h00. Frustré, il passe 3 ordres impulsifs sans signal en doublant la taille.',
            calculations: [
              'Trade 1 (plan respecté) : −100 $.',
              'Trade 2 (impulsif ×2) : −200 $.',
              'Trade 3 (revenge ×3 sans SL strict) : −450 $.',
              'Bilan de la matinée : −750 $ (−7,5 %) au lieu de −100 $ (−1 %).',
            ],
            outcome: 'Un coupe-circuit strict après 2 pertes consécutives ou −2 % journaliers aurait préservé 650 $ et la sérénité mentale.',
          },
          practicalSituation:
            'Si vous ressentez le cœur s’accélérer, de la colère après un stop touché ou l’envie urgente d’entrer « maintenant ou jamais », fermez le panneau d’ordres pendant 30 minutes et notez votre état dans le Journal.',
          commonMistakes: [
            'Évaluer la qualité d’une journée uniquement au P&L plutôt qu’au respect des règles du plan.',
            'Ne pas tenir de journal parce que « tout est dans ma tête ».',
          ],
          exercises: [
            {
              id: 'ex-m8-psych',
              title: 'Détection du FOMO',
              prompt: 'Bitcoin vient de prendre +6 % en une seule bougie 15m sans repli et vous entrez BUY au sommet sans Stop Loss calculé « parce que ça va continuer ». Quel biais agit ici ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Le FOMO (peur de manquer le mouvement)', isCorrect: true, explanation: 'Entrer tardivement sous le coup de l’urgence émotionnelle est la définition même du FOMO.' },
                { id: 'b', label: 'Une gestion optimale du pullback', isCorrect: false, explanation: 'Il n’y a justement aucun repli ni invalidation propre.' },
              ],
              explanation: 'Il y aura toujours une autre opportunité structurée sur les marchés.',
            },
          ],
          quiz: [
            {
              id: 'q-m8-1',
              question: 'Qu’est-ce que le « Revenge trading » ?',
              options: [
                'Prendre immédiatement des positions impulsives et souvent plus grosses après une perte pour tenter de la récupérer vite',
                'Automatiser un backtest Walk-Forward',
                'Réduire son levier après un gain',
              ],
              correctIndex: 0,
              explanation: 'Le revenge trading transforme une petite perte contrôlée en perte majeure de compte.',
            },
          ],
          summary: [
            'Discipline, patience et respect du plan priment sur la recherche d’action constante.',
            'Le Journal de trading révèle objectivement quelles émotions ou heures causent vos pertes.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '15m',
            objective: 'Enregistrer une fiche complète dans le Journal de trading après une simulation.',
            checklist: [
              'Compléter une transaction simulée puis ouvrir le Journal de trading.',
              'Renseigner stratégie, raison d’entrée, risque prévu, état émotionnel et capture du graphique.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 8 — Psychologie du Trading',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Comment qualifier un trade perdant dont l’entrée, le Stop Loss à 1% et le plan ont été scrupuleusement respectés ?',
        explanation: 'En probabilités, même une excellente stratégie perd 35 à 55 % du temps ; suivre son plan reste un succès d’exécution.',
        answers: [
          { label: 'Un bon trade sur le plan de l’exécution (coût normal d’une stratégie probabiliste)', isCorrect: true },
          { label: 'La preuve qu’il faut supprimer tous les Stop Loss', isCorrect: false },
          { label: 'Un motif pour tripler le prochain lot', isCorrect: false },
        ],
      },
      {
        prompt: 'Quelle mesure technique protège le mieux contre le Revenge trading ?',
        explanation: 'Une règle de perte maximale journalière imposant une pause automatique coupe l’escalade émotionnelle.',
        answers: [
          { label: 'Un plafond strict de perte journalière déclenchant l’arrêt des trades de la journée', isCorrect: true },
          { label: 'Supprimer le journal de trading', isCorrect: false },
          { label: 'Passer en graphique 1 seconde', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 9 — BACKTESTING ET OPTIMISATION
  // =========================================================================
  {
    moduleNumber: 9,
    slug: 'module-9-backtesting-et-optimisation',
    title: 'Backtesting et optimisation scientifique',
    subtitle: 'Données historiques, frais/slippage, curve fitting, Walk-Forward testing, espérance mathématique et profit factor',
    description:
      'Apprendre à tester rigoureusement une stratégie sur l’historique réel sans biais d’anticipation ni surapprentissage, et interpréter les métriques statistiques clés.',
    level: 'avance',
    estimatedMinutes: 100,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'methodologie-backtesting-et-statistiques',
        title: 'Méthode de backtesting, frais, slippage, surapprentissage (curve fitting), Walk-Forward et métriques',
        summary:
          'Distinguer un backtest robuste d’une illusion statistique grâce au Walk-Forward et au calcul de l’espérance mathématique, du Profit Factor, du Win Rate et du Drawdown.',
        estimatedMinutes: 45,
        illustration: {
          type: 'indicator_overlay',
          title: 'Validation Walk-Forward : In-Sample vs Out-of-Sample',
          caption: 'Une stratégie robuste conserve des performances cohérentes sur des données hors-échantillon jamais vues durant le réglage.',
          candles: [
            { label: 'IS-1', o: 100, h: 104, l: 99, c: 103 },
            { label: 'IS-2', o: 103, h: 108, l: 102, c: 107 },
            { label: 'OOS-1', o: 107, h: 110, l: 105, c: 109 },
            { label: 'OOS-2', o: 109, h: 114, l: 108, c: 113 },
          ],
          levels: [
            { price: 107, label: 'Séparation In-Sample / Out-of-Sample', color: '#f59e0b', style: 'dashed' },
          ],
        },
        content: {
          definition:
            'Le backtesting consiste à simuler les règles objectives d’une stratégie sur des données historiques réelles pour mesurer son comportement statistique avant de risquer le moindre capital.',
          deepDive: [
            'Paramètres, frais, commissions et slippage : un backtest réaliste exécute les signaux à la clôture/ouverture suivante (zéro biais d’anticipation / look-ahead bias, c’est-à-dire sans jamais lire la bougie future!) et déduit systématiquement les commissions et le slippage réalistes.',
            'Optimisation, Surapprentissage (Overfitting / Curve fitting) et Walk-Forward testing : si vous ajustez 8 paramètres pour obtenir une courbe parfaite sur les années 2023–2025, vous modélisez le bruit du passé, pas un vrai avantage durable. Le Walk-Forward testing consiste à calibrer les paramètres sur une fenêtre « In-Sample » (ex : 70 % des bougies) puis à tester à l’aveugle sur la fenêtre « Out-of-Sample » (30 % suivants). Une stratégie est robuste si elle reste profitable sur un large plateau de paramètres.',
            'Métriques statistiques indispensables : 1) Win rate = Trades gagnants ÷ Total trades. 2) Profit Factor = Gains bruts totaux ÷ Pertes brutes totales (> 1,5 est sain ; < 1 est perdant). 3) Espérance mathématique = (WinRate × GainMoyen) − (LossRate × PerteMoyenne) : doit être strictement positive après frais. 4) Maximum Drawdown : pire chute pic-à-creux en %. Rappel fondamental : les performances passées sur historique ne garantissent jamais les rendements futurs.',
          ],
          concreteExample: {
            title: 'Calcul d’Espérance mathématique et de Profit Factor',
            scenario: 'Sur 100 trades backtestés avec frais inclus : 42 gagnants (+280 $ en moyenne) et 58 perdants (−110 $ en moyenne).',
            calculations: [
              'Gains bruts = 42 × 280 = +11 760 $ ; Pertes brutes = 58 × 110 = 6 380 $.',
              'Gain net = +5 380 $.',
              'Profit Factor = 11 760 ÷ 6 380 = 1,84.',
              'Espérance par trade = (0,42 × 280) − (0,58 × 110) = 117,60 − 63,80 = +53,80 $ / trade.',
            ],
            outcome: 'Malgré un Win Rate inférieur à 50 % (42 %), la stratégie possède une espérance positive grâce au ratio gains/pertes.',
          },
          practicalSituation:
            'Avant d’adopter une stratégie dans le terminal, lancez un backtest sur plusieurs actifs et vérifiez toujours les résultats Out-of-Sample dans le module Walk-Forward.',
          commonMistakes: [
            'Optimiser les paramètres jusqu’à obtenir 90 % de réussite sur 15 trades (échantillon minuscule et surajusté).',
            'Oublier les commissions et le slippage dans un backtest haute fréquence.',
            'Utiliser les prix haut/bas intrabarres comme s’ils étaient connus au début de la bougie (biais d’anticipation).',
          ],
          exercises: [
            {
              id: 'ex-m9-pf',
              title: 'Calcul du Profit Factor',
              prompt: 'Une stratégie génère 18 000 $ de gains bruts et 10 000 $ de pertes brutes après frais. Quel est son Profit Factor ?',
              type: 'calculation',
              expectedNumber: 1.8,
              tolerancePct: 2,
              unit: '',
              explanation: 'Profit Factor = Gains bruts (18 000) ÷ Pertes brutes (10 000) = 1,80.',
            },
          ],
          quiz: [
            {
              id: 'q-m9-1',
              question: 'À quoi sert la validation Walk-Forward (In-Sample / Out-of-Sample) ?',
              options: [
                'À détecter le surapprentissage (curve fitting) en testant la stratégie sur des données non utilisées lors du réglage',
                'À multiplier le levier par 100',
                'À supprimer les frais de courtage',
              ],
              correctIndex: 0,
              explanation: 'Si une stratégie s’effondre en Out-of-Sample, elle était probablement surajustée au bruit du passé.',
            },
          ],
          summary: [
            'Un backtest crédible intègre frais, slippage et exécution sans look-ahead bias.',
            'Évaluez espérance mathématique, Profit Factor, Max Drawdown et stabilité Out-of-Sample.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '1h',
            objective: 'Exécuter un backtest complet dans l’outil Backtesting et inspecter le rapport Walk-Forward.',
            checklist: [
              'Choisir BTC/USDT ou EUR/USD, définir frais et slippage, puis lancer le backtest.',
              'Comparer les statistiques In-Sample vs Out-of-Sample et la courbe du capital.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 9 — Backtesting & Optimisation',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Qu’est-ce que le « Curve fitting » (surapprentissage) ?',
        explanation: 'Ajuster tellement de règles/paramètres à l’historique passé que le modèle mémorise le bruit aléatoire au lieu d’un signal généralisable.',
        answers: [
          { label: 'Ajuster excessivement une stratégie aux données passées au point qu’elle échoue sur de nouvelles données', isCorrect: true },
          { label: 'Tracer une ligne de tendance droite sur un graphique', isCorrect: false },
          { label: 'Calculer la marge libre d’un compte', isCorrect: false },
        ],
      },
      {
        prompt: 'Quelle condition rend une stratégie mathématiquement viable à long terme ?',
        explanation: 'Une espérance mathématique positive après déduction de tous les frais et du slippage.',
        answers: [
          { label: 'Une espérance mathématique positive après frais et slippage (Profit Factor > 1)', isCorrect: true },
          { label: 'Un Win rate supérieur à 95 % même si la perte moyenne est 100× le gain', isCorrect: false },
          { label: 'L’absence de Stop Loss', isCorrect: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MODULE 10 — TRADING AVANCÉ
  // =========================================================================
  {
    moduleNumber: 10,
    slug: 'module-10-trading-avance',
    title: 'Trading avancé & Microstructure',
    subtitle: 'Carnet d’ordres, market making, liquidité institutionnelle, algo, HFT, portefeuille et risque de modèle',
    description:
      'Plonger dans l’architecture institutionnelle des marchés : carnet d’ordres limite (LOB), teneurs de marché, algorithmes d’exécution, gestion de portefeuille multi-actifs, corrélations dynamiques et risque de modèle.',
    level: 'avance',
    estimatedMinutes: 110,
    lessons: [
      {
        lessonNumber: 1,
        slug: 'microstructure-carnet-ordres-algo-et-risque-modele',
        title: 'Microstructure, carnet d’ordres, market making, algorithmique, HFT, portefeuille et risque de modèle',
        summary:
          'Comprendre comment s’apparie la liquidité à l’échelle de la milliseconde, comment les institutions fragmentent leurs gros ordres et comment encadrer le risque de modèle.',
        estimatedMinutes: 50,
        illustration: {
          type: 'orderbook',
          title: 'Microstructure du carnet d’ordres limite (Limit Order Book)',
          caption: 'Les ordres limites fournissent de la liquidité (Maker) ; les ordres au marché consomment cette liquidité (Taker).',
          candles: [
            { label: 'Bid3', o: 99.7, h: 99.8, l: 99.6, c: 99.75 },
            { label: 'Bid1', o: 99.9, h: 100.0, l: 99.85, c: 99.95 },
            { label: 'Ask1', o: 100.05, h: 100.15, l: 100.02, c: 100.1 },
            { label: 'Ask3', o: 100.25, h: 100.4, l: 100.2, c: 100.35 },
          ],
          levels: [
            { price: 100.05, label: 'Meilleur Ask (Offre)', color: '#ef4444', style: 'dashed' },
            { price: 99.95, label: 'Meilleur Bid (Demande)', color: '#10b981', style: 'dashed' },
          ],
        },
        content: {
          definition:
            'La microstructure étudie le processus concret de formation des prix au sein du carnet d’ordres, la dynamique des teneurs de marché (market makers), l’exécution algorithmique et l’impact de marché des flux institutionnels.',
          deepDive: [
            'Carnet d’ordres (Limit Order Book) et Market Making : les ordres limites reposent dans le carnet (profondeur de marché / L2) en créant de la liquidité (Maker), tandis que les ordres au marché consomment cette liquidité (Taker). Les teneurs de marché (Market Makers) affichent en continu des prix Bid et Ask pour capter le spread tout en gérant leur risque d’inventaire.',
            'Liquidité institutionnelle et Exécution des ordres : un fonds souhaitant acheter 50 millions $ d’actions ou de BTC ne peut pas envoyer un ordre Market unique sans faire exploser son propre prix d’achat (impact de marché). Il utilise des algorithmes d’exécution (TWAP — réparti dans le temps, VWAP — calé sur le profil de volume, ordres Iceberg cachant la taille réelle) pour fractionner son ordre vers les poches de liquidité.',
            'Trading algorithmique, Automatisation et HFT : le trading algorithmique exécute des règles systématiques reproductibles (statistique, arbitrage, suivi de tendance), éliminant la fatigue et les biais humains. Le Trading Haute Fréquence (HFT) opère en microsecondes (colocation serveur près des moteurs boursiers, market making, arbitrage statistique inter-bourses), un domaine technologique inaccessible aux particuliers qui doivent donc éviter de rivaliser sur la vitesse pure.',
            'Corrélations, Volatilité avancée, Gestion de portefeuille et Risque de modèle : gérer un portefeuille consiste à allouer le capital par budget de risque (Risk Parity / pondération inverse à la volatilité réalisée ou ATR), en mesurant les corrélations glissantes qui ont tendance à converger vers +1 lors des krachs systémiques ! Enfin, le risque de modèle désigne le danger qu’un modèle statistique échoue lors d’un changement de régime macroéconomique (cygne noir, crise de liquidité, rupture de corrélation).',
          ],
          concreteExample: {
            title: 'Allocation ajustée par la volatilité sur un portefeuille de 2 actifs',
            scenario: 'Un gérant souhaite allouer un budget de risque équivalent entre l’Indice S&P 500 (volatilité annualisée 15 %) et Bitcoin (volatilité annualisée 60 %).',
            calculations: [
              'Ratio de volatilité : BTC est 4× plus volatil que le S&P 500 (60 % ÷ 15 %).',
              'Allocation équipondérée en risque : 80 % du capital nominal sur S&P 500 et 20 % sur Bitcoin.',
              'Contribution au risque : 80 % × 15 % = 12 % ; 20 % × 60 % = 12 % → risque équilibré.',
            ],
            outcome: 'Sans ajustement par la volatilité, un portefeuille 50/50 verrait 80 % de ses fluctuations dictées par le seul actif le plus volatil.',
          },
          practicalSituation:
            'Utilisez les ordres Limit et Stop-Limit pour maîtriser votre prix d’exécution plutôt que des ordres Market systématiques, et diversifiez vos stratégies entre des moteurs décorrélés.',
          commonMistakes: [
            'Croire qu’un algorithme automatisé est « autonome sans surveillance » : tout modèle comporte un risque de dérive et de changement de régime.',
            'Compter sur la diversification en supposant que les corrélations restent constantes pendant un krach.',
          ],
          exercises: [
            {
              id: 'ex-m10-algo',
              title: 'Exécution institutionnelle',
              prompt: 'Pourquoi un fonds utilise-t-il un algorithme TWAP ou VWAP plutôt qu’un unique ordre au marché massif ?',
              type: 'scenario_choice',
              options: [
                { id: 'a', label: 'Pour fragmenter l’ordre dans le temps/volume et minimiser l’impact de marché et le slippage', isCorrect: true, explanation: 'Un ordre massif au marché viderait instantanément le carnet d’ordres et dégraderait le prix moyen.' },
                { id: 'b', label: 'Pour éviter de payer la taxe sur les cryptomonnaies', isCorrect: false, explanation: 'TWAP/VWAP sont des algorithmes d’exécution visant à optimiser le prix moyen.' },
              ],
              explanation: 'Réduire l’impact de marché et l’empreinte visible dans le carnet est central dans la gestion institutionnelle.',
            },
          ],
          quiz: [
            {
              id: 'q-m10-1',
              question: 'Qu’est-ce que le « Risque de modèle » dans le trading quantitatif ou algorithmique ?',
              options: [
                'Le risque que les hypothèses mathématiques du modèle cessent de refléter le régime réel du marché (krach, rupture de corrélation)',
                'La panne d’écran du moniteur',
                'Le délai de transfert bancaire SEPA',
              ],
              correctIndex: 0,
              explanation: 'Tout modèle repose sur des hypothèses statistiques qui peuvent être brutalement invalidées lors d’un changement de régime.',
            },
          ],
          summary: [
            'Le carnet d’ordres oppose Makers (ordres limites fournissant la liquidité) et Takers (ordres au marché).',
            'L’allocation par risque/volatilité, la surveillance des corrélations et le contrôle du risque de modèle caractérisent l’approche professionnelle.',
          ],
          simulatorApplication: {
            symbol: 'BTCUSDT',
            timeframe: '1s',
            objective: 'Observer le flux temps réel 1 seconde, les ordres Limit/Stop-Limit et comparer Backtest vs Replay.',
            checklist: [
              'Passer sur BTC/USDT en unité 1s pour observer la microstructure des ticks.',
              'Tester un ordre Limit et un ordre Stop-Limit avec confirmation sur le terminal.',
            ],
          },
        },
      },
    ],
    examTitle: 'Examen du Module 10 — Trading Avancé & Microstructure',
    examPassScore: 70,
    examQuestions: [
      {
        prompt: 'Quel type d’ordre apporte de la liquidité au carnet d’ordres (Maker) ?',
        explanation: 'Un ordre Limit posé dans le carnet sans exécution immédiate ajoute de la profondeur disponible pour les autres acteurs.',
        answers: [
          { label: 'L’ordre à cours limité (Limit Order) inscrit dans le carnet', isCorrect: true },
          { label: 'L’ordre au marché (Market Order) immédiat', isCorrect: false },
          { label: 'L’appel de marge forcé', isCorrect: false },
        ],
      },
      {
        prompt: 'Que devient généralement la corrélation entre de nombreux actifs risqués lors d’une crise aiguë de liquidité ?',
        explanation: 'En panique systémique, les gérants vendent tout simultanément pour lever du cash : les corrélations convergent vers +1.',
        answers: [
          { label: 'Les corrélations ont tendance à augmenter fortement vers +1', isCorrect: true },
          { label: 'Elles tombent toutes exactement à 0', isCorrect: false },
          { label: 'Elles deviennent toujours −1', isCorrect: false },
        ],
      },
    ],
  },
];
