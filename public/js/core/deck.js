import { PROMPTS, GENERATIONS } from './prompts.js';

/** Small deterministic PRNG (mulberry32) so shuffles are testable and replayable. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, seed) {
  const r = rng(seed);
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Distinct generations represented by the players. */
export function generationsAt(players) {
  return [...new Set(players.map((p) => p.gen))];
}

/**
 * Build the deck for this table. Bridge cards need at least two generations;
 * when a kid is present only kid-safe cards are used.
 */
export function buildDeck({ players, moods, seed = 1, prompts = PROMPTS }) {
  const gens = generationsAt(players);
  const kid = gens.includes('kid');
  const allowBridge = gens.length >= 2;
  const pool = prompts.filter((p) => moods.includes(p.mood)
    && (!kid || p.kidSafe)
    && (allowBridge || p.kind !== 'bridge'));
  return shuffle(pool, seed).map((p) => p.id);
}

export function genOrder(gen) {
  const g = GENERATIONS.find((x) => x.id === gen);
  return g ? g.order : 0;
}

/**
 * For a bridge card asked by `askerIndex`, pick the partner whose generation is
 * furthest from the asker's (ties: the next player clockwise). Returns an index or -1.
 */
export function bridgePartner(players, askerIndex) {
  const asker = players[askerIndex];
  if (!asker) return -1;
  let best = -1;
  let bestGap = 0;
  for (let step = 1; step < players.length; step += 1) {
    const i = (askerIndex + step) % players.length;
    const gap = Math.abs(genOrder(players[i].gen) - genOrder(asker.gen));
    if (gap > bestGap) {
      best = i;
      bestGap = gap;
    }
  }
  return best;
}

export function nextTurn(turn, count) {
  if (count <= 0) return 0;
  return (turn + 1) % count;
}

/** Game state reducer. Pure; the UI renders whatever it returns. */
export function initialGame({ players, moods, seed }) {
  return {
    players: players.map((p) => ({ ...p, swaps: 2, stories: 0 })),
    moods,
    seed,
    deck: buildDeck({ players, moods, seed }),
    pos: 0,
    turn: 0,
    current: null,
    partner: -1,
    memories: [],
    answered: 0,
  };
}

export function promptById(id, prompts = PROMPTS) {
  return prompts.find((p) => p.id === id) || null;
}

function reshuffleIfEmpty(g) {
  if (g.pos < g.deck.length) return g;
  const seed = g.seed + 7919;
  return { ...g, seed, pos: 0, deck: buildDeck({ players: g.players, moods: g.moods, seed }) };
}

export function draw(g) {
  const s = reshuffleIfEmpty(g);
  if (!s.deck.length) return { ...s, current: null, partner: -1 };
  const id = s.deck[s.pos];
  const card = promptById(id);
  const partner = card && card.kind === 'bridge' ? bridgePartner(s.players, s.turn) : -1;
  return { ...s, pos: s.pos + 1, current: id, partner };
}

export function swap(g) {
  const p = g.players[g.turn];
  if (!p || p.swaps <= 0 || !g.current) return g;
  const players = g.players.map((x, i) => (i === g.turn ? { ...x, swaps: x.swaps - 1 } : x));
  return draw({ ...g, players });
}

export function answer(g, memoryText = '') {
  if (!g.current) return g;
  const text = cleanText(memoryText, 140);
  const players = g.players.map((x, i) => (i === g.turn || i === g.partner ? { ...x, stories: x.stories + 1 } : x));
  const memories = text
    ? [...g.memories, { by: g.players[g.turn].name, card: g.current, text }]
    : g.memories;
  return { ...g, players, memories, answered: g.answered + 1, current: null, partner: -1, turn: nextTurn(g.turn, g.players.length) };
}

/** Trim, collapse whitespace, strip control characters, cap length on a word boundary. */
export function cleanText(input, max = 40) {
  const s = [...String(input ?? '')].map((ch) => { const c = ch.charCodeAt(0); return c < 32 || c === 127 ? ' ' : ch; }).join('').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trim()}…`;
}

export function validPlayers(players) {
  return players.filter((p) => cleanText(p.name, 24).length > 0)
    .map((p) => ({ name: cleanText(p.name, 24), gen: GENERATIONS.some((g) => g.id === p.gen) ? p.gen : 'adult' }));
}
