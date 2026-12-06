/* Alison Eyo · home hub · leave-a-note postcard
   The footer envelope and the 👋 portrait open a postcard addressed to Alison.
   Sending posts to /api/note (Resend). If that isn't set up yet, it opens the
   visitor's mail app with the note already written, so nothing is lost. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const dlg = $('#note'), form = $('#note-form');
  if (!dlg || !form) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TO = 'hello@thealisoneyo.com';
  const msg = $('#note-msg'), nameIn = $('#note-name'), mailIn = $('#note-email'), err = $('#note-err');
  const send = $('.note-send'), done = $('#note-done');
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  let opener = null;

  // The envelope is designed at 700px and scaled as one object to fit the screen, like a real postcard
  const stage = form, fit = $('.env-fit');
  const fitToScreen = () => {
    const sc = Math.min(1, (innerWidth - 24) / 700, (innerHeight - 90) / (fit.offsetHeight || 600));
    stage.style.setProperty('--s', sc.toFixed(4));
    stage.style.height = `${Math.ceil(fit.offsetHeight * sc) + 44}px`;
  };
  addEventListener('resize', () => { if (dlg.open) fitToScreen(); });
  const open = el => {
    opener = el;
    if (el && el.dataset.notePrefill && !msg.value.trim()) msg.value = el.dataset.notePrefill;
    $('#note-date').textContent = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
    form.classList.remove('sealed', 'flown'); done.hidden = true; err.textContent = '';
    send.disabled = false;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    fitToScreen();
    document.documentElement.classList.add('note-open');
    requestAnimationFrame(() => { dlg.classList.add('in'); setTimeout(() => msg.focus({ preventScroll: true }), reduce ? 0 : 450); });
  };
  const close = () => {
    dlg.classList.remove('in');
    document.documentElement.classList.remove('note-open');
    setTimeout(() => { if (dlg.open) dlg.close(); else dlg.removeAttribute('open'); if (opener) opener.focus({ preventScroll: true }); }, reduce ? 0 : 300);
  };
  document.querySelectorAll('[data-note]').forEach(b => b.addEventListener('click', () => open(b)));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });

  // Keep the textarea growing with the message, up to the card's height
  msg.addEventListener('input', () => { err.textContent = ''; });
  [nameIn, mailIn].forEach(i => i.addEventListener('input', () => { i.removeAttribute('aria-invalid'); err.textContent = ''; }));

  const mailto = (name, email, text) => `mailto:${TO}?subject=${encodeURIComponent(`A note from ${name}`)}&body=${encodeURIComponent(`${text}\n\n— ${name} (${email})`)}`;

  // If the note can't be sent from the page, offer two ways that work anywhere, including
  // in-app browsers (Instagram, TikTok) where opening the mail app is blocked.
  const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Line\//i.test(navigator.userAgent);
  const offerBackup = (name, email, text) => {
    const body = `${text}\n\n— ${name} (${email})`;
    err.innerHTML = `<span>It didn’t go through from here. Copy your note and email it to <b>${TO}</b>.</span><span class="note-backup"><button type="button" class="nb-copy">Copy note</button>${inApp ? '' : '<a class="nb-mail">Open email app</a>'}</span>`;
    const copyBtn = err.querySelector('.nb-copy');
    copyBtn.addEventListener('click', () => {
      const done = () => { copyBtn.textContent = 'Copied ✓'; };
      if (navigator.clipboard) navigator.clipboard.writeText(`To: ${TO}\n\n${body}`).then(done).catch(() => { msg.select(); });
      else msg.select();
    });
    const m = err.querySelector('.nb-mail'); if (m) m.href = mailto(name, email, text);
  };

  const sealAndFly = name => new Promise(res => {
    if (reduce) { res(); return; }
    form.classList.add('sealed');                         // postcard slides in, flap closes
    setTimeout(() => { form.classList.add('flown'); }, 900); // envelope lifts away
    setTimeout(res, 1500);
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = msg.value.trim(), name = nameIn.value.trim(), email = mailIn.value.trim();
    if (form.company.value) return; // bots fill the hidden field
    if (!text) { err.textContent = 'Write a few words first.'; msg.focus(); return; }
    if (!name) { nameIn.setAttribute('aria-invalid', 'true'); err.textContent = 'Add your name so I know who it’s from.'; nameIn.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { mailIn.setAttribute('aria-invalid', 'true'); err.textContent = 'Add an email I can reply to.'; mailIn.focus(); return; }
    send.disabled = true; send.firstChild.textContent = 'Sending… ';
    let ok = false, fallback = false;
    try {
      const r = await fetch('/api/note/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message: text, timeZone: tz, page: location.href }) });
      ok = r.ok; fallback = r.status === 501 || r.status === 404;
    } catch (x) { fallback = true; }
    send.firstChild.textContent = 'Send ';
    if (!ok) { send.disabled = false; offerBackup(name, email, text); return; }
    await sealAndFly(name);
    $('#note-done-msg').textContent = `I’ll reply to ${email}.`;
    done.hidden = false;
    form.reset();
    setTimeout(close, 2600);
  });
})();
