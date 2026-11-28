import test from 'node:test';
import assert from 'node:assert/strict';
import { PROMPTS, MOODS, GENERATIONS } from '../public/js/core/prompts.js';
import { rng, shuffle, buildDeck, bridgePartner, nextTurn, initialGame, draw, swap, answer, cleanText, validPlayers, generationsAt, promptById } from '../public/js/core/deck.js';

const fam = [{ name: 'Nani', gen: 'elder' }, { name: 'Ammu', gen: 'adult' }, { name: 'Rafi', gen: 'teen' }];
const allMoods = MOODS.map((m) => m.id);

test('prompt ids are unique and every card has a known mood and kind', () => {
  const ids = new Set(PROMPTS.map((p) => p.id));
  assert.equal(ids.size, PROMPTS.length);
  for (const p of PROMPTS) {
    assert.ok(allMoods.includes(p.mood), p.id);
    assert.ok(['bridge', 'solo'].includes(p.kind), p.id);
    assert.ok(p.text.length > 20 && p.text.length < 120, p.id);
  }
});
test('deck has at least 16 Then & Now bridge cards', () => {
  assert.ok(PROMPTS.filter((p) => p.kind === 'bridge').length >= 16);
});
test('rng is deterministic and in [0,1)', () => {
  const a = rng(42); const b = rng(42);
  for (let i = 0; i < 100; i += 1) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
});
test('shuffle keeps every element and does not mutate input', () => {
  const src = [1, 2, 3, 4, 5, 6, 7];
  const out = shuffle(src, 9);
  assert.deepEqual([...out].sort(), src);
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(shuffle(src, 9), out);
  assert.notDeepEqual(shuffle(src, 10), out);
});
test('buildDeck filters by mood', () => {
  const d = buildDeck({ players: fam, moods: ['funny'], seed: 1 });
  assert.ok(d.length > 0);
  for (const id of d) assert.equal(promptById(id).mood, 'funny');
});
test('a kid at the table yields a kid-safe deck', () => {
  const d = buildDeck({ players: [...fam, { name: 'Zoya', gen: 'kid' }], moods: allMoods, seed: 3 });
  assert.ok(d.every((id) => promptById(id).kidSafe));
  const full = buildDeck({ players: fam, moods: allMoods, seed: 3 });
  assert.ok(full.length > d.length);
});
test('single-generation tables get no bridge cards', () => {
  const d = buildDeck({ players: [{ name: 'A', gen: 'teen' }, { name: 'B', gen: 'teen' }], moods: allMoods, seed: 2 });
  assert.ok(d.length > 0);
  assert.ok(d.every((id) => promptById(id).kind === 'solo'));
  assert.deepEqual(generationsAt(fam).sort(), ['adult', 'elder', 'teen']);
});
test('bridgePartner picks the furthest generation', () => {
  assert.equal(bridgePartner(fam, 2), 0); // teen -> elder
  assert.equal(bridgePartner(fam, 0), 2); // elder -> teen
  assert.equal(bridgePartner(fam, 1), 2); // adult: elder and teen tie at gap 1; the next player clockwise wins
});
test('bridgePartner returns -1 when nobody differs', () => {
  assert.equal(bridgePartner([{ name: 'A', gen: 'teen' }, { name: 'B', gen: 'teen' }], 0), -1);
  assert.equal(bridgePartner([], 0), -1);
});
test('nextTurn wraps around', () => {
  assert.equal(nextTurn(0, 3), 1);
  assert.equal(nextTurn(2, 3), 0);
  assert.equal(nextTurn(5, 0), 0);
});
test('draw, answer and turn rotation', () => {
  let g = initialGame({ players: fam, moods: allMoods, seed: 11 });
  assert.equal(g.turn, 0);
  g = draw(g);
  assert.ok(g.current);
  g = answer(g, '  Nani   built a snow fort  ');
  assert.equal(g.answered, 1);
  assert.equal(g.turn, 1);
  assert.equal(g.current, null);
  assert.equal(g.memories[0].text, 'Nani built a snow fort');
  assert.equal(g.memories[0].by, 'Nani');
});
test('bridge answers credit both players', () => {
  let g = initialGame({ players: fam, moods: allMoods, seed: 5 });
  for (let i = 0; i < 40 && !(g.current && promptById(g.current).kind === 'bridge'); i += 1) g = draw(g);
  assert.equal(promptById(g.current).kind, 'bridge');
  const asker = g.turn; const partner = g.partner;
  assert.notEqual(partner, -1);
  g = answer(g);
  assert.equal(g.players[asker].stories, 1);
  assert.equal(g.players[partner].stories, 1);
  assert.equal(g.memories.length, 0);
});
test('swap consumes one of two swaps and changes the card', () => {
  let g = draw(initialGame({ players: fam, moods: allMoods, seed: 8 }));
  const first = g.current;
  g = swap(g);
  assert.notEqual(g.current, first);
  assert.equal(g.players[0].swaps, 1);
  g = swap(swap(g));
  assert.equal(g.players[0].swaps, 0);
});
test('swap without a card is a no-op', () => {
  const g = initialGame({ players: fam, moods: allMoods, seed: 8 });
  assert.equal(swap(g), g);
  assert.equal(answer(g), g);
});
test('deck reshuffles when exhausted, never runs dry', () => {
  let g = initialGame({ players: fam, moods: ['funny'], seed: 4 });
  const n = g.deck.length;
  const seen = [];
  for (let i = 0; i < n * 2 + 1; i += 1) { g = draw(g); seen.push(g.current); g = answer(g); }
  assert.equal(new Set(seen.slice(0, n)).size, n);
  assert.ok(seen.every(Boolean));
});
test('no repeats before the deck is exhausted', () => {
  let g = initialGame({ players: fam, moods: allMoods, seed: 99 });
  const ids = [];
  for (let i = 0; i < g.deck.length; i += 1) { g = draw(g); ids.push(g.current); g = answer(g); }
  assert.equal(new Set(ids).size, ids.length);
});
test('cleanText trims, strips control chars and caps on a word boundary', () => {
  assert.equal(cleanText('  a\u0007b  '), 'a b');
  assert.equal(cleanText('one two three four five six', 14), 'one two three…');
  assert.equal(cleanText(null), '');
  assert.ok(cleanText('x'.repeat(50), 10).length <= 11);
});
test('validPlayers drops blanks and repairs unknown generations', () => {
  const v = validPlayers([{ name: '  ', gen: 'teen' }, { name: 'Bo', gen: 'alien' }, { name: 'Cy', gen: 'kid' }]);
  assert.deepEqual(v, [{ name: 'Bo', gen: 'adult' }, { name: 'Cy', gen: 'kid' }]);
  assert.equal(GENERATIONS.length, 4);
});
