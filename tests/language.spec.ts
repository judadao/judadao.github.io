import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('the hero offers PDF previews before downloads in both languages', async ({ page }) => {
  for (const lang of ['zh', 'en']) {
    const zh = lang === 'zh';
    await page.goto('/?lang=' + lang);
    const actions = page.locator('.intro-actions');
    await expect(actions.locator('.site-button')).toHaveText(
      zh ? ['瀏覽專案', '預覽履歷', '下載履歷'] : ['View projects', 'Preview CV', 'Download CV'],
    );
    await expect(page.locator('#experience a[href$=".pdf"]')).toHaveCount(0);
    for (const width of [1366, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 720 });
      await expect(actions.locator('.site-button')).toHaveCount(3);
      expect(await actions.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    await actions.getByRole('button', { name: zh ? '預覽履歷' : 'Preview CV' }).click();
    const dialog = page.getByRole('dialog', { name: zh ? '預覽履歷' : 'Preview CV' });
    const links = dialog.getByRole('link');
    await expect(links).toHaveText(zh ? ['預覽中文版', '預覽英文版'] : ['Preview Chinese', 'Preview English']);
    for (const [index, file] of ['Chinese', 'English'].entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', '/assets/' + file + '_CV.pdf');
      await expect(links.nth(index)).toHaveAttribute('target', '_blank');
      await expect(links.nth(index)).not.toHaveAttribute('download');
    }
    // Headless Shell has no PDF viewer, so assert the actual new-tab navigation request.
    const path = '/assets/' + (zh ? 'Chinese' : 'English') + '_CV.pdf';
    const pending = page.waitForEvent('popup');
    const navigation = page.context().waitForEvent('request', request =>
      request.isNavigationRequest() && new URL(request.url()).pathname === path,
    );
    await links.nth(zh ? 0 : 1).click();
    const [preview, request] = await Promise.all([pending, navigation]);
    const pdf = await page.request.get(request.url());
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect(pdf.headers()['content-disposition'] ?? '').not.toMatch(/attachment/i);
    expect(await pdf.body()).toEqual(readFileSync('public' + path));
    await preview.close();
    await expect(dialog).toBeHidden();
    await actions.getByRole('button', { name: zh ? '下載履歷' : 'Download CV' }).click();
    await expect(page.locator('.resume-options [download]')).toHaveCount(2);
  }
});

test('the language switch keeps the selected project, URL and preference', async ({ page }) => {
  await page.goto('/?ref=portfolio#projects/personal');
  await expect(page.locator('.project-tabs button').last()).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page).toHaveURL(/\?ref=portfolio&lang=en#projects\/personal$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toContainText('朱達道');
  await expect(page.locator('.case-title').first()).toHaveText('MQTT Broker Mesh');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Personal', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'View projects' })).toBeVisible();
  await page.getByRole('link', { name: 'Switch to RPG mode' }).click();
  await expect(page.getByRole('navigation', { name: 'Explore Maple Town' })).toBeVisible();
  await page.getByRole('button', { name: '切換至繁體中文' }).click();
  await page.getByRole('link', { name: '返回正式版' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant');
  await expect(page.getByRole('link', { name: '瀏覽專案' })).toBeVisible();
});

test('catalog filters, search and the open article survive language changes', async ({ page }) => {
  await page.goto('/?lang=en#articles/tech');
  await page.getByRole('button', { name: 'Programming' }).click();
  await page.getByRole('searchbox').fill('coding time');
  await expect(page.locator('.article-list li')).toHaveCount(1);
  await page.locator('.language-switch').click();
  await expect(page.getByRole('button', { name: '程式設計' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('searchbox')).toHaveValue('coding time');
  await page.getByRole('link', { name: /閱讀全文.*規格/ }).click();
  await page.locator('.language-switch').click();
  await expect(page).toHaveURL(/lang=en#articles\/ai-era-software-teams$/);
  await expect(page.locator('.essay')).toContainText('specifications');
  await expect(page.locator('.essay')).not.toContainText(/\p{Script=Han}/u);
});

test('all published articles and project details have English copy', async ({ page }) => {
  const { articles } = JSON.parse(readFileSync('app/village/articles.json', 'utf8'));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/?lang=en#projects');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  for (const tab of ['Company', 'Personal']) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    for (const card of await page.locator('.case').all()) {
      await card.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog).not.toContainText(/\p{Script=Han}/u);
      await dialog.getByRole('button', { name: 'Close project' }).click();
    }
  }
  for (const { slug } of articles) {
    await page.goto('/?lang=en#articles/' + slug);
    await expect(page.locator('.essay')).toBeVisible();
    await expect(page.locator('.essay')).not.toContainText(/\p{Script=Han}/u);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('the RPG reader switches languages in place on a phone', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/rpg?lang=en#articles/mqtt-broker-mesh');
  const room = page.getByRole('dialog');
  await room.getByRole('button', { name: 'Recovery' }).click();
  await room.getByRole('button', { name: '切換至繁體中文' }).click();
  await expect(room.getByRole('button', { name: '復原流程' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(room.locator('h3')).toContainText('六台 ESP32');
  await expect(page).toHaveURL(/lang=zh#articles\/mqtt-broker-mesh$/);
});
