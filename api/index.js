import { createApp } from '../server/dist/index.js';
import { marketManager } from '../server/dist/market/marketManager.js';

let cachedApp = null;

function getApp() {
  if (!cachedApp) {
    cachedApp = createApp();
    marketManager.ensureAdapters();
  }
  return cachedApp;
}

export default function handler(req, res) {
  const app = getApp();
  return app(req, res);
}
