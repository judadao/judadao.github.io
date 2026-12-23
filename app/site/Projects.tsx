import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, X } from 'lucide-react';
import { company, game, mqtt, mqttLinks, rostarly, type Project } from '../profile';
import GameShowcase from '../GameShowcase';
import SchedulingDemo from '../village/SchedulingDemo';
import { articles } from '../village/articles';
import ProjectSignal from './ProjectSignal';
import { CardSpotlight, DirectionAwareTabs, Chapter } from './interactions';
import './project-motion.css';

type Case = {
  project: Project;
  name: string;
  cover: string;
  tags: string;
  article?: string;
};

const work: Case[] = [
  {
    project: company[0],
    name: '工業通訊協定模組',
    cover: 'site/chip-detail',
    tags: 'Moxa  /  C++  /  RTOS',
  },
  {
    project: company[1],
    name: '韌體維護與問題排查',
    cover: 'site/port-detail',
    tags: 'Moxa  /  Embedded Linux',
  },
  {
    project: company[2],
    name: 'Moxa RD Festival',
    cover: 'articles/rd-festival',
    tags: 'Moxa  /  Event Planning',
    article: 'rd-festival',
  },
];
const personal: Case[] = [
  {
    project: mqtt,
    name: 'MQTT Broker Mesh',
    cover: 'site/network',
    tags: 'ESP32  /  Zephyr  /  MQTT',
    article: 'mqtt-broker-mesh',
  },
  {
    project: rostarly,
    name: 'Rostarly 自動排班系統',
    cover: 'site/rostarly',
    tags: 'SaaS  /  AI Agent  /  Cloud Run',
    article: 'rostarly-scheduling',
  },
  {
    project: game,
    name: 'AI 協作遊戲開發',
    cover: 'site/ember',
    tags: 'Godot  /  Blender  /  AI',
  },
];

const categories = [
  { label: '公司專案', hash: '#projects/company', cases: work },
  { label: '個人專案', hash: '#projects/personal', cases: personal },
];

function ProjectDetails({ item, onClose }: { item: Case; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { project, article } = item;
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="case-dialog"
      aria-labelledby="case-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article>
        <div className="case-tools">
          <small>{item.tags}</small>
          <button onClick={onClose} aria-label="關閉專案">
            <X />
          </button>
        </div>
        <h2 id="case-title">{project.title}</h2>
        <p>{project.overview}</p>
        <dl>
          {project.responsibilities.map(([label, description]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        {project === rostarly && <SchedulingDemo />}
        {project === game ? (
          <GameShowcase onRead={onClose} />
        ) : (
          <div className="case-links">
            {project === mqtt && (
              <>
                <a target="_blank" rel="noopener" href={mqttLinks.github}>
                  GitHub <ExternalLink />
                </a>
                <a target="_blank" rel="noopener" href={mqttLinks.linkedin}>
                  LinkedIn <ExternalLink />
                </a>
              </>
            )}
            {article && articles.some(({ slug }) => slug === article) && (
              <a href={'#articles/' + article} onClick={onClose}>
                閱讀相關文章 <ArrowUpRight />
              </a>
            )}
          </div>
        )}
      </article>
    </dialog>
  );
}

export default function Projects({
  hash,
  onSelect,
}: {
  hash: string;
  onSelect: (hash: string) => void;
}) {
  const [item, setItem] = useState<Case>();
  const selected = Math.max(
    0,
    categories.findIndex((entry) => entry.hash === hash),
  );

  return (
    <section id="projects" className="site-section projects-section">
      <Chapter number="03" en="Projects">
        專案作品
      </Chapter>
      <DirectionAwareTabs
        labels={categories.map(({ label }) => label)}
        selected={selected}
        onSelect={(index) => onSelect(categories[index].hash)}
      >
        {/* Keep each button mounted while its cover and text transition independently. */}
        {categories[selected].cases.map((entry, index) => (
          <button
            key={index}
            className="case"
            onClick={() => setItem(entry)}
            aria-haspopup="dialog"
          >
            <CardSpotlight cover={entry.cover} fromRight={selected === 1} order={index}>
              <img
                width="640"
                height="400"
                alt=""
                src={'/assets/' + entry.cover + (entry.project === company[2] ? '.jpg' : '.webp')}
              />
              {entry.project === company[0] && <ProjectSignal type="chip" />}
              {entry.project === mqtt && <ProjectSignal type="network" />}
            </CardSpotlight>
            <span className="case-meta" key={entry.name}>
              <small>{entry.tags}</small>
              <span className="case-title">
                {entry.name}
                <span className="case-arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </span>
              <span className="case-overview">{entry.project.overview}</span>
            </span>
          </button>
        ))}
      </DirectionAwareTabs>
      {item && <ProjectDetails item={item} onClose={() => setItem(undefined)} />}
    </section>
  );
}
