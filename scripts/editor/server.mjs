import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../app/village/articles.json', import.meta.url));
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/editor.js', ['editor.js', 'text/javascript']],
  ['/editor.css', ['editor.css', 'text/css']],
]);

function snapshot(file) {
  const text = readFileSync(file, 'utf8');
  return { ...JSON.parse(text), revision: createHash('sha256').update(text).digest('hex') };
}

function validate(value, collections) {
  const string = (s) => typeof s === 'string' && s.trim().length > 0;
  if (!value || ![value.slug, value.title, value.summary, value.publishedAt].every(string)) return;
  const { slug, title, collection, publishedAt, summary, categories, sections, links = [] } = value;
  const group = collections.find((c) => c.id === collection);
  if (!group || slug === 'tech' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return;
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
    !Number.isFinite(Date.parse(publishedAt)) ||
    new Date(publishedAt).toISOString().slice(0, 10) !== publishedAt
  )
    return;
  if (
    !Array.isArray(categories) ||
    !categories.length ||
    !categories.every((c) => group.categories.includes(c))
  )
    return;
  if (
    !Array.isArray(links) ||
    !links.every(
      (link) =>
        string(link?.label) &&
        string(link.url) &&
        URL.canParse(link.url) &&
        new URL(link.url).protocol === 'https:',
    ) ||
    new Set(links.map((link) => link.url)).size !== links.length
  )
    return;
  if (
    !Array.isArray(sections) ||
    !sections.length ||
    !sections.every(
      (s) =>
        typeof s?.heading === 'string' &&
        Array.isArray(s.paragraphs) &&
        s.paragraphs.length &&
        s.paragraphs.every(string),
    )
  )
    return;
  return {
    slug,
    collection,
    publishedAt,
    title: title.trim(),
    categories: [...new Set(categories)],
    ...(links.length && { links: links.map(({ label, url }) => ({ label, url })) }),
    summary: summary.trim(),
    sections: sections.map(({ heading, paragraphs }) => ({ heading, paragraphs })),
  };
}

function save(file, body, reply) {
  const { collections, articles, revision } = snapshot(file);
  if (!body || body.revision !== revision)
    return reply(409, { error: '文章已在其他地方更新。請先複製手上的內容，再重新載入。' });
  const item = validate(body.article, collections);
  if (!item)
    return reply(400, {
      error: '請檢查標題、日期、網址、分類、摘要與各段內文。相關連結須使用 HTTPS 且不可重複。',
    });
  const index = articles.findIndex((a) => a.slug === item.slug);
  if (body.mode === 'create') {
    if (index !== -1) return reply(409, { error: '這個網址已被使用，請更換網址代稱。' });
    articles.unshift(item);
  } else if (body.mode === 'edit' && index !== -1) {
    articles[index] = item;
  } else {
    return reply(400, { error: '找不到要編輯的文章。' });
  }
  // Synchronous revision check and atomic replacement keep concurrent saves from interleaving.
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(temporary, JSON.stringify({ collections, articles }, null, 2) + '\n', { flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
  return reply(200, snapshot(file));
}

export function startEditor({ port = 3001, file = source } = {}) {
  const server = createServer(async (req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    function reply(status, data, type = 'application/json') {
      res.writeHead(status, { 'Content-Type': type + '; charset=utf-8' });
      res.end(type === 'application/json' ? JSON.stringify(data) : data);
    }
    if (req.socket.remoteAddress !== '127.0.0.1' || req.headers.host !== host)
      return reply(403, { error: '僅限本機' });
    const path = req.url.split('?')[0];
    try {
      const asset = assets.get(path);
      if (req.method === 'GET' && asset)
        return reply(200, readFileSync(new URL(asset[0], import.meta.url)), asset[1]);
      if (path !== '/articles') return reply(404, { error: '找不到頁面' });
      if (req.method === 'GET') return reply(200, snapshot(file));
      if (req.method !== 'POST') return reply(405, { error: '不支援此操作' });
      if (
        req.headers.origin !== 'http://' + host ||
        req.headers['content-type']?.split(';')[0] !== 'application/json'
      )
        return reply(403, { error: '請從本機編輯器儲存。' });
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1024 * 1024) return reply(413, { error: '單篇內容大小上限為 1 MB。' });
        chunks.push(chunk);
      }
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return reply(400, { error: '無法讀取文章格式。' });
      }
      save(file, body, reply);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) reply(500, { error: '無法存取文章檔案，請檢查編輯器記錄。' });
    }
  });
  return server.listen(port, '127.0.0.1');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startEditor().on('listening', () => console.log('Local editor http://127.0.0.1:3001/'));
}
