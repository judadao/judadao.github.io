import data from './articles.json';

export const articlesTitle = '技術研究文章以及心得';
export const collections = data.collections;
export type Collection = (typeof collections)[number];
export type Article = {
  slug: string;
  collection: string;
  categories: string[];
  publishedAt: string;
  title: string;
  summary: string;
  links?: { label: string; url: string }[];
  sections: { heading: string; paragraphs: string[] }[];
};

export const articles: Article[] = [...data.articles].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
);
export const godotArticle = articles.find(({ slug }) => slug === 'godot-ai');
export const collectionPath = (id: string) => (id === 'life' ? '#life' : '#articles/tech');

// Keep local assets keyed by permanent slugs, independent of edits to the text.
type Illustration = { file: string; label: string; caption: string; width: number; height: number };
export const illustrations: Partial<Record<string, Illustration[]>> = {
  'rd-festival': [
    {
      file: 'rd-festival.jpg',
      label: '活動合照',
      caption: 'Moxa RD Festival 結束後，和參與研討會的同事一起合影。',
      width: 800,
      height: 532,
    },
  ],
  'go-moxa-assistant': [
    {
      file: 'go-moxa-cli.png',
      label: '任務清單',
      caption: '在 CLI 查詢目前的任務，請 AI 比較 moxaA 與 moxaB 的觸發條件和動作。',
      width: 1168,
      height: 825,
    },
    {
      file: 'go-moxa-task-a.png',
      label: '設定 moxaA',
      caption: '從 CLI 選單指定兩台裝置、觸發條件和動作，儲存為 moxaA。',
      width: 1387,
      height: 524,
    },
    {
      file: 'go-moxa-task-b.png',
      label: '設定 moxaB',
      caption: '沿用同一組裝置，改變觸發條件與輸出動作，建立第二個任務 moxaB。',
      width: 1397,
      height: 463,
    },
  ],
  'mqtt-broker-mesh': [
    {
      file: 'mqtt-architecture.png',
      label: '架構圖',
      caption: '以四個節點說明訊息路徑。發布端連到 A，訂閱端從 D 收到相同主題的訊息。',
      width: 902,
      height: 1064,
    },
    {
      file: 'mqtt-recovery.png',
      label: '復原流程',
      caption: 'Broker A 斷線後，用戶端先嘗試重新連線。若 A 仍無回應，就改連可用節點。',
      width: 1348,
      height: 2128,
    },
    {
      file: 'mqtt-sequence.png',
      label: '訊息時序',
      caption: '用戶端切換 Broker 後，其他節點繼續轉送訊息。切換當下仍在傳輸的 QoS 0 訊息可能遺失。',
      width: 1904,
      height: 1335,
    },
  ],
};
