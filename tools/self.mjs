// Pictures of this site itself, after the hero or the menu changes, with the dev server running:
//   PW=<package.json beside playwright-core> node tools/self.mjs <outDir> [http://localhost:3030] [word in the name]  then  python tools/self.py <outDir>
// → the social cards (public/og) and the MacBook's screen in the dive (public/work/devart*.webp, -px.png; see Dive.tsx)
import { mkdirSync } from "node:fs"; import { createRequire } from "node:module";
const { chromium } = createRequire(process.env.PW ?? import.meta.url)("playwright-core");
const [OUT, AT = "http://localhost:3030", ONLY = ""] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--hide-scrollbars"] });
const shots = [["home", "/", 1200, 630, 1], ["home-sq", "/sq/", 1200, 630, 1], ["plans", "/plans/", 1200, 630, 1], ["plans-sq", "/sq/plans/", 1200, 630, 1], ["devart", "/", 1512, 898, 2160 / 1512], ["devart-sq", "/sq/", 1512, 898, 2160 / 1512]];
const WORD = { home: "brands.", devart: "brands.", "home-sq": "klientë.", "devart-sq": "klientë." };
for (const [name, path, width, height, deviceScaleFactor] of shots.filter(([n]) => n.includes(ONLY))) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor, colorScheme: "dark" }), p = await c.newPage();
  await p.goto(`${AT}${path}?nointro`, { waitUntil: "load", timeout: 90000 }); await p.addStyleTag({ content: "nextjs-portal{display:none!important}html{scrollbar-gutter:auto!important}" }); await p.waitForTimeout(5000);
  if (WORD[name]) await p.waitForFunction((w) => { const t = document.querySelectorAll("[data-hero-line]")[1]?.textContent.trim(); window.__n = t === w ? (window.__n ?? 0) + 1 : 0; return window.__n > 12; }, WORD[name], { polling: 50, timeout: 30000 });
  await p.screenshot({ path: `${OUT}/${name}.png` }); console.log(name); await c.close();
}
await b.close();
