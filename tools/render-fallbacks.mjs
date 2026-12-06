// Renders the fallback images from the site's own 3D viewer (never from photographs).
// Usage: node tools/render-fallbacks.mjs   (needs Playwright Chromium and Python PIL)
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/img/render');
const TMP = fs.mkdtempSync(path.join((process.env.TMPDIR || '/tmp'), 'renders-'));
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/architectural\//, '') || 'index.html';
  const f = path.join(ROOT, u);
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(b); });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/architectural/index.html`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function render(query, w, h, { screenshot = false } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(`${base}?render=${query}&w=${w}&h=${h}`);
  await page.waitForFunction(() => document.documentElement.dataset.rendered === '1', null, { timeout: 120000 });
  const file = path.join(TMP, `${query.replace(/[^\w-]/g, '_')}-${w}x${h}.png`);
  if (screenshot) await page.screenshot({ path: file });
  else {
    const url = await page.evaluate(() => document.querySelector('#canvas').toDataURL('image/png'));
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
  return file;
}
const enc = (src, dst, w) => execFileSync('python3', [path.join(ROOT, 'tools/encode.py'), src, path.join(OUT, dst), ...(w ? [String(w)] : [])], { stdio: 'inherit' });

// the poster is drawn into the hero's free region with object-fit: contain, so it is rendered at that
// region's shape (about 0.96 at 1440x900): the live model then appears at the same size and place
const home = await render('home', 1536, 1600);
enc(home, 'home-1536.webp'); enc(home, 'home-768.webp', 768);
const steps = ['s1', 's2', 's3', 's4', 'plan', 'levels', 'circle'];
for (let i = 0; i < steps.length; i++) enc(await render(steps[i], 1200, 900), `step-${i + 1}-1200.webp`);
const og = await render('home&paper=1', 1200, 630, { screenshot: true });
execFileSync('python3', ['-c', `from PIL import Image; im=Image.open('${og}').convert('RGB'); im=im.quantize(colors=200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG); im.save('${path.join(OUT, 'og.png')}', optimize=True); import os; print('og.png', os.path.getsize('${path.join(OUT, 'og.png')}')//1024, 'KB')`], { stdio: 'inherit' });
await browser.close();
server.close();
fs.rmSync(TMP, { recursive: true, force: true });
