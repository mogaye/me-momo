import type { FinancialSessionStatus, ServerClockInfo } from '@meridian/shared';

function getLocalParts(now: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const hour = Number(map.hour === '24' ? 0 : map.hour);
  const minute = Number(map.minute);
  return {
    weekday: map.weekday,
    minutesOfDay: hour * 60 + minute,
    localTime: `${String(hour).padStart(2, '0')}:${map.minute}:${map.second}`,
  };
}

function isWeekday(weekday: string): boolean {
  return weekday !== 'Sat' && weekday !== 'Sun';
}

export function getServerClockInfo(now = new Date()): ServerClockInfo {
  const sydney = getLocalParts(now, 'Australia/Sydney');
  const tokyo = getLocalParts(now, 'Asia/Tokyo');
  const london = getLocalParts(now, 'Europe/London');
  const paris = getLocalParts(now, 'Europe/Paris');
  const ny = getLocalParts(now, 'America/New_York');
  const utc = getLocalParts(now, 'UTC');

  const sessions: FinancialSessionStatus[] = [
    {
      id: 'sydney',
      name: 'Session Sydney (ASX)',
      city: 'Sydney',
      timezone: 'Australia/Sydney',
      isOpen: isWeekday(sydney.weekday) && sydney.minutesOfDay >= 10 * 60 && sydney.minutesOfDay < 16 * 60,
      hoursLabel: '10:00 — 16:00 AEST',
      localTime: sydney.localTime,
    },
    {
      id: 'tokyo',
      name: 'Session Tokyo (TSE)',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      isOpen:
        isWeekday(tokyo.weekday) &&
        ((tokyo.minutesOfDay >= 9 * 60 && tokyo.minutesOfDay < 11 * 60 + 30) ||
          (tokyo.minutesOfDay >= 12 * 60 + 30 && tokyo.minutesOfDay < 15 * 60 + 30)),
      hoursLabel: '09:00 — 15:30 JST',
      localTime: tokyo.localTime,
    },
    {
      id: 'paris',
      name: 'Euronext Paris (CAC 40)',
      city: 'Paris',
      timezone: 'Europe/Paris',
      isOpen: isWeekday(paris.weekday) && paris.minutesOfDay >= 9 * 60 && paris.minutesOfDay < 17 * 60 + 30,
      hoursLabel: '09:00 — 17:30 CET',
      localTime: paris.localTime,
    },
    {
      id: 'londres',
      name: 'Session Londres (LSE / FX)',
      city: 'Londres',
      timezone: 'Europe/London',
      isOpen: isWeekday(london.weekday) && london.minutesOfDay >= 8 * 60 && london.minutesOfDay < 16 * 60 + 30,
      hoursLabel: '08:00 — 16:30 GMT',
      localTime: london.localTime,
    },
    {
      id: 'new_york',
      name: 'New York (NYSE / NASDAQ)',
      city: 'New York',
      timezone: 'America/New_York',
      isOpen: isWeekday(ny.weekday) && ny.minutesOfDay >= 9 * 60 + 30 && ny.minutesOfDay < 16 * 60,
      hoursLabel: '09:30 — 16:00 EST',
      localTime: ny.localTime,
    },
    {
      id: 'crypto',
      name: 'Cryptomonnaies (Continu)',
      city: 'UTC Global',
      timezone: 'UTC',
      isOpen: true,
      hoursLabel: '24h/24 — 7j/7',
      localTime: utc.localTime,
    },
  ];

  return {
    serverTimeIso: now.toISOString(),
    serverEpochMs: now.getTime(),
    sessions,
  };
}
