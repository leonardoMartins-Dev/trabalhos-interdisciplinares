tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne','sans-serif'],
        body: ['DM Sans','sans-serif'],
      },
      colors: {
        g: {
          50:'#f0faf0', 100:'#d4f0d4', 200:'#a8dfa8',
          400:'#4caf4c', 600:'#2e7d32', 800:'#1b5e20', 900:'#0d3311',
        },
        n: {
          50:'#fafcf8', 100:'#f5f8f2', 150:'#e8ede3',
          200:'#d4dace', 300:'#b8c4ae', 400:'#7a8a6e',
          500:'#4a5240', 600:'#2d3529', 700:'#1a1f17',
        },
        s: { 100:'#e8ede0', 300:'#b8c9a0', 500:'#6b8f47' },
        t: { 50:'#e8f5f5', 400:'#26a69a', 600:'#00796b' },
        w: { 50:'#fefcf5', 100:'#fef3d0', 400:'#f5c842', 600:'#c4971a' },
      },
      borderRadius: { '2xl':'1rem','3xl':'1.25rem','4xl':'1.5rem' },
      boxShadow: {
        card:'0 2px 16px rgba(0,0,0,0.07)',
        green:'0 4px 20px rgba(46,125,50,0.3)',
        up:'0 -8px 40px rgba(0,0,0,0.12)',
      },
    }
  }
};

function goTo(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const t=document.getElementById('screen-'+id);
  if(t){
    t.classList.add('active');
    window.scrollTo({top:0,behavior:'instant'});
  }
}

function selType(el,val){
  document.querySelectorAll('#type-grid .type-card').forEach(c=>{
    c.classList.remove('border-g-400','bg-g-50');
    c.classList.add('border-n-150');
    c.querySelector('.chk').classList.add('hidden');
    c.querySelector('.chk').classList.remove('flex');
  });
  el.classList.remove('border-n-150');
  el.classList.add('border-g-400','bg-g-50');
  el.querySelector('.chk').classList.remove('hidden');
  el.querySelector('.chk').classList.add('flex');
  document.getElementById('f-tipo').value=val;
  document.getElementById('type-err').style.display='none';
}

function toggleDay(el){
  const on = !el.classList.contains('bg-g-600');
  if(on){
    el.classList.remove('bg-n-100','border-n-200','text-n-500');
    el.classList.add('bg-g-600','border-g-600','text-white');
  } else {
    el.classList.remove('bg-g-600','border-g-600','text-white');
    el.classList.add('bg-n-100','border-n-200','text-n-500');
  }
}

function toggleMat(el){
  const sw = el.querySelector('.toggle-sw');
  const isOn = sw.classList.contains('on');
  if(isOn){
    sw.classList.remove('on');
    sw.classList.add('off');
    el.classList.remove('active');
    el.classList.remove('border-g-300','bg-g-50');
  } else {
    sw.classList.remove('off');
    sw.classList.add('on');
    el.classList.add('active');
    el.classList.add('border-g-300','bg-g-50');
  }
  document.getElementById('mat-err').style.display='none';
}

let coletaCount = 0;
function addColeta(){
  coletaCount++;
  const list = document.getElementById('coleta-list');
  const div = document.createElement('div');
  div.className = 'bg-white border-[1.5px] border-n-150 rounded-2xl p-4';
  div.innerHTML = `
    <div class="flex items-center gap-2.5 mb-3">
      <div class="w-7 h-7 rounded-full bg-g-600 text-white font-display font-bold text-xs flex items-center justify-center flex-shrink-0">${coletaCount}</div>
      <p class="font-display font-bold text-sm text-n-700 flex-1">Ponto de coleta</p>
      <button onclick="removeColeta(this)" class="w-7 h-7 rounded-xl bg-n-100 hover:bg-red-50 hover:text-red-400 flex items-center justify-center text-n-400 transition-all border border-n-150">
        <svg width="10" height="10" fill="none" viewBox="0 0 10 10"><path d="M1.5 1.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
    </div>
    <div class="mb-3">
      <label class="block text-[11px] font-semibold text-n-500 uppercase tracking-widest mb-1">Nome / localização</label>
      <input type="text" placeholder="Ex: Área de coleta — Térreo" class="w-full bg-n-100 border-[1.5px] border-n-150 rounded-xl px-3.5 py-3 text-sm text-n-700 outline-none focus:border-g-400 focus:bg-g-50 transition-all"/>
    </div>
    <div class="grid grid-cols-2 gap-2.5">
      <div>
        <label class="block text-[11px] font-semibold text-n-500 uppercase tracking-widest mb-1">Capacidade (L)</label>
        <input type="number" placeholder="500" class="w-full bg-n-100 border-[1.5px] border-n-150 rounded-xl px-3.5 py-3 text-sm text-n-700 outline-none focus:border-g-400 transition-all"/>
      </div>
      <div>
        <label class="block text-[11px] font-semibold text-n-500 uppercase tracking-widest mb-1">Acesso</label>
        <select class="w-full bg-n-100 border-[1.5px] border-n-150 rounded-xl px-3.5 py-3 text-sm text-n-700 outline-none focus:border-g-400 transition-all">
          <option>Livre</option><option>Restrito</option><option>Portaria</option>
        </select>
      </div>
    </div>`;
  list.appendChild(div);
  renumber();
}
function removeColeta(btn){
  btn.closest('.bg-white').remove();
  coletaCount = document.querySelectorAll('#coleta-list > div').length;
  renumber();
}
function renumber(){
  document.querySelectorAll('#coleta-list > div').forEach((c,i)=>{
    const badge = c.querySelector('.w-7');
    if(badge) badge.textContent = i+1;
  });
  coletaCount = document.querySelectorAll('#coleta-list > div').length;
}

function maskCnpj(el){
  let v = el.value.replace(/\D/g,'').slice(0,14);
  if(v.length>12) v=v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2}).*/,'$1.$2.$3/$4-$5');
  else if(v.length>8) v=v.replace(/^(\d{2})(\d{3})(\d{3})(\d{0,4}).*/,'$1.$2.$3/$4');
  else if(v.length>5) v=v.replace(/^(\d{2})(\d{3})(\d{0,3}).*/,'$1.$2.$3');
  else if(v.length>2) v=v.replace(/^(\d{2})(\d{0,3}).*/,'$1.$2');
  el.value=v;
}
function maskCpf(el){
  let v = el.value.replace(/\D/g,'').slice(0,11);
  if(v.length>9) v=v.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/,'$1.$2.$3-$4');
  else if(v.length>6) v=v.replace(/^(\d{3})(\d{3})(\d{0,3}).*/,'$1.$2.$3');
  else if(v.length>3) v=v.replace(/^(\d{3})(\d{0,3}).*/,'$1.$2');
  el.value=v;
}
function maskCep(el){
  let v = el.value.replace(/\D/g,'').slice(0,8);
  if(v.length>5) v=v.replace(/^(\d{5})(\d{0,3}).*/,'$1-$2');
  el.value=v;
}
function maskTel(el){
  let v = el.value.replace(/\D/g,'').slice(0,11);
  if(v.length>10) v=v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/,'($1) $2-$3');
  else if(v.length>6) v=v.replace(/^(\d{2})(\d{4})(\d{0,5}).*/,'($1) $2-$3');
  else if(v.length>2) v=v.replace(/^(\d{2})(\d*).*/,'($1) $2');
  el.value=v;
}

function setErr(fgId, show){
  const fg = document.getElementById(fgId);
  if(!fg) return;
  if(show) fg.classList.add('has-err');
  else fg.classList.remove('has-err');
}
function v(id){ return document.getElementById(id)?.value?.trim()||''; }

function validateStep1(){
  let ok = true;
  if(!v('f-tipo')){ document.getElementById('type-err').style.display='block'; ok=false; }
  ['fg-nome','fg-torres','fg-unidades'].forEach(id=>{
    const fid = id.replace('fg-','f-');
    const empty = !v(fid);
    setErr(id, empty);
    if(empty) ok = false;
  });
  if(v('f-cnpj') && v('f-cnpj').replace(/\D/g,'').length!==14){
    setErr('fg-cnpj', true); ok=false;
  } else setErr('fg-cnpj', false);
  if(ok) goTo('step2');
}

function validateStep2(){
  let ok = true;
  if(v('f-cep').replace(/\D/g,'').length!==8){
    setErr('fg-cep', true); ok=false;
  } else setErr('fg-cep', false);
  ['fg-logradouro','fg-numero','fg-bairro','fg-cidade'].forEach(id=>{
    const empty = !v(id.replace('fg-','f-'));
    setErr(id, empty);
    if(empty) ok = false;
  });
  if(!v('f-uf')){ setErr('fg-uf',true); ok=false; } else setErr('fg-uf',false);
  if(ok) goTo('step3');
}

function validateStep3(){
  let ok = true;
  const selMat = document.querySelectorAll('#mat-list .toggle-sw.on');
  if(selMat.length===0){
    document.getElementById('mat-err').style.display='block';
    ok = false;
  }
  if(ok){
    buildReview();
    goTo('step4');
  }
}

async function validateStep4(){
  let ok = true;
  ['fg-resp-nome','fg-resp-email','fg-tel','fg-cargo','fg-cpf'].forEach(id=>{
    const fid = id.replace('fg-','f-');
    const empty = !v(fid);
    setErr(id, empty);
    if(empty) ok = false;
  });
  if(v('f-resp-email') && !/\S+@\S+\.\S+/.test(v('f-resp-email'))){
    setErr('fg-resp-email', true); ok=false;
  }
  if(v('f-cpf').replace(/\D/g,'').length!==11){ setErr('fg-cpf', true); ok=false; }
  if(v('f-tel').replace(/\D/g,'').length<10){ setErr('fg-tel', true); ok=false; }
  if(v('f-senha').length<8){ setErr('fg-senha', true); ok=false; }
  if(v('f-senha')!==v('f-senha2')){ setErr('fg-senha2', true); ok=false; }
  else setErr('fg-senha2', false);

  if(ok) await buildSuccess();
}

function buildReview(){
  document.getElementById('rv-nome').textContent = v('f-nome') || '—';
  document.getElementById('rv-tipo').textContent = v('f-tipo') || '—';
  const t = v('f-torres'), u = v('f-unidades');
  document.getElementById('rv-torres').textContent = (t && u) ? `${t} torre(s) · ${u} unidades` : '—';
  const log = v('f-logradouro'), num = v('f-numero');
  document.getElementById('rv-logradouro').textContent = log ? `${log}, ${num}` : '—';
  document.getElementById('rv-bairro').textContent = v('f-bairro') || '—';
  const cid = v('f-cidade'), uf = v('f-uf');
  document.getElementById('rv-cidade').textContent = cid ? `${cid} / ${uf}` : '—';
  const days = [...document.querySelectorAll('#days-grid .bg-g-600')].map(d=>d.getAttribute('data-day') || d.textContent.trim()).join(', ');
  document.getElementById('rv-dias').textContent = days || '—';
  const hi = document.getElementById('f-hora-ini').value, hf = document.getElementById('f-hora-fim').value;
  document.getElementById('rv-horario').textContent = `${hi} – ${hf}`;
  const matEl = document.getElementById('rv-materiais');
  matEl.innerHTML = '';
  document.querySelectorAll('#mat-list .toggle-sw.on').forEach(sw=>{
    const row = sw.closest('.mat-row');
    const name = row.querySelectorAll('span')[1].textContent;
    const chip = document.createElement('span');
    chip.className = 'text-[10px] font-semibold bg-g-50 border border-g-100 text-g-800 rounded-lg px-2 py-0.5';
    chip.textContent = name;
    matEl.appendChild(chip);
  });
}

const API = 'http://localhost:3000';

async function buildSuccess(){
  const nome = v('f-nome');
  const code = nome.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,3) + '-' + new Date().getFullYear();

  const pontos = [...document.querySelectorAll('#coleta-list > div')].map((c,i)=>{
    const inputs = c.querySelectorAll('input,select');
    return {
      id: 'pc_'+(i+1).toString().padStart(3,'0'),
      nome: inputs[0]?.value || '',
      capacidade_litros: parseInt(inputs[1]?.value) || null,
      tipo_acesso: inputs[2]?.value || 'Livre',
      ativo: true
    };
  });

  const dias = [...document.querySelectorAll('#days-grid .bg-g-600')].map(d=>d.getAttribute('data-day') || d.textContent.trim());
  const materiais = [...document.querySelectorAll('#mat-list .mat-row')].map(row=>{
    const spans = row.querySelectorAll('span');
    const ativo = row.querySelector('.toggle-sw').classList.contains('on');
    const ptsText = spans[2]?.textContent || '0';
    const pts = parseInt(ptsText) || 0;
    return { nome: spans[1]?.textContent || '', pts_por_kg: pts, ativo };
  });

  const condominio = {
    id: 'condo_'+Date.now(),
    codigo_unico: code,
    nome,
    tipo: v('f-tipo'),
    cnpj: v('f-cnpj') || null,
    num_torres: parseInt(v('f-torres')) || 1,
    total_unidades: parseInt(v('f-unidades')) || 0,
    qr_code_url: `https://recygo.app/qr/${code}`,
    endereco: {
      cep: v('f-cep'),
      logradouro: v('f-logradouro'),
      numero: v('f-numero'),
      complemento: v('f-complemento') || null,
      bairro: v('f-bairro'),
      cidade: v('f-cidade'),
      uf: v('f-uf')
    },
    responsavel: {
      nome: v('f-resp-nome'),
      cpf: v('f-cpf'),
      email: v('f-resp-email'),
      telefone: v('f-tel'),
      cargo: v('f-cargo')
    },
    pontos_coleta: pontos,
    coleta_config: {
      dias_semana: dias,
      horario_inicio: document.getElementById('f-hora-ini').value,
      horario_fim: document.getElementById('f-hora-fim').value
    },
    materiais_aceitos: materiais,
    criado_em: new Date().toISOString()
  };

  try{
    // 1. Salva o condomínio no servidor
    const resCondo = await fetch(`${API}/condominios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(condominio)
    });
    if(!resCondo.ok) throw new Error('Erro ao salvar condomínio.');
    const condoSalvo = await resCondo.json();

    // 2. Cria automaticamente o usuário síndico em db.json
    const sindico = {
      nome:           v('f-resp-nome'),
      email:          v('f-resp-email'),
      senha:          v('f-senha'),
      telefone:       v('f-tel'),
      apartamento:    null,
      condominioId:   condoSalvo.id,
      condominioNome: condoSalvo.nome,
      role:           'sindico',
      ativo:          true,
      criadoEm:       new Date().toISOString()
    };
    const resUser = await fetch(`${API}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sindico)
    });
    if(!resUser.ok) throw new Error('Erro ao criar usuário síndico.');

    console.log('✅ Condomínio e síndico criados com sucesso.');
  }catch(e){
    console.error('Erro:', e);
    alert('Não foi possível salvar. Verifique se o servidor está rodando (npm run dev).');
    return;
  }

  document.getElementById('success-nome').textContent = nome || 'condomínio';
  document.getElementById('success-code').textContent = code;
  document.getElementById('s-nome').textContent = nome || '—';
  document.getElementById('s-unidades').textContent = `${condominio.total_unidades} unidades`;
  document.getElementById('s-pontos').textContent = pontos.length ? `${pontos.length} ponto(s)` : 'Nenhum (a adicionar)';
  document.getElementById('s-dias').textContent = dias.length ? dias.join(' · ') : 'A definir';
  document.getElementById('s-resp').textContent = v('f-resp-nome') || '—';

  goTo('success');

  let secs = 7;
  const numEl = document.getElementById('countdown-num');
  const arcEl = document.getElementById('countdown-arc');
  const circumference = 81.68;
  if(arcEl) arcEl.style.strokeDashoffset = '0';

  const tick = setInterval(()=>{
    secs--;
    if(numEl) numEl.textContent = secs;
    if(arcEl) arcEl.style.strokeDashoffset = String(circumference * (1 - secs/7));
    if(secs <= 0){
      clearInterval(tick);
      resetForms();
      window.location.href='../index.html';
    }
  }, 1000);

  window._countdownTimer = tick;

  const last = condominio;
  const jsonEl = document.getElementById('json-content');
  if(jsonEl) jsonEl.textContent = JSON.stringify(last, null, 2);
}

function skipToHub(){
  if(window._countdownTimer) clearInterval(window._countdownTimer);
  resetForms();
  window.location.href='../index.html';
}

function toggleJson(){
  const el = document.getElementById('json-viewer');
  if(el) el.classList.toggle('hidden');
}

function resetForms(){
  ['f-tipo','f-nome','f-cnpj','f-torres','f-unidades',
   'f-cep','f-logradouro','f-numero','f-complemento','f-bairro','f-cidade','f-uf',
   'f-hora-ini','f-hora-fim',
   'f-resp-nome','f-cpf','f-resp-email','f-tel','f-cargo','f-senha','f-senha2'
  ].forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    if(el.tagName === 'SELECT') el.selectedIndex = 0;
    else if(id === 'f-hora-ini') el.value = '07:00';
    else if(id === 'f-hora-fim') el.value = '09:00';
    else el.value = '';
  });

  document.querySelectorAll('#type-grid .type-card').forEach(c=>{
    c.classList.remove('border-g-400','bg-g-50');
    c.classList.add('border-n-150');
    c.querySelector('.chk').classList.add('hidden');
    c.querySelector('.chk').classList.remove('flex');
  });

  document.querySelectorAll('#days-grid .day-chip').forEach(d=>{
    d.classList.remove('bg-g-600','border-g-600','text-white');
    d.classList.add('bg-n-100','border-n-200','text-n-500');
  });

  const defaultOn = ['Plástico','Papel / Papelão','Metal / Lata'];
  document.querySelectorAll('#mat-list .mat-row').forEach(row=>{
    const name = row.querySelectorAll('span')[1].textContent.trim();
    const sw = row.querySelector('.toggle-sw');
    const shouldOn = defaultOn.includes(name);
    sw.classList.toggle('on', shouldOn);
    sw.classList.toggle('off', !shouldOn);
    if(shouldOn) row.classList.add('active');
    else row.classList.remove('active');
  });

  document.getElementById('coleta-list').innerHTML = '';
  coletaCount = 0;

  document.querySelectorAll('.field-group').forEach(fg=>fg.classList.remove('has-err'));
  document.querySelectorAll('.field-err').forEach(e=>e.style.display='none');
  const te = document.getElementById('type-err');
  const me = document.getElementById('mat-err');
  if(te) te.style.display='none';
  if(me) me.style.display='none';
}
