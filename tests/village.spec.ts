import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

for (const [width, height] of [
  [1280, 720],
  [390, 844],
  [320, 568],
]) {
  test(`guild bookmarks jump to projects and back at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/rpg#projects');
    const room = page.locator('.room');
    const index = room.getByRole('navigation', { name: '作品書籤' });
    await expect(index).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const [group, skills] of [
      ['公會製作', ['效能調校', '根因分析', '團隊領導']],
      ['個人創作', ['容錯設計', '排班演算法', 'AI 工具整合']],
    ] as const) {
      await room.getByRole('button', { name: group }).click();
      const works = room.getByRole('article');
      await expect(works).toHaveCount(3);
      for (const [i, skill] of skills.entries()) {
        const bookmark = index.getByRole('button').filter({ hasText: skill });
        await bookmark.click();
        const entry = works.nth(i);
        await expect(entry).toBeFocused();
        const heading = entry.getByRole('heading', { level: 3 });
        await expect(heading).toBeInViewport({ ratio: 1 });
        if (width < 900) {
          const bar = (await room.locator('.room-nav').boundingBox())!;
          expect((await heading.boundingBox())!.y).toBeGreaterThan(bar.y + bar.height);
        }
        await entry.getByRole('button', { name: '回到書籤' }).click();
        await expect(bookmark).toBeFocused();
        await expect(index).toBeInViewport({ ratio: 1 });
      }
      expect(await room.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    }
  });
}

test('street and status shortcuts keep focus on the current destination', async ({ page }) => {
  await page.goto('/rpg');
  const street = page.locator('.street');
  await street.locator('.armory').focus();
  await page.keyboard.press('ArrowRight');
  await expect(street.locator('.personal')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#projects\/personal$/);
  await page.keyboard.press('Escape');
  await expect(street.locator('.personal')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  const prompt = page.getByRole('dialog', { name: '是否下載履歷？' });
  await expect(prompt.getByRole('button', { name: '取消' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(street.locator('.resume')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(street.locator('.academy')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.room')).toBeVisible();
  await page.keyboard.press('b');
  const status = page.locator('#status');
  await expect(status).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(status.getByRole('button', { name: /下載履歷/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(status.getByRole('link', { name: '返回正式版' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(street.locator('.pack')).toBeFocused();
});

test('typing b into the catalog keeps the search open', async ({ page }) => {
  await page.goto('/rpg#articles/tech');
  const search = page.getByRole('searchbox');
  await search.pressSequentially('broker');
  await expect(search).toHaveValue('broker');
  await expect(page.locator('#status')).toBeHidden();
});
