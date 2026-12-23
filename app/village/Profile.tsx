import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ScrollText,
  Compass,
  ExternalLink,
  Castle,
  Swords,
  Backpack,
} from 'lucide-react';
import {
  company,
  game,
  moxaPeriod,
  mqtt,
  mqttLinks,
  rostarly,
  skillGroups,
  type Project,
} from '../profile';
import SchedulingDemo from './SchedulingDemo';
import Scene from './Scene';
import { Academy, LatestArticles } from './Academy';
import { articles, collections, godotArticle } from './articles';
import { ExitVillage, stops, type Building } from './Adventure';

const destinations = {
  guild: { path: '#projects', heading: '公會作品集' },
  armory: { path: '#skills', heading: '鍛造坊技能樹' },
  academy: { path: '#articles', heading: '技術卷宗' },
} as const;

function Skills() {
  return (
    <>
      {skillGroups.map(({ name, period, items }) => (
        <section key={name} className="skill-group" aria-label={name}>
          <h3>
            {name}
            {period && <small> {period}</small>}
          </h3>
          <div className="expertise">
            {items.map(({ title, icon: Icon, tools, detail }) => (
              <article key={title}>
                <h4>
                  <Icon />
                  {title}
                </h4>
                <ul className="technologies" aria-label={title + '相關技術'}>
                  {tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function ProjectEntry({ project, children }: { project: Project; children?: React.ReactNode }) {
  const { title, icon: Icon, overview, responsibilities } = project;
  return (
    <article>
      <Icon className="entry-icon" />
      <div>
        <h3 lang={project === mqtt ? 'en' : undefined}>{title}</h3>
        <p className="overview">{overview}</p>
        <dl className="responsibilities">
          {responsibilities.map(([label, description]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </article>
  );
}

function CompanyWork() {
  return (
    <div className="work">
      {company.map((project) => (
        <ProjectEntry key={project.title} project={project} />
      ))}
    </div>
  );
}

function PersonalProjects() {
  return (
    <div className="work personal">
      <ProjectEntry project={mqtt}>
        <div className="sources">
          <a target="_blank" rel="noopener" href={mqttLinks.github}>
            GitHub <ExternalLink />
          </a>
          <a target="_blank" rel="noopener" href={mqttLinks.linkedin}>
            LinkedIn <ExternalLink />
          </a>
        </div>
      </ProjectEntry>
      <ProjectEntry project={rostarly}>
        <SchedulingDemo />
      </ProjectEntry>
      <ProjectEntry project={game}>
        {godotArticle && (
          <a className="reading-link" href={'#articles/' + godotArticle.slug}>
            閱讀遊戲開發筆記 <ArrowRight />
          </a>
        )}
      </ProjectEntry>
    </div>
  );
}

function Projects({ side, onSelect }: { side: boolean; onSelect: (side: boolean) => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [panelTop, setPanelTop] = useState<number>();

  function selectProject(next: boolean) {
    if (next === side) return;
    // A shorter panel must still fill the visible space below the tabs.
    // Otherwise the browser clamps scrollTop and moves the clicked button.
    const node = panel.current;
    setPanelTop(
      node?.closest('dialog')?.scrollTop ? Math.floor(node.getBoundingClientRect().top) : undefined,
    );
    onSelect(next);
  }

  return (
    <>
      <div className="project-nav">
        <div className="categories" role="group" aria-label="專案分類">
          <button aria-pressed={!side} onClick={() => selectProject(false)}>
            <ScrollText />
            公會製作
          </button>
          <button aria-pressed={side} onClick={() => selectProject(true)}>
            <Compass />
            個人創作
          </button>
        </div>
        {!side && (
          <div className="employer">
            <strong>Moxa</strong>
            {moxaPeriod}
          </div>
        )}
      </div>
      <div
        className="project-panel"
        ref={panel}
        style={{
          minHeight:
            panelTop === undefined ? undefined : `calc(100dvh - ${panelTop}px - var(--end-pad))`,
        }}
      >
        {side ? <PersonalProjects /> : <CompanyWork />}
      </div>
    </>
  );
}

function getBuilding(hash: string): Building | undefined {
  if (hash === '#skills') return 'armory';
  if (hash === '#projects' || hash === '#projects/personal') return 'guild';
  if (
    hash === '#articles' ||
    hash === '#life' ||
    hash === '#articles/tech' ||
    articles.some(({ slug }) => hash === '#articles/' + slug)
  )
    return 'academy';
}

export function useBuilding(showProfile: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const [route, setRoute] = useState('');
  const building = getBuilding(route);
  const latest = route === '#articles';
  const article = articles.find(({ slug }) => route === '#articles/' + slug);
  const collection =
    collections.find(
      ({ id }) => id === (article?.collection ?? (route === '#life' ? 'life' : 'tech')),
    ) ?? collections[0];

  function enter(next: Building | 'personal') {
    const path = next === 'personal' ? '#projects/personal' : destinations[next].path;
    // A repeated click on the current hash does not dispatch hashchange.
    setRoute(path);
    window.location.hash = path;
  }

  function selectProject(side: boolean) {
    const next = side ? '#projects/personal' : '#projects';
    window.history.replaceState(window.history.state, '', next);
    setRoute(next);
  }

  useEffect(() => {
    function syncRoom() {
      const hash = window.location.hash;
      setRoute(getBuilding(hash) ? hash : '');
    }
    window.addEventListener('hashchange', syncRoom);
    syncRoom();
    return () => window.removeEventListener('hashchange', syncRoom);
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!building) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('button')?.focus({ preventScroll: true });
  }, [building, article, collection, latest]);

  // Clear the route with the user's action, before a delayed native close event
  // could overwrite a new destination.
  function leave(toProfile = false) {
    if (getBuilding(window.location.hash)) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      );
    }
    setRoute('');
    if (toProfile) showProfile();
  }

  const skills = building === 'armory';
  const stop = stops.find(({ id }) => id === building);
  const portfolio = skills || building === 'guild';
  const HeadingIcon = skills ? Swords : building === 'guild' ? Castle : BookOpen;
  const switchRoom = (
    <>
      {building === 'academy' && (
        <a className="room-link" href="#skills">
          鍛造坊 <ArrowRight />
        </a>
      )}
      <a className="room-link" href={building === 'guild' ? '#skills' : '#projects'}>
        {building === 'guild' ? '鍛造坊' : '冒險公會'}
        <ArrowRight />
      </a>
    </>
  );
  const dialog = (
    <dialog
      ref={ref}
      className={`room ${building ?? ''}${portfolio ? ' portfolio' : ''}`}
      aria-labelledby="room-title"
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
    >
      {building && (
        <div className="interior">
          <div className="room-view">
            <div className="room-caption">
              <span>楓葉鎮 · {stop?.name}</span>
              <ExitVillage />
            </div>
            <Scene room={building} key={building} />
          </div>
          <nav className="room-nav" aria-label="返回與角色狀態">
            <button onClick={() => leave()}>
              <ArrowLeft />
              返回鎮上
            </button>
            <button onClick={() => leave(true)}>
              <Backpack />
              角色狀態
            </button>
            {building !== 'academy' && (
              <a className="room-link catalog-link" href="#articles/tech">
                <BookOpen />
                藏書塔
              </a>
            )}
            {switchRoom}
          </nav>
          <section className="journal">
            <header>
              <HeadingIcon className="chapter-mark" />
              <h2 id="room-title">
                {latest
                  ? '藏書塔手札'
                  : collection.id === 'life'
                    ? '旅途日誌'
                    : destinations[building].heading}
              </h2>
              {switchRoom}
            </header>
            <div className="inscription">
              {skills
                ? '「工匠的手藝，是在一次次試煉裡鍛出來的。」—— 鍛造師'
                : building === 'guild'
                  ? '「這裡收藏著 Harry 和夥伴們打造的作品。」—— 公會長'
                  : '「冒險者，來翻翻架上的技術卷宗和旅途日誌吧。」—— 守書人'}
            </div>
            {building === 'guild' && (
              <Projects side={route === '#projects/personal'} onSelect={selectProject} />
            )}
            {skills && <Skills />}
            {latest && <LatestArticles />}
            {building === 'academy' && !latest && (
              <Academy inVillage key={collection.id} collection={collection} article={article} />
            )}
          </section>
        </div>
      )}
    </dialog>
  );
  return { enter, dialog, building };
}
