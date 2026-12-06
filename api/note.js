// Leave-a-note postcard on the home page → an email to Alison, sent with Resend.
// Needs RESEND_API_KEY in Vercel (Settings → Environment Variables). Optional:
//   NOTE_TO   where notes go (default hello@thealisoneyo.com)
//   NOTE_FROM the sender, on a domain verified in Resend (default Resend's test sender)
// Without a key it answers 501 and the page opens the visitor's mail app instead.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'POST only' }); }
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(501).json({ error: 'not configured' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const name = String((body && body.name) || '').trim().slice(0, 80);
  const email = String((body && body.email) || '').trim().slice(0, 120);
  const message = String((body && body.message) || '').trim().slice(0, 2000);
  const tz = String((body && body.timeZone) || '').slice(0, 60);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'missing fields' });

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.NOTE_FROM || 'Website note <onboarding@resend.dev>',
      to: [process.env.NOTE_TO || 'hello@thealisoneyo.com'],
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
    return res.status(502).json({ error: 'send failed', reason });
  }
  return res.status(200).json({ ok: true });
};
