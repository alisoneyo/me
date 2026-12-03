/* Alison Eyo · home hub · visuals and scroll interactions
   - window-blind shadows swaying over the hero (from /job)
   - warm brown glow canvases on the workshop card and closing panel (from /ai and /job)
   - Apple-style scroll: hero eases back, video grows into place, Career OS sheets fan out,
     the closing name rises, and a frosted bar slides in once the hero has gone */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
  const still = reduce || saveData;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;

  /* ---------- Glow canvases (drawn tiny, blurred by CSS) ---------- */
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const glows = [
    // Workshop card: espresso to plum with a pink hot spot that follows the cursor
    { el: $('.ws-canvas'), pal: [[20, 16, 18], [44, 26, 32], [96, 34, 58], [176, 30, 86], [60, 40, 38]], bias: (u, v) => .9 - ((u - .95) ** 2 * 2 + (v - .1) ** 2 * 2.6), chk: .82 },
    // Closing panel: the smoky brown of /job's register card, warmed with pink
    { el: $('.closing-canvas'), pal: [[20, 16, 18], [40, 33, 31], [78, 62, 56], [150, 52, 84], [64, 54, 50]], bias: (u, v) => .9 - ((u - .85) ** 2 * 2.2 + (v - .25) ** 2 * 2.4), chk: .76 }
  ].filter(g => g.el);
  glows.forEach(g => { g.mouse = { x: .8, y: .2, tx: .8, ty: .2 }; g.visible = true; g.ctx = g.el.getContext('2d'); });
  const drawGlow = (g, t) => {
    const { ctx, pal, mouse } = g, W = g.el.width, H = g.el.height;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / (W - 1), v = y / (H - 1), dx = u - mouse.x, dy = (v - mouse.y) * .7;
      const hot = Math.exp(-(dx * dx + dy * dy) * 8);
      let w = clamp(g.bias(u, v) + .2 * Math.sin(u * 5 + t * .6) * Math.cos(v * 4 - t * .45) + hot * .4);
      let c = w < .33 ? mix(pal[0], pal[1], w / .33) : w < .66 ? mix(pal[1], pal[2], (w - .33) / .33) : mix(pal[2], pal[3], (w - .66) / .34);
      c = mix(c, pal[4], .15 * Math.max(0, Math.sin(v * 3 + t * .3)));
      const k = (x + y) & 1 ? 1 : g.chk;
      ctx.fillStyle = `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`;
      ctx.fillRect(x, y, 1, 1);
    }
  };
  glows.forEach(g => {
    const host = g.el.parentElement;
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); g.mouse.tx = (e.clientX - r.left) / r.width; g.mouse.ty = (e.clientY - r.top) / r.height; }, { passive: true });
    host.addEventListener('pointerleave', () => { g.mouse.tx = .8; g.mouse.ty = .2; });
  });

  /* ---------- Window-blind shadows ---------- */
  const blindsA = $('.blinds-a'), blindsB = $('.blinds-b');
  const swayBlinds = t => {
    const g = Math.sin(t * 1.1) * .6 + Math.sin(t * 2.6 + 1) * .25 + Math.sin(t * .37 + 2) * .5;
    const f = Math.sin(t * 4.2) * .18 + Math.sin(t * 7.1 + .5) * .09;
    blindsA.style.transform = `rotate(${-9 + g * 3}deg) translateY(${g * 36 + f * 10}px) skewX(${g * 10 + f * 6}deg) scaleY(${1 + (g + f) * .09})`;
    blindsA.style.opacity = .7 + g * .25 + f * .4;
    blindsB.style.transform = `rotate(${-9 + g * 4}deg) translateY(${-g * 24 + f * 22}px) skewX(${g * 13}deg) scaleY(${1 - g * .06})`;
    blindsB.style.opacity = .65 - g * .3;
  };

  /* ---------- Scroll-linked progress (--p from 0 to 1) ---------- */
  const hero = $('#hero'), heroIn = $('[data-hero]'), heroBg = $('.hero-bg'), bar = $('#bar');
  const tracked = $$('[data-scroll]');
  const progress = el => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    // 0 when the top edge meets the bottom of the screen, 1 when it reaches 30% from the top
    return clamp((vh - r.top) / (vh * .7));
  };
  let barOn = false;
  const onScroll = () => {
    const y = scrollY, hh = hero.offsetHeight;
    const hp = clamp(y / (hh * 1.1));
    if (!still) {
      heroIn.style.setProperty('--hp', hp.toFixed(3));
      heroBg.style.transform = `translate3d(0,${y * .35}px,0)`;
      heroBg.style.opacity = (1 - hp * .9).toFixed(3);
    }
    tracked.forEach(el => el.style.setProperty('--p', still ? 1 : progress(el).toFixed(3)));
    const on = y > hh * .8;
    if (on !== barOn) { barOn = on; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', String(!on)); $$('a', bar).forEach(a => { a.tabIndex = on ? 0 : -1; }); }
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- One animation loop, paused for anything off screen ---------- */
  let heroVisible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.target === hero) heroVisible = e.isIntersecting;
      glows.forEach(g => { if (g.el.parentElement === e.target) g.visible = e.isIntersecting; });
    }), { rootMargin: '120px' });
    io.observe(hero); glows.forEach(g => io.observe(g.el.parentElement));
    // Hand-drawn circle round the workshop date, drawn when the card arrives
    const ws = $('#workshop');
    const cio = new IntersectionObserver(es => { if (es[0].isIntersecting) { ws.classList.add('drawn'); cio.disconnect(); } }, { threshold: .6 });
    if (ws) cio.observe(ws);
  }
  if (still) {
    glows.forEach(g => drawGlow(g, 0));
    $('#workshop') && $('#workshop').classList.add('drawn');
    return;
  }
  let last = 0;
  const loop = ts => {
    if (ts - last > 33) {
      last = ts; const t = ts / 1000;
      if (heroVisible && blindsA) swayBlinds(t);
      glows.forEach(g => {
        if (!g.visible) return;
        g.mouse.x += (g.mouse.tx - g.mouse.x) * .06; g.mouse.y += (g.mouse.ty - g.mouse.y) * .06;
        drawGlow(g, t);
      });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  root.classList.add('motion');
})();
