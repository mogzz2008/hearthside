/**
 * Headless Chrome E2E for Hearthside: every flow, desktop + mobile, 0 console errors, no overflow.
 * Usage: node scripts/qa-browser.mjs
 */
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
let passed = 0;
let failed = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { passed += 1; console.log(`  ok  ${name}`); } else { failed += 1; console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ''}`); }
};
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
const ctx = browser.defaultBrowserContext();
await ctx.overridePermissions(base.slice(0, -1), ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', (r) => errors.push(`requestfailed ${r.url()}`));

const vis = (sel) => page.$eval(sel, (el) => getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0).catch(() => false);
const txt = (sel) => page.$eval(sel, (el) => el.textContent.trim());
const click = (sel) => page.$eval(sel, (el) => { el.scrollIntoView({ block: 'center' }); el.click(); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fresh(hash = '') {
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${base}${hash}`, { waitUntil: 'networkidle0' });
  if (hash) await page.reload({ waitUntil: 'networkidle0' });
}
async function noOverflow() {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    if (document.documentElement.scrollWidth > limit) return false;
    return ![...document.querySelectorAll('body *')].some((el) => {
      const s = getComputedStyle(el);
      if (s.position === 'fixed' || s.display === 'none') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > limit + 8 && el.offsetParent !== null;
    });
  });
}

async function suite(label, viewport) {
  console.log(`\n${label} ${viewport.width}×${viewport.height}`);
  await page.setViewport(viewport);
  errors.length = 0;
  await fresh();
  ok('title mentions Hearthside', (await page.title()).includes('Hearthside'));
  ok('gather screen visible', await vis('[data-testid="screen-gather"]'));
  ok('table screen hidden at start', !(await vis('[data-testid="screen-table"]')));
  ok('three default players', (await page.$$('[data-testid="player"]')).length === 3);
  ok('sound starts muted', (await page.$eval('[data-testid="mute"]', (b) => b.getAttribute('aria-pressed'))) === 'true');
  ok('fonts loaded', await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px Fraunces') && document.fonts.check('16px Atkinson'); }));
  ok('no horizontal overflow on gather', await noOverflow());
  const hint0 = await page.$eval('[data-testid="deck-hint"]', (e) => ({ c: +e.dataset.cards, b: +e.dataset.bridges, t: e.textContent }));
  ok('deck hint counts cards and Then & Now cards', hint0.c > 10 && hint0.b > 5 && /Then & Now/.test(hint0.t), hint0.t);

  // add a player: blank is rejected
  await click('[data-testid="add-player"]');
  ok('blank name rejected', (await page.$$('[data-testid="player"]')).length === 3);
  await click('[data-testid="gen-kid"]');
  ok('kid generation selectable', (await page.$eval('[data-testid="gen-kid"]', (b) => b.getAttribute('aria-checked'))) === 'true');
  await page.type('[data-testid="new-name"]', 'Zoya');
  await click('[data-testid="add-player"]');
  ok('player added', (await page.$$('[data-testid="player"]')).length === 4);
  const hintKid = await txt('[data-testid="deck-hint"]');
  ok('kid at the table switches to a kid-safe deck', /kid-safe/.test(hintKid), hintKid);
  await click('[data-testid="mood-deep"]');
  ok('mood toggles on', (await page.$eval('[data-testid="mood-deep"]', (b) => b.getAttribute('aria-pressed'))) === 'true');
  const kidCards = +(await page.$eval('[data-testid="deck-hint"]', (e) => e.dataset.cards));
  // remove Zoya
  await page.$$eval('[data-testid="player"] .rm', (b) => b[3].click());
  ok('player removed', (await page.$$('[data-testid="player"]')).length === 3);
  const adultCards = +(await page.$eval('[data-testid="deck-hint"]', (e) => e.dataset.cards));
  ok('kid-safe deck drops the grown-up Deep cards', kidCards < adultCards, `${kidCards} vs ${adultCards}`);
  for (const m of ['warm', 'winter', 'funny', 'deep']) await click(`[data-testid="mood-${m}"]`);
  ok('start disabled with no mood', await page.$eval('[data-testid="start"]', (b) => b.disabled));
  ok('hint explains why', /mood/.test(await txt('[data-testid="deck-hint"]')));
  await click('[data-testid="mood-warm"]');
  await click('[data-testid="mood-winter"]');
  ok('start enabled again', !(await page.$eval('[data-testid="start"]', (b) => b.disabled)));

  // start
  await click('[data-testid="start"]');
  await sleep(300);
  ok('table screen shown', await vis('[data-testid="screen-table"]'));
  ok('first turn is Nani', (await txt('[data-testid="turn-name"]')) === "Nani's turn");
  ok('card hidden before draw', !(await vis('[data-testid="card"]')));
  await click('[data-testid="draw"]');
  await sleep(750);
  ok('card dealt', await vis('[data-testid="card"]'));
  ok('card has the deal animation class', await page.$eval('[data-testid="card"]', (c) => c.classList.contains('show')));
  const t1 = await txt('[data-testid="card-text"]');
  ok('card text is a real prompt', t1.length > 20, t1);
  ok('no horizontal overflow on table', await noOverflow());
  // swap
  await click('[data-testid="swap"]');
  await sleep(200);
  const t2 = await txt('[data-testid="card-text"]');
  ok('swap changes the card', t2 !== t1);
  ok('swap counter shows 1 left', /1 left/.test(await txt('[data-testid="swap"]')));
  // invite link
  await click('[data-testid="invite"]');
  await sleep(300);
  const url = await page.$eval('[data-testid="invite"]', (b) => b.dataset.url);
  ok('far-away invite link generated', /#q=[bs]\d\d&from=Nani$/.test(url), url);
  ok('toast confirms', (await txt('[data-testid="toast"]')).length > 10);
  // answer with memory
  await page.type('[data-testid="memory"]', 'Nani built a snow fort in 1971');
  await click('[data-testid="answered"]');
  await sleep(300);
  ok('handoff overlay appears', await page.$eval('[data-testid="handoff"]', (e) => !e.hidden));
  ok('handoff names the next player', (await txt('[data-testid="handoff-name"]')) === 'Ammu');
  ok('story counter is 1', (await page.$eval('[data-testid="story-count"]', (e) => e.dataset.value)) === '1');
  ok('jar uses singular story', (await page.$eval('#story-word', (e) => e.textContent.trim())) === 'story');
  ok('jar aria uses singular story', (await page.$eval('#jar', (e) => e.getAttribute('aria-label'))) === '1 story shared');
  ok('ember dropped into the jar', (await page.$$('#embers .ember')).length === 1);
  ok('memory listed', /snow fort/.test(await txt('[data-testid="memories"]')));
  await page.keyboard.press('Enter');
  await sleep(200);
  ok('Enter dismisses handoff', await page.$eval('[data-testid="handoff"]', (e) => e.hidden));
  ok('answered card is put away and the deck is back', !(await vis('[data-testid="card"]')) && (await vis('[data-testid="draw"]')));
  ok('turn rotated to Ammu', (await txt('[data-testid="turn-name"]')) === "Ammu's turn");
  // play until a bridge card shows up
  let sawBridge = false;
  for (let i = 0; i < 30 && !sawBridge; i += 1) {
    await click('[data-testid="draw"]');
    await sleep(60);
    if (await vis('[data-testid="card-bridge"]')) {
      sawBridge = true;
      const br = await txt('[data-testid="card-bridge"]');
      ok('Then & Now card names a partner from another generation', /answers first, then/.test(br), br);
      ok('Then & Now kind label', /Then & Now/.test(await txt('[data-testid="card-kind"]')));
    }
    await click('[data-testid="answered"]');
    await click('[data-testid="handoff-go"]');
  }
  ok('a Then & Now card appeared', sawBridge);
  const count = +(await page.$eval('[data-testid="story-count"]', (e) => e.dataset.value));
  ok('stories accumulate', count >= 2, String(count));
  // persistence
  await page.reload({ waitUntil: 'networkidle0' });
  ok('session survives reload', await vis('[data-testid="screen-table"]'));
  ok('story count survives reload', +(await page.$eval('[data-testid="story-count"]', (e) => e.dataset.value)) === count);
  // keepsake
  await click('[data-testid="finish"]');
  await sleep(500);
  ok('keepsake screen shown', await vis('[data-testid="screen-keepsake"]'));
  ok('download link has a PNG data URL', (await page.$eval('[data-testid="download"]', (a) => a.href)).startsWith('data:image/png'));
  const painted = await page.$eval('[data-testid="keepsake"]', (c) => { const d = c.getContext('2d').getImageData(540, 250, 1, 1).data; return d[3] === 255; });
  ok('keepsake canvas painted', painted);
  ok('no horizontal overflow on keepsake', await noOverflow());
  await click('[data-testid="again"]');
  ok('keep playing returns to the table', await vis('[data-testid="screen-table"]'));
  await click('[data-testid="finish"]');
  await click('[data-testid="forget"]');
  ok('forget returns to gather with no players', (await vis('[data-testid="screen-gather"]')) && (await page.$$('[data-testid="player"]')).length === 0);
  ok('forget clears storage', await page.evaluate(() => localStorage.getItem('hearthside:v1') === null || !JSON.parse(localStorage.getItem('hearthside:v1')).game));
  // toggles
  await click('[data-testid="big-text"]');
  ok('large text mode scales the root font', await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize) > 18));
  await click('[data-testid="big-text"]');
  await click('[data-testid="mute"]');
  ok('sound toggles on', (await page.$eval('[data-testid="mute"]', (b) => b.getAttribute('aria-pressed'))) === 'false');
  await click('[data-testid="mute"]');
  // invite view
  await fresh(`#q=b01&from=Rafi`);
  ok('invite view shown from link', await vis('[data-testid="screen-invite"]'));
  ok('invite names the sender', (await txt('[data-testid="invite-from"]')) === 'Rafi');
  ok('invite shows the question', /snow day/.test(await txt('[data-testid="invite-text"]')));
  await fresh('#q=bogus&from=x');
  ok('bad invite falls back to gather', await vis('[data-testid="screen-gather"]'));
  ok('0 console errors', errors.length === 0, errors.join(' | '));
}

await suite('Desktop', { width: 1280, height: 800, deviceScaleFactor: 1 });
await suite('Mobile', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

// reduced motion
const rm = await browser.newPage();
await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await rm.goto(base, { waitUntil: 'networkidle0' });
ok('reduced motion: animations collapse', await rm.$eval('.screen', (e) => parseFloat(getComputedStyle(e).animationDuration) < 0.01));
await rm.close();

await browser.close();
server.close();
console.log(`\n${passed}/${passed + failed} checks passed`);
process.exit(failed ? 1 : 0);
