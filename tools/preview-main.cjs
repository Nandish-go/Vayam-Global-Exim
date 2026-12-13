// Production routes and the design studio share a single source-to-URL mapping.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {
  files, designs, analytics, dashboardPath, dashboardFiles
} = require('./site-files.cjs');

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'application/javascript',
  '.json':'application/json', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp',
  '.png':'image/png', '.svg':'image/svg+xml', '.ttf':'font/ttf', '.txt':'text/plain',
  '.xml':'application/xml'
};

function resolvePage(url, studio) {
  const name = url.endsWith('/') ? url + 'index.html' : url;
  if (!name.startsWith('/') || name.includes('\\') || name.split('/').some(s => s.startsWith('.'))) return;
  if (!studio) return files.get(name.slice(1));
  if (name.startsWith('/current/')) return files.get(name.slice('/current/'.length));
  if (name.startsWith('/dashboard/')) {
    const file = name.slice('/dashboard/'.length);
    if (dashboardFiles.includes(file)) return path.join(analytics, file);
    return;
  }
  if (/^\/(?:(?:classic|refined|signature|trade|baseline)\/(?:index\.html|theme\.css)|shared\/[\w./-]+|(?:index|privacy|responsive|credits|image-review)\.html)$/.test(name)) {
    return path.join(designs, name);
  }
}

function createPreview(studio = false) {
  return http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
    let url;
    try {
      url = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    } catch { return res.writeHead(400).end(); }
    const aliases = studio ? ['/dashboard', '/current'] : ['/' + dashboardPath];
    if (aliases.includes(url)) return res.writeHead(302, {Location: url + '/'}).end();
    const file = resolvePage(url, studio);
    const type = file && types[path.extname(file)];
    if (!type || !fs.existsSync(file) || !fs.statSync(file).isFile() ||
        fs.realpathSync(file) !== file) return res.writeHead(404).end('Not found');
    res.writeHead(200, {
      'Content-Type': type, 'Cache-Control':'no-store', 'X-Robots-Tag':'noindex, nofollow',
      'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin'
    });
    if (req.method === 'HEAD') return res.end();
    // Absolute product links belong to the business site, even from the studio prefix.
    if (studio && url.startsWith('/current/') && file.endsWith('.html')) {
      const html = fs.readFileSync(file, 'utf8');
      return res.end(html.replace(/\b(src|href|srcset)="\/(?!\/)/g, '$1="/current/'));
    }
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
}

function start(studio = false) {
  const port = Number(process.env.PORT || (studio ? 8770 : 8771));
  const server = createPreview(studio);
  server.listen(port, '127.0.0.1', () =>
    console.log((studio ? 'Design studio' : 'Business website') + ' http://127.0.0.1:' + server.address().port + '/'));
}
module.exports = { createPreview, start };
if (require.main === module) start();
