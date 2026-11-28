import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeInvite, decodeInvite } from '../public/js/core/share.js';
import { wrapLines, summarize } from '../public/js/core/keepsake.js';
import { initialGame, draw, answer } from '../public/js/core/deck.js';

test('invite round-trips through the URL hash', () => {
  const h = encodeInvite({ card: 'b01', from: 'Rafi' });
  assert.match(h, /^#q=b01&from=Rafi$/);
  assert.deepEqual(decodeInvite(h), { card: 'b01', from: 'Rafi' });
});
test('invite rejects unknown cards and empty hashes', () => {
  assert.equal(decodeInvite('#q=zzz&from=x'), null);
  assert.equal(decodeInvite(''), null);
  assert.equal(decodeInvite('#from=x'), null);
});
test('invite sanitizes the sender name', () => {
  const d = decodeInvite(`#q=s01&from=${encodeURIComponent('<b>A very long name that keeps going on</b>')}`);
  assert.ok(d.from.length <= 25);
  assert.equal(decodeInvite('#q=s01').from, 'Someone who misses you');
});
test('wrapLines wraps by measured width and ellipsizes overflow', () => {
  const m = (t) => t.length * 10;
  assert.deepEqual(wrapLines('aa bb cc dd', 50, m), ['aa bb', 'cc dd']);
  const l = wrapLines('one two three four five six seven', 90, m, 2);
  assert.equal(l.length, 2);
  assert.ok(l[1].endsWith('…'));
  assert.deepEqual(wrapLines('superlongword', 30, m), ['superlongword']);
});
test('summarize counts stories, generations and the storyteller', () => {
  const fam = [{ name: 'Nani', gen: 'elder' }, { name: 'Rafi', gen: 'teen' }];
  let g = initialGame({ players: fam, moods: ['warm', 'funny', 'deep', 'winter'], seed: 2 });
  assert.equal(summarize(g).storyteller, null);
  g = answer(draw(g), 'first');
  g = answer(draw(g), 'second');
  g = answer(draw(g));
  const s = summarize(g);
  assert.equal(s.stories, 3);
  assert.equal(s.generations, 2);
  assert.equal(s.players, 2);
  assert.equal(s.memories.length, 2);
  assert.ok(['Nani', 'Rafi'].includes(s.storyteller));
});
