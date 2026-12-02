// Contact form -> email, sent with Resend (resend.com). The key lives only in Vercel's
// settings (RESEND_API_KEY), never in browser code or in git.

const TO = 'hussein.saif110@gmail.com';
// Resend's own sender. It delivers only to the email the Resend account was made with, so that must be TO.
const FROM = 'Website form <onboarding@resend.dev>';

const LIMITS = { name: 100, email: 200, message: 3000 };
const EMAIL = /^[^\s@<>,;:\"]+@[^\s@<>,;:\"]+\.[^\s@<>,;:\"]+$/;

const clean = (value, max) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body;
  try {
    body = req.body || {}; // Vercel parses JSON here and throws on bad JSON
  } catch {
    return res.status(400).json({ error: 'Invalid request' });
  }

  // Hidden field: people leave it empty, bots fill it. Pretend it worked.
  if (body.website) return res.status(200).json({ ok: true });

  const name = clean(body.name, LIMITS.name);
  const email = clean(body.email, LIMITS.email);
  const message = clean(body.message, LIMITS.message);
  if (!name || !message || !EMAIL.test(email)) {
    return res.status(400).json({ error: 'Please fill in your name, email and message.' });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('contact: RESEND_API_KEY is not set');
    return res.status(503).json({ error: 'The form is not available right now.' });
  }

  try {
    const reply = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email, // pressing Reply in the inbox answers the visitor
        subject: `Website message from ${name.replace(/\s+/g, ' ')}`,
        // Plain text only, so a visitor cannot put links or pictures behind words.
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!reply.ok) throw new Error(`Resend replied ${reply.status}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact: send failed:', err.name, err.message);
    return res.status(502).json({ error: 'The message could not be sent.' });
  }
};
