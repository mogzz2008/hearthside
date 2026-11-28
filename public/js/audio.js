// Tiny Web Audio cues. Off by default; nothing plays until the user turns sound on.
let ctx = null;
let on = false;
export function setSound(v) {
  on = v;
  if (on && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (on && ctx && ctx.state === 'suspended') ctx.resume();
}
export function soundOn() { return on; }
function tone(freq, dur, type = 'sine', gain = 0.05, when = 0) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function crackle(n = 6) {
  if (!on || !ctx) return;
  for (let i = 0; i < n; i += 1) {
    const len = Math.floor(ctx.sampleRate * 0.02);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let j = 0; j < len; j += 1) d[j] = (Math.random() * 2 - 1) * Math.exp(-j / (len / 5));
    const s = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 0.06;
    s.buffer = buf;
    s.connect(g).connect(ctx.destination);
    s.start(ctx.currentTime + i * 0.045 + Math.random() * 0.03);
  }
}
export const sfx = {
  tap: () => tone(660, 0.06, 'triangle', 0.035),
  deal: () => { tone(320, 0.12, 'triangle', 0.04); tone(480, 0.16, 'sine', 0.03, 0.05); },
  answer: () => { crackle(7); tone(523.25, 0.25, 'sine', 0.04, 0.05); tone(659.25, 0.3, 'sine', 0.035, 0.12); tone(783.99, 0.4, 'sine', 0.03, 0.2); },
  pass: () => tone(392, 0.18, 'sine', 0.035),
  error: () => tone(160, 0.18, 'square', 0.025),
};
