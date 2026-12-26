// Check hand-written public pages against the same details used by the generators.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dist, designs, categories} = require('../tools/site-files.cjs');
const business = require('../Vayam-Website/business.json');
const read = (root, name) => fs.readFileSync(path.join(root, name), 'utf8');
const destinations = {
  'mailto:': business.email,
  'tel:': business.phone.replaceAll(' ', ''),
  'https://wa.me/': business.whatsapp
};
function checkLinks(page, html, expected) {
  const found = new Set();
  for (const [, prefix, value] of html.matchAll(/href="(mailto:|tel:|https:\/\/wa\.me\/)([^"?]*)/g)) {
    assert.equal(value, destinations[prefix], page + ' ' + prefix);
    found.add(prefix);
  }
  assert.deepEqual(found, new Set(expected), page);
}
const home = read(dist, 'index.html');
checkLinks('Home', home, Object.keys(destinations));
checkLinks('Privacy', read(dist, 'privacy.html'), ['mailto:']);
for (const {slug} of categories) {
  checkLinks(slug, read(dist, 'products/' + slug + '/index.html'), ['tel:', 'mailto:']);
}
for (const key of ['gst', 'iec', 'udyam', 'phone', 'email']) {
  assert.ok(home.replace(/>\s+/g,'>').includes('>' + business[key] + '<'), 'Check the displayed ' + key);
}
const vm = require('node:vm');
const live = {window:{}};
vm.runInNewContext(read(dist,'assets/data.js'),live);
const registrations = require('../Vayam-Website/registrations.json');
assert.deepEqual(JSON.parse(JSON.stringify(live.window.catalogue.biz)),{...business,...registrations});
for(const id of Object.values(registrations))assert.ok(home.includes('<dd>'+id+'</dd>'));
assert.equal(live.window.catalogue.products.length,32);
assert.match(home,/class="fine copyright"/);
assert.doesNotMatch(home,/Preview privacy|headline review|data-opt=|noindex/i);
const context = {window:{}};
vm.runInNewContext(read(designs,'assets/data.js'), context);
assert.deepEqual(JSON.parse(JSON.stringify(context.window.catalogue.biz)), business);
for (const variant of ['01','02','03','08']) {
  assert.match(read(designs, variant + '.html'), /src="assets\/data\.js"/);
}
console.log('Public pages and preview catalogue match the company record.');
