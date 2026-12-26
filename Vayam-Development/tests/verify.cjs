// Static checks for the four public concepts. No server, dashboards or external services required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {reviewFiles,designs}=require('../../tools/site-files.cjs');
const read=name=>fs.readFileSync(path.join(designs,name),'utf8');
const pages=['01','02','03','08'];
const allowed=name=>assert.ok(reviewFiles.has(name),'Missing review file '+name);
const manifest=require('../tools/review-files.json');
assert.equal(new Set(manifest).size,manifest.length);
const actual=fs.readdirSync(designs,{recursive:true,withFileTypes:true})
  .filter(entry=>!entry.isDirectory())
  .map(entry=>path.relative(designs,path.join(entry.parentPath,entry.name)).split(path.sep).join('/'));
assert.deepEqual(actual.sort(),[...reviewFiles].sort(),'Keep only the review files in the Round 3 archive.');
assert.deepEqual(manifest.filter(n=>n.endsWith('.html')).sort(),[...pages.map(id=>id+'.html'),'credits.html','index.html']);
for(const name of reviewFiles){
  const file=path.join(designs,name);
  assert.ok(fs.statSync(file).isFile() && fs.realpathSync(file)===file);
  assert.doesNotMatch(name,/(^|\/)(tools|tests|dashboard|private-reports|\.local)\//i);
  if(!/\.(js|html|css)$/.test(name))continue;
  const source=read(name);
  assert.doesNotMatch(source,/file:\/\/|localhost:|127\.0\.0\.1|gtag\(|Vayam-Analytics-Dashboard/);
  if(name.endsWith('.js'))new vm.Script(source,{filename:name});
  if(name.endsWith('.css'))for(const [,url] of source.matchAll(/url\(['"]?([^)"']+)['"]?\)/g)){
    if(!/^(?:data:|%23|#)/.test(url))allowed(path.posix.join(path.posix.dirname(name),url));
  }
  if(name.endsWith('.html')){
    assert.match(source,/noindex/);
    for(const [,url] of source.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(!url.includes('$')&&!url.startsWith('#')&&!/^[a-z]+:/.test(url))allowed(url.split('#')[0]);
    }
  }
}
const context={window:{}};
vm.runInNewContext(read('assets/data.js'),context);
const {products,biz}=JSON.parse(JSON.stringify(context.window.catalogue));
assert.deepEqual(products.map(p=>p.id),require('./catalogue-ids.json'));
assert.deepEqual(biz,require('../../Vayam-Website/business.json'));
for(const p of products)allowed('assets/'+p.image);
for(const id of pages){
  const html=read(id+'.html');
  assert.ok(html.includes('data-v="'+Number(id)+'"'));
  for(const name of ['data','shared','contact','views','shop','orders','world','globe','refine'])assert.ok(html.includes('assets/'+name+'.js'));
  for(const mode of ['1440','390','collection','guide'])allowed('previews/'+id+'-'+mode+'.jpg');
}
console.log('Verified four finalists, 32 catalogue entries and '+reviewFiles.size+' allowlisted files.');
