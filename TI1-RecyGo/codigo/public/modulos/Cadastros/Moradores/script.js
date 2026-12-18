
document.querySelectorAll('.role-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
  });
});


document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });
});


document.getElementById('telefone').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g, '').substring(0, 11);
  if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if (v.length) v = `(${v}`;
  e.target.value = v;
});


function showToast(msg, duration = 3200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}


document.getElementById('signupForm').addEventListener('submit', async e => {
  e.preventDefault();

  const nome      = document.getElementById('nome').value.trim();
  const email     = document.getElementById('email').value.trim();
  const senha     = document.getElementById('senha').value;
  const confirmar = document.getElementById('confirmar').value;
  const termos    = document.getElementById('termos').checked;
  const role      = document.querySelector('.role-card.selected')?.dataset.role;

  if (!nome) {
    return showToast('Por favor, informe seu nome completo.');
  }

  if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    return showToast('Informe um e-mail válido.');
  }

  if (senha.length < 6) {
    return showToast('A senha deve ter pelo menos 6 caracteres.');
  }

  if (senha !== confirmar) {
    return showToast('As senhas não coincidem.');
  }

  if (!termos) {
    return showToast('Aceite os Termos de Uso para continuar.');
  }

  const payload = {
    login: email.split('@')[0],
    senha: senha,
    nome: nome,
    email: email,
    telefone: document.getElementById('telefone').value.trim(),
    role: role,
    pontos: 0,
    ranking: 0,
    kgreciclado: 0,
    conquistas: [],
    coletas: 0   
  };

  try {

    const response = await fetch('http://localhost:3000/usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Erro ao cadastrar usuário');
    }

    showToast(`Conta criada! Bem-vindo, ${nome.split(' ')[0]}!`);

    document.getElementById('signupForm').reset();

  } catch (erro) {
    console.error(erro);
    showToast('Erro ao salvar usuário.');
  }
});


document.getElementById('googleBtn').addEventListener('click', () => {
  showToast('Redirecionando para o Google…');
});