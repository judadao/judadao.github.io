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
              <span className="moonlight" />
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
