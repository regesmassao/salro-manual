/* Salro Manual — Brasileiro no Japão · redistribuição celular 2026-12-20
   PWA de leitura do Manual do Brasileiro no Japão.
   Conteúdo: content/book.json (versionado, separado do código).
   Dados do usuário: aparelho + ponte Salro (Apps Script/Drive), padrão da casa. */
'use strict';

const APP_VERSION = '1.4.0'; // completa a v1.3.0 com a Etapa 1; publicada 23/12/2026 com aprovação do Reges
const UNLOCK_HASH = 'db42c08'; // hash simples do código pessoal (piloto consciente — spec §4.2)
const LS_USER = 'sm-user';
const LS_CONN = 'sm-conn';
const LS_DIRTY = 'sm-dirty';
const LS_TERMS = 'sm-terms-ack'; // aviso de Termos visto neste aparelho (local, não sincroniza)
const LS_LAST_SYNC = 'sm-last-sync'; // hora da última sincronização confirmada (selo)

const MOMENTS = [
  { id: 'brasil',  name: 'Ainda no Brasil — planejando',        chapters: [1, 10, 11] },
  { id: 'cheguei', name: 'Cheguei — primeiros 14 dias',         chapters: [2, 3, 9] },
  { id: 'emprego', name: 'Primeiro emprego e primeiro salário', chapters: [4, 5, 6] },
  { id: 'vida',    name: 'A vida andando',                      chapters: [7, 8, 6] },
  { id: 'familia', name: 'Família e longo prazo',               chapters: [10, 11] }
];
const FREE_CHECKLIST = 'embarcar';
/* Storyboard do passo difícil (estudo 9 sites, 60fps — 2026-12-20): quadros
   FIXOS tela/toque/resultado, para reler parado no ATM. Conteúdo só do que o
   Capítulo 5 já diz (Wise + Yucho + ATM do konbini Family Mart). Nenhum nome
   de botão da tela do ATM foi inventado: os rótulos do ATM ainda não foram
   conferidos visualmente, e o quadro diz isso (confirmação pendente). */
const STORYBOARDS = {
  'cap5-s7': {
    title: 'Storyboard: mandar dinheiro para o Brasil pelo Wise',
    intro: 'Quatro quadros fixos. Leia um quadro de cada vez: o que aparece na tela, onde você toca e o que acontece. O texto completo continua logo abaixo.',
    frames: [
      { tela: 'O aplicativo do Wise aberto no celular.',
        toque: 'Toque em “adicionar”.',
        resultado: 'Você escolhe quanto quer depositar.' },
      { tela: 'O ATM (caixa eletrônico) do konbini Family Mart, com a sua conta do Yucho (o banco do correio).',
        toque: 'Faça o depósito do valor que você escolheu no quadro 1.',
        resultado: 'O depósito é feito e o dinheiro cai no Wise.' },
      { tela: 'O aplicativo do Wise, antes de enviar.',
        toque: 'Confira o nome: o nome da conta que envia (Wise) tem que ser o mesmo da conta que recebe (banco lá no Brasil).',
        resultado: 'Nomes iguais, pode seguir. Nome diferente é o detalhe que não pode errar.' },
      { tela: 'O aplicativo do Wise, depois que o dinheiro já caiu.',
        toque: 'Envie para o banco lá no Brasil.',
        resultado: 'A taxa é pequena e já vem informada no ato da transferência. No relato deste Manual, cai em segundos.' }
    ],
    pending: '⚠️ Confirmação pendente: os nomes dos botões na tela do ATM ainda não foram conferidos visualmente. Por isso nenhum nome de botão do ATM está escrito aqui — na hora, leia a tela do ATM com calma e confirme o valor antes de concluir o depósito.'
  }
};
function storyboardHtml(secId) {
  const sb = STORYBOARDS[secId];
  if (!sb) return '';
  return '<div class="storyboard" aria-label="' + esc(sb.title) + '">' +
    '<p class="sb-title">' + esc(sb.title) + '</p>' +
    '<p class="sb-intro">' + esc(sb.intro) + '</p>' +
    sb.frames.map((f, i) =>
      '<div class="sb-frame"><span class="sb-n" aria-hidden="true">' + (i + 1) + '</span>' +
      '<dl class="sb-rows">' +
      '<div class="sb-row"><dt>Tela</dt><dd>' + esc(f.tela) + '</dd></div>' +
      '<div class="sb-row sb-touch"><dt>Toque</dt><dd>' + esc(f.toque) + '</dd></div>' +
      '<div class="sb-row"><dt>Resultado</dt><dd>' + esc(f.resultado) + '</dd></div>' +
      '</dl></div>').join('') +
    (sb.pending ? '<p class="sb-pending">' + esc(sb.pending) + '</p>' : '') +
    '</div>';
}
/* Etiqueta por momento (estudo 9 sites, Inspora): uma etiqueta só, no topo da
   leitura, dizendo em que momento da vida aquele capítulo entra. Reusa os
   MOMENTS que já existem; capítulo 12 é referência de sempre. */
function momentTagForChapter(n) {
  if (n === 12) return 'Sempre à mão — referência';
  const m = MOMENTS.find((x) => x.chapters.indexOf(n) >= 0);
  return m ? m.name : '';
}
function renderFooters() {
  $all('.footer-version').forEach((el) => { el.textContent = footerText(); });
}
/* Janelinhas do Início (redistribuição 2026-12-20): entrada por momento da vida,
   reusando só capítulos que já existem — nenhum conteúdo novo. Tocar abre só os
   capítulos daquela janelinha; o sumário completo continua na aba Capítulos. */
const HOME_WINDOWS = [
  { id: 'cheguei-agora',    icon: '🛬', name: 'Cheguei agora',    chapters: [2, 7, 9] },
  { id: 'primeiro-emprego', icon: '💼', name: 'Primeiro emprego', chapters: [4, 6] },
  { id: 'moradia',          icon: '🏠', name: 'Moradia',          chapters: [3, 8] },
  { id: 'dinheiro',         icon: '💴', name: 'Dinheiro',         chapters: [5, 11] },
  { id: 'documentos',       icon: '🪪', name: 'Documentos',       chapters: [1, 2, 12] }
];

const ABOUT_HTML = [
  '<p>Este manual foi escrito por um brasileiro que veio trabalhar no Japão, foi embora e voltou — somando praticamente <strong>5 anos de vida aqui</strong> entre a primeira e a segunda estadia.</p>',
  '<p>Nada aqui é teoria copiada da internet. Cada capítulo nasceu de uma experiência real: o dinheiro que acabou antes do primeiro salário, o imposto que chegou um ano depois, o holerite lido linha a linha até fazer sentido. O que ele aprendeu errando e acertando virou este livro — para você não precisar pagar o mesmo preço para aprender.</p>',
  '<p><strong>O compromisso deste manual:</strong> contar a experiência como ela foi, com valores e situações reais da época em que aconteceram, e dizer o óbvio — nenhum termo japonês fica sem explicação.</p>',
  '<p><strong>O que este manual não é:</strong> ele não substitui advogado, contador, a prefeitura ou qualquer órgão oficial. Procedimentos e regras mudam com o tempo; antes de decidir algo importante, confirme sempre na fonte oficial. A experiência mostra o caminho — a regra vigente quem diz é a fonte.</p>'
].join('');

const TERMS_HTML = [
  '<p>Estes são os termos de uso do <strong>Salro Manual — Brasileiro no Japão</strong>. Eles explicam, em linguagem simples, o que este app é, o que ele não é e como funciona o seu acesso. Leia com calma: é curto.</p>',
  '<h3>O que é o Salro Manual</h3>',
  '<p>O Salro Manual — Brasileiro no Japão é um guia digital em formato de aplicativo. Ele reúne a experiência real de um brasileiro que mora e trabalha no Japão: o que ele viveu e o que aprendeu errando e acertando, organizado para você consultar na hora em que precisar. É um conteúdo informativo e educativo — um relato de experiência, feito para ajudar quem está planejando a mudança ou já chegou ao Japão.</p>',
  '<h3>O que ele não é</h3>',
  '<p>Este manual <strong>não</strong> é consultoria jurídica, de imigração, contábil ou trabalhista. Ele não substitui advogado, contador, despachante, a prefeitura, a imigração ou qualquer outro órgão oficial. Cada situação tem detalhes próprios, e só um profissional ou o órgão responsável pode analisar o seu caso concreto. Use o manual para entender o caminho — e confirme qualquer decisão importante na fonte oficial ou com um profissional.</p>',
  '<h3>Valores, prazos e procedimentos mudam</h3>',
  '<p>Os valores, prazos, taxas e procedimentos citados no livro são os da época em que foram vividos pelo autor. Leis mudam, valores são reajustados e procedimentos são atualizados com o tempo. Antes de pagar, assinar ou decidir qualquer coisa com base no livro, confirme a informação atual no site ou no balcão do órgão oficial responsável.</p>',
  '<h3>Seu acesso</h3>',
  '<p>O acesso ao conteúdo completo é <strong>pessoal e intransferível</strong>: ele é liberado pelo código pessoal que você recebe na compra, feita nas plataformas oficiais (Kiwify ou Hotmart). Não compartilhe o seu código — ele é a sua chave de acesso. As atualizações de conteúdo do livro estão incluídas: quando o livro for atualizado, a nova versão aparece no app, sem custo extra.</p>',
  '<h3>Reembolso</h3>',
  '<p>Se você se arrepender da compra, você tem <strong>7 (sete) dias corridos</strong>, contados da data da compra, para pedir o reembolso — é o prazo que o Código de Defesa do Consumidor garante para compras feitas pela internet. O pedido é feito na própria plataforma onde você comprou (Kiwify ou Hotmart), pelo canal de atendimento dela, e o valor é devolvido pela plataforma.</p>',
  '<h3>Conteúdo protegido</h3>',
  '<p>Todo o conteúdo deste app — textos, checklists, glossário e a organização do material — é protegido por direitos autorais. Você pode ler e usar para a sua própria jornada, quantas vezes quiser. Não é permitido copiar, reproduzir, revender ou redistribuir o conteúdo, no todo ou em parte, por qualquer meio.</p>',
  '<h3>Fale com a gente</h3>',
  '<p>Dúvida, problema ou sugestão: fale pelo canal de atendimento da plataforma onde você comprou, ou pelo Instagram <strong>@regesmassao</strong>.</p>',
  '<p>Ao usar este app, você concorda com estes termos.</p>',
  '<p><em>Última atualização: 4 de dezembro de 2026.</em></p>'
].join('');

/* ================= Estado ================= */
let book = null;          // conteúdo (book.json)
let problemas = [];       // índice problema -> destino (content/problemas.json, offline)
let user = loadUser();    // dados do usuário
let conn = loadConn();    // {url, key} da ponte — só no aparelho, nunca no código
let currentView = 'home';
let currentChapter = null;   // objeto do capítulo aberto no leitor
let currentChecklist = null; // id da checklist aberta
let viewStack = [];
const syncState = { busy: false, failed: false, remoteAt: null, lastPullAt: 0,
  lastSyncAt: Number((function(){ try { return localStorage.getItem(LS_LAST_SYNC); } catch(e){ return 0; } })() || 0), timer: null };

function defaultUser() {
  return { v: 1, moment: null, fontSize: 'normal', unlocked: false, onboarded: false,
           read: {}, checks: {}, favs: {}, lastRead: null, etapaPath: null, updatedAt: 0 };
}
function loadUser() {
  try {
    const raw = localStorage.getItem(LS_USER);
    if (raw) { const u = Object.assign(defaultUser(), JSON.parse(raw)); return u; }
  } catch (e) {}
  return defaultUser();
}
function saveUser(touch) {
  if (touch !== false) user.updatedAt = Date.now();
  try { localStorage.setItem(LS_USER, JSON.stringify(user)); } catch (e) {}
}
function loadConn() {
  try {
    const raw = localStorage.getItem(LS_CONN);
    if (raw) { const c = JSON.parse(raw); if (c && c.url) return { url: c.url, key: c.key || '' }; }
  } catch (e) {}
  return { url: '', key: '' };
}
function saveConn() { try { localStorage.setItem(LS_CONN, JSON.stringify(conn)); } catch (e) {} }
function connReady() { return !!(conn.url && conn.key); }

/* ================= Utilidades ================= */
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function stripHtml(html) { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent || ''; }
function fmtDate(iso) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  if (p.length !== 3) return iso;
  const meses = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  return Number(p[2]) + ' de ' + (meses[Number(p[1]) - 1] || '') + ' de ' + p[0];
}
function codeHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; } return h.toString(16); }
let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}
function chapterByN(n) { return book ? book.chapters.find((c) => c.n === n) || null : null; }
function chapterById(id) { return book ? book.chapters.find((c) => c.id === id) || null : null; }
function isChapterFree(ch) { return !!ch && (ch.free || user.unlocked); }
function isTermFree(term) { return user.unlocked || !!term.cap1; }
function isChecklistFree(cl) { return user.unlocked || cl.id === FREE_CHECKLIST || cl.id.indexOf('etapa1-') === 0; } // Etapa 1 (básico da lei) é a primeira coisa do usuário: grátis
function sectionRead(secId) { const e = user.read[secId]; return !!(e && e.on); }
function chapterProgress(ch) {
  if (!ch || !ch.sections.length) return 0;
  const done = ch.sections.filter((s) => sectionRead(s.id)).length;
  return Math.round((done / ch.sections.length) * 100);
}
function totalProgress() {
  if (!book) return 0;
  let tot = 0, done = 0;
  book.chapters.forEach((ch) => { tot += ch.sections.length; done += ch.sections.filter((s) => sectionRead(s.id)).length; });
  return tot ? Math.round((done / tot) * 100) : 0;
}
function footerText() {
  return 'Salro Manual v' + APP_VERSION + (book ? ' · Conteúdo v' + book.contentVersion + ' · Atualizado em ' + fmtDate(book.updatedAt) : '');
}

/* ================= Mudanças + sync ================= */
function changed() {
  saveUser(true);
  try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {}
  schedulePush();
  updateConnStatus();
}
function isDirty() { try { return localStorage.getItem(LS_DIRTY) === '1'; } catch (e) { return false; } }
/* Aviso de Termos de Uso: aparece na tela inicial só até a pessoa tocar em
   "Entendi" neste aparelho. "Ler os Termos" NÃO marca como visto. */
function termsAcked() { try { return localStorage.getItem(LS_TERMS) === '1'; } catch (e) { return true; } }
function ackTerms() { try { localStorage.setItem(LS_TERMS, '1'); } catch (e) {} updateTermsNotice(); }
function updateTermsNotice() { const el = $('#terms-notice'); if (el) el.hidden = termsAcked(); }
function schedulePush() {
  if (!connReady()) return;
  if (syncState.timer) clearTimeout(syncState.timer);
  syncState.timer = setTimeout(() => { syncPush(); }, 4000);
}
function mergeUserData(a, b) {
  if (!b) return a;
  const out = Object.assign(defaultUser(), a);
  ['read', 'checks', 'favs'].forEach((k) => {
    const m = {};
    const keys = {};
    Object.keys(a[k] || {}).forEach((x) => { keys[x] = 1; });
    Object.keys(b[k] || {}).forEach((x) => { keys[x] = 1; });
    Object.keys(keys).forEach((x) => {
      const ea = (a[k] || {})[x], eb = (b[k] || {})[x];
      if (ea && eb) m[x] = (eb.ts || 0) > (ea.ts || 0) ? eb : ea;
      else m[x] = ea || eb;
    });
    out[k] = m;
  });
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  if (bNewer) { if (b.moment) out.moment = b.moment; if (b.fontSize) out.fontSize = b.fontSize; }
  /* Destrave é LOCAL por aparelho (decisão pendente do Reges, 2026-12-13):
     nunca viaja — o que vier da nuvem é ignorado, vale só o deste aparelho. */
  out.unlocked = !!a.unlocked;
  out.onboarded = !!(a.onboarded || b.onboarded);
  const la = a.lastRead, lb = b.lastRead;
  out.lastRead = (lb && (!la || (lb.ts || 0) > (la.ts || 0))) ? lb : la;
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}
async function bridgeRead() {
  const url = conn.url + (conn.url.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(conn.key) + '&action=read';
  const res = await fetch(url);
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('ponte');
  return data; // {ok, exists, updatedAt, data}
}
/* Envelope que viaja pra nuvem: cópia SEM o destrave (local por aparelho). */
function cloudPayload() {
  const p = JSON.parse(JSON.stringify(user));
  delete p.unlocked;
  return p;
}
async function bridgeWrite(payload) {
  const url = conn.url + (conn.url.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(conn.key) + '&action=write';
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(payload) });
  let data = null;
  try { data = await res.json(); } catch (e) { /* confirmação vem da releitura */ }
  if (data && data.ok !== true) throw new Error('ponte');
  return data || { ok: true };
}
function markSynced() {
  syncState.lastSyncAt = Date.now();
  syncState.failed = false;
  try { localStorage.setItem(LS_LAST_SYNC, String(syncState.lastSyncAt)); } catch (e) {}
}
async function syncPush() {
  if (!connReady()) return;
  if (syncState.busy) { schedulePush(); return; } // tenta de novo ao liberar
  syncState.busy = true;
  updateConnStatus();
  let again = false;
  try {
    const remote = await bridgeRead(); // releitura antes de enviar (nunca sobrescreve nuvem maior)
    if (remote.exists && remote.data && remote.updatedAt !== syncState.remoteAt) {
      user = mergeUserData(user, remote.data);
      saveUser(false);
    }
    const sentAt = user.updatedAt || 0;
    await bridgeWrite(cloudPayload());
    const confirm = await bridgeRead(); // confirma pela leitura fresca (regra da casa)
    if (confirm.exists) {
      syncState.remoteAt = confirm.updatedAt;
      user = mergeUserData(user, confirm.data);
      saveUser(false);
    }
    markSynced();
    if ((user.updatedAt || 0) === sentAt) {
      try { localStorage.removeItem(LS_DIRTY); } catch (e) {}
    } else {
      again = true; // mudou durante o envio: continua pendente e reenvia
    }
    applyUserToUI();
  } catch (e) {
    syncState.failed = true;
    /* fica marcado como pendente; tenta de novo em 30s e na próxima abertura/volta */
    if (syncState.timer) clearTimeout(syncState.timer);
    syncState.timer = setTimeout(() => { if (isDirty()) syncPush(); }, 30000);
  }
  syncState.busy = false;
  updateConnStatus();
  if (again) schedulePush();
}
async function syncPull(force) {
  if (!connReady() || syncState.busy) return;
  const now = Date.now();
  if (!force && now - syncState.lastPullAt < 60000) return;
  syncState.lastPullAt = now;
  syncState.busy = true;
  updateConnStatus();
  let seedCloud = false;
  try {
    const remote = await bridgeRead();
    if (remote.exists && remote.data) {
      syncState.remoteAt = remote.updatedAt;
      user = mergeUserData(user, remote.data);
      saveUser(false);
      markSynced();
      applyUserToUI();
    } else if (!remote.exists) {
      seedCloud = true; // nuvem vazia (1ª ativação): sobe o que este aparelho já tem
    }
  } catch (e) { syncState.failed = true; syncState.lastPullAt = 0; }
  syncState.busy = false;
  updateConnStatus();
  if (seedCloud) { try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {} syncPush(); }
}
function updateConnStatus() {
  const el = $('#conn-status');
  const pill = $('#sync-pill');
  const hhmm = syncState.lastSyncAt
    ? String(new Date(syncState.lastSyncAt).getHours()).padStart(2, '0') + ':' + String(new Date(syncState.lastSyncAt).getMinutes()).padStart(2, '0')
    : '';
  let pillText, pillClass, msg, msgClass;
  if (!connReady()) {
    pillText = '☁️ nuvem não ligada'; pillClass = 'sync-pill off';
    msg = 'Nuvem não configurada.'; msgClass = 'msg';
  } else if (syncState.busy) {
    pillText = '☁️ sincronizando…'; pillClass = 'sync-pill busy';
    msg = 'Sincronizando…'; msgClass = 'msg';
  } else if (isDirty()) {
    pillText = syncState.failed ? '⚠️ pendente — tento de novo' : '☁️ pendente — enviando já já';
    pillClass = 'sync-pill warn';
    msg = syncState.failed ? 'Alterações aguardando envio (sem conexão com a ponte — tento de novo sozinho).' : 'Alterações aguardando envio.';
    msgClass = 'msg';
  } else if (hhmm) {
    pillText = '☁️ sincronizado · ' + hhmm; pillClass = 'sync-pill ok';
    msg = 'Sincronizado às ' + hhmm + '.'; msgClass = 'msg ok';
  } else {
    pillText = '☁️ nuvem ligada'; pillClass = 'sync-pill ok';
    msg = 'Nuvem configurada.'; msgClass = 'msg';
  }
  if (pill) { pill.textContent = pillText; pill.className = pillClass; }
  if (el) { el.textContent = msg; el.className = msgClass; }
}

/* ================= Navegação ================= */
const TAB_VIEWS = ['home', 'chapters', 'checklists', 'glossary', 'more'];
function showView(name, push) {
  if (push !== false && currentView !== name) viewStack.push(currentView);
  currentView = name;
  $all('.view').forEach((v) => { v.hidden = v.getAttribute('data-view') !== name; });
  $all('#tabbar button').forEach((b) => {
    const t = b.getAttribute('data-tab');
    b.classList.toggle('active', t === name || (t === 'more' && ['search', 'favorites', 'folha', 'about', 'terms', 'settings'].indexOf(name) >= 0) || (t === 'chapters' && name === 'reader') || (t === 'checklists' && name === 'checklist'));
  });
  window.scrollTo(0, 0);
  if (name === 'home') renderHome();
  if (name === 'chapters') renderChapters();
  if (name === 'checklists') renderChecklists();
  if (name === 'glossary') renderGlossary();
  if (name === 'search') renderSearch();
  if (name === 'favorites') renderFavorites();
  if (name === 'settings') renderSettings();
}
function goBack() {
  const prev = viewStack.pop();
  showView(prev || 'home', false);
}

/* ================= Componentes ================= */
function chapterRowHtml(ch) {
  const free = isChapterFree(ch);
  const pct = chapterProgress(ch);
  const right = !free ? '<span class="ch-lock" aria-label="Conteúdo completo">🔒</span>'
    : (pct === 100 ? '<span class="ch-done" aria-label="Capítulo lido">✓</span>' : '');
  const meta = !free ? 'Conteúdo completo' : (pct > 0 ? pct + '% lido' : 'Não iniciado');
  return '<button type="button" class="chapter-row" data-open-chapter="' + ch.n + '">' +
    '<span class="ch-n">' + ch.n + '</span>' +
    '<span class="ch-main"><span class="ch-title">' + esc(ch.title) + '</span>' +
    '<span class="ch-meta">' + meta + '</span></span>' + right + '</button>';
}
function wireChapterRows(root) {
  $all('[data-open-chapter]', root).forEach((b) => {
    b.addEventListener('click', () => {
      const ch = chapterByN(Number(b.getAttribute('data-open-chapter')));
      if (!ch) return;
      if (!isChapterFree(ch)) { toast('Este capítulo faz parte do conteúdo completo.'); showView('settings'); return; }
      openChapter(ch.n);
    });
  });
}

/* ================= Início ================= */
let heroCounted = false;
function animateHeroProgress(pct) {
  const el = $('#home-progress-text');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroCounted || reduced || pct === 0) { el.textContent = pct + '% lido'; heroCounted = true; return; }
  heroCounted = true;
  const start = performance.now();
  const dur = 350; // regra da casa: 100-350ms, uma vez, termina exato
  function step(now) {
    const k = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(pct * k) + '% lido';
    if (k < 1) requestAnimationFrame(step);
    else el.textContent = pct + '% lido';
  }
  requestAnimationFrame(step);
}
function renderHome() {
  const m = MOMENTS.find((x) => x.id === user.moment);
  $('#home-moment-name').textContent = m ? m.name : 'Escolha seu momento para começar';
  const pct = totalProgress();
  $('#home-progress-fill').style.transform = 'scaleX(' + (pct / 100) + ')';
  $('#home-progress-track').setAttribute('aria-valuenow', String(pct));
  animateHeroProgress(pct);
  const cont = $('#home-continue-card');
  if (user.lastRead && chapterById(user.lastRead.ch)) {
    const ch = chapterById(user.lastRead.ch);
    $('#home-continue-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
    cont.hidden = false;
  } else { cont.hidden = true; }
  $all('[data-etapa-path]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-etapa-path') === user.etapaPath));
  renderHomeWindows();
  renderHomeProblems();
  renderFooters();
  updateTermsNotice();
}

let openWindowId = null;
function renderHomeWindows() {
  const grid = $('#home-windows');
  const panel = $('#home-window-panel');
  if (!grid || !panel) return;
  grid.innerHTML = HOME_WINDOWS.map((w, i) =>
    '<button type="button" class="window-tile' + (i === HOME_WINDOWS.length - 1 ? ' wide' : '') + '"' +
    ' data-home-window="' + w.id + '" aria-expanded="' + (openWindowId === w.id ? 'true' : 'false') + '">' +
    '<span class="w-ico" aria-hidden="true">' + w.icon + '</span>' +
    '<span class="w-name">' + esc(w.name) + '</span>' +
    '<span class="w-meta">Capítulos ' + w.chapters.join(' · ') + '</span></button>'
  ).join('');
  $all('[data-home-window]', grid).forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-home-window');
    openWindowId = openWindowId === id ? null : id; // tocar de novo fecha
    renderHomeWindows();
    if (openWindowId) panel.scrollIntoView({ block: 'nearest' });
  }));
  const w = HOME_WINDOWS.find((x) => x.id === openWindowId);
  if (!w) { panel.hidden = true; panel.innerHTML = ''; return; }
  panel.hidden = false;
  panel.innerHTML = '<h3>' + w.icon + ' ' + esc(w.name) + '</h3>' +
    w.chapters.map((n) => { const ch = chapterByN(n); return ch ? chapterRowHtml(ch) : ''; }).join('');
  wireChapterRows(panel);
}

/* ================= Capítulos (momentos + sumário) ================= */
function renderChapters() {
  const ml = $('#moments-list');
  let html = MOMENTS.map((m) => {
    const rows = m.chapters.map((n) => { const ch = chapterByN(n); return ch ? chapterRowHtml(ch) : ''; }).join('');
    return '<div class="moment-block"><h3>' + esc(m.name) + '</h3>' + rows + '</div>';
  }).join('');
  html += '<div class="moment-block"><h3>Sempre à mão — referência</h3>' +
    chapterRowHtml(chapterByN(12)) +
    '<button type="button" class="chapter-row" data-goto-folha="1"><span class="ch-n seal-soft">✈️</span><span class="ch-main"><span class="ch-title">A folha do avião</span><span class="ch-meta">' + (user.unlocked ? 'A última página do livro' : 'Conteúdo completo') + '</span></span>' + (user.unlocked ? '' : '<span class="ch-lock">🔒</span>') + '</button></div>';
  ml.innerHTML = html;
  wireChapterRows(ml);
  const folhaBtn = $('[data-goto-folha]', ml);
  if (folhaBtn) folhaBtn.addEventListener('click', () => openFolha());
  const bl = $('#book-list');
  bl.innerHTML = book.chapters.map((ch) => chapterRowHtml(ch)).join('');
  wireChapterRows(bl);
}

/* ================= Leitura ================= */
function openChapter(n, opts) {
  opts = opts || {};
  const ch = chapterByN(n);
  if (!ch) return;
  if (!isChapterFree(ch)) { toast('Este capítulo faz parte do conteúdo completo.'); showView('settings'); return; }
  currentChapter = ch;
  showView('reader');
  $('#reader-back').textContent = opts.fromSearch ? '‹ Voltar à busca' : '‹ Voltar';
  $('#reader-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
  const tag = $('#reader-moment-tag');
  if (tag) { const t = momentTagForChapter(ch.n); tag.textContent = t; tag.hidden = !t; }
  const body = $('#reader-body');
  body.innerHTML = ch.sections.map((sec, i) => {
    const favOn = user.favs['sec:' + sec.id] && user.favs['sec:' + sec.id].on;
    const read = sectionRead(sec.id);
    const title = sec.heading || 'Abertura do capítulo';
    return '<article class="reader-section' + (read ? ' done' : '') + '" id="sec-' + sec.id + '" data-section="' + sec.id + '">' +
      '<div class="step-head-row">' +
      '<label class="step-head">' +
      '<span class="step-n" aria-hidden="true">' + (read ? '✓' : (i + 1)) + '</span>' +
      '<input type="checkbox" class="step-check" data-step-check="' + sec.id + '"' + (read ? ' checked' : '') +
      ' aria-label="Marcar o passo ' + (i + 1) + ' como lido: ' + esc(title) + '">' +
      '<span class="step-head-text"><span class="step-kicker">Passo ' + (i + 1) + ' de ' + ch.sections.length + (read ? ' · lido ✓' : '') + '</span>' +
      '<h3>' + esc(title) + '</h3></span></label>' +
      '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-sec="' + sec.id + '" aria-label="Favoritar esta parte">⭐</button></div>' +
      storyboardHtml(sec.id) +
      '<div class="reader-body">' + sec.html + '</div>' +
      '</article>';
  }).join('');
  const extra = $('#reader-extra');
  if (ch.n === 12) {
    extra.innerHTML = '<div class="reader-extra-btns">' +
      '<button type="button" class="btn" data-goto="glossary">📚 Abrir o glossário</button>' +
      '<button type="button" class="btn" data-goto="checklists">✅ Abrir os checklists</button>' +
      '<button type="button" class="btn" id="reader-folha-btn">✈️ Ler a folha do avião</button></div>';
    wireGoto(extra);
    $('#reader-folha-btn').addEventListener('click', openFolha);
  } else { extra.innerHTML = ''; }
  updateReaderProgress();
  $all('[data-fav-sec]', body).forEach((b) => b.addEventListener('click', () => toggleFav('sec:' + b.getAttribute('data-fav-sec'), b)));
  $all('[data-step-check]', body).forEach((input) => input.addEventListener('change', () => {
    setStepRead(input.getAttribute('data-step-check'), input.checked, input.closest('.reader-section'));
  }));
  user.lastRead = { ch: ch.id, sec: ch.sections[0] ? ch.sections[0].id : null, ts: Date.now() };
  changed();
  if (opts.secId) {
    const target = document.getElementById('sec-' + opts.secId);
    if (target) {
      target.scrollIntoView();
      target.classList.add('flash');
      if (opts.query) highlightIn(target, opts.query);
      if (opts.secId !== (ch.sections[0] || {}).id) {
        user.lastRead = { ch: ch.id, sec: opts.secId, ts: Date.now() };
        changed();
      }
    }
  }
}
function updateReaderProgress() {
  if (!currentChapter) return;
  const pct = chapterProgress(currentChapter);
  const done = currentChapter.sections.filter((s) => sectionRead(s.id)).length;
  $('#reader-progress-fill').style.transform = 'scaleX(' + (pct / 100) + ')';
  const track = $('#reader-progress-track');
  if (track) track.setAttribute('aria-valuenow', String(pct));
  $('#reader-progress-text').textContent =
    done + ' de ' + currentChapter.sections.length + ' passos lidos · ' + pct + '% deste capítulo';
  const next = $('#reader-next');
  if (!next) return;
  if (done < currentChapter.sections.length) next.textContent = 'Próximo passo ↓';
  else if (chapterByN(currentChapter.n + 1)) next.textContent = 'Próximo capítulo →';
  else next.textContent = 'Voltar ao Início';
}
/* Check no passo → progresso avança na hora e % visível (recompensa sem casino:
   sem streak, sem confete, sem notificação). Estado fica no aparelho (user.read,
   mesmo padrão de storage/sync que já existia). */
function setStepRead(secId, on, article) {
  const wasComplete = currentChapter && chapterProgress(currentChapter) === 100;
  user.read[secId] = { on: !!on, ts: Date.now() };
  if (article) {
    article.classList.toggle('done', !!on);
    const seal = $('.step-n', article);
    if (seal && currentChapter) {
      const j = currentChapter.sections.findIndex((s) => s.id === secId);
      seal.textContent = on ? '✓' : String(j + 1);
    }
    if (on) {
      article.classList.remove('just-confirmed');
      void article.offsetWidth; // reinicia a animação curta do ✓
      article.classList.add('just-confirmed');
      setTimeout(() => article.classList.remove('just-confirmed'), 260);
    }
    const kicker = $('.step-kicker', article);
    if (kicker && currentChapter) {
      const i = currentChapter.sections.findIndex((s) => s.id === secId);
      kicker.textContent = 'Passo ' + (i + 1) + ' de ' + currentChapter.sections.length + (on ? ' · lido ✓' : '');
    }
  }
  changed();
  updateReaderProgress();
  if (!wasComplete && currentChapter && chapterProgress(currentChapter) === 100) {
    toast('Capítulo completo ✓');
  }
}
function readerNext() {
  if (!currentChapter) return;
  const pending = currentChapter.sections.find((s) => !sectionRead(s.id));
  if (pending) {
    const target = document.getElementById('sec-' + pending.id);
    if (!target) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 1600);
    return;
  }
  const nextCh = chapterByN(currentChapter.n + 1);
  if (!nextCh) { showView('home'); return; }
  if (!isChapterFree(nextCh)) {
    toast('O próximo capítulo faz parte do conteúdo completo.');
    showView('settings');
    return;
  }
  openChapter(nextCh.n);
}
function toggleFav(id, btn) {
  const cur = user.favs[id];
  const now = !(cur && cur.on);
  user.favs[id] = { on: now, ts: Date.now() };
  if (btn) btn.classList.toggle('on', now);
  changed();
  toast(now ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
}
function highlightIn(root, query) {
  const q = norm(query);
  if (!q) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) { if (norm(node.nodeValue).indexOf(q) >= 0) nodes.push(node); }
  nodes.slice(0, 12).forEach((n) => {
    const text = n.nodeValue;
    const idx = norm(text).indexOf(q);
    if (idx < 0) return;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createTextNode(before));
    const mark = document.createElement('mark');
    mark.textContent = match;
    frag.appendChild(mark);
    frag.appendChild(document.createTextNode(after));
    n.parentNode.replaceChild(frag, n);
  });
}

/* ================= Checklists ================= */
function renderChecklists() {
  const wrap = $('#checklists-list');
  wrap.innerHTML = book.checklists.map((cl) => {
    const free = isChecklistFree(cl);
    const done = cl.items.filter((it) => user.checks[it.id] && user.checks[it.id].v).length;
    const right = !free ? '<span class="ch-lock">🔒</span>' : (done === cl.items.length ? '<span class="ch-done">✓</span>' : '');
    const meta = !free ? 'Conteúdo completo' : done + ' de ' + cl.items.length + ' feitos · ' + esc(cl.ref);
    return '<button type="button" class="chapter-row" data-open-checklist="' + cl.id + '"><span class="ch-n seal-soft">✅</span>' +
      '<span class="ch-main"><span class="ch-title">' + esc(cl.title) + '</span><span class="ch-meta">' + meta + '</span></span>' + right + '</button>';
  }).join('');
  $all('[data-open-checklist]', wrap).forEach((b) => b.addEventListener('click', () => {
    const cl = book.checklists.find((x) => x.id === b.getAttribute('data-open-checklist'));
    if (!cl) return;
    if (!isChecklistFree(cl)) { toast('Esta checklist faz parte do conteúdo completo.'); showView('settings'); return; }
    openChecklist(cl.id);
  }));
}
function openChecklist(id) {
  const cl = book.checklists.find((x) => x.id === id);
  if (!cl) return;
  currentChecklist = cl;
  showView('checklist');
  $('#checklist-title').textContent = cl.title;
  const intro = $('#checklist-intro');
  if (intro) {
    intro.innerHTML = (cl.intro ? '<p class="etapa1-intro">' + esc(cl.intro) + '</p>' : '') +
      (cl.warning ? '<p class="etapa1-warning">⚠️ ' + esc(cl.warning) + '</p>' : '') +
      (cl.sourceUrl ? '<p class="etapa1-source"><a href="' + esc(cl.sourceUrl) + '" target="_blank" rel="noopener">' + esc(cl.sourceLabel || 'Fonte oficial') + ' ↗</a></p>' : '');
  }
  const wrap = $('#checklist-items');
  wrap.innerHTML = cl.items.map((it) => {
    const on = !!(user.checks[it.id] && user.checks[it.id].v);
    return '<label class="check-item' + (on ? ' done' : '') + '">' +
      '<input type="checkbox" data-check-item="' + it.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="check-text">' + esc(it.text) + '</span></label>';
  }).join('');
  $all('[data-check-item]', wrap).forEach((input) => {
    input.addEventListener('change', () => {
      user.checks[input.getAttribute('data-check-item')] = { v: input.checked, ts: Date.now() };
      input.closest('.check-item').classList.toggle('done', input.checked);
      changed();
      updateChecklistProgress();
    });
  });
  updateChecklistProgress();
}
function updateChecklistProgress() {
  if (!currentChecklist) return;
  const done = currentChecklist.items.filter((it) => user.checks[it.id] && user.checks[it.id].v).length;
  const pct = currentChecklist.items.length ? Math.round((done / currentChecklist.items.length) * 100) : 0;
  $('#checklist-progress').textContent = done + ' de ' + currentChecklist.items.length + ' feitos · ' + pct + '%';
}

/* ================= Glossário ================= */
function termShortGloss(term) {
  /* Tradução curta = primeira parte da explicação que já existe (sem inventar texto). */
  const d = String(term.desc || '');
  const cut = d.split(/[:.]/)[0].trim();
  return cut.length > 72 ? cut.slice(0, 72).trim() + '…' : cut;
}
function termCardHtml(term) {
  const free = isTermFree(term);
  const favOn = user.favs['term:' + term.name] && user.favs['term:' + term.name].on;
  const short = free ? termShortGloss(term) : 'conteúdo completo';
  return '<div class="term-card' + (free ? '' : ' term-locked') + '" data-term="' + esc(term.name) + '">' +
    '<div class="term-row-wrap">' +
    '<button type="button" class="term-main" data-term-toggle aria-expanded="false" aria-label="Ver a explicação de ' + esc(term.name) + '">' +
    '<span class="term-line">' +
    (term.reading ? '<span class="term-jp">' + esc(term.reading) + '</span> ' : '') +
    '<span class="term-romaji">' + esc(term.name) + '</span>' +
    '<span class="term-short"> — ' + esc(short) + '</span></span>' +
    '<span class="term-chevron" aria-hidden="true">›</span></button>' +
    (free ? '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-term="' + esc(term.name) + '" aria-label="Favoritar este termo">⭐</button>' : '<span class="ch-lock">🔒</span>') +
    '</div>' +
    '<p class="term-desc" hidden>' + (free ? esc(term.desc) : 'Parte do conteúdo completo.') + '</p></div>';
}
function wireTermToggles(root) {
  $all('[data-term-toggle]', root).forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.term-card');
    const desc = card ? $('.term-desc', card) : null;
    if (!desc) return;
    desc.hidden = !desc.hidden;
    b.setAttribute('aria-expanded', desc.hidden ? 'false' : 'true');
  }));
}
function renderGlossary() {
  const q = norm(($('#glossary-input') || {}).value || '');
  const fam = book.glossary.filter((t) => t.family === 'seguros');
  const famWrap = $('#glossary-family');
  if (!q) {
    famWrap.innerHTML = '<div class="term-card family-card"><p class="card-label">A família dos seguros</p>' +
      '<p class="term-desc">Tudo termina em <strong>hoken</strong> (seguro) — o começo da palavra diz seguro de quê. É a maior confusão de quem chega; aqui ela fica resolvida de uma vez.</p></div>' +
      fam.map(termCardHtml).join('');
  } else { famWrap.innerHTML = ''; }
  const terms = book.glossary.filter((t) => {
    if (!q) return t.family !== 'seguros';
    return norm(t.name).indexOf(q) >= 0 || norm(t.reading).indexOf(q) >= 0 || norm(t.desc).indexOf(q) >= 0;
  });
  const list = $('#glossary-list');
  if (!terms.length) {
    list.innerHTML = '<p class="empty-note">Nenhum termo encontrado. Tente outra grafia — ou busque a palavra em português.</p>';
  } else if (q) {
    list.innerHTML = terms.map(termCardHtml).join('');
  } else {
    /* Lista curta agrupada por letra (romaji), para achar sem rolar tudo. */
    const sorted = terms.slice().sort((a, b) => norm(a.name).localeCompare(norm(b.name)));
    let html = '', letter = '';
    sorted.forEach((t) => {
      const l = norm(t.name).charAt(0).toUpperCase();
      if (l !== letter) { letter = l; html += '<h3 class="glossary-letter">' + esc(letter) + '</h3>'; }
      html += termCardHtml(t);
    });
    list.innerHTML = html;
  }
  wireTermToggles(document);
  $all('[data-fav-term]').forEach((b) => b.addEventListener('click', () => toggleFav('term:' + b.getAttribute('data-fav-term'), b)));
}

/* ================= Busca ================= */
let searchIndex = null;
function buildSearchIndex() {
  searchIndex = [];
  book.chapters.forEach((ch) => {
    if (!isChapterFree(ch)) return;
    ch.sections.forEach((sec) => {
      searchIndex.push({ kind: 'sec', ch: ch, sec: sec, text: stripHtml(sec.html) });
    });
  });
  book.glossary.forEach((t) => {
    if (isTermFree(t)) searchIndex.push({ kind: 'term', term: t, text: t.name + ' ' + t.reading + ' ' + t.desc });
  });
}
const SEARCH_STOP = ['de','da','do','das','dos','que','eu','meu','minha','uma','um','o','a','os','as','na','no','nas','nos','em','para','pra','com','como','e','ou','se','ao','aos','por','pelo','pela','nao','sei','quero','preciso'];
function searchTokens(q) {
  return norm(q).split(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/).filter((w) => w.length > 1 && SEARCH_STOP.indexOf(w) < 0);
}
function scoreProblema(p, qRaw, tokens) {
  const q = norm(qRaw).trim();
  const prob = norm(p.problema);
  const sins = (p.sinonimos || []).map(norm);
  let score = 0;
  if (q.length >= 3 && prob.indexOf(q) >= 0) score += 100;
  sins.forEach((s) => {
    if (s === q) score += 90;
    else if (q.length >= 3 && s.indexOf(q) >= 0) score += 70;
    else if (s.length >= 3 && q.indexOf(s) >= 0) score += 60;
  });
  let matched = 0;
  tokens.forEach((w) => {
    let hit = false;
    if (prob.indexOf(w) >= 0) { score += 12; hit = true; }
    if (sins.some((s) => s.indexOf(w) >= 0)) { score += 10; hit = true; }
    if (norm(p.resumo).indexOf(w) >= 0) { score += 2; hit = true; }
    if (hit) matched++;
  });
  if (tokens.length > 1 && matched === tokens.length) score += 25;
  return score;
}
function problemaDestinoLabel(p) {
  const ch = chapterByN(p.destino.capitulo);
  if (!ch) return '';
  const sec = ch.sections.find((s) => s.id === p.destino.secao);
  return 'Capítulo ' + ch.n + ' — ' + ch.title + (sec && sec.heading ? ' · ' + sec.heading : '');
}
function problemaRowHtml(p, i) {
  const ch = chapterByN(p.destino.capitulo);
  const locked = ch && !isChapterFree(ch) && !p.destino.view;
  return '<button type="button" class="result-row problem" data-problema="' + esc(p.id) + '">' +
    '<span class="r-title">' + esc(p.problema) + (locked ? ' 🔒' : '') + '</span>' +
    '<span class="r-text">' + esc(p.resumo) + '</span>' +
    '<span class="r-where">Vai para: ' + esc(problemaDestinoLabel(p)) + (locked ? ' · conteúdo completo' : '') + '</span></button>';
}
function openProblema(p) {
  if (!p) return;
  const d = p.destino;
  if (d.view) { showView(d.view); return; }
  const ch = chapterByN(d.capitulo);
  if (!ch) return;
  if (!isChapterFree(ch)) {
    toast('Este problema é resolvido no Capítulo ' + ch.n + ', do conteúdo completo.');
    showView('settings');
    return;
  }
  openChapter(ch.n, { secId: d.secao, fromSearch: currentView === 'search' });
}
function wireProblemas(root) {
  $all('[data-problema]', root).forEach((b) => b.addEventListener('click', () => {
    openProblema(problemas.find((p) => p.id === b.getAttribute('data-problema')));
  }));
}
function renderHomeProblems() {
  const wrap = $('#home-problems');
  if (!wrap) return;
  const mine = problemas.filter((p) => p.momento === user.moment);
  const list = (mine.length >= 4 ? mine : problemas.filter((p) => ['cheguei', 'emprego', 'vida'].indexOf(p.momento) >= 0)).slice(0, 6);
  wrap.innerHTML = '<div class="problem-grid">' + list.map((p) => {
    const ch = chapterByN(p.destino.capitulo);
    const locked = ch && !isChapterFree(ch) && !p.destino.view;
    return '<button type="button" class="problem-card" data-problema="' + esc(p.id) + '">' + esc(p.problema) +
      '<span class="p-where">Capítulo ' + p.destino.capitulo + (locked ? ' 🔒' : '') + '</span></button>';
  }).join('') + '</div>';
  wireProblemas(wrap);
}
function renderAllProblems(wrap) {
  const order = MOMENTS.map((m) => m.id);
  let html = '<p class="empty-note">Toque num problema para ir direto à parte do livro que resolve. Ou escreva o seu, com as suas palavras, no campo acima.</p>';
  order.forEach((mid) => {
    const m = MOMENTS.find((x) => x.id === mid);
    const list = problemas.filter((p) => p.momento === mid);
    if (!list.length) return;
    html += '<h3 class="search-group-h">' + esc(m.name) + '</h3>' + list.map(problemaRowHtml).join('');
  });
  wrap.innerHTML = html;
  wireProblemas(wrap);
}
function renderSearch() {
  const input = $('#search-input');
  const qRaw = (input.value || '').trim();
  const q = norm(qRaw);
  const note = $('#search-note');
  note.textContent = user.unlocked ? '' : 'Na amostra grátis, o Capítulo 1 abre inteiro. Problema de capítulo do conteúdo completo aparece com o mapa do que ele resolve 🔒 — sem esconder que existe.';
  const wrap = $('#search-results');
  if (!q) { renderAllProblems(wrap); return; }
  if (q.length < 2) { wrap.innerHTML = '<p class="empty-note">Digite pelo menos 2 letras.</p>'; return; }
  const tokens = searchTokens(qRaw);
  let html = '';
  // 0) "capítulo 5" acha o capítulo 5 (Jakob's Law)
  const capMatch = q.match(/^(?:capitulo|cap\.?)\s*(\d{1,2})$/);
  const capCh = capMatch ? chapterByN(Number(capMatch[1])) : null;
  if (capCh) {
    html += '<button type="button" class="result-row problem" data-open-chapter="' + capCh.n + '">' +
      '<span class="r-title">Capítulo ' + capCh.n + ' — ' + esc(capCh.title) + (isChapterFree(capCh) ? '' : ' 🔒') + '</span>' +
      '<span class="r-where">Vai para: o capítulo inteiro</span></button>';
  }
  // 1) problema curado
  const scored = problemas
    .map((p) => ({ p: p, score: scoreProblema(p, qRaw, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  html += scored.map((x) => problemaRowHtml(x.p)).join('');
  // 2) glossário e 3) trecho de capítulo (índice existente, só conteúdo liberado)
  if (!searchIndex) buildSearchIndex();
  const termHits = [], textHits = [];
  searchIndex.forEach((e) => {
    const idx = norm(e.text).indexOf(q);
    if (idx < 0) return;
    const start = Math.max(0, idx - 55);
    const snippet = (start > 0 ? '…' : '') + e.text.slice(start, idx + qRaw.length + 75).trim() + '…';
    (e.kind === 'term' ? termHits : textHits).push({ e: e, snippet: snippet });
  });
  const rest = termHits.slice(0, 4).concat(textHits.slice(0, 12));
  html += rest.map((r, i) => {
    const where = r.e.kind === 'term' ? 'Glossário' : 'Capítulo ' + r.e.ch.n + ' — ' + r.e.ch.title + (r.e.sec.heading ? ' · ' + r.e.sec.heading : '');
    return '<button type="button" class="result-row" data-result="' + i + '"><span class="r-where">' + esc(where) + '</span><span class="r-text">' + esc(r.snippet) + '</span></button>';
  }).join('');
  if (!html) {
    const parecidos = problemas.slice(0, 4);
    wrap.innerHTML = '<p class="empty-note">Não achei isso no Manual ainda. Talvez um destes problemas seja o seu:</p>' +
      parecidos.map(problemaRowHtml).join('') +
      '<div class="search-actions"><button type="button" class="btn" data-goto="glossary">📚 Abrir o glossário</button>' +
      '<button type="button" class="btn" data-goto="checklists">✅ Abrir os checklists</button></div>';
    wireProblemas(wrap);
    wireGoto(wrap);
    return;
  }
  wrap.innerHTML = html;
  wireProblemas(wrap);
  wireChapterRows(wrap);
  $all('[data-result]', wrap).forEach((b) => b.addEventListener('click', () => {
    const r = rest[Number(b.getAttribute('data-result'))];
    if (!r) return;
    if (r.e.kind === 'term') {
      showView('glossary');
      $('#glossary-input').value = r.e.term.name;
      renderGlossary();
    } else {
      openChapter(r.e.ch.n, { secId: r.e.sec.id, query: qRaw, fromSearch: true });
    }
  }));
}

/* ================= Favoritos ================= */
function renderFavorites() {
  const wrap = $('#favorites-list');
  const ids = Object.keys(user.favs).filter((id) => user.favs[id] && user.favs[id].on);
  if (!ids.length) { wrap.innerHTML = '<p class="empty-note">Você ainda não marcou favoritos. Ao ler um capítulo, toque na ⭐ no topo de uma parte para guardá-la aqui.</p>'; return; }
  wrap.innerHTML = ids.map((id) => {
    if (id.indexOf('sec:') === 0) {
      const secId = id.slice(4);
      const ch = book.chapters.find((c) => c.sections.some((s) => s.id === secId));
      if (!ch) return '';
      const sec = ch.sections.find((s) => s.id === secId);
      return '<button type="button" class="result-row" data-fav-open-sec="' + ch.n + ':' + secId + '"><span class="r-where">Capítulo ' + ch.n + ' — ' + esc(ch.title) + '</span><span class="r-text">' + esc(sec.heading || 'Abertura do capítulo') + '</span></button>';
    }
    if (id.indexOf('term:') === 0) {
      const name = id.slice(5);
      return '<button type="button" class="result-row" data-fav-open-term="' + esc(name) + '"><span class="r-where">Glossário</span><span class="r-text">' + esc(name) + '</span></button>';
    }
    return '';
  }).join('');
  $all('[data-fav-open-sec]', wrap).forEach((b) => b.addEventListener('click', () => {
    const parts = b.getAttribute('data-fav-open-sec').split(':');
    openChapter(Number(parts[0]), { secId: parts[1] });
  }));
  $all('[data-fav-open-term]', wrap).forEach((b) => b.addEventListener('click', () => {
    showView('glossary');
    $('#glossary-input').value = b.getAttribute('data-fav-open-term');
    renderGlossary();
  }));
}

/* ================= Folha do avião ================= */
function openFolha() {
  if (!user.unlocked) { toast('A folha do avião é a última página do livro — faz parte do conteúdo completo.'); showView('settings'); return; }
  showView('folha');
  $('#folha-body').innerHTML = '<div class="folha-inner"><div class="tree-mark" aria-hidden="true"></div>' +
    '<p class="folha-intro">' + esc(book.folha.intro) + '</p>' +
    book.folha.lines.map((l) => '<p class="folha-line">' + esc(l) + '</p>').join('') + '</div>';
}

/* ================= Ajustes ================= */
function renderSettings() {
  const wrap = $('#settings-moments');
  wrap.innerHTML = MOMENTS.map((m) =>
    '<button type="button" class="radio-item' + (user.moment === m.id ? ' sel' : '') + '" data-moment="' + m.id + '"><span class="radio-dot" aria-hidden="true"></span><span>' + esc(m.name) + '</span></button>'
  ).join('');
  $all('[data-moment]', wrap).forEach((b) => b.addEventListener('click', () => {
    user.moment = b.getAttribute('data-moment');
    changed();
    renderSettings();
    toast('Momento atualizado.');
  }));
  $all('.seg button').forEach((b) => {
    b.classList.toggle('sel', user.fontSize === b.getAttribute('data-font'));
  });
  $('#unlock-locked').hidden = !!user.unlocked;
  $('#unlock-open').hidden = !user.unlocked;
  $('#conn-url').value = conn.url || '';
  $('#conn-key').value = conn.key || '';
  $('#settings-versions').textContent = footerText();
  updateConnStatus();
}
function applyUserToUI() {
  document.body.classList.toggle('font-small', user.fontSize === 'small');
  document.body.classList.toggle('font-large', user.fontSize === 'large');
  searchIndex = null;
  if (currentView === 'home') renderHome();
  else if (currentView === 'chapters') renderChapters();
  else if (currentView === 'checklists') renderChecklists();
  else if (currentView === 'glossary') renderGlossary();
  else if (currentView === 'favorites') renderFavorites();
  else if (currentView === 'settings') renderSettings();
}
function wireGoto(root) {
  $all('[data-goto]', root).forEach((b) => b.addEventListener('click', () => {
    const v = b.getAttribute('data-goto');
    if (v === 'folha') { openFolha(); return; }
    showView(v);
  }));
}

/* ================= Onboarding ================= */
function showOnboarding() {
  const ob = $('#onboarding');
  ob.hidden = false;
  $('#ob-about').innerHTML = ABOUT_HTML;
  const wrap = $('#ob-moments');
  wrap.innerHTML = MOMENTS.map((m) =>
    '<button type="button" class="radio-item" data-ob-moment="' + m.id + '"><span class="radio-dot" aria-hidden="true"></span><span>' + esc(m.name) + '</span></button>'
  ).join('');
  $all('[data-ob-moment]', wrap).forEach((b) => b.addEventListener('click', () => {
    user.moment = b.getAttribute('data-ob-moment');
    changed();
    obGoStep(2);
  }));
}
function obGoStep(n) {
  [1, 2, 3].forEach((i) => { $('#ob-step-' + i).hidden = i !== n; });
  $('#onboarding').scrollTop = 0;
}
function finishOnboarding() {
  user.onboarded = true;
  changed();
  $('#onboarding').hidden = true;
  showView('home', false);
}

/* ================= Inicialização ================= */
async function loadContent() {
  const res = await fetch('content/book.json');
  if (!res.ok) throw new Error('conteudo');
  book = await res.json();
  try {
    const pres = await fetch('content/problemas.json');
    if (pres.ok) { const pj = await pres.json(); problemas = pj.problemas || []; }
  } catch (e) { problemas = []; }
}
function initStatic() {
  $('#about-body').innerHTML = ABOUT_HTML;
  $('#terms-body').innerHTML = TERMS_HTML;
  renderFooters();
}
function initEvents() {
  $all('#tabbar button').forEach((b) => b.addEventListener('click', () => { viewStack = []; showView(b.getAttribute('data-tab'), false); }));
  wireGoto(document);
  $all('[data-etapa-path]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-etapa-path');
    user.etapaPath = id; // toque marcado em outra cor + lembra o caminho escolhido
    $all('[data-etapa-path]').forEach((x) => x.classList.toggle('selected', x === b));
    changed();
    openChecklist(id);
  }));
  $('#home-change-moment').addEventListener('click', () => showView('settings'));
  $('#home-continue-btn').addEventListener('click', () => {
    if (user.lastRead) openChapter(chapterById(user.lastRead.ch).n, { secId: user.lastRead.sec });
  });
  $('#reader-back').addEventListener('click', goBack);
  $('#reader-next').addEventListener('click', readerNext);
  $('#checklist-reset').addEventListener('click', () => {
    if (!currentChecklist) return;
    if (!window.confirm('Recomeçar esta lista? Todos os itens marcados voltam a ficar desmarcados.')) return;
    const ts = Date.now();
    currentChecklist.items.forEach((it) => { user.checks[it.id] = { v: false, ts: ts }; });
    changed();
    openChecklist(currentChecklist.id);
    toast('Lista recomeçada.');
  });
  let gTimer = null;
  $('#glossary-input').addEventListener('input', () => { if (gTimer) clearTimeout(gTimer); gTimer = setTimeout(renderGlossary, 120); });
  let sTimer = null;
  $('#search-input').addEventListener('input', () => { if (sTimer) clearTimeout(sTimer); sTimer = setTimeout(renderSearch, 150); });
  $('#search-form').addEventListener('submit', (ev) => { ev.preventDefault(); renderSearch(); });
  $('#home-problem-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    $('#search-input').value = $('#home-problem-input').value;
    showView('search');
  });
  $('#home-problems-all').addEventListener('click', () => {
    $('#search-input').value = '';
    showView('search');
  });
  $all('.seg button').forEach((b) => b.addEventListener('click', () => {
    user.fontSize = b.getAttribute('data-font');
    changed();
    applyUserToUI();
    renderSettings();
  }));
  $('#unlock-btn').addEventListener('click', () => {
    const code = ($('#unlock-input').value || '').trim().toUpperCase();
    const msg = $('#unlock-msg');
    if (codeHash(code) === UNLOCK_HASH) {
      user.unlocked = true;
      saveUser(false); // destrave é local: não marca pendência nem viaja pra nuvem
      searchIndex = null;
      msg.textContent = '';
      renderSettings();
      toast('Conteúdo completo liberado. Boa leitura!');
    } else {
      msg.textContent = 'Código não reconhecido. Confira as letras e tente de novo — o código é o que você recebeu na compra.';
      msg.className = 'msg err';
    }
  });
  $('#conn-save').addEventListener('click', () => {
    conn.url = ($('#conn-url').value || '').trim();
    conn.key = ($('#conn-key').value || '').trim();
    saveConn();
    updateConnStatus();
    toast(connReady() ? 'Nuvem salva. Sincronizando…' : 'Nuvem salva (faltam link e chave).');
    if (connReady()) { if (isDirty()) syncPush(); else syncPull(true); }
  });
  $('#conn-push').addEventListener('click', () => { if (connReady()) { toast('Enviando…'); syncPush(); } else toast('Preencha o link e a chave da ponte.'); });
  $('#conn-pull').addEventListener('click', () => { if (connReady()) { toast('Baixando…'); syncPull(true); } else toast('Preencha o link e a chave da ponte.'); });
  $('#terms-ok-btn').addEventListener('click', ackTerms);
  $('#ob-skip').addEventListener('click', () => obGoStep(2));
  $('#ob-next-2').addEventListener('click', () => obGoStep(3));
  $('#ob-start').addEventListener('click', finishOnboarding);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!connReady()) return;
      if (isDirty()) syncPush(); else syncPull(false);
    } else if (document.visibilityState === 'hidden') {
      if (connReady() && isDirty()) syncPush();
    }
  });
  window.addEventListener('online', () => {
    if (connReady() && isDirty()) syncPush();
  });
  window.addEventListener('focus', () => {
    if (!connReady()) return;
    if (isDirty()) syncPush(); else syncPull(false);
  });
}

(async function init() {
  initEvents();
  try {
    await loadContent();
  } catch (e) {
    $('#home-moment-name').textContent = 'Não foi possível carregar o conteúdo do livro.';
    $('#home-window-panel').hidden = false;
    $('#home-window-panel').innerHTML = '<p class="empty-note">Conecte uma vez para baixar o Manual. Depois da primeira abertura, o livro e a busca por problema funcionam sem internet.</p>';
    return;
  }
  initStatic();
  applyUserToUI();
  if (!user.onboarded) showOnboarding();
  else showView('home', false);
  if (connReady()) { if (isDirty()) syncPush(); else syncPull(true); }
})();
