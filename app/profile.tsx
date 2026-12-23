import { chinese, english, useLanguage } from './language';
import {
  AudioLines,
  CalendarDays,
  CloudUpload,
  Cpu,
  Gamepad2,
  GitFork,
  MessagesSquare,
  Network as NetworkIcon,
  ScanSearch,
  UsersRound,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';

import { buildTools, platforms, protocols } from './technologies';

export const moxaStart = { year: 2023, month: 1 };

export function moxaTenureAt(date: Date, en: boolean) {
  const parts = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const total = (year - moxaStart.year) * 12 + month - moxaStart.month;
  const years = Math.floor(total / 12);
  const months = total % 12;
  if (en) {
    return [years && `${years} yr`, months && `${months} mo`].filter(Boolean).join(' ') || '< 1 mo';
  }
  return (
    [years && `${years} 年`, months && `${months} 個月`].filter(Boolean).join(' ') || '未滿 1 個月'
  );
}

type Skill = {
  title: string;
  summary: string;
  icon: LucideIcon;
  tools: string[];
  listLabel?: string;
  detail: string;
  examples: [string, string][];
};

export type Project = {
  title: string;
  icon: LucideIcon;
  overview: React.ReactNode;
  responsibilities: [string, string][];
  examples?: [string, string][];
};

export const mqttLinks = {
  github: 'https://github.com/judadao/mqtt_field_bridge_app',
  linkedin:
    'https://www.linkedin.com/posts/tatao-ju_mqtt-iot-embeddedsystems-share-7476474415333941248-bGhB/',
};

function createProfile(en: boolean) {
  const t = en ? english : chinese;
  const moxaPeriod = `${moxaStart.year}.${String(moxaStart.month).padStart(2, '0')} – ${t('至今', 'Present')}`;

  const skillGroups: { name: string; period?: string; items: Skill[] }[] = [
    {
      name: 'Moxa',
      period: moxaPeriod,
      items: [
        {
          title: t('嵌入式軟體', 'Embedded software'),
          summary: t(
            '設計嵌入式軟體架構，在有限的運算與記憶體資源下兼顧高速傳輸與長期穩定性。',
            'Design embedded software for sustained high throughput and reliable operation on devices with limited processing power and memory.',
          ),
          examples: [
            [
              t('高速資料傳輸', 'High-throughput data flow'),
              t('調整封包收發與解析的執行緒分工，減少各階段的等待時間。透過長時間高負載測試，追蹤傳輸量與回應延遲。', 'Distribute packet I/O and parsing across threads to reduce wait times. Track throughput and latency under sustained load.'),
            ],
            [
              t('資源配置與穩定性', 'Memory and stability'),
              t('評估多項通訊任務同時運作時的記憶體峰值，依平台資源調整執行緒數量與記憶體配置，降低碎片化與資源耗盡的風險。', 'Measure peak memory use across concurrent communication tasks. Tune thread counts and memory allocation for each platform to reduce fragmentation and the risk of resource exhaustion.'),
            ],
          ],
          icon: Cpu,
          tools: ['C', 'C++', ...platforms],
          detail: t(
            '以 C 和 C++ 設計工業設備的嵌入式軟體架構，依平台的運算能力與可用記憶體規劃資料流和執行緒分工，兼顧高速傳輸與長期穩定性。',
            'Design embedded software in C and C++ for industrial devices. Tailor data flow and threading to each platform’s processing power and memory to sustain high throughput and reliable operation.',
          ),
        },
        {
          title: t('工業通訊協定', 'Industrial protocols'),
          summary: t(
            '制定通訊協定模組規格，設計封包收發、解析流程與應用層介面，規劃執行緒分工。',
            'Define protocol behavior, implement packet I/O and parsing, and design interfaces between firmware and applications.',
          ),
          examples: [
            [
              t('新舊產品協定開發', 'Protocol implementation'),
              t('為新產品實作 Modbus TCP、MQTT、SNMP 等通訊協定，並依既有機種的設計規格與客戶需求，維護及擴充協定功能。', 'Implement Modbus TCP, MQTT and SNMP for new products. Maintain and extend protocol support on existing devices according to product specifications and customer needs.'),
            ],
            [
              t('前端整合', 'Front-end integration'),
              t('與前端團隊透過 RESTful API 串接韌體功能，依操作流程確認請求格式、回傳資料與異常處理方式。', 'Integrate firmware features with the front end through RESTful APIs. Review request formats, response data and error handling with front-end engineers for each workflow.'),
            ],
          ],
          icon: NetworkIcon,
          tools: protocols,
          detail: t(
            '負責新舊產品的通訊協定開發與維護，與前端團隊串接 RESTful API。依高速傳輸需求設計模組架構，調整執行緒分工。',
            'Implement and maintain protocols for new and existing devices, integrate RESTful APIs with the front end, and tune module architecture and threading for high throughput.',
          ),
        },
        {
          title: t('開發、測試與驗證', 'Development, testing and validation'),
          summary: t(
            '依產品規格設計測試案例，開發自動化測試，驗證韌體修改及其對既有功能的影響。',
            'Design test cases from product specifications and develop automated tests to verify firmware changes and catch regressions.',
          ),
          examples: [
            [
              t('自動化測試開發', 'Test automation'),
              t('針對通訊協定的正常流程與異常處理撰寫單元測試，用 YAML 設定 GitLab CI/CD，自動建置韌體並執行測試。', 'Write unit tests for protocol behavior and error handling. Configure GitLab CI/CD in YAML to build firmware and run the tests automatically.'),
            ],
            [
              t('AI 輔助測試', 'AI-assisted testing'),
              t('整合前用 AI 協助檢查程式變更、分析測試失敗原因，修正後重跑單元測試。也能透過 MCP 串接測試工具。', 'I use AI to review changes and diagnose failures before integration, then rerun unit tests to verify fixes. I also integrate testing tools via MCP.'),
            ],
            [
              t('Docker 本機自動化', 'Local automation with Docker'),
              t('編寫腳本自動啟動容器、掛載專案並執行編譯，縮短從修改程式到取得建置結果的時間。', 'Script container startup, project mounts and compilation to shorten the local development cycle.'),
            ],
          ],
          icon: CloudUpload,
          tools: buildTools,
          detail: t(
            '依產品規格開發自動化測試，涵蓋正常操作與異常處理。透過 GitLab CI/CD 執行單元測試，與 QA 驗證跨模組行為，確認修改後既有功能仍符合規格。',
            'Develop automated tests for normal operation and error handling based on product specifications. Run unit tests in GitLab CI/CD and verify cross-module behavior and regressions with QA.',
          ),
        },
        {
          title: t('溝通協作', 'Communication and collaboration'),
          summary: t(
            '與 PM、前端及 QA 釐清需求，協調各版本的功能範圍、驗收條件和交付時程。',
            'I work with product managers, front-end engineers and QA to agree on release scope, acceptance criteria and delivery dates.',
          ),
          icon: MessagesSquare,
          tools: en ? ['Scope', 'Specs', 'Scheduling'] : ['需求釐清', '規格討論', '時程協調'],
          listLabel: t('溝通協作重點', 'Areas of collaboration'),
          examples: [
            [
              t('規格異動', 'Changing requirements'),
              t('和 PM 確認哪些需求要納入本版，再與前端、QA 核對操作流程及驗收條件。', 'Agree on release scope with product managers, then review user workflows and acceptance criteria with front-end engineers and QA.'),
            ],
            [
              t('客製交期', 'Custom releases'),
              t('依客戶現場影響排定優先順序，和開發、測試團隊確認修改工時與可用資源，提出可行交期。', 'Prioritize by customer impact and agree on a delivery date based on engineering effort and test capacity.'),
            ],
          ],
          detail: t(
            '與 PM 釐清客戶需求，和前端及 QA 確認操作流程與驗收條件。規格變動時，依模組相依性和測試資源，協調各團隊的開發順序與交付時程。',
            'I clarify customer needs with product managers and agree on workflows and acceptance criteria with front-end engineers and QA. When specifications change, we adjust the development sequence and delivery dates around dependencies and testing capacity.',
          ),
        },
      ],
    },
    {
      name: t('學術研究', 'Academic research'),
      items: [
        {
          title: t('人工智慧學術背景', 'Academic background in AI'),
          summary: t(
            '研究低資源語音辨識與自然語言處理，參與台語辨識平台及多輪對話機器人開發。',
            'Studied low-resource speech recognition and natural language processing, including Taiwanese Hokkien recognition and multi-turn dialogue.',
          ),
          examples: [
            [
              t('台語語音辨識', 'Taiwanese Hokkien speech recognition'),
              t('碩士期間以 PyTorch 研究自我訓練方法，搭配大量未標註語音與少量標註資料進行模型微調。', 'Studied self-training in PyTorch using unlabeled speech and a small labeled dataset for fine-tuning during graduate research.'),
            ],
            [
              t('多輪對話', 'Multi-turn dialogue'),
              t('參與中正大學高齡跨域創新研究中心計畫，開發可與長者持續對話的陪伴型聊天機器人。', 'Helped develop a companion chatbot for older adults in a multi-turn dialogue research project at National Chung Cheng University.'),
            ],
          ],
          icon: AudioLines,
          tools: ['Python', 'PyTorch', 'TensorFlow'],
          detail: t(
            '在中正大學研究低資源語音辨識與自然語言處理。大學期間以 TensorFlow 訓練卷積神經網路，整合台語錄音與辨識功能。',
            'Studied low-resource speech recognition and natural language processing at National Chung Cheng University. As an undergraduate, I integrated a TensorFlow CNN into a platform for recording and recognizing Taiwanese Hokkien.',
          ),
        },
      ],
    },
  ];

  const company: Project[] = [
    {
      title: t(
        '新產品研發｜工業通訊架構與產品整合',
        'New products · Industrial communications architecture',
      ),
      icon: GitFork,
      overview: en ? (
        <>
          Own <strong>industrial protocol modules across multiple embedded products</strong>.
          Design and implement the firmware behind OT features and help define the system
          architecture. Work with product managers, front-end engineers and QA to agree on product
          behavior, integration milestones and release scope.
        </>
      ) : (
        <>
          擔任多款嵌入式產品的<strong>通訊協定模組負責人</strong>，參與工業通訊功能的系統架構決策，負責規格制定、韌體設計與實作。與 PM、前端及 QA 共同決定各版本支援的應用情境、整合順序與交付時程。
        </>
      ),
      responsibilities: [
        [
          t('產品規格', 'Product scope'),
          t(
            '與 PM 從客戶現場的設備組合、資料交換方式和效能需求，判斷各機種能支援的功能與限制。將通訊行為、設定條件及異常處理寫入規格，供前端設計操作流程、QA 制定驗收條件。',
            'Assess which features each model can support based on the devices customers connect, the data they exchange and the performance they need. Specify configuration limits, protocol behavior and error handling so front-end engineers and QA can design workflows and acceptance tests.',
          ),
        ],
        [
          t('系統架構', 'Architecture'),
          t(
            '參與 Modbus 等工業通訊協定的架構設計，與各模組負責人比較不同方案對效能、資源用量及後續擴充的影響。從設備設定、通訊收發到應用層資料更新，界定各模組的職責、介面與異常回報方式。',
            'Design industrial protocol architectures, including Modbus. Compare performance, resource use and extensibility with other module owners. Define responsibilities, interfaces and error reporting across device configuration, protocol I/O and application data updates.',
          ),
        ],
        [
          t('韌體開發', 'Firmware'),
          t(
            '以 C／C++ 實作通訊協定模組。依不同平台的 CPU 與記憶體限制，評估多項功能同時運作時的負載，調整資料處理流程、執行緒分工及資源配置，兼顧傳輸量、回應時間與長時間運行的穩定性。',
            'Implement protocol modules in C and C++. Evaluate how concurrent features share CPU time and memory on each platform. Tune data flow, thread responsibilities and resource allocation for throughput, response time and long-term stability.',
          ),
        ],
        [
          t('跨組協調', 'Release planning'),
          t(
            '與 PM、前端及 QA 拆解各版本的交付內容，確認哪些工作能並行、哪些必須等介面或韌體就緒。規格異動時，評估受影響的模組、開發工時與測試範圍，重新協調人力、測試資源與整合時程。',
            'Plan each release with product managers, front-end engineers and QA. Identify work that can proceed in parallel and work that depends on an interface or firmware build. When specifications change, reassess engineering effort, test coverage, staffing and integration dates.',
          ),
        ],
        [
          t('整合驗證', 'Validation'),
          t(
            '依通訊規格開發單元測試，納入 GitLab CI/CD 自動執行，整合前以 AI 輔助分析測試失敗原因。與 QA 核對前端設定及設備通訊行為，追查長時間高負載下的異常，完成跨模組回歸測試。',
            'Develop unit tests from protocol specifications and run them in GitLab CI/CD. Use AI to investigate failures before integration. Work with QA to verify device behavior against UI settings, trace faults under sustained load and run cross-module regression tests.',
          ),
        ],
      ],
      examples: [
        [
          t('資源受限的嵌入式系統如何維持高速傳輸', 'Sustaining throughput on resource-constrained devices'),
          t(
            '封包收發與解析共用執行緒時，耗時的解析工作會拖慢後續收發。拆分執行緒能減少等待，卻也增加記憶體需求。依各機種的可用資源與通訊負載調整分工，追蹤記憶體峰值與碎片化情形，再以長時間高負載測試驗證傳輸量、回應時間及運作穩定性。',
            'When packet I/O and parsing share a thread, a slow parsing step can delay subsequent transfers. Separate threads reduce waiting but require more memory. I tailored the threading model to each device’s workload and memory budget, tracked peak usage and fragmentation, and tested throughput, latency and stability under sustained load.',
          ),
        ],
      ],
    },
    {
      title: t(
        '既有產品維護｜技術決策與客製化交付',
        'Existing products · Engineering support and custom releases',
      ),
      icon: ScanSearch,
      overview: en ? (
        <>
          Manage <strong>field issues, firmware maintenance and custom development</strong> for
          existing products. Assess how customer needs fit the product’s original design, decide
          what should change and plan releases that preserve compatibility with existing deployments.
        </>
      ) : (
        <>
          負責既有產品的<strong>客戶問題分析、韌體維護與客製化開發</strong>
          。釐清客戶需求與產品原始設計的落差，快速判斷處理方向，決定變更範圍與交付時程，兼顧現場需求及既有系統的穩定性。
        </>
      ),
      responsibilities: [
        [
          t('需求判讀', 'Customer needs'),
          t(
            '與支援團隊還原客戶的應用情境，對照產品規格、現場設定與實際行為，區分韌體缺陷、部署環境差異及超出原設計範圍的需求。依受影響的作業與急迫性決定處理優先順序。',
            'Reconstruct the customer’s workflow with support. Compare observed behavior with the specification and deployment settings to distinguish firmware defects, environmental issues and needs beyond the original design. Prioritize by operational impact and urgency.',
          ),
        ],
        [
          t('技術決策', 'Technical scope'),
          t(
            '依產品定位與原始設計目的，釐清既有客戶依賴哪些功能與行為。與 PM 評估能否透過現有設定滿足需求，若需修改，則依架構相依性、相容性、效能與長期維護成本，決定調整標準韌體或提供客製版本。',
            'Identify which behaviors existing customers rely on and review the product’s intended use with product managers. Determine whether a configuration change is enough. If firmware changes are needed, weigh dependencies, compatibility, performance and maintenance costs when choosing between a standard release and a custom build.',
          ),
        ],
        [
          t('時程規劃', 'Delivery planning'),
          t(
            '依現場急迫性與變更影響範圍，估算開發、整合和回歸測試所需時間。與相關團隊協調測試資源及交付時程，讓客戶盡早取得符合使用需求且完成驗證的版本。',
            'Estimate development, integration and regression testing effort from the scope of the change. Coordinate test resources and release dates around the urgency of the customer’s situation and the checks required for delivery.',
          ),
        ],
        [
          t('品質控管', 'Validation'),
          t(
            '依客戶使用情境驗證修復成效及客製功能，並針對受影響的模組執行回歸測試，確認更新後仍能沿用既有設定與操作流程。',
            'Verify fixes and custom features in the customer’s workflow. Run regression tests across affected modules to confirm that existing configurations and operating procedures still work after the update.',
          ),
        ],
      ],
    },
    {
      title: t('Moxa RD Festival｜年度研發研討會總召', 'Moxa RD Festival · Lead organizer'),
      icon: UsersRound,
      overview: en ? (
        <>
          Led <strong>Moxa’s annual R&D exhibition and technical conference</strong> across
          departments. Directed the program, budget, staffing and event operations. Attendees gave
          the event high marks.
        </>
      ) : (
        <>
          擔任公司年度研發盛會總召，<strong>帶領跨部門團隊籌辦研發成果展與技術研討會</strong>
          ，負責議程規劃、預算、人力與現場執行。活動獲得與會同仁高度好評。
        </>
      ),
      responsibilities: [
        [
          t('內容策劃', 'Program design'),
          t(
            '整合各部門年度研發成果，規劃展區主題與技術演講，讓工程團隊交流設計思路與實作經驗。',
            'Organized the year’s research and engineering work into exhibits and talks where teams could share design decisions and practical lessons.',
          ),
        ],
        [
          t('團隊協調', 'Team leadership'),
          t(
            '協調參展部門、講者與工作人員的需求，排除場次、人力和場地衝突。',
            'Coordinated exhibitors, speakers and event staff to resolve scheduling, staffing and venue conflicts.',
          ),
        ],
        [
          t('專案管理', 'Event operations'),
          t(
            '管理籌備時程與活動預算，依各展區和場次調度人力，追蹤展品、議程及場地進度至活動當日。',
            'Managed the schedule and budget, allocated staff across exhibits and sessions, and tracked preparations through event day.',
          ),
        ],
      ],
    },
  ];

  const mqtt: Project = {
    title: 'Decentralized MQTT Broker Mesh',
    icon: Waypoints,
    overview: en ? (
      <>
        Designed and open-sourced a{' '}
        <strong>distributed MQTT system for Linux and embedded devices</strong>. Devices connect to
        a nearby broker and exchange data across a peer network that shares routing and connection
        capacity.
      </>
    ) : (
      <>
        設計並開源<strong>跨 Linux 與嵌入式平台的分散式 MQTT 訊息系統</strong>。多個 Broker 透過 P2P
        網路共享訊息路由與連線容量，讓現場設備能連到就近的 Broker，跨節點交換資料。
      </>
    ),
    responsibilities: [
      [
        t('網路架構', 'Mesh routing'),
        t(
          '每個節點都執行本機 Broker，透過點對點橋接同步訂閱資訊。感測器連到 A 發布溫度，即使監控端訂閱的是 D，Mesh 也會依主題將訊息轉送到 D。',
          'Each node runs a local broker. Peer links share subscription information so a sensor publishing temperature at A can reach a dashboard subscribed at D.',
        ),
      ],
      [
        t('容量管理', 'Capacity'),
        t(
          '分別處理連線數和主題訂閱表兩種上限。當首選 Broker 已滿，新連線或訂閱可改由仍有容量的節點承接，避免單一節點滿載時其他設備的資源閒置。',
          'Connection slots and topic entries can fill independently. When the preferred broker reaches either limit, other nodes can accept new clients or subscriptions using their remaining capacity.',
        ),
      ],
      [
        t('故障復原', 'Recovery'),
        t(
          '主連接埠中斷時，用戶端先重試原連線。若重試失敗，就改連同一節點的備援入口，由它將發布與訂閱請求轉入 Mesh，沿用原有主題。',
          'If the primary listener fails, clients retry it first. They can then reconnect through a separate ingress on the same device, which forwards publish and subscribe requests to the mesh using the original topics.',
        ),
      ],
      [
        t('傳輸可靠性', 'Delivery'),
        t(
          '節點間以 TCP 傳輸，依來源與序號過濾重複訊息。下一跳暫時不可達時，以固定容量的記憶體佇列暫存 QoS 1、2 訊息。切換期間仍在途的 QoS 0 訊息可能遺失。',
          'Peers use TCP and discard duplicates by origin and sequence number. A bounded queue holds routed QoS 1 and 2 publishes while a known next hop is unavailable. In-flight QoS 0 messages can be lost during failover.',
        ),
      ],
      [
        t('嵌入式部署', 'Deployment'),
        t(
          '在六台執行 Zephyr RTOS 的 ESP32 上驗證跨節點傳輸和故障切換，涵蓋四台 Wi-Fi 與兩台 W5500 乙太網路設備。Linux 環境則用於可重複的負載與復原測試。',
          'Verified messaging and failover on six ESP32 boards running Zephyr RTOS, four over Wi-Fi and two over W5500 Ethernet. Used Linux for repeatable load and recovery benchmarks.',
        ),
      ],
    ],
  };

  const rostarly: Project = {
    title: t('Rostarly｜診所排班 SaaS', 'Rostarly · Clinic scheduling SaaS'),
    icon: CalendarDays,
    overview: en ? (
      <>
        Built a <strong>scheduling service for physical therapy clinics</strong> from initial
        interviews through cloud deployment. Designed the scheduling engine and AI assistant for
        monthly planning and day-to-day shift changes.
      </>
    ) : (
      <>
        獨立開發<strong>物理治療診所的排班管理服務</strong>，負責需求訪談、排班演算法、AI
        助理整合與雲端部署，支援從月班表規劃到臨時調班的日常作業。
      </>
    ),
    responsibilities: [
      [
        t('需求建模', 'Rule design'),
        t(
          '與物理治療診所主管訪談，將門診人力、治療師預休、工時上限與班次間休息時間轉成排班規則。區分必須滿足的限制與可調整的排班偏好，讓主管決定優先順序。',
          'Worked with a clinic manager to model coverage, requested leave, working hours and rest between shifts. Separated mandatory rules from scheduling preferences so managers can set priorities.',
        ),
      ],
      [
        t('排班引擎', 'Scheduling'),
        t(
          '本機引擎保留已核准的預休，依各時段需求分配班次，檢查人力缺口並比較多套可行班表。關閉 AI Boost 也能獨立完成整月排班。',
          'The local engine protects time off, assigns shifts by session, flags gaps in coverage and compares feasible schedules. It can plan a full month with AI Boost off.',
        ),
      ],
      [
        t('審核與版本', 'Review'),
        t(
          '並排呈現原班表與建議結果，標示每人每週的班次、工時變化及違規提醒。主管確認後才套用，系統保留原版本供還原。',
          'Managers compare the proposed and original rosters side by side, review weekly shifts, hours and warnings, then decide whether to apply the changes. The previous version remains available for rollback.',
        ),
      ],
      [
        t('AI Agent', 'AI agent'),
        t(
          '主管可用自然語言要求調班。助理釐清日期、對象和限制後，交由同一套排班引擎試算，列出受影響的班次供確認。',
          'An assistant clarifies who needs a change, when and under which constraints. The same scheduling engine evaluates the request and shows the affected shifts for approval.',
        ),
      ],
      [
        t('雲端服務', 'Deployment'),
        t(
          '完成網域與 DNS 設定、Google Cloud Run 部署及 Google OAuth 串接，支援帳號註冊與登入。',
          'Configured the domain and DNS, deployed the SaaS application to Google Cloud Run and integrated Google OAuth for sign-up and login.',
        ),
      ],
    ],
  };

  const game: Project = {
    title: t(
      'Ember Souls｜遊戲開發與 AI 工具整合',
      'Ember Souls · Game development and AI tooling',
    ),
    icon: Gamepad2,
    overview: en ? (
      <>
        Developed Ember Souls in Godot and Blender, spanning{' '}
        <strong>gameplay systems, 3D art, developer tools and integration testing</strong>.
        Integrated AI tools into production to iterate on designs and verify changes.
      </>
    ) : (
      <>
        以 Godot 和 Blender 開發《Ember Souls》，涵蓋
        <strong>玩法與系統設計、3D 美術製作、開發工具及整合測試</strong>。將 AI
        協作納入製作流程，讓設計修改能逐步實作並反覆驗證。
      </>
    ),
    responsibilities: [
      [
        t('遊戲設計', 'Game design'),
        t(
          '依玩家操作流程規劃遊戲機制，定義角色互動、道具、背包與裝備系統之間的狀態變化。',
          'Designed gameplay around player actions and defined how character interactions, items, inventory and equipment share state.',
        ),
      ],
      [
        t('製作流程', 'Production'),
        t(
          '將玩法、系統及美術需求拆成可驗收的開發任務，規劃相依順序、修改範圍與完成條件。',
          'Broke gameplay, systems and art into testable tasks with clear dependencies, scope and acceptance criteria.',
        ),
      ],
      [
        t('工具開發', 'Tooling'),
        t(
          '整合開源工具與 Blender 外掛，讓 AI 直接呼叫模型調整與美術製作工具，減少重複操作。',
          'Integrated open-source tools and Blender add-ons so AI assistants can repeat and refine modeling operations directly.',
        ),
      ],
      [
        t('整合驗證', 'Validation'),
        t(
          '在 Godot 串接自動測試與畫面擷取，透過網頁比對修改前後的結果，並將常見錯誤納入回歸測試。',
          'Automated tests and screenshots in Godot, compared visual changes in a browser and added regression checks for recurring bugs.',
        ),
      ],
    ],
  };

  const history = [
    {
      period: moxaPeriod,
      name: 'Moxa Inc.',
      role: 'Software Engineer R&D',
      detail: t(
        '負責工業通訊韌體，與 PM、前端及 QA 規劃新產品的功能、架構和交付時程，也為既有機種排查現場問題、評估客製需求。',
        'I design industrial communications firmware and plan releases with product managers, front-end engineers and QA. I also diagnose field issues and evaluate custom changes for existing devices.',
      ),
    },
    {
      period: '2020 – 2022',
      name: t('國立中正大學', 'National Chung Cheng University'),
      role: t('資訊工程碩士', 'M.S. in Computer Science and Information Engineering'),
      detail: t(
        '以 PyTorch 研究低資源語音辨識。',
        'I used PyTorch to study speech recognition for languages with limited training data.',
      ),
    },
    {
      period: '2019.07 – 09',
      name: t('中央研究院', 'Academia Sinica'),
      role: t('實習生', 'Intern'),
      detail: t('開發語音辨識網頁應用程式。', 'I built web applications for speech recognition.'),
    },
    {
      period: '2015 – 2020',
      name: t('長庚大學', 'Chang Gung University'),
      role: t('資訊工程學士', 'B.S. in Computer Science and Information Engineering'),
      detail: t(
        '實作 ARM 嵌入式系統和語音辨識專案。',
        'I built ARM-based embedded systems and speech recognition projects.',
      ),
    },
  ];

  return { moxaPeriod, history, skillGroups, company, game, mqtt, rostarly };
}

const zhProfile = createProfile(false);
const enProfile = createProfile(true);

export function useProfile() {
  return useLanguage().en ? enProfile : zhProfile;
}
