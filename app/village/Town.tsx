import type { CSSProperties, KeyboardEvent } from 'react';
import { Backpack, ChevronUp } from 'lucide-react';
import { ExitVillage, stops, type Building } from './Adventure';

type TownProps = {
  paused: boolean;
  enter: (id: Building | 'personal') => void;
  showProfile: () => void;
  showResume: () => void;
};

// Each block occupies its slice of one continuous street. On phones they stack.
const districts = [stops.slice(0, 2), stops.slice(2, 3), stops.slice(3)];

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

export default function Town({ paused, enter, showProfile, showResume }: TownProps) {
  return (
    <nav className="street" aria-label="探索楓葉鎮" inert={paused} aria-hidden={paused}>
      <div className="town-heading">
        <small lang="en">Ember Souls</small>
        <strong>楓葉鎮</strong>
      </div>
      <div className="town-tools">
        <button
          className="pack"
          onClick={showProfile}
          aria-controls="status"
          aria-haspopup="dialog"
          aria-keyshortcuts="B"
          aria-label="角色狀態"
        >
          <Backpack />
          <span>
            <span className="pack-prefix">角色</span>狀態
          </span>
          <kbd>B</kbd>
        </button>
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
                  <img src="/assets/ember/sails.png" alt="" draggable={false} />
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
