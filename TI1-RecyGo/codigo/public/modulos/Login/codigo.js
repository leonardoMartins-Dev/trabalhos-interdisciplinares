
const API = 'http://localhost:3000';


const HOME_PAGE     = '../Dashboard/index.html';
const REGISTER_PAGE = '../Cadastro-Usuarios/index.html';


const emailInput  = document.getElementById('email');
const passInput   = document.getElementById('password');
const btnLogin    = document.getElementById('btn-login');
const btnRegister = document.getElementById('btn-register');
const togglePass  = document.getElementById('toggle-pass');
const spinner     = document.getElementById('spinner');
const btnText     = document.getElementById('btn-text');
const alertEl     = document.getElementById('alert');
const alertMsg    = document.getElementById('alert-msg');
const alertIcon   = document.getElementById('alert-icon');


const SVG_WARN = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>`;

const SVG_EYE_OPEN = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;

const SVG_EYE_CLOSED = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>`;


function showAlert(msg, type = 'error') {
  alertEl.className   = `alert show ${type}`;
  alertIcon.innerHTML = SVG_WARN;
  alertMsg.textContent = msg;
}

function hideAlert() {
  alertEl.className = 'alert';
}

function setLoading(on) {
  spinner.style.display = on ? 'block' : 'none';
  btnText.textContent   = on ? 'Entrando...' : 'Entrar';
  btnLogin.disabled     = on;
}

function clearErrors() {
  emailInput.classList.remove('error');
  passInput.classList.remove('error');
  hideAlert();
}

function shake(el) {
  el.style.animation = 'none';
  void el.offsetHeight;
  el.style.animation = 'shake 0.35s ease';
}

togglePass.addEventListener('click', () => {
  const visible = passInput.type === 'password';
  passInput.type       = visible ? 'text' : 'password';
  togglePass.innerHTML = visible ? SVG_EYE_CLOSED : SVG_EYE_OPEN;
  togglePass.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
});


btnLogin.addEventListener('click', async () => {
  clearErrors();

  const email    = emailInput.value.trim();
  const password = passInput.value;

  console.log('Email:', email);
  console.log('Senha:', password);

  
 
  if (!email) {
    emailInput.classList.add('error');
    emailInput.focus();
    showAlert('Informe seu e-mail.');
    shake(emailInput);
    return;
  }

  if (!password) {
    passInput.classList.add('error');
    passInput.focus();
    showAlert('Informe sua senha.');
    shake(passInput);
    return;
  }

  setLoading(true);

  try {
    
    const res = await fetch(`${API}/usuarios?email=${encodeURIComponent(email)}`);

    if (!res.ok) throw new Error('Servidor indisponível.');

    const users = await res.json();

    
    const user = users.find(u => u.email === email && u.senha === password);

    if (!user) {
      setLoading(false);
      emailInput.classList.add('error');
      passInput.classList.add('error');
      showAlert('E-mail ou senha incorretos. Tente novamente.');
      shake(passInput.closest('.form-group'));
      return;
    }

    
    localStorage.setItem('recygo_user', JSON.stringify({
      id:   user.id,
      name: user.name,
      email: user.email,
    }));

   
    await fetch(`${API}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId:  user.id,
        name:    user.name,
        loginAt: new Date().toISOString(),
      }),
    }).catch(() => {}); // silencia erro caso a tabela não exista

    
    window.location.href = HOME_PAGE;

  } catch (err) {
    setLoading(false);
    showAlert('Não foi possível conectar ao servidor. Verifique se o JSON Server está rodando.');
    console.error('[RecyGo] Erro de login:', err);
  }
});


btnRegister.addEventListener('click', () => {
  window.location.href = REGISTER_PAGE;
});


[emailInput, passInput].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') btnLogin.click();
  });
});