const API = 'http://localhost:3000';

let condominioSelecionado = null;

// ── Toggle senha ─────────────────────────────────────────────────────
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });
});

// ── Máscara de telefone ──────────────────────────────────────────────
document.getElementById('telefone').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g, '').substring(0, 11);
  if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if (v.length) v = `(${v}`;
  e.target.value = v;
});

// ── Toast ────────────────────────────────────────────────────────────
function showToast(msg, duration = 3200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// ── Lookup do condomínio ─────────────────────────────────────────────
async function buscarCondominio() {
  const codigo = document.getElementById('codigoCondominio').value.trim().toUpperCase();
  const feedback = document.getElementById('condoFeedback');
  const btn = document.getElementById('btnLookup');

  if (!codigo) {
    feedback.textContent = 'Digite o código do condomínio.';
    feedback.className = 'condo-feedback error';
    return;
  }

  btn.disabled = true;
  btn.textContent = '...';
  feedback.textContent = '';
  feedback.className = 'condo-feedback';

  try {
    const res = await fetch(`${API}/condominios`);
    const lista = await res.json();
    const found = lista.find(c => c.codigo_unico.toUpperCase() === codigo);

    if (found) {
      condominioSelecionado = { id: found.id, nome: found.nome, codigo: found.codigo_unico };
      const cidade = found.endereco ? `${found.endereco.cidade}, ${found.endereco.uf}` : '';
      feedback.textContent = `✓ ${found.nome}${cidade ? ' — ' + cidade : ''}`;
      feedback.className = 'condo-feedback ok';
    } else {
      condominioSelecionado = null;
      feedback.textContent = 'Código não encontrado. Verifique com o síndico do seu condomínio.';
      feedback.className = 'condo-feedback error';
    }
  } catch {
    condominioSelecionado = null;
    feedback.textContent = 'Erro ao buscar condomínio. Verifique se o servidor está rodando.';
    feedback.className = 'condo-feedback error';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Buscar';
  }
}

document.getElementById('btnLookup').addEventListener('click', buscarCondominio);

document.getElementById('codigoCondominio').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); buscarCondominio(); }
});

// ── Submit do formulário ─────────────────────────────────────────────
document.getElementById('signupForm').addEventListener('submit', async e => {
  e.preventDefault();

  const nome      = document.getElementById('nome').value.trim();
  const email     = document.getElementById('email').value.trim();
  const apartamento = document.getElementById('apartamento').value.trim();
  const senha     = document.getElementById('senha').value;
  const confirmar = document.getElementById('confirmar').value;
  const termos    = document.getElementById('termos').checked;
  const role      = 'user';

  if (!nome)                                    return showToast('Informe seu nome completo.');
  if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) return showToast('Informe um e-mail válido.');
  if (!apartamento)                             return showToast('Informe o número do seu apartamento.');
  if (!condominioSelecionado)                   return showToast('Busque e selecione o seu condomínio antes de continuar.');
  if (senha.length < 6)                         return showToast('A senha deve ter pelo menos 6 caracteres.');
  if (senha !== confirmar)                      return showToast('As senhas não coincidem.');
  if (!termos)                                  return showToast('Aceite os Termos de Uso para continuar.');

  const btnSubmit = document.querySelector('.btn-primary');
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Criando conta...';

  const payload = {
    nome,
    email,
    senha,
    telefone: document.getElementById('telefone').value.trim() || null,
    apartamento,
    condominioId:   condominioSelecionado.id,
    condominioNome: condominioSelecionado.nome,
    role,
    ativo:    true,
    criadoEm: new Date().toISOString()
  };

  try {
    const res = await fetch(`${API}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('Erro ao criar conta.');

    showToast(`Conta criada! Bem-vindo(a), ${nome.split(' ')[0]}!`);
    setTimeout(() => {
      window.location.href = '/modulos/Login/index.html';
    }, 1800);
  } catch {
    showToast('Erro ao criar conta. Tente novamente.');
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Criar conta';
  }
});

document.getElementById('googleBtn').addEventListener('click', () => {
  showToast('Login com Google não disponível nesta versão.');
});
