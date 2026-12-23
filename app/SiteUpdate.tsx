'use client';

import { useEffect } from 'react';

export default function SiteUpdate({ build }: { build: string }) {
  useEffect(() => {
    // Next initializes its router from the navigation URL. Clean it only after hydration.
    const url = new URL(window.location.href);
    if (url.searchParams.get('__build') !== build) return;
    url.searchParams.delete('__build');
    window.history.replaceState(null, '', url);
    // Refresh the original cache entry too, so revisiting it won't start on the old HTML.
    void fetch(url, { cache: 'reload' }).catch(() => {});
  }, [build]);

  return <script defer src={`/site-update.js?v=${build}`} data-build={build} />;
}
