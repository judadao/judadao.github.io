// Run independently of React so an old document can recover even if its chunks are gone.
(() => {
  const current = Number(document.currentScript.dataset.build);
  if (!Number.isSafeInteger(current) || current <= 0) return;

  let checking = false;
  function busy() {
    return (
      document.hidden ||
      document.activeElement?.matches('input, textarea, select, [contenteditable]') ||
      document.querySelector('.resume-prompt[open]') ||
      Array.from(document.querySelectorAll('video')).some((video) => !video.paused)
    );
  }

  async function check() {
    if (checking || busy()) return;
    checking = true;
    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout?.(8000),
      });
      if (!response.ok) return;
      const { build } = await response.json();
      if (!Number.isSafeInteger(build) || build <= current || busy()) return;

      // Keep the current article/room and don't loop if an edge serves old HTML again.
      const next = new URL(location.href);
      if (Number(next.searchParams.get('__build')) >= build) return;
      next.searchParams.set('__build', String(build));
      location.replace(next);
    } catch {
      // Offline or between deployments. Leave the working page in place and retry later.
    } finally {
      checking = false;
    }
  }

  check();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) check();
  });
  document.addEventListener('visibilitychange', check);
  window.addEventListener('online', check);
  window.setInterval(check, 60_000);
})();
