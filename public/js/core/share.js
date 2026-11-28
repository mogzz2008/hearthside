import { cleanText } from './deck.js';
import { PROMPTS } from './prompts.js';

/** Encode a "far-away" invitation for one card into a URL hash. No server involved. */
export function encodeInvite({ card, from }) {
  const params = new URLSearchParams();
  params.set('q', card);
  params.set('from', cleanText(from, 24));
  return `#${params.toString()}`;
}

export function decodeInvite(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const card = params.get('q');
  if (!card || !PROMPTS.some((p) => p.id === card)) return null;
  const from = cleanText(params.get('from') || 'Someone who misses you', 24) || 'Someone who misses you';
  return { card, from };
}
