import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Keep the original files for the article gallery and browsers without AVIF.
const sources = [
  'site/chip-detail.webp', 'site/port-detail.webp', 'articles/rd-festival.jpg',
  'site/network.webp', 'site/rostarly.webp', 'site/ember.webp',
];
const covers = {};
await mkdir('public/assets/optimized/projects', { recursive: true });
for (const source of sources) {
  const id = source.slice(0, source.lastIndexOf('.'));
  const image = sharp('public/assets/' + source);
  const { width } = await image.metadata();
  const preview = await image.clone().resize(28).blur(0.8).webp({ quality: 45 }).toBuffer();
  const variants = [];
  for (const size of [448, 720, 960]) {
    if (size > width) continue;
    const url = '/assets/optimized/projects/' + id.split('/').at(-1) + '-' + size + '.avif';
    await image.clone().resize(size).avif({ quality: 49, effort: 5 }).toFile('public' + url);
    variants.push(url + ' ' + size + 'w');
  }
  covers[id] = {
    original: '/assets/' + source,
    srcSet: variants.join(', '),
    preview: 'data:image/webp;base64,' + preview.toString('base64'),
  };
}
await writeFile('app/site/covers.json', JSON.stringify(covers, null, 2) + '\n');
