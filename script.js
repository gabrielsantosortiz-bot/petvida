/* ==============================
   script.js — PetVida Petshop
   ============================== */


/* ─── NAVEGAÇÃO ─── */

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const navH = document.querySelector('nav').offsetHeight;
  const top = el.getBoundingClientRect().top + window.pageYOffset - navH - 8;
  window.scrollTo({ top, behavior: 'smooth' });

  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const map = {
    servicos: 'nav-servicos',
    produtos:  'nav-produtos',
    sobre:     'nav-sobre',
    contato:   'nav-contato'
  };
  if (map[id]) document.getElementById(map[id])?.classList.add('active');
}

/* Destaca link ativo ao rolar */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
      const map = {
        servicos: 'nav-servicos',
        produtos:  'nav-produtos',
        sobre:     'nav-sobre',
        contato:   'nav-contato'
      };
      if (map[e.target.id]) document.getElementById(map[e.target.id])?.classList.add('active');
    }
  });
}, { threshold: 0.3 });

['servicos', 'produtos', 'sobre', 'contato'].forEach(id => {
  const el = document.getElementById(id);
  if (el) observer.observe(el);
});


/* ─── TOAST ─── */

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}


/* ─── AGENDA (armazenada em memória / localStorage) ─── */

let agenda = [];

/* Tenta carregar do localStorage ao abrir a página */
try {
  const saved = localStorage.getItem('petvida-agenda');
  if (saved) agenda = JSON.parse(saved);
} catch (e) {}

function persistAgenda() {
  try {
    localStorage.setItem('petvida-agenda', JSON.stringify(agenda));
  } catch (e) {}
}

function renderAgenda() {
  const list  = document.getElementById('agenda-list');
  const empty = document.getElementById('agenda-empty');
  const count = document.getElementById('agenda-count');

  count.textContent = agenda.length;
  list.querySelectorAll('.agenda-item').forEach(el => el.remove());

  if (agenda.length === 0) {
    empty.style.display = '';
    return;
  }

  empty.style.display = 'none';

  agenda.slice().reverse().forEach((item, idx) => {
    const realIdx = agenda.length - 1 - idx;
    const div = document.createElement('div');
    div.className = 'agenda-item';

    const dataFmt = item.data ? item.data.split('-').reverse().join('/') : '—';

    div.innerHTML = `
      <div class="agenda-item-info">
        <div class="agenda-item-name">${item.nome}</div>
        <div class="agenda-item-pet">🐾 ${item.pet} (${item.tipo})</div>
        <div class="agenda-item-service">✂️ ${item.servico}</div>
      </div>
      <div class="agenda-item-right">
        <div class="agenda-item-datetime">📅 ${dataFmt} às ${item.hora}</div>
        <div class="agenda-item-tel">📞 ${item.tel}</div>
        <button class="del-btn" onclick="deletar(${realIdx})" title="Remover">✕</button>
      </div>`;

    list.appendChild(div);
  });
}

function deletar(idx) {
  agenda.splice(idx, 1);
  persistAgenda();
  renderAgenda();
  showToast('Agendamento removido da agenda.');
}

async function salvarAgendamento() {
  const nome    = document.getElementById('f-nome').value.trim();
  const tel     = document.getElementById('f-tel').value.trim();
  const pet     = document.getElementById('f-pet').value.trim();
  const tipo    = document.getElementById('f-tipo').value;
  const servico = document.getElementById('f-servico').value;
  const data    = document.getElementById('f-data').value;
  const hora    = document.getElementById('f-hora').value;

  if (!nome || !tel || !pet || !data) {
    showToast('⚠️ Preencha nome, telefone, pet e data!');
    return;
  }

  const btn = document.getElementById('submit-btn');
  const txt = document.getElementById('btn-text');
  btn.disabled = true;
  txt.textContent = 'Salvando...';

  await new Promise(r => setTimeout(r, 600));

  agenda.push({ id: Date.now(), nome, tel, pet, tipo, servico, data, hora });
  persistAgenda();
  renderAgenda();

  document.getElementById('f-nome').value = '';
  document.getElementById('f-tel').value  = '';
  document.getElementById('f-pet').value  = '';
  document.getElementById('f-data').value = '';

  btn.disabled = false;
  txt.textContent = 'Confirmar & Salvar na Agenda';
  showToast('✅ Agendamento salvo na agenda!');
}

/* Renderiza ao carregar */
renderAgenda();
