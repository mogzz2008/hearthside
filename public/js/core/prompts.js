// Original prompt deck for Hearthside. Every card was written for this project.
// kind: 'bridge' cards are asked to two people from different generations ("Then & Now").
// mood: warm | funny | deep | winter. kidSafe: suitable when a Kid is at the table.
export const PROMPTS = [
  // Then & Now bridge cards
  { id: 'b01', kind: 'bridge', mood: 'winter', kidSafe: true, text: 'What did a perfect snow day look like when you were my age?' },
  { id: 'b02', kind: 'bridge', mood: 'funny', kidSafe: true, text: 'What was the “cool” thing to own when you were 15, and did you ever get one?' },
  { id: 'b03', kind: 'bridge', mood: 'warm', kidSafe: true, text: 'Which song takes you straight back to being a teenager?' },
  { id: 'b04', kind: 'bridge', mood: 'deep', kidSafe: true, text: 'What is something your parents worried about that turned out fine?' },
  { id: 'b05', kind: 'bridge', mood: 'warm', kidSafe: true, text: 'What food tastes like home to you, and who made it best?' },
  { id: 'b06', kind: 'bridge', mood: 'funny', kidSafe: true, text: 'What is the most trouble you ever got into at school?' },
  { id: 'b07', kind: 'bridge', mood: 'deep', kidSafe: false, text: 'What were you most afraid of at 17, and what would you tell that version of you?' },
  { id: 'b08', kind: 'bridge', mood: 'winter', kidSafe: true, text: 'How did your family stay warm, or keep busy, on the coldest night you remember?' },
  { id: 'b09', kind: 'bridge', mood: 'warm', kidSafe: true, text: 'Who was your best friend at 12, and what did you two do all day?' },
  { id: 'b10', kind: 'bridge', mood: 'funny', kidSafe: true, text: 'What technology confused you the first time you used it?' },
  { id: 'b11', kind: 'bridge', mood: 'deep', kidSafe: true, text: 'What is one thing your generation got right that mine should keep?' },
  { id: 'b12', kind: 'bridge', mood: 'warm', kidSafe: true, text: 'What was the first job or chore you were proud of?' },
  { id: 'b13', kind: 'bridge', mood: 'winter', kidSafe: true, text: 'What holiday tradition did you love as a kid that we do not do anymore?' },
  { id: 'b14', kind: 'bridge', mood: 'deep', kidSafe: false, text: 'When did you first feel like a grown-up?' },
  { id: 'b15', kind: 'bridge', mood: 'funny', kidSafe: true, text: 'What slang word did you use that nobody says now? Teach it to us.' },
  { id: 'b16', kind: 'bridge', mood: 'warm', kidSafe: true, text: 'Which teacher, coach, or neighbor changed how you saw yourself?' },
  // Solo cards
  { id: 's01', kind: 'solo', mood: 'warm', kidSafe: true, text: 'Tell us about a small kindness a stranger once did for you.' },
  { id: 's02', kind: 'solo', mood: 'warm', kidSafe: true, text: 'Who at this table taught you something without knowing it?' },
  { id: 's03', kind: 'solo', mood: 'funny', kidSafe: true, text: 'Act out the worst gift you have ever received. Everyone guesses what it was.' },
  { id: 's04', kind: 'solo', mood: 'funny', kidSafe: true, text: 'If this family had a theme song, what would it be? Hum a few seconds.' },
  { id: 's05', kind: 'solo', mood: 'deep', kidSafe: true, text: 'What is a place you wish everyone here could visit with you?' },
  { id: 's06', kind: 'solo', mood: 'deep', kidSafe: false, text: 'What is a decision you made that quietly changed your whole life?' },
  { id: 's07', kind: 'solo', mood: 'winter', kidSafe: true, text: 'Describe your ideal winter evening using only five words.' },
  { id: 's08', kind: 'solo', mood: 'winter', kidSafe: true, text: 'What is the best thing to drink on a cold night, and how do you make it?' },
  { id: 's09', kind: 'solo', mood: 'warm', kidSafe: true, text: 'Name one thing about the person on your left that you admire.' },
  { id: 's10', kind: 'solo', mood: 'funny', kidSafe: true, text: 'What is a rule in this house that makes no sense to a visitor?' },
  { id: 's11', kind: 'solo', mood: 'deep', kidSafe: true, text: 'What do you hope people say about you when you are not in the room?' },
  { id: 's12', kind: 'solo', mood: 'warm', kidSafe: true, text: 'Share a photo on your phone that makes you smile and tell its story.' },
  { id: 's13', kind: 'solo', mood: 'winter', kidSafe: true, text: 'Who would you most like to call this winter, and what would you say first?' },
  { id: 's14', kind: 'solo', mood: 'funny', kidSafe: true, text: 'Which person here would survive longest in a snowstorm, and why?' },
  { id: 's15', kind: 'solo', mood: 'deep', kidSafe: true, text: 'What is a skill you want to learn from someone at this table?' },
  { id: 's16', kind: 'solo', mood: 'warm', kidSafe: true, text: 'What is your favorite memory with the oldest person here?' },
  { id: 's17', kind: 'solo', mood: 'warm', kidSafe: true, text: 'What is your favorite memory with the youngest person here?' },
  { id: 's18', kind: 'solo', mood: 'funny', kidSafe: true, text: 'Tell the story of a time a recipe went completely wrong.' },
  { id: 's19', kind: 'solo', mood: 'deep', kidSafe: true, text: 'What would you like this family to still be doing together in 20 years?' },
  { id: 's20', kind: 'solo', mood: 'winter', kidSafe: true, text: 'What is one way we could help a neighbor this winter?' },
];

export const MOODS = [
  { id: 'warm', label: 'Warm', glyph: '☕' },
  { id: 'funny', label: 'Funny', glyph: '😄' },
  { id: 'deep', label: 'Deep', glyph: '🌙' },
  { id: 'winter', label: 'Winter', glyph: '❄️' },
];

export const GENERATIONS = [
  { id: 'kid', label: 'Kid', glyph: '🧒', order: 0 },
  { id: 'teen', label: 'Teen', glyph: '🎧', order: 1 },
  { id: 'adult', label: 'Adult', glyph: '☕', order: 2 },
  { id: 'elder', label: 'Elder', glyph: '🧣', order: 3 },
];
