import type { SeedModule } from '../academySeedTypes.js';

export const MODULE_1: SeedModule = {
  moduleNumber: 1,
  slug: 'module-1-introduction-au-trading',
  title: 'Introduction au trading',
  subtitle: 'Comprendre la mécanique des marchés financiers, de la formation des prix jusqu’au vocabulaire professionnel',
  description:
    'Formation fondatrice pour débutant absolu : histoire et rôle économique des bourses, loi de l’offre et de la demande, fonctionnement d’une transaction, carnet d’ordres, spread, types de traders, comparaison avec l’investissement long terme, risques réels et lexique complet.',
  level: 'debutant',
  estimatedMinutes: 210,
  meta: {
    trackLevel: 'debutant_absolu',
    trackLevelLabel: 'Niveau 1 — Débutant absolu',
    introduction: [
      'Entrer dans le monde du trading sans comprendre d’abord comment naît un prix financier revient à apprendre à conduire sur autoroute sans savoir à quoi servent les freins ni le volant. Cette première formation pose les fondations intellectuelles et techniques indispensables avant d’ouvrir le moindre graphique ou de placer le moindre ordre virtuel.',
      'Nous partons véritablement de zéro, avec un langage clair et progressif. Chaque terme technique — liquidité, spread, slippage, contrepartie, carnet d’ordres, volatilité — est introduit uniquement après que son mécanisme concret a été compris par des exemples simples et vérifiés.',
      'À l’issue de ce module, vous saurez exactement ce qui se passe entre le moment où un particulier clique sur « Acheter » et celui où son ordre rencontre un vendeur sur un marché réglementé ou gré à gré.',
    ],
    objectives: [
      'Expliquer avec précision ce qu’est le trading et en quoi il diffère de l’investissement patrimonial et du pari.',
      'Retracer l’évolution historique des marchés financiers et expliquer leur rôle économique réel.',
      'Décrire comment la confrontation de l’offre et de la demande forme un prix en continu.',
      'Lire les cotations Bid/Ask, calculer le coût réel du spread et anticiper le slippage.',
      'Identifier les principaux intervenants des marchés et leurs horizons respectifs.',
      'Maîtriser le vocabulaire fondamental sans confusion ni approximation.',
    ],
    prerequisites: [
      'Aucun prérequis en finance ni en mathématiques avancées (maîtrise des quatre opérations de base et des pourcentages).',
      'Curiosité rigoureuse et acceptation de l’incertitude inhérente aux marchés financiers.',
    ],
    chapters: [
      {
        number: 1,
        title: 'Nature, histoire et rôle économique du trading',
        description: 'Définir le trading, comprendre pourquoi les bourses existent et situer le trading face à l’investissement.',
        lessonSlugs: ['trading-vs-investissement-et-histoire', 'offre-demande-formation-des-prix'],
      },
      {
        number: 2,
        title: 'Acteurs, carnet d’ordres et coûts de transaction',
        description: 'Découvrir qui déplace les marchés, comment un ordre est exécuté et quels coûts réels s’appliquent.',
        lessonSlugs: ['acteurs-du-marche-liquidite-volatilite-slippage', 'bid-ask-spread-et-execution-des-ordres'],
      },
      {
        number: 3,
        title: 'Profils de traders, risques réels et vocabulaire fondamental',
        description: 'Différencier les styles, évaluer les risques sans illusion et maîtriser le lexique de base.',
        lessonSlugs: ['types-de-traders-risques-et-opportunites', 'vocabulaire-fondamental-du-trading'],
      },
    ],
    generalSummary: [
      'Un marché financier n’est ni un casino ni une machine à gains faciles : c’est un mécanisme d’allocation du capital et de transfert du risque.',
      'Tout prix résulte d’un équilibre instantané entre acheteurs (demande) et vendeurs (offre) ; chaque transaction a une contrepartie.',
      'Le coût de transaction (spread, commission, slippage) pèse immédiatement sur la performance : la maîtrise des frais est un pilier du trading sérieux.',
      'Les particuliers représentent une infime fraction du volume global et doivent s’aligner sur les flux institutionnels plutôt que lutter contre eux.',
    ],
    caseStudies: [
      {
        title: 'Anatomie d’une ouverture boursière agitée sur une action technologique',
        context: 'À 15h30 (heure de Paris), le NYSE ouvre après une annonce de résultats trimestriels supérieurs aux attentes.',
        data: [
          'Clôture de la veille : 180,00 $ (exemple fictif).',
          'Carnet d’ordres à l’ouverture : meilleur Bid 184,20 $, meilleur Ask 184,80 $.',
          'Spread à 15h30m05s : 0,60 $ (contre 0,04 $ en milieu de séance).',
          'Un particulier envoie un ordre d’achat au marché pour 50 actions.',
        ],
        analysis:
          'L’ordre au marché consomme la liquidité disponible à l’Ask. En raison du déséquilibre d’ouverture et du faible carnet instantané, les 50 actions sont exécutées en moyenne à 185,05 $, soit 0,25 $ au-dessus du meilleur Ask affiché (slippage).',
        takeaway:
          'Sur les ouvertures volatiles ou les annonces majeures, préférer un ordre à cours limité (Limit) ou attendre la normalisation du spread.',
      },
    ],
    resources: [
      { title: 'Guide pédagogique des marchés financiers', type: 'institution', author: 'Autorité des Marchés Financiers (AMF)', description: 'Référence réglementaire francophone sur le fonctionnement des ordres, frais et risques du trading particulier.' },
      { title: 'Market Microstructure Basics', type: 'documentation', author: 'CFA Institute', description: 'Présentation académique de la formation des prix, de la liquidité et des coûts de transaction.' },
      { title: 'Terminal Meridian en direct', type: 'outil', description: 'Observez les cotations Bid/Ask et l’écart de spread réel sur cryptomonnaies, Forex et actions.' },
    ],
  },
  lessons: [
    {
      lessonNumber: 1,
      chapterNumber: 1,
      chapterTitle: 'Nature, histoire et rôle économique du trading',
      difficultyLevel: 'debutant_absolu',
      slug: 'trading-vs-investissement-et-histoire',
      title: 'Définition du trading, histoire des marchés et différence avec l’investissement',
      summary:
        'Comprendre l’origine historique des places financières, définir rigoureusement le trading et distinguer l’horizon spéculatif de l’investissement patrimonial.',
      estimatedMinutes: 35,
      illustration: {
        type: 'flow_diagram',
        title: 'Du commerce physique aux bourses électroniques modernes',
        caption: 'Chaque évolution historique visait un même objectif : réduire les frictions d’échange, standardiser les contrats et accélérer la découverte des prix.',
        candles: [],
        steps: [
          { label: 'XVIe s. · Anvers', sublabel: 'Bourses de marchandises', value: 'Contrats à terme agricoles', tone: 'neutral' },
          { label: '1602 · Amsterdam', sublabel: 'VOC', value: '1re action négociable', tone: 'accent' },
          { label: '1792 · New York', sublabel: 'Buttonwood Agreement', value: 'Naissance du NYSE', tone: 'accent' },
          { label: '1971 · NASDAQ', sublabel: 'Cotation sur écran', value: 'Marché électronique', tone: 'bull' },
          { label: 'Aujourd’hui', sublabel: 'Matching engines', value: 'Exécution en microsecondes', tone: 'bull' },
        ],
      },
      content: {
        chapterNumber: 1,
        chapterTitle: 'Nature, histoire et rôle économique du trading',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Définir avec exactitude le trading actif et ses trois composantes (horizon, risque, contrepartie).',
          'Expliquer la mission économique des bourses depuis Amsterdam (1602) jusqu’aux carnets électroniques.',
          'Comparer point par point le trading, l’investissement long terme et le jeu de hasard.',
        ],
        prerequisites: ['Aucun prérequis technique.'],
        introduction: [
          'Beaucoup de nouveaux venus découvrent le trading à travers des réseaux sociaux qui promettent des gains rapides sans effort. La réalité des marchés financiers est tout autre : il s’agit d’une discipline exigeante qui repose sur la compréhension économique, les probabilités, la gestion du risque et le contrôle émotionnel.',
          'Avant d’étudier des courbes ou des indicateurs, il est essentiel de comprendre ce qu’est fondamentalement un marché financier, pourquoi les États et les entreprises en ont besoin depuis plus de quatre siècles, et où se situe exactement la place du trader par rapport à l’investisseur.',
        ],
        definition:
          'Le trading est l’activité qui consiste à acheter et à vendre des instruments financiers (actions, devises, indices, matières premières, obligations, cryptomonnaies ou contrats dérivés) dans le but de profiter des variations de leur prix sur des horizons généralement courts à moyens, tout en encadrant strictement le risque de perte.',
        fundamentalExplanation: {
          whatIsIt: 'Une opération d’échange négociée entre deux parties (un acheteur et un vendeur) sur un actif financier dont le prix fluctue librement en fonction des anticipations économiques.',
          whyItExists: 'Les entreprises ont besoin de lever des capitaux pour innover, les agriculteurs et industriels doivent se protéger contre la hausse des coûts, et les épargnants souhaitent faire fructifier leur patrimoine.',
          howItWorks: 'Un intermédiaire agréé (le courtier ou broker) transmet votre instruction vers une place d’échange (bourse réglementée) ou un teneur de marché qui apparie votre ordre avec un ordre opposé.',
          whenItApplies: 'Le trading s’applique dès qu’il existe un prix de marché liquide, des horaires de cotation définis (ou 24h/24 pour les cryptomonnaies) et la possibilité d’entrer et sortir à moindre coût.',
          marketRole: 'En achetant et vendant activement, les traders apportent de la liquidité (ils permettent à d’autres d’entrer/sortir facilement) et accélèrent la « découverte du prix » en intégrant les nouvelles informations.',
        },
        deepDive: [
          'Une brève histoire éclairante : dès l’Antiquité, les marchands échangeaient des promesses de livraison de blé ou d’huile d’olive. En 1602, la Compagnie néerlandaise des Indes orientales (VOC) émet à Amsterdam les premières actions librement échangeables par le public afin de financer des expéditions maritimes risquées. En 1792, 24 courtiers signent sous un platane à Wall Street l’accord de Buttonwood, acte fondateur du New York Stock Exchange (NYSE). En 1971, le NASDAQ inaugure la cotation électronique. Depuis les années 2000, la majorité des échanges passent par des moteurs d’appariement informatiques capables de traiter des millions d’ordres par seconde.',
          'Trading vs Investissement : l’investisseur s’appuie sur la croissance fondamentale d’une entreprise ou d’une économie sur 5, 10 ou 30 ans. Il achète souvent des actifs générateurs de flux (actions à dividendes, obligations à coupons, ETF diversifiés) et traverse les baisses temporaires sans vendre. Le trader, lui, se concentre sur la dynamique des prix sur un horizon allant de quelques secondes à quelques semaines. Il peut également vendre à découvert (parier sur la baisse) et coupe systématiquement une position si le scénario prévu est invalidé.',
          'Trading vs Jeu de hasard : à la roulette, l’espérance mathématique est strictement négative et fixe pour le joueur. Sur les marchés financiers, l’incertitude demeure totale sur chaque transaction prise isolément, mais un trader discipliné peut sélectionner des situations où le gain potentiel dépasse largement le risque assumé, et maîtriser ses sorties.',
        ],
        detailedMechanism: [
          { step: 1, title: 'Décision et mandat', explanation: 'Vous analysez un actif et définissez le sens (achat/vente), la quantité et le prix maximal de perte accepté.', actors: 'Trader / Investisseur', consequence: 'Émission d’une intention d’ordre structurée.' },
          { step: 2, title: 'Routage par le courtier', explanation: 'Le courtier vérifie vos fonds ou votre marge disponible, puis transmet l’ordre vers le lieu d’exécution.', actors: 'Broker / Chambre de compensation', consequence: 'L’ordre atteint le marché en quelques millisecondes.' },
          { step: 3, title: 'Appariement (Matching)', explanation: 'Le moteur de marché cherche une contrepartie disposée à accepter votre prix (ou mieux).', actors: 'Bourse (Euronext, NYSE, Binance) / Market Maker', consequence: 'Création officielle de la transaction et mise à jour du dernier prix coté.' },
          { step: 4, title: 'Règlement-livraison', explanation: 'Les espèces et les titres changent officiellement de propriétaire (instantané en crypto spot, J+1 ou J+2 sur actions).', actors: 'Dépositaire central / Clearing house', consequence: 'Votre position apparaît en portefeuille et évolue avec le marché.' },
        ],
        tables: [
          {
            title: 'Comparaison structurée : Trading actif vs Investissement long terme',
            headers: ['Critère', 'Trading actif', 'Investissement long terme'],
            rows: [
              ['Horizon de détention', 'Secondes, heures, jours ou quelques semaines', 'Années voire décennies'],
              ['Source principale de rendement', 'Variations de prix à court/moyen terme', 'Croissance bénéficiaire, dividendes, intérêts composés'],
              ['Direction exploitée', 'Hausse (Long) et baisse (Short)', 'Principalement hausse (Long)'],
              ['Outil d’analyse dominant', 'Technique, Price Action, flux, catalyseurs courts', 'Fondamental, bilan, valorisation, macroéconomie'],
              ['Gestion des pertes', 'Stop Loss systématique et taille précise', 'Diversification large et rééquilibrage périodique'],
              ['Sensibilité aux frais', 'Très élevée (rotation fréquente)', 'Faible à modérée (peu d’opérations)'],
            ],
          },
        ],
        concreteExample: {
          title: 'Comparaison chiffrée entre investisseur et trader sur une même action (exemple fictif)',
          isFictional: true,
          scenario: 'L’action fictive Helios Energy cote 100 €. Elle connaît un repli temporaire à 90 € avant de remonter à 125 € deux ans plus tard.',
          calculations: [
            'Investisseur : achète 10 actions à 100 € (= 1 000 €), conserve pendant 2 ans sans vendre lors du creux à 90 €. Encaisse 6 € de dividendes/action (+60 €). Valeur finale = 1 250 € + 60 € = 1 310 € (+31 % brut).',
            'Trader swing : achète à 92 € sur signal de rebond avec un Stop Loss à 88 € (risque 4 €/action) et un objectif à 104 €. Clôture à 104 € deux semaines plus tard (+12 €/action, soit 3 fois le risque engagé).',
          ],
          outcome: 'Aucune approche n’est universellement supérieure : elles répondent à des objectifs, des disponibilités temporelles et des tolérances au risque différents.',
        },
        examples: [
          {
            title: 'Le rôle de la contrepartie dans une transaction',
            isFictional: true,
            context: 'Un débutant achète 1 Bitcoin fictivement coté 60 000 $. Il se demande « à qui j’achète ce Bitcoin ? ».',
            steps: [
              'Au même instant, un autre acteur (mineur vendant sa production, trader prenant son bénéfice, ou market maker couvrant son risque) place un ordre de vente à 60 000 $.',
              'Le moteur de la plateforme apparie les deux ordres. La plateforme ne crée pas le gain : elle perçoit simplement une commission d’intermédiation.',
            ],
            conclusion: 'Lorsque vous gagnez sur un produit dérivé à somme nulle (Futures/CFD), un autre intervenant perd l’équivalent plus les frais.',
          },
        ],
        stepByStepDemo: [
          { step: 1, title: 'Identifier son propre profil de disponibilité', detail: 'Combien d’heures par semaine pouvez-vous consacrer à l’analyse sans perturber votre vie professionnelle ?', decision: 'Moins de 2h/semaine → privilégier investissement / ETF ou swing lent.' },
          { step: 2, title: 'Choisir le véhicule adapté', detail: 'Un investisseur cherche un compte-titres/PEA/ETF peu chargé en frais ; un trader exige une exécution rapide et des spreads bas.', decision: 'Ne jamais utiliser un outil dérivé à fort levier pour un placement de 10 ans.' },
          { step: 3, title: 'Mesurer la réalité des frais avant d’agir', detail: 'Calculer le spread et la commission aller-retour en pourcentage de l’objectif visé.', decision: 'Si les frais dépassent 15 % de votre gain moyen espéré, la fréquence est trop élevée.' },
        ],
        formulas: [
          {
            title: 'Rendement net d’une opération aller-retour',
            expression: 'R_net (%) = [((P_sortie − P_entrée) × Q − Frais_totaux) / Capital_engagé] × 100',
            variables: [
              { symbol: 'P_sortie', meaning: 'Prix effectif de clôture (Bid pour un achat)', unit: 'devise' },
              { symbol: 'P_entrée', meaning: 'Prix effectif d’ouverture (Ask pour un achat)', unit: 'devise' },
              { symbol: 'Q', meaning: 'Quantité d’unités achetées', unit: 'unités' },
              { symbol: 'Frais_totaux', meaning: 'Commissions entrée + sortie + financement éventuel', unit: 'devise' },
              { symbol: 'Capital_engagé', meaning: 'Montant notionnel ou marge affectée à l’opération', unit: 'devise' },
            ],
            workedExample: [
              'Achat fictif de 10 actions à 240,06 $ (Ask), revente à 243,00 $ (Bid).',
              'Gain brut sur prix = (243,00 − 240,06) × 10 = +29,40 $.',
              'Commissions aller-retour = 1,20 $ + 1,20 $ = 2,40 $.',
              'Gain net = 29,40 − 2,40 = +27,00 $. Capital engagé = 2 400,60 $.',
              'R_net = (27,00 / 2 400,60) × 100 ≈ +1,12 %.',
            ],
            interpretation: 'Même sur une hausse boursière de 1,25 % du cours moyen, le coût du spread et des commissions absorbe environ 10 % du mouvement.',
            pitfalls: ['Oublier de compter les frais de sortie ou le swap de nuit (financement overnight).', 'Confondre rendement sur marge (avec levier) et rendement sur capital total du compte.'],
          },
        ],
        commonMistakes: [
          'Transformer un trade court terme perdant en « investissement long terme » pour éviter d’acter une perte.',
          'Confondre l’activité frénétique (beaucoup de trades) avec la compétence ou la rentabilité.',
          'Croire que l’on trade « contre le marché » alors que le marché n’est que l’agrégation d’autres humains et algorithmes.',
        ],
        commonMistakesDetailed: [
          {
            mistake: 'Transformer un trade perdant en investissement',
            why: 'Aversion psychologique à matérialiser une perte réelle.',
            consequence: 'Un capital prévu pour un swing de 3 jours reste bloqué des mois ou s’effondre de −50 %.',
            solution: 'Définir avant l’entrée s’il s’agit d’un investissement ou d’un trade, et respecter strictement le Stop Loss dans le second cas.',
          },
          {
            mistake: 'Sous-estimer le poids des frais',
            why: 'Un spread de 0,1 % semble minuscule à l’unité.',
            consequence: 'Répété sur 500 trades par an, 0,1 % représente 50 % de friction cumulée sur le volume échangé.',
            solution: 'Toujours raisonner en coût annuel cumulé et réduire la fréquence des opérations à faible espérance.',
          },
        ],
        practicalSituation:
          'Avant d’ouvrir une position, répondez par écrit à trois questions : « Suis-je en mode investisseur ou trader ? », « Quel est le coût total aller-retour ? » et « Qu’est-ce qui prouve que mon scénario est faux ? ».',
        practicalApplications: [
          'Identifier sur le Terminal Meridian l’écart Bid/Ask et les frais appliqués sur un actif crypto et sur une action.',
          'Classer vos propres objectifs financiers entre épargne de précaution, investissement long terme et capital d’apprentissage en trading.',
        ],
        caseStudy: {
          title: 'Choix de stratégie pour un salarié disposant de 45 minutes par jour',
          isFictional: true,
          context: 'Aminata, ingénieure à Dakar, souhaite apprendre le trading avec un capital d’épargne disponible de 5 000 € (exemple fictif). Elle travaille de 8h à 18h.',
          data: [
            'Temps disponible : 45 minutes le soir.',
            'Objectif : apprendre sans stress et préserver son capital.',
            'Expérience : aucune opération passée sur les marchés.',
          ],
          question: 'Quel type d’approche est le plus cohérent pour son profil ?',
          options: [
            'Le scalping sur le Forex en 1 minute avec levier 50.',
            'L’apprentissage sur compte de simulation puis le swing trading ou l’investissement progressif.',
            'L’all-in sur une cryptomonnaie volatile avant une annonce de taux.',
          ],
          expectedReasoning: [
            'Le scalping exige une présence continue devant les écrans et une rapidité d’exécution incompatible avec son emploi du temps.',
            'Le levier 50 expose un débutant à la perte quasi totale du capital en quelques minutes.',
            'Le simulateur combiné à une approche swing (unités H4/Journalier) ou à l’investissement long terme respecte son rythme et protège son capital.',
          ],
        },
        summary: [
          'Les marchés financiers financent l’économie, transfèrent le risque et forment les prix par confrontation de l’offre et de la demande.',
          'Le trading vise des variations à court/moyen terme avec risque borné ; l’investissement vise la création de valeur sur le long terme.',
          'Toute transaction comporte une contrepartie et un coût immédiat (spread + commissions).',
          'Le trading comporte un risque réel de perte en capital et exige méthode, discipline et formation préalable.',
        ],
        comprehensionQuestions: [
          {
            id: 'cq-m1-1',
            question: 'Pourquoi dit-on que la création de la première action à Amsterdam en 1602 a transformé l’économie mondiale ?',
            modelAnswer: 'Elle a permis de mutualiser les capitaux de nombreux épargnants tout en offrant la liquidité de revente sur un marché secondaire, rendant possible le financement de projets trop risqués ou coûteux pour un seul acteur.',
          },
          {
            id: 'cq-m1-2',
            question: 'Quelle erreur psychologique transforme fréquemment une petite perte de trading en lourde perte patrimoniale ?',
            modelAnswer: 'Le refus d’accepter une invalidation en décidant subitement de « garder pour le long terme » une position initialement ouverte pour un scénario court terme.',
          },
        ],
        exercises: [
          {
            id: 'ex-m1-spread',
            title: 'Calcul du coût initial du spread sur EUR/USD',
            prompt: 'EUR/USD cote Bid 1.0848 / Ask 1.0850 (exemple fictif). Vous achetez 10 000 unités (0,10 lot). Quelle est votre perte latente immédiate en USD au moment exact de l’exécution (hors commission) ?',
            type: 'calculation',
            expectedNumber: 2,
            tolerancePct: 5,
            unit: 'USD',
            explanation: 'Spread = 1.0850 − 1.0848 = 0.0002 (2 pips). Sur 10 000 unités : 10 000 × 0.0002 = 2,00 USD.',
          },
          {
            id: 'ex-m1-net-gain',
            title: 'Rendement net après frais',
            prompt: 'Vous achetez 5 actions à 200,00 $ et les revendez à 210,00 $. Les commissions totales aller-retour s’élèvent à 4,00 $. Quel est votre gain net en dollars ?',
            type: 'calculation',
            expectedNumber: 46,
            tolerancePct: 2,
            unit: 'USD',
            explanation: 'Gain brut = (210 − 200) × 5 = 50 $. Gain net = 50 − 4 = 46 $.',
          },
        ],
        quiz: [
          {
            id: 'q-m1-1',
            question: 'À quel prix est exécuté un ordre d’achat au marché (BUY Market) ?',
            options: ['Au prix Bid', 'Au prix Ask', 'À la moyenne exacte entre Bid et Ask', 'Au cours de clôture de la veille'],
            correctIndex: 1,
            explanation: 'Un achat immédiat consomme les ordres vendeurs présents au prix Ask, toujours supérieur ou égal au Bid.',
          },
          {
            id: 'q-m1-2',
            question: 'Quelle affirmation distingue le mieux le trading de l’investissement long terme ?',
            options: [
              'Le trading garantit des gains mensuels fixes.',
              'L’investissement utilise systématiquement un fort levier.',
              'Le trading exploite des mouvements courts/moyens avec gestion active des sorties, tandis que l’investissement cible la création de valeur pluriannuelle.',
              'Le trading ne comporte aucun coût de transaction.',
            ],
            correctIndex: 2,
            explanation: 'La différence réside dans l’horizon de temps, la source de performance et le protocole de gestion du risque.',
          },
          {
            id: 'q-m1-3',
            question: 'Quelle fonction économique première remplit une bourse réglementée ?',
            options: [
              'Garantir un prix minimum aux acheteurs particuliers.',
              'Assurer la confrontation transparente de l’offre et de la demande, la liquidité et la découverte du prix.',
              'Supprimer toute volatilité des actifs.',
            ],
            correctIndex: 1,
            explanation: 'Une bourse organise la rencontre des capitaux et la transparence des prix sans jamais garantir de rendement.',
          },
        ],
        simulatorApplication: {
          symbol: 'BTCUSDT',
          timeframe: '5m',
          objective: 'Observer en temps réel le prix Bid, le prix Ask et le spread sur un marché actif.',
          checklist: [
            'Ouvrir le terminal Meridian sur BTCUSDT en unité 5 minutes.',
            'Repérer l’écart exact entre le prix Bid et le prix Ask dans le panneau d’ordre.',
            'Simuler un achat minimal pour constater l’impact immédiat du spread sur le PnL latent.',
          ],
          targetRoute: '/terminal?symbol=BTCUSDT&tf=5m',
          buttonLabel: 'Observer Bid / Ask sur le Terminal',
        },
        sources: [
          'AMF (Autorité des Marchés Financiers) — Guide sur le trading et les risques financiers.',
          'CFA Institute — Reading: Market Organization and Structure.',
        ],
      },
    },
    {
      lessonNumber: 2,
      chapterNumber: 1,
      chapterTitle: 'Nature, histoire et rôle économique du trading',
      difficultyLevel: 'debutant_absolu',
      slug: 'offre-demande-formation-des-prix',
      title: 'Offre et demande, acheteurs, vendeurs et formation des prix',
      summary:
        'Comprendre pourquoi un prix monte ou baisse à chaque seconde : mécanisme d’équilibre, ordres agressifs vs passifs, déséquilibres et découverte du prix.',
      estimatedMinutes: 30,
      illustration: {
        type: 'orderbook',
        title: 'Confrontation de l’offre (vendeurs) et de la demande (acheteurs)',
        caption: 'Le prix ne monte pas parce qu’il y a « plus d’acheteurs que de vendeurs » en nombre de têtes, mais parce que les acheteurs acceptent de payer plus cher.',
        candles: [],
        bids: [
          { price: '100,00 $', size: 120 },
          { price: '99,95 $', size: 240 },
          { price: '99,90 $', size: 380 },
          { price: '99,85 $', size: 510 },
        ],
        asks: [
          { price: '100,05 $', size: 90 },
          { price: '100,10 $', size: 140 },
          { price: '100,15 $', size: 280 },
          { price: '100,20 $', size: 420 },
        ],
      },
      content: {
        chapterNumber: 1,
        chapterTitle: 'Nature, histoire et rôle économique du trading',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Expliquer la loi de l’offre et de la demande appliquée à un marché financier continu.',
          'Corriger le mythe « plus d’acheteurs que de vendeurs » en distinguant volume et agressivité.',
          'Relier les déséquilibres du carnet aux impulsions et aux consolidations sur les graphiques.',
        ],
        prerequisites: ['Leçon 1 : Définition du trading et rôle économique des marchés.'],
        introduction: [
          'Voici sans doute la phrase la plus répétée — et la plus inexacte — chez les débutants : « Le prix monte parce qu’il y a plus d’acheteurs que de vendeurs ». Or, dans toute transaction réalisée, chaque unité achetée a été vendue par quelqu’un d’autre !',
          'Pour comprendre réellement pourquoi un graphique s’envole ou s’effondre, il faut distinguer deux types de participants : ceux qui patientent avec un prix imposé (ordres passifs) et ceux qui veulent être servis immédiatement (ordres agressifs).',
        ],
        definition:
          'La formation des prix (price discovery) est le processus dynamique par lequel un marché ajuste son prix d’équilibre afin d’attirer suffisamment de vendeurs face à la demande, ou d’acheteurs face à l’offre.',
        fundamentalExplanation: {
          whatIsIt: 'Un mécanisme d’enchère permanente à double sens (continuous double auction).',
          whyItExists: 'Tant qu’il existe un déséquilibre entre l’urgence d’acheter et celle de vendre, le prix doit bouger pour trouver un niveau où les deux camps s’équilibrent.',
          howItWorks: 'Si les acheteurs agressifs épuisent tous les titres disponibles à 100,05 $, le meilleur prix vendeur devient 100,10 $. Le dernier prix exécuté monte alors mécaniquement.',
          whenItApplies: 'À chaque milliseconde durant les heures de cotation, des micro-ticks aux grandes tendances macroéconomiques.',
          marketRole: 'Éviter les pénuries ou surplus durables et refléter instantanément les nouvelles informations connues.',
        },
        deepDive: [
          'Ordres passifs (Limit) vs ordres agressifs (Market) : les ordres à cours limité remplissent le carnet et fournissent la liquidité ; ils forment des « murs » ou zones de freinage. Les ordres au marché consomment cette liquidité ; ce sont eux qui poussent réellement le prix d’un niveau au suivant.',
          'Pourquoi un actif peut monter avec un faible volume : si presque personne ne veut vendre entre 100 $ et 105 $, un seul acheteur modeste peut faire grimper le prix de 5 %. Inversement, à un niveau où les institutionnels vendent massivement, un volume gigantesque peut laisser le prix immobile : on parle d’absorption.',
          'Les zones d’équilibre et de déséquilibre : lorsqu’acheteurs et vendeurs sont d’accord sur la valeur d’un actif, le prix évolue latéralement (range/consolidation). Lorsqu’une nouvelle information modifie cette valeur perçue, le prix quitte brutalement sa zone d’équilibre jusqu’à trouver une nouvelle acceptation.',
        ],
        tables: [
          {
            title: 'Effet du comportement des ordres sur le prix',
            headers: ['Situation observée', 'Offre (Vendeurs)', 'Demande (Acheteurs)', 'Conséquence probable sur le prix'],
            rows: [
              ['Forte annonce positive', 'Se retirent vers des prix plus hauts', 'Frappent l’Ask immédiatement', 'Hausse rapide (impulsion / gap)'],
              ['Prises de bénéfices massives', 'Frappent le Bid sans attendre', 'Se placent plus bas', 'Baisse rapide'],
              ['Équilibre parfait', 'Abondante juste au-dessus', 'Abondante juste en dessous', 'Consolidation / range étroit'],
              ['Absorption institutionnelle', 'Ordres limites renouvelés (iceberg)', 'Agressent mais ne percent pas', 'Essoufflement puis retournement potentiel'],
            ],
          },
        ],
        concreteExample: {
          title: 'Consommation progressive des niveaux vendeurs (exemple fictif)',
          isFictional: true,
          scenario: 'Un carnet vendeur propose 90 titres à 100,05 $, 140 titres à 100,10 $ et 280 titres à 100,15 $. Un fonds achète 200 titres au marché.',
          calculations: [
            '90 titres exécutés à 100,05 $ (= 9 004,50 $).',
            'Il reste 110 titres à acheter, exécutés à 100,10 $ (= 11 011,00 $).',
            'Coût total = 20 015,50 $. Prix moyen pondéré = 20 015,50 ÷ 200 = 100,0775 $.',
            'Le niveau de 100,05 $ est désormais vide : le nouveau meilleur Ask est 100,10 $.',
          ],
          outcome: 'L’achat agressif a consommé de la liquidité et a directement déplacé le prix vers le haut.',
        },
        commonMistakes: [
          'Dire qu’un titre « doit baisser parce qu’il a beaucoup monté » : un prix monte tant que la demande reste supérieure à l’offre disponible.',
          'Ignorer la liquidité disponible lorsqu’on envoie un ordre de grande taille au marché.',
        ],
        practicalSituation:
          'Regardez chaque bougie comme la trace visible d’un combat entre acheteurs et vendeurs : une longue mèche basse traduit un rejet violent des prix bas par la demande.',
        exercises: [
          {
            id: 'ex-m1-vwap-fill',
            title: 'Prix moyen d’exécution multi-niveaux',
            prompt: 'Vous achetez 100 actions au marché. Le carnet affiche 40 actions disponibles à 50,00 $ et 100 actions à 50,50 $. Quel est votre prix moyen d’achat ?',
            type: 'calculation',
            expectedNumber: 50.3,
            tolerancePct: 0.5,
            unit: 'USD',
            explanation: 'Coût = (40 × 50,00) + (60 × 50,50) = 2 000 + 3 030 = 5 030 $. Prix moyen = 5 030 ÷ 100 = 50,30 $.',
          },
        ],
        quiz: [
          {
            id: 'q-m1-od-1',
            question: 'Qu’est-ce qui provoque directement la hausse du prix d’une action cotée ?',
            options: [
              'Le fait que le nombre de personnes acheteuses soit supérieur au nombre de personnes vendeuses.',
              'La consommation des ordres vendeurs à un niveau donné par des achats agressifs ou le retrait des vendeurs vers des prix supérieurs.',
              'Une décision quotidienne prise par le courtier.',
            ],
            correctIndex: 1,
            explanation: 'Le volume acheté est toujours égal au volume vendu ; c’est le déséquilibre d’agressivité et de liquidité qui fait bouger le prix.',
          },
          {
            id: 'q-m1-od-2',
            question: 'Quel type d’ordre apporte de la liquidité au carnet d’ordres ?',
            options: ['Un ordre au marché (Market)', 'Un ordre à cours limité passif (Limit)', 'Un ordre Stop déclenché'],
            correctIndex: 1,
            explanation: 'Les ordres Limit placés à l’avance dans le carnet attendent une contrepartie et constituent la profondeur du marché.',
          },
        ],
        summary: [
          'Dans chaque transaction exécutée, il y a exactement autant d’unités achetées que vendues.',
          'Les ordres agressifs (Market) déplacent le prix ; les ordres passifs (Limit) fournissent la liquidité.',
          'Les consolidations reflètent l’équilibre ; les impulsions reflètent le déséquilibre entre offre et demande.',
        ],
        simulatorApplication: {
          symbol: 'ETHUSDT',
          timeframe: '1m',
          objective: 'Observer en temps réel les impulsions rapides et les micro-paliers d’équilibre sur Ethereum.',
          checklist: [
            'Ouvrir ETHUSDT en 1m sur le Terminal Meridian.',
            'Repérer une bougie de forte impulsion et observer la variation de volume associée.',
          ],
          targetRoute: '/terminal?symbol=ETHUSDT&tf=1m',
          buttonLabel: 'Observer la formation des prix',
        },
        sources: ['Larry Harris — Trading and Exchanges: Market Microstructure for Practitioners (Oxford University Press).'],
      },
    },
    {
      lessonNumber: 3,
      chapterNumber: 2,
      chapterTitle: 'Acteurs, carnet d’ordres et coûts de transaction',
      difficultyLevel: 'debutant_absolu',
      slug: 'acteurs-du-marche-liquidite-volatilite-slippage',
      title: 'Acteurs des marchés, liquidité, volatilité, slippage et horaires',
      summary:
        'Identifier les grands intervenants (banques centrales, fonds, market makers, entreprises, particuliers), comprendre la liquidité et anticiper le slippage.',
      estimatedMinutes: 35,
      illustration: {
        type: 'trend_channel',
        title: 'Impact de la liquidité et de la volatilité selon les sessions Forex',
        caption: 'Le chevauchement Londres / New York (13h00–17h00 UTC) concentre la plus forte profondeur et la majorité des mouvements directionnels majeurs.',
        candles: [
          { label: 'Sydney', o: 1.0808, h: 1.0815, l: 1.0802, c: 1.0811 },
          { label: 'Tokyo', o: 1.0811, h: 1.0821, l: 1.0807, c: 1.0816 },
          { label: 'Londres', o: 1.0816, h: 1.0852, l: 1.0812, c: 1.0844 },
          { label: 'Lon/NY', o: 1.0844, h: 1.0894, l: 1.0830, c: 1.0882 },
          { label: 'NY soir', o: 1.0882, h: 1.0886, l: 1.0869, c: 1.0874 },
        ],
        levels: [
          { price: 1.082, label: 'Session asiatique (range calme)', color: '#64748b', style: 'dashed' },
          { price: 1.0885, label: 'Pic Londres / New York', color: '#3b82f6', style: 'solid' },
        ],
      },
      content: {
        chapterNumber: 2,
        chapterTitle: 'Acteurs, carnet d’ordres et coûts de transaction',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Distinguer les 6 grandes familles d’intervenants financiers et leur motif d’intervention.',
          'Définir liquidité, volatilité et slippage et expliquer leur lien de causalité.',
          'Connaître les horaires clés (Crypto, Forex, Europe, USA, BRVM).',
        ],
        prerequisites: ['Leçons 1 et 2 du Module 1.'],
        introduction: [
          'Lorsque vous cliquez sur acheter ou vendre, vous ne tradez pas dans le vide. Face à vous se trouvent parfois une banque centrale qui défend sa monnaie, un fonds de pension qui rééquilibre ses milliards ou une entreprise industrielle qui couvre sa facture énergétique.',
          'Comprendre les objectifs de ces acteurs évite une illusion dangereuse : croire que le marché « cherche votre Stop Loss personnel ». En réalité, le marché se déplace vers les zones où se concentre la liquidité institutionnelle.',
        ],
        definition:
          'La liquidité mesure la facilité d’acheter ou de vendre un volume important rapidement sans faire dévier fortement le prix. La volatilité mesure l’amplitude et la vitesse des variations de prix. Le slippage (glissement) est l’écart entre le prix demandé et le prix réellement exécuté.',
        deepDive: [
          'Les 6 grands acteurs : 1) Banques centrales (Fed, BCE, BCEAO, BoJ) qui pilotent les taux directeurs et la masse monétaire. 2) Banques commerciales et d’investissement qui assurent les flux interbancaires et la tenue de marché. 3) Fonds d’investissement, fonds de pension et hedge funds qui gèrent l’épargne collective et exécutent des stratégies quantitatives ou macro. 4) Entreprises (hedgers) qui achètent ou vendent des devises et matières premières pour sécuriser leurs marges commerciales. 5) Courtiers (brokers) et chambres de compensation. 6) Traders particuliers, agiles mais représentant une part très modeste du volume global.',
          'Lien entre liquidité et slippage : lors d’une annonce majeure (inflation CPI, rapport emploi NFP, décision de taux) ou d’un gap de week-end, les teneurs de marché retirent temporairement leurs ordres limites pour se protéger. Le carnet devient « creux » : un ordre au marché ou un Stop Loss déclenché peut alors glisser de plusieurs dizaines de pips ou de points.',
          'Horaires mondiaux : les cryptomonnaies cotent 24h/24 et 7j/7. Le Forex fonctionne du dimanche 22h00 UTC au vendredi 22h00 UTC (enchaînement Sydney, Tokyo, Londres, New York). Les actions européennes (Euronext) ouvrent de 09h00 à 17h30 CET, les actions américaines (NYSE/NASDAQ) de 09h30 à 16h00 EST (15h30–22h00 CET), et la BRVM (Abidjan / UEMOA) fonctionne selon des séances régulières en heure GMT.',
        ],
        tables: [
          {
            title: 'Cartographie des acteurs financiers',
            headers: ['Acteur', 'Objectif principal', 'Impact sur le prix', 'Horizon typique'],
            rows: [
              ['Banques centrales', 'Stabilité des prix / emploi / taux de change', 'Structurant (tendances de fond)', 'Mois à années'],
              ['Market makers', 'Fournir liquidité et capter le spread', 'Fluidité continue, stabilisation', 'Millisecondes à minutes'],
              ['Fonds & Hedge funds', 'Performance ajustée au risque', 'Directionnel et volumineux', 'Heures à trimestres'],
              ['Entreprises (Hedgers)', 'Couvrir le risque de change ou matière première', 'Pression régulière peu sensible au chartisme', 'Mois à années'],
              ['Particuliers', 'Spéculation / diversification personnelle', 'Négligeable sur grands marchés', 'Minutes à semaines'],
            ],
          },
        ],
        concreteExample: {
          title: 'Slippage lors d’un rapport d’emploi NFP (exemple fictif)',
          isFictional: true,
          scenario: 'Un trader est acheteur sur EUR/USD à 1.0870 avec un Stop Loss à 1.0850. Le rapport NFP américain surprend très fortement.',
          calculations: [
            'Prix avant l’annonce (14h29m59s) : 1.0862.',
            'Disparition momentanée des acheteurs entre 1.0862 et 1.0825.',
            'Déclenchement du Stop Loss à 1.0850 → exécution au premier prix disponible : 1.0825.',
            'Slippage subi : 25 pips supplémentaires (0.0025), soit 25 $ de perte imprévue par micro-lot de 10 000 unités.',
          ],
          outcome: 'Un Stop Loss classique est une instruction de sortie au marché : il protège en conditions normales mais ne garantit jamais le prix d’exécution face à un gap.',
        },
        commonMistakes: [
          'Laisser des positions intraday ouvertes sans marge de sécurité juste avant une annonce macroéconomique majeure.',
          'Confondre faible prix unitaire et forte liquidité.',
        ],
        practicalSituation:
          'Consultez systématiquement l’horloge serveur et le calendrier économique de Meridian avant de trader un indice, une paire Forex ou un actif sensible aux taux.',
        exercises: [
          {
            id: 'ex-m1-slippage',
            title: 'Coût d’un glissement (slippage)',
            prompt: 'Sur une position de 20 000 unités EUR/USD (exemple fictif), votre Stop Loss était placé à 1.0850 mais s’exécute à 1.0835. Quel est le coût supplémentaire du slippage en USD ?',
            type: 'calculation',
            expectedNumber: 30,
            tolerancePct: 2,
            unit: 'USD',
            explanation: 'Écart = 1.0850 − 1.0835 = 0.0015 (15 pips). 20 000 × 0.0015 = 30 USD.',
          },
        ],
        quiz: [
          {
            id: 'q-m1-act-1',
            question: 'Pourquoi le slippage augmente-t-il brutalement lors d’une annonce économique majeure ?',
            options: [
              'Parce que les banques centrales interdisent les ordres au marché.',
              'Parce que les teneurs de marché élargissent leurs spreads et retirent temporairement la liquidité du carnet.',
              'Parce que la volatilité tombe à zéro.',
            ],
            correctIndex: 1,
            explanation: 'Face à une incertitude soudaine, les fournisseurs de liquidité se protègent en réduisant la profondeur, provoquant des sauts de prix.',
          },
        ],
        summary: [
          'Les banques centrales, fonds institutionnels et teneurs de marché génèrent l’essentiel du volume mondial.',
          'La liquidité détermine le coût et la qualité d’exécution ; sa chute provoque élargissement du spread et slippage.',
          'Connaître les horaires de sessions et le calendrier économique évite de trader dans des conditions dégradées.',
        ],
        simulatorApplication: {
          symbol: 'EURUSD',
          timeframe: '15m',
          objective: 'Repérer les plages horaires d’accélération sur EUR/USD et consulter les annonces du jour.',
          checklist: ['Ouvrir le Calendrier Économique Meridian.', 'Identifier la prochaine publication à fort impact sur USD ou EUR.'],
          targetRoute: '/calendar',
          buttonLabel: 'Consulter le Calendrier Économique',
        },
        sources: ['BIS (Bank for International Settlements) — Triennial Central Bank Survey of FX Markets.'],
      },
    },
    {
      lessonNumber: 4,
      chapterNumber: 2,
      chapterTitle: 'Acteurs, carnet d’ordres et coûts de transaction',
      difficultyLevel: 'debutant_absolu',
      slug: 'bid-ask-spread-et-execution-des-ordres',
      title: 'Carnet d’ordres, Bid/Ask, spread et principaux types d’ordres',
      summary:
        'Comprendre en profondeur la mécanique des ordres Market, Limit, Stop, Stop-Limit et Trailing Stop afin de ne plus jamais cliquer à l’aveugle.',
      estimatedMinutes: 35,
      illustration: {
        type: 'flow_diagram',
        title: 'Arbre de décision pour choisir le bon type d’ordre',
        caption: 'Chaque type d’ordre réalise un arbitrage différent entre certitude d’exécution et certitude de prix.',
        candles: [],
        steps: [
          { label: 'Priorité : vitesse', sublabel: 'Ordre Market', value: 'Exécution sûre · prix variable', tone: 'warn' },
          { label: 'Priorité : prix exact', sublabel: 'Ordre Limit', value: 'Prix garanti · exécution incertaine', tone: 'bull' },
          { label: 'Cassure / protection', sublabel: 'Ordre Stop', value: 'Déclenché au seuil · devient Market', tone: 'bear' },
          { label: 'Protection stricte', sublabel: 'Stop-Limit', value: 'Déclenché + prix plafonné', tone: 'accent' },
        ],
      },
      content: {
        chapterNumber: 2,
        chapterTitle: 'Acteurs, carnet d’ordres et coûts de transaction',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Distinguer rigoureusement Market, Limit, Stop, Stop-Limit et Trailing Stop.',
          'Calculer un spread en pips, en points et en points de base (bps).',
          'Éviter l’erreur classique d’utiliser un Limit pour protéger une perte.',
        ],
        prerequisites: ['Leçon 2 : Offre, demande et carnet d’ordres.'],
        introduction: [
          'Choisir le mauvais type d’ordre peut transformer une excellente analyse en perte frustrante. Beaucoup de débutants ignorent la différence entre un ordre Limit et un ordre Stop : cette confusion explique de nombreuses exécutions inattendues.',
          'En finance professionnelle, un ordre exprime toujours un compromis entre deux objectifs : être exécuté vite (certitude d’exécution) ou être exécuté à un prix précis (certitude de prix).',
        ],
        definition:
          'Un ordre de bourse est une instruction formelle transmise à un courtier précisant l’instrument, le sens (achat/vente), la quantité, le type d’exécution, le prix éventuel et la durée de validité.',
        deepDive: [
          'Ordre au marché (Market) : exécuté immédiatement au meilleur prix disponible (Ask à l’achat, Bid à la vente). Il garantit l’exécution si le marché est ouvert mais expose au slippage.',
          'Ordre à cours limité (Limit) : garantit que vous ne paierez jamais plus cher que votre prix (à l’achat, sous le marché) ou ne vendrez jamais moins cher (à la vente, au-dessus du marché). En revanche, si le prix ne touche pas votre limite, vous n’êtes pas exécuté.',
          'Ordre Stop (ou à seuil de déclenchement) : dort tant que le prix n’atteint pas le seuil. Dès qu’il est franchi (à la baisse pour vendre / Stop Loss acheteur, à la hausse pour acheter une cassure), il se transforme en ordre au marché.',
          'Ordre Stop-Limit : déclenché au prix Stop, puis devient un ordre Limit. Il protège du slippage excessif mais comporte un risque majeur : ne jamais être exécuté si le marché traverse brutalement la plage.',
          'Trailing Stop (Stop suiveur) : son seuil suit automatiquement le cours à une distance fixe lorsque le trade évolue favorablement, mais ne recule jamais en sens inverse.',
        ],
        formulas: [
          {
            title: 'Spread relatif en points de base (bps)',
            expression: 'Spread_bps = ((Ask − Bid) / Mid) × 10 000',
            variables: [
              { symbol: 'Ask', meaning: 'Meilleur prix vendeur', unit: 'devise' },
              { symbol: 'Bid', meaning: 'Meilleur prix acheteur', unit: 'devise' },
              { symbol: 'Mid', meaning: '(Ask + Bid) / 2', unit: 'devise' },
              { symbol: 'bps', meaning: '1 point de base = 0,01 % (0,0001)', unit: 'bps' },
            ],
            workedExample: [
              'Action fictive : Bid 99,95 $, Ask 100,05 $ → Mid = 100,00 $.',
              'Spread absolu = 0,10 $.',
              'Spread_bps = (0,10 / 100,00) × 10 000 = 10 bps (0,10 %).',
            ],
            interpretation: 'Sur un marché très liquide (EUR/USD, BTC spot majeur), le spread se situe souvent entre 0,5 et 3 bps. Au-dessus de 20 bps, le frottement devient lourd pour le court terme.',
            pitfalls: ['Comparer des spreads en dollars bruts entre un actif à 10 $ et un actif à 50 000 $ sans les convertir en % ou bps.'],
          },
        ],
        tables: [
          {
            title: 'Placement correct des ordres en attente par rapport au prix actuel (ex: 100 $)',
            headers: ['Objectif du trader', 'Ordre correct', 'Prix de placement', 'Comportement'],
            rows: [
              ['Acheter moins cher (repli)', 'Buy Limit', 'Ex: 97 $ (< 100 $)', 'Exécuté à 97 $ ou moins'],
              ['Acheter une cassure haussière', 'Buy Stop', 'Ex: 103 $ (> 100 $)', 'Déclenché à 103 $, exécuté au marché'],
              ['Vendre plus haut (prise de profit)', 'Sell Limit', 'Ex: 106 $ (> 100 $)', 'Exécuté à 106 $ ou plus'],
              ['Limiter une perte (Stop Loss Long)', 'Sell Stop', 'Ex: 95 $ (< 100 $)', 'Déclenché à 95 $, exécuté au marché'],
            ],
          },
        ],
        concreteExample: {
          title: 'Différence entre Sell Stop et Sell Limit (exemple fictif)',
          isFictional: true,
          scenario: 'Vous détenez une action achetée à 100 $ et souhaitez couper votre perte si elle tombe à 95 $. Vous saisissez par erreur un « Sell Limit à 95 $ ».',
          calculations: [
            'Le marché cote actuellement 100 $.',
            'Comme 100 $ est déjà supérieur à votre limite minimale de 95 $, la plateforme vous exécute IMMÉDIATEMENT à 100 $ !',
            'Votre position est clôturée au bout d’une seconde au lieu d’être protégée à 95 $.',
          ],
          outcome: 'Pour protéger une position acheteuse contre une baisse, on utilise toujours un Sell Stop (ou le champ Stop Loss dédié).',
        },
        commonMistakes: [
          'Confondre Buy Stop et Buy Limit (ou Sell Stop et Sell Limit).',
          'Placer un Stop-Limit trop étroit comme Stop Loss sur un actif sujet aux gaps : en cas de chute brusque, l’ordre reste bloqué sans couper la perte.',
        ],
        practicalSituation:
          'Entraînez-vous à placer un ordre Limit et un Stop Loss dans le panneau de simulation Meridian sans risque financier.',
        exercises: [
          {
            id: 'ex-m1-bps',
            title: 'Calcul du spread en points de base',
            prompt: 'Un actif cote Bid 49,95 $ / Ask 50,05 $ (Mid = 50,00 $). Quel est le spread en bps (points de base) ?',
            type: 'calculation',
            expectedNumber: 20,
            tolerancePct: 2,
            unit: 'bps',
            explanation: '((50,05 − 49,95) / 50,00) × 10 000 = (0,10 / 50) × 10 000 = 20 bps.',
          },
        ],
        quiz: [
          {
            id: 'q-m1-ord-1',
            question: 'Le cours actuel est à 100 $. Vous voulez acheter UNIQUEMENT si le prix retombe à 96 $. Quel ordre utilisez-vous ?',
            options: ['Buy Market', 'Buy Limit à 96 $', 'Buy Stop à 96 $', 'Sell Limit à 96 $'],
            correctIndex: 1,
            explanation: 'Un achat sous le prix actuel pour profiter d’un repli est un ordre Buy Limit.',
          },
          {
            id: 'q-m1-ord-2',
            question: 'Quel est le principal risque d’un ordre Stop-Limit utilisé en protection de perte ?',
            options: [
              'Il est toujours exécuté avec profit.',
              'Si le marché saute brutalement sous le prix limite, l’ordre peut ne pas être exécuté du tout.',
              'Il double automatiquement le levier.',
            ],
            correctIndex: 1,
            explanation: 'Le Stop-Limit borne le prix d’exécution mais sacrifie la garantie de sortie en cas de gap rapide.',
          },
        ],
        summary: [
          'Market privilégie la certitude d’exécution ; Limit privilégie la certitude du prix.',
          'Un Stop Loss sur une position acheteuse est un Sell Stop ; sur une position vendeuse, un Buy Stop.',
          'Mesurer le spread en points de base (bps) permet de comparer objectivement le coût des actifs.',
        ],
        simulatorApplication: {
          symbol: 'BTCUSDT',
          timeframe: '15m',
          objective: 'Tester le passage d’un ordre Market et d’un ordre Limit avec Stop Loss dans le simulateur.',
          checklist: ['Ouvrir le Terminal sur BTCUSDT.', 'Passer en onglet Limit et observer le calcul automatique de marge et commission.'],
          targetRoute: '/terminal?symbol=BTCUSDT&tf=15m',
          buttonLabel: 'Tester le formulaire d’ordre',
        },
        sources: ['NYSE & Euronext — Trading Manual: Order Types and Execution Rules.'],
      },
    },
    {
      lessonNumber: 5,
      chapterNumber: 3,
      chapterTitle: 'Profils de traders, risques réels et vocabulaire fondamental',
      difficultyLevel: 'debutant_absolu',
      slug: 'types-de-traders-risques-et-opportunites',
      title: 'Types de traders, risques réels et opportunités réalistes',
      summary:
        'Panorama honnête des styles de trading, des risques statistiques réels (perte en capital, levier, psychologie) et des opportunités offertes par une approche rigoureuse.',
      estimatedMinutes: 30,
      illustration: {
        type: 'distribution',
        title: 'Réalité statistique des coûts et du levier sur un capital initial',
        caption: 'Illustration pédagogique : plus le levier et la rotation des ordres augmentent, plus la probabilité de forte perte en cas d’erreur grimpe.',
        candles: [],
        bars: [
          { label: 'Spot (1×)', value: 15, display: 'Risque faible/modéré', tone: 'bull' },
          { label: 'Swing (2×)', value: 30, display: 'Risque maîtrisable', tone: 'accent' },
          { label: 'Intraday (5×)', value: 55, display: 'Exige discipline stricte', tone: 'warn' },
          { label: 'Fort levier (20×)', value: 85, display: 'Risque élevé', tone: 'bear' },
          { label: 'Extrême (100×)', value: 98, display: 'Liquidation quasi certaine', tone: 'bear' },
        ],
      },
      content: {
        chapterNumber: 3,
        chapterTitle: 'Profils de traders, risques réels et vocabulaire fondamental',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Distinguer les profils de traders (discrétionnaire, systématique, quantitatif, intraday, swing).',
          'Évaluer objectivement les risques réglementaires et financiers du trading particulier.',
          'Poser des attentes réalistes loin des promesses marketing.',
        ],
        prerequisites: ['Chapitres 1 et 2 du Module 1.'],
        introduction: [
          'Selon les études réglementaires publiées par l’ESMA et l’AMF en Europe, une très large majorité des comptes de particuliers sur produits dérivés à fort levier (CFD) perdent de l’argent. Cette donnée ne doit pas être cachée : c’est la meilleure protection pour aborder cette discipline avec sérieux.',
          'Les causes principales ne sont pas mystérieuses : absence de formation, effet de levier excessif, absence de Stop Loss, surtrading et biais émotionnels.',
        ],
        definition:
          'Un profil de trader se définit par la combinaison de son horizon de temps, de sa méthode de décision (discrétionnaire ou systématique) et de son degré d’utilisation du levier.',
        deepDive: [
          'Discrétionnaire vs Systématique : le trader discrétionnaire s’appuie sur des règles cadrées mais conserve un jugement humain final pour apprécier le contexte. Le trader systématique applique un ensemble d’instructions mathématiques strictes, testable historiquement (backtesting) et potentiellement automatisable.',
          'Les quatre horizons classiques : Scalping (secondes à minutes, très exigeant), Day trading (clôture avant fin de séance), Swing trading (quelques jours à semaines, idéal pour débuter avec une activité principale), Position trading (mois à trimestres, proche de l’analyse macro).',
          'Les vrais atouts d’une formation rigoureuse : indépendance analytique, compréhension approfondie de l’économie mondiale, capacité à lire un risque, à structurer des décisions sous incertitude et à gérer son propre capital de façon responsable.',
        ],
        commonMistakes: [
          'Chercher une méthode secrète avec « 95 % de réussite » qui n’existe pas.',
          'Commencer avec de l’argent réel dont on a besoin pour vivre.',
        ],
        concreteExample: {
          title: 'Impact de l’effet de levier sur une variation de −2 % (exemple fictif)',
          isFictional: true,
          scenario: 'Un actif baisse simplement de 2 %. Comparons l’impact sur un capital de 1 000 € selon le levier utilisé.',
          calculations: [
            'Sans levier (1×) : exposition 1 000 € → perte = −20 € (−2 % du compte).',
            'Levier 5× : exposition 5 000 € → perte = −100 € (−10 % du compte).',
            'Levier 20× : exposition 20 000 € → perte = −400 € (−40 % du compte).',
            'Levier 50× : exposition 50 000 € → perte = −1 000 € (−100 % : liquidation totale).',
          ],
          outcome: 'L’actif n’a bougé que de 2 % — un bruit quotidien ordinaire — mais le levier 50× a entièrement détruit le compte.',
        },
        practicalSituation:
          'N’investissez jamais un capital réel avant d’avoir tenu un journal de simulation rigoureux sur plusieurs mois et compris les mathématiques du drawdown.',
        exercises: [
          {
            id: 'ex-m1-lev',
            title: 'Effet du levier sur le capital',
            prompt: 'Avec un capital de 2 000 € et un levier 10× (exposition 20 000 €), quelle perte en euros subissez-vous si l’actif baisse de 3 % ?',
            type: 'calculation',
            expectedNumber: 600,
            tolerancePct: 2,
            unit: 'EUR',
            explanation: '20 000 € × 3 % = 600 € (soit 30 % de votre capital initial de 2 000 €).',
          },
        ],
        quiz: [
          {
            id: 'q-m1-typ-1',
            question: 'Quel profil de trading est généralement le plus adapté pour débuter sans perturber son travail quotidien ?',
            options: ['Le scalping à 100 trades/jour', 'Le swing trading sur H4/Journalier et la simulation', 'Le market making haute fréquence'],
            correctIndex: 1,
            explanation: 'Les unités de temps longues réduisent la pression psychologique, le poids relatif du spread et laissent le temps d’analyser.',
          },
        ],
        summary: [
          'Le levier amplifie les gains mais aussi — et surtout — la probabilité de ruine.',
          'Les études réglementaires rappellent qu’aucune stratégie n’est infaillible ni sans risque.',
          'La simulation disciplinée permet d’apprendre gratuitement avant tout risque financier.',
        ],
        simulatorApplication: {
          symbol: 'AAPL',
          timeframe: '1d',
          objective: 'Comparer le rythme d’évolution d’une action en journalier avec une crypto en 1 minute.',
          checklist: ['Afficher AAPL en 1d puis BTCUSDT en 1m.', 'Noter la différence de calme visuel et de bruit de marché.'],
          targetRoute: '/terminal?symbol=AAPL&tf=1d',
          buttonLabel: 'Comparer en graphique Journalier',
        },
        sources: ['ESMA — Product Intervention Measures on CFDs (statistiques de pertes des comptes particuliers).'],
      },
    },
    {
      lessonNumber: 6,
      chapterNumber: 3,
      chapterTitle: 'Profils de traders, risques réels et vocabulaire fondamental',
      difficultyLevel: 'debutant_absolu',
      slug: 'vocabulaire-fondamental-du-trading',
      title: 'Vocabulaire fondamental : lexique opérationnel de référence',
      summary:
        'Un manuel de référence clair couvrant pip, lot, point, tick, marge, levier, Long, Short, PnL, drawdown, rallye, correction, gap et volatilité.',
      estimatedMinutes: 35,
      illustration: {
        type: 'support_resistance',
        title: 'Repérage visuel des termes clés sur une séquence de prix',
        caption: 'Un seul graphique suffit pour relier les notions de rallye, sommet, correction, gap, breakout et support.',
        candles: [
          { label: 'B1', o: 100, h: 101.5, l: 99.5, c: 101.2 },
          { label: 'B2', o: 101.2, h: 104, l: 101, c: 103.8 },
          { label: 'B3', o: 103.8, h: 104.5, l: 102, c: 102.4 },
          { label: 'B4', o: 102.4, h: 103.1, l: 101.6, c: 102.0 },
          { label: 'Gap', o: 104.6, h: 106.5, l: 104.3, c: 106.2 },
          { label: 'B6', o: 106.2, h: 107.0, l: 105.5, c: 106.8 },
        ],
        levels: [
          { price: 104.5, label: 'Résistance franchie (Breakout)', color: '#3b82f6', style: 'dashed' },
          { price: 99.5, label: 'Support initial', color: '#10b981', style: 'solid' },
        ],
        annotations: [
          { index: 1, text: 'Rallye', position: 'above' },
          { index: 3, text: 'Correction', position: 'below' },
          { index: 4, text: 'Gap haussier', position: 'above' },
        ],
      },
      content: {
        chapterNumber: 3,
        chapterTitle: 'Profils de traders, risques réels et vocabulaire fondamental',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Employer sans confusion pip, point, tick, lot et valeur notionnelle.',
          'Distinguer Long/Short, Bull/Bear, PnL réalisé/latent, Marge/Capital.',
        ],
        prerequisites: ['Leçons 1 à 5 du Module 1.'],
        introduction: [
          'Chaque métier possède son langage précis. En trading, confondre « marge » et « risque », ou « point » et « pip », conduit directement à de graves erreurs de calcul de taille de position.',
          'Gardez cette leçon comme dictionnaire opérationnel que vous pourrez rouvrir grâce à la recherche intégrée à l’académie.',
        ],
        definition:
          'Le lexique fondamental regroupe les unités de mesure de prix (tick, point, pip), les unités de volume (lot, contrat), les positions (Long, Short) et les états de compte (solde, équité, marge, drawdown).',
        deepDive: [
          'Mesurer le prix : un tick est la plus petite variation possible d’un instrument (ex: 0,01 $ sur AAPL). Sur le Forex, un pip (percentage in point) vaut 0,0001 pour la majorité des paires (EUR/USD) et 0,01 pour les paires en JPY (USD/JPY). Une pipette vaut un dixième de pip.',
          'Mesurer le volume : sur le Forex, 1 lot standard = 100 000 unités de devise de base ; 1 mini-lot (0,10) = 10 000 unités ; 1 micro-lot (0,01) = 1 000 unités. Sur actions et crypto spot, on raisonne directement en nombre d’actions ou d’unités.',
          'États du compte : le Solde (Balance) ne reflète que les opérations clôturées. L’Équité (Equity) vaut Solde + Gains/Pertes latents (PnL flottant). La Marge utilisée est la fraction bloquée en garantie par le courtier ; la Marge libre est ce qu’il reste pour ouvrir d’autres positions ou absorber des pertes.',
        ],
        tables: [
          {
            title: 'Dictionnaire synthétique des termes indispensables',
            headers: ['Terme', 'Définition précise', 'Exemple concret (fictif)'],
            rows: [
              ['Long / Acheteur', 'Position qui gagne si le prix monte', 'Acheter EUR/USD à 1.0800 et vendre à 1.0850'],
              ['Short / Vendeur', 'Position qui gagne si le prix baisse', 'Vendre BTC à 60 000 $ et racheter à 58 000 $'],
              ['Bull / Bear', 'Marché haussier (taureau) / baissier (ours)', 'Un « bull market » enchaîne les sommets'],
              ['Spread', 'Écart Ask − Bid payé à l’ouverture', 'Ask 1.0852 − Bid 1.0850 = 2 pips'],
              ['PnL latent', 'Gain/perte flottant des trades encore ouverts', '+120 $ affichés tant que non clôturé'],
              ['Drawdown', 'Baisse maximale depuis un plus haut du capital', 'Compte passant de 10 000 $ à 8 500 $ = −15 %'],
              ['Gap', 'Trou de cotation entre clôture et ouverture', 'Clôture à 100 $, ouverture le lendemain à 104 $'],
              ['Breakout', 'Cassure nette d’un niveau clé', 'Clôture au-dessus d’une résistance à 105 $'],
            ],
          },
        ],
        concreteExample: {
          title: 'Lecture complète d’un résumé de compte (exemple fictif)',
          isFictional: true,
          scenario: 'Vous disposez d’un solde de 10 000 $. Vous avez une position ouverte avec un gain flottant de +350 $ et une marge bloquée de 500 $.',
          calculations: [
            'Équité = Solde (10 000 $) + PnL flottant (+350 $) = 10 350 $.',
            'Marge libre = Équité (10 350 $) − Marge utilisée (500 $) = 9 850 $.',
            'Niveau de marge = (Équité / Marge utilisée) × 100 = (10 350 / 500) × 100 = 2 070 %.',
          ],
          outcome: 'Votre compte dispose d’un coussin de sécurité considérable. Si la perte latente grandissait et faisait chuter le niveau de marge vers 100 %, un appel de marge serait déclenché.',
        },
        commonMistakes: [
          'Confondre la marge bloquée (garantie) avec le montant maximal qu’il est possible de perdre.',
          'Calculer la valeur du pip à 10 $ sur un micro-lot (0,01) alors qu’elle est de 0,10 $.',
        ],
        practicalSituation:
          'Vérifiez toujours dans la fiche d’instrument de Meridian la valeur exacte du tick, du pip et de la taille minimale de lot.',
        exercises: [
          {
            id: 'ex-m1-pipval',
            title: 'Valeur du pip sur Forex',
            prompt: 'Sur EUR/USD, vous achetez 0,10 lot (10 000 unités). Combien vaut une hausse de 15 pips (0.0015) en USD ?',
            type: 'calculation',
            expectedNumber: 15,
            tolerancePct: 2,
            unit: 'USD',
            explanation: '10 000 × 0,0001 = 1 $ par pip. Pour 15 pips : 15 × 1 $ = 15 USD.',
          },
        ],
        quiz: [
          {
            id: 'q-m1-voc-1',
            question: 'Que mesure l’Équité (Equity) d’un compte de trading ?',
            options: [
              'Uniquement les gains déjà encaissés.',
              'Le solde majoré ou minoré des gains et pertes latents des positions ouvertes.',
              'Le capital initial déposé le premier jour.',
            ],
            correctIndex: 1,
            explanation: 'L’équité reflète la valeur liquide réelle du compte à l’instant T si toutes les positions étaient fermées immédiatement.',
          },
        ],
        summary: [
          'Tick, point et pip sont les unités de variation de prix ; lot et contrat sont les unités de volume.',
          'L’équité intègre les positions ouvertes ; la marge utilisée n’est qu’une garantie temporaire.',
          'Maîtriser ce vocabulaire évite la majorité des erreurs opérationnelles de débutant.',
        ],
        simulatorApplication: {
          symbol: 'EURUSD',
          timeframe: '1h',
          objective: 'Consulter la fiche contrat d’EURUSD et repérer solde, équité et marge libre sur le tableau de bord.',
          checklist: ['Ouvrir la page Marchés.', 'Comparer la taille minimale de lot et la précision décimale d’EURUSD, BTCUSDT et XAUUSD.'],
          targetRoute: '/markets',
          buttonLabel: 'Explorer les fiches d’instruments',
        },
        sources: ['CME Group Education — Glossary of Financial Terms & Contract Specifications.'],
      },
    },
  ],
  examTitle: 'Examen Final — Module 1 : Introduction au trading',
  examPassScore: 70,
  examQuestions: [
    {
      prompt: 'Lorsqu’un trader clique sur « Acheter au marché » (BUY Market), à quel prix est-il exécuté ?',
      explanation: 'Un ordre d’achat immédiat consomme l’offre disponible au prix Ask (supérieur ou égal au Bid).',
      answers: [
        { label: 'Au prix Bid', isCorrect: false },
        { label: 'Au prix Ask', isCorrect: true },
        { label: 'Au cours de clôture de la veille', isCorrect: false },
      ],
    },
    {
      prompt: 'Qu’est-ce qui fait réellement monter le prix d’un actif financier ?',
      explanation: 'À chaque transaction, volume acheté = volume vendu. Le prix monte lorsque les acheteurs agressent les vendeurs plus haut ou que les vendeurs se retirent.',
      answers: [
        { label: 'Plus de têtes acheteuses que de têtes vendeuses', isCorrect: false },
        { label: 'La consommation des niveaux vendeurs par une demande agressive ou le retrait de l’offre', isCorrect: true },
        { label: 'Le nombre de news positives publiées dans la semaine', isCorrect: false },
      ],
    },
    {
      prompt: 'Quel ordre utiliser pour limiter une perte (Stop Loss) sur une position acheteuse ouverte à 100 $ ?',
      explanation: 'Pour vendre uniquement si le marché casse à la baisse sous 95 $, il faut un ordre Sell Stop.',
      answers: [
        { label: 'Sell Limit à 95 $', isCorrect: false },
        { label: 'Sell Stop à 95 $', isCorrect: true },
        { label: 'Buy Limit à 95 $', isCorrect: false },
      ],
    },
    {
      prompt: 'Un Stop Loss standard garantit-il le prix exact d’exécution lors d’un gap ou d’une annonce majeure ?',
      explanation: 'Un Stop Loss classique se transforme en ordre au marché au franchissement du seuil et peut donc subir du slippage.',
      answers: [
        { label: 'Oui, toujours garanti au centime près', isCorrect: false },
        { label: 'Non, il devient un ordre au marché et peut être exécuté avec un glissement (slippage)', isCorrect: true },
      ],
    },
    {
      prompt: 'Quelle formule exprime l’Équité (Equity) d’un compte ?',
      explanation: 'L’équité est la valeur instantanée du compte : solde clôturé + PnL flottant des positions encore ouvertes.',
      answers: [
        { label: 'Solde + Gains/Pertes latents', isCorrect: true },
        { label: 'Marge utilisée × Levier', isCorrect: false },
        { label: 'Capital initial − Commissions annuelles', isCorrect: false },
      ],
    },
  ],
};
