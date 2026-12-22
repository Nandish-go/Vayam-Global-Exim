// Run from any directory. The browser suite uses isolated data and intercepts external requests.
const {execFileSync} = require('node:child_process');
const {root, dashboardPath} = require('./site-files.cjs');

const checks = [
  ['Vayam-Website/tools/build-discovery.cjs', '--check'],
  ['tools/build.cjs'],
  ['tests/layout.cjs'],
  ['tests/site-readiness.cjs'],
  ['tests/business.cjs'],
  ['tests/images.cjs'],
  ...['analytics-gates', 'report-engine', 'google-connector'].map(name => [dashboardPath + '/tests/' + name + '.cjs']),
  ['Vayam-Development/tests/verify.cjs']
];
if (process.argv.includes('--browser')) {
  checks.push(['tests/browser-smoke.cjs'], ['tests/production-browser.cjs']);
}
for (const args of checks) {
  console.log('\nChecking ' + args[0]);
  execFileSync(process.execPath, args, {cwd:root, stdio:'inherit'});
}
console.log('\nAll ' + checks.length + ' checks passed.');
