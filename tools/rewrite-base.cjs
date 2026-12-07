/* Product image paths are absolute string literals inside the bundle, and Vite
   does not rewrite those for `base` - only module/asset imports. Without this
   every product photo 404s under a sub-path such as GitHub Pages.

   Usage: node tools/rewrite-base.cjs <distDir> <basePath>
   e.g.   node tools/rewrite-base.cjs app/dist/public /toujours-belle          */
const fs = require('node:fs');
const path = require('node:path');

const DIST = process.argv[2];
const BASE = (process.argv[3] || '').replace(/\/+$/, '');
if (!DIST || !fs.existsSync(DIST)) {
  console.error('rewrite-base: no such dist directory: ' + DIST);
  process.exit(1);
}
if (!BASE) {
  console.log('rewrite-base: base is "/", nothing to rewrite');
  process.exit(0);
}

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|css|html)$/i.test(e.name)) files.push(p);
  }
})(DIST);

let total = 0;
for (const f of files) {
  const before = fs.readFileSync(f, 'utf8');
  const after = before.replace(/(["'`(])\/(images|videos)\//g, (m, q, dir) => `${q}${BASE}/${dir}/`);
  if (after !== before) {
    const count = s => (s.match(new RegExp(`${BASE}/(images|videos)/`, 'g')) || []).length;
    total += count(after) - count(before);
    fs.writeFileSync(f, after, 'utf8');
  }
}
let left = 0;
for (const f of files) left += (fs.readFileSync(f, 'utf8').match(/["'`(]\/(images|videos)\//g) || []).length;
console.log(`rewrote ${total} absolute paths -> ${BASE}/...`);
console.log(`remaining bare /images|/videos literals: ${left}`);
if (left > 0) { console.error('rewrite-base: some literals were missed'); process.exit(1); }
