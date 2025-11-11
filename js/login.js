document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('form-login');
  const loginMsg = document.getElementById('login_msg');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginMsg.textContent = '';
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    const email = e.target.email.value.trim();
    const password = e.target.password.value;

    try {
      await apiPost('api/login.php', { email, password });
      await fetchMe();

      const params = new URLSearchParams(location.search);
      const next = params.get('next') || 'dashboard.html';
      location.href = next;
    } catch (err) {
      const raw = String(err.message || '');
      const map = {
        'BAD_CREDENTIALS': 'Invalid email or password .',
        'MISSING_FIELDS': 'Email & password are required.',
        'Unauthorized': 'Please login again.',
      };
      loginMsg.textContent = map[raw] || raw || 'Login failed';
    } finally {
      btn.disabled = false;
    }
  });


  /** --------------- Password Recovery --------------- **/
  const sendBtn   = document.getElementById('sendReset');
  const confirmBtn= document.getElementById('confirmReset');
  const emailEl   = document.getElementById('forgotEmail');
  const tokenEl   = document.getElementById('resetToken');
  const newEl     = document.getElementById('resetNew');
  const resetMsg  = document.getElementById('reset_msg');

 
  const strongPwd = (s) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(s);

  
  sendBtn?.addEventListener('click', async () => {
    resetMsg.textContent = '';
    const email = (emailEl.value || '').trim();
    if (!email) { resetMsg.textContent = 'Enter your registered email.'; return; }

    try {
      const j = await apiPost('api/password_reset_start.php', { email });
      
      if (j.token) {
        resetMsg.textContent = `Your reset token: ${j.token} (valid ${j.expires_in_minutes} min)`;
        tokenEl?.focus();
      } else {
        resetMsg.textContent = 'If email exists, a reset token has been sent.';
      }
    } catch (e) {
      resetMsg.textContent = e.message || 'Failed to start reset.';
    }
  });

  // confirm reset
  confirmBtn?.addEventListener('click', async () => {
    resetMsg.textContent = '';

    const token = (tokenEl.value || '').trim();
    const new_password = newEl.value || '';

    if (!token || !new_password) {
      resetMsg.textContent = 'Provide token and new password.';
      return;
    }
    if (!strongPwd(new_password)) {
      resetMsg.textContent = 'Weak password: use 8+ chars with Aa1@.';
      return;
    }

    try {
      await apiPost('api/password_reset_confirm.php', { token, new_password });
      resetMsg.textContent = '✅ Password updated. Please login.';
      alert('Password updated. Please login.');
      
      document.querySelector('details')?.removeAttribute('open');
      document.querySelector('input[name="password"]')?.focus();
    } catch (e) {
      
      resetMsg.textContent = e.message || 'Failed to reset.';
    }
  });
});
