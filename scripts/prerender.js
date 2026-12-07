// Writes the menu, specialities, reviews and Google data (JSON-LD) into index.html as plain HTML,
// so search engines, link previews and AI tools see them without running JavaScript.
// Run after editing the menu data in index.html:  node scripts/prerender.js
// Needs Playwright (npm i -D playwright, then npx playwright install chromium).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const file = path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('sdm-lang', 'fr'); localStorage.setItem('sdm-theme', 'light'); } catch (e) {} });
  await page.goto('file://' + file);
  await page.waitForFunction(() => document.querySelectorAll('#menuGrid .cat').length > 0);
  const out = await page.evaluate(() => {
    const ids = ['dishes', 'tabs', 'menuGrid', 'formulas', 'rating', 'reviews'];
    const r = {};
    ids.forEach((id) => { r[id] = document.getElementById(id).innerHTML; });
    r.ratingHidden = document.getElementById('rating').hidden;
    r.heroRating = document.getElementById('heroRating').outerHTML;
    r.ld = document.getElementById('ld').textContent;
    return r;
  });
  await browser.close();

  let html = fs.readFileSync(file, 'utf8');
  const put = (id, inner) => {
    const re = new RegExp('(<div[^>]*\\bid="' + id + '"[^>]*>)[\\s\\S]*?(<!--/' + id + '-->)');
    if (!re.test(html)) throw new Error('marker not found: ' + id);
    html = html.replace(re, (m, open) => {
      if (id === 'rating' && !out.ratingHidden) open = open.replace(' hidden', '');
      return open + inner + '</div><!--/' + id + '-->';
    });
  };
  ['dishes', 'tabs', 'menuGrid', 'formulas', 'rating', 'reviews'].forEach((id) => put(id, out[id]));
  html = html.replace(/<a id="heroRating"[\s\S]*?<\/a>/, out.heroRating);
  html = html.replace(/(<script type="application\/ld\+json" id="ld">)[\s\S]*?(<\/script><!--\/ld-->)/, (m, a, b) => a + out.ld.replace(/</g, '\\u003c') + b);
  fs.writeFileSync(file, html);
  console.log('index.html prerendered');
})();
