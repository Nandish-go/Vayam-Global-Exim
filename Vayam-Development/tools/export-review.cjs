// Export the current review as static publishing input; keep the working repo intact.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const source = path.resolve(__dirname, '..');
const repository = path.resolve(source, '..');
const destination = process.argv[2] && path.resolve(process.argv[2]);
if (!destination || destination === repository || destination.startsWith(repository + path.sep)
    || repository.startsWith(destination + path.sep)) {
  throw new Error('Pass an absolute publishing-cache directory outside the working repository.');
}
const publicRoot = path.join(destination, 'dist');
const { analytics, dashboardFiles, reviewFiles } = require('../../tools/site-files.cjs');
const inputs = new Map([...reviewFiles].map(name => [name, path.join(source, name)]));
for (const name of dashboardFiles) inputs.set('dashboard/' + name, path.join(analytics, name));

// Reject stale files before writing. Retain them for the owner to review.
fs.mkdirSync(publicRoot, {recursive:true});
if (fs.lstatSync(publicRoot).isSymbolicLink()) throw Error('Use a regular review directory.');
for (const name of fs.readdirSync(publicRoot, {recursive:true})) {
  const stat = fs.lstatSync(path.join(publicRoot, name));
  const relative = name.split(path.sep).join('/');
  if (stat.isSymbolicLink() || (!stat.isDirectory() && relative !== 'robots.txt' && !inputs.has(relative))) {
    throw Error('Unexpected review path. Inspect it before exporting: ' + name);
  }
}
for (const file of inputs.values()) {
  if (fs.realpathSync(file) !== file || !fs.statSync(file).isFile()) throw Error('Check review input ' + file);
}
for (const [name, file] of inputs) {
  const target = path.join(publicRoot, name);
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.copyFileSync(file, target);
}
const count = inputs.size;
const studio = path.join(publicRoot,'index.html');
fs.writeFileSync(studio,fs.readFileSync(studio,'utf8').replace('Local development collection','Shared design review'),'utf8');
fs.writeFileSync(path.join(publicRoot,'robots.txt'),'User-agent: *\nAllow: /\n# HTML pages carry noindex; crawlers must read that directive.\n','utf8');
fs.mkdirSync(path.join(destination,'.openai'), {recursive: true});
const manifestFile = path.join(destination,'.openai','hosting.json');
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile,'utf8')) : {};
manifest.static = {directory: 'dist'};
fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n','utf8');
const commit = execFileSync('git',['rev-parse','HEAD'],{cwd:repository,encoding:'utf8'}).trim();
fs.writeFileSync(path.join(destination,'README.md'),
  '# Vayam shared design review\n\nGenerated from the single working repository at '+repository+
  ', source commit '+commit+'.\n\nThis is a publishing snapshot, not an additional development checkout. '+
  'Only the review pages, four candidates, baseline, shared public assets and dashboard interface are included. Private reports are excluded. '+
  'Analytics remains disabled. No GitHub push or production website change is made by the exporter.\n','utf8');
console.log(JSON.stringify({publishing_cache:destination,static_directory:publicRoot,files:count,source_commit:commit}));
