/** Word-wrap text into lines that fit `maxWidth` using a measure(text) -> px function. */
export function wrapLines(text, maxWidth, measure, maxLines = Infinity) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (measure(test) <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:!?…]*$/, '')}…`;
    return kept;
  }
  return lines;
}

/** Summary used on the keepsake card and in the end screen. */
export function summarize(game) {
  const totalStories = game.answered;
  const gens = new Set(game.players.map((p) => p.gen));
  const top = [...game.players].sort((a, b) => b.stories - a.stories)[0];
  return {
    stories: totalStories,
    generations: gens.size,
    players: game.players.length,
    memories: game.memories.slice(-4),
    storyteller: top && top.stories > 0 ? top.name : null,
  };
}
