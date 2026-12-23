import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const root = resolve('out');
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'chrome' } : {});
const files = new Map();
try {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.emulateMedia({ media: 'print' });
  // Render the exported HTML and local assets without starting a server or hydrating React.
  await page.route('**/*', async route => {
    const request = route.request();
    const { origin, pathname } = new URL(request.url());
    const path = resolve(root, '.' + pathname);
    if (origin !== 'https://resume.local' || !path.startsWith(root + sep) || request.resourceType() === 'script') {
      return route.abort();
    }
    await route.fulfill({ path });
  });
  for (const [name, source] of [['English', 'resume'], ['Chinese', 'resume/zh']]) {
    await page.goto('https://resume.local/' + source + '.html');
    const fits = await page.locator('.cv').evaluate(async cv => {
      await document.fonts.ready;
      await cv.querySelector('img').decode();
      const sheets = [...cv.querySelectorAll('.cv-page')];
      return sheets.length === 2 && sheets.every(sheet =>
        sheet.scrollWidth <= sheet.clientWidth && sheet.scrollHeight <= 1123
      );
    });
    if (!fits) throw new Error(name + ' resume overflows A4');
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      tagged: false,
      preferCSSPageSize: true,
    });
    if (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length !== 2) {
      throw new Error(name + ' resume must have two A4 pages');
    }
    files.set(name + '_CV.pdf', pdf);
  }
} finally {
  await browser.close();
}

for (const [filename, pdf] of files) {
  for (const dir of ['public', 'out']) {
    await writeFile(dir + '/assets/' + filename, pdf);
  }
  console.log(filename, pdf.length, 'bytes');
}
