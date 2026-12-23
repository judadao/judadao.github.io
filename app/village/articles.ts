import { chinese, english, type Translate } from '../language';
import translations from './articles.en.json';
import data from './articles.json';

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
function makeIllustrations(t: Translate): Partial<Record<string, Illustration[]>> {
  return {
    'rd-festival': [
      {
        file: 'rd-festival.jpg',
        label: t('活動合照', 'Group photo'),
        caption: t(
          'Moxa RD Festival 結束後，和參與研討會的同事一起合影。',
          'With colleagues after Moxa RD Festival.',
        ),
        width: 800,
        height: 532,
      },
    ],
    'go-moxa-assistant': [
      {
        file: 'go-moxa-cli.png',
        label: t('任務清單', 'Task list'),
        caption: t(
          '在 CLI 查詢目前的任務，請 AI 比較 moxaA 與 moxaB 的觸發條件和動作。',
          'I asked the CLI assistant to compare the triggers and actions for moxaA and moxaB.',
        ),
        width: 1168,
        height: 825,
      },
      {
        file: 'go-moxa-task-a.png',
        label: t('設定 moxaA', 'Task A'),
        caption: t(
          '從 CLI 選單指定兩台裝置、觸發條件和動作，儲存為 moxaA。',
          'Choosing two devices, a trigger and an action for moxaA in the CLI.',
        ),
        width: 1387,
        height: 524,
      },
      {
        file: 'go-moxa-task-b.png',
        label: t('設定 moxaB', 'Task B'),
        caption: t(
          '沿用同一組裝置，改變觸發條件與輸出動作，建立第二個任務 moxaB。',
          'The second task, moxaB, uses the same devices with a different trigger and output.',
        ),
        width: 1397,
        height: 463,
      },
    ],
    'mqtt-broker-mesh': [
      {
        file: 'mqtt-architecture.png',
        label: t('架構圖', 'Architecture'),
        caption: t(
          '以四個節點說明訊息路徑。發布端連到 A，訂閱端從 D 收到相同主題的訊息。',
          'The publisher connects to A. A subscriber on D receives messages on the same topic.',
        ),
        width: 902,
        height: 1064,
      },
      {
        file: 'mqtt-recovery.png',
        label: t('復原流程', 'Recovery'),
        caption: t(
          'Broker A 斷線後，用戶端先嘗試重新連線。若 A 仍無回應，就改連可用節點。',
          'When broker A goes offline, the client retries A before switching to another available broker.',
        ),
        width: 1348,
        height: 2128,
      },
      {
        file: 'mqtt-sequence.png',
        label: t('訊息時序', 'Sequence'),
        caption: t(
          '用戶端切換 Broker 後，其他節點繼續轉送訊息。切換當下仍在傳輸的 QoS 0 訊息可能遺失。',
          'Other nodes keep forwarding messages when a client switches brokers. QoS 0 messages in flight during the switch may be lost.',
        ),
        width: 1904,
        height: 1335,
      },
    ],
  };
}

export const illustrations = { zh: makeIllustrations(chinese), en: makeIllustrations(english) };

const categories: Record<string, string> = {
  全部: 'All',
  動態消息: 'News',
  遊戲開發: 'Game dev',
  程式設計: 'Programming',
  建置部署: 'Build & deploy',
  'AI 相關': 'AI',
};
export const categoryName = (label: string, t: Translate) => t(label, categories[label] ?? label);

const sources: Record<string, string> = {
  'Modbus TCP/IP 實作指南': 'Modbus TCP/IP implementation guide',
  'LinkedIn 貼文': 'LinkedIn post',
  'GitHub 專案': 'GitHub repository',
  'GitBook 原文 · 2024.04.18': 'Original on GitBook · 2024.04.18',
  'DEV 原文 · 2024.02.20': 'Original on DEV · 2024.02.20',
};
export const sourceName = (label: string, t: Translate) => t(label, sources[label] ?? label);

export const collectionName = (item: Collection, t: Translate) =>
  t(item.name, item.id === 'life' ? 'Updates' : 'Technical articles');

const translated: Partial<Record<string, Pick<Article, 'title' | 'summary' | 'sections'>>> =
  translations;
export function englishArticle(article: Article): Article {
  return { ...article, ...translated[article.slug] };
}
