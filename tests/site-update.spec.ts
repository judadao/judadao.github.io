import { expect, test } from '@playwright/test';

const versionRequest = /\/version\.json\?t=\d+$/;

test('an old HTML document can update without React, preserving the current room and cookies', async ({
  page,
  request,
  baseURL,
}) => {
  const { build } = await (await request.get('/version.json')).json();
  expect(build).toBeGreaterThan(0);
  await page.context().addCookies([{ name: 'language', value: 'zh', url: baseURL! }]);
  const visits: URL[] = [];
  await page.route('**/rpg?*', async (route) => {
    if (!route.request().isNavigationRequest()) return route.continue();
    visits.push(new URL(route.request().url()));
    if (visits.length > 1) return route.continue();
    // Simulate an expired application's HTML with no remaining Next.js chunks.
    await route.fulfill({
      contentType: 'text/html',
      body: `<script defer src="/site-update.js?v=1" data-build="1"></script>Old page`,
    });
  });
  const path = '/rpg?from=profile#projects/personal';
  await page.goto(path, { waitUntil: 'commit' });
  await expect(page.locator('.work.personal')).toBeVisible();
  await expect(page).toHaveURL(path);
  await expect(page.locator('script[data-build]')).toHaveAttribute('data-build', String(build));
  expect(visits).toHaveLength(2);
  expect(visits[1].searchParams.get('__build')).toBe(String(build));
  expect(await page.evaluate(() => document.cookie)).toContain('language=zh');
});

test('an open homepage retries after a failed check and never loops on stale HTML', async ({
  page,
  request,
}) => {
  const { build } = await (await request.get('/version.json')).json();
  let checks = 0;
  let visits = 0;
  page.on('request', (req) => {
    if (req.isNavigationRequest()) visits++;
  });
  await page.clock.install();
  await page.route(versionRequest, (route) => {
    checks++;
    if (checks === 1) return route.abort();
    if (checks === 2) return route.fulfill({ json: { build: build - 1 } });
    // The manifest has changed but this edge still sends the old document.
    return route.fulfill({ json: { build: build + 1 } });
  });
  await page.goto('/#skills');
  await expect(page.locator('script[data-build]')).toHaveAttribute('data-build', String(build));
  await expect.poll(() => checks).toBe(1);
  await page.clock.fastForward(60_000);
  await expect.poll(() => checks).toBe(2);
  await expect(page).toHaveURL('/#skills');
  await page.clock.fastForward(60_000);
  await expect(page).toHaveURL(`/?__build=${build + 1}#skills`);
  await expect.poll(() => checks).toBe(4);
  await page.clock.fastForward(60_000);
  await expect.poll(() => checks).toBe(5);
  await expect(page.locator('#skills')).toBeVisible();
  expect(visits).toBe(2);
});

test('restoring a page rechecks the build without interrupting a search or a video', async ({
  page,
}) => {
  let checks = 0;
  await page.route(versionRequest, (route) => {
    checks++;
    return route.continue();
  });
  await page.goto('/rpg#articles/tech');
  const search = page.getByRole('searchbox');
  await search.fill('mqtt');
  await expect.poll(() => checks).toBe(1);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await search.blur();
  await page.evaluate(() => {
    const video = document.createElement('video');
    Object.defineProperty(video, 'paused', { value: false });
    document.body.appendChild(video);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    video.remove();
  });
  expect(checks).toBe(1);
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  await expect.poll(() => checks).toBe(2);
  await expect(search).toHaveValue('mqtt');
});
