import crypto from 'node:crypto';
import type { EconomicEvent, NewsArticle } from '@meridian/shared';

interface CachedData<T> {
  items: T[];
  fetchedAt: number;
  sourceStatus: 'OK' | 'ERROR';
  errorMessage?: string;
}

let calendarCache: CachedData<EconomicEvent> = { items: [], fetchedAt: 0, sourceStatus: 'OK' };
let newsCache: CachedData<NewsArticle> = { items: [], fetchedAt: 0, sourceStatus: 'OK' };

const CALENDAR_TTL_MS = 5 * 60 * 1000;
const NEWS_TTL_MS = 5 * 60 * 1000;

export async function getEconomicCalendar(): Promise<{
  events: EconomicEvent[];
  source: string;
  available: boolean;
  lastUpdated: string | null;
  error?: string;
}> {
  if (Date.now() - calendarCache.fetchedAt < CALENDAR_TTL_MS && calendarCache.items.length > 0) {
    return {
      events: calendarCache.items,
      source: 'ForexFactory / FairEconomy Live Feed',
      available: true,
      lastUpdated: new Date(calendarCache.fetchedAt).toISOString(),
    };
  }

  try {
    const res = await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json', {
      signal: AbortSignal.timeout(7000),
      headers: { 'User-Agent': 'MeridianTradingAcademy/1.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as Array<Record<string, string>>;

    const currencyToCountry: Record<string, string> = {
      USD: 'États-Unis',
      EUR: 'Zone Euro',
      GBP: 'Royaume-Uni',
      JPY: 'Japon',
      CHF: 'Suisse',
      CAD: 'Canada',
      AUD: 'Australie',
      NZD: 'Nouvelle-Zélande',
      CNY: 'Chine',
    };

    const events: EconomicEvent[] = raw
      .filter((e) => e.title && e.date)
      .map((e, idx) => {
        const cur = String(e.country || 'USD').toUpperCase();
        const imp = String(e.impact || 'Low');
        const impact: EconomicEvent['impact'] =
          imp === 'High' ? 'High' : imp === 'Medium' ? 'Medium' : 'Low';
        return {
          id: `cal-${idx}-${Buffer.from(e.title + e.date).toString('base64').slice(0, 12)}`,
          title: String(e.title),
          country: currencyToCountry[cur] || cur,
          currency: cur,
          dateIso: String(e.date),
          impact,
          forecast: String(e.forecast || '—'),
          previous: String(e.previous || '—'),
          actual: String(e.actual || 'En attente'),
          source: 'FairEconomy / FF',
        };
      });

    calendarCache = { items: events, fetchedAt: Date.now(), sourceStatus: 'OK' };
    return {
      events,
      source: 'ForexFactory / FairEconomy Live Feed',
      available: true,
      lastUpdated: new Date(calendarCache.fetchedAt).toISOString(),
    };
  } catch (err) {
    return {
      events: calendarCache.items,
      source: 'ForexFactory / FairEconomy Live Feed',
      available: calendarCache.items.length > 0,
      lastUpdated: calendarCache.fetchedAt ? new Date(calendarCache.fetchedAt).toISOString() : null,
      error: err instanceof Error ? err.message : 'Calendrier économique temporairement indisponible',
    };
  }
}

function decodeHtml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? decodeHtml(m[1]) : '';
}

function classifyCategory(
  title: string,
  summary: string,
  defaultCat: NewsArticle['category'],
): NewsArticle['category'] {
  const text = `${title} ${summary}`.toLowerCase();
  if (/(bitcoin|btc|ethereum|eth|crypto|solana|blockchain|stablecoin|binance|altcoin)/.test(text)) {
    return 'Cryptomonnaies';
  }
  if (/(fed|fomc|ecb|bce|bank of england|boe|boj|central bank|powell|lagarde|interest rate|taux directeur)/.test(text)) {
    return 'Banques centrales';
  }
  if (/(eur\/usd|gbp|yen|jpy|forex|dollar|currency|exchange rate|fx )/.test(text)) {
    return 'Forex';
  }
  if (/(oil|crude|brent|wti|gold|silver|copper|natural gas|wheat|opec|commodity)/.test(text)) {
    return 'Matières premières';
  }
  if (/(s&p 500|nasdaq|dow jones|cac 40|dax|ftse|nikkei|index|indices)/.test(text)) {
    return 'Indices';
  }
  if (/(tariff|sanction|war|geopolit|election|ukraine|middle east|china|trade tension)/.test(text)) {
    return 'Géopolitique';
  }
  if (/(inflation|cpi|gdp|pib|unemployment|jobs|recession|economy|treasury|yield)/.test(text)) {
    return 'Économie mondiale';
  }
  return defaultCat;
}

const RSS_SOURCES: Array<{
  name: string;
  url: string;
  defaultCategory: NewsArticle['category'];
}> = [
  {
    name: 'FXStreet',
    url: 'https://www.fxstreet.com/rss/news',
    defaultCategory: 'Forex',
  },
  {
    name: 'Cointelegraph',
    url: 'https://cointelegraph.com/rss',
    defaultCategory: 'Cryptomonnaies',
  },
  {
    name: 'CNBC Finance',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664',
    defaultCategory: 'Actions',
  },
  {
    name: 'MarketWatch',
    url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories',
    defaultCategory: 'Indices',
  },
  {
    name: 'Investing.com',
    url: 'https://www.investing.com/rss/news.rss',
    defaultCategory: 'Économie mondiale',
  },
  {
    name: 'BCE (Banque Centrale Européenne)',
    url: 'https://www.ecb.europa.eu/rss/press.html',
    defaultCategory: 'Banques centrales',
  },
];

export async function getFinancialNews(): Promise<{
  articles: NewsArticle[];
  available: boolean;
  lastUpdated: string | null;
  sourcesChecked: string[];
}> {
  if (Date.now() - newsCache.fetchedAt < NEWS_TTL_MS && newsCache.items.length > 0) {
    return {
      articles: newsCache.items,
      available: true,
      lastUpdated: new Date(newsCache.fetchedAt).toISOString(),
      sourcesChecked: RSS_SOURCES.map((s) => s.name),
    };
  }

  const collected: NewsArticle[] = [];
  const results = await Promise.allSettled(
    RSS_SOURCES.map(async (src) => {
      const res = await fetch(src.url, {
        signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'Mozilla/5.0 MeridianNewsReader/1.0' },
      });
      if (!res.ok) throw new Error(`${src.name} HTTP ${res.status}`);
      const xml = await res.text();
      const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
      const parsed: NewsArticle[] = [];
      for (const itemXml of items.slice(0, 12)) {
        const title = extractTag(itemXml, 'title');
        const link = extractTag(itemXml, 'link');
        const pubDate = extractTag(itemXml, 'pubDate') || extractTag(itemXml, 'dc:date');
        const desc = extractTag(itemXml, 'description') || title;
        if (!title || !link || !link.startsWith('http')) continue;
        const ts = pubDate ? new Date(pubDate) : new Date();
        parsed.push({
          id: crypto.createHash('sha1').update(link).digest('hex').slice(0, 16),
          title,
          source: src.name,
          publishedAt: Number.isNaN(ts.getTime()) ? new Date().toISOString() : ts.toISOString(),
          summary: desc.slice(0, 320) + (desc.length > 320 ? '…' : ''),
          category: classifyCategory(title, desc, src.defaultCategory),
          url: link,
        });
      }
      return parsed;
    }),
  );

  for (const r of results) {
    if (r.status === 'fulfilled') collected.push(...r.value);
  }

  // Deduplicate by URL and sort newest first
  const byUrl = new Map<string, NewsArticle>();
  for (const art of collected) {
    if (!byUrl.has(art.url)) byUrl.set(art.url, art);
  }
  const sorted = Array.from(byUrl.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  if (sorted.length > 0) {
    newsCache = { items: sorted, fetchedAt: Date.now(), sourceStatus: 'OK' };
  }

  return {
    articles: sorted.length > 0 ? sorted : newsCache.items,
    available: sorted.length > 0 || newsCache.items.length > 0,
    lastUpdated: newsCache.fetchedAt ? new Date(newsCache.fetchedAt).toISOString() : null,
    sourcesChecked: RSS_SOURCES.map((s) => s.name),
  };
}
