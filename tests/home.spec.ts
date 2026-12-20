import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Article } from '../app/village/articles';

const { articles }: { articles: Article[] } = JSON.parse(
  readFileSync('app/village/articles.json', 'utf8'),
);
const gameArticle = articles.find(({ slug }) => slug === 'godot-ai')!;
const gameArticleLink = '閱讀全文 · ' + gameArticle.title;

test('shows the photo, summary, education and skills immediately', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Harry Ju' })).toBeVisible();
  const job = page.getByRole('region', { name: '現職與年資' });
  await expect(job).toBeInViewport();
  await expect(job).toContainText('Moxa · 嵌入式韌體開發');
  await expect(job).toContainText(/\d+ 年/);
  await expect(page.getByText(/中正大學 資工碩士/)).toBeVisible();
  await expect(page.getByRole('heading', { name: '技術專長' })).toBeVisible();
  await expect(page.getByRole('list', { name: '狀態效果' }).getByRole('listitem')).toHaveText([
    '大量學習精進中',
    'coding...',
    '複習蜘蛛人新宇宙中',
  ]);
  await expect(page.getByText('Modbus TCP / MQTT / SNMP')).toBeVisible();
  const photo = page.getByAltText('Harry Ju profile photo');
  await expect(photo).toHaveAttribute('src', '/assets/profile.png');
  await expect(photo).toHaveJSProperty('naturalWidth', 1536);
  await expect(photo).toHaveCSS('image-rendering', 'auto');
  const status = page.locator('#status');
  await status.getByRole('button', { name: '展開學經歷' }).press('Enter');
  await expect(status.getByText('中央研究院 · 實習生')).toBeVisible();
  await expect(status.getByText(/以 PyTorch 研究/)).toBeVisible();
  await expect(job).toBeHidden();
  await expect(page.locator('dialog.room')).not.toBeVisible();
  await status.getByRole('button', { name: '收起學經歷' }).press('Space');
  await expect(job).toBeVisible();
  await expect(status.getByText('中央研究院 · 實習生')).not.toBeVisible();
});

test('Moxa tenure updates by Taiwan calendar month when reopening the bag', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.clock.setFixedTime(new Date('2026-12-31T15:59:00Z'));
  await page.goto('/');
  const tenure = page.locator('.tenure');
  await expect(tenure).toHaveText('3 年 11 個月');
  await page.getByRole('button', { name: '收起個人狀態' }).click();
  await page.clock.setFixedTime(new Date('2026-12-31T16:00:00Z'));
  await page.getByRole('button', { name: /個人資料/ }).click();
  await expect(tenure).toHaveText('4 年');
});

test('opens skill details and closes the weapon shop', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '收起個人狀態' }).click();
  await page.getByRole('button', { name: /查看技能/ }).click();
  const dialog = page.getByRole('dialog');
  const work = dialog.getByRole('region', { name: 'Moxa' });
  await expect(
    work.getByRole('list', { name: '工業通訊協定相關技術' }).getByRole('listitem'),
  ).toHaveText(['Modbus TCP', 'MQTT', 'SNMP']);
  await expect(work.getByText(/高速傳輸需求.*執行緒/)).toBeVisible();
  const independent = dialog.getByRole('region', { name: '學術研究與自主開發' });
  await expect(independent.getByText(/在 ESP32 上開發/)).toBeVisible();
  await expect(independent.getByText(/低資源語音辨識/)).toBeVisible();
  await dialog.getByRole('button', { name: '返回街景' }).click();
  await expect(dialog).not.toBeVisible();
});

test('checkpoint downloads the resume and profile opens the PDF', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '收起個人狀態' }).click();
  const downloadResume = page.getByRole('link', { name: /下載履歷/ });
  page.once('dialog', async (prompt) => {
    expect(prompt.type()).toBe('confirm');
    expect(prompt.message()).toBe('是否下載履歷 PDF？');
    await prompt.accept();
  });
  const pending = page.waitForEvent('download');
  await downloadResume.click();
  expect((await pending).suggestedFilename()).toMatch(/^(Harry_Ju_Resume|English_CV)\.pdf$/);
  await expect(downloadResume).toHaveAttribute('href', '/assets/English_CV.pdf');
  await expect(downloadResume).toHaveAttribute('download', 'Harry_Ju_Resume.pdf');
  await page.getByRole('button', { name: /個人資料/ }).click();
  const viewResume = page.locator('#status').getByRole('link', { name: '預覽履歷' });
  await expect(viewResume).toHaveAttribute('href', '/assets/English_CV.pdf');
  await expect(viewResume).toHaveAttribute('target', '_blank');
  const pdfResponse = await request.get('/assets/English_CV.pdf');
  expect(pdfResponse.ok()).toBeTruthy();
  expect(pdfResponse.headers()['content-type']).toContain('pdf');
  expect((await pdfResponse.body()).length).toBeGreaterThan(50000);
});

test('print resume route renders the PDF source layout', async ({ page }) => {
  await page.goto('/resume', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: /Ju Ta Tao/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Work Experience/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Skills/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Education/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Projects' })).toHaveCount(0);
});

test('project links open the expected external targets', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: '收起個人狀態' }).click();
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  const projects = page.getByRole('dialog', { name: '專案作品' });
  await expect(projects.locator('h3 + p.overview')).toHaveCount(3);
  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    '新產品開發｜通訊協定模組',
    '既有產品維護｜問題排查與韌體更新',
    'Moxa RD Festival｜年度研發研討會總召',
  ]);
  const design = projects.getByRole('article').filter({ hasText: '新產品開發' });
  await expect(design.locator('.overview')).toContainText(
    /部分通訊協定.*規格設計.*韌體實作.*整合測試/,
  );
  await expect(design.getByRole('term')).toHaveText([
    '模組設計',
    '規格制定',
    '效能調校',
    '跨組協作',
    '穩定性驗證',
  ]);
  await expect(design.getByRole('definition')).toHaveText([
    /協定模組.*應用層.*介面/,
    /訊息格式.*傳輸流程.*異常處理/,
    /執行緒分工.*等待時間/,
    /前端.*QA.*協調.*測試資源.*時程/,
    /高負載.*回歸測試/,
  ]);
  const maintenance = projects.getByRole('article').filter({ hasText: '既有產品維護' });
  await expect(maintenance.locator('.overview')).toContainText(/客戶.*舊機種.*硬體限制.*韌體.*穩定性/);
  await expect(maintenance.getByRole('term')).toHaveText([
    '現場排查',
    '根因定位',
    '資源評估',
    '修復驗證',
  ]);
  await expect(maintenance.getByRole('definition')).toHaveText([
    /第一線技術支援.*韌體版本/,
    /執行流程.*模組/,
    /CPU.*記憶體.*改版範圍/,
    /回歸測試.*更新時程/,
  ]);
  const event = projects.getByRole('article').filter({ hasText: 'RD Festival' });
  await expect(event.locator('.overview')).toContainText(/跨部門.*公司年度研發盛會.*高度好評/);
  await expect(event.locator('.overview strong')).toContainText('高度好評');
  await expect(event).not.toContainText('上千');
  await expect(event.getByRole('term')).toHaveText(['內容企劃', '跨組協調', '進度管理', '資源調度']);
  await expect(event).toContainText(/研發成果展.*技術演講.*講者.*籌備時程.*活動預算.*人力/);
  await expect(projects.locator('.pixel-icon')).toHaveCount(0);
  await page.getByRole('button', { name: '個人專案' }).click();
  await expect(projects.locator('.pixel-icon')).toHaveCount(0);
  await expect(projects.locator('h3 + p.overview')).toHaveCount(3);
  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    'Decentralized MQTT Broker Mesh',
    'Rostarly 自動排班系統',
    '個人遊戲開發｜AI 協作流程建置',
  ]);
  const scheduling = projects.getByRole('article').filter({ hasText: 'Rostarly' });
  await expect(scheduling.locator('.overview strong')).toHaveText('地端排班引擎就能排出整月班表');
  await expect(scheduling).toContainText(
    /物理治療.*預休.*人力缺口.*無需啟用 AI.*多套可行班表.*AI Agent.*地端引擎.*SaaS.*Google OAuth.*註冊與登入/,
  );
  const demo = scheduling.locator('img');
  await expect(demo).toHaveCount(0);
  await scheduling.getByRole('button', { name: /觀看排班示範/ }).click();
  await expect(demo).toHaveAttribute('src', '/assets/rostarly-demo.gif');
  await expect(demo).toHaveJSProperty('naturalWidth', 1200);
  await scheduling.getByRole('button', { name: /收起排班示範/ }).click();
  await expect(demo).toHaveCount(0);
  const mqtt = projects.getByRole('article').filter({ hasText: 'MQTT' });
  await expect(mqtt.getByRole('term')).toHaveText(['嵌入式部署', '負載平衡', '故障復原', '實測結果']);
  await expect(mqtt.locator('.overview')).toContainText('六台 ESP32');
  await expect(mqtt).toContainText(/ESP32.*W5500.*Linux.*故障切換/);
  await expect(mqtt).toContainText(/單一 Broker.*Mosquitto/);
  await expect(mqtt).toContainText(/Zephyr RTOS.*動態分配連線與主題訂閱.*自動切換到可用節點/);
  const game = projects.getByRole('article').filter({ hasText: '個人遊戲開發' });
  await expect(game.getByRole('term')).toHaveText(['需求拆解', '流程設計', '工具整合', '整合驗收']);
  await expect(game).toContainText(/遊戲設計.*整合驗收.*玩法.*系統.*美術.*Godot.*自動測試.*畫面擷取/);
  const githubLink = mqtt.getByRole('link', { name: 'GitHub' });
  const linkedInLink = mqtt.getByRole('link', { name: 'LinkedIn' });

  await expect(githubLink).toHaveAttribute('href', 'https://github.com/judadao/mqtt_field_bridge_app');
  await expect(githubLink).toHaveAttribute('target', '_blank');

  await expect(linkedInLink).toHaveAttribute(
    'href',
    'https://www.linkedin.com/posts/tatao-ju_mqtt-iot-embeddedsystems-share-7476474415333941248-bGhB/',
  );
  await expect(linkedInLink).toHaveAttribute('target', '_blank');
});

test('the street can reopen projects immediately and when the URL already points to projects', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/#projects');
  const room = page.getByRole('dialog', { name: '專案作品' });
  const back = room.getByRole('button', { name: '返回街景' });
  await expect(back).toBeVisible();
  await back.evaluate((button: HTMLButtonElement) => {
    button.click();
    document.querySelector<HTMLButtonElement>('.street .hall')!.click();
  });
  await expect(room).toBeVisible();
  await expect(page).toHaveURL(/#projects$/);
  await back.click();
  await expect(room).toBeHidden();
  await page.evaluate(() => window.history.replaceState(window.history.state, '', '#projects'));
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  await expect(room.getByRole('heading', { name: '新產品開發' })).toBeVisible();
});

test('profile, skills and projects link to the searchable article catalog', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const profile = page.getByRole('dialog', { name: '個人狀態' });
  const articleLink = profile.getByRole('link', { name: '瀏覽文章目錄' });
  await expect(articleLink).toHaveAttribute('href', '#articles');
  await expect(articleLink).toBeInViewport({ ratio: 1 });
  await articleLink.click();
  const latest = page.getByRole('dialog', { name: '文章目錄' });
  await expect(latest.getByRole('heading', { level: 3 })).toHaveText(['生活動態', '技術文章']);
  await latest.getByRole('link', { name: '查看全部技術文章' }).click();
  const room = page.getByRole('dialog', { name: '技術研究文章以及心得' });
  const filters = room.getByRole('group', { name: '文章分類' });
  const search = room.getByRole('searchbox', { name: '搜尋文章' });
  for (const name of ['全部', '遊戲開發', '程式設計', '建置部署', 'AI 相關']) {
    await expect(filters.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
  }
  await filters.getByRole('button', { name: 'AI 相關' }).click();
  await search.fill('遊戲開發');
  await room.getByRole('link', { name: gameArticleLink, exact: true }).click();
  await room.getByRole('link', { name: '回文章目錄' }).click();
  await expect(search).toHaveValue('遊戲開發');
  await expect(filters.getByRole('button', { name: 'AI 相關' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await search.fill('no-such-article');
  await expect(room.getByText('找不到符合搜尋條件的文章。')).toBeVisible();
  await room.getByRole('button', { name: '查看全部文章' }).click();
  await expect(search).toHaveValue('');
  await expect(filters.getByRole('button', { name: '全部' })).toHaveAttribute('aria-pressed', 'true');
  await room.getByRole('link', { name: '瀏覽技能' }).click();
  await expect(page.getByRole('dialog', { name: '專業技能' })).toBeVisible();
  for (const hash of ['#skills', '#projects']) {
    await page.goto('/' + hash);
    const link = page.getByRole('link', { name: '技術文章目錄' });
    await expect(link).toHaveAttribute('href', '#articles/tech');
    const profileButton = page.getByRole('button', { name: '個人資料', exact: true });
    await expect(link).toBeInViewport({ ratio: 1 });
    const bounds = (await profileButton.boundingBox())!;
    expect((await link.boundingBox())!.x).toBeGreaterThanOrEqual(bounds.x + bounds.width);
    await link.click();
    await expect(room.getByRole('navigation', { name: '文章類型' })).toBeVisible();
  }
  await room.getByRole('link', { name: '瀏覽專案' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('button', { name: '公司專案' })).toHaveAttribute('aria-pressed', 'true');
});

test('the 3D article catalog opens from the street and links to company projects', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // The profile takes focus once its keyboard listener is attached.
  await expect(page.locator('#status')).toBeFocused();
  await page.keyboard.press('Escape');
  const entrance = page.getByRole('button', { name: /閱讀文章/ });
  await expect(entrance).toBeInViewport();
  await expect(entrance).toContainText('技術研究');
  await entrance.click();
  const academy = page.getByRole('dialog');
  await expect(academy.getByRole('heading', { name: '文章目錄' })).toBeVisible();
  await expect(academy.locator('canvas')).toHaveAttribute('data-ready', 'true', { timeout: 15000 });
  await academy.getByRole('link', { name: gameArticleLink, exact: true }).click();
  await expect(page).toHaveURL(/#articles\/godot-ai$/);
  const articleTitle = academy.getByRole('heading', { level: 3, name: gameArticle.title, exact: true });
  await expect(articleTitle).toBeVisible();
  await expect(academy.getByRole('article')).toContainText(gameArticle.sections[0].paragraphs[0]);
  await expect(academy.getByRole('link', { name: '瀏覽技能' })).toHaveAttribute('href', '#skills');
  await expect(academy.getByRole('link', { name: '瀏覽專案' })).toHaveAttribute('href', '#projects');
  await academy.getByRole('link', { name: '查看公司專案' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('button', { name: '公司專案' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '個人專案' }).click();
  await page.getByRole('link', { name: '閱讀遊戲開發筆記' }).click();
  await expect(articleTitle).toBeInViewport();
  await academy.getByRole('link', { name: '回文章目錄' }).click();
  await expect(academy.getByRole('navigation', { name: '文章類型' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(entrance).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('latest articles pin RD Festival only on the updates preview and keep editing local', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.goto('/#articles');
  const dialog = page.getByRole('dialog', { name: '文章目錄' });
  await expect(dialog.getByRole('heading', { level: 3 })).toHaveText(['生活動態', '技術文章']);
  await expect(page.locator('.editor-link')).toHaveCount(0);
  const updates = dialog.getByRole('region', { name: '生活動態' }).getByRole('article');
  await expect(updates.first().getByRole('heading').getByRole('img', { name: '置頂' })).toBeVisible();
  await expect(updates.first().locator('h4 > .article-pin + a')).toHaveAttribute('href', '#articles/rd-festival');
  await expect(updates.first()).toContainText(/年度盛事.*高度好評/);
  await expect(updates.first()).not.toContainText('上千');
  await expect(dialog.getByRole('img', { name: '置頂' })).toHaveCount(1);
  for (const [id, name] of [
    ['life', '生活動態'],
    ['tech', '技術文章'],
  ]) {
    const rows = dialog.getByRole('region', { name }).getByRole('article');
    const posts = articles.filter((a) => a.collection === id);
    const recent = [
      ...posts.filter((a) => a.slug === 'rd-festival'),
      ...posts
        .filter((a) => a.slug !== 'rd-festival')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    ].slice(0, 3);
    await expect(rows.locator('p')).toHaveText(recent.map((a) => a.summary));
    await expect(rows.locator('time')).toHaveText(
      recent.map((a) => a.publishedAt.replaceAll('-', '.')),
    );
    await expect(rows.locator('h4 a')).toHaveText(recent.map((a) => a.title));
  }
  await dialog.getByRole('link', { name: '查看全部生活動態' }).click();
  await expect(page).toHaveURL(/#life$/);
  await expect(page.getByRole('img', { name: '置頂' })).toHaveCount(0);
  const dates = await page.locator('.article-list time').allTextContents();
  expect(dates).toEqual([...dates].sort().reverse());
  await page.getByRole('button', { name: '動態消息', exact: true }).click();
  await expect(page.getByRole('button', { name: '攝影', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: /閱讀全文.*Rostarly/ }).click();
  await expect(page.locator('.essay time')).toHaveAttribute('datetime', '2026-09-30');
  await expect(page.locator('.essay .project-demo img')).toHaveJSProperty('naturalWidth', 1200);
  await expect(page.locator('.editor-link')).toHaveCount(0);
  await page.getByRole('link', { name: '回文章目錄' }).click();
  await expect(page.getByRole('button', { name: '動態消息', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('link', { name: '技術文章', exact: true }).click();
  await page.getByRole('searchbox').fill('Docker');
  await page.getByRole('link', { name: /閱讀全文.*Windows/ }).click();
  await expect(page.locator('.essay pre').first()).toContainText('WORKDIR /app');
  await expect(page.locator('.essay time')).toHaveAttribute('datetime', '2024-02-21');
  await expect(page.getByRole('link', { name: /GitBook 原文/ })).toHaveAttribute(
    'href',
    /^https:\/\/dds-technical-artical\.gitbook\.io\//,
  );
  await expect(page.getByRole('link', { name: /LinkedIn 貼文/ })).toHaveAttribute(
    'href',
    'https://lnkd.in/p/gKKiSey2',
  );
});

test('activity photos, CLI captures and MQTT diagrams are local and fit a phone', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [slug, labels] of [
    ['rd-festival', ['活動合照']],
    ['go-moxa-assistant', ['任務清單', '設定 moxaA', '設定 moxaB']],
    ['mqtt-broker-mesh', ['架構圖', '復原流程', '訊息時序']],
  ] as const) {
    await page.goto('/#articles/' + slug);
    if (slug === 'rd-festival') {
      await expect(page.locator('.essay')).toContainText(/年度盛事.*高度好評/);
      await expect(page.locator('.essay')).not.toContainText('上千');
    }
    const gallery = page.locator('.article-figures');
    await expect(gallery).toBeVisible();
    for (const name of labels) {
      if (labels.length > 1) await gallery.getByRole('button', { name }).click();
      const frame = gallery.getByRole('link', { name: '放大查看' + name, exact: false });
      const img = frame.locator('img');
      await img.scrollIntoViewIfNeeded();
      await expect(frame).toHaveAttribute('href', /^\/assets\/articles\//);
      await expect
        .poll(() =>
          img.evaluate(
            (el: HTMLImageElement) =>
              el.complete && el.naturalWidth === Number(el.getAttribute('width')),
          ),
        )
        .toBe(true);
      expect(await page.locator('dialog.room').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
    }
  }
});

test('article links work directly and the four street signs fit on small screens without 3D', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/#articles/godot-ai');
  const academy = page.getByRole('dialog', { name: '技術研究文章以及心得' });
  await expect(academy.getByRole('heading', { level: 3 })).toHaveText(gameArticle.title);
  await expect(academy.locator('canvas')).toBeHidden();
  await expect(academy.getByRole('link', { name: '回文章目錄' })).toBeVisible();
  expect(await academy.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await academy.getByRole('button', { name: '返回街景' }).click();
  const signs = page.locator('.street .sign');
  await expect(signs).toHaveCount(4);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1024, 768],
    [1440, 850],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await signs.evaluateAll((items) => {
      const boxes = items.map((item) => item.getBoundingClientRect());
      return boxes.every(
        (box, i) =>
          box.left >= (boxes[i - 1]?.right ?? 0) &&
          box.right <= window.innerWidth &&
          box.height >= 44 &&
          box.bottom <= window.innerHeight,
      );
    });
    expect(fits, 'street navigation at ' + width + 'px').toBe(true);
  }
});

test('article and portfolio navigation share one row inside the scene column', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const destination of ['projects', 'skills', 'articles']) {
    await page.goto('/#' + destination);
    const room = page.locator('dialog.room');
    await expect(room.locator('header .chapter-mark.lucide')).toHaveCount(1);
    await expect(room.locator('.pixel-icon')).toHaveCount(0);
    await expect(room.locator('canvas')).toHaveAttribute('data-ready', 'true', { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 901, 1024, 1061, 1150, 1366]) {
      await page.setViewportSize({ width, height: 768 });
      const fits = await room.evaluate((root) => {
        const scene = root.querySelector('.room-view')!.getBoundingClientRect();
        const buttons = [...root.querySelectorAll('.room-nav :is(button, a)')]
          .map((item) => item.getBoundingClientRect())
          .filter((rect) => rect.width > 0);
        return root.clientWidth === root.scrollWidth && buttons.every((rect, index) =>
          Math.abs(rect.top - buttons[0].top) < 1 &&
          rect.left >= (buttons[index - 1]?.right ?? 0) &&
          rect.right <= scene.right,
        );
      });
      expect(fits, destination + ' navigation at ' + width + 'px').toBe(true);
    }
  }
});

test('project tabs keep their position when changing between long and short content', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projects');
  const room = page.getByRole('dialog', { name: '專案作品' });
  const tabs = room.getByRole('group', { name: '專案分類' });
  const company = tabs.getByRole('button', { name: '公司專案' });
  const personal = tabs.getByRole('button', { name: '個人專案' });
  await expect(company).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    if (width === 390) {
      const offset = Math.min(185, (await tabs.boundingBox())!.y - 70);
      await room.evaluate((el, top) => {
        el.scrollTop = top;
      }, offset);
      expect(await room.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    }
    const before = await tabs.boundingBox();
    for (const tab of [personal, company]) {
      await tab.click();
      await expect(tab).toHaveAttribute('aria-pressed', 'true');
      expect(await tabs.boundingBox()).toEqual(before);
    }
  }
});

test('small screens keep navigation functional without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Harry Ju' })).toBeVisible();
  await page.getByRole('button', { name: '收起個人狀態' }).click();
  for (const el of await page.locator('.sign').all()) await expect(el).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  await page.getByRole('button', { name: '個人專案' }).click();
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await page.getByRole('button', { name: '返回街景' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('status is open on arrival and can be collapsed and reopened', async ({ page }) => {
  await page.goto('/');
  const profile = page.getByRole('button', { name: /個人資料/ });
  await expect(page.locator('#status')).toBeVisible();
  await expect(page.getByText('HP', { exact: true })).toBeVisible();
  await expect(page.getByText('MP', { exact: true })).toBeVisible();
  await expect(page.locator('main')).toHaveClass('expanded');
  await expect(page.locator('#status')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#status')).toBeHidden();
  await expect(page.getByRole('link', { name: '預覽履歷' })).toHaveAttribute(
    'href',
    '/assets/English_CV.pdf',
  );
  await expect(page.locator('.hint')).toHaveText('點擊「個人資料」或按 B 重新開啟');
  await profile.click();
  await expect(page.locator('#status')).toBeVisible();
});

test('cancelling either resume action leaves the current view intact', async ({ page }) => {
  await page.goto('/');
  let prompts = 0;
  const downloads: string[] = [];
  page.on('download', (file) => downloads.push(file.suggestedFilename()));
  page.on('dialog', async (prompt) => {
    expect(prompt.type()).toBe('confirm');
    expect(prompt.message()).toBe('是否下載履歷 PDF？');
    prompts++;
    await prompt.dismiss();
  });
  await page
    .locator('#status')
    .getByRole('link', { name: /下載履歷/ })
    .click();
  await expect(page.locator('#status')).toBeVisible();
  await page.locator('.veil').click({ position: { x: 6, y: 6 } });
  await page.getByRole('link', { name: /下載履歷/ }).click();
  await expect(page.locator('.pack')).toBeVisible();
  expect(prompts).toBe(2);
  expect(downloads).toEqual([]);
});

test('profile shortcuts open each room and return to the street', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/');
  for (const [label, hash, title] of [
    ['查看完整技能', '#skills', '專業技能'],
    ['瀏覽專案作品', '#projects', '專案作品'],
  ]) {
    const link = page.getByRole('link', { name: label });
    await expect(link).toHaveAttribute('href', hash);
    await link.click();
    await expect(page.locator('#status')).toBeHidden();
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(hash + '$'));
    await page.getByRole('button', { name: '返回街景' }).click();
    await expect(page.getByRole('button', { name: /個人資料/ })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await page.locator('.pack').click();
  }
});

test('skill and project pages link to each other, the profile and the street', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/#skills');
  const room = page.locator('dialog.room');
  await expect(room).toHaveAccessibleName('專業技能');
  await expect(room.locator('.pixel-icon')).toHaveCount(0);
  await expect(room.getByRole('heading', { level: 3 })).toHaveText([
    'Moxa 2023.01 – 至今',
    '學術研究與自主開發',
  ]);
  await expect(room.getByRole('heading', { level: 4 })).toHaveText([
    '嵌入式韌體',
    '工業通訊協定',
    '建置與部署',
    '語音辨識與深度學習',
    'ESP32 韌體開發',
  ]);
  await expect(room.getByRole('button', { name: '返回街景' })).toBeFocused();
  await room.getByRole('link', { name: '瀏覽專案' }).click();
  await expect(room).toHaveAccessibleName('專案作品');
  await expect(page).toHaveURL(/#projects$/);
  await expect(room.getByRole('button', { name: '公司專案' })).toHaveAttribute('aria-pressed', 'true');
  await room.getByRole('button', { name: '個人專案' }).click();
  await expect(room.getByRole('heading', { name: '個人遊戲開發' })).toBeVisible();
  await room.getByRole('button', { name: '公司專案' }).click();
  await expect(room.getByText('Moxa', { exact: true })).toBeVisible();
  await room.getByRole('link', { name: '查看技能' }).click();
  await expect(room).toHaveAccessibleName('專業技能');
  await room.getByRole('button', { name: '個人資料' }).click();
  await expect(page.locator('#status')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('link', { name: '瀏覽專案作品' }).click();
  await expect(room).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(room).not.toBeVisible();
  await expect(page.locator('#status')).toBeHidden();
  await page.keyboard.press('b');
  await expect(page.locator('#status')).toBeVisible();
});

test('all five actions stay outside the profile panel and in view', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/');
  const actions = page.getByRole('navigation', { name: '技能、專案、文章與履歷' });
  await expect(actions.getByRole('link')).toHaveCount(5);
  await expect(actions.locator('a > svg:first-child')).toHaveCount(5);
  await expect(actions.locator('.pixel-icon')).toHaveCount(0);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    for (const link of await actions.getByRole('link').all()) {
      await expect(link).toBeInViewport({ ratio: 1 });
    }
    const panel = (await page.locator('.notice').boundingBox())!;
    const links = (await actions.boundingBox())!;
    if (width > 850) expect(links.x).toBeGreaterThan(panel.x + panel.width);
    else expect(links.y).toBeGreaterThan(panel.y + panel.height);
  }
});

test('skill names fit on a single line below each heading', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/#skills');
  const lists = page.locator('.expertise .technologies');
  await expect(lists).toHaveCount(5);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1366, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 768 });
    const fits = await lists.evaluateAll((groups) =>
      groups.every((list) => {
        const heading = list.previousElementSibling!.getBoundingClientRect();
        const line = list.getBoundingClientRect();
        const items = [...list.children].map((item) => item.getBoundingClientRect());
        return (
          line.top > heading.bottom &&
          items.every((item) => Math.abs(item.top - items[0].top) < 1 && item.right <= line.right + 1)
        );
      }),
    );
    expect(fits, `skill list at ${width}px`).toBe(true);
  }
});
