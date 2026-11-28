// Narrated demo script for Hearthside. Captions match the spoken words and the on-screen UI.
export const VOICE = 'en-US-AndrewNeural';
export const RATE = '+4%';

export const scenes = [
  {
    id: 'title',
    extra: 0.2,
    prepare: async (h) => { await h.goto('./?seed=68'); await h.eval(() => localStorage.clear()); await h.goto('./?seed=68'); await h.titleCard(); },
    segs: [
      { text: 'This is Hearthside.', act: async () => {} },
      { text: 'Put the phones down. Pass one around.', act: async () => {} },
    ],
  },
  {
    id: 'why',
    extra: 0.3,
    segs: [
      {
        text: 'In 2023, the U.S. Surgeon General reported that about half of American adults experience loneliness.',
        act: async (h) => { await h.hideTitle(); await h.caption('U.S. Surgeon General advisory, 2023: about 1 in 2 adults report loneliness'); await h.hover('#gather-title'); },
      },
      {
        text: 'At winter gatherings, the generations share a room, but not always a conversation. Hearthside is a pass the phone game built to fix that.',
        act: async (h) => { await h.caption('Same room, different screens'); await h.hover('.lede'); },
      },
    ],
  },
  {
    id: 'gather',
    extra: 0.3,
    segs: [
      {
        text: 'Add who is at the table, and tag each person with a generation.',
        act: async (h) => { await h.caption('Who is at the table? Nani, Ammu, Rafi'); await h.hover('[data-testid="players"]'); },
      },
      {
        text: 'Add a kid, like Zoya, and the deck instantly switches to kid safe cards.',
        act: async (h) => {
          await h.caption('Add a kid → kid-safe deck');
          await h.click('[data-testid="gen-kid"]');
          await h.typeInto('[data-testid="new-name"]', 'Zoya');
          await h.click('[data-testid="add-player"]');
          await h.click('[data-testid="mood-deep"]');
          await h.hover('[data-testid="deck-hint"]');
        },
      },
      {
        text: 'Zoya went to bed early, so we remove her, pick a mood, and light the hearth.',
        act: async (h) => {
          await h.caption('Pick a mood · Light the hearth');
          await h.eval(() => document.querySelectorAll('[data-testid="player"] .rm')[3].click());
          await h.sleep(250);
          await h.click('[data-testid="mood-deep"]');
          await h.click('[data-testid="start"]');
        },
      },
    ],
  },
  {
    id: 'bridge',
    extra: 0.4,
    segs: [
      {
        text: 'Tap the deck to draw. This is a Then and Now card.',
        act: async (h) => { await h.caption("Nani's turn · tap to draw"); await h.click('[data-testid="draw"]'); },
      },
      {
        text: 'Nani answers first, then Rafi, the teenager, answers the very same question. Two lifetimes, one prompt.',
        act: async (h) => { await h.caption('Then & Now: the elder and the teen answer the same question'); await h.hover('[data-testid="card-bridge"]'); },
      },
      {
        text: 'Save a one line memory, tap answered, and an ember drops into the memory jar.',
        act: async (h) => {
          await h.caption('Save a memory · it glows in the jar');
          await h.typeInto('[data-testid="memory"]', 'Nani’s family slept by the clay stove in a blackout');
          await h.click('[data-testid="answered"]');
        },
      },
    ],
  },
  {
    id: 'pass',
    extra: 0.3,
    segs: [
      {
        text: 'Then Hearthside tells you who gets the phone next.',
        act: async (h) => { await h.caption('Pass the phone to Ammu'); await h.hover('[data-testid="handoff-go"]'); await h.sleep(900); await h.click('[data-testid="handoff-go"]'); },
      },
      {
        text: 'Ammu draws a solo card. Every player also gets two swaps for a question they would rather skip.',
        act: async (h) => { await h.caption("Ammu's turn · two swaps each"); await h.click('[data-testid="draw"]'); await h.sleep(700); await h.hover('[data-testid="swap"]'); },
      },
    ],
  },
  {
    id: 'far',
    extra: 0.3,
    segs: [
      {
        text: 'Someone could not make it? Ask someone far away copies a link that carries only the question.',
        act: async (h) => { await h.caption('Ask someone far away · the link carries only the question'); await h.click('[data-testid="invite"]'); await h.sleep(1300); await h.goto('./#q=s02&from=Ammu'); },
      },
      {
        text: 'An uncle opens it in another city, sees who asked, and calls back with his answer. No account, and no server.',
        act: async (h) => { await h.caption('No account · no server'); await h.hover('[data-testid="invite-text"]'); },
      },
    ],
  },
  {
    id: 'keep',
    extra: 0.4,
    segs: [
      {
        text: 'Back at the table, the stories keep coming. When the night winds down, tap make our keepsake.',
        act: async (h) => {
          await h.goto('./?seed=68');
          await h.caption('Make our keepsake');
          await h.click('[data-testid="answered"]');
          await h.click('[data-testid="handoff-go"]');
          await h.click('[data-testid="finish"]');
        },
      },
      {
        text: 'Hearthside paints a card with every voice and memory from tonight, ready to print for the fridge or text to the cousin who missed it.',
        act: async (h) => { await h.caption('A keepsake PNG, made in the browser'); await h.hover('[data-testid="keepsake"]'); await h.sleep(1200); await h.hover('[data-testid="download"]'); },
      },
    ],
  },
  {
    id: 'care',
    extra: 0.3,
    segs: [
      {
        text: 'Large text mode for grandparents. Sound is off until you turn it on. Reduced motion is respected.',
        act: async (h) => { await h.caption('Large text · sound off by default · reduced motion'); await h.click('[data-testid="big-text"]'); await h.sleep(900); await h.click('[data-testid="big-text"]'); },
      },
      {
        text: 'And nothing ever leaves the device. Forget everything wipes the night with one tap.',
        act: async (h) => { await h.caption('Nothing leaves the device'); await h.hover('[data-testid="forget"]'); },
      },
    ],
  },
  {
    id: 'end',
    segs: [
      { text: 'Hearthside. Then and Now cards for every generation at the table.', act: async (h) => { await h.endCard(); } },
    ],
  },
];
