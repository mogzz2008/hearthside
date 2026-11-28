import { PROMPTS, MOODS, GENERATIONS } from './core/prompts.js';
import { buildDeck, initialGame, draw, swap, answer, promptById, cleanText, validPlayers } from './core/deck.js';
import { encodeInvite, decodeInvite } from './core/share.js';
import { wrapLines, summarize } from './core/keepsake.js';
import { startFx } from './fx.js';
import { setSound, soundOn, sfx } from './audio.js';

const $ = (s) => document.querySelector(s);
const KEY = 'hearthside:v1';
const fx = startFx($('#fx'));
const genOf = (id) => GENERATIONS.find((g) => g.id === id) || GENERATIONS[2];

const DEFAULT_PLAYERS = [
  { name: 'Nani', gen: 'elder' },
  { name: 'Ammu', gen: 'adult' },
  { name: 'Rafi', gen: 'teen' },
];

let setup = { players: DEFAULT_PLAYERS.slice(), moods: ['warm', 'winter', 'funny'], pickGen: 'teen' };
let game = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ setup, game })); } catch { /* storage may be blocked; the game still works */ }
}
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.setup?.players)) {
      setup = { ...setup, ...raw.setup, players: validPlayers(raw.setup.players) };
      if (raw.game && Array.isArray(raw.game.players) && raw.game.players.length >= 2) game = raw.game;
    }
  } catch { /* ignore corrupt storage */ }
}

function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.textContent = ''; }, 3200);
}

function burstFrom(el) {
  const r = el.getBoundingClientRect();
  fx.sparks(r.left + r.width / 2, r.top + r.height / 2);
}

// Optional ?seed=N makes a session replayable (used by the demo recording and tests).
function seedFromUrl() {
  const n = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isInteger(n) && n > 0 ? n : null;
}

// ---------- Gather ----------
function renderGather() {
  const ul = $('#players');
  ul.innerHTML = '';
  setup.players.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'player';
    li.dataset.testid = 'player';
    li.innerHTML = `<span aria-hidden="true">${genOf(p.gen).glyph}</span><span class="pname"></span><small>${genOf(p.gen).label}</small>`;
    li.querySelector('.pname').textContent = p.name;
    const rm = document.createElement('button');
    rm.className = 'rm';
    rm.type = 'button';
    rm.textContent = '✕';
    rm.setAttribute('aria-label', `Remove ${p.name}`);
    rm.addEventListener('click', () => { setup.players.splice(i, 1); sfx.tap(); save(); renderGather(); });
    li.appendChild(rm);
    ul.appendChild(li);
  });
  const gp = $('#gen-pick');
  gp.innerHTML = '';
  for (const g of GENERATIONS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gen';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(setup.pickGen === g.id));
    b.dataset.gen = g.id;
    b.dataset.testid = `gen-${g.id}`;
    b.textContent = `${g.glyph} ${g.label}`;
    b.addEventListener('click', () => { setup.pickGen = g.id; sfx.tap(); renderGather(); });
    gp.appendChild(b);
  }
  const md = $('#moods');
  md.innerHTML = '';
  for (const m of MOODS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mood';
    b.dataset.testid = `mood-${m.id}`;
    b.setAttribute('aria-pressed', String(setup.moods.includes(m.id)));
    b.textContent = `${m.glyph} ${m.label}`;
    b.addEventListener('click', () => {
      setup.moods = setup.moods.includes(m.id) ? setup.moods.filter((x) => x !== m.id) : [...setup.moods, m.id];
      sfx.tap(); save(); renderGather();
    });
    md.appendChild(b);
  }
  const n = setup.players.length;
  const deck = buildDeck({ players: setup.players, moods: setup.moods, seed: 1 });
  const bridges = deck.filter((id) => promptById(id).kind === 'bridge').length;
  const gens = new Set(setup.players.map((p) => p.gen)).size;
  const hint = $('#deck-hint');
  let ready = true;
  if (n < 2) { hint.textContent = 'Add at least two people to play.'; ready = false; } else if (!setup.moods.length) { hint.textContent = 'Pick at least one mood.'; ready = false; } else {
    hint.textContent = `${deck.length} cards ready · ${bridges} Then & Now cards across ${gens} generation${gens === 1 ? '' : 's'}${setup.players.some((p) => p.gen === 'kid') ? ' · kid-safe deck' : ''}.`;
  }
  hint.dataset.cards = String(deck.length);
  hint.dataset.bridges = String(bridges);
  $('#start').disabled = !ready;
}

$('#add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#new-name');
  const name = cleanText(input.value, 24);
  if (!name) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); sfx.error(); return; }
  if (setup.players.length >= 8) { $('#deck-hint').textContent = 'Eight is the most a table can hold.'; sfx.error(); return; }
  setup.players.push({ name, gen: setup.pickGen });
  input.value = '';
  sfx.tap();
  save();
  renderGather();
  input.focus();
});

$('#start').addEventListener('click', (e) => {
  game = initialGame({ players: validPlayers(setup.players), moods: setup.moods, seed: seedFromUrl() ?? Math.floor(Math.random() * 1e9) });
  burstFrom(e.currentTarget);
  sfx.deal();
  save();
  show('screen-table');
  renderTable();
});

// ---------- Table ----------
function renderTable() {
  const p = game.players[game.turn];
  $('#turn-title').textContent = `${p.name}'s turn`;
  $('#turn-avatar').textContent = genOf(p.gen).glyph;
  const card = game.current ? promptById(game.current) : null;
  $('#deck').hidden = !!card;
  $('#card').hidden = !card;
  $('#card-actions').hidden = !card;
  if (card) {
    $('#card-kind').textContent = card.kind === 'bridge' ? 'Then & Now · both answer' : `${MOODS.find((m) => m.id === card.mood).label} card`;
    $('#card-text').textContent = card.text;
    const br = $('#card-bridge');
    if (card.kind === 'bridge' && game.partner >= 0) {
      const q = game.players[game.partner];
      br.hidden = false;
      br.textContent = `${p.name} answers first, then ${q.name} (${genOf(q.gen).label.toLowerCase()}) answers the same question.`;
    } else { br.hidden = true; }
    $('#swaps-left').textContent = `(${p.swaps} left)`;
    $('#swap').disabled = p.swaps <= 0;
  }
  const count = game.answered;
  const sc = $('#story-count');
  sc.textContent = String(count);
  sc.dataset.value = String(count);
  const word = count === 1 ? 'story' : 'stories';
  const wordEl = $('#story-word');
  if (wordEl) wordEl.textContent = word;
  $('#jar').setAttribute('aria-label', `${count} ${word} shared`);
  const em = $('#embers');
  while (em.children.length < Math.min(count, 40)) {
    const d = document.createElement('span');
    d.className = 'ember';
    em.appendChild(d);
  }
  while (em.children.length > Math.min(count, 40)) em.lastChild.remove();
  const ol = $('#memories');
  ol.innerHTML = '';
  for (const m of game.memories.slice(-6)) {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = `${m.by}: `;
    li.append(b, document.createTextNode(m.text));
    ol.appendChild(li);
  }
}

function dealCard() {
  const c = $('#card');
  c.classList.remove('show');
  void c.offsetWidth;
  c.classList.add('show');
}

$('#deck').addEventListener('click', (e) => {
  burstFrom(e.currentTarget);
  game = draw(game);
  sfx.deal();
  save();
  renderTable();
  dealCard();
  $('#memory').value = '';
});

$('#swap').addEventListener('click', () => {
  const before = game.current;
  game = swap(game);
  if (game.current === before) { sfx.error(); return; }
  sfx.deal();
  save();
  renderTable();
  dealCard();
});

$('#answered').addEventListener('click', (e) => {
  burstFrom(e.currentTarget);
  sfx.answer();
  game = answer(game, $('#memory').value);
  $('#memory').value = '';
  save();
  renderTable();
  const next = game.players[game.turn];
  $('#handoff-title').textContent = next.name;
  $('#handoff-avatar').textContent = genOf(next.gen).glyph;
  $('#handoff').hidden = false;
  $('#handoff-go').focus();
});

$('#handoff-go').addEventListener('click', () => {
  sfx.pass();
  $('#handoff').hidden = true;
  $('#deck').focus();
});

$('#invite').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}${encodeInvite({ card: game.current, from: game.players[game.turn].name })}`;
  let copied = false;
  try { await navigator.clipboard.writeText(url); copied = true; } catch { copied = false; }
  $('#invite').dataset.url = url;
  toast(copied ? 'Link copied. Text it to someone far away so they can answer too.' : `Share this link: ${url}`);
  sfx.tap();
});

$('#finish').addEventListener('click', () => {
  show('screen-keepsake');
  drawKeepsake();
  sfx.answer();
});
$('#again').addEventListener('click', () => { show('screen-table'); renderTable(); });
$('#forget').addEventListener('click', () => {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  game = null;
  setup = { players: [], moods: ['warm', 'winter', 'funny'], pickGen: 'teen' };
  show('screen-gather');
  renderGather();
});

// ---------- Keepsake ----------
function drawKeepsake() {
  const cv = $('#keepsake');
  const c = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  const s = summarize(game);
  const g = c.createRadialGradient(W / 2, H * 1.05, 50, W / 2, H * 0.7, H);
  g.addColorStop(0, '#7a2e10'); g.addColorStop(0.45, '#2e160b'); g.addColorStop(1, '#160c07');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i += 1) {
    const x = (i * 7919) % W; const y = (i * 104729) % H; const r = 1 + (i % 3);
    c.fillStyle = i % 4 === 0 ? 'rgba(255,160,70,.55)' : 'rgba(230,242,255,.35)';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(255,210,122,.6)'; c.lineWidth = 4; c.strokeRect(40, 40, W - 80, H - 80);
  c.fillStyle = '#ffd27a'; c.font = '700 30px Atkinson, sans-serif'; c.textAlign = 'center';
  c.fillText('HEARTHSIDE · WINTER ' + new Date().getFullYear(), W / 2, 120);
  c.fillStyle = '#fbefe1'; c.font = '800 96px Fraunces, serif';
  c.fillText(`${s.stories} ${s.stories === 1 ? 'story' : 'stories'}`, W / 2, 250);
  c.font = '500 38px Atkinson, sans-serif'; c.fillStyle = '#c9ad93';
  c.fillText(`shared across ${s.generations} generation${s.generations === 1 ? '' : 's'}`, W / 2, 310);
  const names = game.players.map((p) => `${genOf(p.gen).glyph} ${p.name}`).join('   ');
  c.font = '600 40px Atkinson, sans-serif'; c.fillStyle = '#fbefe1';
  wrapLines(names, W - 200, (t) => c.measureText(t).width, 2).forEach((l, i) => c.fillText(l, W / 2, 400 + i * 52));
  let y = 540;
  c.textAlign = 'left';
  const mem = s.memories.length ? s.memories : [{ by: 'Tonight', text: 'We put the phones down and listened.' }];
  for (const m of mem) {
    c.fillStyle = 'rgba(255,247,236,.94)';
    const lines = wrapLines(`“${m.text}”`, W - 260, (t) => { c.font = '600 36px Fraunces, serif'; return c.measureText(t).width; }, 3);
    const boxH = 70 + lines.length * 46;
    if (y + boxH > H - 170) break;
    roundRect(c, 110, y, W - 220, boxH, 24); c.fill();
    c.fillStyle = '#2b1a10'; c.font = '600 36px Fraunces, serif';
    lines.forEach((l, i) => c.fillText(l, 145, y + 56 + i * 46));
    c.fillStyle = '#c2410c'; c.font = '700 26px Atkinson, sans-serif';
    c.fillText(`— ${m.by}`, 145, y + 56 + lines.length * 46);
    y += boxH + 26;
  }
  c.textAlign = 'center'; c.fillStyle = '#ffd27a'; c.font = '700 30px Atkinson, sans-serif';
  if (s.storyteller) c.fillText(`Storyteller of the night: ${s.storyteller}`, W / 2, H - 110);
  try {
    $('#download').href = cv.toDataURL('image/png');
    $('#download').dataset.ready = 'true';
  } catch { /* tainted canvas is impossible here; guard anyway */ }
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// ---------- Chrome ----------
$('#mute').addEventListener('click', (e) => {
  setSound(!soundOn());
  const b = e.currentTarget;
  b.setAttribute('aria-pressed', String(!soundOn()));
  b.textContent = soundOn() ? '🔊 Sound' : '🔇 Sound';
  b.setAttribute('aria-label', soundOn() ? 'Sound on' : 'Sound off');
  sfx.tap();
});
$('#big-text').addEventListener('click', (e) => {
  const on = !document.documentElement.classList.contains('big');
  document.documentElement.classList.toggle('big', on);
  e.currentTarget.setAttribute('aria-pressed', String(on));
  try { localStorage.setItem(`${KEY}:big`, on ? '1' : '0'); } catch { /* ignore */ }
  sfx.tap();
});
addEventListener('keydown', (e) => {
  if (e.target.matches('input')) return;
  if (!$('#handoff').hidden && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#handoff-go').click(); }
});

// ---------- Boot ----------
const invite = decodeInvite(location.hash);
try { if (localStorage.getItem(`${KEY}:big`) === '1') { document.documentElement.classList.add('big'); $('#big-text').setAttribute('aria-pressed', 'true'); } } catch { /* ignore */ }
if (invite) {
  $('#invite-from').textContent = invite.from;
  $('#invite-text').textContent = promptById(invite.card).text;
  show('screen-invite');
} else {
  load();
  renderGather();
  if (game) { show('screen-table'); renderTable(); } else show('screen-gather');
}
window.__hearthside = { PROMPTS, get game() { return game; } };
