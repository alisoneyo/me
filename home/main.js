/* Alison Eyo · home hub */

const CONFIG = {
  workshop: {
    start: '2027-01-09T20:00:00Z',            // Sat 9 Jan 2027, 8pm UK (GMT)
    minutes: 120,
    pageUrl: '/ai/',
    liveUrl: 'https://www.youtube.com/watch?v=MOGoOagNRlI'
  },
  booking: {
    // Your Cal.com event. Times come live from Cal.com; booking and payment open in a Cal pop-up on this page.
    username: 'alison-eyo-qjx7xv',
    eventSlug: 'book-a-1-1-call-with-me',
    calLink: 'alison-eyo-qjx7xv/book-a-1-1-call-with-me',
    minutes: 45,
    price: '£50',
    weeksAhead: 8
  },
  substack: 'https://thealisoneyo.substack.com',
  email: 'hello@thealisoneyo.com'
};

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  // Remix Icon from the sprite in index.html
  const ico = n => `<svg class="ri" aria-hidden="true"><use href="#ri-${n}"/></svg>`;
  const LONDON = 'Europe/London';
  const userTZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const MONTH = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  // Minutes a time zone is ahead of UTC at a given moment
  const tzOffset = (tz, d) => {
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(d).forEach(x => { p[x.type] = +x.value; });
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(d.getTime() / 6e4) * 6e4) / 6e4;
  };
  const sameAsLondon = d => !userTZ || userTZ === LONDON || tzOffset(userTZ, d) === tzOffset(LONDON, d);
  const fmt = (d, opts, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...opts }).format(d);
  const hm = (d, tz) => fmt(d, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, tz);
  const londonParts = d => { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: LONDON, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).forEach(x => { p[x.type] = +x.value; }); return p; };


  /* ---------- London clock, with the gap to the visitor ---------- */
  const clock = $('#london-time'), diffEl = $('#time-diff');
  const tickClock = () => {
    if (!clock) return; // the hero no longer shows the time
    const now = new Date();
    clock.textContent = hm(now, LONDON);
    clock.dateTime = now.toISOString();
    if (!sameAsLondon(now)) {
      const mins = tzOffset(LONDON, now) - tzOffset(userTZ, now), a = Math.abs(mins);
      const h = Math.floor(a / 60), r = a % 60;
      const gap = r === 0 ? `${h}h` : r === 30 ? `${h || ''}½h` : `${h}h ${r}m`;
      diffEl.textContent = ` · ${gap} ${mins > 0 ? 'ahead of' : 'behind'} you`;
    } else diffEl.textContent = '';
  };

  /* ---------- Talk tabs: 1:1 call | Speaking ---------- */
  const seg = $('.seg');
  if (seg) {
    const tabs = [...seg.querySelectorAll('[role=tab]')];
    const pick = (t, focus) => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const panel = document.getElementById(x.getAttribute('aria-controls')); panel.hidden = !on; if (on && !reduce) { panel.classList.remove('anim'); void panel.offsetWidth; panel.classList.add('anim'); } });
      seg.dataset.tab = t.id === 'tab-speak' ? 'speak' : 'call';
      if (focus) t.focus();
    };
    tabs.forEach(t => t.addEventListener('click', () => pick(t)));
    seg.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); const i = tabs.indexOf(document.activeElement); pick(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); });
  }

  /* ---------- Workshop card ---------- */
  const ws = $('#workshop');
  const W = CONFIG.workshop, wsStart = new Date(W.start), wsEnd = new Date(wsStart.getTime() + W.minutes * 6e4);
  const pad = n => String(n).padStart(2, '0');
  let wsState = '';
  // Date and time in the visitor's own zone, e.g. "Sat, 9 Jan 2027" and "8pm"
  const wsTZ = userTZ || LONDON;
  const wsDateText = fmt(wsStart, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, wsTZ).replace(/^(\w+)/, '$1,').replace(',,', ',');
  const wsTimeText = (() => {
    const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: wsTZ, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(wsStart).forEach(x => { p[x.type] = x.value; });
    let zone = '';
    try { zone = new Intl.DateTimeFormat('en-US', { timeZone: wsTZ, timeZoneName: 'short' }).formatToParts(wsStart).find(x => x.type === 'timeZoneName').value; } catch (e) {}
    return `${p.hour}${p.minute !== '00' ? `:${p.minute}` : ''}${(p.dayPeriod || '').toLowerCase().replace(/\./g, '').replace(/\s/g, '')}${zone ? ` ${zone}` : ''}`;
  })();
  const cd = { d: $('[data-cd=d]'), h: $('[data-cd=h]'), m: $('[data-cd=m]'), s: $('[data-cd=s]') };
  const tickWorkshop = () => {
    const now = Date.now(), left = wsStart - now;
    const state = now >= wsEnd ? 'replay' : now >= wsStart ? 'live' : 'upcoming';
    if (state !== wsState) {
      wsState = state; ws.dataset.state = state;
      const external = state !== 'upcoming';
      ws.href = external ? W.liveUrl : W.pageUrl;
      if (external) { ws.target = '_blank'; ws.rel = 'noopener'; } else { ws.removeAttribute('target'); }
      $('#ws-pill').textContent = { upcoming: 'UPCOMING · LIVE WORKSHOP', live: 'LIVE NOW · ON YOUTUBE', replay: 'REPLAY · WORKSHOP' }[state];
      $('#ws-cta').firstChild.textContent = { upcoming: 'Save my seat ', live: 'Join live ', replay: 'Watch the replay ' }[state];
      $('#ws-countdown').hidden = state !== 'upcoming';
    }
    // "(Sat, 9 Jan 2027) · 8pm" — the date gets a hand-drawn circle
    const date = $('#ws-date'), rest = $('#ws-meta');
    date.hidden = state !== 'upcoming';
    if (date.firstChild.nodeType === 3) date.firstChild.textContent = wsDateText;
    if (state === 'replay') rest.textContent = `Recorded ${wsDateText}`;
    else if (state === 'live') rest.textContent = 'Streaming now on YouTube';
    else {
      rest.textContent = ` · ${wsTimeText}`;
      const t = Math.max(0, Math.floor(left / 1e3));
      cd.d.textContent = pad(Math.floor(t / 86400)); cd.h.textContent = pad(Math.floor(t / 3600) % 24);
      cd.m.textContent = pad(Math.floor(t / 60) % 60); cd.s.textContent = pad(t % 60);
    }
  };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    ws.addEventListener('mousemove', e => { const r = ws.getBoundingClientRect(); ws.style.setProperty('--mx', `${e.clientX - r.left}px`); ws.style.setProperty('--my', `${e.clientY - r.top}px`); });
  }

  /* ---------- Video: plays in place ---------- */
  const video = $('#video');
  const thumb = $('.video-thumb', video);
  const thumbFallback = () => { const id = video.dataset.id; if (!thumb.src.includes('hqdefault')) thumb.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
  thumb.addEventListener('error', thumbFallback);
  thumb.addEventListener('load', () => { if (thumb.naturalWidth && thumb.naturalWidth < 200) thumbFallback(); });
  $('.video-frame', video).addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.dataset.id)}?autoplay=1&rel=0&playsinline=1`;
    f.title = $('.video-title', video).textContent;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    $('.video-frame', video).replaceWith(f);
    f.focus();
  });

  /* ---------- Latest video and post, kept fresh by /api/feeds ---------- */
  const setVideo = v => {
    if (!v || !v.id || video.querySelector('iframe')) return;
    video.dataset.id = v.id;
    thumb.src = `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`;
    const t = $('.video-title', video); t.textContent = v.title; t.href = `https://www.youtube.com/watch?v=${v.id}`;
    $('.video-frame', video).setAttribute('aria-label', `Play: ${v.title}`);
  };
  const setPost = p => {
    if (!p || !p.link) return;
    const post = $('#post'); post.href = p.link;
    $('[data-f=title]', post).textContent = p.title;
    $('[data-f=excerpt]', post).textContent = p.excerpt || '';
    const d = new Date(p.date);
    $('[data-f=meta]', post).textContent = `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${p.minutes || 1} min read`;
    if (p.image) $('[data-f=image]', post).src = p.image;
  };
  if ('fetch' in window && location.protocol.startsWith('http')) {
    const ctl = 'AbortController' in window ? new AbortController() : null;
    if (ctl) setTimeout(() => ctl.abort(), 5000);
    fetch('/api/feeds/', { signal: ctl && ctl.signal }).then(r => r.ok ? r.json() : null).then(d => { if (d) { setVideo(d.video); /* the Substack card is a hand-picked featured essay, so it stays put */ } }).catch(() => {});
  }

  /* ---------- Newsletter ---------- */
  const form = $('#subscribe'), input = $('#sub-email'), msg = $('#sub-msg');
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); msg.textContent = ''; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = input.value.trim();
    if (!validEmail(email)) { input.setAttribute('aria-invalid', 'true'); msg.textContent = 'That email doesn’t look quite right.'; input.focus(); return; }
    const btn = $('button', form); btn.disabled = true; btn.textContent = 'Sending…';
    fetch(`${CONFIG.substack}/api/v1/free?nojs=true`, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ email, first_url: location.href, current_url: location.href }).toString()
    }).then(() => {
      const done = document.createElement('div'); done.className = 'done';
      done.innerHTML = `<span class="check">${ico('check-line')}</span><span></span>`;
      done.lastChild.textContent = 'You’re in. The next one lands in your inbox.';
      form.replaceWith(done);
      msg.innerHTML = 'Nothing from Substack in a few minutes? <a target="_blank" rel="noopener"></a>';
      const a = msg.querySelector('a'); a.href = `${CONFIG.substack}/subscribe?email=${encodeURIComponent(email)}`; a.textContent = 'Subscribe on Substack';
    }).catch(() => {
      btn.disabled = false; btn.textContent = 'Send me the next one';
      msg.innerHTML = 'Couldn’t reach Substack just now. <a target="_blank" rel="noopener">Subscribe there instead</a>.';
      msg.querySelector('a').href = `${CONFIG.substack}/subscribe?email=${encodeURIComponent(email)}`;
    });
  });

  /* ---------- Booking: your real Cal.com times, checkout in a Cal pop-up on this page ---------- */
  const B = CONFIG.booking;
  const bk = { week: 0, day: null, slot: null, byDate: null, state: 'loading', booked: null };
  const daysEl = $('#days'), slotsEl = $('#slots'), cta = $('#book-cta'), dayLabel = $('#day-label');
  const note = document.createElement('p'); note.className = 'cta-note'; note.hidden = true; cta.after(note);
  const localTimes = !sameAsLondon(new Date());
  const tz = userTZ || LONDON;
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const thisMonday = () => { const t = midnight(new Date()); return addDays(t, -((t.getDay() + 6) % 7)); };
  const calUrl = s => `https://cal.com/${B.calLink}?${new URLSearchParams(s ? { date: ymd(s), month: ymd(s).slice(0, 7), slot: s.toISOString() } : {})}`;

  const loadSlots = () => {
    const start = midnight(new Date()), end = addDays(thisMonday(), (B.weeksAhead + 1) * 7);
    const q = new URLSearchParams({ username: B.username, eventTypeSlug: B.eventSlug, start: ymd(start), end: ymd(end), timeZone: tz });
    return fetch(`https://api.cal.com/v2/slots?${q}`, { headers: { 'cal-api-version': '2024-09-04' } })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => {
        const byDate = {};
        Object.entries(j.data || {}).forEach(([, list]) => list.forEach(x => { const d = new Date(x.start); (byDate[ymd(d)] = byDate[ymd(d)] || []).push(d); }));
        Object.values(byDate).forEach(l => l.sort((a, b) => a - b));
        bk.byDate = byDate; bk.state = 'ready';
      });
  };

  const buildWeek = () => {
    const mon = addDays(thisMonday(), bk.week * 7), now = Date.now();
    const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const day = addDays(mon, i); return { i, day, slots: ((bk.byDate || {})[ymd(day)] || []).filter(s => s.getTime() > now) }; });
    // Weekdays only, unless this week has weekend times (e.g. a Friday evening that is Saturday morning for the visitor)
    return days.slice(5).some(d => d.slots.length) ? days : days.slice(0, 5);
  };
  const label = s => hm(s, tz);
  const firstWeekWithTimes = () => { for (let w = 0; w <= B.weeksAhead; w++) { bk.week = w; if (buildWeek().some(d => d.slots.length)) return; } bk.week = 0; };

  const renderBooking = animate => {
    const week = buildWeek();
    daysEl.style.gridTemplateColumns = `repeat(${week.length},minmax(0,1fr))`;
    const first = week[0].day, last = week[week.length - 1].day;
    $('#wk-label').textContent = first.getMonth() === last.getMonth()
      ? `${MONTH[first.getMonth()]} ${first.getFullYear()}` : `${MON[first.getMonth()]} – ${MON[last.getMonth()]} ${last.getFullYear()}`;
    $('#wk-prev').disabled = bk.week === 0 || bk.state !== 'ready';
    $('#wk-next').disabled = bk.week === B.weeksAhead || bk.state !== 'ready';
    if (bk.state === 'loading') {
      daysEl.innerHTML = week.map(d => `<span class="day skel"><small>${DOW[d.day.getDay()]}</small><b>${d.day.getDate()}</b><i></i></span>`).join('');
      dayLabel.textContent = 'Checking my calendar…'; slotsEl.innerHTML = '<span class="slot skel"></span>'.repeat(4);
      cta.hidden = note.hidden = true; return;
    }
    if (bk.state === 'error') {
      daysEl.innerHTML = ''; dayLabel.textContent = 'I couldn’t load my calendar just now.';
      slotsEl.innerHTML = `<a class="slot open-cal" href="${calUrl()}" target="_blank" rel="noopener">See times on Cal.com ${ico('arrow-right-up-line')}</a>`;
      cta.hidden = note.hidden = true; return;
    }
    const sel = week.find(d => d.i === bk.day && d.slots.length) || week.find(d => d.slots.length);
    bk.day = sel ? sel.i : null;
    daysEl.innerHTML = week.map(d => `<button type="button" class="day" data-i="${d.i}" aria-pressed="${!!sel && d.i === sel.i}" ${d.slots.length ? '' : 'disabled'} aria-label="${DAY[d.day.getDay()]} ${d.day.getDate()} ${MONTH[d.day.getMonth()]}, ${d.slots.length ? `${d.slots.length} time${d.slots.length > 1 ? 's' : ''}` : 'no times'}"><small>${DOW[d.day.getDay()]}</small><b>${d.day.getDate()}</b><i></i></button>`).join('');
    if (sel) {
      dayLabel.textContent = 'Pick a time';
      slotsEl.innerHTML = sel.slots.map(s => `<button type="button" class="slot" data-t="${s.getTime()}" aria-pressed="${bk.slot === s.getTime()}">${label(s)}</button>`).join('');
    } else {
      dayLabel.textContent = bk.week === 0 ? 'This week' : 'That week';
      slotsEl.innerHTML = `<span class="none">No times left ${bk.week === 0 ? 'this' : 'that'} week. Try the next one.</span>`;
    }
    if (animate && !reduce) { slotsEl.classList.remove('anim'); void slotsEl.offsetWidth; slotsEl.classList.add('anim'); }
    renderCta(sel);
  };

  const renderCta = sel => {
    const s = bk.slot && sel && sel.slots.find(x => x.getTime() === bk.slot);
    if (!s) { cta.hidden = true; note.hidden = !bk.booked; return; }
    cta.href = calUrl(s); cta.target = '_blank'; cta.rel = 'noopener';
    cta.innerHTML = `Book ${DOW[sel.day.getDay()]} ${sel.day.getDate()} ${MON[sel.day.getMonth()]}, ${label(s)} · ${B.price} ${ico('arrow-right-line')}`;
    note.hidden = !bk.booked;
    if (cta.hidden) { cta.hidden = false; if (!reduce) { cta.style.animation = 'none'; void cta.offsetWidth; cta.style.animation = ''; } }
  };

  const goWeek = d => { const w = Math.min(B.weeksAhead, Math.max(0, bk.week + d)); if (w === bk.week || bk.state !== 'ready') return; bk.week = w; bk.day = null; bk.slot = null; renderBooking(true); };
  $('#wk-prev').addEventListener('click', () => goWeek(-1));
  $('#wk-next').addEventListener('click', () => goWeek(1));
  daysEl.addEventListener('click', e => { const b = e.target.closest('button.day'); if (!b || b.disabled) return; bk.day = +b.dataset.i; bk.slot = null; renderBooking(true); daysEl.querySelector(`[data-i="${bk.day}"]`).focus(); });
  daysEl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const all = [...daysEl.querySelectorAll('button.day:not([disabled])')], i = all.indexOf(document.activeElement);
    if (i < 0) return; e.preventDefault();
    const n = all[i + (e.key === 'ArrowRight' ? 1 : -1)];
    if (n) n.click(); else goWeek(e.key === 'ArrowRight' ? 1 : -1);
  });
  slotsEl.addEventListener('click', e => {
    const b = e.target.closest('button.slot'); if (!b) return;
    const t = +b.dataset.t; bk.slot = bk.slot === t ? null : t;
    slotsEl.querySelectorAll('button.slot').forEach(x => x.setAttribute('aria-pressed', +x.dataset.t === bk.slot));
    renderCta(buildWeek().find(d => d.i === bk.day));
  });
  let sx = null;
  daysEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  daysEl.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) goWeek(dx < 0 ? 1 : -1); });

  // Cal.com embed: loads when the booking card nears the screen, opens checkout as a pop-up over this page
  let calReady = false;
  const refresh = () => loadSlots().then(() => renderBooking(false)).catch(() => {});
  const onBooked = () => {
    const s = new Date(bk.slot);
    bk.booked = s; bk.slot = null;
    note.textContent = `Booked for ${DAY[s.getDay()]} ${s.getDate()} ${MONTH[s.getMonth()]} at ${label(s)}. Your Google Meet link is on its way to your inbox.`;
    note.classList.add('ok'); refresh();
  };
  const loadCal = () => {
    if (window.Cal) return;
    (function (C, A, L) { const p = (a, ar) => { a.q.push(ar); }; const d = C.document; C.Cal = C.Cal || function () { const cal = C.Cal; const ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; const s = d.createElement('script'); s.src = A; s.async = true; s.onload = () => { calReady = true; }; d.head.appendChild(s); cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const ns = ar[1]; api.q = api.q || []; if (typeof ns === 'string') { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ['initNamespace', ns]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
    Cal('init', 'call', { origin: 'https://cal.com' });
    Cal.ns.call('ui', { theme: 'light', hideEventTypeDetails: false, layout: 'month_view', cssVarsPerTheme: { light: { 'cal-brand': '#171717' } } });
    Cal.ns.call('on', { action: 'bookingSuccessfulV2', callback: onBooked });
    Cal.ns.call('on', { action: 'linkFailed', callback: () => { calReady = false; } });
  };
  cta.addEventListener('click', e => {
    if (!calReady || !window.Cal || !bk.slot) return; // without the embed the link opens Cal.com in a new tab
    e.preventDefault();
    const s = new Date(bk.slot);
    Cal.ns.call('modal', { calLink: B.calLink, config: { layout: 'month_view', theme: 'light', date: ymd(s), month: ymd(s).slice(0, 7), slot: s.toISOString() } });
  });
  if ('IntersectionObserver' in window) {
    const calIO = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { calIO.disconnect(); loadCal(); } }, { rootMargin: '600px' });
    calIO.observe($('#booking'));
  } else loadCal();

  renderBooking(false);
  loadSlots().then(() => { firstWeekWithTimes(); renderBooking(true); }).catch(() => { bk.state = 'error'; renderBooking(false); });
  // Keep times fresh for people who leave the tab open
  setInterval(() => { if (!bk.slot && document.visibilityState === 'visible') refresh(); }, 5 * 60000);

  /* ---------- Footer email: copy, or fall back to the mail app ---------- */
  const mail = $('#copy-email'), mailLabel = $('#mail-label');
  mail.addEventListener('click', e => {
    if (!navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(CONFIG.email).then(() => {
      mailLabel.textContent = 'copied ✓'; mail.classList.add('copied'); clearTimeout(mail._t);
      mail._t = setTimeout(() => { mailLabel.textContent = 'email'; mail.classList.remove('copied'); }, 1800);
    }).catch(() => { location.href = `mailto:${CONFIG.email}`; });
  });
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Scroll reveal ---------- */
  const els = [...document.querySelectorAll('[data-reveal]')];
  const show = el => el.classList.add('in');
  if (reduce || !('IntersectionObserver' in window)) els.forEach(show);
  else {
    els.forEach((el, i) => { el.style.transitionDelay = i < 3 ? `${i * 110}ms` : '0ms'; });
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }), { threshold: 0.1 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Start ---------- */
  tickClock(); tickWorkshop();
  setInterval(() => { tickClock(); tickWorkshop(); }, 1000);

  /* ---------- Webinar card: registered visitors go straight to the replay ---------- */
  try {
    if (localStorage.getItem('ae_webinar_registered') === '1') {
      document.querySelectorAll('[data-webinar-link]').forEach(a => { a.href = '/replay/'; });
      const c = document.getElementById('webinar-cta');
      if (c) c.firstChild.textContent = 'Watch the replay ';
    }
  } catch (e) {}

  /* ---------- Maven lightning lesson: visitor's own time, hidden once it ends ---------- */
  try {
    const mv = document.getElementById('maven');
    if (mv) {
      const start = new Date(mv.dataset.start), end = new Date(mv.dataset.end);
      if (Date.now() > end.getTime()) mv.remove();
      else {
        const loc = 'en-GB';
        const time = start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).replace(' AM', 'am').replace(' PM', 'pm').replace(':00', '');
        const day = start.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
        const mins = Math.round((end - start) / 60000);
        document.getElementById('mv-meta').textContent = `${day} · ${time} · ${mins} min`;
        document.getElementById('mv-mon').textContent = start.toLocaleDateString(loc, { month: 'short' });
        document.getElementById('mv-day').textContent = start.getDate();
      }
    }
  } catch (e) {}
})();
