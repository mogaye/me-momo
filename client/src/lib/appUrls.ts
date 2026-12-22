const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

export const SIMULATOR_BASE_URL = (
  viteEnv.VITE_SIMULATOR_URL || '/simulator'
).replace(/\/+$/, '');

export const ACADEMY_BASE_URL = (
  viteEnv.VITE_ACADEMY_URL || '/'
).replace(/\/+$/, '') || '/';

export const isExternalSimulator = /^https?:\/\//i.test(SIMULATOR_BASE_URL);
export const isExternalAcademy = /^https?:\/\//i.test(ACADEMY_BASE_URL);

export function simulatorHref(subPath = ''): string {
  const clean = subPath.startsWith('/') ? subPath : subPath ? `/${subPath}` : '';
  return `${SIMULATOR_BASE_URL}${clean}`;
}

export function academyHref(subPath = ''): string {
  const clean = subPath.startsWith('/') ? subPath : subPath ? `/${subPath}` : '';
  if (ACADEMY_BASE_URL === '/') {
    return clean || '/';
  }
  return `${ACADEMY_BASE_URL}${clean}`;
}
