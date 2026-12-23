import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, ExternalLink, X } from 'lucide-react';
import covers from './covers.json';
import { useLanguage } from '../language';
import { useProfile, mqttLinks, type Project } from '../profile';
import MqttResults from '../MqttResults';
import ProjectScope from '../ProjectScope';
import GameShowcase from '../GameShowcase';
import SchedulingDemo from '../village/SchedulingDemo';
import { articles } from '../village/articles';
import ProjectSignal from './ProjectSignal';
import { CardSpotlight, DirectionAwareTabs, Chapter } from './interactions';
import './project-motion.css';

type Case = {
  project: Project;
  name: string;
  cover: keyof typeof covers;
  tags: string;
  skills: [string, string];
  highlight: ReactNode;
  article?: string;
};

function useCategories() {
  const { t, en } = useLanguage();
  const { company, mqtt, rostarly, game } = useProfile();
  const work: Case[] = [
    {
      project: company[0],
      name: t('新產品研發｜工業通訊韌體', 'New product development'),
      cover: 'site/chip-detail',
      tags: 'Moxa  /  C++  /  RTOS',
      skills: [t('架構設計', 'Architecture'), t('跨團隊協作', 'Coordination')],
      highlight: en ? (
        <>
          Design <strong>industrial communications firmware</strong> across product lines.
          Coordinate scope, architecture and release schedules with product managers, front-end
          engineers and QA.
        </>
      ) : (
        <>
          負責多款產品的<strong>通訊協定模組與韌體架構設計</strong>，與 PM、前端及 QA
          協調功能規格、開發順序及整合時程，從需求評估到產品驗證全程參與。
        </>
      ),
    },
    {
      project: company[1],
      name: t('既有產品維護與客製化', 'Firmware support and customization'),
      cover: 'site/port-detail',
      tags: 'Moxa  /  Embedded Linux',
      skills: [t('現場問題分析', 'Field support'), t('技術決策', 'Planning')],
      highlight: en ? (
        <>
          Compare field reports with the product’s intended use and specifications.{' '}
          <strong>Choose a fix or custom solution</strong> and plan delivery around compatibility
          and validation needs.
        </>
      ) : (
        <>
          從產品原始設計、規格與客戶現場需求判斷問題成因，<strong>決定修復或客製方案</strong>
          ，依相容性風險與驗證範圍評估交期。
        </>
      ),
    },
    {
      project: company[2],
      name: 'Moxa RD Festival',
      cover: 'articles/rd-festival',
      tags: 'Moxa  /  Event Planning',
      skills: [t('團隊領導', 'Leadership'), t('專案管理', 'Project management')],
      highlight: en ? (
        <>
          <strong>Led Moxa’s annual R&D festival</strong> across departments, directing exhibits,
          technical talks, staffing and budget.
        </>
      ) : (
        <>
          擔任年度研發盛會總召，<strong>帶領跨部門團隊</strong>
          規劃成果展與技術議程，統籌預算、人力及現場執行。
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
      skills: [t('分散式系統', 'Distributed systems'), t('容錯設計', 'Fault tolerance')],
      highlight: en ? (
        <>
          Built a <strong>distributed MQTT broker network</strong> for Linux and embedded devices
          with cross-node routing, load balancing and automatic failover.
        </>
      ) : (
        <>
          設計可在 Linux 和嵌入式設備運行的<strong>分散式 MQTT 架構</strong>
          ，整合跨節點訊息轉送、動態負載平衡與故障復原。
        </>
      ),
      article: 'mqtt-broker-mesh',
    },
    {
      project: rostarly,
      name: t('Rostarly 自動排班系統', 'Rostarly shift scheduling'),
      cover: 'site/rostarly',
      tags: 'SaaS  /  AI Agent  /  Cloud Run',
      skills: [t('產品開發', 'Product design'), t('排班演算法', 'Scheduling')],
      highlight: en ? (
        <>
          Developed a <strong>clinic scheduling service</strong> from requirements to deployment,
          combining a local scheduling engine, staffing checks and AI-assisted shift changes.
        </>
      ) : (
        <>
          從診所需求訪談到雲端部署，獨立開發<strong>排班 SaaS</strong>，整合本機排班引擎、AI
          調班與人力缺口分析。
        </>
      ),
      article: 'rostarly-scheduling',
    },
    {
      project: game,
      name: t('AI 協作遊戲開發', 'AI-assisted game development'),
      cover: 'site/ember',
      tags: 'Godot  /  Blender  /  AI',
      skills: [t('遊戲開發', 'Game design'), t('工具整合', 'Tooling')],
      highlight: en ? (
        <>
          Built an <strong>AI-assisted production workflow</strong> for Ember Souls, covering
          gameplay, 3D assets and automated testing in Godot and Blender.
        </>
      ) : (
        <>
          開發《Ember Souls》，串接 Godot 與 Blender，建立涵蓋
          <strong>玩法設計、美術製作與自動化驗證</strong>的 AI 協作流程。
        </>
      ),
    },
  ];

  return [
    { label: t('公司專案', 'Company'), hash: '#projects/company', cases: work },
    { label: t('個人專案', 'Personal'), hash: '#projects/personal', cases: personal },
  ];
}

function ProjectDetails({ item, onClose }: { item: Case; onClose: () => void }) {
  const { t } = useLanguage();
  const { game, mqtt, rostarly } = useProfile();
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
          <button onClick={onClose} aria-label={t('關閉專案', 'Close project')}>
            <X />
          </button>
        </div>
        <h2 id="case-title">{project.title}</h2>
        <p>{project.overview}</p>
        <ProjectScope project={project} />
        {project === mqtt && <MqttResults />}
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
                {t('閱讀相關文章', 'Read article')} <ArrowUpRight />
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
  const { company, mqtt } = useProfile();
  const categories = useCategories();
  const [item, setItem] = useState<number>();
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
            onClick={() => setItem(index)}
            aria-haspopup="dialog"
          >
            <CardSpotlight
              cover={entry.cover}
              preview={covers[entry.cover].preview}
              fromRight={selected === 1}
              order={index}
            >
              <picture>
                <source
                  type="image/avif"
                  srcSet={covers[entry.cover].srcSet}
                  sizes={`(max-width: 720px) min(88vw, 530px), (max-width: 1000px) 29vw, ${index === 0 ? 'min(45vw, 690px)' : 'min(32vw, 448px)'}`}
                />
                <img
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  width="640"
                  height="400"
                  alt=""
                  src={covers[entry.cover].original}
                />
              </picture>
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
      {item !== undefined && (
        <ProjectDetails
          item={categories[selected].cases[item]}
          onClose={() => setItem(undefined)}
        />
      )}
    </section>
  );
}
