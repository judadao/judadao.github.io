import type { CSSProperties, KeyboardEvent } from 'react';
import { Backpack, ChevronUp } from 'lucide-react';
import { useLanguage, LanguageSwitch } from '../language';
import { ExitVillage, useStops, type Building } from './Adventure';

type TownProps = {
  paused: boolean;
  showStatusHint: boolean;
  enter: (id: Building | 'personal') => void;
  showProfile: () => void;
  showResume: () => void;
};

function StatusPointer() {
  return (
    <svg
      className="status-pointer"
      viewBox="0 0 40 24"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <g>
        <path fill="#23142c" d="M1 8h6V6h4V4h5V3h5v2h2v2h9v1h2v5h-2v1h-9v3h-2v3h-3v2H9v-1H1z" />
        <path fill="#bf8360" d="M7 10h2V8h4V6h4V5h3v3h11v1h1v3H20v4h-2v3h-2v1h-6v-2H7z" />
        <path fill="#ffedb6" d="M8 10h2V8h4V6h4V5h2v2h-3v2h14v2H18v2h2v2h-4v1h2v2h-7v-1H8z" />
        <path fill="#fffef0" d="M9 11h3V9h3V7h2v2h14v1H16v2h-3v2H9z" />
        <path fill="#975339" d="M16 11h4v1h-4zm-1 4h4v1h-4z" />
        <path fill="#552842" d="M6 9h3v11H6z" />
        <path fill="#dc8b32" d="M2 9h5v11H2z" />
        <path fill="#ffdb71" d="M2 9h5v3H2zm0 8h5v2H2z" />
        <path fill="#36cbb8" d="M3 13h3v3H3z" />
      </g>
    </svg>
  );
}

// The continuous street and the portrait portal row each have a different light layer.
function PortalFlame({ row }: { row: number }) {
  const gradient = `portal-fire-${row}`;
  const tongue =
    'M35 99 C15 76 47 59 39 36 C34 21 46 10 59 2 C43 26 75 39 66 61 C62 74 84 84 61 99 Z';
  return (
    <span className="portal-flame">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradient} x1="0" y1="1" x2="0" y2="0">
            <stop stopColor="#92ffff" />
            <stop offset=".26" stopColor="#15ceff" />
            <stop offset=".64" stopColor="#0364ff" />
            <stop offset="1" stopColor="#2916ff" stopOpacity=".74" />
          </linearGradient>
        </defs>
        <g fill={`url(#${gradient})`}>
          <g transform="translate(56 35) scale(-.56 .65) skewX(-4)">
            <path className="flame-left" d={tongue} />
          </g>
          <g transform="translate(43 50) scale(.5 .5) skewX(-2)">
            <path className="flame-right" d={tongue} />
          </g>
          <path className="flame-main" d={tongue} />
        </g>
        <g transform="translate(74 39) scale(-.48 .61)">
          <path className="flame-core" fill="#edffff" d={tongue} />
        </g>
      </svg>
      <i />
      <i />
      <i />
    </span>
  );
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const buttons = [...event.currentTarget.querySelectorAll('button')];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  const target = {
    ArrowLeft: (index + buttons.length - 1) % buttons.length,
    ArrowRight: (index + 1) % buttons.length,
    Home: 0,
    End: buttons.length - 1,
  }[event.key];
  if (index < 0 || target === undefined) return;
  event.preventDefault();
  buttons[target].focus({ preventScroll: true });
}

export default function Town({
  paused,
  enter,
  showProfile,
  showResume,
  showStatusHint,
}: TownProps) {
  const { t } = useLanguage();
  const stops = useStops();
  const districts = [stops.slice(0, 2), stops.slice(2, 3), stops.slice(3)];
  return (
    <nav
      className="street"
      aria-label={t('探索楓葉鎮', 'Explore Maple Town')}
      inert={paused}
      aria-hidden={paused}
    >
      <div className="town-heading">
        <small lang="en">Ember Souls</small>
        <strong>{t('楓葉鎮', 'Maple Town')}</strong>
      </div>
      <div className="town-tools">
        <button
          className={showStatusHint ? 'pack inviting' : 'pack'}
          onClick={showProfile}
          aria-controls="status"
          aria-haspopup="dialog"
          aria-keyshortcuts="B"
          aria-label={t('角色狀態', 'Character status')}
        >
          <Backpack />
          <span>
            <span className="pack-prefix">{t('角色', '')}</span>
            {t('狀態', 'Status')}
          </span>
          <kbd>B</kbd>
          {showStatusHint && <StatusPointer />}
        </button>
        <LanguageSwitch />
        <ExitVillage />
      </div>
      <div className="districts" onKeyDown={moveFocus}>
        {districts.map((block, index) => (
          <div className={'district row-' + index} key={index}>
            <div className="scenery" aria-hidden="true">
              <span className="maples" />
              <span className="moonlight">{index < 2 && <PortalFlame row={index} />}</span>
              {index === 0 && (
                <span className="windmill">
                  <img src="/assets/optimized/sails.webp" alt="" draggable={false} />
                </span>
              )}
            </div>
            {block.map(({ id, name, action, icon: Icon }) => (
              <button
                key={id}
                className={'landmark ' + id}
                aria-label={name + ' · ' + action}
                aria-haspopup="dialog"
                onClick={() => (id === 'resume' ? showResume() : enter(id))}
              >
                <span className="sign">
                  <span className="sign-cue" aria-hidden="true">
                    <ChevronUp />
                  </span>
                  <span className="seal">
                    <Icon />
                  </span>
                  <span>
                    {name}
                    <small>{action}</small>
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="maple-leaves" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={
              {
                left: ((i * 43) % 109) - 7 + '%',
                animationDelay: -i * 3.57 + 's',
                animationDuration: 9 + ((i * 7) % 8) + 's',
                '--drift': 4 + ((i * 3) % 13) + 'vw',
              } as CSSProperties
            }
          />
        ))}
      </div>
    </nav>
  );
}
