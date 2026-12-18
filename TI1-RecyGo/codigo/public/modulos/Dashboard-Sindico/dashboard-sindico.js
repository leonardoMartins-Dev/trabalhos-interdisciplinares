const API = 'http://localhost:3000';

const MATERIAL_ICONE = {
  Plastico:    '🧴',
  Papel:       '📄',
  Metal:       '🥫',
  Vidro:       '🍾',
  Eletronicos: '💻'
};

const MATERIAL_NOME = {
  Plastico:    'Plástico',
  Papel:       'Papel',
  Metal:       'Metal',
  Vidro:       'Vidro',
  Eletronicos: 'Eletrônicos'
};

function iniciais(nome) {
  return nome.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function formatarData(dataISO) {
  if (!dataISO) return null;
  return new Date(dataISO).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function diasDesde(dataISO) {
  if (!dataISO) return Infinity;
  const diff = Date.now() - new Date(dataISO).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// ── Modal ────────────────────────────────────────────────────────────
function abrirModal() {
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('m-apto').focus();
}
function fecharModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  limparModal();
}
function limparModal() {
  ['m-apto','m-nome','m-sobrenome','m-email','m-senha'].forEach(id => {
    const el = document.getElementById(id);
    el.value = '';
    el.classList.remove('error');
  });
  const fb = document.getElementById('modalFeedback');
  fb.textContent = '';
  fb.className = 'modal-feedback';
  document.getElementById('btnConfirmarModal').disabled = false;
  document.getElementById('btnConfirmarModal').textContent = 'Adicionar morador';
}

document.getElementById('btnAbrirModal').addEventListener('click', abrirModal);
document.getElementById('btnFecharModal').addEventListener('click', fecharModal);
document.getElementById('btnCancelar').addEventListener('click', fecharModal);
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) fecharModal();
});

// ── Criar morador ────────────────────────────────────────────────────
document.getElementById('btnConfirmarModal').addEventListener('click', async () => {
  const apto      = document.getElementById('m-apto').value.trim();
  const nome      = document.getElementById('m-nome').value.trim();
  const sobrenome = document.getElementById('m-sobrenome').value.trim();
  const email     = document.getElementById('m-email').value.trim();
  const senha     = document.getElementById('m-senha').value;
  const fb        = document.getElementById('modalFeedback');

  let ok = true;
  [
    ['m-apto', apto],
    ['m-nome', nome],
    ['m-sobrenome', sobrenome],
    ['m-email', email],
    ['m-senha', senha]
  ].forEach(([id, val]) => {
    document.getElementById(id).classList.toggle('error', !val);
    if (!val) ok = false;
  });

  if (!ok) {
    fb.textContent = 'Preencha todos os campos.';
    fb.className = 'modal-feedback error';
    return;
  }
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    document.getElementById('m-email').classList.add('error');
    fb.textContent = 'E-mail inválido.';
    fb.className = 'modal-feedback error';
    return;
  }
  if (senha.length < 6) {
    document.getElementById('m-senha').classList.add('error');
    fb.textContent = 'A senha deve ter pelo menos 6 caracteres.';
    fb.className = 'modal-feedback error';
    return;
  }

  const sindico = JSON.parse(sessionStorage.getItem('usuarioCorrente'));
  const btn = document.getElementById('btnConfirmarModal');
  btn.disabled = true;
  btn.textContent = 'Salvando...';

  try {
    const res = await fetch(`${API}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome:           `${nome} ${sobrenome}`,
        email,
        senha,
        apartamento:    apto,
        condominioId:   sindico.condominioId,
        condominioNome: sindico.condominioNome,
        role:           'user',
        ativo:          true,
        criadoEm:       new Date().toISOString()
      })
    });
    if (!res.ok) throw new Error();

    fb.textContent = `Morador ${nome} adicionado com sucesso!`;
    fb.className = 'modal-feedback ok';

    setTimeout(() => {
      fecharModal();
      carregarDados(); // atualiza a tabela
    }, 1200);

  } catch {
    fb.textContent = 'Erro ao salvar. Tente novamente.';
    fb.className = 'modal-feedback error';
    btn.disabled = false;
    btn.textContent = 'Adicionar morador';
  }
});

// ── Desativar / Reativar ─────────────────────────────────────────────
async function toggleAtivo(userId, ativoAtual, nomeUsuario) {
  const acao = ativoAtual ? 'desativar' : 'reativar';
  const confirmMsg = ativoAtual
    ? `Desativar a conta de ${nomeUsuario}? O morador não conseguirá mais fazer login.`
    : `Reativar a conta de ${nomeUsuario}?`;

  if (!confirm(confirmMsg)) return;

  try {
    const res = await fetch(`${API}/usuarios/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ativo: !ativoAtual })
    });
    if (!res.ok) throw new Error();
    carregarDados();
  } catch {
    alert(`Erro ao ${acao} o morador. Tente novamente.`);
  }
}

// ── Renderização ─────────────────────────────────────────────────────
function renderStats(moradores, coletas) {
  const agora    = new Date();
  const mesAtual = agora.getMonth();
  const anoAtual = agora.getFullYear();

  const ativos = moradores.filter(u => u.ativo !== false);
  document.getElementById('statMoradores').textContent = ativos.length;

  const coletasMes = coletas.filter(c => {
    const d = new Date(c.data);
    return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
  });

  const kgMes = coletasMes.reduce((s, c) => s + c.kg, 0);
  document.getElementById('statKgMes').innerHTML =
    `${kgMes.toFixed(1).replace('.', ',')} <span class="stat-unit">kg</span>`;

  // Material mais reciclado no mês
  const porMat = {};
  coletasMes.forEach(c => { porMat[c.material] = (porMat[c.material] || 0) + c.kg; });
  const topMat = Object.entries(porMat).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('statMaterial').textContent = topMat
    ? `${MATERIAL_ICONE[topMat[0]] || '♻️'} ${MATERIAL_NOME[topMat[0]] || topMat[0]}`
    : '—';

  // Moradores ativos no mês (tiveram ao menos 1 coleta)
  const idsAtivos = new Set(coletasMes.map(c => c.usuarioId));
  document.getElementById('statAtivos').textContent = idsAtivos.size;
}

function renderInativos(moradores, coletas) {
  const DIAS_LIMITE = 7;
  const agora = new Date();

  // Para cada morador, acha a coleta mais recente
  const ultimaColeta = {};
  coletas.forEach(c => {
    if (!ultimaColeta[c.usuarioId] || c.data > ultimaColeta[c.usuarioId]) {
      ultimaColeta[c.usuarioId] = c.data;
    }
  });

  const inativos = moradores.filter(u => {
    if (u.ativo === false) return false; // desativados ficam na tabela, não aqui
    const ultima = ultimaColeta[u.id];
    return diasDesde(ultima) >= DIAS_LIMITE;
  });

  const secao = document.getElementById('secaoInativos');
  const lista = document.getElementById('inativosList');
  document.getElementById('countInativos').textContent = inativos.length;

  if (inativos.length === 0) {
    secao.style.display = 'none';
    return;
  }

  secao.style.display = 'block';
  lista.innerHTML = '';

  inativos.forEach(u => {
    const dias = diasDesde(ultimaColeta[u.id]);
    const chip = document.createElement('div');
    chip.className = 'inativo-chip';
    const diasTexto = isFinite(dias) ? `${dias} dias sem reciclar` : 'Nunca reciclou';
    chip.innerHTML =
      `<span class="chip-apto">Apto ${u.apartamento || '—'}</span>` +
      `<span class="chip-nome">${u.nome}</span>` +
      `<span class="chip-dias">· ${diasTexto}</span>`;
    lista.appendChild(chip);
  });
}

function renderTabela(moradores, coletas) {
  const tbody = document.getElementById('tabelaBody');
  tbody.innerHTML = '';

  if (moradores.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">Nenhum morador cadastrado ainda.</td></tr>';
    return;
  }

  // Agrupa coletas por usuário
  const coletasPorUser = {};
  coletas.forEach(c => {
    if (!coletasPorUser[c.usuarioId]) coletasPorUser[c.usuarioId] = [];
    coletasPorUser[c.usuarioId].push(c);
  });

  // Ordena por apartamento
  const ordenados = [...moradores].sort((a, b) =>
    (a.apartamento || '').localeCompare(b.apartamento || '', 'pt-BR', { numeric: true })
  );

  ordenados.forEach(u => {
    const userColetas = coletasPorUser[u.id] || [];
    const totalKg     = userColetas.reduce((s, c) => s + c.kg, 0);
    const totalPontos = userColetas.reduce((s, c) => s + c.pontos, 0);
    const porMat      = {};
    userColetas.forEach(c => { porMat[c.material] = true; });
    const materiais   = Object.keys(porMat).map(m => MATERIAL_ICONE[m] || '♻️').join(' ');

    const ultimaDataISO = userColetas.length > 0
      ? userColetas.reduce((max, c) => c.data > max ? c.data : max, userColetas[0].data)
      : null;

    const isAtivo = u.ativo !== false;

    const tr = document.createElement('tr');
    if (!isAtivo) tr.classList.add('inativo-row');

    tr.innerHTML =
      `<td><span class="td-apto">${u.apartamento || '—'}</span></td>` +
      `<td>
        <div class="td-morador">
          <div class="td-avatar">${iniciais(u.nome)}</div>
          <span class="td-nome">${u.nome}</span>
        </div>
      </td>` +
      `<td class="td-reciclado">
        <div class="td-kg">${totalKg.toFixed(1).replace('.', ',')} kg</div>
        <div class="td-pts">${totalPontos.toLocaleString('pt-BR')} pts</div>
      </td>` +
      `<td class="td-materiais">${materiais || '<span style="color:#ccc;font-size:.75rem">—</span>'}</td>` +
      `<td>${ultimaDataISO
          ? `<span class="td-data">${formatarData(ultimaDataISO)}</span>`
          : `<span class="td-nunca">Nunca reciclou</span>`
      }</td>` +
      `<td><span class="badge-ativo ${isAtivo ? 'on' : 'off'}">${isAtivo ? 'Ativo' : 'Inativo'}</span></td>` +
      `<td>
        <button
          class="btn-toggle ${isAtivo ? 'desativar' : 'reativar'}"
          onclick="toggleAtivo(${u.id}, ${isAtivo}, '${u.nome.replace(/'/g, "\\'")}')">
          ${isAtivo ? 'Desativar' : 'Reativar'}
        </button>
      </td>`;

    tbody.appendChild(tr);
  });
}

// ── Carga principal ──────────────────────────────────────────────────
async function carregarDados() {
  const sindico = JSON.parse(sessionStorage.getItem('usuarioCorrente'));

  try {
    const [resUsers, resColetas] = await Promise.all([
      fetch(`${API}/usuarios?condominioId=${sindico.condominioId}`),
      fetch(`${API}/coletas?condominioId=${sindico.condominioId}`)
    ]);
    const todosUsuarios = await resUsers.json();
    const coletas       = await resColetas.json();

    // Filtra apenas moradores (exclui o próprio síndico)
    const moradores = todosUsuarios.filter(u => u.role !== 'sindico');

    renderStats(moradores, coletas);
    renderInativos(moradores, coletas);
    renderTabela(moradores, coletas);
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
    document.getElementById('tabelaBody').innerHTML =
      '<tr><td colspan="7" class="loading-cell">Erro ao carregar dados.</td></tr>';
  }
}

// ── Init ─────────────────────────────────────────────────────────────
async function init() {
  const usuarioJSON = sessionStorage.getItem('usuarioCorrente');
  if (!usuarioJSON) {
    window.location.href = '/modulos/Login/index.html';
    return;
  }
  const sindico = JSON.parse(usuarioJSON);
  if (sindico.role !== 'sindico') {
    window.location.href = '/modulos/Dashboard/index.html';
    return;
  }

  // Preenche dados do síndico
  const inv = iniciais(sindico.nome);
  document.getElementById('avatarBadge').textContent  = inv;
  document.getElementById('profileAvatar').textContent = inv;
  document.getElementById('profileNome').textContent   = sindico.nome;
  document.getElementById('profileCondo').textContent  = sindico.condominioNome;
  document.getElementById('condoNome').textContent     = sindico.condominioNome;
  document.getElementById('greetingSub').textContent   = `${saudacao()}, ${sindico.nome.split(' ')[0]} 🌿`;

  document.getElementById('btnLogout').addEventListener('click', () => {
    sessionStorage.removeItem('usuarioCorrente');
    window.location.href = '/modulos/Login/index.html';
  });

  await carregarDados();
}

init();
