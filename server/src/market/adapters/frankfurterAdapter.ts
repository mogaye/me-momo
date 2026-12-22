import type { ProviderHealth } from './binanceAdapter.js';

export interface EcbRatesSnapshot {
  base: string;
  date: string;
  rates: Record<string, number>;
  fetchedAt: number;
}

export class FrankfurterAdapter {
  public latest: EcbRatesSnapshot | null = null;
  public health: ProviderHealth = {
    name: 'Frankfurter / BCE (Taux de Référence Forex)',
    connected: false,
    lastSuccessAt: null,
    lastError: null,
    reconnectCount: 0,
    latencyMs: null,
  };

  async fetchLatest(): Promise<EcbRatesSnapshot | null> {
    const t0 = Date.now();
    try {
      const res = await fetch(
        'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,JPY,CHF,AUD,CAD',
        { signal: AbortSignal.timeout(5000) },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { base: string; date: string; rates: Record<string, number> };
      this.latest = {
        base: data.base,
        date: data.date,
        rates: data.rates,
        fetchedAt: Date.now(),
      };
      this.health.connected = true;
      this.health.lastSuccessAt = Date.now();
      this.health.latencyMs = Date.now() - t0;
      this.health.lastError = null;
      return this.latest;
    } catch (err) {
      this.health.connected = false;
      this.health.lastError = err instanceof Error ? err.message : 'Erreur BCE';
      return this.latest;
    }
  }
}
