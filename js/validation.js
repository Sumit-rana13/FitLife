// Password strength meter (0..4)
function strength(p){
  let s=0; if (p.length>=8) s++; if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; if (p.length>=12) s++;
  return Math.min(s,4);
}
const labels = ['Very weak','Weak','Okay','Good','Strong'];
const colors = ['#b91c1c','#dc2626','#d97706','#16a34a','#16a34a'];

// REGISTER
const regForm = document.getElementById('form-register');
if (regForm){
  const pwd = document.getElementById('reg_password');
  const meter = document.getElementById('pwd_strength');
  const msg = document.getElementById('reg_msg');

  pwd.addEventListener('input', ()=> {
    const s = strength(pwd.value);
    meter.textContent = `Password strength: ${labels[s]}`;
    meter.style.color = colors[s];
  });

  regForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    if (!regForm.reportValidity()) return;

    const data = Object.fromEntries(new FormData(regForm).entries());
    const users = JSON.parse(localStorage.getItem('fitlife_users')||'[]');
    if (users.some(u => u.email.toLowerCase()===data.email.toLowerCase())){
      msg.textContent = 'Email already registered.'; msg.className='msg error'; return;
    }
    users.push({full_name:data.full_name,email:data.email,password:data.password});
    localStorage.setItem('fitlife_users', JSON.stringify(users));
    msg.textContent = 'Registration successful! Redirecting to login…'; msg.className='msg success';
    setTimeout(()=>location.href='login.html', 900);
  });
}

// LOGIN
const loginForm = document.getElementById('form-login');
if (loginForm){
  const msg = document.getElementById('login_msg');
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(loginForm).entries());
    const users = JSON.parse(localStorage.getItem('fitlife_users')||'[]');
    const user = users.find(u => u.email.toLowerCase()===data.email.toLowerCase());
    if (!user || user.password !== data.password){
      msg.textContent = 'Invalid email or password.'; msg.className='msg error'; return;
    }
    const session = { email:user.email, name:user.full_name, remember: !!data.remember };
    localStorage.setItem('fitlife_session', JSON.stringify(session));
    msg.textContent = 'Logged in! Redirecting…'; msg.className='msg success';
    setTimeout(()=>location.href='dashboard.html', 600);
  });

  // Password recovery (demo)
  const sendBtn = document.getElementById('sendReset');
  const confirmBtn = document.getElementById('confirmReset');
  const resetMsg = document.getElementById('reset_msg');
  if (sendBtn){
    sendBtn.addEventListener('click', ()=>{
      const email = document.getElementById('forgotEmail').value.trim();
      const users = JSON.parse(localStorage.getItem('fitlife_users')||'[]');
      const user = users.find(u => u.email.toLowerCase()===email.toLowerCase());
      if (!user){ resetMsg.textContent='No account with this email.'; resetMsg.className='msg error'; return; }
      const token = Math.random().toString(36).slice(2,8).toUpperCase();
      localStorage.setItem('fitlife_reset_'+email, token);
      resetMsg.textContent = `Reset token generated: ${token}`; resetMsg.className='msg success';
    });
  }
  if (confirmBtn){
    confirmBtn.addEventListener('click', ()=>{
      const email = document.getElementById('forgotEmail').value.trim();
      const token = document.getElementById('resetToken').value.trim();
      const npass = document.getElementById('resetNew').value;
      const expect = localStorage.getItem('fitlife_reset_'+email);
      if (!expect || expect !== token){ resetMsg.textContent='Invalid token.'; resetMsg.className='msg error'; return; }
      if (npass.length<8){ resetMsg.textContent='Password too short.'; resetMsg.className='msg error'; return; }
      const users = JSON.parse(localStorage.getItem('fitlife_users')||'[]');
      const idx = users.findIndex(u=>u.email.toLowerCase()===email.toLowerCase());
      if (idx>=0){ users[idx].password = npass; localStorage.setItem('fitlife_users', JSON.stringify(users)); }
      localStorage.removeItem('fitlife_reset_'+email);
      resetMsg.textContent='Password updated!'; resetMsg.className='msg success';
    });
  }
}
