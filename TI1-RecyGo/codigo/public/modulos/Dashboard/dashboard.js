const API = 'http://localhost:3000';

const MATERIAL_COR = {
  Plastico:    '#2d6a3f',
  Papel:       '#3a9e6b',
  Metal:       '#c8a84b',
  Vidro:       '#e05252',
  Eletronicos: '#6b5ce7'
};

const MATERIAL_NOME = {
  Plastico:    'Plástico',
  Papel:       'Papel',
  Metal:       'Metal',
  Vidro:       'Vidro',
  Eletronicos: 'Eletrôn.'
};

const MATERIAL_ICONE = {
  Plastico:    '🧴',
  Papel:       '📄',
  Metal:       '🥫',
  Vidro:       '🍾',
  Eletronicos: '💻'
};

// kg CO2 evitado por kg reciclado (aproximação simplificada)
const CO2_FATOR = {
  Plastico:    1.5,
  Papel:       1.1,
  Metal:       4.0,
  Vidro:       0.3,
  Eletronicos: 2.0
};

function calcIniciais(nome) {
  return nome.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function calcStreak(coletas) {
  const diasComColeta = new Set(coletas.map(c => c.data.substring(0, 10)));
  let streak = 0;
  const hoje = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(hoje);
    d.setDate(d.getDate() - i);
    const chave = d.toISOString().substring(0, 10);
    if (diasComColeta.has(chave)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

function formatarData(dataISO) {
  const data = new Date(dataISO);
  const hoje = new Date();
  const ontem = new Date(hoje);
  ontem.setDate(ontem.getDate() - 1);

  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (data.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (data.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + `, ${hora}`;
}

async function init() {
  const usuarioJSON = sessionStorage.getItem('usuarioCorrente');
  if (!usuarioJSON) {
    window.location.href = '/modulos/Login/index.html';
    return;
  }

  const usuario = JSON.parse(usuarioJSON);
  const inv = calcIniciais(usuario.nome);

  // Preenche dados estáticos do usuário
  document.getElementById('avatarBadge').textContent = inv;
  document.getElementById('profileAvatar').textContent = inv;
  document.getElementById('profileNome').textContent = usuario.nome;
  document.getElementById('profileApto').textContent =
    `Apto ${usuario.apartamento} — ${usuario.condominioNome}`;
  document.getElementById('greetingSub').textContent =
    `${saudacao()}, ${usuario.nome.split(' ')[0]} 🌿`;

  // Logout
  document.getElementById('btnLogout').addEventListener('click', () => {
    sessionStorage.removeItem('usuarioCorrente');
    window.location.href = '/modulos/Login/index.html';
  });

  try {
    // Busca coletas do usuário e de todo o condomínio em paralelo
    const [resUsuario, resCondo] = await Promise.all([
      fetch(`${API}/coletas?usuarioId=${usuario.id}`),
      fetch(`${API}/coletas?condominioId=${usuario.condominioId}`)
    ]);
    const coletas      = await resUsuario.json();
    const todasColetas = await resCondo.json();

    // ── Cálculos ──────────────────────────────────────────────────────
    const agora    = new Date();
    const mesAtual = agora.getMonth();
    const anoAtual = agora.getFullYear();

    const coletasMes = coletas.filter(c => {
      const d = new Date(c.data);
      return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
    });

    const totalPontos = coletas.reduce((s, c) => s + c.pontos, 0);
    const kgMes       = coletasMes.reduce((s, c) => s + c.kg, 0);
    const co2         = coletas.reduce((s, c) => s + c.kg * (CO2_FATOR[c.material] || 1.0), 0);
    const streak      = calcStreak(coletas);

    // Ranking: agrupa pontos por usuário no condomínio e ordena
    const pontosMap = {};
    todasColetas.forEach(c => {
      pontosMap[c.usuarioId] = (pontosMap[c.usuarioId] || 0) + c.pontos;
    });
    const rankingOrdenado = Object.values(pontosMap).sort((a, b) => b - a);
    const meusPontos = pontosMap[usuario.id] || 0;
    const rank = rankingOrdenado.indexOf(meusPontos) + 1;

    // ── Atualiza DOM ──────────────────────────────────────────────────
    document.getElementById('pontosVal').textContent = totalPontos.toLocaleString('pt-BR');

    document.getElementById('statKgMes').innerHTML =
      `${kgMes.toFixed(1).replace('.', ',')} <span class="stat-unit">kg</span>`;
    document.getElementById('statRanking').textContent = `#${rank}`;
    document.getElementById('statCo2').innerHTML =
      `${co2.toFixed(1).replace('.', ',')} <span class="stat-unit">kg</span>`;
    document.getElementById('statStreak').innerHTML =
      `${streak} <span class="stat-unit">🔥</span>`;

    // ── Barras por material ───────────────────────────────────────────
    const porMaterial = {};
    coletas.forEach(c => {
      porMaterial[c.material] = (porMaterial[c.material] || 0) + c.kg;
    });

    const maxKg   = Math.max(...Object.values(porMaterial), 1);
    const barList = document.getElementById('barList');
    barList.innerHTML = '';

    Object.entries(porMaterial)
      .sort((a, b) => b[1] - a[1])
      .forEach(([mat, kg]) => {
        const pct  = Math.round((kg / maxKg) * 100);
        const item = document.createElement('div');
        item.className = 'bar-item';
        item.innerHTML =
          `<span class="bar-label">${MATERIAL_NOME[mat] || mat}</span>` +
          `<div class="bar-track">` +
            `<div class="bar-fill" style="width:0%;background:${MATERIAL_COR[mat] || '#888'}" data-width="${pct}%"></div>` +
          `</div>` +
          `<span class="bar-kg">${kg.toFixed(1).replace('.', ',')}kg</span>`;
        barList.appendChild(item);
      });

    // Anima as barras após o DOM estar pronto
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });
    }));

    // ── Atividade recente ─────────────────────────────────────────────
    const actList = document.getElementById('activityList');
    actList.innerHTML = '';

    const recentes = [...coletas]
      .sort((a, b) => new Date(b.data) - new Date(a.data))
      .slice(0, 5);

    if (recentes.length === 0) {
      actList.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem;padding:8px 0">Nenhuma coleta registrada ainda.</p>';
    } else {
      recentes.forEach(c => {
        const row = document.createElement('div');
        row.className = 'activity-row';
        row.innerHTML =
          `<div class="act-icon recycle">${MATERIAL_ICONE[c.material] || '♻️'}</div>` +
          `<div class="act-info">` +
            `<div class="act-title">${MATERIAL_NOME[c.material] || c.material} — ${c.kg.toFixed(1).replace('.', ',')} kg</div>` +
            `<div class="act-time">${formatarData(c.data)}</div>` +
          `</div>` +
          `<span class="act-pts">+${c.pontos} pts</span>`;
        actList.appendChild(row);
      });
    }

  } catch (err) {
    console.error('Erro ao carregar dados do dashboard:', err);
    document.getElementById('profileNome').textContent = 'Erro ao carregar dados.';
  }
}

init();
