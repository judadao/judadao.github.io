import { useEffect, useState } from 'react';
import { useLanguage } from '../language';
import './home-loader.css';

// Drawn inline so the first frame doesn't depend on any of the hero images.
export function ModuleMark() {
  return (
    <svg className="module-mark" viewBox="0 0 180 152" fill="none" aria-hidden="true">
      {[96, 72, 48].map((y, index) => (
        <g key={y} transform={`translate(90 ${y})`}>
          <g className={`mark-layer layer-${index}`} strokeLinejoin="round" strokeWidth="2">
            <path d="M-64 0v8l64 34 64-34V0" fill="currentColor" stroke="currentColor" />
            <path d="M-64 0 0-34 64 0 0 34Z" fill="#f4f9ff" stroke="currentColor" />
            <path d="M-44 15v5m8-1v5m8-1v5m52-2v4m8-8v4m8-8v4" stroke="white" />
            {index === 2 && (
              <>
                <path d="M-36 0 0-19 36 0 0 19Z" fill="currentColor" />
                <path d="M-21-3 -7 5m0-15L7-2M-14 1 0-6m19 9L5 10l-7-4"
                  stroke="white" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function HomeLoader({ settled }: { settled: boolean }) {
  const { t } = useLanguage();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done) return;
    const reveal = () => setDone(true);
    if (location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
      return;
    }
    // Count time already spent downloading JS. Never hold the page for slow artwork.
    const start = performance.getEntriesByName('first-paint')[0]?.startTime ?? 0;
    const delay = (settled ? 620 : 3000) - (performance.now() - start);
    const timeout = window.setTimeout(reveal, Math.max(0, delay));
    window.addEventListener('hashchange', reveal);
    window.addEventListener('keydown', reveal);
    window.addEventListener('scroll', reveal);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('hashchange', reveal);
      window.removeEventListener('keydown', reveal);
      window.removeEventListener('scroll', reveal);
    };
  }, [settled, done]);

  return (
    <div className="home-loader" role="status" aria-hidden={done} aria-label={t('首頁載入中', 'Loading portfolio')}>
      <div className="loader-center" aria-hidden="true">
        <ModuleMark />
        <div className="loader-name">Harry <span>Ju</span></div>
        <div className="loader-track" />
        <span className="loader-label">Loading</span>
      </div>
    </div>
  );
}
