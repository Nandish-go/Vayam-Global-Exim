const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dist, categories, files} = require('../tools/site-files.cjs');
const read = name => fs.readFileSync(path.join(dist, name), 'utf8');
const photos = new Map();
for (const name of files.keys()) {
  if (!/-\d+\.webp$/.test(name)) continue;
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
assert.equal(preload.href, hero.src);
assert.equal(hero.fetchpriority, 'high');
assert.equal((home.match(/class="category"/g)||[]).length,6);
for (const image of cards) assert.equal(image.loading, 'lazy');
for(const img of [hero,...cards]){
  assert.ok(files.has(img.src),img.src);
  const bytes=fs.readFileSync(path.join(dist,img.src));
  assert.equal(bytes.toString('ascii', 8, 12),'WEBP');
  assert.ok(bytes.length<800*1024,img.src);
}
const catalogue={window:{}};
require('node:vm').runInNewContext(read('assets/data.js'),catalogue);
for(const p of catalogue.window.catalogue.products)assert.ok(files.has('assets/'+p.image),p.image);
const used = new Set();
for (const category of categories) {
  const page=read('products/'+category.slug+'/index.html');
  for(const img of images(page)){
    const variants = img.srcset || img.src + ' ' + img.width + 'w';
    for(const entry of variants.split(',')){
      const [file,width]=entry.trim().split(/\s+/);
      const key=file.replace(/^\//,'');
      assert.equal(photos.get(key)?.width+'w',width,key);
      used.add(key);
    }
  }
}
// Keep both previous image sizes available to existing links and cached pages.
for (const category of categories) {
  const prefix = 'assets/images/' + category.image + '-';
  assert.ok(used.has(prefix + '640.webp'), category.slug);
  assert.ok(photos.has(prefix + (category.image === 'spices' ? 1280 : 960) + '.webp'), category.slug);
}
assert.equal(photos.size, categories.length * 2);
const products = categories.map(category => {
  const [img] = images(read('products/' + category.slug + '/index.html'));
  assert.equal(img.src, '/assets/images/' + category.image + '-640.webp');
  return img;
});
for (const image of products) {
  assert.deepEqual(photos.get(image.src.replace(/^\//, '')),
    {width:Number(image.width), height:Number(image.height)}, image.src);
}
console.log(photos.size + ' responsive photos passed dimensions, preload and file-size checks.');
