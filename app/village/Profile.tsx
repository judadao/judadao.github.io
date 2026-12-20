import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CircuitBoard,
  CloudUpload,
  CodeXml,
  Cpu,
  ExternalLink,
  FolderOpen,
  Gamepad2,
  GitFork,
  Network as NetworkIcon,
  ScanSearch,
  SquareTerminal,
  UserRound,
  UsersRound,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';
import { Code, Memory, Network, Tools } from './PixelIcons';
import SchedulingDemo from './SchedulingDemo';
import Scene from './Scene';
import { Academy, LatestArticles } from './Academy';
import { articles, articlesTitle, collections, godotArticle } from './articles';
import type { Room } from './models';

type Building = Exclude<Room, 'village'>;

const destinations = {
  guild: { path: '#projects', heading: '專案作品' },
  armory: { path: '#skills', heading: '專業技能' },
  academy: { path: '#articles', heading: articlesTitle },
} as const;

const protocols = ['Modbus TCP', 'MQTT', 'SNMP'];

export const abilities = [
  { title: '程式語言', icon: Code, tools: ['C', 'C++', 'Python'] },
  { title: '通訊協定', icon: Network, tools: protocols },
  { title: '嵌入式', icon: Memory, tools: ['Linux', 'Zephyr', 'FreeRTOS', 'ARM'] },
  { title: '開發工具', icon: Tools, tools: ['Docker', 'CI/CD', 'PyTorch'] },
];

export const moxaStart = { year: 2023, month: 1 };
export const moxaPeriod = `${moxaStart.year}.${String(moxaStart.month).padStart(2, '0')} – 至今`;

const skillGroups = [
  {
    name: 'Moxa',
    period: moxaPeriod,
    items: [
      {
        title: '嵌入式韌體',
        icon: Cpu,
        tools: ['C', 'C++', 'Embedded Linux', 'FreeRTOS'],
        detail: '以 C 和 C++ 開發工業設備韌體，針對硬體資源限制調整系統架構，提升設備運作穩定性。',
      },
      {
        title: '工業通訊協定',
        icon: NetworkIcon,
        tools: protocols,
        detail:
          '負責多款產品的通訊協定模組。為滿足高速傳輸需求，設計模組架構並調整執行緒（Thread）配置。',
      },
      {
        title: '建置與部署',
        icon: CloudUpload,
        tools: ['CI/CD', 'Docker'],
        detail: '維護既有產品的持續整合與部署流程，支援韌體版本的建置與交付。',
      },
    ],
  },
  {
    name: '學術研究與自主開發',
    items: [
      {
        title: '語音辨識與深度學習',
        icon: AudioLines,
        tools: ['Python', 'PyTorch', 'TensorFlow', 'Django'],
        detail:
          '在中正大學以 PyTorch 研究低資源語音辨識。大學期間曾用 TensorFlow 和 Django 開發語音辨識網頁。',
      },
      {
        title: 'ESP32 韌體開發',
        icon: CircuitBoard,
        tools: ['ESP32', 'Zephyr', 'MQTT', 'W5500'],
        detail:
          '在 ESP32 上開發輕量化 MQTT Broker，分別透過 Wi-Fi 和 W5500 乙太網路驗證訊息傳輸與故障切換。',
      },
    ],
  },
];

type Project = {
  title: string;
  icon: LucideIcon;
  overview: React.ReactNode;
  responsibilities: [string, string][];
};

const company: Project[] = [
  {
    title: '新產品開發｜通訊協定模組',
    icon: GitFork,
    overview: (
      <>
        負責新一代產品中部分通訊協定的<strong>規格設計、韌體實作與整合測試</strong>。
      </>
    ),
    responsibilities: [
      ['模組設計', '設計封包收發與解析流程，定義協定模組與應用層的介面。'],
      ['規格制定', '與 PM 確認使用情境，定義訊息格式、傳輸流程與異常處理方式。'],
      ['效能調校', '調整收發與資料處理的執行緒分工，縮短高速傳輸時的等待時間。'],
      ['跨組協作', '與前端及 QA 協調開發順序、人力、測試資源與整合時程。'],
      ['穩定性驗證', '與 QA 進行長時間高負載測試，修正跨模組異常並完成回歸測試。'],
    ],
  },
  {
    title: '既有產品維護｜問題排查與韌體更新',
    icon: ScanSearch,
    overview: (
      <>
        重現客戶回報的設備異常，在舊機種的硬體限制下<strong>修正韌體並驗證穩定性</strong>。
      </>
    ),
    responsibilities: [
      ['現場排查', '與第一線技術支援核對韌體版本、設備設定及觸發問題的操作。'],
      ['根因定位', '比對正常與異常時的執行流程，找出問題所在的模組。'],
      ['資源評估', '評估新功能的 CPU 與記憶體用量，和 PM 確認改版範圍。'],
      ['修復驗證', '依客戶情境驗證修正，完成回歸測試後與支援團隊確認更新時程。'],
    ],
  },
  {
    title: 'Moxa RD Festival｜年度研發研討會總召',
    icon: UsersRound,
    overview: (
      <>
        帶領跨部門團隊籌辦公司年度研發盛會，<strong>獲得與會同仁高度好評</strong>。
      </>
    ),
    responsibilities: [
      ['內容企劃', '與各部門規劃研發成果展，邀請工程師在技術演講中分享解題經驗。'],
      ['跨組協調', '整合參展團隊與講者需求，解決人力和場次衝突。'],
      ['進度管理', '從活動日倒推籌備時程，追蹤展品、議程及場地布置進度。'],
      ['資源調度', '依展區與場次分配活動預算，安排現場人力與支援。'],
    ],
  },
];

const mqtt: Project = {
  title: 'Decentralized MQTT Broker Mesh',
  icon: Waypoints,
  overview: (
    <>
      以<strong>六台 ESP32 實測故障切換</strong>，確認 MQTT Broker 離線後，其他節點能接手傳遞訊息。
    </>
  ),
  responsibilities: [
    ['嵌入式部署', '在 Zephyr RTOS 上實作輕量化 Broker，支援 Wi-Fi 與 W5500 乙太網路。'],
    ['負載平衡', '依節點負載動態分配連線與主題訂閱，分散運算與記憶體用量。'],
    ['故障復原', '模擬節點離線，驗證用戶端能自動切換到可用節點並恢復傳輸。'],
    ['實測結果', '在 ESP32 與 Linux 驗證故障切換。單一 Broker 的吞吐量與 Mosquitto 相當。'],
  ],
};

const rostarly: Project = {
  title: 'Rostarly 自動排班系統',
  icon: CalendarDays,
  overview: (
    <>
      <strong>地端排班引擎就能排出整月班表</strong>，兼顧治療師預休、工時上限與各時段的門診人力需求。
    </>
  ),
  responsibilities: [
    ['地端運算', '依物理治療診所的規則保留預休、檢查人力缺口，無需啟用 AI 就能比較多套可行班表。'],
    ['AI Agent', '主管可用日常用語提出調班需求，AI 釐清條件後交給地端引擎試算，列出異動供主管確認。'],
    ['雲端部署', '將 SaaS 部署至 Google Cloud Run，串接 Google OAuth 支援註冊與登入。'],
  ],
};

const game: Project = {
  title: '個人遊戲開發｜AI 協作流程建置',
  icon: Gamepad2,
  overview: (
    <>
      建立<strong>從遊戲設計到整合驗收的協作流程</strong>，讓一次只能處理短任務的 AI 也能依照規劃逐步做出整款遊戲。
    </>
  ),
  responsibilities: [
    ['需求拆解', '從整體遊戲體驗出發，把玩法、系統和美術需求拆成可逐步驗收的任務。'],
    ['流程設計', '訂出開發順序、每一步能改的範圍和完成條件，讓 AI 分段執行長任務。'],
    ['工具整合', '整合開源專案與 Blender 外掛，把反覆操作的步驟做成 AI 能直接呼叫的工具。'],
    ['整合驗收', '在 Godot 串接自動測試與畫面擷取，透過網頁比對整合結果，把常見錯誤納入後續檢查。'],
  ],
};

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
          <a target="_blank" rel="noopener" href="https://github.com/judadao/mqtt_field_bridge_app">
            GitHub <ExternalLink />
          </a>
          <a
            target="_blank"
            rel="noopener"
            href="https://www.linkedin.com/posts/tatao-ju_mqtt-iot-embeddedsystems-share-7476474415333941248-bGhB/"
          >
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
            <BriefcaseBusiness />
            公司專案
          </button>
          <button aria-pressed={side} onClick={() => selectProject(true)}>
            <CodeXml />
            個人專案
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

  function enter(next: Building) {
    const path = destinations[next].path;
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
  const portfolio = skills || building === 'guild';
  const HeadingIcon = skills ? SquareTerminal : building === 'guild' ? FolderOpen : BookOpen;
  const switchRoom = (
    <>
      {building === 'academy' && (
        <a className="room-link" href="#skills">
          瀏覽技能 <ArrowRight />
        </a>
      )}
      <a className="room-link" href={building === 'guild' ? '#skills' : '#projects'}>
        {building === 'guild' ? '查看技能' : '瀏覽專案'}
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
            <Scene room={building} key={building} />
          </div>
          <nav className="room-nav" aria-label="返回與個人資料">
            <button onClick={() => leave()}>
              <ArrowLeft />
              返回街景
            </button>
            <button onClick={() => leave(true)}>
              <UserRound />
              個人資料
            </button>
            {building !== 'academy' && (
              <a className="room-link catalog-link" href="#articles/tech">
                <BookOpen />
                技術文章目錄
              </a>
            )}
            {switchRoom}
          </nav>
          <section className="journal">
            <header>
              <HeadingIcon className="chapter-mark" />
              <h2 id="room-title">
                {latest
                  ? '文章目錄'
                  : collection.id === 'life'
                    ? collection.name
                    : destinations[building].heading}
              </h2>
              {switchRoom}
            </header>
            {building === 'guild' && (
              <Projects side={route === '#projects/personal'} onSelect={selectProject} />
            )}
            {skills && <Skills />}
            {latest && <LatestArticles />}
            {building === 'academy' && !latest && (
              <Academy key={collection.id} collection={collection} article={article} />
            )}
          </section>
        </div>
      )}
    </dialog>
  );
  return { enter, dialog, building };
}
