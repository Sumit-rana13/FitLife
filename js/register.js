// js/register.js
document.addEventListener('DOMContentLoaded', async () => {
  // 0) If already logged in, logout so a fresh account can be created
  try {
    const me = await fetchMe();
    if (me) { await apiPost('api/logout.php'); }
  } catch {}

  // 1) Get form and message
  const form = document.getElementById('form-register');
  if (!form) return;
  const msg = document.getElementById('reg_msg');

  // 2) Wipe any autofilled values to avoid stale data
  form.reset();
  ['full_name','email','password','phone'].forEach(n => { if (form[n]) form[n].value = ''; });
  form.setAttribute('autocomplete','off');

  // 3) Password strength hint
  const pwd = document.getElementById('reg_password');
  const strengthEl = document.getElementById('pwd_strength');
  const strength = (s) => {
    let score = 0;
    if (s.length >= 8) score++;
    if (/[A-Z]/.test(s)) score++;
    if (/[a-z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^A-Za-z0-9]/.test(s)) score++;
    return ['—','Weak','Okay','Good','Strong','Very strong'][score];
  };
  pwd?.addEventListener('input', () => {
    if (strengthEl) strengthEl.textContent = `Password strength: ${strength(pwd.value)}`;
  });

  // 4) Submit handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    const full_name = form.full_name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const phone = form.phone.value.trim();
    const terms = document.getElementById('terms');

    // Client checks
    if (!full_name || !email || !phone || password.length < 8) {
      msg.textContent = 'Full name, email, phone, and password (8+) required';
      if (btn) btn.disabled = false; return;
    }
    if (terms && !terms.checked) {
      msg.textContent = 'Please agree to the terms & conditions';
      if (btn) btn.disabled = false; return;
    }
    const okPwd = /[A-Z]/.test(password) && /[a-z]/.test(password) &&
                  /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
    if (!okPwd) {
      msg.textContent = 'Use upper, lower, digit, symbol.'; 
      if (btn) btn.disabled = false; return;
    }
    const digits = phone.replace(/\D+/g, '');
    if (digits.length < 10 || digits.length > 15) {
      msg.textContent = 'Enter a valid phone (10–15 digits)'; 
      if (btn) btn.disabled = false; return;
    }

    try {
      // *** DEBUG: see exactly what we send (temporary) ***
      // console.log('Register payload:', { full_name, email, password, phone });

      const j = await apiPost('api/register.php', { full_name, email, password, phone });

      alert('Registered! Please login.');
      location.href = 'login.html';
    } catch (err) {
      // Map common backend messages to friendly ones
      const raw = String(err.message || '');
      const map = {
        'Email already exists': 'This email is already registered. Please login.',
        'Invalid email': 'Please enter a valid email address.',
        'Invalid phone number': 'Enter a valid phone (10–15 digits).',
        'full_name, email, phone, password required': 'Fill all required fields.',
        'Password must be 8+ chars incl. upper, lower, digit, symbol': 'Use upper, lower, digit, symbol.'
      };
      msg.textContent = map[raw] || raw || 'Registration failed';
    } finally {
      if (btn) btn.disabled = false;
    }
  });
});
