// Builds the site pages from src/: src/layout.html (head, top bar, menu bar, footer) + src/pages/*.html.
// Each page starts with a comment holding its settings: {"page","path","title","desc","ld"}.
// Run after any change in src/ or assets/css, assets/js:  node scripts/build.js
// Output: index.html, carte.html, reservation.html, commander.html, a-propos.html at the root (served without .html).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const read = (f) => fs.readFileSync(f, 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const layout = read(path.join(src, 'layout.html'));
const ld = read(path.join(src, 'ld.html'));
// cache-busting version from the shared CSS and JS
const v = crypto.createHash('sha1')
  .update(read(path.join(root, 'assets/css/site.css')))
  .update(read(path.join(root, 'assets/js/site.js')))
  .update(read(path.join(root, 'assets/js/motion.js')))
  .update(read(path.join(root, 'assets/js/steam.js')))
  .digest('hex').slice(0, 8);

const pages = fs.readdirSync(path.join(src, 'pages')).filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const raw = read(path.join(src, 'pages', f));
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\n/);
  if (!m) throw new Error('settings comment missing in ' + f);
  const meta = JSON.parse(m[1]);
  const body = raw.slice(m[0].length).replace(/\s+$/, '').replace(/\{\{V\}\}/g, () => v);
  const html = layout
    .replace(/\{\{TITLE\}\}/g, () => esc(meta.title))
    .replace(/\{\{DESC\}\}/g, () => esc(meta.desc))
    .replace(/\{\{PATH\}\}/g, () => meta.path)
    .replace(/\{\{PAGE\}\}/g, () => meta.page)
    .replace(/\{\{V\}\}/g, () => v)
    .replace('{{LD}}', () => (meta.ld ? ld : ''))
    .replace('{{BODY}}', () => body);
  fs.writeFileSync(path.join(root, f), html);
  console.log('built', f);
}
