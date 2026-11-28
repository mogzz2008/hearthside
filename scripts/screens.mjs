// Captures docs/screenshots/*.png for the Devpost gallery.
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const out = new URL('../docs/screenshots/', import.meta.url).pathname;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (s) => p.$eval(s, (e) => e.click());
async function run(vp, tag) {
  await p.setViewport(vp);
  await p.goto(base, { waitUntil: 'networkidle0' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle0' });
  await sleep(900);
  await p.screenshot({ path: `${out}01-gather-${tag}.png` });
  await click('[data-testid="start"]'); await sleep(400);
  let bridge = false;
  for (let i = 0; i < 30; i += 1) {
    await click('[data-testid="draw"]'); await sleep(80);
    bridge = await p.$eval('[data-testid="card-bridge"]', (e) => !e.hidden);
    if (bridge && i > 1) break;
    await p.$eval('[data-testid="memory"]', (e, v) => { e.value = v; }, ['Nani walked to school past the frozen pond', 'Rafi\'s first concert was in a parking lot', 'Ammu still has the knitted scarf'][i % 3]);
    await click('[data-testid="answered"]'); await click('[data-testid="handoff-go"]');
  }
  await sleep(900);
  await p.screenshot({ path: `${out}02-table-${tag}.png` });
  await click('[data-testid="answered"]'); await sleep(500);
  await p.screenshot({ path: `${out}03-handoff-${tag}.png` });
  await click('[data-testid="handoff-go"]');
  await click('[data-testid="finish"]'); await sleep(1000);
  await p.screenshot({ path: `${out}04-keepsake-${tag}.png`, fullPage: true });
}
await run({ width: 1280, height: 800 }, 'desktop');
await run({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true }, 'mobile');
await b.close(); server.close();
