const $ = (id) => document.getElementById(id);

// Phone menu
const sidebar = $('sidebar');
function setMenu(open) {
  sidebar.classList.toggle('open', open);
  $('shade').hidden = !open;
  $('menuOpen').setAttribute('aria-expanded', String(open));
}
$('menuOpen').addEventListener('click', () => { setMenu(true); $('menuClose').focus(); });
$('menuClose').addEventListener('click', () => { setMenu(false); $('menuOpen').focus(); });
$('shade').addEventListener('click', () => setMenu(false));
sidebar.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Light the sidebar row of the section on screen
const sections = [...document.querySelectorAll('main > section')];
const rows = new Map([...document.querySelectorAll('nav .row')].map((a) => [a.hash.slice(1), a]));
function markCurrent() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const current = atEnd ? sections.at(-1) : sections.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.4) || sections[0];
  rows.forEach((row, id) => (id === current.id ? row.setAttribute('aria-current', 'true') : row.removeAttribute('aria-current')));
  $('area').textContent = current.dataset.area;
}
addEventListener('scroll', markCurrent, { passive: true });
addEventListener('resize', markCurrent);
markCurrent();

// Message: write, check, approve. Goes to /api/contact (see api/contact.js).
const form = $('contactForm');
const approve = $('approve');
const status = $('status');

function showStep(checking) {
  form.hidden = checking;
  approve.hidden = !checking;
}

// The box at the bottom starts the message form.
$('composer').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('quick').value.trim();
  if (text) $('message').value = text;
  $('quick').value = '';
  status.textContent = '';
  showStep(false);
  form.scrollIntoView({ block: 'center' });
  $('name').focus({ preventScroll: true });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  $('showName').textContent = $('name').value;
  $('showEmail').textContent = $('email').value;
  $('showMessage').textContent = $('message').value;
  status.textContent = '';
  showStep(true);
  approve.focus();
});

$('edit').addEventListener('click', () => {
  status.textContent = '';
  showStep(false);
  $('message').focus();
});

$('send').addEventListener('click', async () => {
  $('send').disabled = $('edit').disabled = true;
  status.textContent = 'Sending...';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    form.reset();
    showStep(false);
    status.textContent = 'Message sent. I will write back by email.';
  } catch {
    status.textContent = 'The message was not sent. Please try again or email me.';
  } finally {
    $('send').disabled = $('edit').disabled = false;
  }
});
