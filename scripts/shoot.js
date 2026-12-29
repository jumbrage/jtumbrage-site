#!/usr/bin/env node
/*
 * CDP screenshotter (headless Chrome enforces a ~500px minimum window width, so
 * true 390px mobile shots need Emulation.setDeviceMetricsOverride).
 *   node scripts/shoot.js <url> <width> <height> <out.png> [--mobile]
 * Also prints a JSON line with layout checks (scrollWidth overflow, images w/o alt).
 */
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const [url, w, h, out] = process.argv.slice(2);
const mobile = process.argv.includes("--mobile");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = path.join(os.homedir(), ".hermes/cache/scratch/site-chrome-cdp");
const port = 9300 + Math.floor(Math.random() * 500);

const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${profile}`,
  `--remote-debugging-port=${port}`, "--window-size=1440,2400", "about:blank"], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === "page");
    } catch { await sleep(200); }
  }
  if (!target) throw new Error("no CDP target");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); const waiters = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method) waiters.forEach((wt) => wt(m));
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile });
  const loaded = new Promise((r) => waiters.push((m) => m.method === "Page.loadEventFired" && r()));
  await send("Page.navigate", { url });
  await loaded; await sleep(900);
  const evalRes = await send("Runtime.evaluate", { returnByValue: true, expression: `(() => ({
    scrollWidth: document.documentElement.scrollWidth, innerWidth,
    fontsOk: [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.style).join('|'),
    imgsNoAlt: [...document.images].filter(i=>!i.hasAttribute('alt')).length,
    h1: document.querySelectorAll('h1').length,
    wide: [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.tagName+'.'+e.className)
  }))()` });
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: +w, height: +h, scale: 1 }, captureBeyondViewport: true });
  fs.writeFileSync(out, Buffer.from(shot.result.data, "base64"));
  console.log(JSON.stringify({ out: path.basename(out), ...evalRes.result.result.value }));
  ws.close(); chrome.kill();
})().catch((e) => { console.error(e); chrome.kill(); process.exit(1); });
