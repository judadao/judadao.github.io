import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Article } from '../app/village/articles';

const { articles }: { articles: Article[] } = JSON.parse(
  readFileSync('app/village/articles.json', 'utf8'),
);
const gameArticle = articles.find(({ slug }) => slug === 'godot-ai')!;
const gameArticleLink = '閱讀全文 · ' + gameArticle.title;

test('character sheet shows the portrait, summary, education and skills', async ({ page }) => {
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await expect(page.getByRole('heading', { name: 'Harry Ju' })).toBeVisible();
  const job = page.getByRole('region', { name: '現職與年資' });
  await expect(job).toBeInViewport();
  await expect(job).toContainText('Moxa · 韌體工匠');
  await expect(job).toContainText(/\d+ 年/);
  await expect(page.getByText(/中正大學 資工碩士/)).toBeVisible();
  await expect(page.getByRole('heading', { name: '已習得技能' })).toBeVisible();
  await expect(page.getByRole('list', { name: '狀態效果' }).getByRole('listitem')).toHaveText([
    '學習加速',
    'Coding +1',
    '電影鑑賞中',
  ]);
  await expect(page.getByText('Modbus TCP / MQTT / SNMP / RESTful API')).toBeVisible();
  const photo = page.getByAltText('朱達道 Harry Ju 的照片');
  await expect(photo).toHaveAttribute('src', '/assets/profile.png');
  await expect(photo).toHaveJSProperty('naturalWidth', 1536);
  await expect(photo).toHaveCSS('image-rendering', 'auto');
  const status = page.locator('#status');
  await status.getByRole('button', { name: '展開冒險紀錄' }).press('Enter');
  await expect(status.getByText('中央研究院 · 實習生')).toBeVisible();
  await expect(status.getByText(/以 PyTorch 研究/)).toBeVisible();
  await expect(job).toBeHidden();
  await expect(page.locator('dialog.room')).not.toBeVisible();
  await status.getByRole('button', { name: '收起冒險紀錄' }).press('Space');
  await expect(job).toBeVisible();
  await expect(status.getByText('中央研究院 · 實習生')).not.toBeVisible();
});

test('Moxa tenure updates by Taiwan calendar month when reopening the bag', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.clock.setFixedTime(new Date('2026-12-31T15:59:00Z'));
  await page.goto('/rpg');
  await page.locator('.pack').click();
  const tenure = page.locator('.tenure');
  await expect(tenure).toHaveText('3 年 11 個月');
  await page.getByRole('button', { name: '收起角色狀態' }).click();
  await page.clock.setFixedTime(new Date('2026-12-31T16:00:00Z'));
  await page.getByRole('button', { name: /角色狀態/ }).click();
  await expect(tenure).toHaveText('4 年');
});

test('opens skill details and closes the weapon shop', async ({ page }) => {
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await page.getByRole('button', { name: '收起角色狀態' }).click();
  await page.getByRole('button', { name: /查看技能/ }).click();
  const dialog = page.getByRole('dialog');
  const work = dialog.getByRole('region', { name: 'Moxa' });
  await expect(
    work.getByRole('list', { name: '工業通訊協定相關技術' }).getByRole('listitem'),
  ).toHaveText(['Modbus TCP', 'MQTT', 'SNMP', 'RESTful API']);
  const build = work.getByRole('article').filter({ hasText: '開發、測試與驗證' });
  await expect(build.locator('.technologies li')).toHaveText(['CI/CD', 'Docker', 'YAML']);
  await build.locator('summary').click();
  await expect(build.locator('.skill-examples li')).toHaveCount(3);
  await expect(build.locator('.skill-examples')).toContainText(/重跑單元測試.*MCP 串接測試工具/);
  await expect(build.locator('.skill-examples')).toBeVisible();
  await expect(work.getByText(/高速傳輸需求.*執行緒/)).toBeVisible();
  const independent = dialog.getByRole('region', { name: '學術研究' });
  await expect(work.getByText(/PM.*前端.*QA.*驗收條件.*交付時程/)).toBeVisible();
  await expect(independent.getByText(/低資源語音辨識/)).toBeVisible();
  await dialog.getByRole('button', { name: '返回鎮上' }).click();
  await expect(dialog).not.toBeVisible();
});

test('checkpoint downloads the resume and profile opens the PDF', async ({ page, request }) => {
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await page.getByRole('button', { name: '收起角色狀態' }).click();
  await page.getByRole('button', { name: /下載履歷/ }).click();
  const prompt = page.getByRole('dialog', { name: '下載履歷' });
  await expect(prompt).toBeVisible();
  await expect(prompt.getByRole('link')).toHaveCount(2);
  const pending = page.waitForEvent('download');
  await prompt.getByRole('link', { name: '下載中文版' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('Harry_Ju_Resume_ZH.pdf');
  expect(readFileSync(await download.path()).equals(readFileSync('public/assets/Chinese_CV.pdf'))).toBe(true);
  await expect(prompt).toBeHidden();
  await expect(page).toHaveURL(/\/rpg$/);
  await page.getByRole('button', { name: /角色狀態/ }).click();
  const viewResume = page.locator('#status').getByRole('link', { name: '預覽通行證' });
  await expect(viewResume).toHaveAttribute('href', '/assets/Chinese_CV.pdf');
  await expect(viewResume).toHaveAttribute('target', '_blank');
  const pdfResponse = await request.get('/assets/Chinese_CV.pdf');
  expect(pdfResponse.ok()).toBeTruthy();
  expect(pdfResponse.headers()['content-type']).toContain('pdf');
  expect((await pdfResponse.body()).equals(readFileSync('public/assets/Chinese_CV.pdf'))).toBe(true);
});

test('print resume route renders the PDF source layout', async ({ page }) => {
  await page.goto('/resume', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: /Ju Ta Tao/i })).toBeVisible();
  for (const route of ['/resume', '/resume/zh']) {
    await page.goto(route);
    const cv = page.locator('.cv');
    const sheets = cv.locator('.cv-page');
    await expect(sheets).toHaveCount(2);
    const experience = sheets.first();
    const projects = sheets.last();
    const contacts = experience.locator('address');
    await expect(contacts.locator('svg[aria-hidden="true"]')).toHaveCount(4);
    const website = contacts.getByRole('link', {
      name: route === '/resume' ? /Personal Website/ : /個人網站/,
    });
    await expect(website).toContainText('judadao.github.io');
    await expect(website).toHaveAttribute('href', 'https://judadao.github.io/?lang=' + (route === '/resume' ? 'en' : 'zh'));
    await expect(experience.locator('section > h2')).toHaveText(
      route === '/resume'
        ? ['Technical skills', 'Education', 'Work experience']
        : ['技術專長', '學歷', '工作經歷'],
    );
    await expect(experience).toContainText('Moxa Inc.');
    await expect(experience.locator('.cv-example')).not.toContainText(/Zephyr|加密|encrypted/i);
    await expect(experience.locator('.cv-example')).toContainText(/長時間高負載|sustained load/);
    await expect(experience.locator('.cv-school')).toHaveText([
      /AI.*PyTorch/,
      /TensorFlow/,
    ]);
    await expect(experience).not.toContainText(/MQTT Broker Mesh|Rostarly/);
    await expect(projects).toContainText('MQTT Broker Mesh');
    await expect(projects).toContainText('99.94%');
    await expect(projects).toContainText('Rostarly');
    await expect(projects.locator('.cv-academic strong')).toHaveText([
      /國立中正大學.*碩士研究|National Chung Cheng University.*Master’s research/,
      /長庚大學.*大學畢業專題|Chang Gung University.*Undergraduate capstone/,
    ]);
    await expect(cv).not.toContainText(/RPG|Ember Souls|遊戲|Django/i);
    await expect(experience.locator('.cv-skills')).toContainText('Modbus TCP / MQTT / SNMP / RESTful API');
    await expect(experience.locator('.cv-skills')).toContainText('CI/CD / Docker / YAML');
    await expect(experience).toContainText('GitLab CI/CD');
    await expect(experience).toContainText(/開發單元測試.*AI|Develop unit tests.*AI/);
    await page.evaluate(() => document.fonts.ready);
    const contactRows = await contacts.locator(':scope > *').evaluateAll(items =>
      new Set(items.map(item => item.getBoundingClientRect().top)).size,
    );
    expect(contactRows).toBe(1);
    expect(await sheets.evaluateAll(pages => pages.every(p => p.scrollHeight <= 1123))).toBe(true);
  }
});

test('project links open the expected external targets', async ({ page }) => {
  await page.goto('/rpg', { waitUntil: 'domcontentloaded' });
  await page.locator('.pack').click();

  await page.getByRole('button', { name: '收起角色狀態' }).click();
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  const projects = page.getByRole('dialog', { name: '公會作品集' });
  await expect(projects.locator('h3 + p.overview')).toHaveCount(3);
  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    '新產品研發｜工業通訊架構與產品整合',
    '既有產品維護｜技術決策與客製化交付',
    'Moxa RD Festival｜年度研發研討會總召',
  ]);
  const design = projects.getByRole('article').filter({ hasText: '新產品研發' });

  await expect(design.locator('.overview')).toContainText(
    /通訊協定模組負責人.*架構決策.*規格制定.*交付時程/,
  );
  await expect(design.getByRole('term')).toHaveText([
    '產品規格',
    '系統架構',
    '韌體開發',
    '跨組協調',
    '整合驗證',
  ]);
  await expect(design.getByRole('definition')).toHaveText([
    /PM.*設備組合.*異常處理.*驗收條件/,
    /Modbus.*效能.*資源用量.*應用層.*介面/,
    /CPU.*記憶體.*執行緒分工.*回應時間/,
    /PM.*前端.*QA.*協調.*測試資源.*時程/,
    /高負載.*回歸測試/,
  ]);
  await expect(design.locator('.project-examples p')).toHaveText([
    /嵌入式系統.*高速傳輸.*執行緒.*記憶體峰值.*穩定性/,
  ]);
  const maintenance = projects.getByRole('article').filter({ hasText: '既有產品維護' });
  await expect(maintenance.locator('.overview')).toContainText(
    /客戶問題分析.*客製化開發.*原始設計.*交付時程.*穩定性/,
  );
  await expect(maintenance.getByRole('term')).toHaveText([
    '需求判讀',
    '技術決策',
    '時程規劃',
    '品質控管',
  ]);
  await expect(maintenance.getByRole('definition')).toHaveText([
    /應用情境.*產品規格.*優先順序/,
    /產品定位.*原始設計.*相容性.*維護成本.*標準韌體.*客製版本/,
    /急迫性.*交付時程/,
    /客戶使用情境.*回歸測試/,
  ]);
  const event = projects.getByRole('article').filter({ hasText: 'RD Festival' });
  await expect(event.locator('.overview')).toContainText(/年度研發盛會.*跨部門.*高度好評/);
  await expect(event.locator('.overview strong')).toContainText('跨部門團隊');
  await expect(event).not.toContainText('上千');
  await expect(event.getByRole('term')).toHaveText(['內容策劃', '團隊協調', '專案管理']);
  await expect(event).toContainText(/研發成果展.*技術演講.*講者.*籌備時程.*活動預算.*人力/);
  await expect(projects.locator('.pixel-icon')).toHaveCount(0);
  await page.getByRole('button', { name: '個人創作' }).click();
  await expect(projects.locator('.pixel-icon')).toHaveCount(0);
  await expect(projects.locator('h3 + p.overview')).toHaveCount(3);
  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    'Decentralized MQTT Broker Mesh',
    'Rostarly｜診所排班 SaaS',
    'Ember Souls｜遊戲開發與 AI 工具整合',
  ]);
  const scheduling = projects.getByRole('article').filter({ hasText: 'Rostarly' });
  await expect(scheduling.locator('.overview strong')).toHaveText('物理治療診所的排班管理服務');
  await expect(scheduling).toContainText(
    /物理治療.*預休.*本機引擎.*人力缺口.*多套可行班表.*整月排班.*還原.*AI Agent.*排班引擎.*Cloud Run.*Google OAuth.*註冊與登入/,
  );
  const demo = scheduling.locator('img');
  await expect(demo).toHaveCount(0);
  await scheduling.getByRole('button', { name: /觀看排班示範/ }).click();
  await expect(demo).toHaveAttribute('src', '/assets/rostarly-demo.gif');
  await expect(demo).toHaveJSProperty('naturalWidth', 1200);
  await scheduling.getByRole('button', { name: /收起排班示範/ }).click();
  await expect(demo).toHaveCount(0);
  const mqtt = projects.getByRole('article').filter({ hasText: 'MQTT' });
  await expect(mqtt.getByRole('term')).toHaveText([
    '網路架構',
    '容量管理',
    '故障復原',
    '傳輸可靠性',
    '嵌入式部署',
  ]);
  await expect(mqtt.locator('.overview')).toContainText('分散式 MQTT 訊息系統');
  await expect(mqtt).toContainText(/六台.*ESP32/);
  await expect(mqtt).toContainText(/ESP32.*故障切換.*W5500.*Linux/);
  await expect(mqtt).toContainText(/單一 Broker.*Mosquitto/);
  await expect(mqtt).toContainText(
    /連線數.*主題訂閱表.*備援入口.*QoS 0.*Zephyr RTOS.*99.94%.*99.89%/,
  );
  const game = projects.getByRole('article').filter({ hasText: 'Ember Souls｜遊戲開發' });
  await expect(game.getByRole('term')).toHaveText(['遊戲設計', '製作流程', '工具開發', '整合驗證']);
  await expect(game.locator('p a')).toHaveText('遊戲開發筆記');
  await expect(game.getByRole('combobox', { name: '預告畫質' })).toHaveValue('auto');
  await expect(game.locator('video')).toHaveJSProperty('currentSrc', '');
  await expect(game).toContainText(/玩法.*系統.*美術.*工具.*整合驗證.*Godot.*自動測試.*畫面擷取/);
  const githubLink = mqtt.getByRole('link', { name: 'GitHub' });
  const linkedInLink = mqtt.getByRole('link', { name: 'LinkedIn' });

  await expect(githubLink).toHaveAttribute(
    'href',
    'https://github.com/judadao/mqtt_field_bridge_app',
  );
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
  await page.goto('/rpg#projects');
  const room = page.getByRole('dialog', { name: '公會作品集' });
  const back = room.getByRole('button', { name: '返回鎮上' });
  await expect(back).toBeVisible();
  await back.evaluate((button: HTMLButtonElement) => {
    button.click();
    document.querySelector<HTMLButtonElement>('.street .guild')!.click();
  });
  await expect(room).toBeVisible();
  await expect(page).toHaveURL(/#projects$/);
  await back.click();
  await expect(room).toBeHidden();
  await page.evaluate(() => window.history.replaceState(window.history.state, '', '#projects'));
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  await expect(room.getByRole('heading', { name: '新產品研發' })).toBeVisible();
});

test('profile, skills and projects link to the searchable article catalog', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  const profile = page.getByRole('dialog', { name: '角色狀態' });
  const articleLink = profile.getByRole('link', { name: '前往藏書塔' });
  await expect(articleLink).toHaveAttribute('href', '#articles');
  await expect(articleLink).toBeInViewport({ ratio: 1 });
  await articleLink.click();
  const latest = page.getByRole('dialog', { name: '藏書塔手札' });
  await expect(latest.getByRole('heading', { level: 3 })).toHaveText(['生活動態', '技術文章']);
  await latest.getByRole('link', { name: '查看全部技術文章' }).click();
  const room = page.getByRole('dialog', { name: '技術卷宗' });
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
  await expect(filters.getByRole('button', { name: '全部' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await room.getByRole('link', { name: '鍛造坊' }).click();
  await expect(page.getByRole('dialog', { name: '鍛造坊技能樹' })).toBeVisible();
  for (const hash of ['#skills', '#projects']) {
    await page.goto('/rpg' + hash);
    const link = page.getByRole('link', { name: '藏書塔' });
    await expect(link).toHaveAttribute('href', '#articles/tech');
    const profileButton = page.getByRole('button', { name: '角色狀態', exact: true });
    await expect(link).toBeInViewport({ ratio: 1 });
    const bounds = (await profileButton.boundingBox())!;
    expect((await link.boundingBox())!.x).toBeGreaterThanOrEqual(bounds.x + bounds.width);
    await link.click();
    await expect(room.getByRole('navigation', { name: '文章類型' })).toBeVisible();
  }
  await room.getByRole('link', { name: '冒險公會', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('button', { name: '公會製作' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the 3D article catalog opens from the street and links to company projects', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  // The profile takes focus once its keyboard listener is attached.
  await expect(page.locator('#status')).toBeFocused();
  await page.keyboard.press('Escape');
  const entrance = page.getByRole('button', { name: /閱讀文章/ });
  await expect(entrance).toBeInViewport();
  await expect(entrance).toContainText('藏書塔');
  await entrance.click();
  const academy = page.getByRole('dialog');
  await expect(academy.getByRole('heading', { name: '藏書塔手札' })).toBeVisible();
  await expect(academy.locator('canvas')).toHaveAttribute('data-ready', 'true', { timeout: 15000 });
  await academy.getByRole('link', { name: gameArticleLink, exact: true }).click();
  await expect(page).toHaveURL(/#articles\/godot-ai$/);
  const articleTitle = academy.getByRole('heading', {
    level: 3,
    name: gameArticle.title,
    exact: true,
  });
  await expect(articleTitle).toBeVisible();
  await expect(academy.getByRole('article')).toContainText(gameArticle.sections[0].paragraphs[0]);
  await expect(academy.getByRole('link', { name: '鍛造坊' })).toHaveAttribute('href', '#skills');
  await expect(academy.getByRole('link', { name: '冒險公會', exact: true })).toHaveAttribute(
    'href',
    '#projects',
  );
  await academy.getByRole('link', { name: '前往冒險公會' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('button', { name: '公會製作' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: '個人創作' }).click();
  await page.getByRole('link', { name: '閱讀遊戲開發筆記' }).click();
  await expect(articleTitle).toBeInViewport();
  await academy.getByRole('link', { name: '回文章目錄' }).click();
  await expect(academy.getByRole('navigation', { name: '文章類型' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(entrance).toBeVisible();
  await expect(page).toHaveURL(/\/rpg$/);
});

test('latest articles pin RD Festival only on the updates preview and keep editing local', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.goto('/rpg#articles');
  const dialog = page.getByRole('dialog', { name: '藏書塔手札' });
  await expect(dialog.getByRole('heading', { level: 3 })).toHaveText(['生活動態', '技術文章']);
  await expect(page.locator('.editor-link')).toHaveCount(0);
  const updates = dialog.getByRole('region', { name: '生活動態' }).getByRole('article');
  await expect(
    updates.first().getByRole('heading').getByRole('img', { name: '置頂' }),
  ).toBeVisible();
  await expect(updates.first().locator('h4 > .article-pin + a')).toHaveAttribute(
    'href',
    '#articles/rd-festival',
  );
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
  await expect(page.locator('#room-title')).toHaveText('技術卷宗');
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

test('activity photos, CLI captures and MQTT diagrams are local and fit a phone', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [slug, labels] of [
    ['rd-festival', ['活動合照']],
    ['go-moxa-assistant', ['任務清單', '設定 moxaA', '設定 moxaB']],
    ['mqtt-broker-mesh', ['架構圖', '復原流程', '訊息時序']],
  ] as const) {
    await page.goto('/rpg#articles/' + slug);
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
      expect(await page.locator('dialog.room').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(
        0,
      );
    }
  }
});

test('article links work directly and all five street signs fit on small screens without 3D', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/rpg#articles/godot-ai');
  const academy = page.getByRole('dialog', { name: '技術卷宗' });
  await expect(academy.getByRole('heading', { level: 3 })).toHaveText(gameArticle.title);
  await expect(academy.locator('canvas')).toBeHidden();
  await expect(academy.getByRole('link', { name: '回文章目錄' })).toBeVisible();
  expect(await academy.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await academy.getByRole('button', { name: '返回鎮上' }).click();
  const signs = page.locator('.street .sign');
  await expect(signs).toHaveCount(5);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [740, 360],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1440, 850],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await signs.evaluateAll((items) => {
      const boxes = items.map((item) => item.getBoundingClientRect());
      return boxes.every(
        (box, i) =>
          box.left >= 0 &&
          box.top >= 0 &&
          boxes.every(
            (other, j) =>
              i === j ||
              other.right <= box.left ||
              other.left >= box.right ||
              other.bottom <= box.top ||
              other.top >= box.bottom,
          ) &&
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
    await page.goto('/rpg#' + destination);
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
        return (
          root.clientWidth === root.scrollWidth &&
          buttons.every(
            (rect, index) =>
              Math.abs(rect.top - buttons[0].top) < 1 &&
              rect.left >= (buttons[index - 1]?.right ?? 0) &&
              rect.right <= scene.right,
          )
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
  await page.goto('/rpg#projects');
  const room = page.getByRole('dialog', { name: '公會作品集' });
  const tabs = room.getByRole('group', { name: '專案分類' });
  const company = tabs.getByRole('button', { name: '公會製作' });
  const personal = tabs.getByRole('button', { name: '個人創作' });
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
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await expect(page.getByRole('heading', { name: 'Harry Ju' })).toBeVisible();
  await page.getByRole('button', { name: '收起角色狀態' }).click();
  for (const el of await page.locator('.sign').all()) await expect(el).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: /瀏覽專案/ }).click();
  await page.getByRole('button', { name: '個人創作' }).click();
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await page.getByRole('button', { name: '返回鎮上' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('character sheet opens with B and can be collapsed and reopened', async ({ page }) => {
  await page.goto('/rpg');
  await page.keyboard.press('b');
  const profile = page.getByRole('button', { name: /角色狀態/ });
  await expect(page.locator('#status')).toBeVisible();
  await expect(page.getByText('HP', { exact: true })).toBeVisible();
  await expect(page.getByText('MP', { exact: true })).toBeVisible();
  await expect(page.locator('main')).toHaveClass('expanded');
  await expect(page.locator('#status')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#status')).toBeHidden();
  await expect(page.locator('.hud, .movement, .interact, .hint')).toHaveCount(0);
  await profile.click();
  await expect(page.locator('#status')).toBeVisible();
});

test('cancelling either resume action leaves the current view intact', async ({ page }) => {
  await page.goto('/rpg');
  await page.locator('.pack').click();
  const downloads: string[] = [];
  page.on('download', (file) => downloads.push(file.suggestedFilename()));
  const prompt = page.getByRole('dialog', { name: '下載履歷' });
  await page
    .locator('#status')
    .getByRole('button', { name: /下載履歷/ })
    .click();
  await expect(prompt).toBeVisible();
  await prompt.getByRole('button', { name: '取消' }).click();
  await expect(prompt).toBeHidden();
  await expect(page.locator('#status')).toBeVisible();
  await page.keyboard.press('b');
  await page.getByRole('button', { name: /下載履歷/ }).click();
  await expect(prompt).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(prompt).toBeHidden();
  await expect(page.locator('.pack')).toBeVisible();
  await expect(page).toHaveURL(/\/rpg$/);
  expect(downloads).toEqual([]);
});

test('profile shortcuts open each room and return to the street', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  for (const [label, hash, title] of [
    ['前往鍛造坊', '#skills', '鍛造坊技能樹'],
    ['前往冒險公會', '#projects', '公會作品集'],
  ]) {
    const link = page.getByRole('link', { name: label });
    await expect(link).toHaveAttribute('href', hash);
    await link.click();
    await expect(page.locator('#status')).toBeHidden();
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(hash + '$'));
    await page.getByRole('button', { name: '返回鎮上' }).click();
    await expect(page.getByRole('button', { name: /角色狀態/ })).toBeVisible();
    await expect(page).toHaveURL(/\/rpg$/);
    await page.locator('.pack').click();
  }
});

test('skill and project pages link to each other, the profile and the street', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/rpg#skills');
  const room = page.locator('dialog.room');
  await expect(room).toHaveAccessibleName('鍛造坊技能樹');
  await expect(room.locator('.pixel-icon')).toHaveCount(0);
  await expect(room.getByRole('heading', { level: 3 })).toHaveText([
    'Moxa 2023.01 – 至今',
    '學術研究',
  ]);
  await expect(room.getByRole('heading', { level: 4 })).toHaveText([
    '嵌入式軟體',
    '工業通訊協定',
    '開發、測試與驗證',
    '溝通協作',
    '人工智慧學術背景',
  ]);
  await expect(room.getByRole('button', { name: '返回鎮上' })).toBeFocused();
  await room.getByRole('link', { name: '冒險公會', exact: true }).click();
  await expect(room).toHaveAccessibleName('公會作品集');
  await expect(page).toHaveURL(/#projects$/);
  await expect(room.getByRole('button', { name: '公會製作' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await room.getByRole('button', { name: '個人創作' }).click();
  await expect(room.getByRole('heading', { name: 'Ember Souls｜遊戲開發' })).toBeVisible();
  await room.getByRole('button', { name: '公會製作' }).click();
  await expect(room.getByText('Moxa', { exact: true })).toBeVisible();
  await room.getByRole('link', { name: '鍛造坊' }).click();
  await expect(room).toHaveAccessibleName('鍛造坊技能樹');
  await room.getByRole('button', { name: '角色狀態' }).click();
  await expect(page.locator('#status')).toBeVisible();
  await expect(page).toHaveURL(/\/rpg$/);
  await page.getByRole('link', { name: '前往冒險公會' }).click();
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
  await page.goto('/rpg');
  await page.locator('.pack').click();
  const actions = page.getByRole('navigation', { name: '技能、專案、文章與履歷' });
  await expect(actions.locator('a,button')).toHaveCount(5);
  await expect(actions.locator(':is(a,button) > svg:first-child')).toHaveCount(5);
  await expect(actions.locator('.pixel-icon')).toHaveCount(0);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    for (const link of await actions.locator('a,button').all()) {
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
  await page.goto('/rpg#skills');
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
          items.every(
            (item) => Math.abs(item.top - items[0].top) < 1 && item.right <= line.right + 1,
          )
        );
      }),
    );
    expect(fits, `skill list at ${width}px`).toBe(true);
  }
});

test('the home page defaults to the professional portfolio and links to the village both ways', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Harry Ju' })).toBeVisible();
  await expect(page.locator('canvas, #village')).toHaveCount(0);
  const order = ['about', 'experience', 'skills', 'projects', 'articles', 'contact'];
  expect(
    await page.locator('main > section').evaluateAll((nodes) => nodes.map((n) => n.id)),
  ).toEqual(order);
  expect(
    await page
      .locator('.site-header nav a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
  ).toEqual(order.map((id) => '#' + id));
  await expect(page.getByRole('button', { name: '下載履歷' })).toHaveAttribute(
    'aria-haspopup',
    'dialog',
  );
  await expect(page.getByRole('heading', { name: '朱達道 Harry Ju' })).toBeVisible();
  await expect(page.locator('.module .shell')).toHaveCSS('animation-duration', '4.8s');
  await page.getByRole('button', { name: '暫停模型動畫' }).click();
  await expect(page.locator('.module .shell')).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: '播放模型動畫' }).click();
  await expect(page.locator('.module .shell')).toHaveCSS('animation-play-state', 'running');
  await page.getByRole('link', { name: '切換至 RPG 模式' }).click();
  await expect(page).toHaveURL(/\/rpg$/);
  await expect(page.getByRole('navigation', { name: '探索楓葉鎮' })).toBeVisible();
  await expect(page.locator('#status')).toBeHidden();
  await page.getByRole('link', { name: '返回正式版' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#projects')).toBeVisible();
});

test('moving the pointer across the module keeps the assembly centred', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const model = page.getByRole('img', { name: '嵌入式通訊模組' });
  const bounds = (await model.boundingBox())!;
  for (const fraction of [0.1, 0.9]) {
    await page.mouse.move(bounds.x + bounds.width * fraction, bounds.y + bounds.height / 2, {
      steps: 12,
    });
    expect(await model.boundingBox()).toEqual(bounds);
    await expect(model.locator('.shell')).toHaveCSS('animation-play-state', 'running');
  }
});

test('professional projects default to company work and link directly to either category', async ({
  page,
}) => {
  await page.goto('/#projects');
  const tabs = page.getByRole('group', { name: '專案分類' }).getByRole('button');
  const titles = page.locator('#projects .case-title');
  const companyTitles = ['新產品研發｜工業通訊韌體', '既有產品維護與客製化', 'Moxa RD Festival'];
  await expect(tabs).toHaveText(['公司專案', '個人專案']);
  await expect(tabs.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(titles).toHaveText(companyTitles);

  await tabs.last().click();
  await expect(page).toHaveURL(/#projects\/personal$/);
  await page.reload();
  await expect(tabs.last()).toHaveAttribute('aria-pressed', 'true');
  await expect(titles).toHaveText(['MQTT Broker Mesh', 'Rostarly 自動排班系統', 'AI 協作遊戲開發']);

  await tabs.first().click();
  await expect(page).toHaveURL(/#projects\/company$/);
  await expect(titles).toHaveText(companyTitles);
});

test('the extended game trailer loads on demand and keeps its place across quality changes', async ({
  page,
}) => {
  await page.goto('/#projects/personal');
  await page.getByRole('button', { name: /AI 協作遊戲開發/ }).click();
  const dialog = page.getByRole('dialog');
  const video = dialog.locator('video');
  const quality = dialog.getByRole('combobox', { name: '預告畫質' });
  await expect(quality.locator('option')).toHaveText(['自動', '1080p', '720p']);
  await expect(quality).toHaveValue('auto');
  await quality.selectOption('1080');
  await expect(video).toHaveJSProperty('currentSrc', '');
  await dialog.getByRole('button', { name: /播放預告/ }).click();
  await expect(video).toHaveJSProperty('videoHeight', 1080);
  await expect(video).toHaveJSProperty('paused', false);
  const duration = await video.evaluate((el: HTMLVideoElement) => {
    el.pause();
    el.currentTime = 12;
    return el.duration;
  });
  expect(duration).toBeCloseTo(89.633, 2);
  await quality.selectOption('720');
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((el: HTMLVideoElement) => el.play());
  await expect(video).toHaveJSProperty('videoHeight', 720);
  expect(await video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThanOrEqual(12);
  await quality.selectOption('auto');
  await expect(video).toHaveJSProperty('paused', false);
  await expect(dialog.getByRole('link')).toHaveCount(1);
  await dialog.locator('p a').click();
  await expect(page).toHaveURL(/#articles\/godot-ai$/);
  await expect(page.locator('.essay h1')).toHaveText(gameArticle.title);
  await expect(video).toHaveCount(0);
});

test('professional projects and the article reader work on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: '展開導覽' }).click();
  await page.getByRole('link', { name: '專案作品' }).click();
  await page.getByRole('button', { name: '個人專案' }).click();
  await page.getByRole('button', { name: /Rostarly/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: /觀看排班示範/ }).click();
  await expect(dialog.locator('img')).toHaveJSProperty('naturalWidth', 1200);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: /MQTT Broker Mesh/ }).click();
  await dialog.getByRole('link', { name: '閱讀相關文章' }).click();
  await expect(page.locator('.essay h1')).toContainText('ESP32');
  await page.getByRole('link', { name: '回文章目錄' }).click();
  await page.getByRole('link', { name: '技術文章', exact: true }).click();
  await expect(page.locator('#reader h1')).toHaveText('技術文章');
  await page.getByRole('searchbox').fill('Docker');
  await page.getByRole('link', { name: /閱讀全文.*Windows/ }).click();
  await expect(page.locator('.essay pre').first()).toContainText('WORKDIR /app');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('Docker');
  await page.getByRole('button', { name: '展開導覽' }).click();
  await page.getByRole('link', { name: '關於我' }).click();
  await expect(page.locator('.intro')).toBeInViewport();
});

test('the town is click-only without a player or movement keys', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.goto('/rpg');
  await expect(page.locator('.street canvas, .walker, .fighter')).toHaveCount(0);
  for (const key of ['ArrowLeft', 'ArrowRight', 'a', 'd', 'f']) await page.keyboard.press(key);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.street')).not.toHaveText(/任務|印記|委託/);
  await page.getByRole('button', { name: /傳送門/ }).click();
  await expect(page).toHaveURL(/#projects\/personal$/);
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.landmark')).toHaveCount(5);
});

test('the same document title and all five entry points are available in either orientation', async ({
  page,
}) => {
  await page.goto('/');
  const title = await page.title();
  await page.goto('/rpg');
  await expect(page).toHaveTitle(title);
  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [390, 844],
    [820, 1180],
    [1280, 720],
    [1920, 960],
  ]) {
    await page.setViewportSize({ width, height });
    const positions = await page.locator('.street .sign').evaluateAll((signs) =>
      signs.map((sign) => {
        const bounds = sign.getBoundingClientRect();
        const x = bounds.x + bounds.width / 2;
        const y = bounds.y + bounds.height / 2;
        return {
          x,
          clickable: sign.closest('button') === document.elementFromPoint(x, y)?.closest('button'),
        };
      }),
    );
    expect(positions.every((p) => p.clickable)).toBe(true);
    expect(Math.abs(positions[2].x - width / 2)).toBeLessThan(1);
  }
  await page.locator('.pack').click();
  await expect(page.locator('.street')).toBeVisible();
  await expect(page.locator('.street')).toHaveAttribute('inert', '');
  await expect(page.locator('.veil')).toHaveCSS('backdrop-filter', /blur/);
});

test('role, employer, tenure and core skills are visible without scrolling', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T15:59:00Z'));
  await page.goto('/');
  const intro = page.locator('#about');
  const skills = intro.getByRole('group', { name: '核心技術' });
  await expect(intro.locator('.bio')).toContainText(/Moxa.*工業通訊韌體.*3 年 11 個月/);
  await expect(skills.getByRole('listitem')).toHaveText([
    'C / C++',
    'Linux',
    'Zephyr',
    'FreeRTOS',
    'Modbus TCP',
    'MQTT',
    'SNMP',
    'RESTful API',
  ]);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1366, 768],
    [1200, 700],
    [768, 1024],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(intro.getByText('Embedded Software Engineer')).toBeInViewport({ ratio: 1 });
    await expect(intro.locator('.bio')).toBeInViewport({ ratio: 1 });
    await expect(skills).toBeInViewport({ ratio: 1 });
    await expect(intro.getByRole('button', { name: '下載履歷' })).toBeInViewport({ ratio: 1 });
    for (const group of await skills.getByRole('list').all()) {
      const rows = await group
        .locator('li')
        .evaluateAll((items) => items.map((item) => (item as HTMLElement).offsetTop));
      expect(new Set(rows).size, 'technology group at ' + width + 'px').toBe(1);
    }
  }
});

test('five skill summaries stay in place while hover, keyboard and touch reveal examples', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const skills = page.locator('#skills');
  await skills.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
  const visual = skills.locator('.skill-visual');
  const rows = skills.getByRole('article');
  await expect(visual).toHaveText('');
  await expect(skills.getByRole('button')).toHaveCount(5);
  const preview = skills.locator('#skill-preview');
  await expect(preview.locator('li')).toHaveCount(2);
  await expect(rows.first().locator('.skill-stack li')).toHaveText(['C', 'C++', 'Linux', 'Zephyr', 'FreeRTOS']);
  await expect(rows.nth(2).locator('.skill-stack li')).toHaveText(['CI/CD', 'Docker', 'YAML']);
  await expect(rows.last().locator('.skill-stack li')).toHaveText(['Python', 'PyTorch', 'TensorFlow']);
  await expect(rows).toHaveCount(5);
  await expect(rows.locator('.skill-copy')).toHaveText([
    /嵌入式軟體架構.*高速傳輸.*長期穩定性/,
    /執行緒/,
    /設計測試案例.*開發自動化測試.*驗證/,
    /PM.*前端.*QA.*交付時程/,
    /低資源語音辨識/,
  ]);
  for (const row of await rows.all()) {
    await expect(row.locator('.skill-stack')).toBeVisible();
    await expect(row.locator('.skill-copy')).toBeVisible();
    await expect(row).toBeInViewport({ ratio: 1 });
  }
  const layout = () =>
    rows.evaluateAll((items: HTMLElement[]) => items.map((el) => [el.offsetTop, el.offsetHeight]));
  const initial = await layout();
  await skills.getByRole('heading', { name: '工業通訊協定' }).hover();
  await expect(visual.locator('.lucide-network')).toBeVisible();
  await expect(preview).toContainText('新舊產品協定開發');
  await expect(preview).toContainText('Modbus TCP、MQTT、SNMP');
  await expect(preview).toContainText('RESTful API');
  await skills.getByText('PyTorch', { exact: true }).hover();
  await expect(visual.locator('.lucide-audio-lines')).toBeVisible();
  await expect(preview).toContainText('多輪對話');
  await skills.getByRole('heading', { name: '溝通協作' }).hover();
  await expect(visual.locator('.lucide-messages-square')).toBeVisible();
  await expect(preview).toContainText('客製交期');
  await rows.nth(2).getByRole('button').focus();
  await expect(preview).toContainText('GitLab CI/CD');
  await expect(preview).toContainText('AI 輔助測試');
  await expect(preview).toContainText(/重跑單元測試.*MCP 串接測試工具/);
  await expect(preview).toContainText('Docker 本機自動化');
  expect(await layout()).toEqual(initial);

  await page.setViewportSize({ width: 390, height: 844 });
  await skills.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await expect(visual).toBeHidden();
  for (const row of await rows.all()) {
    await expect(row).toBeInViewport({ ratio: 1 });
    await expect(row.locator('.skill-copy')).toBeVisible();
  }
  const ai = rows.last().getByRole('button', { name: '人工智慧學術背景' });
  await ai.click();
  await expect(ai).toHaveAttribute('aria-expanded', 'true');
  await expect(rows.last().locator('.skill-examples')).toContainText('多輪對話');
  await ai.click();
  await expect(rows.last().locator('.skill-examples')).toBeHidden();
});

test('portfolio scroll, skills and contact work with reduced motion', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.module-action')).toBeHidden();
  await expect(page.locator('.module .shell')).toHaveCSS('animation-name', 'none');
  for (const width of [320, 375, 390, 720, 768, 900, 1024, 1250, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const bad = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          '.site-header a,.site-header button, .site .location, .intro h1, .core-skills, .case, .discipline h3, .skill-stack, .skill-copy, .timeline article, .site .latest-tools, .project-tabs, #contact',
        ),
      ]
        .filter((node) => {
          const el = node as HTMLElement;
          const box = el.getBoundingClientRect();
          return (
            box.left < -1 ||
            box.right > innerWidth + 1 ||
            (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0)
          );
        })
        .map((el) => el.className),
    );
    expect(bad, 'text and controls at ' + width + 'px').toEqual([]);
    await expect(page.locator('.discipline .skill-copy:visible')).toHaveCount(5);
  }
  await page.getByRole('link', { name: '技術專長' }).click();
  const skill = page.locator('.discipline').filter({ hasText: '工業通訊協定' });
  await expect(skill.getByRole('heading')).toBeVisible();
  await expect(skill.locator('.skill-stack')).toContainText('SNMP');
  await expect(skill.locator('.skill-copy')).toContainText('執行緒');
  await expect(page.locator('.skill-visual .lucide')).toHaveCSS('animation-name', 'none');
  await page.getByRole('link', { name: '聯絡我' }).click();
  await page.getByRole('button', { name: '複製電子郵件' }).click();
  await expect(page.locator('#contact [role=status]')).toHaveText('已複製');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('harryju3@gmail.com');
});
