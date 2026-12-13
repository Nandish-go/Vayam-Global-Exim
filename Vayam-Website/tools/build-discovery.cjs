// Regenerate only category pages and the sitemap. Never rewrite a hand-edited homepage.
const fs = require('node:fs');
const path = require('node:path');
const { website, categories } = require('../../tools/site-files.cjs');
const renderCategory = require('./category-page.cjs');
const origin = 'https://vayam-global.com/';
const urls = ['', 'privacy.html'];

function generate(relative, contents) {
  const file = path.join(website, relative);
  const output = contents.trimEnd() + '\n';
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === output) return;
  if (process.argv.includes('--check')) throw Error('Regenerate ' + relative + ' using node tools/build.cjs');
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, output);
}

const home = fs.readFileSync(path.join(website, 'index.html'), 'utf8');
for (const category of categories) {
  const route = 'products/' + category.slug + '/';
  if (!home.includes('href="' + route + '"')) throw Error('Missing homepage link to ' + route);
  generate(route + 'index.html', renderCategory(category, categories, origin + route));
  urls.push(route);
}
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => '  <url><loc>' + origin + url + '</loc></url>'),
  '</urlset>'
];
generate('sitemap.xml', sitemap.join('\n'));
console.log(categories.length + ' category pages and ' + urls.length + ' sitemap entries checked.');
