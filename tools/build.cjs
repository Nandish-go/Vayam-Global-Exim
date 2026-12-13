// Stage exactly the approved public files. No push, no credentials, no recursive folder copy.
const fs = require('node:fs');
const path = require('node:path');
const { root, dist, files } = require('./site-files.cjs');
require('../Vayam-Website/tools/build-discovery.cjs');

function checkPath(file) {
  let current = root;
  for (const part of path.relative(root, file).split(path.sep)) {
    if (part === '..') throw Error('Path outside the repository');
    current = path.join(current, part);
    if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) {
      throw Error('Linked directory or file in release path ' + current);
    }
  }
}

checkPath(dist);
if (fs.existsSync(dist)) {
  for (const name of fs.readdirSync(dist, {recursive: true})) {
    const file = path.join(dist, name);
    checkPath(file);
    if (!fs.statSync(file).isDirectory() && !files.has(name.split(path.sep).join('/'))) {
      throw Error('Unlisted file in dist. Move it out before building: ' + name);
    }
  }
}
for (const [name, source] of files) {
  checkPath(source);
  if (!fs.statSync(source).isFile()) throw Error('Missing public file ' + name);
}
for (const [name, source] of files) {
  const target = path.join(dist, name);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.copyFileSync(source, target);
}
console.log('Prepared ' + files.size + ' public files in dist/. The live site is unchanged.');
