// Photographs a client's live site for the work list (see src/content/projects.ts):
//   node tools/capture.mjs <outDir> <slug>=<url> …
// A language kept on the device goes behind the address: tuningshop=https://tuningshop-ks.com/@ts-lang=en
// HIDE="€" in front of it leaves small texts with that in them out of the pictures (sample prices).
// Leaves two PNGs per kind in <outDir>: <slug>-d0 / -p0 (the first screen: 1440×900 @1.5, and
// 440×897 @2 as iPhone Safari) and <slug>-d1 / -p1 (the three screens under it, in one shot, so a
// row that walks by itself leaves no seam). `python tools/pictures.py <outDir> <slug> …` turns them into
// everything in public/work. Uses Playwright's headless shell over the DevTools protocol, no packages.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [OUT, ...sites] = process.argv.slice(2);
const PORT = 9300 + (process.pid % 400);
const root = path.join(process.env.LOCALAPPDATA, "ms-playwright");
const shell = fs.readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()
  .map((d) => path.join(root, d, "chrome-headless-shell-win64", "chrome-headless-shell.exe")).find((p) => fs.existsSync(p));
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cap-"));
const chrome = spawn(shell, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--window-size=1440,900", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const connect = async (url) => {
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    const p = pending.get(m.id);
    if (p) (pending.delete(m.id), m.error ? p.rej(new Error(m.error.message)) : p.res(m.result));
  });
  return (method, params = {}) => new Promise((res, rej) => (pending.set(++id, { res, rej }), ws.send(JSON.stringify({ id, method, params }))));
};
let up;
for (let i = 0; i < 60 && !up; i++) (await sleep(200), (up = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null)));

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
// what stands still on the page would repeat on every screen: bars pinned to an edge go after the first one
const BARS = `document.querySelectorAll("body *").forEach((e)=>{const c=getComputedStyle(e);if((c.position==="fixed"||c.position==="sticky")&&e.offsetHeight>0&&e.offsetHeight<170&&e.offsetHeight<innerHeight*.3){const r=e.getBoundingClientRect();if(r.top<=4||r.bottom>=innerHeight-90)e.style.setProperty("visibility","hidden","important")}})`;
// the buttons that say no to cookies, or close a notice
const CLOSE = `(()=>{const b=[...document.querySelectorAll("button,a")].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==="fixed").find(e=>/^(refuzo|vetëm të nevojshmet|vetëm të domosdoshmet|reject|decline|only necessary|only what.s needed|necessary only|reject all)/i.test(e.textContent.trim()));if(b)b.click();return b?b.textContent.trim():""})()`;

// a cookie note with nothing to refuse is only hidden for the picture, not agreed to
const NOTE = `document.querySelectorAll("body *").forEach((e)=>{if(getComputedStyle(e).position==="fixed"&&/cookie/i.test(e.textContent)&&e.offsetHeight<innerHeight*.6)e.style.setProperty("display","none","important")})`;

const HIDE = process.env.HIDE ? `document.querySelectorAll("body *").forEach((e)=>{if(!e.children.length&&e.textContent.length<20&&e.textContent.includes(${JSON.stringify(process.env.HIDE)}))e.style.setProperty("visibility","hidden","important")})` : "";

const shoot = async (slug, address, phone) => {
  const [url, kept] = address.split("@");
  const t = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
  const send = await connect(t.webSocketDebuggerUrl);
  const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
  const [w, h, k] = phone ? [440, 897, 2] : [1440, 900, 1.5];
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: k, mobile: phone, screenWidth: w, screenHeight: h });
  if (phone) {
    await send("Emulation.setUserAgentOverride", { userAgent: IPHONE, platform: "iPhone" });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  }
  if (kept) await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem(${kept.split("=").map((x) => JSON.stringify(x)).join(",")})` });
  await send("Page.navigate", { url });
  await sleep(6500);
  const said = await run(CLOSE);
  await run(NOTE);
  if (HIDE) await run(HIDE);
  await run(`document.documentElement.style.scrollbarGutter="auto"`);
  await sleep(900);
  // once down and up, so what loads or appears on the way is there
  const tall = await run(`document.scrollingElement.scrollHeight`);
  for (let y = 0; y < Math.min(tall, h * 5); y += h * 0.5) (await run(`window.scrollTo({top:${y},behavior:"instant"})`), await sleep(320));
  await run(`window.scrollTo({top:0,behavior:"instant"})`);
  await sleep(1600);
  const save = async (i, more = {}) => {
    const { data } = await send("Page.captureScreenshot", { format: "png", ...more });
    fs.writeFileSync(path.join(OUT, `${slug}-${phone ? "p" : "d"}${i}.png`), Buffer.from(data, "base64"));
  };
  await save(0);
  await run(`window.scrollTo({top:${h},behavior:"instant"})`);
  await sleep(1200);
  await run(BARS);
  const rest = Math.min(h * 3, tall - h);
  await save(1, { captureBeyondViewport: true, clip: { x: 0, y: h, width: w, height: rest, scale: 1 } });
  console.log(slug, phone ? "phone" : "desktop", "page", tall, "screens", ((h + rest) / h).toFixed(2), said ? `(closed: ${said})` : "");
  await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`);
};

// one browser tab at a time per kind keeps a weak laptop honest
for (const s of sites) {
  const [slug, url] = [s.slice(0, s.indexOf("=")), s.slice(s.indexOf("=") + 1)];
  for (const phone of [false, true]) await shoot(slug, url, phone).catch((e) => console.log(slug, "failed", e.message));
}
chrome.kill();
await sleep(400);
fs.rmSync(profile, { recursive: true, force: true });
process.exit(0);
