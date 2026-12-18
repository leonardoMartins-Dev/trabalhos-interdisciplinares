(function () {
  const API = 'http://localhost:3000';

  // ── Auth ────────────────────────────────────────────
  const usuarioJSON = sessionStorage.getItem('usuarioCorrente');
  if (!usuarioJSON) { window.location.href = '/modulos/Login/index.html'; return; }
  const usuario = JSON.parse(usuarioJSON);
  if (usuario.role === 'sindico') { window.location.href = '/modulos/Dashboard-Sindico/index.html'; return; }

  // ── Preenche cabeçalho ──────────────────────────────
  function iniciais(nome) {
    return nome.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
  function saudacao() {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  }
  document.getElementById('avatarBadge').textContent = iniciais(usuario.nome);
  document.getElementById('greetingSub').textContent  = saudacao() + ', ' + usuario.nome.split(' ')[0] + ' 🌿';

  document.getElementById('btnLogout').addEventListener('click', function () {
    sessionStorage.removeItem('usuarioCorrente');
    window.location.href = '/modulos/Login/index.html';
  });

  // ── Estado ──────────────────────────────────────────
  var selectedCard = document.querySelector('.mat-card.selected');
  var pesoInput    = document.getElementById('peso');
  var pontoSelect  = document.getElementById('ponto');

  // ── Seleção de material ─────────────────────────────
  document.getElementById('materiais').addEventListener('click', function (e) {
    var card = e.target.closest('.mat-card');
    if (!card) return;
    document.querySelectorAll('.mat-card').forEach(function (c) { c.classList.remove('selected'); });
    card.classList.add('selected');
    selectedCard = card;
    updatePreview();
  });

  // ── Atualiza preview ────────────────────────────────
  pesoInput.addEventListener('input', updatePreview);
  pontoSelect.addEventListener('change', function () {
    document.getElementById('prevColeta').innerHTML =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
      pontoSelect.value;
  });

  function updatePreview() {
    if (!selectedCard) return;
    var mat    = selectedCard.dataset.material;
    var pontos = parseInt(selectedCard.dataset.pontos);
    var icon   = selectedCard.dataset.icon;
    var co2fac = parseFloat(selectedCard.dataset.co2);
    var peso   = parseFloat(pesoInput.value);

    document.getElementById('prevIcon').textContent = icon;
    document.getElementById('prevMat').textContent  = mat;

    if (peso > 0) {
      var pts = Math.round(peso * pontos);
      var co2 = (peso * co2fac).toFixed(2);
      document.getElementById('prevPeso').textContent   = peso.toFixed(1).replace('.', ',') + ' kg';
      document.getElementById('prevPontos').textContent = '+' + pts + ' pts';
      document.getElementById('prevCo2').textContent    = co2.replace('.', ',') + ' kg';
    } else {
      document.getElementById('prevPeso').textContent   = '—';
      document.getElementById('prevPontos').textContent = '—';
      document.getElementById('prevCo2').textContent    = '—';
    }
  }

  // ── Registrar (salva na API) ────────────────────────
  window.registrarReciclagem = async function () {
    if (!selectedCard) return;

    var peso = parseFloat(pesoInput.value);
    if (!peso || peso <= 0) {
      pesoInput.focus();
      pesoInput.style.borderColor = '#e05252';
      setTimeout(function () { pesoInput.style.borderColor = ''; }, 1500);
      return;
    }

    var mat    = selectedCard.dataset.material;
    var key    = selectedCard.dataset.key;
    var pontos = parseInt(selectedCard.dataset.pontos);
    var icon   = selectedCard.dataset.icon;
    var co2fac = parseFloat(selectedCard.dataset.co2);
    var coleta = pontoSelect.value;
    var pts    = Math.round(peso * pontos);
    var co2    = (peso * co2fac).toFixed(2).replace('.', ',');

    var btn = document.getElementById('btnRegistrar');
    btn.disabled = true;
    btn.innerHTML = '<span style="opacity:.7">Registrando...</span>';

    try {
      var res = await fetch(API + '/coletas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuarioId:    usuario.id,
          condominioId: usuario.condominioId,
          material:     key,
          kg:           peso,
          pontos:       pts,
          data:         new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error('Erro ao salvar.');

      var details = document.getElementById('successDetails');
      details.innerHTML = [
        row('Material', icon + ' ' + mat),
        row('Peso', peso.toFixed(1).replace('.', ',') + ' kg'),
        row('Ponto de coleta', coleta),
        rowPts('Pontos ganhos', '+' + pts + ' pts'),
        row('CO₂ evitado', co2 + ' kg')
      ].join('');

      document.getElementById('successCard').classList.add('visible');
      document.getElementById('previewCard').style.opacity = '.4';
      document.getElementById('previewCard').style.pointerEvents = 'none';

    } catch (e) {
      alert('Erro ao registrar reciclagem. Verifique se o servidor está rodando.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Registrar Reciclagem';
    }
  };

  window.novoRegistro = function () {
    document.getElementById('successCard').classList.remove('visible');
    document.getElementById('previewCard').style.opacity = '';
    document.getElementById('previewCard').style.pointerEvents = '';
    pesoInput.value = '';
    document.querySelectorAll('.mat-card').forEach(function (c) { c.classList.remove('selected'); });
    document.querySelector('.mat-card').classList.add('selected');
    selectedCard = document.querySelector('.mat-card.selected');
    updatePreview();
  };

  function row(label, val) {
    return '<div class="success-row"><span class="srow-label">' + label + '</span><span class="srow-val">' + val + '</span></div>';
  }
  function rowPts(label, val) {
    return '<div class="success-row"><span class="srow-label">' + label + '</span><span class="srow-val pts">' + val + '</span></div>';
  }

  // init
  updatePreview();
})();
