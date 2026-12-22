import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Asset, NotificationItem, Quote, ServerClockInfo } from '@meridian/shared';
import { apiFetch } from '../lib/api.js';
import { useAuth } from './AuthContext.js';

type ConnectionState = 'CONNECTING' | 'CONNECTED' | 'POLLING' | 'RECONNECTING' | 'DISCONNECTED';

interface MarketContextValue {
  assets: Asset[];
  clock: ServerClockInfo | null;
  connectionState: ConnectionState;
  getQuote: (symbol: string) => Quote | undefined;
  subscribeQuoteListener: (symbol: string, fn: (q: Quote) => void) => () => void;
  subscribeAllQuotes: (fn: () => void) => () => void;
  subscribeAccountUpdates: (fn: (accountId: string) => void) => () => void;
  latestNotification: NotificationItem | null;
  setSubscribedSymbols: (symbols: string[]) => void;
}

const MarketContext = createContext<MarketContextValue | null>(null);

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const { user, setUnreadNotifications } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [clock, setClock] = useState<ServerClockInfo | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('CONNECTING');
  const [latestNotification, setLatestNotification] = useState<NotificationItem | null>(null);

  const quotesRef = useRef<Map<string, Quote>>(new Map());
  const quoteListenersRef = useRef<Map<string, Set<(q: Quote) => void>>>(new Map());
  const globalListenersRef = useRef<Set<() => void>>(new Set());
  const accountListenersRef = useRef<Set<(accountId: string) => void>>(new Set());
  const wsRef = useRef<WebSocket | null>(null);
  const subscribedRef = useRef<string[]>([]);

  useEffect(() => {
    void apiFetch<Asset[]>('/market/assets').then(setAssets).catch(() => {});
    void apiFetch<ServerClockInfo>('/market/clock').then(setClock).catch(() => {});
    void apiFetch<Quote[]>('/market/quotes')
      .then((list) => {
        for (const q of list) quotesRef.current.set(q.symbol, q);
        for (const fn of globalListenersRef.current) fn();
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let closed = false;
    let reconnectTimer: number | null = null;
    let pollTimer: number | null = null;
    let clockTimer: number | null = null;
    let serverOffsetMs = 0;
    let attempts = 0;
    let wsConnected = false;

    const refreshQuotesRest = async () => {
      try {
        const list = await apiFetch<Quote[]>('/market/quotes');
        for (const q of list) {
          quotesRef.current.set(q.symbol, q);
          const set = quoteListenersRef.current.get(q.symbol);
          if (set) {
            for (const fn of set) fn(q);
          }
        }
        for (const fn of globalListenersRef.current) fn();
        if (!wsConnected && list.length > 0) setConnectionState('POLLING');
      } catch {
        // ignore temporary poll failures
      }
    };

    const syncClockRest = async () => {
      try {
        const info = await apiFetch<ServerClockInfo>('/market/clock');
        serverOffsetMs = info.serverEpochMs - Date.now();
        setClock(info);
      } catch {
        // ignore
      }
    };

    const startPollingFallback = () => {
      if (pollTimer !== null) return;
      void refreshQuotesRest();
      void syncClockRest();
      pollTimer = window.setInterval(() => {
        if (!wsConnected) void refreshQuotesRest();
      }, 8000);
      clockTimer = window.setInterval(() => {
        if (!wsConnected) {
          setClock((prev) =>
            prev
              ? {
                  ...prev,
                  serverEpochMs: Date.now() + serverOffsetMs,
                  serverTimeIso: new Date(Date.now() + serverOffsetMs).toISOString(),
                }
              : prev,
          );
        }
      }, 1000);
    };

    const connect = () => {
      if (closed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const token = localStorage.getItem('meridian_token');
      const wsUrl = `${protocol}//${window.location.host}/ws${token ? `?token=${encodeURIComponent(token)}` : ''}`;
      setConnectionState(attempts === 0 ? 'CONNECTING' : 'RECONNECTING');

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        wsConnected = true;
        attempts = 0;
        setConnectionState('CONNECTED');
        if (subscribedRef.current.length > 0) {
          ws.send(JSON.stringify({ type: 'subscribe', symbols: subscribedRef.current }));
        }
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data) as {
            type: string;
            clock?: ServerClockInfo;
            quotes?: Quote[];
            quote?: Quote;
            notification?: NotificationItem;
            accountId?: string;
          };
          if (msg.type === 'snapshot') {
            if (msg.clock) {
              serverOffsetMs = msg.clock.serverEpochMs - Date.now();
              setClock(msg.clock);
            }
            if (msg.quotes) {
              for (const q of msg.quotes) quotesRef.current.set(q.symbol, q);
              for (const fn of globalListenersRef.current) fn();
            }
          } else if (msg.type === 'clock' && msg.clock) {
            serverOffsetMs = msg.clock.serverEpochMs - Date.now();
            setClock(msg.clock);
          } else if (msg.type === 'quote' && msg.quote) {
            const q = msg.quote;
            quotesRef.current.set(q.symbol, q);
            const set = quoteListenersRef.current.get(q.symbol);
            if (set) {
              for (const fn of set) fn(q);
            }
            for (const fn of globalListenersRef.current) fn();
          } else if (msg.type === 'notification' && msg.notification) {
            setLatestNotification(msg.notification);
            setUnreadNotifications((c) => c + 1);
          } else if (msg.type === 'account_update' && msg.accountId) {
            for (const fn of accountListenersRef.current) fn(msg.accountId);
          }
        } catch {
          // ignore
        }
      };

      ws.onclose = () => {
        wsConnected = false;
        wsRef.current = null;
        if (closed) return;
        attempts += 1;
        startPollingFallback();
        if (attempts <= 3) {
          setConnectionState('RECONNECTING');
          const delay = Math.min(15000, 1500 * Math.pow(1.5, attempts));
          reconnectTimer = window.setTimeout(connect, delay);
        } else {
          // On serverless hosts like Vercel without WebSockets, stay cleanly in REST polling mode
          setConnectionState('POLLING');
        }
      };

      ws.onerror = () => {
        try {
          ws.close();
        } catch {
          // ignore
        }
      };
    };

    connect();
    return () => {
      closed = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (pollTimer) window.clearInterval(pollTimer);
      if (clockTimer) window.clearInterval(clockTimer);
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, [user?.id, setUnreadNotifications]);

  const setSubscribedSymbols = useCallback((symbols: string[]) => {
    subscribedRef.current = symbols;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'subscribe', symbols }));
    }
  }, []);

  const getQuote = useCallback((symbol: string) => quotesRef.current.get(symbol.toUpperCase()), []);

  const subscribeQuoteListener = useCallback((symbol: string, fn: (q: Quote) => void) => {
    const key = symbol.toUpperCase();
    let set = quoteListenersRef.current.get(key);
    if (!set) {
      set = new Set();
      quoteListenersRef.current.set(key, set);
    }
    set.add(fn);
    return () => {
      set?.delete(fn);
    };
  }, []);

  const subscribeAllQuotes = useCallback((fn: () => void) => {
    globalListenersRef.current.add(fn);
    return () => {
      globalListenersRef.current.delete(fn);
    };
  }, []);

  const subscribeAccountUpdates = useCallback((fn: (accountId: string) => void) => {
    accountListenersRef.current.add(fn);
    return () => {
      accountListenersRef.current.delete(fn);
    };
  }, []);

  return (
    <MarketContext.Provider
      value={{
        assets,
        clock,
        connectionState,
        getQuote,
        subscribeQuoteListener,
        subscribeAllQuotes,
        subscribeAccountUpdates,
        latestNotification,
        setSubscribedSymbols,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error('useMarket doit être utilisé dans MarketProvider');
  return ctx;
}

/**
 * Targeted per-symbol subscription hook so price ticks only re-render the subscribed component!
 */
export function useQuote(symbol: string): Quote | undefined {
  const { getQuote, subscribeQuoteListener } = useMarket();
  const [quote, setQuote] = useState<Quote | undefined>(() => getQuote(symbol));

  useEffect(() => {
    setQuote(getQuote(symbol));
    return subscribeQuoteListener(symbol, (q) => setQuote(q));
  }, [symbol, getQuote, subscribeQuoteListener]);

  return quote;
}
