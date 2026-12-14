// Writes the menu, specialities, reviews and Google data (JSON-LD) into the pages as plain HTML,
// so search engines, link previews and AI tools see them without running JavaScript.
// Run after editing the menu or reviews in assets/js/site.js:  node scripts/prerender.js
// It updates src/pages/*.html and src/ld.html, then rebuilds the pages (scripts/build.js).
// Needs Playwright (npm i -D playwright, then npx playwright install chromium).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const build = () => execFileSync(process.execPath, [path.join(__dirname, 'build.js')], { stdio: 'inherit' });
const IDS = ['dishes', 'tabs', 'menuGrid', 'formulas', 'rating', 'reviews'];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };

(async () => {
  build();
  // small static server: /carte → carte.html, like Vercel's cleanUrls
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    else if (!path.extname(p)) p += '.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;

  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { try { localStorage.setItem('sdm-lang', 'fr'); localStorage.setItem('sdm-theme', 'light'); } catch (e) {} });
  const pages = fs.readdirSync(path.join(root, 'src/pages')).filter((f) => f.endsWith('.html'));
  for (const f of pages) {
    const page = await ctx.newPage();
    await page.goto(base + '/' + f.replace(/\.html$/, '').replace(/^index$/, ''), { waitUntil: 'load' });
    const out = await page.evaluate((ids) => {
      const r = { inner: {} };
      ids.forEach((id) => { const el = document.getElementById(id); if (el) r.inner[id] = el.innerHTML; });
      const rating = document.getElementById('rating'); r.ratingHidden = rating ? rating.hidden : true;
      const hr = document.getElementById('heroRating'); r.heroRating = hr ? hr.outerHTML : null;
      const ld = document.getElementById('ld'); r.ld = ld ? ld.textContent : null;
      return r;
    }, IDS);
    await page.close();

    const file = path.join(root, 'src/pages', f);
    let html = fs.readFileSync(file, 'utf8');
    for (const [id, inner] of Object.entries(out.inner)) {
      const re = new RegExp('(<div[^>]*\\bid="' + id + '"[^>]*>)[\\s\\S]*?(<!--/' + id + '-->)');
      if (!re.test(html)) throw new Error('marker not found: ' + id + ' in ' + f);
      html = html.replace(re, (m, open) => {
        if (id === 'rating' && !out.ratingHidden) open = open.replace(' hidden', '');
        return open + inner + '</div><!--/' + id + '-->';
      });
    }
    if (out.heroRating) html = html.replace(/<a id="heroRating"[\s\S]*?<\/a>/, () => out.heroRating);
    fs.writeFileSync(file, html);
    if (out.ld) {
      const ldFile = path.join(root, 'src/ld.html');
      fs.writeFileSync(ldFile, fs.readFileSync(ldFile, 'utf8').replace(/(<script type="application\/ld\+json" id="ld">)[\s\S]*?(<\/script><!--\/ld-->)/, (m, a, b) => a + out.ld.replace(/</g, '\\u003c') + b));
    }
    console.log('prerendered', f);
  }
  await browser.close();
  server.close();
  build();
})();
