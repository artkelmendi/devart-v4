// usage: node render.mjs <shots.json> <outdir> [name filter]
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url));
const [, , shotsFile, out, only] = process.argv;
const shots = JSON.parse(readFileSync(shotsFile, 'utf8')).filter((s) => !only || s.name.includes(only));
mkdirSync(out, { recursive: true });
const exe = 'C:/Users/Art Kelmendi/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage();
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[err]', String(e)));
await page.route('http://r.local/**', (route) => {
  const p = new URL(route.request().url()).pathname;
  const file = p.startsWith('/three/') ? join(here, 'node_modules', p) : join(here, p === '/' ? 'index.html' : p);
  const type = file.endsWith('.html') ? 'text/html' : 'text/javascript';
  route.fulfill({ body: readFileSync(file), contentType: type });
});
await page.goto('http://r.local/index.html');
await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
for (const s of shots) {
  const t = Date.now();
  const frames = s.spin ? Array.from({ length: s.spin }, (_, i) => i) : [null];
  for (const f of frames) {
    const spec = structuredClone(s);
    spec.w = s.w * (s.ss || 2); spec.h = s.h * (s.ss || 2);
    if (f !== null) spec.items[s.spinItem || 0].spin = (f / s.spin) * Math.PI * 2 + 1e-6;
    const url = await page.evaluate((spec) => window.shoot(spec), spec);
    const name = f === null ? s.name : `${s.name}-${String(f).padStart(2, '0')}`;
    writeFileSync(join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(s.name, Date.now() - t, 'ms');
}
await b.close();
