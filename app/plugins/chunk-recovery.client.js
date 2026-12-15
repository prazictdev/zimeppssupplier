import { finishChunkRecovery, isChunkLoadError, recoverFromChunkLoadError } from '~/utils/chunkRecovery';

export default defineNuxtPlugin(() => {
  if (import.meta.dev) return;

  let recoveryStarted = false;
  const recover = (error, event) => {
    if (recoveryStarted || !isChunkLoadError(error)) return;

    event?.preventDefault?.();
    recoveryStarted = true;
    recoverFromChunkLoadError(error).then((started) => {
      if (!started) recoveryStarted = false;
    });
  };

  window.addEventListener('vite:preloadError', event => recover(event.payload, event));
  window.addEventListener('unhandledrejection', event => recover(event.reason, event));
  window.addEventListener('error', event => recover(event.error ?? event.message, event), true);

  window.setTimeout(finishChunkRecovery, 15_000);
});
