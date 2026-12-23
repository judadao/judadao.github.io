import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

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

test('the portal flame stays on the brazier, respects motion settings and lets clicks through', async ({
  page,
}) => {
  await page.goto('/rpg');
  const flame = page.locator('.portal-flame:visible');
  const portal = page.locator('.landmark.personal');
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
    [768, 1024],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(flame).toHaveCount(1);
    const box = (await flame.boundingBox())!;
    const scene = (await page.locator('.moonlight:visible').boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1);
    expect(Math.abs(box.y + box.height - (scene.y + scene.height * 0.522))).toBeLessThan(1);
    expect(await flame.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const paths = flame.locator('path');
  await expect(paths.first()).toHaveCSS('animation-play-state', /running/);
  const box = (await flame.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(portal).toHaveCSS('cursor', 'pointer');
  await expect.poll(async () => (await flame.boundingBox())!.height).toBeGreaterThan(box.height);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page).toHaveURL(/#projects\/personal$/);
  await expect(paths.first()).toHaveCSS('animation-play-state', /paused/);
  await page.keyboard.press('Escape');
  await expect(paths.first()).toHaveCSS('animation-play-state', /running/);
});

test('the status hint is clickable and retires after opening the profile by any route', async ({
  page,
}) => {
  const hint = page.locator('.status-pointer');
  const profile = page.locator('#status');
  const pack = page.locator('.pack');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/rpg');
  await expect(hint).toBeVisible();
  await expect(hint.locator('g')).toHaveCSS('animation-name', 'none');
  await expect(pack).toHaveAccessibleName('角色狀態');
  await hint.click();
  await expect(profile).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pack).toBeFocused();
  await expect(hint).toHaveCount(0);

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await expect(hint.locator('g')).toHaveCSS('animation-name', 'status-point');
  await expect(pack.locator('kbd')).toHaveText('B');
  await page.keyboard.press('b');
  await expect(profile).toBeFocused();
  await page.keyboard.press('b');
  await expect(pack).toBeFocused();
  await expect(hint).toHaveCount(0);

  await page.reload();
  await page.locator('.landmark.guild').click();
  await page.locator('.room-nav').getByRole('button', { name: '角色狀態' }).click();
  await expect(profile).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pack).toBeFocused();
  await expect(hint).toHaveCount(0);
});
