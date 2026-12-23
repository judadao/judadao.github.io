import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  BookOpen,
  ScrollText,
  Compass,
  ExternalLink,
  Castle,
  Swords,
  Backpack,
} from 'lucide-react';
import { useProfile, mqttLinks, type Project } from '../profile';
import { useLanguage, LanguageSwitch } from '../language';
import SchedulingDemo from './SchedulingDemo';
import MqttResults from '../MqttResults';
import SkillExamples from '../SkillExamples';
import ProjectScope from '../ProjectScope';
import GameShowcase from '../GameShowcase';
import Scene from './Scene';
import { Academy, LatestArticles } from './Academy';
import { articles, collections } from './articles';
import { ExitVillage, useStops, type Building } from './Adventure';

const destinations = {
  guild: { path: '#projects', heading: '公會作品集', en: 'Guild projects' },
  armory: { path: '#skills', heading: '鍛造坊技能樹', en: 'Skill tree' },
  academy: { path: '#articles', heading: '技術卷宗', en: 'Technical articles' },
} as const;

function Skills() {
  const { t } = useLanguage();
  const { skillGroups } = useProfile();
  return (
    <>
      {skillGroups.map(({ name, period, items }) => (
        <section key={name} className="skill-group" aria-label={name}>
          <h3>
            {name}
            {period && <small> {period}</small>}
          </h3>
          <div className="expertise">
            {items.map(({ title, icon: Icon, tools, detail, listLabel, examples }) => (
              <article key={title}>
                <h4>
                  <Icon />
                  {title}
                </h4>
                <ul className="technologies" aria-label={listLabel ?? t(title + '相關技術', title + ' tools')}>
                  {tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <p>{detail}</p>
                <details className="skill-cases">
                  <summary>{t('應用實例', 'Examples')}</summary>
                  <SkillExamples examples={examples} />
                </details>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function useWorks(side: boolean) {
  const { t } = useLanguage();
  const { company, mqtt, rostarly, game } = useProfile();
  const companyWorks = [
    {
      project: company[0],
      name: t('新產品研發', 'New products'),
      skill: t('架構設計', 'Architecture'),
    },
    { project: company[1], name: t('維護與客製', 'Support'), skill: t('問題分析', 'Diagnosis') },
    { project: company[2], name: t('研發盛會', 'Festival'), skill: t('團隊領導', 'Leadership') },
  ];
  const personalWorks = [
    { project: mqtt, name: 'MQTT Mesh', skill: t('容錯設計', 'Failover') },
    { project: rostarly, name: 'Rostarly', skill: t('排班演算法', 'Scheduling') },
    { project: game, name: 'Ember Souls', skill: t('AI 工具整合', 'AI tools') },
  ];

  return side ? personalWorks : companyWorks;
}

function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    block: 'start',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

function ProjectEntry({ project, index }: { project: Project; index: number }) {
  const { t } = useLanguage();
  const { mqtt, game, rostarly } = useProfile();
  const { title, icon: Icon, overview } = project;
  return (
    <article id={`work-${index}`} tabIndex={-1} aria-labelledby={`title-${index}`}>
      <Icon className="entry-icon" />
      <div>
        <h3 id={`title-${index}`} lang={project === mqtt ? 'en' : undefined}>
          {title}
        </h3>
        <p className="overview">{overview}</p>
        <ProjectScope project={project} inVillage />
        {project === mqtt && (
          <div className="sources">
            <a target="_blank" rel="noopener" href={mqttLinks.github}>
              GitHub <ExternalLink />
            </a>
            <a target="_blank" rel="noopener" href={mqttLinks.linkedin}>
              LinkedIn <ExternalLink />
            </a>
          </div>
        )}
        {project === mqtt && <MqttResults />}
        {project === rostarly && <SchedulingDemo />}
        {project === game && <GameShowcase />}
        <button className="index-return" onClick={() => jumpTo(`bookmark-${index}`)}>
          <ArrowUp /> {t('回到書籤', 'Bookmarks')}
        </button>
      </div>
    </article>
  );
}

function Projects({ side, onSelect }: { side: boolean; onSelect: (side: boolean) => void }) {
  const { t } = useLanguage();
  const { moxaPeriod } = useProfile();
  const works = useWorks(side);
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
        <div className="categories" role="group" aria-label={t('專案分類', 'Project categories')}>
          <button aria-pressed={!side} onClick={() => selectProject(false)}>
            <ScrollText />
            {t('公會製作', 'Guild')}
          </button>
          <button aria-pressed={side} onClick={() => selectProject(true)}>
            <Compass />
            {t('個人創作', 'Personal')}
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
        <nav className="bookmarks" aria-label={t('作品書籤', 'Project bookmarks')}>
          {works.map(({ project, name, skill }, index) => (
            <button
              key={name}
              id={`bookmark-${index}`}
              aria-controls={`work-${index}`}
              onClick={() => jumpTo(`work-${index}`)}
            >
              <project.icon />
              <span>
                {name}
                <small>{skill}</small>
              </span>
              <ChevronDown />
            </button>
          ))}
        </nav>
        <div className={side ? 'work personal' : 'work'}>
          {works.map(({ project }, index) => (
            <ProjectEntry key={project.title} project={project} index={index} />
          ))}
        </div>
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
  const { t } = useLanguage();
  const stops = useStops();
  const ref = useRef<HTMLDialogElement>(null);
  const entrance = useRef<HTMLButtonElement | null>(null);
  const [route, setRoute] = useState('');
  const building = getBuilding(route);
  const latest = route === '#articles';
  const article = articles.find(({ slug }) => route === '#articles/' + slug);
  const collection =
    collections.find(
      ({ id }) => id === (article?.collection ?? (route === '#life' ? 'life' : 'tech')),
    ) ?? collections[0];

  function enter(next: Building | 'personal') {
    entrance.current = document.querySelector(`.street .landmark.${next}`);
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
      if (dialog.open) {
        dialog.close();
        const button =
          entrance.current ?? document.querySelector<HTMLButtonElement>('.street .pack');
        button?.focus({ preventScroll: true });
        entrance.current = null;
      }
      return;
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLButtonElement>('.room-nav button')?.focus({ preventScroll: true });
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
          {t('鍛造坊', 'Forge')} <ArrowRight />
        </a>
      )}
      <a className="room-link" href={building === 'guild' ? '#skills' : '#projects'}>
        {building === 'guild' ? t('鍛造坊', 'Forge') : t('冒險公會', 'Guild')}
        <ArrowRight />
      </a>
    </>
  );
  const dialog = (
    <dialog
      ref={ref}
      className={`room ${building ?? ''}${portfolio ? ' portfolio' : ''}`}
      aria-labelledby="room-title"
      onKeyDown={(event) => {
        if (
          event.key.toLowerCase() !== 'b' ||
          event.repeat ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          (event.target as HTMLElement).closest('input,textarea,select,[contenteditable]')
        )
          return;
        event.stopPropagation();
        leave(true);
      }}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
    >
      {building && (
        <div className="interior">
          <div className="room-view">
            <div className="room-caption">
              <span>
                {t('楓葉鎮', 'Maple Town')} · {stop?.name}
              </span>
              <div className="room-actions">
                <ExitVillage />
                <LanguageSwitch />
              </div>
            </div>
            <Scene room={building} key={building} />
          </div>
          <nav className="room-nav" aria-label={t('返回與角色狀態', 'Room navigation')}>
            <button onClick={() => leave()}>
              <ArrowLeft />
              {t('返回鎮上', 'Town')}
            </button>
            <button onClick={() => leave(true)}>
              <Backpack />
              {t('角色狀態', 'Status')}
            </button>
            {building !== 'academy' && (
              <a className="room-link catalog-link" href="#articles/tech">
                <BookOpen />
                {t('藏書塔', 'Library')}
              </a>
            )}
            {switchRoom}
          </nav>
          <section className="journal">
            <header>
              <HeadingIcon className="chapter-mark" />
              <h2 id="room-title">
                {latest
                  ? t('藏書塔手札', 'Latest articles')
                  : collection.id === 'life'
                    ? t('旅途日誌', 'Travel journal')
                    : t(destinations[building].heading, destinations[building].en)}
              </h2>
              {switchRoom}
            </header>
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
