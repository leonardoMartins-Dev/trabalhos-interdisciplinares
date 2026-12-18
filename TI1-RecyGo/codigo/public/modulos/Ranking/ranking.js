/* =====================================================
   Ranking — dados reais via API JSONServer (db.json)
   ===================================================== */
const API = 'http://localhost:3000';

const ABAS      = ['Mensal'];
const ABA_ATIVA = 'Mensal';

function fmtPts(n) { return n.toLocaleString('pt-BR'); }
function el(id)    { return document.getElementById(id); }

function calcIniciais(nome) {
  return nome.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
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

async function init() {
  const usuarioJSON = sessionStorage.getItem('usuarioCorrente');
  if (!usuarioJSON) {
    window.location.href = '/modulos/Login/index.html';
    return;
  }
  const usuarioLogado = JSON.parse(usuarioJSON);

  let usuariosCondo, coletasCondo;
  try {
    const [resUsuarios, resColetas] = await Promise.all([
      fetch(`${API}/usuarios?condominioId=${usuarioLogado.condominioId}`),
      fetch(`${API}/coletas?condominioId=${usuarioLogado.condominioId}`)
    ]);
    usuariosCondo = await resUsuarios.json();
    coletasCondo  = await resColetas.json();
  } catch (err) {
    console.error('Erro ao carregar dados do ranking:', err);
    el('titulo').textContent = 'Erro ao carregar dados.';
    return;
  }

  // ── Pontos e kg totais por usuário ─────────────────────
  const pontosPorUsuario = {};
  const kgPorUsuario      = {};
  coletasCondo.forEach(c => {
    pontosPorUsuario[c.usuarioId] = (pontosPorUsuario[c.usuarioId] || 0) + c.pontos;
    kgPorUsuario[c.usuarioId]     = (kgPorUsuario[c.usuarioId] || 0) + c.kg;
  });

  const usuarios = usuariosCondo
    .filter(u => u.ativo !== false)
    .map(u => ({
      id:       u.id,
      nome:     u.nome,
      iniciais: calcIniciais(u.nome),
      pontos:   pontosPorUsuario[u.id] || 0,
      kg:       kgPorUsuario[u.id] || 0,
      voce:     u.id === usuarioLogado.id
    }))
    .map(u => ({ ...u, sub: `${u.kg.toFixed(1).replace('.', ',')} kg reciclados` }));

  const sorted = [...usuarios].sort((a, b) => b.pontos - a.pontos);
  const maxPts = sorted.length ? (sorted[0].pontos || 1) : 1;

  // ── Título / Subtítulo ────────────────────────────────
  const mesAno = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  el('titulo').textContent    = 'Ranking do Mês';
  el('subtitulo').textContent =
    `${usuarioLogado.condominioNome} — ${mesAno.charAt(0).toUpperCase() + mesAno.slice(1)}`;

  // ── Abas ──────────────────────────────────────────────
  ABAS.forEach(function (aba) {
    var btn = document.createElement('button');
    btn.className = 'tab' + (aba === ABA_ATIVA ? ' active' : '');
    btn.textContent = aba;
    btn.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    });
    el('tabs').appendChild(btn);
  });

  // ── Pódio (visual: 2º | 1º | 3º) ─────────────────────
  var podiumOrder   = [sorted[1], sorted[0], sorted[2]];
  var barClasses    = ['silver', 'gold', 'bronze'];
  var avatarClasses = ['silver', 'gold', 'bronze'];
  var rankLabels    = ['2º', '1º', '3º'];

  podiumOrder.forEach(function (u, i) {
    if (!u) return;
    var isFirst = (i === 1);
    var div = document.createElement('div');
    div.className = 'podium-person';
    div.innerHTML =
      '<div class="avatar ' + avatarClasses[i] + '" style="position:relative">' +
        (isFirst ? '<span class="crown">👑</span>' : '') +
        u.iniciais +
      '</div>' +
      '<div class="podium-name">' + u.nome.replace(' ', '<br>') + '</div>' +
      '<div class="podium-pts">' + fmtPts(u.pontos) + ' pts</div>' +
      '<div class="podium-bar ' + barClasses[i] + '">' +
        '<span class="podium-rank">' + rankLabels[i] + '</span>' +
      '</div>';
    el('podium').appendChild(div);
  });

  // ── Conquistas do usuário logado (derivadas dos dados reais) ──
  const minhasColetas = coletasCondo.filter(c => c.usuarioId === usuarioLogado.id);
  const meuKg          = kgPorUsuario[usuarioLogado.id] || 0;
  const meuStreak      = calcStreak(minhasColetas);
  const meuRank        = sorted.findIndex(u => u.id === usuarioLogado.id) + 1;

  const conquistasDoUsuario = [];
  if (minhasColetas.length > 0)  conquistasDoUsuario.push({ label: '🌿 Iniciante Verde',  estilo: 'green'  });
  if (minhasColetas.length >= 5) conquistasDoUsuario.push({ label: '♻️ Reciclador Fiel',  estilo: 'green'  });
  if (meuStreak >= 5)            conquistasDoUsuario.push({ label: `🔥 ${meuStreak} dias`, estilo: 'orange' });
  if (meuRank === 1)             conquistasDoUsuario.push({ label: '🏆 Top 1',             estilo: 'gold-b' });
  if (meuKg >= 100)              conquistasDoUsuario.push({ label: '🌍 100 kg',             estilo: 'blue'   });

  conquistasDoUsuario.forEach(function (c) {
    var span = document.createElement('span');
    span.className = 'badge ' + c.estilo;
    span.textContent = c.label;
    el('conquistas').appendChild(span);
  });

  // ── Classificação completa (4º em diante) ─────────────
  sorted.forEach(function (u, idx) {
    if (idx < 3) return;

    var barPct = Math.round((u.pontos / maxPts) * 100);
    var row = document.createElement('div');
    row.className = 'rank-row' + (u.voce ? ' me' : '');
    row.innerHTML =
      '<span class="rank-num">' + (idx + 1) + 'º</span>' +
      '<div class="rank-avatar">' + u.iniciais + '</div>' +
      '<div class="rank-info">' +
        '<div class="rank-name-row">' +
          '<span class="rank-name">' + u.nome + '</span>' +
          (u.voce ? '<span class="rank-you">Você</span>' : '') +
        '</div>' +
        '<div class="rank-sub">' + u.sub + '</div>' +
      '</div>' +
      '<div class="rank-right">' +
        '<div class="rank-pts-val">' + fmtPts(u.pontos) + '</div>' +
        '<div class="rank-pts-lbl">pontos</div>' +
        '<div class="rank-bar-wrap">' +
          '<div class="rank-bar" style="width:' + barPct + '%"></div>' +
        '</div>' +
      '</div>';

    el('rankList').appendChild(row);
  });
}

init();
