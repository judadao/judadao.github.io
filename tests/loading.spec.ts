import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('the entry animation covers the module until all three layers are decoded', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/shell(-\d+)?\.webp$/, async route => {
    await held;
    await route.continue();
  });
  await page.goto('/?lang=en', { waitUntil: 'domcontentloaded' });
  const loader = page.locator('.home-loader');
  const layers = page.locator('.silicon img');
  try {
    await expect(loader).toBeVisible();
    await expect(layers.first()).toHaveJSProperty('complete', true);
    await expect(layers.last()).toHaveJSProperty('complete', false);
    await expect(layers.first()).toHaveCSS('opacity', '0');
    await expect(loader.locator('.layer-2')).toHaveCSS('animation-name', 'loader-stack');
  } finally {
    release();
  }
  await expect(loader).toBeHidden();
  await expect(page.locator('.module')).toHaveAttribute('data-ready', 'true');
  for (const image of await layers.all()) await expect(image).toHaveCSS('opacity', '1');
  await page.locator('.language-switch').click();
  await expect(loader).toBeHidden();
});

test('a stalled hero image cannot block the portfolio or reveal a partial board', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/logic(-\d+)?\.webp$/, async route => {
    await held;
    await route.abort();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  try {
    await expect(page.locator('.home-loader')).toBeHidden({ timeout: 5000 });
    await expect(page.locator('.silicon .module-mark')).toBeVisible();
    await expect(page.locator('.silicon .shell')).toHaveCSS('opacity', '0');
    await page.getByRole('link', { name: '瀏覽專案' }).click();
    await expect(page).toHaveURL(/#projects$/);
  } finally {
    release();
  }
  await expect(page.locator('.silicon .logic')).toHaveJSProperty('complete', true);
  await expect(page.locator('.silicon .module-mark')).toBeVisible();
});

test('direct links and reduced motion skip the loading animation', async ({ page }) => {
  await page.goto('/#projects/personal');
  await expect(page.locator('.home-loader')).toBeHidden();
  await expect(page.locator('.case-title').first()).toHaveText('MQTT Broker Mesh');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en');
  await expect(page.locator('.home-loader')).toBeHidden();
  await expect(page.locator('.module')).toHaveAttribute('data-ready', 'true');
});

test('the portfolio and town defer secondary images until needed', async ({ page }) => {
  const images = new Set<string>();
  page.on('request', (request) => {
    if (request.resourceType() === 'image') images.add(new URL(request.url()).pathname);
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('.silicon img').first()).toHaveJSProperty('complete', true);
  expect(images.has('/assets/optimized/io-640.webp')).toBe(true);
  const covers = () => [...images].filter(url => url.startsWith('/assets/optimized/projects/')).sort();
  expect(covers()).toEqual([]);
  const lead = page.locator('.case .card-spotlight').first();
  await lead.evaluate(el => window.scrollBy({
    top: el.getBoundingClientRect().top - innerHeight - 950, behavior: 'instant',
  }));
  await expect.poll(covers).toEqual(['/assets/optimized/projects/chip-detail-720.avif']);
  await page.locator('.case').first().scrollIntoViewIfNeeded();
  await expect.poll(covers).toEqual([
    '/assets/optimized/projects/chip-detail-720.avif',
    '/assets/optimized/projects/port-detail-448.avif',
    '/assets/optimized/projects/rd-festival-448.avif',
  ]);
  await page.locator('.case img').evaluateAll(imgs => Promise.all(imgs.map(img => (img as HTMLImageElement).decode())));
  expect(images.has('/assets/site/chip-detail.webp')).toBe(false);
  expect(images.has('/assets/site/port-detail.webp')).toBe(false);
  expect(images.has('/assets/articles/rd-festival.jpg')).toBe(false);

  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/rpg');
  await expect(page.locator('.pack')).toBeVisible();
  expect(images.has('/assets/optimized/night-street.webp')).toBe(true);
  expect(images.has('/assets/ember/night-street.webp')).toBe(false);
  expect(images.has('/assets/profile.png')).toBe(false);
  expect(images.has('/assets/optimized/profile.webp')).toBe(false);
  await page.locator('.pack').click();
  await expect.poll(() => images.has('/assets/optimized/profile.webp')).toBe(true);
});

test('the download menu prepares both CVs only after opening and reuses the files', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const requests: string[] = [];
  page.on('request', request => {
    if (request.url().endsWith('_CV.pdf')) requests.push(request.url());
  });
  await page.goto('/?lang=en');
  const open = page.getByRole('button', { name: 'Download CV' });
  await expect(open).toBeVisible();
  expect(requests).toHaveLength(0);
  for (const [name, lang] of [['English', 'EN'], ['Chinese', 'ZH']]) {
    await open.click();
    const options = page.getByRole('dialog');
    const link = options.getByRole('link', { name: 'Download ' + name });
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(link).toHaveAttribute('href', /^blob:/);
    const pending = page.waitForEvent('download');
    await link.click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe('Harry_Ju_Resume_' + lang + '.pdf');
    expect(readFileSync(await file.path()).equals(readFileSync('public/assets/' + name + '_CV.pdf'))).toBe(true);
    await expect(options).toBeHidden();
  }
  expect(requests).toHaveLength(2);
});

test('an unavailable warm-up leaves a direct PDF download', async ({ page }) => {
  await page.route('**/assets/*_CV.pdf', route =>
    route.request().resourceType() === 'fetch' ? route.abort() : route.continue(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: '下載履歷' }).click();
  const en = page.getByRole('link', { name: '下載英文版' });
  await expect(en).toHaveAttribute('href', '/assets/English_CV.pdf');
  const pending = page.waitForEvent('download');
  await en.click();
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(/^(Harry_Ju_Resume_EN|English_CV)\.pdf$/);
  expect(readFileSync(await file.path()).equals(readFileSync('public/assets/English_CV.pdf'))).toBe(true);
});
