// Check the public tree, both preview URL schemes and the list used for review exports.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const { once } = require('node:events');
const { files, dist, analytics, dashboardPath, dashboardFiles, reviewFiles } = require('../tools/site-files.cjs');
const { createPreview } = require('../tools/preview-main.cjs');

const allFiles = fs.readdirSync(dist, {recursive:true})
  .filter(name => fs.statSync(path.join(dist, name)).isFile())
  .map(name => name.split(path.sep).join('/')).sort();
assert.deepEqual(allFiles, [...files.keys()].sort());
for (const [url, source] of files) {
  const publicHelpers = ['assets/images/SOURCES.json', dashboardPath + '/tools/responsive-check.html'];
  if (!publicHelpers.includes(url)) assert.doesNotMatch(url, /(?:^|\/)(?:private-reports|docs|tools|tests|Vayam-Development|\.local)(?:\/|$)|\.(?:md|cjs|log|env|json)$/i);
  assert.ok(fs.readFileSync(source).equals(fs.readFileSync(path.join(dist, url))), url);
}
assert.equal(fs.readFileSync(path.join(dist, 'CNAME'), 'utf8').trim(), 'vayam-global.com');
assert.ok(files.has('.nojekyll'));
for (const name of files.keys()) {
  if (name.endsWith('.js')) {
    new Script(fs.readFileSync(path.join(dist, name), 'utf8'), {filename:name});
  }
}
const dashboard = fs.readFileSync(path.join(analytics, 'index.html'), 'utf8');
for (const [, file] of dashboard.matchAll(/(?:src|href)="([^"?#]+)(?:\?[^"]*)?"/g)) {
  if (/^(?:https?:|mailto:|tel:|\.\.\/)/.test(file)) continue;
  assert.ok(dashboardFiles.includes(file), 'Missing dashboard dependency ' + file);
}

async function checkPreview(studio) {
  const server = createPreview(studio).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  async function check(route, status = 200) {
    const response = await fetch(base + route, {method:'HEAD'});
    assert.equal(response.status, status, route);
  }
  try {
    const prefix = studio ? '/current/' : '/';
    for (const name of files.keys()) {
      if (name.startsWith('.') || name === 'CNAME') continue;
      await check(prefix + name.replace(/index\.html$/, ''));
    }
    const panel = studio ? '/dashboard/' : '/' + dashboardPath + '/';
    for (const asset of dashboardFiles) await check(panel + asset + '?preview=1');
    for (const route of ['private-reports/fixture.json','.local/qa.png','tests/report-engine.cjs','docs/SETUP.md']) {
      await check(panel + route, 404);
    }
    if (studio) {
      for (const asset of reviewFiles) await check('/' + asset);
      await check('/shared/private-report.json', 404);
      await check('/tools/review-files.json', 404);
    }
    for (const name of ['/Vayam-Development/01.html','/Vayam-Development/round-3/01.html','/Vayam-Website/business.json','/business.json']) {
      await check(name, 404);
    }
  } finally {
    server.close();
  }
}
(async () => {
  await checkPreview(false);
  await checkPreview(true);
  console.log(allFiles.length + ' release files matched. Website, studio and dashboard routes passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
