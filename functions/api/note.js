// Leave-a-note postcard on the home page → an email to Alison, sent with Resend (Cloudflare Pages Function).
// Needs RESEND_API_KEY in Cloudflare (Pages project → Settings → Variables and Secrets). Optional:
//   NOTE_TO   where notes go (default hello@thealisoneyo.com)
//   NOTE_FROM the sender, on a domain verified in Resend (default Resend's test sender)
// Without a key it answers 501 and the page offers the visitor a copy of their note instead.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405, { Allow: 'POST' });
  const key = env.RESEND_API_KEY;
  if (!key) return json({ error: 'not configured' }, 501);

  let body = {};
  try { body = await request.json(); } catch (e) {}
  const name = String((body && body.name) || '').trim().slice(0, 80);
  const email = String((body && body.email) || '').trim().slice(0, 120);
  const message = String((body && body.message) || '').trim().slice(0, 2000);
  const tz = String((body && body.timeZone) || '').slice(0, 60);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'missing fields' }, 400);

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.NOTE_FROM || 'Website note <onboarding@resend.dev>',
      to: [env.NOTE_TO || 'hello@thealisoneyo.com'],
      reply_to: email,
      subject: `A note from ${name}`,
      text: `${message}\n\n— ${name} (${email})${tz ? `\nTime zone: ${tz}` : ''}`,
      html: `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.6;white-space:pre-wrap">${esc(message)}</div><p style="font-family:sans-serif;color:#5C5457">— ${esc(name)} (<a href="mailto:${esc(email)}">${esc(email)}</a>)${tz ? `<br>Time zone: ${esc(tz)}` : ''}</p>`
    })
  }).catch(() => null);
  if (!r || !r.ok) {
    // Pass on Resend's own reason (e.g. an unverified domain) so the problem is easy to spot; never the key.
    let reason = r ? `${r.status}` : 'no response';
    try { const j = await r.json(); reason = `${r.status} ${j.name || ''} ${j.message || ''}`.trim(); } catch (e) {}
    console.error('note send failed:', reason);
    return json({ error: 'send failed', reason }, 502);
  }
  return json({ ok: true });
}
