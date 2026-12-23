import { english, useLanguage } from '../language';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Pencil, Pin, Plus, Search } from 'lucide-react';
import SchedulingDemo from './SchedulingDemo';
import MqttResults from '../MqttResults';
import {
  articles,
  collections,
  categoryName,
  sourceName,
  collectionName,
  englishArticle,
  collectionPath,
  illustrations,
  type Article,
  type Collection,
} from './articles';

function ArticleFigures({ slug }: { slug: string }) {
  const { t, en } = useLanguage();
  const [selected, setSelected] = useState(0);
  const items = illustrations[en ? 'en' : 'zh'][slug];
  if (!items?.length) return null;
  const item = items[selected];
  const url = '/assets/articles/' + item.file;
  return (
    <figure className="article-figures">
      {items.length > 1 && (
        <div role="group" aria-label={t('切換圖片', 'Choose image')}>
          {items.map(({ label }, index) => (
            <button
              key={label}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <a
        href={url}
        target="_blank"
        rel="noopener"
        aria-label={t(
          '放大查看' + item.label + '（另開分頁）',
          'Enlarge ' + item.label + ' (new tab)',
        )}
      >
        <img src={url} width={item.width} height={item.height} alt={item.caption} loading="lazy" />
      </a>
      <figcaption aria-live="polite">
        {item.caption}{' '}
        <a href={url} target="_blank" rel="noopener">
          {t('查看原圖', 'Full size')}
        </a>
      </figcaption>
    </figure>
  );
}

const pageSize = 6;
function EditorLink({ article, collection }: { article?: Article; collection: Collection }) {
  const { t } = useLanguage();
  const [local, setLocal] = useState(false);
  useEffect(() => {
    setLocal(['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname));
  }, []);
  if (!local || process.env.NODE_ENV !== 'development') return null;
  const params = new URLSearchParams(
    article ? { slug: article.slug } : { collection: collection.id },
  );
  return (
    <a
      className="editor-link"
      target="_blank"
      rel="noopener"
      href={'http://127.0.0.1:3001/?' + params}
    >
      {article ? <Pencil /> : <Plus />}
      {article ? t('編輯文章', 'Edit Chinese original') : t('新增文章', 'New Chinese post')}
    </a>
  );
}
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

const catalog = articles.map((article) => {
  const translation = englishArticle(article);
  const fields = [
    article.title,
    article.summary,
    translation.title,
    translation.summary,
    ...article.categories.flatMap((label) => [label, categoryName(label, english)]),
  ];
  return { article, searchText: normalize(fields.join(' ')) };
});

function ArticleInfo({ article }: { article: Article }) {
  const { t, en } = useLanguage();
  const text = article.sections.flatMap((section) => section.paragraphs).join(' ');
  const minutes = Math.max(
    1,
    Math.ceil(en ? text.split(/\s+/).length / 200 : text.length / 400),
  );
  return (
    <div className="article-info">
      <time
        dateTime={article.publishedAt}
        aria-label={t('發文日期 ', 'Published ') + article.publishedAt}
      >
        {article.publishedAt.replaceAll('-', '.')}
      </time>
      <span>{article.categories.map((label) => categoryName(label, t)).join(' · ')}</span>
      <small>
        <Clock /> {t(`約 ${minutes} 分鐘`, `${minutes} min read`)}
      </small>
    </div>
  );
}

function ArticleList({ items, previewFor }: { items: Article[]; previewFor?: Collection }) {
  const { t, en } = useLanguage();
  const Title = previewFor ? 'h4' : 'h3';
  return (
    <ul className="article-list">
      {items.map((raw) => {
        const entry = en ? englishArticle(raw) : raw;
        return (
          <li key={entry.slug}>
            <article>
              {previewFor ? (
                <time className="latest-date" dateTime={entry.publishedAt}>
                  {entry.publishedAt.replaceAll('-', '.')}
                </time>
              ) : (
                <ArticleInfo article={entry} />
              )}
              <Title>
                {entry.slug === previewFor?.pinnedSlug && (
                  <Pin className="article-pin" role="img" aria-label={t('置頂', 'Pinned')} />
                )}
                <a
                  href={'#articles/' + entry.slug}
                  aria-label={t('閱讀全文 · ', 'Read article · ') + entry.title}
                >
                  {entry.title}
                </a>
              </Title>
              <p>{entry.summary}</p>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

export function LatestArticles() {
  const { t } = useLanguage();
  return (
    <div className="catalog latest">
      {collections.map((collection) => {
        const items = articles.filter((a) => a.collection === collection.id);
        const pinnedIndex = items.findIndex((a) => a.slug === collection.pinnedSlug);
        if (pinnedIndex > 0) items.unshift(...items.splice(pinnedIndex, 1));
        const url = collectionPath(collection.id);
        return (
          <section
            key={collection.id}
            data-collection={collection.id}
            aria-label={collectionName(collection, t)}
          >
            <div className="latest-tools">
              <h3>
                <a href={url}>{collectionName(collection, t)}</a>
              </h3>
              {process.env.NODE_ENV === 'development' && <EditorLink collection={collection} />}
              <a
                href={url}
                className="reading-link"
                aria-label={t('查看全部', 'View all ') + collectionName(collection, t)}
              >
                {t('查看全部', 'View all')} <ArrowRight />
              </a>
            </div>
            {items.length ? (
              <ArticleList items={items.slice(0, 3)} previewFor={collection} />
            ) : (
              <p className="empty-catalog">
                {t('目前還沒有' + collection.name + '。', 'No articles yet.')}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function Academy({
  article,
  collection,
  inVillage = false,
}: {
  article?: Article;
  collection: Collection;
  inVillage?: boolean;
}) {
  const { t, en } = useLanguage();
  const Title = inVillage ? 'h3' : 'h1';
  const Subtitle = inVillage ? 'h4' : 'h2';
  const [filter, setFilter] = useState('全部');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);

  if (!article) {
    const keyword = normalize(query);
    const filters = ['全部', ...collection.categories];
    const matches = catalog.filter(
      ({ article, searchText }) =>
        article.collection === collection.id && searchText.includes(keyword),
    );
    const resultsFor = (category: typeof filter) =>
      category === '全部'
        ? matches
        : matches.filter(({ article }) => article.categories.includes(category));
    const results = resultsFor(filter);

    function reset() {
      setQuery('');
      setFilter('全部');
      setLimit(pageSize);
    }

    return (
      <section className="catalog" aria-label={t('文章目錄', 'Article catalog')}>
        <div className="catalog-tools">
          <nav className="collections" aria-label={t('文章類型', 'Collections')}>
            <a href="#articles">{t('最新文章', 'Latest')}</a>
            {collections.map((item) => (
              <a
                key={item.id}
                href={collectionPath(item.id)}
                aria-current={item.id === collection.id ? 'page' : undefined}
              >
                {collectionName(item, t)}
              </a>
            ))}
          </nav>
          <label className="article-search">
            <Search />
            <input
              type="search"
              aria-label={t('搜尋文章', 'Search articles')}
              placeholder={t('搜尋標題、分類或摘要', 'Search titles, tags, summaries')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(pageSize);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && query) {
                  event.preventDefault();
                  setQuery('');
                }
              }}
            />
          </label>
        </div>
        <div className="catalog-controls">
          <div
            className="article-filters"
            role="group"
            aria-label={t('文章分類', 'Article categories')}
          >
            {filters.map((category) => (
              <button
                key={categoryName(category, t)}
                aria-pressed={filter === category}
                onClick={() => {
                  setFilter(category);
                  setLimit(pageSize);
                }}
              >
                {categoryName(category, t)}
                <small aria-hidden="true">{resultsFor(category).length}</small>
              </button>
            ))}
          </div>
          <span role="status">
            {t(
              `共 ${results.length} 篇`,
              `${results.length} ${results.length === 1 ? 'article' : 'articles'}`,
            )}
          </span>
          {process.env.NODE_ENV === 'development' && <EditorLink collection={collection} />}
        </div>
        {results.length === 0 ? (
          <div className="empty-catalog">
            <p>
              {en
                ? keyword
                  ? 'No matching articles.'
                  : 'No articles yet.'
                : keyword
                  ? '找不到符合搜尋條件的文章。'
                  : filter === '全部'
                    ? '目前還沒有' + collectionName(collection, t) + '。'
                    : '目前還沒有「' + filter + '」相關文章。'}
            </p>
            {(keyword || filter !== '全部') && (
              <button className="reading-link" onClick={reset}>
                {t('查看全部文章', 'Show all articles')} <ArrowRight />
              </button>
            )}
          </div>
        ) : (
          <ArticleList items={results.slice(0, limit).map(({ article }) => article)} />
        )}
        {results.length > limit && (
          <button className="more-articles" onClick={() => setLimit(limit + pageSize)}>
            {t(
              `顯示更多文章（尚有 ${results.length - limit} 篇）`,
              `Show more (${results.length - limit} left)`,
            )}
          </button>
        )}
      </section>
    );
  }

  if (en) article = englishArticle(article);
  return (
    <article className="essay">
      <div className="essay-tools">
        <a className="reading-link" href={collectionPath(collection.id)}>
          <ArrowLeft /> {t('所有', 'All ')}
          {collectionName(collection, t)}
        </a>
        {process.env.NODE_ENV === 'development' && (
          <EditorLink article={article} collection={collection} />
        )}
      </div>
      <ArticleInfo article={article} />
      <Title>{article.title}</Title>
      {article.slug === 'rostarly-scheduling' && <SchedulingDemo expanded />}
      {article.sections.map(({ heading, paragraphs }, i) => (
        <section key={i}>
          {heading && <Subtitle>{heading}</Subtitle>}
          {paragraphs.map((text, j) =>
            text.startsWith('```\n') && text.endsWith('\n```') ? (
              <pre key={j}>
                <code>{text.slice(4, -4)}</code>
              </pre>
            ) : (
              <p key={j}>{text}</p>
            ),
          )}
        </section>
      ))}
      <ArticleFigures key={article.slug} slug={article.slug} />
      {article.slug === 'mqtt-broker-mesh' && <MqttResults />}
      {article.links?.length ? (
        <nav className="article-links" aria-label={t('相關連結', 'Related links')}>
          {article.links.map(({ url, label }) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {sourceName(label, t)}
            </a>
          ))}
        </nav>
      ) : null}
      <footer>
        <a className="reading-link" href={collectionPath(collection.id)}>
          <ArrowLeft /> {t('回文章目錄', 'Back to articles')}
        </a>
        <a className="reading-link" href={inVillage ? '#projects' : '#projects/company'}>
          {inVillage ? t('前往冒險公會', 'Visit the guild') : t('查看公司專案', 'Company projects')}{' '}
          <ArrowRight />
        </a>
      </footer>
    </article>
  );
}
