const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dist, categories, files} = require('../tools/site-files.cjs');
const read = name => fs.readFileSync(path.join(dist, name), 'utf8');
const photos = new Map();
for (const name of files.keys()) {
  if (!name.endsWith('.webp')) continue;
  const bytes = fs.readFileSync(path.join(dist, name));
  // These assets are encoded as lossy WebP. A new encoding needs its own header check.
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ', name);
  const width = bytes.readUInt16LE(26) & 0x3fff;
  const height = bytes.readUInt16LE(28) & 0x3fff;
  assert.ok(name.endsWith('-' + width + '.webp'), name);
  assert.ok(bytes.length <= (width <= 640 ? 128 : 225) * 1024, 'Review image size for ' + name);
  photos.set(name, {width, height});
}
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => m.slice(1)));
function images(html) {
  return [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attributes(tag))
    .filter(img => img.src.endsWith('.webp'));
}
const home = read('index.html');
const [hero, ...cards] = images(home);
const preload = attributes(home.match(/<link rel="preload" as="image"[^>]+>/)[0]);
assert.equal(preload.imagesrcset, hero.srcset);
assert.equal(preload.imagesizes, hero.sizes);
assert.equal(hero.fetchpriority, 'high');
assert.equal(cards.length, categories.length);
for (const image of cards) assert.equal(image.loading, 'lazy');
const used = new Set();
for (const img of [hero, ...cards]) {
  for (const candidate of img.srcset.split(',')) {
    const [file, width] = candidate.trim().split(/\s+/);
    assert.equal(photos.get(file)?.width + 'w', width, file);
    used.add(file);
  }
}
assert.deepEqual(used, new Set(photos.keys()), 'Unreferenced or missing image variant');
const products = categories.map(category => {
  const [img] = images(read('products/' + category.slug + '/index.html'));
  assert.equal(img.src, '/assets/images/' + category.image + '-640.webp');
  return img;
});
for (const image of [hero, ...cards, ...products]) {
  assert.deepEqual(photos.get(image.src.replace(/^\//, '')),
    {width:Number(image.width), height:Number(image.height)}, image.src);
}
console.log(photos.size + ' responsive photos passed dimensions, preload and file-size checks.');
