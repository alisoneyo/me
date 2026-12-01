/* Alison Eyo · home hub */

const CONFIG = {
  workshop: {
    start: '2027-01-09T20:00:00Z',            // Sat 9 Jan 2027, 8pm UK (GMT)
    minutes: 120,
    pageUrl: '/ai/',
    liveUrl: 'https://www.youtube.com/watch?v=MOGoOagNRlI',
    countdownHours: 48                         // the card switches to a countdown in the last 48 hours
  },
  booking: {
    // Paste a Cal.com or Calendly link here to take real bookings. Until then the button emails a request.
    schedulerUrl: '',
    email: 'hello@thealisoneyo.com',
    minutes: 30,
    weeksAhead: 8,
    noticeHours: 12,
    // Usual free times, London time. 1 = Monday … 5 = Friday. Edit to match your week.
    hours: { 1: [], 2: ['18:30', '19:00', '19:30', '20:00'], 3: [], 4: ['18:30', '19:00', '19:30', '20:00'], 5: [] }
  },
  // Career OS full price, one currency per visitor (same table as /replay).
  prices: { GBP: '£39', USD: '$49', NGN: '₦60K' },
  substack: 'https://thealisoneyo.substack.com',
  email: 'hello@thealisoneyo.com'
};

(() => {
  const $ = (s, r = document) => r.querySelector(s);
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
  // A London wall-clock time as a real moment
  const fromLondon = (y, m, day, h, mi) => {
    const guess = Date.UTC(y, m, day, h, mi), o1 = tzOffset(LONDON, new Date(guess));
    let t = guess - o1 * 6e4; const o2 = tzOffset(LONDON, new Date(t));
    if (o2 !== o1) t = guess - o2 * 6e4;
    return new Date(t);
  };

  /* ---------- London clock, with the gap to the visitor ---------- */
  const clock = $('#london-time'), diffEl = $('#time-diff');
  const tickClock = () => {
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

  /* ---------- Workshop card ---------- */
  const ws = $('#workshop');
  const W = CONFIG.workshop, wsStart = new Date(W.start), wsEnd = new Date(wsStart.getTime() + W.minutes * 6e4);
  const pad = n => String(n).padStart(2, '0');
  let wsState = '';
  const tickWorkshop = () => {
    const now = Date.now(), left = wsStart - now;
    const state = now >= wsEnd ? 'replay' : now >= wsStart ? 'live' : left <= W.countdownHours * 36e5 ? 'countdown' : 'upcoming';
    if (state !== wsState) {
      wsState = state; ws.dataset.state = state;
      const external = state === 'live' || state === 'replay';
      ws.href = external ? W.liveUrl : W.pageUrl;
      if (external) { ws.target = '_blank'; ws.rel = 'noopener'; } else { ws.removeAttribute('target'); }
      $('#ws-pill').textContent = { upcoming: 'UPCOMING · FREE LIVE WORKSHOP', countdown: 'STARTING SOON · FREE LIVE WORKSHOP', live: 'LIVE NOW · ON YOUTUBE', replay: 'REPLAY · FREE WORKSHOP' }[state];
      $('#ws-cta').firstChild.textContent = { upcoming: 'Save my seat ', countdown: 'Save my seat ', live: 'Join live ', replay: 'Watch the replay ' }[state];
      $('.ws-visual', ws).hidden = state === 'countdown';
      $('.ws-count', ws).hidden = state !== 'countdown';
    }
    const local = sameAsLondon(wsStart) ? '' : ` (${hm(wsStart, userTZ)} your time)`;
    let meta;
    if (state === 'replay') meta = `Recorded ${wsStart.getUTCDate()} ${MONTH[wsStart.getUTCMonth()]} ${wsStart.getUTCFullYear()}`;
    else if (state === 'live') meta = 'Streaming now on YouTube';
    else {
      const a = londonParts(new Date(now)), b = londonParts(wsStart);
      const days = Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 864e5);
      meta = `Live online · Sat ${wsStart.getUTCDate()} ${MON[wsStart.getUTCMonth()]} · 8pm UK${local} · ${days > 1 ? `in ${days} days` : days === 1 ? 'tomorrow' : 'today'}`;
    }
    $('#ws-meta').textContent = meta;
    if (state === 'countdown') {
      const s = Math.max(0, Math.floor(left / 1e3));
      $('#ws-tiles').innerHTML = [[Math.floor(s / 86400), 'DAYS'], [Math.floor(s / 3600) % 24, 'HRS'], [Math.floor(s / 60) % 60, 'MIN'], [s % 60, 'SEC']]
        .map(([v, l]) => `<div><b>${pad(v)}</b><small>${l}</small></div>`).join('');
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
    fetch('/api/feeds', { signal: ctl && ctl.signal }).then(r => r.ok ? r.json() : null).then(d => { if (d) { setVideo(d.video); setPost(d.post); } }).catch(() => {});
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
      done.innerHTML = '<span class="check" aria-hidden="true">✓</span><span></span>';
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

  /* ---------- Career OS price in the visitor's currency ---------- */
  const cur = /^Africa\/Lagos$/.test(userTZ) ? 'NGN' : /^Europe\//.test(userTZ) ? 'GBP' : userTZ ? 'USD' : 'GBP';
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = CONFIG.prices[cur]; });

  /* ---------- Booking ---------- */
  const B = CONFIG.booking;
  const bk = { week: 0, day: null, slot: null };
  const daysEl = $('#days'), slotsEl = $('#slots'), cta = $('#book-cta');
  const note = document.createElement('p'); note.className = 'cta-note'; note.hidden = true; cta.after(note);
  const localTimes = !sameAsLondon(new Date());
  const buildWeek = () => {
    const now = new Date(), t = londonParts(now);
    const today = Date.UTC(t.year, t.month - 1, t.day);
    const dow = new Date(today).getUTCDay();
    const monday = today - ((dow + 6) % 7) * 864e5 + bk.week * 7 * 864e5;
    return [0, 1, 2, 3, 4].map(i => {
      const day = new Date(monday + i * 864e5), wd = day.getUTCDay();
      const slots = (B.hours[wd] || []).map(s => { const [h, m] = s.split(':').map(Number); return fromLondon(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, m); })
        .filter(d => d.getTime() - now.getTime() >= B.noticeHours * 36e5);
      return { i, day, wd, slots };
    });
  };
  // In the visitor's time; adds the weekday when their date differs from London's (e.g. "00:30 Fri")
  const label = s => {
    if (!localTimes) return hm(s, LONDON);
    const wd = tz => fmt(s, { weekday: 'short' }, tz);
    return hm(s, userTZ) + (wd(userTZ) !== wd(LONDON) ? ` ${wd(userTZ)}` : '');
  };
  const renderBooking = (animate) => {
    const week = buildWeek();
    const sel = week.find(d => d.i === bk.day && d.slots.length) || week.find(d => d.slots.length);
    bk.day = sel ? sel.i : null;
    const first = week[0].day, last = week[4].day;
    $('#wk-label').textContent = first.getUTCMonth() === last.getUTCMonth()
      ? `${MONTH[first.getUTCMonth()]} ${first.getUTCFullYear()}` : `${MON[first.getUTCMonth()]} – ${MON[last.getUTCMonth()]} ${last.getUTCFullYear()}`;
    $('#wk-prev').disabled = bk.week === 0; $('#wk-next').disabled = bk.week === B.weeksAhead;
    daysEl.innerHTML = week.map(d => `<button type="button" class="day" data-i="${d.i}" aria-pressed="${sel && d.i === sel.i}" ${d.slots.length ? '' : 'disabled'} aria-label="${DAY[d.wd]} ${d.day.getUTCDate()} ${MONTH[d.day.getUTCMonth()]}${d.slots.length ? `, ${d.slots.length} times` : ', no times'}"><small>${DOW[d.wd]}</small><b>${d.day.getUTCDate()}</b><i></i></button>`).join('');
    if (sel) {
      $('#day-label').textContent = `${DAY[sel.wd]} ${sel.day.getUTCDate()} ${MONTH[sel.day.getUTCMonth()]} · ${B.minutes} min${localTimes ? ' · your time' : ''}`;
      slotsEl.innerHTML = sel.slots.map(s => `<button type="button" class="slot" data-t="${s.getTime()}" aria-pressed="${bk.slot === s.getTime()}">${label(s)}</button>`).join('');
    } else {
      $('#day-label').textContent = 'This week';
      slotsEl.innerHTML = '<span class="none">No times left this week. Try the next one.</span>';
    }
    if (animate && !reduce) { slotsEl.classList.remove('anim'); void slotsEl.offsetWidth; slotsEl.classList.add('anim'); }
    renderCta(sel);
  };
  const renderCta = sel => {
    const s = bk.slot && sel && sel.slots.find(x => x.getTime() === bk.slot);
    if (!s) { cta.hidden = true; note.hidden = true; return; }
    const when = `${DOW[sel.wd]} ${sel.day.getUTCDate()} ${MON[sel.day.getUTCMonth()]}, ${label(s)}`;
    const london = `${DOW[sel.wd]} ${sel.day.getUTCDate()} ${MON[sel.day.getUTCMonth()]}, ${hm(s, LONDON)} London time`;
    if (B.schedulerUrl) {
      const ymd = `${sel.day.getUTCFullYear()}-${pad(sel.day.getUTCMonth() + 1)}-${pad(sel.day.getUTCDate())}`;
      cta.href = `${B.schedulerUrl}${B.schedulerUrl.includes('?') ? '&' : '?'}date=${ymd}&month=${ymd.slice(0, 7)}&slot=${encodeURIComponent(s.toISOString())}`;
      cta.target = '_blank'; cta.rel = 'noopener';
      cta.textContent = `Book ${when} →`; note.hidden = true;
    } else {
      cta.href = `mailto:${B.email}?subject=${encodeURIComponent(`Call request: ${london}`)}&body=${encodeURIComponent(`Hi Alison,\n\nCould we have a ${B.minutes}-minute call on ${london}?\n\nWhat I'd like to talk about:\n\n`)}`;
      cta.removeAttribute('target');
      cta.textContent = `Request ${when} →`;
      note.textContent = `Opens an email to ${B.email}. I’ll confirm the time.`; note.hidden = false;
    }
    if (cta.hidden) { cta.hidden = false; if (!reduce) { cta.style.animation = 'none'; void cta.offsetWidth; cta.style.animation = ''; } }
  };
  const goWeek = d => { const w = Math.min(B.weeksAhead, Math.max(0, bk.week + d)); if (w === bk.week) return; bk.week = w; bk.day = null; bk.slot = null; renderBooking(true); };
  $('#wk-prev').addEventListener('click', () => goWeek(-1));
  $('#wk-next').addEventListener('click', () => goWeek(1));
  daysEl.addEventListener('click', e => { const b = e.target.closest('.day'); if (!b || b.disabled) return; bk.day = +b.dataset.i; bk.slot = null; renderBooking(true); daysEl.querySelector(`[data-i="${bk.day}"]`).focus(); });
  daysEl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const all = [...daysEl.querySelectorAll('.day:not([disabled])')], i = all.indexOf(document.activeElement);
    if (i < 0) return; e.preventDefault();
    const n = all[i + (e.key === 'ArrowRight' ? 1 : -1)];
    if (n) n.click(); else goWeek(e.key === 'ArrowRight' ? 1 : -1);
  });
  slotsEl.addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    const t = +b.dataset.t; bk.slot = bk.slot === t ? null : t;
    slotsEl.querySelectorAll('.slot').forEach(x => x.setAttribute('aria-pressed', +x.dataset.t === bk.slot));
    renderCta(buildWeek().find(d => d.i === bk.day));
  });
  // Swipe the day strip to change week
  let sx = null;
  daysEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  daysEl.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) goWeek(dx < 0 ? 1 : -1); });

  /* ---------- Footer email: copy, or fall back to the mail app ---------- */
  const mail = $('#copy-email');
  mail.addEventListener('click', e => {
    if (!navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(CONFIG.email).then(() => {
      mail.textContent = 'copied ✓'; clearTimeout(mail._t);
      mail._t = setTimeout(() => { mail.textContent = 'email'; }, 1600);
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
    setTimeout(() => els.forEach(show), 2500);
  }

  /* ---------- Start ---------- */
  tickClock(); tickWorkshop(); renderBooking(false);
  setInterval(() => { tickClock(); tickWorkshop(); }, 1000);
  // Re-check slots each minute so passed times drop off
  setInterval(() => { if (!bk.slot) renderBooking(false); }, 60000);
})();
