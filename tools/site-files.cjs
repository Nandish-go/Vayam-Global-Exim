// The site, both previews and the design-review exporter share the same public routes.
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const website = path.join(root, 'Vayam-Website/public');
const analytics = path.join(root, 'Vayam-Analytics-Dashboard/public');
const designs = path.join(root, 'Vayam-Development/round-3');
const dist = path.join(root, 'dist');
const dashboardPath = 'Vayam-Analytics-Dashboard';
const categories = require('../Vayam-Website/categories.json');
const slugs = categories.map(item => item.slug);
if (!slugs.every(s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) || new Set(slugs).size !== slugs.length) {
  throw Error('Each category needs a unique URL slug.');
}

// The design studio is a separate export. Never publish an entire working directory.
const reviewFiles = new Set(require('../Vayam-Development/tools/review-files.json'));
for (const name of reviewFiles) {
  if (!/^(?:[\w-]+\/)*[\w-]+\.(?:css|html|js|json|jpg|webp|png|svg|ttf|txt)$/.test(name)) {
    throw Error('Invalid design review asset ' + name);
  }
}

const dashboardFiles = [
  'index.html', 'style.css', 'assets/logo.png', 'sample-data.js', 'report-schema.js',
  'report-validation.js', 'report-engine.js', 'google-connector.js', 'dashboard-views.js', 'dashboard.js'
];
const integrationFiles = [
  'analytics-config.js', 'analytics-consent.css', 'analytics.js', 'measurement-schema.js'
].map(file => 'integration/' + file);
const photos = ['spices', 'rice', 'warehouse', 'grocery', 'packing'].flatMap(name =>
  [640, name === 'spices' ? 1280 : 960].map(width => 'assets/images/' + name + '-' + width + '.webp')
);
const homeAssets = require('../Vayam-Website/home-assets.json');
for (const name of homeAssets) {
  if (!/^assets\/(?:(?:images|fonts)\/)?[\w-]+\.(?:js|ttf|css|jpg|webp|png|txt)$/.test(name)) {
    throw Error('Invalid homepage asset '+name);
  }
}
const businessFiles = [
  'credits.html', ...homeAssets,
  '.nojekyll', 'CNAME', 'index.html', '404.html', 'privacy.html', 'robots.txt', 'sitemap.xml',
  'assets/css/home.css', 'assets/css/category.css', 'assets/js/home.js',
  'assets/images/vayam-logo.png', ...photos,
  ...slugs.map(slug => 'products/' + slug + '/index.html')
];
const files = new Map(businessFiles.map(file => [file, path.join(website, file)]));
// Preserve the two existing direct links for image credits and the responsive viewer.
files.set('assets/images/SOURCES.json', path.join(root, 'Vayam-Website/SOURCES.json'));
for (const file of [...dashboardFiles, ...integrationFiles, 'tools/responsive-check.html']) {
  files.set(dashboardPath + '/' + file, path.join(analytics, file));
}

module.exports = {
  root, website, analytics, designs, dist, categories, dashboardFiles, dashboardPath, files, reviewFiles
};
