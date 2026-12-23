import {
  AudioLines,
  CalendarDays,
  CircuitBoard,
  CloudUpload,
  Cpu,
  Gamepad2,
  GitFork,
  Network as NetworkIcon,
  ScanSearch,
  UsersRound,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';

export const protocols = ['Modbus TCP', 'MQTT', 'SNMP'];

export const moxaStart = { year: 2023, month: 1 };
export const moxaPeriod = `${moxaStart.year}.${String(moxaStart.month).padStart(2, '0')} – 至今`;

export function moxaTenureAt(date: Date) {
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
  return (
    [years && `${years} 年`, months && `${months} 個月`].filter(Boolean).join(' ') || '未滿 1 個月'
  );
}

export const skillGroups = [
  {
    name: 'Moxa',
    period: moxaPeriod,
    items: [
      {
        title: '嵌入式韌體',
        summary: '依 CPU 與記憶體限制調整韌體架構，驗證設備長時間運作的穩定性。',
        icon: Cpu,
        tools: ['C', 'C++', 'Embedded Linux', 'FreeRTOS'],
        detail: '以 C 和 C++ 開發工業設備韌體，針對硬體資源限制調整系統架構，提升設備運作穩定性。',
      },
      {
        title: '工業通訊協定',
        summary: '設計封包解析流程，調整執行緒分工，縮短高速傳輸時的等待時間。',
        icon: NetworkIcon,
        tools: protocols,
        detail:
          '負責多款產品的通訊協定模組。為滿足高速傳輸需求，設計模組架構並調整執行緒（Thread）配置。',
      },
      {
        title: '建置與部署',
        summary: '維護產品的持續整合與部署流程，支援韌體建置與版本交付。',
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
        summary: '在中正大學研究低資源語音辨識，也曾開發語音辨識網頁。',
        icon: AudioLines,
        tools: ['Python', 'PyTorch', 'TensorFlow', 'Django'],
        detail:
          '在中正大學以 PyTorch 研究低資源語音辨識。大學期間曾用 TensorFlow 和 Django 開發語音辨識網頁。',
      },
      {
        title: 'ESP32 韌體開發',
        summary: '開發輕量化 MQTT Broker，用 6 台 ESP32 實測節點故障切換。',
        icon: CircuitBoard,
        tools: ['ESP32', 'Zephyr', 'MQTT', 'W5500'],
        detail:
          '在 ESP32 上開發輕量化 MQTT Broker，分別透過 Wi-Fi 和 W5500 乙太網路驗證訊息傳輸與故障切換。',
      },
    ],
  },
];

export type Project = {
  title: string;
  icon: LucideIcon;
  overview: React.ReactNode;
  responsibilities: [string, string][];
};

export const company: Project[] = [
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

export const mqtt: Project = {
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

export const rostarly: Project = {
  title: 'Rostarly 自動排班系統',
  icon: CalendarDays,
  overview: (
    <>
      <strong>地端排班引擎就能排出整月班表</strong>
      ，兼顧治療師預休、工時上限與各時段的門診人力需求。
    </>
  ),
  responsibilities: [
    ['地端運算', '依物理治療診所的規則保留預休、檢查人力缺口，無需啟用 AI 就能比較多套可行班表。'],
    [
      'AI Agent',
      '主管可用日常用語提出調班需求，AI 釐清條件後交給地端引擎試算，列出異動供主管確認。',
    ],
    ['雲端部署', '將 SaaS 部署至 Google Cloud Run，串接 Google OAuth 支援註冊與登入。'],
  ],
};

export const game: Project = {
  title: '個人遊戲開發｜AI 協作流程建置',
  icon: Gamepad2,
  overview: (
    <>
      建立<strong>從遊戲設計到整合驗收的協作流程</strong>，讓一次只能處理短任務的 AI
      也能依照規劃逐步做出整款遊戲。
    </>
  ),
  responsibilities: [
    ['需求拆解', '從整體遊戲體驗出發，把玩法、系統和美術需求拆成可逐步驗收的任務。'],
    ['流程設計', '訂出開發順序、每一步能改的範圍和完成條件，讓 AI 分段執行長任務。'],
    ['工具整合', '整合開源專案與 Blender 外掛，把反覆操作的步驟做成 AI 能直接呼叫的工具。'],
    ['整合驗收', '在 Godot 串接自動測試與畫面擷取，透過網頁比對整合結果，把常見錯誤納入後續檢查。'],
  ],
};

export const mqttLinks = {
  github: 'https://github.com/judadao/mqtt_field_bridge_app',
  linkedin:
    'https://www.linkedin.com/posts/tatao-ju_mqtt-iot-embeddedsystems-share-7476474415333941248-bGhB/',
};

export const history = [
  {
    period: moxaPeriod,
    name: 'Moxa Inc.',
    role: 'Software Engineer R&D',
    detail: '負責嵌入式產品的通訊模組，與產品、QA 和前端團隊一起排查客戶現場的問題。',
  },
  {
    period: '2020 – 2022',
    name: '國立中正大學',
    role: '資訊工程碩士',
    detail: '以 PyTorch 研究低資源語音辨識。',
  },
  {
    period: '2019.07 – 09',
    name: '中央研究院',
    role: '實習生',
    detail: '開發語音辨識網頁應用程式。',
  },
  {
    period: '2015 – 2020',
    name: '長庚大學',
    role: '資訊工程學士',
    detail: '實作 ARM 嵌入式系統和語音辨識專案。',
  },
];
