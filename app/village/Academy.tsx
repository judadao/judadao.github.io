import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Pencil, Pin, Plus, Search } from 'lucide-react';
import SchedulingDemo from './SchedulingDemo';
import {
  articles,
  collections,
  collectionPath,
  illustrations,
  type Article,
  type Collection,
} from './articles';

function ArticleFigures({ slug }: { slug: string }) {
  const [selected, setSelected] = useState(0);
  const items = illustrations[slug];
  if (!items?.length) return null;
  const item = items[selected];
  const url = '/assets/articles/' + item.file;
  return (
    <figure className="article-figures">
      {items.length > 1 && (
        <div role="group" aria-label="切換圖片">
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
        aria-label={'放大查看' + item.label + '（另開分頁）'}
      >
        <img src={url} width={item.width} height={item.height} alt={item.caption} loading="lazy" />
      </a>
      <figcaption aria-live="polite">
        {item.caption}{' '}
        <a href={url} target="_blank" rel="noopener">
          查看原圖
        </a>
      </figcaption>
    </figure>
  );
}

const pageSize = 6;
function EditorLink({ article, collection }: { article?: Article; collection: Collection }) {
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
      {article ? '編輯文章' : '新增文章'}
    </a>
  );
}
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

const catalog = articles.map((article) => ({
  article,
  searchText: normalize([article.title, ...article.categories, article.summary].join(' ')),
}));

function ArticleInfo({ article }: { article: Article }) {
  const characters = article.sections.reduce(
    (count, section) => count + section.paragraphs.join('').length,
    0,
  );
  return (
    <div className="article-info">
      <time dateTime={article.publishedAt} aria-label={'發文日期 ' + article.publishedAt}>
        {article.publishedAt.replaceAll('-', '.')}
      </time>
      <span>{article.categories.join(' · ')}</span>
      <small>
        <Clock /> 約 {Math.max(1, Math.ceil(characters / 400))} 分鐘
      </small>
    </div>
  );
}

function ArticleList({ items, previewFor }: { items: Article[]; previewFor?: Collection }) {
  const Title = previewFor ? 'h4' : 'h3';
  return (
    <ul className="article-list">
      {items.map((entry) => (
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
                <Pin className="article-pin" role="img" aria-label="置頂" />
              )}
              <a href={'#articles/' + entry.slug} aria-label={'閱讀全文 · ' + entry.title}>
                {entry.title}
              </a>
            </Title>
            <p>{entry.summary}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}

export function LatestArticles() {
  return (
    <div className="catalog latest">
      {collections.map((collection) => {
        const items = articles.filter((a) => a.collection === collection.id);
        const pinnedIndex = items.findIndex((a) => a.slug === collection.pinnedSlug);
        if (pinnedIndex > 0) items.unshift(...items.splice(pinnedIndex, 1));
        const url = collectionPath(collection.id);
        return (
          <section key={collection.id} data-collection={collection.id} aria-label={collection.name}>
            <div className="latest-tools">
              <h3>
                <a href={url}>{collection.name}</a>
              </h3>
              {process.env.NODE_ENV === 'development' && <EditorLink collection={collection} />}
              <a href={url} className="reading-link" aria-label={'查看全部' + collection.name}>
                查看全部 <ArrowRight />
              </a>
            </div>
            {items.length ? (
              <ArticleList items={items.slice(0, 3)} previewFor={collection} />
            ) : (
              <p className="empty-catalog">目前還沒有{collection.name}。</p>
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
      <section className="catalog" aria-label="文章目錄">
        <div className="catalog-tools">
          <nav className="collections" aria-label="文章類型">
            <a href="#articles">最新文章</a>
            {collections.map((item) => (
              <a
                key={item.id}
                href={collectionPath(item.id)}
                aria-current={item.id === collection.id ? 'page' : undefined}
              >
                {item.name}
              </a>
            ))}
          </nav>
          <label className="article-search">
            <Search />
            <input
              type="search"
              aria-label="搜尋文章"
              placeholder="搜尋標題、分類或摘要"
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
          <div className="article-filters" role="group" aria-label="文章分類">
            {filters.map((category) => (
              <button
                key={category}
                aria-pressed={filter === category}
                onClick={() => {
                  setFilter(category);
                  setLimit(pageSize);
                }}
              >
                {category}
                <small aria-hidden="true">{resultsFor(category).length}</small>
              </button>
            ))}
          </div>
          <span role="status">共 {results.length} 篇</span>
          {process.env.NODE_ENV === 'development' && <EditorLink collection={collection} />}
        </div>
        {results.length === 0 ? (
          <div className="empty-catalog">
            <p>
              {keyword
                ? '找不到符合搜尋條件的文章。'
                : filter === '全部'
                  ? '目前還沒有' + collection.name + '。'
                  : '目前還沒有「' + filter + '」相關文章。'}
            </p>
            {(keyword || filter !== '全部') && (
              <button className="reading-link" onClick={reset}>
                查看全部文章 <ArrowRight />
              </button>
            )}
          </div>
        ) : (
          <ArticleList items={results.slice(0, limit).map(({ article }) => article)} />
        )}
        {results.length > limit && (
          <button className="more-articles" onClick={() => setLimit(limit + pageSize)}>
            顯示更多文章（尚有 {results.length - limit} 篇）
          </button>
        )}
      </section>
    );
  }

  return (
    <article className="essay">
      <div className="essay-tools">
        <a className="reading-link" href={collectionPath(collection.id)}>
          <ArrowLeft /> 所有{collection.name}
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
      {article.links?.length ? (
        <nav className="article-links" aria-label="相關連結">
          {article.links.map(({ url, label }) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </nav>
      ) : null}
      <footer>
        <a className="reading-link" href={collectionPath(collection.id)}>
          <ArrowLeft /> 回文章目錄
        </a>
        <a className="reading-link" href={inVillage ? '#projects' : '#projects/company'}>
          {inVillage ? '前往冒險公會' : '查看公司專案'} <ArrowRight />
        </a>
      </footer>
    </article>
  );
}
