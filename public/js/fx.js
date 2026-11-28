// Ambient canvas: snow drifting down, embers rising from the hearth. Honors reduced motion.
export function startFx(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let parts = [];
  let burst = [];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 16000));
    parts = Array.from({ length: n }, (_, i) => spawn(i % 3 === 0 ? 'ember' : 'snow', true));
  }
  function spawn(kind, anywhere = false) {
    return kind === 'snow'
      ? { kind, x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: 1 + Math.random() * 2.2, vy: 0.3 + Math.random() * 0.6, vx: -0.2 + Math.random() * 0.4, ph: Math.random() * 6 }
      : { kind, x: Math.random() * w, y: anywhere ? h * (0.4 + Math.random() * 0.6) : h + 10, r: 1 + Math.random() * 2, vy: -(0.4 + Math.random() * 0.9), vx: -0.3 + Math.random() * 0.6, life: 1, ph: Math.random() * 6 };
  }
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.ph += 0.02;
      p.x += p.vx + Math.sin(p.ph) * 0.3;
      p.y += p.vy;
      if (p.kind === 'snow') {
        if (p.y > h + 10) Object.assign(p, spawn('snow'));
        ctx.fillStyle = 'rgba(230,242,255,0.55)';
      } else {
        p.life -= 0.0025;
        if (p.y < h * 0.25 || p.life <= 0) Object.assign(p, spawn('ember'));
        ctx.fillStyle = `rgba(255,${140 + Math.round(60 * Math.sin(p.ph))},61,${0.25 + 0.5 * p.life})`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    burst = burst.filter((b) => b.life > 0);
    for (const b of burst) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.06; b.life -= 0.018;
      ctx.fillStyle = `rgba(255,${180 + Math.round(70 * b.life)},90,${b.life})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce || burst.length) requestAnimationFrame(frame);
    void t;
  }
  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(frame);
  return {
    sparks(x, y, n = 26) {
      if (reduce) return;
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.5 + Math.random() * 3.5;
        burst.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1 });
      }
    },
  };
}
