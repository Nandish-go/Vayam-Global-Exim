// Check hand-written public pages against the same details used by the generators.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dist, designs, categories} = require('../tools/site-files.cjs');
const business = require('../Vayam-Development/shared/business.json');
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
  assert.ok(home.includes('>' + business[key] + '<'), 'Check the displayed ' + key);
}
assert.equal(read(designs, 'shared/business.js').trim(),
  'window.VAYAM_BUSINESS = ' + JSON.stringify(business) + ';',
  'Regenerate the designs using node Vayam-Development/tools/build.cjs');
for (const variant of ['classic', 'refined', 'signature', 'trade']) {
  checkLinks(variant, read(designs, variant + '/index.html'), Object.keys(destinations));
}
console.log('Contact destinations agree across the public pages and four design previews.');
