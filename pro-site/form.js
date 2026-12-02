// Sends the contact form to /api/contact, which emails it (see api/contact.js).
const form = document.getElementById('contactForm');
const button = form.querySelector('button');
const status = form.querySelector('.status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Sending...';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    form.reset();
    status.textContent = 'Message sent. I will reply by email.';
  } catch {
    status.textContent = 'The message was not sent. Please try again or email me.';
  } finally {
    button.disabled = false;
  }
});
