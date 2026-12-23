import type { CSSProperties } from 'react';
import { UserRound } from 'lucide-react';
import { ExitVillage, stops, type Building } from './Adventure';

type TownProps = {
  paused: boolean;
  enter: (id: Building | 'personal') => void;
  showProfile: () => void;
  showResume: () => void;
};

// Each block occupies its slice of one continuous street. On phones they stack.
const districts = [stops.slice(0, 2), stops.slice(2, 3), stops.slice(3)];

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
          <UserRound />
          <span>角色狀態</span>
          <kbd>B</kbd>
        </button>
        <ExitVillage />
      </div>
      <div className="districts">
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
