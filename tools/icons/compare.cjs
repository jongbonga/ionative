// `npm run test:icons` (needs Playwright with Chromium).
// Renders every Ionicon twice in Chromium: the browser's own SVG rendering (with Ionicons' CSS) and our parsed
// commands drawn with Path2D the way the native renderers paint them. Reports icons whose pixels differ.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../../.icon-test');
const SIZE = +(process.env.SIZE || 96);

const page_html = `<!doctype html><script type="module">
import * as icons from './icons.mjs';
import { getIconData } from './ionicons.js';
const SIZE = ${SIZE};
const css = "<style>svg{fill:#000}.ionicon{stroke:#000}.ionicon-fill-none{fill:none}.ionicon-stroke-width{stroke-width:32px}</style>";
function canvas() { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c; }
async function reference(src) {
  let svg = decodeURIComponent(src.replace(/^data:image\\/svg\\+xml;utf8,/, ''));
  svg = svg.replace(/(<svg[^>]*>)/, '$1' + css).replace(/<svg /, '<svg width="' + SIZE + '" height="' + SIZE + '" ');
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = canvas(); c.getContext('2d').drawImage(img, 0, 0, SIZE, SIZE); return c;
}
function ours(src) {
  const data = getIconData(src);
  const c = canvas(); const ctx = c.getContext('2d');
  const [vx, vy, vw, vh] = data.viewBox;
  const s = Math.min(SIZE / vw, SIZE / vh);
  ctx.setTransform(s, 0, 0, s, (SIZE - vw * s) / 2 - vx * s, (SIZE - vh * s) / 2 - vy * s);
  for (const sh of data.shapes) {
    const p = new Path2D();
    for (const c of sh.commands) {
      if (c[0] === 'M') p.moveTo(c[1], c[2]); else if (c[0] === 'L') p.lineTo(c[1], c[2]);
      else if (c[0] === 'C') p.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); else p.closePath();
    }
    ctx.fillStyle = ctx.strokeStyle = '#000';
    if (sh.fill) ctx.fill(p, sh.evenOdd ? 'evenodd' : 'nonzero');
    if (sh.stroke) { ctx.lineWidth = sh.stroke; ctx.lineCap = sh.cap; ctx.lineJoin = sh.join; ctx.miterLimit = sh.miterLimit; ctx.stroke(p); }
  }
  return c;
}
function diff(a, b) {
  const x = a.getContext('2d').getImageData(0, 0, SIZE, SIZE).data, y = b.getContext('2d').getImageData(0, 0, SIZE, SIZE).data;
  let bad = 0, total = 0;
  for (let i = 3; i < x.length; i += 4) { if (x[i] > 0 || y[i] > 0) total++; if (Math.abs(x[i] - y[i]) > 96) bad++; }
  return { bad, total };
}
const results = [];
for (const [name, src] of Object.entries(icons)) {
  try {
    const r = diff(await reference(src), ours(src));
    results.push({ name, ...r, ratio: r.bad / Math.max(1, r.total) });
  } catch (e) { results.push({ name, error: String(e) }); }
}
window.__results = results;
window.__render = async (name) => { const a = await reference(icons[name]), b = ours(icons[name]); return [a.toDataURL(), b.toDataURL()]; };
</script>`;

const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page_html), undefined;
  const f = path.join(dir, path.basename(req.url));
  res.setHeader('content-type', 'text/javascript');
  res.end(fs.readFileSync(f));
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction(() => window.__results, null, { timeout: 300000 });
  const results = await page.evaluate(() => window.__results);
  const errors = results.filter((r) => r.error);
  const worst = results.filter((r) => !r.error).sort((a, b) => b.ratio - a.ratio);
  console.log('icons:', results.length, 'errors:', errors.length);
  errors.slice(0, 10).forEach((e) => console.log(e));
  console.log('worst:'); worst.slice(0, 15).forEach((r) => console.log(r.name, r.bad, r.total, r.ratio.toFixed(4)));
  const over = worst.filter((r) => r.ratio > 0.01);
  console.log('over 1% differing pixels:', over.length);
  for (const n of (process.env.DUMP || '').split(',').filter(Boolean)) {
    const [a, b] = await page.evaluate((n) => window.__render(n), n);
    fs.writeFileSync(path.join(dir, n + '-ref.png'), Buffer.from(a.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(dir, n + '-ours.png'), Buffer.from(b.split(',')[1], 'base64'));
  }
  await browser.close();
  server.close();
  process.exit(over.length || errors.length ? 1 : 0);
});
