import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  skills: [string, string];
  highlight: ReactNode;
  article?: string;
};

const work: Case[] = [
  {
    project: company[0],
    name: '工業通訊協定模組',
    cover: 'site/chip-detail',
    tags: 'Moxa  /  C++  /  RTOS',
    skills: ['韌體架構設計', '效能調校'],
    highlight: (
      <>
        負責多款產品的通訊模組，從規格設計到高負載測試。調整封包收發與資料處理的執行緒分工，
        <strong>縮短高速傳輸時的等待時間</strong>。
      </>
    ),
  },
  {
    project: company[1],
    name: '韌體維護與問題排查',
    cover: 'site/port-detail',
    tags: 'Moxa  /  Embedded Linux',
    skills: ['根因分析', '回歸測試'],
    highlight: (
      <>
        <strong>找出並修復舊機種的韌體異常</strong>
        。依客戶設定重現問題，比對執行流程，再做回歸測試。
      </>
    ),
  },
  {
    project: company[2],
    name: 'Moxa RD Festival',
    cover: 'articles/rd-festival',
    tags: 'Moxa  /  Event Planning',
    skills: ['團隊領導', '專案管理'],
    highlight: (
      <>
        <strong>擔任年度研發盛會總召</strong>，統籌預算與人力，協調各部門的成果展與技術演講。
      </>
    ),
    article: 'rd-festival',
  },
];
const personal: Case[] = [
  {
    project: mqtt,
    name: 'MQTT Broker Mesh',
    cover: 'site/network',
    tags: 'ESP32  /  Zephyr  /  MQTT',
    skills: ['分散式系統', '容錯設計'],
    highlight: (
      <>
        <strong>用 6 台 ESP32 實測故障切換</strong>。隨機關閉部分
        Broker，驗證用戶端能自動連上其他節點並恢復傳訊。
      </>
    ),
    article: 'mqtt-broker-mesh',
  },
  {
    project: rostarly,
    name: 'Rostarly 自動排班系統',
    cover: 'site/rostarly',
    tags: 'SaaS  /  AI Agent  /  Cloud Run',
    skills: ['需求分析', '排班演算法'],
    highlight: (
      <>
        <strong>自動排出整月班表</strong>，兼顧治療師預休、工時和門診人力。主管也能用自然語言調班。
      </>
    ),
    article: 'rostarly-scheduling',
  },
  {
    project: game,
    name: 'AI 協作遊戲開發',
    cover: 'site/ember',
    tags: 'Godot  /  Blender  /  AI',
    skills: ['AI 工具整合', '自動化測試'],
    highlight: (
      <>
        <strong>讓 AI 直接操作 Blender</strong>，並用 Godot 自動測試《Ember
        Souls》的道具拾取與背包同步。
      </>
    ),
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
              <span className="case-skills">
                <entry.project.icon aria-hidden="true" />
                {entry.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </span>
              <span className="case-title">
                {entry.name}
                <span className="case-arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </span>
              <span className="case-overview">{entry.highlight}</span>
              <small>{entry.tags}</small>
            </span>
          </button>
        ))}
      </DirectionAwareTabs>
      {item && <ProjectDetails item={item} onClose={() => setItem(undefined)} />}
    </section>
  );
}
