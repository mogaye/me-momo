import type { SeedModule } from '../academySeedTypes.js';

export const MODULE_2: SeedModule = {
  moduleNumber: 2,
  slug: 'module-2-comprendre-les-marches-financiers',
  title: 'Les marchés financiers mondiaux & africains',
  subtitle: 'Forex, Actions, Indices, Matières premières, Cryptomonnaies, ETF, Obligations, Dérivés, BRVM & UEMOA',
  description:
    'Tour d’horizon exhaustif des grandes classes d’actifs mondiales et régionales : mécanismes de cotation, horaires, risques spécifiques, produits dérivés (Futures, Options, CFD) et présentation approfondie de la BRVM et de l’écosystème financier de l’UEMOA.',
  level: 'debutant',
  estimatedMinutes: 240,
  meta: {
    trackLevel: 'debutant_absolu',
    trackLevelLabel: 'Niveau 1 — Débutant absolu',
    introduction: [
      'Tous les marchés financiers ne fonctionnent ni aux mêmes heures, ni avec les mêmes unités, ni avec les mêmes facteurs moteurs. Une devise réagit avant tout aux différentiels de taux directeurs, une action aux bénéfices futurs de l’entreprise, le pétrole à l’offre OPEP+ et aux stocks, tandis que la BRVM reflète la dynamique économique de huit pays d’Afrique de l’Ouest.',
      'Dans ce deuxième module, chaque grande classe d’actifs fait l’objet d’une leçon dédiée. Nous accordons une place rigoureuse aux produits dérivés (Futures, Options, CFD) — souvent mal compris par les débutants — ainsi qu’aux marchés africains et à l’UEMOA.',
    ],
    objectives: [
      'Distinguer les caractéristiques techniques, horaires et catalyseurs de chaque grande classe d’actifs.',
      'Calculer la valeur d’un pip sur le Forex, le rendement d’un dividende et le prix d’une obligation.',
      'Différencier un actif au comptant (Spot/Action/ETF) d’un produit dérivé (Future, Option, CFD).',
      'Expliquer l’architecture, le fonctionnement, les indices et les spécificités de la BRVM et de la zone UEMOA.',
    ],
    prerequisites: ['Module 1 — Introduction au trading (ou maîtrise du Bid/Ask, spread, pip, lot et levier).'],
    chapters: [
      {
        number: 1,
        title: 'Devises, actions et indices boursiers',
        description: 'Les trois marchés les plus liquides et les plus suivis au monde.',
        lessonSlugs: ['marche-forex-et-paires-de-devises', 'actions-et-indices-boursiers'],
      },
      {
        number: 2,
        title: 'Matières premières, métaux précieux, énergies et cryptomonnaies',
        description: 'Actifs réels, valeurs refuges, cycles d’offre et économie numérique 24/7.',
        lessonSlugs: ['matieres-premieres-metaux-et-energies', 'cryptomonnaies-marche-24-7'],
      },
      {
        number: 3,
        title: 'ETF, obligations et produits dérivés',
        description: 'Instruments de diversification, marché de la dette et mécanique des dérivés (Futures, Options, CFD).',
        lessonSlugs: ['etf-et-obligations', 'futures-options-cfd-marches-derives'],
      },
      {
        number: 4,
        title: 'BRVM, marchés africains et espace UEMOA',
        description: 'Fonctionnement concret de la Bourse Régionale des Valeurs Mobilières et panorama des places africaines.',
        lessonSlugs: ['brvm-marches-africains-et-uemoa'],
      },
    ],
    generalSummary: [
      'Chaque marché a sa propre horloge, ses propres coûts de portage et ses propres moteurs fondamentaux.',
      'Les produits dérivés (Futures, Options, CFD) permettent la couverture et le levier mais introduisent le risque de contrepartie, d’expiration ou de perte amplifiée.',
      'La BRVM, bourse commune aux 8 pays de l’UEMOA, offre un cadre réglementé (AMF-UMOA) adossé au franc CFA (XOF).',
    ],
    caseStudies: [
      {
        title: 'Arbitrer entre risque de change et rendement obligataire dans l’UEMOA',
        context: 'Un investisseur basé à Abidjan compare une obligation d’État émise en XOF à 6,2 % par an avec un ETF S&P 500 libellé en USD.',
        data: [
          'Obligation UEMOA (fictive) : coupon annuel 6,2 % net en XOF, échéance 5 ans.',
          'ETF S&P 500 : rendement historique variable, exposition directe au taux EUR/USD (le XOF étant arrimé à l’euro : 1 EUR = 655,957 XOF).',
        ],
        analysis:
          'Si l’investisseur s’expose en USD, un affaiblissement du dollar face à l’euro réduit mécaniquement son gain converti en XOF. L’obligation locale élimine le risque de change mais offre un potentiel de croissance plafonné et une liquidité secondaire plus faible.',
        takeaway: 'Toujours analyser un investissement international dans sa propre devise de dépense finale.',
      },
    ],
    resources: [
      { title: 'Site officiel de la BRVM', type: 'institution', author: 'BRVM (Abidjan)', description: 'Indices BRVM Composite, BRVM 30, bulletins officiels quotidiens et calendrier des dividendes.' },
      { title: 'BCEAO — Politique monétaire UEMOA', type: 'institution', author: 'Banque Centrale des États de l’Afrique de l’Ouest', description: 'Taux directeurs, statistiques macroéconomiques régionales et parité XOF/EUR.' },
      { title: 'BIS — Derivatives & FX Market Statistics', type: 'institution', description: 'Données mondiales de référence sur les volumes Forex, taux et dérivés.' },
    ],
  },
  lessons: [
    {
      lessonNumber: 1,
      chapterNumber: 1,
      chapterTitle: 'Devises, actions et indices boursiers',
      difficultyLevel: 'debutant_absolu',
      slug: 'marche-forex-et-paires-de-devises',
      title: 'Le marché Forex : paires de devises, cotation, pips et sessions',
      summary: 'Comprendre le plus grand marché financier au monde : fonctionnement interbancaire OTC, paires majeures/mineures/exotiques, valeur du pip et taux de swap.',
      estimatedMinutes: 35,
      illustration: {
        type: 'flow_diagram',
        title: 'Anatomie d’une paire de devises (EUR/USD)',
        caption: 'Acheter EUR/USD revient simultanément à acheter l’euro (devise de base) et à vendre le dollar américain (devise de cotation).',
        candles: [],
        steps: [
          { label: 'EUR', sublabel: 'Devise de base', value: 'Ce que vous achetez / vendez', tone: 'accent' },
          { label: '/', sublabel: 'Taux de change', value: 'Ex : 1,0850 (fictif)', tone: 'neutral' },
          { label: 'USD', sublabel: 'Devise de cotation', value: '1 EUR coûte 1,0850 USD', tone: 'bull' },
          { label: '4e décimale', sublabel: '1 pip = 0,0001', value: '10 USD / lot standard', tone: 'warn' },
        ],
      },
      content: {
        chapterNumber: 1,
        chapterTitle: 'Devises, actions et indices boursiers',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Lire sans erreur la devise de base et la devise de cotation.',
          'Classer les paires majeures, mineures (cross) et exotiques.',
          'Calculer la valeur d’un pip selon le lot et le taux de change.',
        ],
        prerequisites: ['Module 1 — Vocabulaire fondamental et Bid/Ask.'],
        introduction: [
          'Avec plus de 7 500 milliards de dollars échangés quotidiennement selon la Banque des Règlements Internationaux (BRI), le Forex (Foreign Exchange) est le marché le plus liquide du globe. Il n’a pas de siège central unique comme une bourse d’actions : c’est un réseau décentralisé de banques, fonds et courtiers (marché OTC).',
        ],
        definition:
          'Le Forex est le marché mondial d’échange des devises par paires. La valeur d’une monnaie est toujours exprimée relativement à une autre.',
        deepDive: [
          'Paires majeures : impliquent toujours le dollar américain (USD) face aux grandes économies — EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD. Elles offrent les spreads les plus étroits et la liquidité maximale.',
          'Paires croisées (mineures) : excluent l’USD (EUR/GBP, EUR/JPY, GBP/JPY). Plus volatiles, spreads légèrement supérieurs.',
          'Paires exotiques : associent une devise majeure à une devise émergente (USD/ZAR, USD/TRY, EUR/PLN). Spreads larges, sensibilité politique élevée et forte exposition au swap.',
          'Le swap (ou rollover) : conserver une position Forex au-delà de 22h00 UTC entraîne un crédit ou un débit basé sur le différentiel de taux d’intérêt entre les deux banques centrales (souvent triplé le mercredi pour couvrir le week-end).',
        ],
        formulas: [
          {
            title: 'Valeur d’un pip sur une paire cotée en USD',
            expression: 'Valeur_pip (USD) = Taille_position × Taille_pip',
            variables: [
              { symbol: 'Taille_position', meaning: '1 lot = 100 000 ; 0,1 = 10 000 ; 0,01 = 1 000', unit: 'unités' },
              { symbol: 'Taille_pip', meaning: '0,0001 (ou 0,01 si JPY est devise de cotation)', unit: 'prix' },
            ],
            workedExample: [
              'Sur EUR/USD, 1 lot standard (100 000 unités) : 100 000 × 0,0001 = 10 USD/pip.',
              'Sur USD/JPY (coté à 150,00 fictif), 1 lot : (100 000 × 0,01) ÷ 150,00 ≈ 6,67 USD/pip.',
            ],
            interpretation: 'La valeur du pip dépend à la fois de votre lot et de la devise de cotation de la paire.',
            pitfalls: ['Supposer que 1 pip vaut toujours 10 USD quelle que soit la paire (faux sur USD/JPY, EUR/GBP, etc.).'],
          },
        ],
        tables: [
          {
            title: 'Principales sessions Forex (heures UTC)',
            headers: ['Session', 'Ouverture UTC', 'Fermeture UTC', 'Devises les plus actives'],
            rows: [
              ['Sydney', '22h00', '07h00', 'AUD, NZD'],
              ['Tokyo', '00h00', '09h00', 'JPY, AUD, NZD'],
              ['Londres', '08h00', '17h00', 'EUR, GBP, CHF'],
              ['New York', '13h00', '22h00', 'USD, CAD, EUR, GBP'],
            ],
          },
        ],
        concreteExample: {
          title: 'Vente (Short) sur EUR/USD (exemple fictif)',
          isFictional: true,
          scenario: 'Vous anticipez un renforcement du dollar après une décision de la Fed et vendez 0,20 lot (20 000 unités) d’EUR/USD à 1.0900.',
          calculations: [
            'Le cours baisse à 1.0840 (soit 60 pips en votre faveur).',
            'Valeur du pip pour 0,20 lot = 20 000 × 0,0001 = 2 USD/pip.',
            'Gain brut = 60 × 2 = +120 USD (hors spread/commission/swap).',
          ],
          outcome: 'Si l’EUR/USD avait monté à 1.0930 (+30 pips contre vous), la perte aurait été de −60 USD.',
        },
        commonMistakes: [
          'Trader les paires exotiques en débutant malgré des spreads 10 à 30 fois plus élevés que sur EUR/USD.',
          'Oublier la corrélation entre paires (acheter EUR/USD et vendre USD/CHF en même temps revient presque à doubler le même pari sur le dollar).',
        ],
        practicalSituation:
          'Consultez les taux de référence BCE sur la page Marchés et observez EUR/USD durant la session européenne.',
        exercises: [
          {
            id: 'ex-m2-fx-pip',
            title: 'Calcul de gain Forex en pips',
            prompt: 'Vous achetez 0,05 lot (5 000 unités) d’EUR/USD à 1.0800 et clôturez à 1.0860 (60 pips). Quel est votre gain brut en USD ?',
            type: 'calculation',
            expectedNumber: 30,
            tolerancePct: 2,
            unit: 'USD',
            explanation: '5 000 × 0,0001 = 0,50 $/pip. Gain = 60 × 0,50 = 30 USD.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-fx-1',
            question: 'Que signifie acheter la paire GBP/USD ?',
            options: [
              'Acheter le dollar et vendre la livre sterling.',
              'Acheter la livre sterling (base) et vendre le dollar (cotation).',
              'Acheter un panier de 50 actions britanniques.',
            ],
            correctIndex: 1,
            explanation: 'La première devise (GBP) est toujours achetée lorsqu’on passe Long, simultanément à la vente de la seconde (USD).',
          },
        ],
        summary: [
          'Le Forex s’échange par paires 24h/5 en continu sur un réseau interbancaire OTC.',
          'Le chevauchement Londres–New York offre la meilleure liquidité et les spreads les plus compétitifs.',
          'Surveiller la corrélation entre paires et le coût du swap évite les risques cachés.',
        ],
        simulatorApplication: {
          symbol: 'EURUSD',
          timeframe: '1h',
          objective: 'Observer l’évolution d’EUR/USD et les sessions mondiales actives.',
          checklist: ['Ouvrir EURUSD en 1h.', 'Vérifier quelles sessions financières (Londres, NY, Tokyo) sont ouvertes.'],
          targetRoute: '/terminal?symbol=EURUSD&tf=1h',
          buttonLabel: 'Analyser EUR/USD en direct',
        },
        sources: ['Bank for International Settlements (BIS) — Triennial Central Bank Survey.'],
      },
    },
    {
      lessonNumber: 2,
      chapterNumber: 1,
      chapterTitle: 'Devises, actions et indices boursiers',
      difficultyLevel: 'debutant_absolu',
      slug: 'actions-et-indices-boursiers',
      title: 'Actions et indices boursiers : propriété, dividendes et pondération',
      summary:
        'Comprendre ce que représente une action cotée, le mécanisme des dividendes, la capitalisation et la construction des grands indices (S&P 500, NASDAQ 100, CAC 40, DAX 40).',
      estimatedMinutes: 30,
      illustration: {
        type: 'distribution',
        title: 'Pondération sectorielle typique d’un grand indice américain (illustration)',
        caption: 'Un indice pondéré par la capitalisation donne un poids disproportionné aux plus grandes entreprises.',
        candles: [],
        bars: [
          { label: 'Technologie', value: 32, display: '~32 %', tone: 'accent' },
          { label: 'Finance', value: 13, display: '~13 %', tone: 'neutral' },
          { label: 'Santé', value: 12, display: '~12 %', tone: 'bull' },
          { label: 'Consommation', value: 10, display: '~10 %', tone: 'neutral' },
          { label: 'Industrie & autres', value: 33, display: '~33 %', tone: 'warn' },
        ],
      },
      content: {
        chapterNumber: 1,
        chapterTitle: 'Devises, actions et indices boursiers',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Expliquer les droits associés à une action (vote, dividende, plus-value).',
          'Distinguer indice de prix (CAC 40 nu) et indice dividendes réinvestis (Total Return).',
          'Comprendre les risques spécifiques (gap nocturne, earnings) sur actions individuelles.',
        ],
        prerequisites: ['Module 1 — Introduction au trading.'],
        introduction: [
          'Contrairement à une devise, une action représente un titre de propriété réel sur une entreprise productive qui génère des revenus, emploie des salariés et distribue parfois des dividendes. Les indices boursiers agrègent des paniers d’actions pour mesurer la santé d’un marché ou d’un secteur.',
        ],
        definition:
          'Une action est une fraction du capital social d’une société anonyme. Un indice boursier est un indicateur synthétique calculé à partir des cours d’un échantillon d’actions selon une méthode de pondération (capitalisation flottante ou prix).',
        deepDive: [
          'Capitalisation boursière = Nombre d’actions × Cours actuel. On distingue Small Caps, Mid Caps et Large Caps (mégacaps mondiales).',
          'Dividendes et détachement : le jour du détachement d’un dividende de 2 €, le cours de l’action s’ajuste théoriquement à la baisse d’environ 2 € à l’ouverture. Le dividende n’est donc pas un « cadeau gratuit », mais un transfert de trésorerie de l’entreprise vers l’actionnaire.',
          'Méthodes de pondération : S&P 500, CAC 40 et NASDAQ 100 sont pondérés par capitalisation flottante (les géants dominent l’indice). Le Dow Jones (30 valeurs) est pondéré par le prix facial des actions — ce qui est une curiosité historique. Le DAX 40 est un indice dividendes réinvestis par défaut.',
        ],
        concreteExample: {
          title: 'Détachement de dividende (exemple fictif)',
          isFictional: true,
          scenario: 'L’action fictive NordBank cote 50,00 € la veille du détachement d’un dividende annuel de 2,50 €.',
          calculations: [
            'Rendement du dividende = (2,50 / 50,00) × 100 = 5,0 %.',
            'À l’ouverture du jour de détachement (hors autre nouvelle), le cours théorique s’ouvre à 47,50 €.',
            'Patrimoine total de l’actionnaire avant impôt : 47,50 € en action + 2,50 € en espèces = 50,00 €.',
          ],
          outcome: 'Le gain réel provient de la capacité future de l’entreprise à reconstituer ses bénéfices et son cours.',
        },
        commonMistakes: [
          'Acheter une action uniquement parce que son prix nominal est « bas » (ex: 2 €) sans regarder sa capitalisation ni sa dette.',
          'Oublier le risque de gap d’ouverture après les résultats trimestriels (earnings).',
        ],
        practicalSituation:
          'Comparez AAPL et SPX500 sur Meridian pour voir comment une action individuelle affiche davantage de volatilité spécifique qu’un indice diversifié.',
        exercises: [
          {
            id: 'ex-m2-cap',
            title: 'Calcul de capitalisation boursière',
            prompt: 'Une société compte 50 millions d’actions cotées à 24 € chacune (exemple fictif). Quelle est sa capitalisation boursière en millions d’euros ?',
            type: 'calculation',
            expectedNumber: 1200,
            tolerancePct: 1,
            unit: 'M€',
            explanation: '50 millions × 24 € = 1 200 millions d’euros (1,2 milliard €).',
          },
        ],
        quiz: [
          {
            id: 'q-m2-act-1',
            question: 'Que se passe-t-il théoriquement le jour du détachement d’un dividende sur le cours d’une action ?',
            options: [
              'Le cours double automatiquement.',
              'Le cours baisse d’un montant proche du dividende détaché.',
              'Le dividende est créé par la banque centrale.',
            ],
            correctIndex: 1,
            explanation: 'La trésorerie sortant du bilan de l’entreprise est déduite de la valeur boursière instantanée du titre.',
          },
        ],
        summary: [
          'Une action confère un droit de propriété et expose au risque spécifique d’entreprise.',
          'Les grands indices sont pour la plupart pondérés par la capitalisation flottante.',
          'Toujours vérifier si un indice intègre ou non les dividendes réinvestis.',
        ],
        simulatorApplication: {
          symbol: 'SPX500',
          timeframe: '1d',
          objective: 'Explorer l’indice S&P 500 et le comparer avec une composante majeure (AAPL ou MSFT).',
          checklist: ['Ouvrir SPX500 en 1d sur le Terminal Meridian.', 'Comparer la volatilité journalière avec AAPL.'],
          targetRoute: '/terminal?symbol=SPX500&tf=1d',
          buttonLabel: 'Analyser le S&P 500',
        },
        sources: ['S&P Dow Jones Indices — Equity Indices Methodology.'],
      },
    },
    {
      lessonNumber: 3,
      chapterNumber: 2,
      chapterTitle: 'Matières premières, métaux précieux, énergies et cryptomonnaies',
      difficultyLevel: 'debutant_absolu',
      slug: 'matieres-premieres-metaux-et-energies',
      title: 'Matières premières, métaux précieux (Or, Argent) et énergies (Pétrole, Gaz)',
      summary: 'Comprendre la dynamique des actifs physiques réels : cycles d’offre et de demande mondiaux, rôle de valeur refuge de l’or, géopolitique énergétique et contrats à terme.',
      estimatedMinutes: 30,
      illustration: {
        type: 'macro_cycle',
        title: 'Corrélation inverse classique entre Or et taux réels américains (schéma)',
        caption: 'L’or ne verse aucun dividende : lorsque les taux d’intérêt réels baissent, le coût d’opportunité de détenir de l’or diminue.',
        candles: [],
        series: [
          { label: 'Or (XAU/USD)', values: [1800, 1850, 1950, 2100, 2050, 2250], color: '#f59e0b' },
          { label: 'Taux réels (échelle inversée conceptuelle)', values: [1820, 1870, 1930, 2080, 2020, 2220], color: '#3b82f6' },
        ],
      },
      content: {
        chapterNumber: 2,
        chapterTitle: 'Matières premières, métaux précieux, énergies et cryptomonnaies',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Distinguer métaux précieux, métaux industriels, énergies et matières agricoles.',
          'Expliquer les facteurs moteurs de l’or (XAU/USD) et du pétrole brut (WTI / Brent).',
          'Comprendre les notions de contango et backwardation.',
        ],
        prerequisites: ['Leçon 1 : Forex (notions de cotation en USD).'],
        introduction: [
          'Les matières premières constituent le socle physique de l’économie mondiale : sans pétrole, blé, cuivre ou or, aucune chaîne industrielle ne fonctionne. Elles présentent une forte saisonnalité, une grande sensibilité géopolitique et sont généralement cotées en dollars américains.',
        ],
        definition:
          'Les matières premières (commodities) sont des biens fongibles standardisés échangés principalement sur des marchés à terme (COMEX, NYMEX, ICE, LME).',
        deepDive: [
          'Métaux précieux : l’or (XAU/USD) est détenu par les banques centrales comme réserve monétaire et réagit aux taux d’intérêt réels, à la force du dollar et aux tensions géopolitiques. L’argent (XAG/USD) combine rôle monétaire et fort usage industriel (électronique, solaire), le rendant nettement plus volatil.',
          'Énergies : le pétrole WTI (référence américaine) et le Brent (référence européenne/mondiale) dépendent des décisions de production de l’OPEP+, des stocks hebdomadaires américains (EIA), de la croissance chinoise/mondiale et des risques maritimes.',
          'Courbe à terme (Contango / Backwardation) : lorsque les contrats futurs lointains coûtent plus cher que le prix spot (frais de stockage), on parle de contango — ce qui peut éroder la performance d’un ETF pétrole répliqué par roulement de contrats.',
        ],
        tables: [
          {
            title: 'Grandes familles de matières premières et catalyseurs',
            headers: ['Catégorie', 'Exemples', 'Principaux moteurs de prix'],
            rows: [
              ['Métaux précieux', 'Or (XAU), Argent (XAG), Platine', 'Taux réels, USD, achats banques centrales, risque géopolitique'],
              ['Énergies', 'Pétrole WTI, Brent, Gaz naturel', 'OPEP+, stocks EIA, météo, transport maritime'],
              ['Métaux industriels', 'Cuivre, Aluminium, Nickel', 'Activité industrielle mondiale, transition énergétique, Chine'],
              ['Agricoles (Softs)', 'Cacao, Café, Blé, Maïs', 'Météo (Côte d’Ivoire/Ghana pour le cacao), récoltes, engrais'],
            ],
          },
        ],
        concreteExample: {
          title: 'Effet du contango sur un produit énergie (exemple fictif)',
          isFictional: true,
          scenario: 'Le baril spot cote 75 $. Le contrat du mois suivant cote 77 $ (+2 $ de stockage).',
          calculations: [
            'Chaque mois, pour maintenir l’exposition sans livraison physique, un fonds vend le contrat à 75 $ et rachète le suivant à 77 $.',
            'Coût de roulement mensuel = 2 / 75 ≈ −2,67 %.',
          ],
          outcome: 'Même si le prix spot du pétrole reste stable à 75 $, une position dérivée roulée perd lentement de la valeur en contango.',
        },
        commonMistakes: [
          'Trader le pétrole le mercredi après-midi sans vérifier l’heure de publication des stocks EIA américains.',
          'Croire que l’or ne peut jamais baisser en période d’inflation si la banque centrale relève violemment ses taux réels.',
        ],
        practicalSituation:
          'Observez l’or (XAUUSD) sur le terminal Meridian pour noter son comportement en tendance par rapport à EUR/USD.',
        exercises: [
          {
            id: 'ex-m2-gold',
            title: 'Gain sur contrat Or',
            prompt: 'Vous achetez 2 onces d’or fictivement à 2 300 $ l’once et revendez à 2 345 $. Quel est votre gain brut en dollars ?',
            type: 'calculation',
            expectedNumber: 90,
            tolerancePct: 2,
            unit: 'USD',
            explanation: '(2 345 − 2 300) × 2 = 90 USD.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-mat-1',
            question: 'Quel facteur macroéconomique soutient historiquement le cours de l’or ?',
            options: [
              'Une forte hausse des taux d’intérêt réels.',
              'Une baisse des taux d’intérêt réels ou un affaiblissement du dollar.',
              'Une hausse du rendement des dividendes de l’or.',
            ],
            correctIndex: 1,
            explanation: 'L’or ne versant pas de rendement, il devient relativement plus attractif quand les taux réels obligataires baissent.',
          },
        ],
        summary: [
          'Les matières premières reflètent des équilibres physiques mondiaux et des aléas géopolitiques/climatiques.',
          'L’or est influencé par les taux réels et le dollar ; le pétrole par l’OPEP+ et les stocks.',
          'Attention au coût caché de contango sur les contrats à terme roulés.',
        ],
        simulatorApplication: {
          symbol: 'XAUUSD',
          timeframe: '1h',
          objective: 'Analyser la structure et la volatilité de l’Or (XAU/USD) sur Meridian.',
          checklist: ['Ouvrir XAUUSD en 1h.', 'Mesurer l’amplitude moyenne des bougies horaires.'],
          targetRoute: '/terminal?symbol=XAUUSD&tf=1h',
          buttonLabel: 'Analyser XAU/USD (Or)',
        },
        sources: ['World Gold Council — Gold Demand Trends & Macroeconomic Drivers.', 'IEA / EIA — Petroleum Market Reports.'],
      },
    },
    {
      lessonNumber: 4,
      chapterNumber: 2,
      chapterTitle: 'Matières premières, métaux précieux, énergies et cryptomonnaies',
      difficultyLevel: 'debutant_absolu',
      slug: 'cryptomonnaies-marche-24-7',
      title: 'Cryptomonnaies : blockchain, volatilité 24/7 et risques spécifiques',
      summary: 'Comprendre la structure du marché crypto (Spot vs Perpétuels, BTC/ETH/altcoins), le financement 24h/24, les cycles de liquidité et la sécurité de conservation.',
      estimatedMinutes: 30,
      illustration: {
        type: 'distribution',
        title: 'Volatilité annualisée comparative (ordres de grandeur historiques)',
        caption: 'Les cryptomonnaies présentent des amplitudes nettement supérieures au Forex et aux indices traditionnels, imposant des tailles de position réduites.',
        candles: [],
        bars: [
          { label: 'EUR/USD', value: 12, display: '~7–10 %', tone: 'bull' },
          { label: 'Or (XAU)', value: 24, display: '~14–18 %', tone: 'neutral' },
          { label: 'S&P 500', value: 28, display: '~15–22 %', tone: 'accent' },
          { label: 'Bitcoin', value: 65, display: '~50–70 %', tone: 'warn' },
          { label: 'Altcoins', value: 92, display: '80–120 %+', tone: 'bear' },
        ],
      },
      content: {
        chapterNumber: 2,
        chapterTitle: 'Matières premières, métaux précieux, énergies et cryptomonnaies',
        difficultyLabel: 'Débutant absolu',
        objectives: [
          'Distinguer marché Spot (détention) et contrats perpétuels (funding rate).',
          'Évaluer la liquidité, la dominance BTC et les risques de conservation/plateforme.',
        ],
        prerequisites: ['Leçon 1 : Bid/Ask et execution des ordres.'],
        introduction: [
          'Apparu avec le livre blanc de Bitcoin en 2008, le marché des crypto-actifs fonctionne 24h/24, 7j/7 et 365j/an sans fermeture de week-end. Sa transparence on-chain et son accès mondial en font un terrain d’apprentissage idéal en simulation, mais sa volatilité extrême impose une rigueur exemplaire.',
        ],
        definition:
          'Une cryptomonnaie est un actif numérique sécurisé par cryptographie et enregistré sur un registre distribué (blockchain), sans banque centrale émettrice.',
        deepDive: [
          'Bitcoin (BTC) vs Ethereum (ETH) vs Altcoins : BTC joue un rôle de réserve numérique à offre plafonnée (21 millions d’unités). ETH est une plateforme de contrats intelligents. Les altcoins à faible capitalisation peuvent varier de ±30 % en une séance et présentent un risque élevé d’illiquidité ou d’échec technologique.',
          'Spot vs Perpetual Futures : en Spot, vous détenez réellement l’actif sans risque de liquidation. Sur un contrat perpétuel (sans date d’expiration), un « funding rate » est échangé toutes les 8 heures entre acheteurs et vendeurs pour ancrer le prix sur le Spot.',
          'Risques spécifiques : risque de piratage/faillite d’une plateforme centralisée (« Not your keys, not your coins »), volatilité des week-ends (liquidité plus fine), sur-endettement par levier provoquant des cascades de liquidations.',
        ],
        concreteExample: {
          title: 'Ajustement obligatoire de la taille face à la volatilité crypto (exemple fictif)',
          isFictional: true,
          scenario: 'Un trader dispose de 10 000 $ et risque 1 % (100 $) par trade. Sur EUR/USD son SL vaut 0,3 % ; sur BTC son SL technique vaut 4 %.',
          calculations: [
            'Exposition notionnelle sur EUR/USD = 100 ÷ 0,003 = 33 333 $.',
            'Exposition notionnelle sur BTC = 100 ÷ 0,04 = 2 500 $.',
          ],
          outcome: 'Plus un actif est volatil, plus l’exposition nominale doit être réduite pour maintenir le même risque en dollars.',
        },
        commonMistakes: [
          'Conserver tout son capital de long terme sur une plateforme d’échange sans sauvegarde personnelle.',
          'Utiliser le même levier sur un altcoin que sur EUR/USD.',
        ],
        practicalSituation:
          'Les flux crypto Meridian étant connectés à Binance 24h/24, vous pouvez pratiquer l’analyse graphique et les ordres simulés même le week-end.',
        exercises: [
          {
            id: 'ex-m2-btc',
            title: 'Calcul de risque sur Bitcoin',
            prompt: 'Vous achetez 0,25 BTC à 60 000 $ avec un Stop Loss à 58 800 $. Quel est votre risque maximal en dollars (hors frais) ?',
            type: 'calculation',
            expectedNumber: 300,
            tolerancePct: 2,
            unit: 'USD',
            explanation: 'Distance SL = 60 000 − 58 800 = 1 200 $/BTC. Risque = 0,25 × 1 200 = 300 USD.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-cry-1',
            question: 'À quoi sert le taux de financement (funding rate) sur un contrat perpétuel crypto ?',
            options: [
              'À rémunérer les mineurs de Bitcoin.',
              'À maintenir le prix du contrat perpétuel proche du prix du marché Spot.',
              'À supprimer le risque de liquidation.',
            ],
            correctIndex: 1,
            explanation: 'Un funding positif fait payer les acheteurs aux vendeurs lorsque le perpétuel dépasse le Spot, incitant au rééquilibrage.',
          },
        ],
        summary: [
          'Le marché crypto est ouvert 24/7 mais nettement plus volatil que les marchés traditionnels.',
          'La détention Spot élimine la liquidation ; les perpétuels ajoutent levier et funding rate.',
          'Réduire la taille notionnelle est indispensable sur actifs volatils.',
        ],
        simulatorApplication: {
          symbol: 'BTCUSDT',
          timeframe: '15m',
          objective: 'Observer la profondeur et la réactivité temps réel de BTC/USDT sur le Terminal.',
          checklist: ['Ouvrir BTCUSDT en 15m.', 'Comparer le volume des bougies pendant la session US vs session calme.'],
          targetRoute: '/terminal?symbol=BTCUSDT&tf=15m',
          buttonLabel: 'Analyser BTC/USDT en temps réel',
        },
        sources: ['Satoshi Nakamoto (2008) — Bitcoin: A Peer-to-Peer Electronic Cash System.', 'Binance Research — Perpetual Futures Mechanics.'],
      },
    },
    {
      lessonNumber: 5,
      chapterNumber: 3,
      chapterTitle: 'ETF, obligations et produits dérivés',
      difficultyLevel: 'debutant_confirme',
      slug: 'etf-et-obligations',
      title: 'ETF et obligations : diversification passive et mathématiques de la dette',
      summary: 'Comprendre le fonctionnement des fonds indiciels cotés (ETF) et des obligations d’État ou d’entreprises (coupon, rendement, sensibilité aux taux).',
      estimatedMinutes: 30,
      illustration: {
        type: 'flow_diagram',
        title: 'Relation inverse fondamentale entre taux d’intérêt et prix d’une obligation',
        caption: 'Lorsque les nouveaux taux montent, les anciennes obligations à coupon plus faible deviennent moins attractives : leur prix baisse.',
        candles: [],
        steps: [
          { label: 'Émission (An 0)', sublabel: 'Taux marché = 3 %', value: 'Prix = 100 € · Coupon 3 €', tone: 'neutral' },
          { label: 'Choc de taux', sublabel: 'Taux marché → 5 %', value: 'Nouveaux titres paient 5 €', tone: 'warn' },
          { label: 'Réajustement', sublabel: 'Ancienne obligation', value: 'Son prix chute sous 100 €', tone: 'bear' },
          { label: 'À l’échéance', sublabel: 'Remboursement', value: 'Retour à 100 € (sans défaut)', tone: 'bull' },
        ],
      },
      content: {
        chapterNumber: 3,
        chapterTitle: 'ETF, obligations et produits dérivés',
        difficultyLabel: 'Débutant confirmé',
        objectives: [
          'Expliquer pourquoi les ETF dominent l’épargne long terme moderne.',
          'Maîtriser les notions de valeur faciale, coupon, rendement à l’échéance et duration.',
        ],
        prerequisites: ['Leçon 2 : Actions et indices.'],
        introduction: [
          'Les obligations forment un marché mondial plus vaste encore que celui des actions : elles fixent le « loyer de l’argent » pour les États et les entreprises. Les ETF permettent quant à eux d’acheter instantanément des centaines d’actions ou d’obligations via un seul ordre en bourse.',
        ],
        definition:
          'Une obligation est un titre de créance donnant droit à des intérêts (coupons) et au remboursement du capital à échéance. Un ETF (Exchange Traded Fund) est un fonds coté en continu cherchant à répliquer fidèlement un indice.',
        deepDive: [
          'Obligations : le prix d’une obligation évolue en sens inverse des taux d’intérêt. Plus la maturité (duration) est longue (ex: 20 ou 30 ans), plus son prix est sensible aux décisions des banques centrales.',
          'Risque de crédit (notation AAA à D) : une obligation d’État allemande ou américaine offre une sécurité élevée mais un rendement inférieur à une obligation d’entreprise « High Yield » plus risquée.',
          'ETF (Trackers) : frais annuels très faibles (0,05 % à 0,40 %), diversification instantanée, liquidité intrajournalière. Ils existent en version distribuante (versant les dividendes) ou capitalisante (les réinvestissant automatiquement).',
        ],
        formulas: [
          {
            title: 'Sensibilité approchée d’une obligation à une hausse de taux',
            expression: 'ΔPrix (%) ≈ −Duration_modifiée × ΔTaux (%)',
            variables: [
              { symbol: 'Duration_modifiée', meaning: 'Sensibilité au risque de taux', unit: 'années' },
              { symbol: 'ΔTaux', meaning: 'Variation du taux de marché', unit: '%' },
            ],
            workedExample: [
              'Une obligation longue a une duration modifiée de 12 (exemple fictif).',
              'Si les taux montent de +1 %, le prix varie d’environ : −12 × 1 % = −12 %.',
            ],
            interpretation: 'Même les obligations d’État réputées « sûres » peuvent perdre lourdement si les taux montent rapidement avant leur échéance.',
            pitfalls: ['Croire qu’un fonds obligataire long terme ne peut jamais baisser.'],
          },
        ],
        concreteExample: {
          title: 'Rendement courant d’une obligation décotée (exemple fictif)',
          isFictional: true,
          scenario: 'Une obligation nominale 1 000 € paie un coupon annuel fixe de 40 € (4 %). Suite à une hausse des taux, elle s’échange à 800 € sur le marché secondaire.',
          calculations: ['Rendement courant = 40 ÷ 800 = 5,0 % (au lieu de 4 % à l’émission).'],
          outcome: 'En rachetant moins cher un flux de coupon fixe, le marché aligne le rendement sur les nouveaux taux.',
        },
        commonMistakes: [
          'Choisir un ETF à effet de levier journalier (2× ou 3×) pour une détention de plusieurs années (risque de beta slippage).',
          'Ignorer la notation de crédit de l’émetteur obligataire.',
        ],
        practicalSituation:
          'Les rendements obligataires (ex: US 10Y) influencent directement les actions technologiques et l’or : surveillez les décisions de taux dans le calendrier Meridian.',
        exercises: [
          {
            id: 'ex-m2-bond',
            title: 'Variation de prix d’une obligation',
            prompt: 'Une obligation a une duration modifiée de 8. Les taux de marché montent de +0,5 %. Quelle est la baisse approximative de son prix (en %, nombre positif) ?',
            type: 'calculation',
            expectedNumber: 4,
            tolerancePct: 5,
            unit: '%',
            explanation: 'ΔPrix = −8 × 0,5 % = −4 %.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-obl-1',
            question: 'Que se passe-t-il pour le prix des obligations déjà émises lorsque les taux d’intérêt grimpent fortement ?',
            options: ['Il monte proportionnellement.', 'Il baisse.', 'Il reste bloqué à 100 %.'],
            correctIndex: 1,
            explanation: 'Les anciennes obligations offrant des coupons inférieurs aux nouvelles subissent une décote sur le marché secondaire.',
          },
        ],
        summary: [
          'Les obligations évoluent en sens inverse des taux d’intérêt ; la duration mesure cette sensibilité.',
          'Les ETF offrent une diversification immédiate à faible coût.',
          'Les rendements obligataires servent de boussole macroéconomique pour tous les autres actifs.',
        ],
        simulatorApplication: {
          symbol: 'SPX500',
          timeframe: '1w',
          objective: 'Observer les grands cycles boursiers et l’impact des hausses de taux sur les indices.',
          checklist: ['Ouvrir SPX500 en hebdomadaire (1w).', 'Identifier une période de correction macroéconomique liée aux taux.'],
          targetRoute: '/terminal?symbol=SPX500&tf=1w',
          buttonLabel: 'Observer les cycles sur SPX500',
        },
        sources: ['CFA Institute — Fixed Income Valuation & ETF Fundamentals.'],
      },
    },
    {
      lessonNumber: 6,
      chapterNumber: 3,
      chapterTitle: 'ETF, obligations et produits dérivés',
      difficultyLevel: 'debutant_confirme',
      slug: 'futures-options-cfd-marches-derives',
      title: 'Produits dérivés : Futures, Options et CFD (mécanismes et risques)',
      summary: 'Comprendre la différence cruciale entre contrats réglementés (Futures, Options) et contrats gré à gré (CFD), sans confusion ni illusion sur le levier.',
      estimatedMinutes: 35,
      illustration: {
        type: 'distribution',
        title: 'Niveau de risque et standardisation des principaux dérivés',
        caption: 'Les Futures et Options se négocient sur des bourses centralisées avec chambre de compensation ; les CFD sont des contrats OTC émis par le courtier.',
        candles: [],
        bars: [
          { label: 'ETF Spot', value: 20, display: 'Aucun levier · Simple', tone: 'bull' },
          { label: 'Option achetée', value: 45, display: 'Perte max = prime payée', tone: 'accent' },
          { label: 'Futures', value: 75, display: 'Marge + Appel de marge', tone: 'warn' },
          { label: 'CFD fort levier', value: 88, display: 'OTC + risque contrepartie', tone: 'bear' },
          { label: 'Option vendue nue', value: 98, display: 'Perte théorique illimitée', tone: 'bear' },
        ],
      },
      content: {
        chapterNumber: 3,
        chapterTitle: 'ETF, obligations et produits dérivés',
        difficultyLabel: 'Débutant confirmé',
        objectives: [
          'Définir un contrat Future, une Option (Call/Put) et un CFD.',
          'Distinguer marché réglementé (avec chambre de compensation) et OTC.',
          'Comprendre les principaux risques propres à chaque dérivé.',
        ],
        prerequisites: ['Leçons 1 à 5 du Module 2.'],
        introduction: [
          'Un produit dérivé ne vaut rien par lui-même : sa valeur « dérive » de celle d’un actif sous-jacent (action, indice, baril de pétrole, devise). Créés à l’origine pour permettre aux producteurs agricoles de sécuriser leurs prix futurs, ils sont aujourd’hui au cœur de la spéculation et de la couverture institutionnelle.',
        ],
        definition:
          'Les marchés dérivés regroupent les contrats dont la valeur dépend d’un sous-jacent : contrats à terme (Futures), options (Call/Put), swaps et contrats sur la différence (CFD).',
        deepDive: [
          'Futures (contrats à terme) : engagement ferme d’acheter ou vendre un sous-jacent à une date et un prix convenus. Cotés sur bourses centralisées (CME, Eurex, ICE), très liquides, soumis à un appel de marge quotidien (mark-to-market).',
          'Options : confèrent le DROIT (et non l’obligation) d’acheter (Call) ou de vendre (Put) à un prix d’exercice (strike) avant une échéance, en échange d’une prime. L’acheteur d’une option ne peut perdre que sa prime ; le vendeur non couvert supporte un risque massif. Leur prix dépend de la volatilité implicite, du temps restant (thêta) et de la distance au strike (delta).',
          'CFD (Contracts for Difference) : contrat gré à gré (OTC) entre vous et un courtier qui réplique la variation de prix sans détention de l’actif. Accessibles avec de petits montants, mais attention aux frais de financement (overnight), à la qualité d’exécution et au risque de contrepartie du courtier.',
        ],
        tables: [
          {
            title: 'Comparaison technique : Futures vs Options vs CFD',
            headers: ['Critère', 'Futures', 'Options', 'CFD'],
            rows: [
              ['Lieu de cotation', 'Bourse réglementée (CME, Eurex)', 'Bourse réglementée (CBOE, Euronext)', 'OTC (courtier contrepartie)'],
              ['Échéance', 'Date fixe (ex: trimestrielle)', 'Date fixe', 'En général sans échéance'],
              ['Taille minimale', 'Souvent élevée (Micro disponibles)', 'Par lot de 100 actions', 'Très flexible (fractions)'],
              ['Perte maximale', 'Peut dépasser la marge (compte protégé selon juridiction)', 'Limitée à la prime (pour l’acheteur)', 'Amplifiée par le levier (protection solde négatif UE)'],
              ['Usage institutionnel', 'Couverture & trading pur', 'Couverture asymétrique & volatilité', 'Principalement particuliers'],
            ],
          },
        ],
        concreteExample: {
          title: 'Fonctionnement d’une option Put de protection (exemple fictif)',
          isFictional: true,
          scenario: 'Un investisseur détient 100 actions fictives à 100 € (= 10 000 €). Il achète une option Put strike 95 € échéance 3 mois pour une prime de 3 €/action (300 €).',
          calculations: [
            'Si l’action s’effondre à 70 € : il exerce son Put et vend à 95 €. Perte limitée à (100 − 95) + 3 = 8 €/action (800 € au lieu de 3 000 €).',
            'Si l’action monte à 120 € : il n’exerce pas son Put et ne perd que la prime d’assurance (300 €).',
          ],
          outcome: 'L’option fonctionne exactement comme un contrat d’assurance sur un portefeuille.',
        },
        commonMistakes: [
          'Vendre des options Call ou Put sans couverture en pensant « encaisser des primes faciles ».',
          'Conserver un CFD à fort levier pendant des mois sans mesurer le coût cumulé du financement overnight.',
        ],
        practicalSituation:
          'Dans le simulateur Meridian, vous expérimentez sans risque financier la mécanique des marges et de l’effet de levier proche des CFD/contrats marge.',
        exercises: [
          {
            id: 'ex-m2-opt',
            title: 'Résultat net d’un achat d’option Call',
            prompt: 'Vous achetez un Call sur 100 actions, strike 100 €, prime payée 4 €/action (400 €). À l’échéance, l’action vaut 112 €. Quel est votre profit net en euros ?',
            type: 'calculation',
            expectedNumber: 800,
            tolerancePct: 2,
            unit: 'EUR',
            explanation: 'Valeur intrinsèque = (112 − 100) × 100 = 1 200 €. Profit net = 1 200 − 400 = 800 €.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-der-1',
            question: 'Pour l’ACHETEUR d’une option Call, quelle est la perte maximale possible ?',
            options: ['Illimitée.', 'Limitée à la prime payée lors de l’achat.', 'Égale à 10 fois le capital du compte.'],
            correctIndex: 1,
            explanation: 'L’acheteur détient un droit sans obligation : dans le pire cas, il laisse expirer l’option sans valeur et perd sa prime.',
          },
        ],
        summary: [
          'Futures et Options sont standardisés et compensés par une chambre de compensation ; les CFD sont OTC.',
          'Les dérivés sont de puissants outils de couverture, mais le levier en fait un danger majeur sans formation.',
        ],
        simulatorApplication: {
          symbol: 'SPX500',
          timeframe: '15m',
          objective: 'Observer l’impact du levier et du calcul de marge dans le simulateur Meridian.',
          checklist: ['Ouvrir les Calculateurs Financiers.', 'Tester le calcul de marge requise pour un levier 2× vs 20×.'],
          targetRoute: '/calculators',
          buttonLabel: 'Tester la Marge & le Levier',
        },
        sources: ['John Hull — Options, Futures, and Other Derivatives (Pearson).'],
      },
    },
    {
      lessonNumber: 7,
      chapterNumber: 4,
      chapterTitle: 'BRVM, marchés africains et espace UEMOA',
      difficultyLevel: 'debutant_confirme',
      slug: 'brvm-marches-africains-et-uemoa',
      title: 'BRVM, marchés financiers africains et espace UEMOA',
      summary:
        'Comprendre l’architecture unique de la Bourse Régionale des Valeurs Mobilières (Abidjan), le rôle de la BCEAO et de l’AMF-UMOA, les indices BRVM, les obligations souveraines et les autres places africaines majeures.',
      estimatedMinutes: 40,
      illustration: {
        type: 'flow_diagram',
        title: 'Architecture institutionnelle du marché financier de l’UEMOA',
        caption: 'Huit pays (Bénin, Burkina Faso, Côte d’Ivoire, Guinée-Bissau, Mali, Niger, Sénégal, Togo) partagent une monnaie (XOF) et une bourse commune.',
        candles: [],
        steps: [
          { label: 'AMF-UMOA', sublabel: 'Régulateur', value: 'Agréments & surveillance', tone: 'neutral' },
          { label: 'BRVM (Abidjan)', sublabel: 'Bourse régionale', value: 'Actions & obligations', tone: 'accent' },
          { label: 'DC/BR', sublabel: 'Dépositaire central', value: 'Conservation & règlement', tone: 'bull' },
          { label: 'SGI', sublabel: 'Sociétés de Gestion', value: 'Courtiers agréés (accès client)', tone: 'warn' },
          { label: 'BCEAO', sublabel: 'Banque centrale', value: 'Monnaie XOF & taux directeurs', tone: 'accent' },
        ],
      },
      content: {
        chapterNumber: 4,
        chapterTitle: 'BRVM, marchés africains et espace UEMOA',
        difficultyLabel: 'Débutant confirmé',
        objectives: [
          'Expliquer l’organisation de la BRVM, de l’AMF-UMOA, du DC/BR et des SGI.',
          'Identifier les principaux indices (BRVM Composite, BRVM 30, BRVM Prestige) et secteurs clés.',
          'Comprendre les spécificités pratiques (liquidité, fixing, dividendes, parité XOF/EUR).',
          'Situer la BRVM face aux autres grandes bourses africaines (JSE, NGX, Casablanca, EGX, NSE).',
        ],
        prerequisites: ['Leçons 2 et 5 du Module 2 (Actions, indices et obligations).'],
        introduction: [
          'La Bourse Régionale des Valeurs Mobilières (BRVM), lancée en 1998 à Abidjan (Côte d’Ivoire), est un exemple unique au monde d’intégration financière régionale : une seule bourse dessert huit pays membres de l’Union Économique et Monétaire Ouest-Africaine (UEMOA) partageant le franc CFA (XOF).',
          'Tout trader ou investisseur francophone — particulièrement en Afrique de l’Ouest — doit connaître ses règles réelles, ses atouts (dividendes souvent élevés, ancrage monétaire à l’euro) et ses contraintes (liquidité plus faible, pas de vente à découvert libre ni de fort levier intraday).',
        ],
        definition:
          'La BRVM est le marché financier réglementé commun aux 8 États de l’UEMOA (Bénin, Burkina Faso, Côte d’Ivoire, Guinée-Bissau, Mali, Niger, Sénégal, Togo), supervisé par l’Autorité des Marchés Financiers de l’UMOA (AMF-UMOA) et adossé au système monétaire de la BCEAO.',
        deepDive: [
          'Accès au marché et intermédiaires : un particulier ne passe pas d’ordres directement sur la BRVM. Il doit ouvrir un compte-titres auprès d’une SGI (Société de Gestion et d’Intermédiation) agréée par l’AMF-UMOA. La conservation des titres et le règlement-livraison (à J+3 selon les règles en vigueur) sont assurés par le Dépositaire Central / Banque de Règlement (DC/BR).',
          'Indices de référence : le BRVM Composite regroupe l’ensemble des sociétés cotées. Le BRVM 30 rassemble les 30 valeurs les plus liquides et actives. Le BRVM Prestige regroupe les capitalisations répondant aux critères de gouvernance et de liquidité les plus stricts. Les secteurs dominants sont la finance/banque, les télécommunications (ex: Sonatel), l’agro-industrie, la distribution et les services publics.',
          'Spécificités de liquidité et de stratégie : contrairement à Wall Street ou au Forex, la BRVM est avant tout un marché d’investissement de rendement (dividendes), d’analyse fondamentale et de swing lent. La vente à découvert (short) et le day trading agressif n’y sont pas adaptés à cause des spreads plus larges, des frais de courtage cumulés et de la variation quotidienne plafonnée (±7,5 % par séance selon la règle de réservation de cours).',
          'Le marché obligataire de l’UEMOA (très actif) : les États (via UMOA-Titres et les emprunts obligataires par appel public à l’épargne) et les grandes entreprises y lèvent d’importants financements en XOF. La parité fixe du franc CFA avec l’euro (1 EUR = 655,957 XOF) offre une stabilité de change vis-à-vis de la zone euro, mais dépend des décisions de politique monétaire de la BCE et de la BCEAO.',
          'Panorama des autres bourses africaines majeures : JSE (Johannesburg, Afrique du Sud — de loin la plus profonde et liquide du continent), Bourse de Casablanca (Maroc), NGX (Lagos, Nigeria), EGX (Le Caire, Égypte) et NSE (Nairobi, Kenya). Chacune a sa propre devise, ses règles fiscales et son niveau de liquidité.',
        ],
        tables: [
          {
            title: 'Comparaison entre la BRVM et les grandes places mondiales',
            headers: ['Critère', 'BRVM (UEMOA)', 'NYSE / NASDAQ / Euronext'],
            rows: [
              ['Devise de cotation', 'Franc CFA (XOF — arrimé à l’EUR)', 'USD / EUR'],
              ['Intermédiaires', 'SGI agréées (AMF-UMOA)', 'Courtiers / banques mondiaux'],
              ['Liquidité quotidienne', 'Modérée (quelques dizaines à centaines de M XOF/jour sur titres actifs)', 'Très élevée (milliards $/jour)'],
              ['Plafond de variation / séance', '±7,5 % (mécanisme de réservation)', 'Circuit breakers plus larges / progressifs'],
              ['Approche privilégiée', 'Investissement dividende, fondamental, obligations', 'Tous styles (scalping à long terme)'],
            ],
          },
        ],
        concreteExample: {
          title: 'Calcul de rendement de dividende sur une valeur fictive de la BRVM',
          isFictional: true,
          scenario: 'L’action fictive « Atlantique Télécom UEMOA » s’échange à 18 000 XOF. Elle distribue un dividende net annuel de 1 440 XOF par action.',
          calculations: [
            'Rendement net du dividende = (1 440 ÷ 18 000) × 100 = 8,0 %.',
            'Pour 100 actions achetées (= 1 800 000 XOF hors frais de SGI estimés autour de 1,1 % selon barème local) : dividende perçu = 144 000 XOF.',
            'Équivalent approximatif en euros (parité fixe 1 EUR = 655,957 XOF) : 144 000 ÷ 655,957 ≈ 219,53 €.',
          ],
          outcome: 'En revanche, si vous achetez et revendez fréquemment (aller-retour de ~2,2 % de frais SGI + taxes), le trading très court terme y devient structurellement déficitaire.',
        },
        commonMistakes: [
          'Appliquer des stratégies de scalping ou de day trading de cryptomonnaies sur la BRVM malgré les frais de courtage et la faible liquidité.',
          'Ignorer les délais de règlement et l’impôt sur le revenu des valeurs mobilières (IRVM) applicable aux dividendes.',
          'Négliger le risque de change lorsque l’on convertit ses revenus XOF vers l’USD pour investir à l’international.',
        ],
        practicalSituation:
          'Avant d’investir dans une valeur de la BRVM, consultez les rapports financiers annuels, l’historique de distribution de dividendes sur 5 ans et la liquidité moyenne quotidienne (nombre de titres échangés).',
        caseStudy: {
          title: 'Allouer 3 000 000 XOF entre BRVM et marchés internationaux',
          isFictional: true,
          context: 'Un jeune cadre résidant à Abidjan dispose de 3 000 000 XOF d’épargne long terme (exemple fictif).',
          data: [
            'Revenus et dépenses en XOF.',
            'Aucune envie de spéculer au quotidien.',
            'Souhaite combiner revenus réguliers et croissance mondiale.',
          ],
          question: 'Quelle réflexion structurée appliquer à sa répartition ?',
          options: [
            'Tout placer sur une seule petite valeur peu liquide de la BRVM.',
            'Diversifier entre obligations d’État/entreprises UEMOA, grandes valeurs liquides BRVM 30 et exposition internationale diversifiée (en maîtrisant le risque USD).',
            'Tout transférer vers un courtier offshore à levier 100×.',
          ],
          expectedReasoning: [
            'La concentration sur une seule valeur illiquide expose à une sortie difficile en cas de besoin.',
            'Le levier offshore expose à la perte totale et au risque de contrepartie non régulé.',
            'Une allocation diversifiée combine rendement local en XOF sans risque de change et exposition mondiale à la croissance.',
          ],
        },
        comprehensionQuestions: [
          {
            id: 'cq-m2-brvm',
            question: 'Pourquoi la règle de variation maximale (±7,5 %) et la structure des frais SGI orientent-elles la BRVM vers l’investissement plutôt que le scalping ?',
            modelAnswer: 'Des frais aller-retour d’environ 2 % cumulés à une liquidité modérée et des réservations de cours rendent le trading très haute fréquence mathématiquement défavorable, alors que les valorisations raisonnables et les dividendes favorisent la détention à moyen et long terme.',
          },
        ],
        exercises: [
          {
            id: 'ex-m2-brvm-eur',
            title: 'Conversion XOF vers EUR (parité fixe)',
            prompt: 'Avec la parité fixe 1 EUR = 655,957 XOF, combien d’euros représentent 655 957 XOF ?',
            type: 'calculation',
            expectedNumber: 1000,
            tolerancePct: 1,
            unit: 'EUR',
            explanation: '655 957 ÷ 655,957 = 1 000 EUR exact.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-brvm-1',
            question: 'Par quel intermédiaire agréé un particulier doit-il passer pour acheter des titres à la BRVM ?',
            options: ['Directement auprès de la BCEAO', 'Une SGI (Société de Gestion et d’Intermédiation) agréée par l’AMF-UMOA', 'N’importe quelle application crypto non régulée'],
            correctIndex: 1,
            explanation: 'Les SGI détiennent le monopole de négociation et d’intermédiation boursière sur le marché financier régional de l’UEMOA.',
          },
          {
            id: 'q-m2-brvm-2',
            question: 'Quelle devise est utilisée pour la cotation officielle à la BRVM ?',
            options: ['Le dollar américain (USD)', 'Le franc CFA de l’UEMOA (XOF)', 'Le naira nigérian (NGN)'],
            correctIndex: 1,
            explanation: 'La BRVM est la bourse commune des 8 pays de l’UEMOA partageant le XOF, arrimé à l’euro à parité fixe.',
          },
        ],
        summary: [
          'La BRVM dessert 8 pays de l’UEMOA sous la supervision de l’AMF-UMOA, avec le franc CFA (XOF).',
          'Son fonctionnement (SGI, DC/BR, ±7,5 %, dividendes élevés) en fait un marché d’investissement fondamental et d’obligations.',
          'Les principales autres bourses africaines sont la JSE, Casablanca, NGX, EGX et NSE.',
        ],
        simulatorApplication: {
          symbol: 'EURUSD',
          timeframe: '1d',
          objective: 'Suivre la paire EUR/USD, qui détermine directement la parité du franc CFA (XOF) face au dollar américain.',
          checklist: ['Ouvrir EURUSD en 1d.', 'Observer comment une variation EUR/USD impacte la conversion XOF ↔ USD.'],
          targetRoute: '/terminal?symbol=EURUSD&tf=1d',
          buttonLabel: 'Suivre EUR/USD (impact XOF)',
        },
        sources: [
          'BRVM — Bourse Régionale des Valeurs Mobilières (brvm.org).',
          'AMF-UMOA & BCEAO — Réglementation du marché financier régional de l’UEMOA.',
        ],
      },
    },
  ],
  examTitle: 'Examen Final — Module 2 : Les marchés financiers',
  examPassScore: 70,
  examQuestions: [
    {
      prompt: 'Sur la paire EUR/USD, laquelle des deux monnaies est la devise de base ?',
      explanation: 'La première devise affichée (EUR) est toujours la devise de base ; la seconde (USD) est la devise de cotation.',
      answers: [
        { label: 'EUR (euro)', isCorrect: true },
        { label: 'USD (dollar américain)', isCorrect: false },
      ],
    },
    {
      prompt: 'Que se passe-t-il pour le prix d’une obligation existante lorsque les taux d’intérêt de marché montent ?',
      explanation: 'Le prix évolue en sens inverse du taux : les obligations anciennes moins rémunératrices subissent une décote.',
      answers: [
        { label: 'Il monte', isCorrect: false },
        { label: 'Il baisse', isCorrect: true },
        { label: 'Il reste figé', isCorrect: false },
      ],
    },
    {
      prompt: 'Lequel de ces produits est un contrat gré à gré (OTC) émis directement par le courtier ?',
      explanation: 'Les Futures et Options sont négociés sur bourses réglementées ; les CFD sont OTC.',
      answers: [
        { label: 'Le contrat Future sur CME', isCorrect: false },
        { label: 'Le CFD (Contract for Difference)', isCorrect: true },
        { label: 'L’ETF coté sur Euronext', isCorrect: false },
      ],
    },
    {
      prompt: 'Quelle institution supervise les marchés financiers et agrée les SGI dans la zone UEMOA (BRVM) ?',
      explanation: 'L’Autorité des Marchés Financiers de l’UMOA (AMF-UMOA) assure la régulation et la protection des épargnants.',
      answers: [
        { label: 'La Réserve fédérale américaine (Fed)', isCorrect: false },
        { label: 'L’AMF-UMOA', isCorrect: true },
        { label: 'La Banque centrale du Japon', isCorrect: false },
      ],
    },
    {
      prompt: 'Pourquoi faut-il réduire sa taille de position notionnelle sur une cryptomonnaie très volatile par rapport au Forex ?',
      explanation: 'Pour conserver un risque constant en dollars lorsque la distance de Stop Loss en % est plus grande.',
      answers: [
        { label: 'Pour maintenir le risque financier constant malgré des variations beaucoup plus larges', isCorrect: true },
        { label: 'Parce que les cryptomonnaies ne ferment pas le week-end', isCorrect: false },
      ],
    },
  ],
};
