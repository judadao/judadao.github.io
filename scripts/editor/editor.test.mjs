import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { chromium } from '@playwright/test';
import { startEditor } from './server.mjs';

test('local editor creates and edits articles without accepting stale or cross-origin writes', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'website-editor-'));
  const file = join(dir, 'articles.json');
  copyFileSync(new URL('../../app/village/articles.json', import.meta.url), file);
  const server = startEditor({ port: 0, file });
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((done) => server.close(done));
    unlinkSync(file);
    rmdirSync(dir);
  });
  await once(server, 'listening');
  assert.equal(server.address().address, '127.0.0.1');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const api = origin + '/articles';
  const initial = await (await fetch(api)).json();
  const post = (body, source = origin) =>
    fetch(api, {
      method: 'POST',
      headers: { Origin: source, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  const article = initial.articles[0];
  const edit = { mode: 'edit', revision: initial.revision, article };
  assert.equal((await post(edit, 'https://example.org')).status, 403);
  assert.equal((await post({ ...edit, mode: 'create' })).status, 409);
  for (const changes of [
    { slug: 'tech' },
    { publishedAt: '2026-02-31' },
    { categories: ['invalid'] },
    { links: [{ label: 'source', url: 'data:text/plain,x' }] },
  ]) {
    assert.equal((await post({ ...edit, article: { ...article, ...changes } })).status, 400);
  }
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(5500);
  await page.goto(origin + '/?collection=life');
  await page.waitForSelector('#save:enabled');
  assert.equal(await page.inputValue('#collection'), 'life');
  await page.fill('#title', '獨立測試');
  await page.fill('#date', '2026-10-25');
  await page.getByLabel('動態消息').check();
  await page.fill('#summary', '測試摘要');
  await page.fill('#body', '第一段\n保留換行\n\n## 標題\n\n第二段');
  await page.fill('#links', '原文 | https://example.com/');
  await page.click('#toggle');
  assert.match(await page.innerText('#preview'), /第二段/);
  await page.click('#save');
  await page.getByText('已儲存到本機，尚未部署。').waitFor();
  assert.equal((await post(edit)).status, 409);
  const slug = await page.inputValue('#slug');
  assert.equal(slug.startsWith('post-20261025'), true);
  await page.reload();
  await page.waitForSelector('#save:enabled');
  assert.equal(await page.inputValue('#date'), '2026-10-25');
  assert.equal(await page.inputValue('#links'), '原文 | https://example.com/');
  await page.fill('#title', '已更新的標題');
  await page.click('#save');
  await page.getByText('已儲存到本機，尚未部署。').waitFor();
  const updated = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(updated.articles.length, initial.articles.length + 1);
  assert.equal(updated.articles[0].title, '已更新的標題');
  assert.equal(updated.articles[0].sections[0].paragraphs[0], '第一段\n保留換行');
  assert.deepEqual(updated.articles.slice(1), initial.articles);
  const imported = initial.articles.find((a) => a.slug === 'go-docker-windows');
  await page.selectOption('#picker', imported.slug);
  await page.click('#save');
  await page.getByText('已儲存到本機，尚未部署。').waitFor();
  const result = JSON.parse(readFileSync(file, 'utf8')).articles;
  assert.deepEqual(
    result.find((a) => a.slug === imported.slug),
    imported,
  );
});
