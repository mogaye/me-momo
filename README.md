# Meridian — Plateforme Professionnelle d'Apprentissage et de Simulation de Trading en Temps Réel

Meridian associe dans un même environnement une **académie structurée en 10 modules**, un **terminal de simulation connecté à de véritables flux de marché en temps réel**, un **mode Replay historique indépendant**, un **moteur de backtesting Walk-Forward**, un **journal psychologique** et des **calculateurs financiers**.

---

## Architecture du Projet

- `shared/` (`@meridian/shared`) : Types partagés, bibliothèque d'indicateurs techniques (SMA, EMA, RSI, MACD, Bollinger, Stochastique, ATR, ADX/DMI, CCI, Ichimoku, Parabolic SAR, VWAP, Fibonacci, Heikin Ashi) et calculateurs financiers.
- `server/` (`@meridian/server`) : API Express 5 + WebSocket temps réel (`/ws`) + SQLite (`node:sqlite` en mode WAL transactionnel), moteur de simulation autoritaire côté serveur, adaptateurs Binance (WS/REST), Yahoo Finance, Frankfurter/BCE, ForexFactory/FairEconomy et flux RSS.
- `client/` (`@meridian/client`) : Application React 19 + Vite + Tailwind CSS v4 + TradingView Lightweight Charts v5 + couche de dessin SVG interactive.

---

## Règles Fondamentales & Sécurité

1. **Zéro donnée fictive** : Les prix proviennent uniquement des fournisseurs connectés (Binance, Yahoo Finance, BCE). Chaque instrument affiche explicitement son statut : `Temps réel`, `Différées`, `Historiques` ou `Indisponibles`.
2. **Horloge serveur réelle** : Le mode direct est synchronisé sur l'heure réelle (locale + UTC + sessions Tokyo, Londres, Paris, New York, Sydney).
3. **Isolation Mode Replay** : Le mode Replay rejoue de véritables bougies historiques sans jamais altérer le mode direct ni l'horloge réelle.
4. **Moteur financier côté serveur** : Marge, levier, spread, slippage, commissions, déclenchement des ordres Limit/Stop/Stop-Limit/Trailing Stop, Stop Loss, Take Profit et liquidation (Margin Call / Stop-Out) sont exécutés dans des transactions SQLite côté serveur.
5. **100 % virtuel** : Aucune transaction n'utilise d'argent réel.

---

## Démarrage Rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Compiler la librairie partagée
npm run build -w shared

# 3. Lancer le serveur API (port 4000) et le client Vite (port 5173)
npm run dev
```

Application web : `http://localhost:5173`  
API & WebSocket : `http://localhost:4000`

### Compte Administrateur Initial
- Email : `admin@meridian-trading.fr`
- Mot de passe : `AdminMeridian2026!` *(personnalisable via `MERIDIAN_ADMIN_EMAIL` et `MERIDIAN_ADMIN_PASSWORD`)*

---

## Tests & Validation

```bash
npm run typecheck
npm test
npm run build
```
