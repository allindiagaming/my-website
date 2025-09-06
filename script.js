// script.js — theme toggle, mobile menu, contact validation & mailto fallback

// Utilities
const $ = (sel, ctx = document) => ctx.querySelector(sel);

// set YEAR in footer
document.addEventListener('DOMContentLoaded', () => {
  $('#year').textContent = new Date().getFullYear();
  initTheme();
  initMenu();
  initContact();
});

/* THEME */
const themeToggle = $('#theme-toggle');
function initTheme(){
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);
  themeToggle?.addEventListener('click', () => {
    const next = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });
}
function applyTheme(t){
  document.body.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  themeToggle.setAttribute('aria-pressed', String(t === 'dark'));
  themeToggle.textContent = t === 'dark' ? '🌙' : '☀️';
}

/* MOBILE MENU */
function initMenu(){
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  if(!menuToggle || !mobileMenu) return;
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    mobileMenu.hidden = open;
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  }));
}

/* CONTACT FORM VALIDATION & HANDLING */
function initContact(){
  const form = $('#contact-form');
  const feedback = $('#form-feedback');
  const mailtoBtn = $('#mailto-btn');

  function showErr(id, msg){
    const el = $(`#err-${id}`);
    if(el) el.textContent = msg || '';
  }

  function validate(){
    let ok = true;
    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();

    // Name
    if(!name || name.length < 2){ showErr('name','Please enter your name (2+ chars).'); ok = false } else showErr('name','');

    // Email (simple regex)
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!re.test(email)){ showErr('email','Please enter a valid email.'); ok = false } else showErr('email','');

    // Message
    if(!message || message.length < 10){ showErr('message','Message should be at least 10 characters.'); ok = false } else showErr('message','');

    return { ok, name, email, message };
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.textContent = '';
    const { ok, name, email, message } = validate();
    if(!ok){
      feedback.textContent = 'Please fix the errors above and try again.';
      return;
    }

    // Simulate sending (no backend). For production, replace with fetch() to your API endpoint.
    try {
      feedback.textContent = 'Sending…';
      // Example: await fetch('/api/contact', {method:'POST', body: JSON.stringify({name,email,message})});
      await new Promise(r => setTimeout(r, 700)); // fake delay

      feedback.textContent = 'Thanks! Your message was sent (simulated). I will reply within 48 hours.';
      form.reset();
    } catch (err){
      feedback.textContent = 'Unable to send — please try the "Open email client" button below.';
    }
  });

  // Mailto fallback
  mailtoBtn?.addEventListener('click', () => {
    const { name, email, message } = validate();
    const subject = encodeURIComponent('Website inquiry from ' + (name || 'website visitor'));
    const body = encodeURIComponent(`${message || ''}\n\n— ${name || ''}\n${email || ''}`);
    const href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
    window.location.href = href;
  });
}
