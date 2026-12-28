const features = [
  ['Clientes', 'Organize os dados dos clientes e mantenha os cadastros acessíveis à equipe.', '<circle cx="40" cy="27" r="11"/><path d="M19 61v-5c0-11 9-18 21-18s21 7 21 18v5z"/>'],
  ['Veículos', 'Cadastre os veículos atendidos e organize suas informações na oficina.', '<path d="M14 46l5-14 8-10h26l8 10 5 14v12H14zM19 35h42M23 46h9m16 0h9M20 58v5m40-5v5"/>'],
  ['Ordens de serviço', 'Acompanhe as ordens de serviço e a organização dos atendimentos.', '<rect x="21" y="17" width="38" height="48" rx="4"/><path d="M30 29h20M30 39h20M30 49h14M30 58h10"/>'],
  ['Orçamentos', 'Prepare e organize os orçamentos dos serviços da oficina.', '<path d="M21 15h30l9 10v40H21zM50 15v12h10M29 36h22M29 45h22M29 54h14"/>'],
  ['Checklists', 'Use listas de verificação para organizar as conferências do atendimento.', '<rect x="19" y="17" width="43" height="47" rx="4"/><path d="M26 30l4 4 7-8m5 5h13M26 45l4 4 7-8m5 5h13M27 57h25"/>'],
  ['Estoque', 'Mantenha os itens do estoque organizados para a rotina da oficina.', '<path d="M16 28l24-13 24 13v26L40 66 16 54zM16 28l24 13 24-13M40 41v25M28 21l24 13"/>'],
  ['Financeiro', 'Centralize a organização financeira da oficina em sua área de gestão.', '<rect x="15" y="22" width="50" height="37" rx="5"/><path d="M15 32h50M24 48h12M24 53h8"/><circle cx="53" cy="45" r="5"/>'],
  ['Funcionários', 'Organize os cadastros de funcionários da oficina.', '<circle cx="33" cy="27" r="9"/><path d="M15 59v-5c0-10 7-16 18-16s18 6 18 16v5zM49 19c8 0 12 5 12 11s-4 10-10 11M54 43c8 2 12 7 12 16"/>'],
  ['Agenda', 'Organize os compromissos e atendimentos na agenda da oficina.', '<rect x="16" y="22" width="48" height="42" rx="4"/><path d="M16 34h48M27 15v14m26-14v14M26 43h7m8 0h7m-22 10h7m8 0h7"/>'],
  ['Relatórios', 'Consulte relatórios para acompanhar as informações da operação.', '<path d="M16 63h49M22 58V41h9v17m5 0V30h9v28m5 0V18h9v40"/>']
];
const faq = [
  ['O que é o AUREVON Auto?', 'É uma plataforma de gestão desenvolvida exclusivamente para oficinas mecânicas, com áreas para organizar a operação e o financeiro.'],
  ['Para quem foi desenvolvido?', 'Para oficinas mecânicas que desejam centralizar seus cadastros e processos de gestão.'],
  ['Como funciona a implantação?', 'A AUREVON conhece a operação, realiza o cadastro, configura o ambiente e os documentos e entrega o acesso com acompanhamento.'],
  ['Como funciona a personalização?', 'Cada oficina recebe um ambiente individual com nome, logotipo, cores, dados empresariais, documentos e configurações iniciais.'],
  ['Como são gerados os documentos?', 'Os documentos são personalizados com os dados e a identidade da oficina durante a configuração do ambiente. Os detalhes podem ser apresentados na demonstração.'],
  ['Como funciona a mensalidade?', 'As condições de mensalidade e implantação estão em avaliação. Solicite uma demonstração para conversar sobre a proposta comercial.'],
  ['Como solicitar uma demonstração?', 'Preencha o formulário de contato nesta página. A solicitação será registrada para a conversa comercial.']
];
const $ = (selector) => document.querySelector(selector);
let config = {};
let selected = 0;
function artwork(index) {
  return '<div class="feature-art" aria-hidden="true"><svg viewBox="0 0 400 150" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    '<g opacity=".38" stroke-width="1"><path d="M12 75h108l20-20h23m225 20H280l-20 20h-23M24 42h74l20 19h23M376 108h-74l-20-19h-23M42 111h71l21-20h24M358 38h-71l-21 20h-24"/>' +
    '<circle cx="12" cy="75" r="3"/><circle cx="388" cy="75" r="3"/><circle cx="24" cy="42" r="3"/><circle cx="376" cy="108" r="3"/><path d="M150 14h-9v15m109-15h9v15M150 136h-9v-15m109 15h9v-15"/></g>' +
    '<circle cx="200" cy="75" r="59" stroke-width="1" opacity=".5" stroke-dasharray="3 5"/><circle cx="200" cy="75" r="48" stroke-width="1" opacity=".35"/>' +
    '<g transform="translate(160 35)" stroke-width="2">' + features[index][2] + '</g></svg></div>';
}
function selectFeature(index, focus = false) {
  selected = index;
  const tabs = [...document.querySelectorAll('.feature-tab')];
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  const panel = $('#feature-panel');
  panel.setAttribute('aria-labelledby', 'feature-tab-' + index);
  panel.replaceChildren();
  const image = config.featureImages && config.featureImages[index];
  if (image) {
    const img = document.createElement('img');
    img.className = 'feature-image'; img.src = image; img.alt = 'Captura do sistema — ' + features[index][0];
    img.addEventListener('error', () => { img.remove(); panel.insertAdjacentHTML('afterbegin', artwork(index)); }, {once: true});
    panel.append(img);
  } else {
    panel.insertAdjacentHTML('beforeend', artwork(index));
  }
  const copy = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = features[index][0];
  const description = document.createElement('p'); description.textContent = features[index][1];
  copy.append(title, description); panel.append(copy);
  if (focus) tabs[index].focus();
}
features.forEach(([name], index) => {
  const tab = document.createElement('button');
  tab.type = 'button'; tab.className = 'feature-tab'; tab.id = 'feature-tab-' + index;
  tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'feature-panel');
  const number = document.createElement('span'); number.textContent = String(index + 1).padStart(2, '0');
  tab.append(number, document.createTextNode(name));
  tab.addEventListener('click', () => selectFeature(index));
  tab.addEventListener('keydown', (event) => {
    const directions = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};
    let next;
    if (event.key in directions) next = (selected + directions[event.key] + features.length) % features.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = features.length - 1;
    else return;
    event.preventDefault(); selectFeature(next, true);
  });
  $('#feature-tabs').append(tab);
});
selectFeature(0);
faq.forEach(([question, answer]) => {
  const detail = document.createElement('details');
  const summary = document.createElement('summary'); summary.textContent = question;
  const p = document.createElement('p'); p.textContent = answer;
  detail.append(summary, p); $('#faq-list').append(detail);
});
const menu = $('.menu-toggle');
let menuTimer;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  const nav = $('#main-nav');
  if (!nav.classList.contains('menu-open')) return;
  nav.classList.add('menu-closing');
  clearTimeout(menuTimer);
  menuTimer = setTimeout(() => nav.classList.remove('menu-open', 'menu-closing'), 170);
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  if (!open) { closeMenu(); return; }
  clearTimeout(menuTimer);
  menu.setAttribute('aria-expanded', 'true'); $('#main-nav').classList.remove('menu-closing'); $('#main-nav').classList.add('menu-open');
});
$('#main-nav').addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);
const legal = {
  privacy: ['Política de privacidade', 'Os dados enviados pelo formulário são utilizados para receber e responder à solicitação comercial. Os campos incluem dados de contato e informações da oficina.', 'Para solicitar acesso, correção ou exclusão dos dados, utilize o canal comercial disponibilizado nesta página. A AUREVON deverá informar o responsável e os prazos de retenção antes da publicação.'],
  terms: ['Termos de uso', 'Este site apresenta informações sobre o AUREVON Auto. As condições comerciais e os benefícios apresentados como previstos dependem de confirmação pela AUREVON.', 'A contratação e o uso da plataforma dependem das condições acordadas com a AUREVON.']
};
const dialog = $('#legal-dialog');
document.querySelectorAll('[data-legal]').forEach((button) => button.addEventListener('click', () => {
  const content = legal[button.dataset.legal];
  $('#legal-title').textContent = content[0]; $('#legal-content').replaceChildren();
  content.slice(1).forEach((line) => { const p = document.createElement('p'); p.textContent = line; $('#legal-content').append(p); });
  dialog.showModal();
}));
function closeDialog() {
  if (!dialog.open || dialog.classList.contains('closing')) return;
  dialog.classList.add('closing');
  setTimeout(() => { dialog.close(); dialog.classList.remove('closing'); }, 180);
}
$('.dialog-close').addEventListener('click', closeDialog);
dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
$('#year').textContent = new Date().getFullYear();
const form = $('#lead-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const status = $('#form-status');
  const submit = form.querySelector('[type="submit"]');
  const data = Object.fromEntries(new FormData(form));
  data.consentimento = Boolean(data.consentimento);
  submit.disabled = true; status.className = ''; status.textContent = 'Enviando solicitação…';
  try {
    const response = await fetch('/api/leads', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Não foi possível enviar. Tente novamente.');
    form.reset(); status.className = 'success'; status.textContent = 'Solicitação registrada com sucesso.';
  } catch (error) {
    status.className = 'error'; status.textContent = error.message === 'Failed to fetch' ? 'Não foi possível conectar. Tente novamente.' : error.message;
  } finally { submit.disabled = false; }
});
fetch('/api/config').then((response) => response.json()).then((data) => {
  config = data;
  if (data.heroImage) {
    const img = document.createElement('img'); img.src = data.heroImage; img.alt = 'Captura real do AUREVON Auto';
    img.width = 900; img.height = 600;
    img.addEventListener('load', () => {
      $('#hero-visual').replaceChildren(img);
      $('.art-bottom span:first-child').textContent = 'CAPTURA DO SISTEMA';
    }, {once: true});
  }
  if (data.brandImage) {
    document.querySelectorAll('.wordmark').forEach((mark) => {
      const img = document.createElement('img'); img.src = data.brandImage; img.alt = 'AUREVON Auto'; img.className = 'brand-image';
      img.addEventListener('load', () => mark.replaceChildren(img), {once: true});
    });
  }
  if (data.featureImages) selectFeature(selected);
  if (data.pricingApproved && data.monthlyPrice && data.implementationPrice) {
    $('#plan-status').textContent = 'CONDIÇÕES COMERCIAIS';
    const prices = $('#plan-prices');
    ['Mensalidade: ' + data.monthlyPrice, 'Implantação: ' + data.implementationPrice].forEach((text) => {
      const line = document.createElement('p'); line.textContent = text; prices.append(line);
    });
    $('.commercial-grid > div:first-child p').textContent = 'Conheça as condições de mensalidade e implantação e solicite uma demonstração.';
  }
  const links = $('#commercial-links');
  if (data.email) {
    const a = document.createElement('a'); a.className = 'button secondary'; a.href = 'mailto:' + data.email; a.textContent = 'E-mail comercial'; links.append(a);
    const footer = a.cloneNode(true); footer.className = ''; footer.textContent = data.email; $('#footer-contact').append(footer);
  }
  if (data.whatsapp) {
    const a = document.createElement('a'); a.className = 'button secondary'; a.href = 'https://wa.me/' + data.whatsapp;
    a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Falar com a AUREVON'; links.append(a);
    const footer = a.cloneNode(true); footer.className = ''; footer.textContent = 'WhatsApp'; $('#footer-contact').append(footer);
  }
}).catch(() => {});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, {threshold: 0.08});
  document.querySelectorAll('main > .section').forEach((section) => {
    section.classList.add('reveal-ready'); observer.observe(section);
  });
}
