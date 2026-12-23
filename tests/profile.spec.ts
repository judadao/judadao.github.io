import { expect, test } from '@playwright/test';

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test('expanding history keeps the status panel and menu aligned', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await page.evaluate(() => document.fonts.ready);
  const status = page.locator('#status');
  await expect(status.getByText('學習加速', { exact: true })).toBeVisible();
  const widths = () =>
    status.locator('.notice, .paper, .snapshot, .profile-actions').evaluateAll((items) =>
      items.map((item) => {
        const { x, width } = item.getBoundingClientRect();
        return { x, width };
      }),
    );
  const email = status.getByRole('link', { name: 'harryju3@gmail.com' });
  const toggle = status.getByRole('button', { name: '展開冒險紀錄' });
  await expect(email).toHaveAttribute('href', 'mailto:harryju3@gmail.com');
  await expect(status.locator('.contact .stat-label svg')).toBeVisible();
  await expect(status.locator('.contact button')).toHaveCount(0);
  await expect(status.locator('.profile-heading').first()).toContainText('冒險者檔案');
  await expect(toggle).toHaveAttribute('aria-controls', 'history');
  for (const [width, height] of [
    [1366, 768],
    [1152, 612],
    [1024, 576],
    [812, 375],
    [568, 320],
    [390, 844],
    [375, 667],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(email).toBeInViewport({ ratio: 1 });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    const fits = () =>
      status
        .locator('.paper')
        .evaluate(
          (el) =>
            el.scrollTop === 0 &&
            el.scrollHeight === el.clientHeight &&
            el.scrollWidth === el.clientWidth,
        );
    expect(await fits(), `collapsed profile at ${width}x${height}`).toBe(true);
    if (width === 1152 || width === 390) {
      await expect(status.getByText('CI/CD / Docker / YAML / PyTorch')).toBeInViewport({ ratio: 1 });
    }
    const rows = await status
      .locator('.credential .stat-label')
      .evaluateAll((els) => els.map((el) => [el.textContent, el.getBoundingClientRect().x]));
    expect(rows.map(([text]) => text)).toEqual(['職業', '師承', '信鴿']);
    expect(new Set(rows.map(([, x]) => x)).size).toBe(1);
    const before = await widths();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await status.locator('.profile-heading').first().click();
    await expect(status.locator('#history strong').first()).toBeInViewport();
    await expect(status.getByText('中央研究院 · 實習生')).toBeVisible();
    expect(await widths()).toEqual(before);
    const collapse = status.getByRole('button', { name: '收起冒險紀錄' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await collapse.click();
    expect(await widths()).toEqual(before);
    expect(await fits()).toBe(true);
  }
});

test('HP and MP stay still while the three activity icons animate', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  const meters = page.locator('.meters svg use');
  const activities = page.locator('.effects svg use');
  await expect(meters).toHaveCount(2);
  await expect(activities).toHaveCount(3);
  for (const icon of await meters.all()) {
    await expect(icon).toHaveCSS('animation-name', 'none');
    await expect(icon).toHaveAttribute('width', '16');
  }
  for (const icon of await activities.all()) {
    await expect(icon).toHaveCSS('animation-name', 'pixel-strip');
  }
});

test('hover keeps the button under the pointer and preserves its texture', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/rpg');
  await page.locator('.pack').click();
  await page.evaluate(() => document.fonts.ready);
  const checkEdge = async (selector: string) => {
    const button = page.locator(selector).first();
    await button.scrollIntoViewIfNeeded();
    const before = (await button.boundingBox())!;
    const texture = await button.evaluate((el) => getComputedStyle(el).backgroundImage);
    await page.mouse.move(before.x + 1, before.y + before.height / 2);
    await button.evaluate(async (el) => {
      await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
    });
    expect(await button.evaluate((el) => el.matches(':hover')), selector).toBe(true);
    expect(await button.boundingBox(), selector).toEqual(before);
    expect(await button.evaluate((el) => getComputedStyle(el).backgroundImage), selector).toBe(
      texture,
    );
  };
  await checkEdge('.profile-actions a');
  await checkEdge('.profile-actions button');
  await page.keyboard.press('Escape');
  await expect(page.locator('.pack')).toBeFocused();
  await expect(page.locator('.pack')).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('.street .pixel-icon')).toHaveCount(0);
  await expect(page.locator('.pack .pixel-icon')).toHaveCount(0);
  await checkEdge('.pack');
  await checkEdge('.landmark.academy');
  await checkEdge('.landmark.resume');
  await page.locator('.landmark.guild').click();
  await checkEdge('.room-nav button');
  await checkEdge('.journal .room-link');
});
