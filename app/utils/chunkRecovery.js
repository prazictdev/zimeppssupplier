const RECOVERY_KEY = 'zepps:chunk-recovery-at';
const REFRESH_PARAMETER = '__zepps_refresh';
const RECOVERY_WINDOW_MS = 30_000;

const chunkErrorPattern = /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i;

export function isChunkLoadError(error) {
  const message = [
    error?.message,
    error?.cause?.message,
    error?.data?.message,
    typeof error === 'string' ? error : null,
  ].filter(Boolean).join(' ');

  return chunkErrorPattern.test(message);
}

export async function recoverFromChunkLoadError(error, { force = false } = {}) {
  if (!import.meta.client || !isChunkLoadError(error)) return false;

  const now = Date.now();
  const lastAttempt = Number(sessionStorage.getItem(RECOVERY_KEY) || 0);
  if (!force && lastAttempt && now - lastAttempt < RECOVERY_WINDOW_MS) return false;

  sessionStorage.setItem(RECOVERY_KEY, String(now));

  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations().catch(() => []);
    await Promise.allSettled(registrations.map(registration => registration.unregister()));
  }

  if ('caches' in window) {
    const cacheNames = await caches.keys().catch(() => []);
    await Promise.allSettled(cacheNames
      .filter(name => /workbox|precache|vite-pwa/i.test(name))
      .map(name => caches.delete(name)));
  }

  const target = new URL(window.location.href);
  target.searchParams.set(REFRESH_PARAMETER, String(now));
  window.location.replace(target.toString());

  return true;
}

export function finishChunkRecovery() {
  if (!import.meta.client) return;

  const target = new URL(window.location.href);
  if (target.searchParams.has(REFRESH_PARAMETER)) {
    target.searchParams.delete(REFRESH_PARAMETER);
    window.history.replaceState(window.history.state, '', target.toString());
  }

  sessionStorage.removeItem(RECOVERY_KEY);
}
